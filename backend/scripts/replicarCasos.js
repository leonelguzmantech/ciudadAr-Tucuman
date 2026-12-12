/**
 * Replica los casos ACTIVOS de uno o más municipios en otra jurisdicción.
 * Cada copia: número de caso nuevo, punto aleatorio DENTRO del destino
 * (verificado con el mismo cálculo de jurisdicción que usa la app) y la
 * dirección real de ese punto. Mantiene categoría, estado, autor,
 * descripción y fotos. No toca los originales. No copia chats ni avisos.
 *
 * Uso (desde backend/, con el backend corriendo para calcular direcciones):
 *   node scripts/replicarCasos.js --origen "Las Talitas,San Miguel de Tucumán" --destino "Yerba Buena"
 *   node scripts/replicarCasos.js ... --zona -26.775,-65.247,1500   # centro y radio (m) dentro del destino
 *   node scripts/replicarCasos.js ... --si                           # sin --si solo muestra qué haría
 *   node scripts/replicarCasos.js --corregir 49-78 --destino "Tafí Viejo" [--zona ...] --si
 *     → vuelve a ubicar los casos de ese rango cuya dirección dice "sin nombre"
 *   node scripts/replicarCasos.js --sin-jurisdiccion --casos 12,3,4 --zona -26.90,-65.41,3500 [--por-aprobar] --si
 *     → copias en puntos que no caen en ningún municipio/comuna (Super → Sin jurisdicción);
 *       --por-aprobar las deja como recién creadas (esperando aprobación)
 *   node scripts/replicarCasos.js ... --hasta-caso 46                # solo originales hasta ese #caso (no copiar copias)
 */
require('dotenv').config();
const mongoose = require('mongoose');
const Marker = require('../models/marker');
const Tenant = require('../models/tenant');
const { findJurisdictionForPoint } = require('../utils/jurisdictions');

const API_GEOCODE = process.env.API_LOCAL || 'http://localhost:5001';
const LOCALIDADES = ['Las Talitas', 'Yerba Buena', 'San Miguel de Tucumán', 'Tafí Viejo', 'Banda del Río Salí', 'Alderetes'];
const ESTADOS_ACTIVOS = ['pendiente_aprobacion', 'pendiente', 'en_proceso', 'pendiente_cierre'];

const arg = (nombre) => {
  const i = process.argv.indexOf(`--${nombre}`);
  return i >= 0 ? process.argv[i + 1] : null;
};
const esperar = (ms) => new Promise((r) => { setTimeout(r, ms); });

/** Busca por nombre exacto; si hay municipio y comuna con el mismo nombre, prefiere el municipio. */
const tenantPorNombre = async (nombre) => {
  const lista = await Tenant.find({ name: nombre.trim() }).lean();
  if (!lista.length) throw new Error(`No existe la jurisdicción "${nombre}"`);
  return lista.find((t) => t.type === 'municipality') || lista[0];
};

/** Rectángulo del polígono del municipio. */
const bboxDe = (tenant) => {
  const geo = tenant.boundary;
  if (!geo?.coordinates?.length) throw new Error(`"${tenant.name}" no tiene límite cargado en el mapa`);
  const anillos = geo.type === 'MultiPolygon' ? geo.coordinates.flat() : geo.coordinates;
  const pts = anillos.flat();
  const lats = pts.map((p) => p[1]);
  const lngs = pts.map((p) => p[0]);
  return { minLat: Math.min(...lats), maxLat: Math.max(...lats), minLng: Math.min(...lngs), maxLng: Math.max(...lngs) };
};

const puntoEnZona = ({ lat, lng, radio }) => {
  const r = radio * Math.sqrt(Math.random());
  const ang = Math.random() * 2 * Math.PI;
  const dLat = (r * Math.cos(ang)) / 111320;
  const dLng = (r * Math.sin(ang)) / (111320 * Math.cos((lat * Math.PI) / 180));
  return { lat: lat + dLat, lng: lng + dLng };
};

const puntoEnBbox = (b) => ({
  lat: b.minLat + Math.random() * (b.maxLat - b.minLat),
  lng: b.minLng + Math.random() * (b.maxLng - b.minLng),
});

const direccionDe = async (lat, lng) => {
  try {
    const url = `${API_GEOCODE}/api/geocode/reverse?lat=${lat}&lng=${lng}`;
    const res = await fetch(url);
    if (!res.ok) return '';
    const data = await res.json();
    return String(data.direccion || '').trim();
  } catch {
    return '';
  }
};

/** La dirección no puede nombrar otra localidad distinta del destino. */
const direccionCoherente = (direccion, destino = null, zonaNombre = '') => {
  if (!direccion) return false;
  // Calles sin nombre o sin altura no sirven como ubicación en el pin
  if (/sin nombre|^calle\s+0\b|\s0,/i.test(direccion)) return false;
  if (/\b[A-Z0-9]{4}\+[A-Z0-9]{2,3}\b/.test(direccion)) return false; // código Plus de Google
  const permitidas = [destino?.name, zonaNombre].filter(Boolean).map((s) => s.toLowerCase());
  return !LOCALIDADES.some((loc) => {
    const l = loc.toLowerCase();
    return direccion.toLowerCase().includes(l) && !permitidas.some((p) => p.includes(l) || l.includes(p));
  });
};

/**
 * Punto aleatorio que cae en el destino y tiene una dirección coherente.
 * destino null = sin jurisdicción: el punto no puede caer en ningún municipio/comuna.
 */
const buscarPunto = async (destino, zona, bbox, idsProvincia = new Set()) => {
  for (let intento = 0; intento < 40; intento += 1) {
    const p = zona ? puntoEnZona(zona) : puntoEnBbox(bbox);
    // eslint-disable-next-line no-await-in-loop
    const j = await findJurisdictionForPoint(p.lat, p.lng);
    if (destino) {
      if (!j?.tenant || String(j.tenant) !== String(destino._id)) continue;
    } else if (j?.tenant && !idsProvincia.has(String(j.tenant))) {
      continue;
    }
    // eslint-disable-next-line no-await-in-loop
    const direccion = await direccionDe(p.lat, p.lng);
    // eslint-disable-next-line no-await-in-loop
    await esperar(250);
    if (!direccionCoherente(direccion, destino)) continue;
    return { ...p, direccion, province: j?.province || null, tenant: j?.tenant || null };
  }
  throw new Error(`No encontré un punto válido en ${destino ? destino.name : 'zona sin jurisdicción'} después de 40 intentos`);
};

async function run() {
  const origenes = String(arg('origen') || '').split(',').map((s) => s.trim()).filter(Boolean);
  const destinoNombre = arg('destino');
  const zonaTxt = arg('zona');
  const confirmar = process.argv.includes('--si');
  const corregir = arg('corregir');
  const sinJurisdiccion = process.argv.includes('--sin-jurisdiccion');
  const porAprobar = process.argv.includes('--por-aprobar');
  const listaCasos = String(arg('casos') || '').split(',').map(Number).filter((n) => n > 0);
  if (sinJurisdiccion && (!zonaTxt || !listaCasos.length)) {
    console.error('Con --sin-jurisdiccion hacen falta --zona y --casos');
    process.exit(1);
  }
  if (!sinJurisdiccion && (!(origenes.length || corregir || listaCasos.length) || !destinoNombre)) {
    console.error('Uso: node scripts/replicarCasos.js --origen "A,B" --destino "C" [--zona lat,lng,radio] [--si]');
    process.exit(1);
  }
  let zona = null;
  if (zonaTxt) {
    const [lat, lng, radio] = zonaTxt.split(',').map(Number);
    if (![lat, lng, radio].every(Number.isFinite)) throw new Error('--zona tiene que ser lat,lng,radio');
    zona = { lat, lng, radio };
  }

  await mongoose.connect(process.env.MONGODB_URI);
  const destino = sinJurisdiccion ? null : await tenantPorNombre(destinoNombre);
  const bbox = zona ? null : bboxDe(destino);
  const idsProvincia = new Set(
    (await Tenant.find({ type: 'province' }).select('_id').lean()).map((t) => String(t._id))
  );

  if (corregir) {
    const [desde, hasta] = corregir.split('-').map(Number);
    const casos = await Marker.find({
      caseId: { $gte: desde, $lte: hasta || desde },
      tenant: destino._id,
      direccion: { $regex: 'sin nombre|\\s0,|[A-Z0-9]{4}\\+[A-Z0-9]{2}', $options: 'i' },
    }).select('caseId direccion lat lng tenant province');
    console.log(`Casos a reubicar en ${destino.name}: ${casos.length}`);
    for (const m of casos) {
      if (!confirmar) {
        console.log(`  #${m.caseId} · ${m.direccion}`);
        continue;
      }
      // eslint-disable-next-line no-await-in-loop
      const punto = await buscarPunto(destino, zona, bbox);
      // eslint-disable-next-line no-await-in-loop
      await Marker.updateOne(
        { _id: m._id },
        { $set: { lat: punto.lat, lng: punto.lng, direccion: punto.direccion } }
      );
      console.log(`  #${m.caseId} · ${m.direccion} → ${punto.direccion}`);
    }
    if (!confirmar) console.log('\nPrueba: no se cambió nada. Agregá --si.');
    await mongoose.disconnect();
    return;
  }

  const tenantsOrigen = listaCasos.length ? [] : await Promise.all(origenes.map(tenantPorNombre));

  const hastaCaso = Number(arg('hasta-caso'));
  const filtroOriginales = {
    tenant: { $in: tenantsOrigen.map((t) => t._id) },
    eliminadoAt: null,
    status: { $in: ESTADOS_ACTIVOS },
  };
  if (Number.isFinite(hastaCaso) && hastaCaso > 0) filtroOriginales.caseId = { $lte: hastaCaso };
  if (listaCasos.length) {
    delete filtroOriginales.tenant;
    filtroOriginales.caseId = { $in: listaCasos };
  }
  const originales = await Marker.find(filtroOriginales).sort({ caseId: 1 });

  const nombreOrigen = Object.fromEntries(tenantsOrigen.map((t) => [String(t._id), t.name]));
  console.log(`Destino: ${destino ? `${destino.name} (${destino.type})` : 'SIN jurisdicción'}${porAprobar ? ' · por aprobar' : ''}${zona ? ` · zona ${zona.lat},${zona.lng} r=${zona.radio}m` : ''}`);
  console.log(`Casos activos a copiar: ${originales.length}`);
  originales.forEach((m) => console.log(`  #${m.caseId} ${nombreOrigen[String(m.tenant)] || ''} · ${m.category}/${m.status}`));

  if (!confirmar) {
    console.log('\nPrueba: no se creó nada. Agregá --si para crear las copias.');
    await mongoose.disconnect();
    return;
  }

  const ultimo = await Marker.findOne().sort({ caseId: -1 }).select('caseId');
  let caseId = (ultimo?.caseId || 0) + 1;
  const creados = [];
  for (const orig of originales) {
    // eslint-disable-next-line no-await-in-loop
    const punto = await buscarPunto(destino, zona, bbox, idsProvincia);
    const base = orig.toObject();
    delete base._id;
    delete base.__v;
    const copia = new Marker({
      ...base,
      caseId,
      tenant: destino ? destino._id : punto.tenant,
      province: punto.province || base.province,
      lat: punto.lat,
      lng: punto.lng,
      direccion: punto.direccion,
      updatedAt: new Date(),
    });
    if (porAprobar) {
      // Recién creado: nada de lo que pasa después de aprobar
      Object.assign(copia, {
        status: 'pendiente_aprobacion',
        aprobadoAt: null,
        nuevoParaAdmin: true,
        claims: [],
        chatAbiertoPor: [],
        confirmacionesPerdida: [],
        confirmations: [],
        avisadoAt: null,
        nuevoDerivadoParaAdmin: false,
        atendidoPor: null,
        atendidoAt: null,
        cierrePropuestoPor: null,
        cierrePropuestoAt: null,
        colaAdminAt: null,
        motivoCola: null,
        notaCuadrilla: '',
        notaCuadrillaAt: null,
        notaCuadrillaPor: null,
        pideDatosMensaje: '',
        pideDatosAt: null,
        respuestaDatosMensaje: '',
        respuestaDatosAt: null,
        resolvedBy: null,
        resolvedByReportedAt: null,
        resolutionDescription: '',
        resolutionImage: undefined,
        respuestaDatosImage: undefined,
      });
    }
    const id = copia._id;
    copia.imageUrl = copia.image?.data ? `/api/markers/${id}/image` : '';
    copia.resolutionImageUrl = copia.resolutionImage?.data ? `/api/markers/${id}/resolution-image` : '';
    copia.respuestaDatosImageUrl = copia.respuestaDatosImage?.data ? `/api/markers/${id}/respuesta-datos-image` : '';
    (copia.confirmations || []).forEach((c, idx) => {
      c.imageUrl = c.image?.data ? `/api/markers/${id}/confirmations/${idx}/image` : '';
    });
    // eslint-disable-next-line no-await-in-loop
    await copia.save();
    creados.push(caseId);
    console.log(`  #${orig.caseId} → #${caseId} · ${punto.direccion}`);
    caseId += 1;
  }
  console.log(`\nListo: ${creados.length} casos nuevos en ${destino ? destino.name : 'zona sin jurisdicción'} (#${creados[0]}–#${creados[creados.length - 1]}).`);
  await mongoose.disconnect();
}

run().catch(async (error) => {
  console.error(error.message || error);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
