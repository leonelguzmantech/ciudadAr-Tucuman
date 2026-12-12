import React, { useCallback, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { getAuth, signOut } from 'firebase/auth';
import appFirebase from './credenciales';
import logoCiudad from '../assets/ciudadar-logo-circulo-estilo.jpg';
import SelectMunicipio from './SelectMunicipio';
import MiPerfil from './MiPerfil';
import UsuariosPanel from './UsuariosPanel';
import SuperEstadisticasPanel from './SuperEstadisticasPanel';

const auth = getAuth(appFirebase);
const API = 'http://localhost:5001';
const SUPER_VISTA_KEY = 'ciudadar-super-seccion';
const SIN_TENANT_CATEGORIAS = [
  { id: 'reparaciones', label: 'Reparaciones' },
  { id: 'perros_gatos', label: 'Perros y gatos' },
  { id: 'familias', label: 'Familias' },
  { id: 'cosas_perdidas', label: 'Cosas perdidas' },
];

const SECCIONES = new Set(['inicio', 'estadisticas', 'jurisdicciones', 'admins', 'cuadrillas', 'usuarios', 'sin_jurisdiccion']);

const CATEGORY_LABEL = {
  reparaciones: 'Reparación',
  perros_gatos: 'Animales',
  familias: 'Familias',
  cosas_perdidas: 'Cosas perdidas',
};

const IconoInicio = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 3 4 9v12h5v-7h6v7h5V9z" /></svg>
);
const IconoEstadisticas = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path fill="currentColor" d="M4 20h16v2H2V2h2v18zm3-1h2V10H7v9zm4 0h2V6h-2v13zm4 0h2v-5h-2v5zm4 0h2V8h-2v11z" />
  </svg>
);
const IconoJuris = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2C8.1 2 5 5.1 5 9c0 5.2 7 13 7 13s7-7.8 7-13c0-3.9-3.1-7-7-7zm0 9.5A2.5 2.5 0 1 1 12 6a2.5 2.5 0 0 1 0 5.5z" /></svg>
);
const IconoAdmins = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4zm0 2c-4 0-8 2-8 4v2h16v-2c0-2-4-4-8-4z" /></svg>
);
const IconoCuadrilla = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M16 11c1.7 0 3-1.3 3-3s-1.3-3-3-3-3 1.3-3 3 1.3 3 3 3zM8 11c1.7 0 3-1.3 3-3S9.7 5 8 5 5 6.3 5 8s1.3 3 3 3zm0 2c-2.3 0-7 1.2-7 3.5V19h14v-2.5C15 14.2 10.3 13 8 13zm8 0c-.3 0-.7 0-1 .1 1.2.9 2 2 2 3.4V19h7v-2.5c0-2.3-4.7-3.5-8-3.5z" /></svg>
);
const IconoCasos = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6 2h9l5 5v15H6V2zm8 1.5V8h4.5L14 3.5zM8 12h8v2H8v-2zm0 4h8v2H8v-2z" /></svg>
);
const IconoSinJurisdiccion = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path fill="currentColor" d="M12 2C8.1 2 5 5.1 5 9c0 5.2 7 13 7 13s7-7.8 7-13c0-3.9-3.1-7-7-7zm0 9.5A2.5 2.5 0 1 1 12 6a2.5 2.5 0 0 1 0 5.5z" />
    <path fill="currentColor" d="M3.4 4.8 4.8 3.4 20.6 19.2 19.2 20.6z" />
  </svg>
);
const IconoRegistro = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path fill="currentColor" d="M6 2h9l5 5v15a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm8 1.5V8h4.5L14 3.5zM8 12h8v2H8v-2zm0 4h8v2H8v-2z" />
  </svg>
);
const IconoSoporte = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path fill="currentColor" d="M12 3a7 7 0 0 0-7 7v2H4a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h1v1a3 3 0 0 0 3 3h1v-8H5v-2a7 7 0 0 1 14 0v2h-2v8h1a3 3 0 0 0 3-3v-1h1a2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2h-1v-2a7 7 0 0 0-7-7z" />
  </svg>
);
const IconoMapa = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2C8.1 2 5 5.1 5 9c0 5.2 7 13 7 13s7-7.8 7-13c0-3.9-3.1-7-7-7zm0 9.5A2.5 2.5 0 1 1 12 6a2.5 2.5 0 0 1 0 5.5z" /></svg>
);
const IconoSalir = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M10 17v-3H3v-4h7V7l5 5-5 5zm9-14H11v2h8v14h-8v2h8a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2z" /></svg>
);

const STATUS_LABEL = {
  pendiente_aprobacion: 'Por aprobar',
  pendiente: 'Publicado',
  en_proceso: 'En proceso',
  resuelto: 'Resuelto',
  rechazado: 'Anulado',
};

const leerSeccion = () => {
  try {
    const s = sessionStorage.getItem(SUPER_VISTA_KEY);
    return SECCIONES.has(s) ? s : 'inicio';
  } catch {
    return 'inicio';
  }
};

const fechaTexto = (value) => {
  if (!value) return '—';
  try {
    return new Date(value).toLocaleString('es-AR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '—';
  }
};

const SuperDashboard = ({ userId, onOperarCasos, onSalirMapaVecino }) => {
  const [seccion, setSeccion] = useState(leerSeccion);
  const [stats, setStats] = useState(null);
  const [ranking, setRanking] = useState([]);
  const [jurisdicciones, setJurisdicciones] = useState([]);
  const [tenantsAsignacion, setTenantsAsignacion] = useState([]);
  const [admins, setAdmins] = useState([]);
  const [operarios, setOperarios] = useState([]);
  const [sinTenantItems, setSinTenantItems] = useState([]);
  const [sinTenantMeta, setSinTenantMeta] = useState({ total: 0, page: 1, hasMore: false });
  const [sinTenantConteos, setSinTenantConteos] = useState({ porCategoria: {}, porEstado: {} });
  const [filtroSinTenantCategoria, setFiltroSinTenantCategoria] = useState('reparaciones');
  const [asignacionLocal, setAsignacionLocal] = useState({});
  const [cargando, setCargando] = useState(true);
  const [aviso, setAviso] = useState('');
  const [accionando, setAccionando] = useState(false);

  const [filtroJurisQ, setFiltroJurisQ] = useState('');
  const [filtroJurisId, setFiltroJurisId] = useState('');
  const [filtroJurisTipo, setFiltroJurisTipo] = useState('municipality');
  const [filtroJurisEstado, setFiltroJurisEstado] = useState('active');
  const [filtroSoloSinLimite, setFiltroSoloSinLimite] = useState(false);
  const [filtroSoloConAdmins, setFiltroSoloConAdmins] = useState(false);
  const [filtroAdminQ, setFiltroAdminQ] = useState('');
  const [filtroOperarioQ, setFiltroOperarioQ] = useState('');

  const [nuevoEmail, setNuevoEmail] = useState('');
  const [nuevoTenantId, setNuevoTenantId] = useState('');
  const [nuevoOperarioEmail, setNuevoOperarioEmail] = useState('');
  const [nuevoOperarioTenantId, setNuevoOperarioTenantId] = useState('');
  const [mostrarPerfil, setMostrarPerfil] = useState(false);
  const [pickerOperar, setPickerOperar] = useState(null); // { foco } | null
  const [municipioPicker, setMunicipioPicker] = useState('');
  const [busquedaPicker, setBusquedaPicker] = useState('');
  const [filtroSinTenantEstado, setFiltroSinTenantEstado] = useState('por_aprobar'); // por_aprobar | aprobados

  const headers = useMemo(() => ({ 'x-user-id': userId }), [userId]);

  const mostrarAviso = (texto) => {
    setAviso(texto);
    window.setTimeout(() => setAviso(''), 3500);
  };

  useEffect(() => {
    try {
      sessionStorage.setItem(SUPER_VISTA_KEY, seccion);
    } catch {
      /* ignore */
    }
  }, [seccion]);

  const cargarStats = useCallback(async () => {
    const [{ data: statsData }, { data: rankingData }] = await Promise.all([
      axios.get(`${API}/api/super/stats`, { headers }),
      axios.get(`${API}/api/super/ranking`, { headers, params: { limit: 20 } }),
    ]);
    setStats(statsData);
    setRanking(rankingData.items || []);
  }, [headers]);

  const cargarJurisdicciones = useCallback(async () => {
    const params = {};
    if (filtroJurisQ.trim()) params.q = filtroJurisQ.trim();
    if (filtroJurisTipo) params.type = filtroJurisTipo;
    if (filtroJurisEstado) params.status = filtroJurisEstado;
    const { data } = await axios.get(`${API}/api/super/jurisdicciones`, { headers, params });
    setJurisdicciones(data.items || []);
  }, [headers, filtroJurisQ, filtroJurisTipo, filtroJurisEstado]);

  const cargarAdmins = useCallback(async () => {
    const params = {};
    if (filtroAdminQ.trim()) params.q = filtroAdminQ.trim();
    const { data } = await axios.get(`${API}/api/super/admins`, { headers, params });
    setAdmins(data.items || []);
  }, [headers, filtroAdminQ]);

  const cargarOperarios = useCallback(async () => {
    const { data } = await axios.get(`${API}/api/markers/admin/operarios`, { headers });
    setOperarios(data.items || []);
    if (!nuevoOperarioTenantId && (data.tenants || []).length) {
      setNuevoOperarioTenantId(data.tenants[0].id);
    }
  }, [headers, nuevoOperarioTenantId]);

  // Selector de asignación: municipios y comunas activas (sin el filtro de la otra pestaña)
  const cargarTenantsAsignacion = useCallback(async () => {
    const { data } = await axios.get(`${API}/api/super/jurisdicciones`, {
      headers,
      params: { status: 'active' },
    });
    const items = (data.items || []).filter((t) => (
      t.type === 'municipality' || t.type === 'commune'
    ));
    setTenantsAsignacion(items);
  }, [headers]);

  const cargarSinTenant = useCallback(async (
    page = 1,
    estado = filtroSinTenantEstado,
    categoria = filtroSinTenantCategoria
  ) => {
    const { data } = await axios.get(`${API}/api/super/sin-tenant`, {
      headers,
      params: { page, limit: 20, estado, category: categoria },
    });
    const porCategoria = data.porCategoria || {};
    setSinTenantConteos({ porCategoria, porEstado: data.porEstado || {} });
    // Si la categoría elegida quedó vacía, saltar a la primera que tenga casos
    if (!porCategoria[categoria]) {
      const otra = SIN_TENANT_CATEGORIAS.find((c) => porCategoria[c.id] > 0);
      if (otra && otra.id !== categoria) {
        setFiltroSinTenantCategoria(otra.id);
        return;
      }
    }
    setSinTenantItems(data.items || []);
    setSinTenantMeta({
      total: data.total || 0,
      page: data.page || page,
      hasMore: !!data.hasMore,
    });
  }, [headers, filtroSinTenantEstado, filtroSinTenantCategoria]);

  const refrescar = useCallback(async () => {
    if (!userId) return;
    setCargando(true);
    try {
      // Stats livianos en paralelo para el badge de “Sin jurisdicción”
      const extras = [];
      if (seccion !== 'inicio') {
        extras.push(
          axios.get(`${API}/api/super/stats`, { headers })
            .then(({ data }) => setStats((prev) => ({ ...(prev || {}), ...data })))
            .catch(() => {})
        );
      }
      if (seccion === 'inicio') {
        await Promise.all([cargarStats(), ...extras]);
      } else if (seccion === 'estadisticas') {
        await Promise.all([cargarStats(), cargarTenantsAsignacion(), ...extras]);
      } else if (seccion === 'jurisdicciones') await Promise.all([cargarJurisdicciones(), ...extras]);
      else if (seccion === 'admins') {
        await Promise.all([cargarAdmins(), cargarTenantsAsignacion(), ...extras]);
      } else if (seccion === 'cuadrillas') {
        await Promise.all([cargarOperarios(), cargarTenantsAsignacion(), ...extras]);
      } else if (seccion === 'usuarios') {
        await Promise.all([cargarTenantsAsignacion(), ...extras]);
      } else if (seccion === 'sin_jurisdiccion') {
        await Promise.all([cargarSinTenant(1), cargarTenantsAsignacion(), ...extras]);
      } else {
        await Promise.all(extras);
      }
    } catch (err) {
      mostrarAviso(err.response?.data?.message || 'No se pudo cargar el panel');
    } finally {
      setCargando(false);
    }
  }, [
    userId,
    seccion,
    headers,
    cargarStats,
    cargarJurisdicciones,
    cargarAdmins,
    cargarOperarios,
    cargarTenantsAsignacion,
    cargarSinTenant,
  ]);

  useEffect(() => {
    refrescar();
  }, [refrescar]);

  useEffect(() => {
    if (seccion !== 'sin_jurisdiccion' || !userId) return undefined;
    let cancelado = false;
    setCargando(true);
    cargarSinTenant(1)
      .catch(() => {})
      .finally(() => {
        if (!cancelado) setCargando(false);
      });
    return () => { cancelado = true; };
  }, [seccion, filtroSinTenantEstado, filtroSinTenantCategoria, userId, cargarSinTenant]);

  useEffect(() => {
    if (!pickerOperar || tenantsAsignacion.length) return;
    cargarTenantsAsignacion().catch(() => {});
  }, [pickerOperar, tenantsAsignacion.length, cargarTenantsAsignacion]);

  const cambiarEstadoJuris = async (item, status) => {
    if (accionando) return;
    setAccionando(true);
    try {
      const { data } = await axios.patch(
        `${API}/api/super/jurisdicciones/${item.id}`,
        { status },
        { headers }
      );
      setJurisdicciones((prev) => prev.map((j) => (j.id === data.id ? { ...j, ...data } : j)));
      mostrarAviso(`${data.name} → ${status === 'active' ? 'activa' : 'inactiva'}`);
    } catch (err) {
      mostrarAviso(err.response?.data?.message || 'No se pudo actualizar');
    } finally {
      setAccionando(false);
    }
  };

  const asignarAdmin = async (event) => {
    event.preventDefault();
    if (accionando) return;
    const email = nuevoEmail.trim().toLowerCase();
    if (!email || !nuevoTenantId) {
      mostrarAviso('Completá email y jurisdicción');
      return;
    }
    setAccionando(true);
    try {
      const { data } = await axios.post(
        `${API}/api/super/admins`,
        { email, tenantId: nuevoTenantId },
        { headers }
      );
      mostrarAviso(data.message || 'Admin asignado');
      setNuevoEmail('');
      await Promise.all([cargarAdmins(), cargarTenantsAsignacion()]);
    } catch (err) {
      mostrarAviso(err.response?.data?.message || 'No se pudo asignar');
    } finally {
      setAccionando(false);
    }
  };

  const quitarAdmin = async (asig) => {
    if (accionando) return;
    setAccionando(true);
    try {
      await axios.delete(`${API}/api/super/admins`, {
        headers,
        data: { email: asig.email, tenantId: asig.tenantId },
      });
      mostrarAviso(`Se quitó ${asig.email}`);
      await Promise.all([cargarAdmins(), cargarTenantsAsignacion()]);
    } catch (err) {
      mostrarAviso(err.response?.data?.message || 'No se pudo quitar');
    } finally {
      setAccionando(false);
    }
  };

  const asignarOperario = async (event) => {
    event.preventDefault();
    if (accionando) return;
    const email = nuevoOperarioEmail.trim().toLowerCase();
    if (!email || !nuevoOperarioTenantId) {
      mostrarAviso('Completá email y municipio');
      return;
    }
    setAccionando(true);
    try {
      const { data } = await axios.post(
        `${API}/api/markers/admin/operarios`,
        { email, tenantId: nuevoOperarioTenantId },
        { headers }
      );
      mostrarAviso(data.message || 'Operario asignado');
      setNuevoOperarioEmail('');
      await Promise.all([cargarOperarios(), cargarTenantsAsignacion()]);
    } catch (err) {
      mostrarAviso(err.response?.data?.message || 'No se pudo asignar');
    } finally {
      setAccionando(false);
    }
  };

  const quitarOperario = async (item) => {
    if (accionando) return;
    setAccionando(true);
    try {
      await axios.delete(`${API}/api/markers/admin/operarios`, {
        headers,
        data: { email: item.email, tenantId: item.tenantId },
      });
      mostrarAviso(`Se quitó ${item.email}`);
      await Promise.all([cargarOperarios(), cargarTenantsAsignacion()]);
    } catch (err) {
      mostrarAviso(err.response?.data?.message || 'No se pudo quitar');
    } finally {
      setAccionando(false);
    }
  };

  const asignarTenantCaso = async (casoId) => {
    if (accionando) return;
    const tenantId = String(asignacionLocal[casoId] || '').trim();
    if (!tenantId) {
      mostrarAviso('Elegí un municipio o comuna');
      return;
    }
    setAccionando(true);
    try {
      const { data } = await axios.patch(
        `${API}/api/super/casos/${casoId}/tenant`,
        { tenantId },
        { headers }
      );
      mostrarAviso(data.message || 'Caso asignado');
      setAsignacionLocal((prev) => {
        const next = { ...prev };
        delete next[casoId];
        return next;
      });
      await Promise.all([
        cargarSinTenant(sinTenantMeta.page || 1),
        cargarStats().catch(() => {}),
      ]);
    } catch (err) {
      mostrarAviso(err.response?.data?.message || 'No se pudo asignar');
    } finally {
      setAccionando(false);
    }
  };

  const irSeccion = (id, opciones = {}) => {
    if (id === 'jurisdicciones') {
      if (Object.prototype.hasOwnProperty.call(opciones, 'tipo')) {
        setFiltroJurisTipo(opciones.tipo);
      }
      if (Object.prototype.hasOwnProperty.call(opciones, 'estado')) {
        setFiltroJurisEstado(opciones.estado);
      }
      if (Object.prototype.hasOwnProperty.call(opciones, 'q')) {
        setFiltroJurisQ(opciones.q);
      }
      setFiltroJurisId('');
      setFiltroSoloSinLimite(!!opciones.soloSinLimite);
      setFiltroSoloConAdmins(!!opciones.soloConAdmins);
    } else {
      setFiltroSoloSinLimite(false);
      setFiltroSoloConAdmins(false);
    }
    if (id === 'admins' && Object.prototype.hasOwnProperty.call(opciones, 'q')) {
      setFiltroAdminQ(opciones.q);
    }
    if (id === 'sin_jurisdiccion' && Object.prototype.hasOwnProperty.call(opciones, 'sinTenantEstado')) {
      setFiltroSinTenantEstado(opciones.sinTenantEstado === 'aprobados' ? 'aprobados' : 'por_aprobar');
    }
    setSeccion(id);
  };

  const operarCasos = (foco = {}) => {
    if (typeof onOperarCasos !== 'function') return;
    // Sin jurisdicción o ya con municipio: entrar directo.
    if (foco.sinTenant || foco.tenantId) {
      onOperarCasos(foco);
      return;
    }
    // Obligatorio elegir municipio antes de mezclar colas de toda la provincia.
    setMunicipioPicker('');
    setBusquedaPicker('');
    setPickerOperar({ foco: { ...(foco || {}) } });
  };

  /** Recuadros "sin admin": operar directo el municipio (o elegir entre los que tienen carga). */
  const operarSinAdmin = ({ soloPorAprobar = false } = {}) => {
    const conCarga = ranking.filter((r) => r.sinAdmin && (soloPorAprobar ? r.porAprobar > 0 : r.carga > 0));
    if (!conCarga.length) {
      mostrarAviso(soloPorAprobar
        ? 'No hay casos por aprobar en municipios sin admin'
        : 'No hay casos en municipios sin admin');
      return;
    }
    const seccionDe = (r) => (soloPorAprobar || r.porAprobar > 0 ? 'por_aprobar' : 'inicio');
    if (conCarga.length === 1) {
      operarCasos({ seccion: seccionDe(conCarga[0]), tenantId: conCarga[0].id });
      return;
    }
    if (!tenantsAsignacion.length) cargarTenantsAsignacion().catch(() => {});
    setMunicipioPicker('');
    setBusquedaPicker('');
    setPickerOperar({
      foco: { seccion: soloPorAprobar ? 'por_aprobar' : 'inicio' },
      soloIds: conCarga.map((r) => String(r.id)),
    });
  };

  const confirmarPickerOperar = (tenantIdForzado = '') => {
    const elegido = String(tenantIdForzado || municipioPicker || '').trim();
    if (!elegido) {
      mostrarAviso('Seleccioná un municipio o comuna');
      return;
    }
    const foco = { ...(pickerOperar?.foco || {}), tenantId: elegido };
    setPickerOperar(null);
    setMunicipioPicker('');
    setBusquedaPicker('');
    if (typeof onOperarCasos === 'function') onOperarCasos(foco);
  };

  const jurisdiccionesVisibles = useMemo(() => {
    let lista = jurisdicciones;
    if (filtroJurisId) lista = lista.filter((j) => String(j.id) === String(filtroJurisId));
    if (filtroSoloSinLimite) lista = lista.filter((j) => !j.hasBoundary);
    if (filtroSoloConAdmins) lista = lista.filter((j) => (j.adminCount || 0) > 0);
    return lista;
  }, [jurisdicciones, filtroJurisId, filtroSoloSinLimite, filtroSoloConAdmins]);

  // Opciones del buscador de Jurisdicciones (las del tipo / estado elegidos)
  const opcionesJurisFiltro = useMemo(
    () => jurisdicciones
      .map((j) => ({ id: String(j.id), name: j.name, typeLabel: j.typeLabel || '' }))
      .sort((a, b) => String(a.name).localeCompare(String(b.name))),
    [jurisdicciones]
  );

  const titulo = {
    inicio: 'Tablero global',
    estadisticas: 'Estadísticas',
    jurisdicciones: 'Jurisdicciones',
    admins: 'Administradores municipales',
    cuadrillas: 'Cuadrillas',
    usuarios: 'Usuarios',
    sin_jurisdiccion: 'Sin jurisdicción',
  }[seccion] || 'Super administración';

  const tenantsParaSelect = useMemo(
    () => [...tenantsAsignacion].sort((a, b) => {
      const tipo = String(a.typeLabel || '').localeCompare(String(b.typeLabel || ''));
      if (tipo !== 0) return tipo;
      return a.name.localeCompare(b.name);
    }),
    [tenantsAsignacion]
  );

  const municipiosPickerFiltrados = useMemo(() => {
    const q = String(busquedaPicker || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();
    const soloIds = pickerOperar?.soloIds;
    const base = soloIds?.length
      ? tenantsParaSelect.filter((t) => soloIds.includes(String(t.id)))
      : tenantsParaSelect;
    if (!q) return base;
    return base.filter((t) => {
      const hay = `${t.name || ''} ${t.typeLabel || ''}`.toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
      return hay.includes(q);
    });
  }, [tenantsParaSelect, busquedaPicker, pickerOperar]);

  const operariosVisibles = useMemo(() => {
    const q = filtroOperarioQ.trim().toLowerCase();
    if (!q) return operarios;
    return operarios.filter((o) => (
      String(o.email || '').toLowerCase().includes(q)
      || String(o.tenantName || '').toLowerCase().includes(q)
    ));
  }, [operarios, filtroOperarioQ]);

  return (
    <div className="admin-dash admin-dash-video admin-dash-root">
      <aside className="admin-dash-sidebar">
        <div className="admin-dash-brand">
          <img src={logoCiudad} alt="CiudadAr" className="admin-dash-brand-logo" />
          <div className="admin-dash-brand-texto">
            <small className="admin-dash-brand-rol">Super administrador</small>
            <strong className="admin-dash-brand-jurisdiccion">Toda la provincia</strong>
          </div>
        </div>
        <nav className="admin-dash-nav">
          <button type="button" className={seccion === 'inicio' ? 'activo' : ''} onClick={() => irSeccion('inicio')}>
            <IconoInicio /> Inicio
          </button>
          <button type="button" className={seccion === 'estadisticas' ? 'activo' : ''} onClick={() => irSeccion('estadisticas')}>
            <IconoEstadisticas /> Estadísticas
          </button>
          <button type="button" className={seccion === 'jurisdicciones' ? 'activo' : ''} onClick={() => irSeccion('jurisdicciones')}>
            <IconoJuris /> Jurisdicciones
          </button>
          <button type="button" className={seccion === 'admins' ? 'activo' : ''} onClick={() => irSeccion('admins')}>
            <IconoAdmins /> Admins
          </button>
          <button type="button" className={seccion === 'cuadrillas' ? 'activo' : ''} onClick={() => irSeccion('cuadrillas')}>
            <IconoCuadrilla /> Cuadrillas
          </button>
          <button type="button" className={seccion === 'usuarios' ? 'activo' : ''} onClick={() => irSeccion('usuarios')}>
            <IconoAdmins /> Usuarios
          </button>
          <button
            type="button"
            className={seccion === 'sin_jurisdiccion' ? 'activo' : ''}
            onClick={() => irSeccion('sin_jurisdiccion')}
          >
            <IconoSinJurisdiccion /> Sin jurisdicción
            {(stats?.sinTenant > 0) && (
              <em className="admin-dash-tab-badge">{stats.sinTenant}</em>
            )}
          </button>
          {onOperarCasos && (
            <button
              type="button"
              className="admin-dash-nav-secundario"
              onClick={() => operarCasos({ seccion: 'registro' })}
            >
              <IconoRegistro /> Registro
            </button>
          )}
          {onOperarCasos && (
            <button
              type="button"
              className="admin-dash-nav-secundario"
              onClick={() => operarCasos({ seccion: 'soporte' })}
            >
              <IconoSoporte /> Soporte
            </button>
          )}
          {onOperarCasos && (
            <button
              type="button"
              className="admin-dash-nav-secundario admin-dash-nav-operar"
              onClick={() => operarCasos()}
            >
              <IconoCasos /> Operar casos
            </button>
          )}
        </nav>
        <div className="admin-dash-sidebar-pie">
          {onSalirMapaVecino && (
            <button type="button" className="admin-dash-sidebar-sec" onClick={onSalirMapaVecino}>
              <IconoMapa /> Vista vecino
            </button>
          )}
          <button
            type="button"
            className="admin-dash-sidebar-sec"
            onClick={() => setMostrarPerfil(true)}
          >
            Mi perfil
          </button>
          <button
            type="button"
            className="admin-dash-sidebar-salir"
            onClick={() => {
              try {
                sessionStorage.removeItem(SUPER_VISTA_KEY);
                sessionStorage.removeItem('ciudadar-admin-seccion');
                sessionStorage.removeItem('ciudadar-super-casos-foco');
                sessionStorage.setItem('ciudadar-vista-admin', 'dashboard');
              } catch { /* ignore */ }
              signOut(auth).catch(() => {});
            }}
          >
            <IconoSalir /> Cerrar sesión
          </button>
        </div>
      </aside>

      {mostrarPerfil && auth.currentUser && (
        <MiPerfil
          usuario={auth.currentUser}
          rol="SUPER_ADMIN"
          onCerrar={() => setMostrarPerfil(false)}
        />
      )}

      <div className="admin-dash-contenido">
        <div className="admin-dash-breadcrumb">
          Super › {titulo}
        </div>
        {aviso && <div className="admin-dash-toast">{aviso}</div>}

        <div className="admin-dash-panel">
          {cargando && !stats && seccion === 'inicio' ? (
            <p className="admin-dash-vacio">Cargando…</p>
          ) : null}

          {seccion === 'inicio' && stats && (
            <div className="admin-dash-inicio">
              <h1>Gobernanza CiudadAr</h1>
              <p>
                Acá administrás el sistema. Para atender casos, elegí un municipio:
                así no se mezclan las colas de toda la provincia.
              </p>

              <section className="admin-dash-bloque">
                <h2>Sistema</h2>
                <div className="admin-dash-stats admin-dash-stats-4">
                  <button
                    type="button"
                    onClick={() => irSeccion('jurisdicciones', {
                      tipo: 'municipality',
                      estado: 'active',
                      q: '',
                      soloSinLimite: false,
                      soloConAdmins: false,
                    })}
                  >
                    <strong>{stats.jurisdicciones || 0}</strong>
                    <span>Jurisdicciones</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => irSeccion('jurisdicciones', {
                      tipo: '',
                      estado: 'active',
                      q: '',
                      soloSinLimite: false,
                      soloConAdmins: true,
                    })}
                  >
                    <strong>{stats.conAdmins || 0}</strong>
                    <span>Con admin asignado</span>
                  </button>
                  <button
                    type="button"
                    className={stats.sinLimite > 0 ? 'admin-dash-stat-alerta' : ''}
                    onClick={() => irSeccion('jurisdicciones', {
                      tipo: '',
                      estado: '',
                      q: '',
                      soloSinLimite: true,
                      soloConAdmins: false,
                    })}
                  >
                    <strong>{stats.sinLimite || 0}</strong>
                    <span>Sin límite en mapa</span>
                  </button>
                  <button
                    type="button"
                    className={stats.inactivas > 0 ? 'admin-dash-stat-alerta' : ''}
                    onClick={() => irSeccion('jurisdicciones', {
                      tipo: '',
                      estado: 'inactive',
                      q: '',
                      soloSinLimite: false,
                      soloConAdmins: false,
                    })}
                  >
                    <strong>{stats.inactivas || 0}</strong>
                    <span>Inactivas</span>
                  </button>
                </div>
                <div className="admin-dash-stats admin-dash-stats-2 super-stats-sin-tenant">
                  <button
                    type="button"
                    className={(stats.sinTenant || 0) > 0 ? 'admin-dash-stat-alerta' : ''}
                    onClick={() => irSeccion('sin_jurisdiccion', {
                      sinTenantEstado: (stats.sinTenantPorAprobar || 0) > 0 || !(stats.sinTenantAprobados > 0)
                        ? 'por_aprobar'
                        : 'aprobados',
                    })}
                  >
                    <strong>{stats.sinTenant || 0}</strong>
                    <span>Sin jurisdicción</span>
                  </button>
                </div>
              </section>

              {(stats.casosSinAdmin || 0) > 0 && (
                <section className="admin-dash-bloque">
                  <h2>Cola sin admin local</h2>
                  <p className="admin-dash-sub">
                    Casos que ya tienen municipio, pero todavía no hay administrador ahí.
                    El Super puede operarlos o sumar un admin al proyecto.
                  </p>
                  <div className="admin-dash-stats admin-dash-stats-2">
                    <button
                      type="button"
                      className="admin-dash-stat-alerta"
                      onClick={() => operarSinAdmin()}
                      title="Operar los casos de los municipios sin admin"
                    >
                      <strong>{stats.casosSinAdmin || 0}</strong>
                      <span>Casos en municipios sin admin · tocá para resolverlos</span>
                    </button>
                    <button
                      type="button"
                      className={(stats.casosSinAdminPorAprobar || 0) > 0 ? 'admin-dash-stat-alerta' : ''}
                      onClick={() => operarSinAdmin({ soloPorAprobar: true })}
                      disabled={!(stats.casosSinAdminPorAprobar > 0)}
                      title={(stats.casosSinAdminPorAprobar || 0) > 0
                        ? 'Ir a aprobarlos'
                        : 'Ninguno de esos casos espera aprobación'}
                    >
                      <strong>{stats.casosSinAdminPorAprobar || 0}</strong>
                      <span>
                        {(stats.casosSinAdminPorAprobar || 0) > 0
                          ? 'De esos, esperan tu aprobación'
                          : 'De esos, ninguno espera aprobación'}
                      </span>
                    </button>
                  </div>
                </section>
              )}

              <section className="admin-dash-bloque">
                <h2>Municipios con carga</h2>
                <p className="admin-dash-sub super-ranking-ayuda">
                  Tocá un municipio para operar solo ahí (aunque aún no tenga admin).
                  Si falta quien lo lleve, sumalo al proyecto.
                </p>
                {ranking.length === 0 ? (
                  <p className="admin-dash-vacio">No hay carga operativa destacada.</p>
                ) : (
                  <ul className="super-ranking">
                    {[...ranking]
                      .sort((a, b) => {
                        // Primero sin admin con carga (el Super debe atenderlos)
                        const aPri = a.sinAdmin && a.carga > 0 ? 1 : 0;
                        const bPri = b.sinAdmin && b.carga > 0 ? 1 : 0;
                        if (bPri !== aPri) return bPri - aPri;
                        if (a.sinAdmin !== b.sinAdmin) return a.sinAdmin ? -1 : 1;
                        if (b.carga !== a.carga) return b.carga - a.carga;
                        return a.name.localeCompare(b.name);
                      })
                      .map((r, idx) => (
                      <li key={r.id} className={`super-ranking-item${r.sinAdmin ? ' super-ranking-pendiente' : ''}`}>
                        <button
                          type="button"
                          className="super-ranking-btn"
                          onClick={() => {
                            operarCasos({
                              seccion: r.porAprobar > 0 ? 'por_aprobar' : 'reportes',
                              estado: 'pendiente',
                              tenantId: r.id,
                            });
                          }}
                        >
                          <span className="super-ranking-pos">{idx + 1}</span>
                          <span className="super-ranking-info">
                            <strong>{r.name}</strong>
                            <span className="super-meta">
                              {r.typeLabel}
                              {r.sinAdmin
                                ? ' · Sin admin · el Super puede operar o delegar'
                                : ` · ${r.adminCount} admin`}
                            </span>
                          </span>
                          <span className="super-ranking-nums">
                            <em className={r.porAprobar > 0 ? 'alerta' : ''}>{r.porAprobar} por aprobar</em>
                            <em>{r.abiertos} abiertos</em>
                          </span>
                        </button>
                        {r.sinAdmin ? (
                          <button
                            type="button"
                            className="admin-dash-btn admin-dash-btn-primario"
                            onClick={() => {
                              setNuevoTenantId(r.id);
                              irSeccion('admins');
                            }}
                          >
                            Sumar admin
                          </button>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                )}
              </section>

            </div>
          )}

          {seccion === 'estadisticas' && (
            <SuperEstadisticasPanel
              userId={userId}
              headers={headers}
              tenants={tenantsParaSelect}
              stats={stats}
              onIrSeccion={irSeccion}
              onOperarCasos={operarCasos}
              onSumarAdmin={(tenantId) => {
                setNuevoTenantId(tenantId);
                irSeccion('admins');
              }}
            />
          )}

          {seccion === 'sin_jurisdiccion' && (
            <div className="super-seccion">
              <header className="super-seccion-cabecera">
                <div>
                  <h1>Sin jurisdicción</h1>
                  <p>
                    Casos que no cayeron en ningún municipio/comuna. Asignales territorio para que el admin local los vea.
                  </p>
                </div>
              </header>

              <div className="admin-dash-filtros super-sin-tenant-filtros" style={{ marginBottom: '1rem' }}>
                <div className="super-sin-tenant-estados" role="tablist" aria-label="Estado">
                  {[
                    { id: 'por_aprobar', label: 'Por aprobar' },
                    { id: 'aprobados', label: 'Ya aprobados' },
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      role="tab"
                      aria-selected={filtroSinTenantEstado === f.id}
                      className={`admin-dash-btn${filtroSinTenantEstado === f.id ? ' primario' : ''}`}
                      onClick={() => setFiltroSinTenantEstado(f.id)}
                    >
                      {f.label}
                      {' '}
                      <span className="super-sin-tenant-conteo">{sinTenantConteos.porEstado?.[f.id] ?? 0}</span>
                    </button>
                  ))}
                </div>
                <select
                  value={filtroSinTenantCategoria}
                  onChange={(e) => setFiltroSinTenantCategoria(e.target.value)}
                  aria-label="Categoría"
                >
                  {SIN_TENANT_CATEGORIAS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label} ({sinTenantConteos.porCategoria?.[c.id] ?? 0})
                    </option>
                  ))}
                </select>
              </div>

              {cargando ? (
                <p className="admin-dash-vacio">Cargando…</p>
              ) : sinTenantItems.length === 0 ? (
                <p className="admin-dash-vacio">
                  {sinTenantMeta.total === 0
                    ? (filtroSinTenantEstado === 'aprobados'
                      ? 'No hay casos sin jurisdicción ya aprobados en esta categoría.'
                      : 'No hay casos sin jurisdicción por aprobar en esta categoría.')
                    : 'No hay más casos en esta página.'}
                </p>
              ) : (
                <>
                  <p className="admin-dash-sub">
                    {sinTenantMeta.total} caso{sinTenantMeta.total === 1 ? '' : 's'} sin territorio
                    {filtroSinTenantEstado === 'aprobados' ? ' · ya aprobados' : ' · por aprobar'}
                    {' · '}
                    {(SIN_TENANT_CATEGORIAS.find((c) => c.id === filtroSinTenantCategoria) || {}).label}
                    {' · del más antiguo al más nuevo'}
                  </p>
                  <ul className="super-lista">
                    {sinTenantItems.map((c) => (
                      <li key={c.id} className="super-tarjeta">
                        <div className="super-tarjeta-info">
                          <strong>Caso #{c.caseId || '—'}</strong>
                          <span className="super-meta">
                            {CATEGORY_LABEL[c.category] || c.category}
                            {' · '}
                            {STATUS_LABEL[c.status] || c.status}
                            {c.direccion ? ` · ${c.direccion}` : ''}
                          </span>
                          {(c.description || c.objeto) && (
                            <span className="super-contadores">
                              {(c.objeto || c.description || '').slice(0, 120)}
                            </span>
                          )}
                          <small className="super-admins-linea">{fechaTexto(c.createdAt)}</small>
                        </div>
                        <div className="super-tarjeta-acciones super-asignar-caso">
                          <SelectMunicipio
                            value={asignacionLocal[c.id] || ''}
                            onChange={(id) => setAsignacionLocal((prev) => ({
                              ...prev,
                              [c.id]: id,
                            }))}
                            options={tenantsParaSelect}
                            emptyLabel="Elegir jurisdicción…"
                            placeholder="Buscar municipio o comuna…"
                            ariaLabel={`Asignar jurisdicción al caso ${c.caseId || ''}`}
                          />
                          <button
                            type="button"
                            className="admin-dash-btn admin-dash-btn-primario"
                            disabled={accionando || !asignacionLocal[c.id]}
                            onClick={() => asignarTenantCaso(c.id)}
                          >
                            Asignar
                          </button>
                          <button
                            type="button"
                            className="admin-dash-btn"
                            onClick={() => operarCasos({
                              seccion: c.status === 'pendiente_aprobacion'
                                ? 'por_aprobar'
                                : (c.category === 'cosas_perdidas'
                                  ? 'cosas_perdidas'
                                  : c.category === 'reparaciones'
                                    ? 'reparaciones'
                                    : c.category === 'perros_gatos'
                                      ? 'animales'
                                      : 'reportes'),
                              casoId: c.id,
                              sinTenant: true,
                            })}
                          >
                            Ver caso
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                  {(sinTenantMeta.page > 1 || sinTenantMeta.hasMore) && (
                    <div className="admin-dash-paginacion">
                      <button
                        type="button"
                        className="admin-dash-btn"
                        disabled={cargando || sinTenantMeta.page <= 1}
                        onClick={() => cargarSinTenant(sinTenantMeta.page - 1)}
                      >
                        Anterior
                      </button>
                      <span>Página {sinTenantMeta.page}</span>
                      <button
                        type="button"
                        className="admin-dash-btn"
                        disabled={cargando || !sinTenantMeta.hasMore}
                        onClick={() => cargarSinTenant(sinTenantMeta.page + 1)}
                      >
                        Siguiente
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {seccion === 'jurisdicciones' && (
            <div className="super-seccion">
              <header className="super-seccion-cabecera">
                <div>
                  <h1>Jurisdicciones</h1>
                  <p>Municipios, comunas y provincia. Activá o pausá territorios.</p>
                </div>
              </header>

              <div className="admin-dash-filtros super-filtros">
                <SelectMunicipio
                  value={filtroJurisId}
                  onChange={(id) => {
                    setFiltroJurisQ('');
                    setFiltroJurisId(id || '');
                  }}
                  options={opcionesJurisFiltro}
                  emptyLabel="Todas las jurisdicciones"
                  placeholder="Buscar municipio o comuna…"
                  ariaLabel="Buscar jurisdicción"
                />
                <select
                  value={filtroJurisTipo}
                  onChange={(e) => {
                    setFiltroJurisTipo(e.target.value);
                    setFiltroJurisId('');
                    setFiltroSoloSinLimite(false);
                    setFiltroSoloConAdmins(false);
                  }}
                  aria-label="Tipo"
                >
                  <option value="municipality">Municipio</option>
                  <option value="commune">Comuna</option>
                  <option value="province">Provincia</option>
                </select>
                <select
                  value={filtroJurisEstado}
                  onChange={(e) => {
                    setFiltroJurisEstado(e.target.value);
                    setFiltroJurisId('');
                    setFiltroSoloSinLimite(false);
                    setFiltroSoloConAdmins(false);
                  }}
                  aria-label="Estado"
                >
                  <option value="active">Activas</option>
                  <option value="inactive">Inactivas</option>
                  <option value="pending">Pendientes</option>
                </select>
              </div>

              {(filtroSoloSinLimite || filtroSoloConAdmins) && (
                <p className="super-filtro-activo-aviso">
                  {filtroSoloSinLimite ? 'Mostrando solo jurisdicciones sin límite en el mapa. ' : ''}
                  {filtroSoloConAdmins ? 'Mostrando solo jurisdicciones con admin asignado. ' : ''}
                  <button
                    type="button"
                    className="admin-dash-back"
                    onClick={() => {
                      setFiltroSoloSinLimite(false);
                      setFiltroSoloConAdmins(false);
                    }}
                  >
                    Quitar este filtro
                  </button>
                </p>
              )}

              {cargando ? (
                <p className="admin-dash-vacio">Cargando…</p>
              ) : jurisdiccionesVisibles.length === 0 ? (
                <p className="admin-dash-vacio">No hay jurisdicciones con esos filtros.</p>
              ) : (
                <ul className="super-lista">
                  {jurisdiccionesVisibles.map((j) => (
                    <li key={j.id} className="super-tarjeta">
                      <div className="super-tarjeta-info">
                        <strong>{j.name}</strong>
                        <span className="super-meta">
                          {j.typeLabel} · {j.slug}
                          {!j.hasBoundary ? ' · Sin límite' : ''}
                        </span>
                        <span className="super-contadores">
                          {j.porAprobar} por aprobar · {j.abiertos} abiertos · {j.registro} registro · {j.adminCount} admin · {j.operarioCount || 0} operarios
                        </span>
                        {(j.admins || []).length > 0 && (
                          <small className="super-admins-linea">{j.admins.join(', ')}</small>
                        )}
                      </div>
                      <div className="super-tarjeta-acciones">
                        <span className={`admin-dash-estado ${j.status === 'active' ? 'admin-dash-estado-resuelto' : 'admin-dash-estado-rechazado'}`}>
                          {j.status === 'active' ? 'Activa' : (j.status === 'pending' ? 'Pendiente' : 'Inactiva')}
                        </span>
                        {(j.type === 'municipality' || j.type === 'commune') && (
                          <button
                            type="button"
                            className="admin-dash-btn admin-dash-btn-primario"
                            onClick={() => operarCasos({
                              seccion: j.porAprobar > 0 ? 'por_aprobar' : 'reportes',
                              estado: 'pendiente',
                              tenantId: j.id,
                            })}
                          >
                            Ver casos
                          </button>
                        )}
                        {j.status === 'active' ? (
                          <button
                            type="button"
                            className="admin-dash-btn"
                            disabled={accionando}
                            onClick={() => cambiarEstadoJuris(j, 'inactive')}
                          >
                            Desactivar
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="admin-dash-btn admin-dash-btn-primario"
                            disabled={accionando}
                            onClick={() => cambiarEstadoJuris(j, 'active')}
                          >
                            Activar
                          </button>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {seccion === 'admins' && (
            <div className="super-seccion">
              <header className="super-seccion-cabecera">
                <div>
                  <h1>Administradores municipales</h1>
                  <p>Asigná o quitá quién opera cada jurisdicción.</p>
                </div>
              </header>

              <form className="super-form-asignar" onSubmit={asignarAdmin}>
                <input
                  type="email"
                  placeholder="email@municipio.gob.ar"
                  value={nuevoEmail}
                  onChange={(e) => setNuevoEmail(e.target.value)}
                  required
                  aria-label="Email del admin"
                />
                <SelectMunicipio
                  value={nuevoTenantId}
                  onChange={setNuevoTenantId}
                  options={tenantsParaSelect}
                  emptyLabel="Elegí jurisdicción…"
                  placeholder="Buscar municipio…"
                  ariaLabel="Jurisdicción"
                  required
                />
                <button type="submit" className="admin-dash-btn admin-dash-btn-primario" disabled={accionando}>
                  Asignar
                </button>
              </form>

              <div className="admin-dash-filtros super-filtros">
                <input
                  type="search"
                  placeholder="Buscar por email o municipio…"
                  value={filtroAdminQ}
                  onChange={(e) => setFiltroAdminQ(e.target.value)}
                  aria-label="Buscar admin"
                />
              </div>

              {cargando ? (
                <p className="admin-dash-vacio">Cargando…</p>
              ) : admins.length === 0 ? (
                <p className="admin-dash-vacio">Todavía no hay administradores municipales asignados.</p>
              ) : (
                <ul className="super-lista">
                  {admins.map((a) => (
                    <li key={`${a.email}-${a.tenantId}`} className="super-tarjeta">
                      <div className="super-tarjeta-info">
                        <strong>{a.email}</strong>
                        <span className="super-meta">
                          {a.tenantName} · {a.typeLabel}
                        </span>
                      </div>
                      <div className="super-tarjeta-acciones">
                        <button
                          type="button"
                          className="admin-dash-btn"
                          disabled={accionando}
                          onClick={() => quitarAdmin(a)}
                        >
                          Quitar
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {seccion === 'cuadrillas' && (
            <div className="super-seccion">
              <header className="super-seccion-cabecera">
                <div>
                  <h1>Cuadrillas</h1>
                  <p>Operarios de cada municipio: toman casos, piden datos y proponen cierre.</p>
                </div>
              </header>

              <form className="super-form-asignar" onSubmit={asignarOperario}>
                <input
                  type="email"
                  placeholder="email del operario…"
                  value={nuevoOperarioEmail}
                  onChange={(e) => setNuevoOperarioEmail(e.target.value)}
                  required
                  aria-label="Email del operario"
                />
                <SelectMunicipio
                  value={nuevoOperarioTenantId}
                  onChange={setNuevoOperarioTenantId}
                  options={tenantsParaSelect}
                  emptyLabel="Elegí municipio…"
                  placeholder="Buscar municipio…"
                  ariaLabel="Municipio"
                  required
                />
                <button type="submit" className="admin-dash-btn admin-dash-btn-primario" disabled={accionando}>
                  Sumar operario
                </button>
              </form>

              <div className="admin-dash-filtros super-filtros">
                <input
                  type="search"
                  placeholder="Buscar por email o municipio…"
                  value={filtroOperarioQ}
                  onChange={(e) => setFiltroOperarioQ(e.target.value)}
                  aria-label="Buscar operario"
                />
              </div>

              {cargando ? (
                <p className="admin-dash-vacio">Cargando…</p>
              ) : operariosVisibles.length === 0 ? (
                <p className="admin-dash-vacio">
                  {filtroOperarioQ.trim()
                    ? 'Ningún operario coincide con la búsqueda.'
                    : 'Todavía no hay operarios en ningún municipio.'}
                </p>
              ) : (
                <ul className="super-lista">
                  {operariosVisibles.map((o) => (
                    <li key={`${o.email}-${o.tenantId}`} className="super-tarjeta">
                      <div className="super-tarjeta-info">
                        <strong>{o.email}</strong>
                        <span className="super-meta">{o.tenantName}</span>
                      </div>
                      <div className="super-tarjeta-acciones">
                        <button
                          type="button"
                          className="admin-dash-btn"
                          disabled={accionando}
                          onClick={() => quitarOperario(o)}
                        >
                          Quitar
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {seccion === 'usuarios' && (
            <UsuariosPanel
              userId={userId}
              esSuper
              tenantsOptions={tenantsParaSelect}
            />
          )}
        </div>
      </div>

      {pickerOperar && (
        <div
          className="perfil-pedido-fondo"
          role="dialog"
          aria-modal="true"
          aria-label="Elegir municipio para operar"
          onClick={() => {
            setPickerOperar(null);
            setMunicipioPicker('');
            setBusquedaPicker('');
          }}
        >
          <div className="perfil-pedido-modal super-operar-picker" onClick={(e) => e.stopPropagation()}>
            <h4>
              {pickerOperar?.foco?.seccion === 'registro'
                ? 'Registro · elegir municipio'
                : pickerOperar?.foco?.seccion === 'soporte'
                  ? 'Soporte · elegir municipio'
                  : 'Elegir municipio'}
            </h4>
            <p className="perfil-nota">
              {pickerOperar?.foco?.seccion === 'registro'
                ? 'El registro (resueltos, anulados, vencidos) se mira por municipio, sin mezclar toda la provincia.'
                : pickerOperar?.foco?.seccion === 'soporte'
                  ? 'Los pedidos de identidad (DNI, celular, nombre, municipio) se atienden por municipio.'
                  : 'Vas a operar los casos de un solo municipio o comuna, sin mezclar con el resto de la provincia.'}
            </p>
            <input
              type="search"
              className="super-operar-picker-buscar"
              value={busquedaPicker}
              onChange={(e) => setBusquedaPicker(e.target.value)}
              placeholder="Buscar municipio o comuna…"
              aria-label="Buscar municipio"
              autoFocus
            />
            <ul className="super-operar-picker-lista" role="listbox" aria-label="Municipios">
              {municipiosPickerFiltrados.length === 0 ? (
                <li className="super-operar-picker-vacio">Ningún municipio coincide</li>
              ) : (
                municipiosPickerFiltrados.map((t) => (
                  <li key={t.id}>
                    <button
                      type="button"
                      className={String(municipioPicker) === String(t.id) ? 'activo' : ''}
                      onClick={() => {
                        setMunicipioPicker(String(t.id));
                        confirmarPickerOperar(String(t.id));
                      }}
                    >
                      <strong>{t.name}</strong>
                      {t.typeLabel ? <em>{t.typeLabel}</em> : null}
                    </button>
                  </li>
                ))
              )}
            </ul>
            <div className="perfil-pedido-acciones">
              <button
                type="button"
                className="usuarios-ficha-accion"
                onClick={() => {
                  setPickerOperar(null);
                  setMunicipioPicker('');
                  setBusquedaPicker('');
                }}
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SuperDashboard;
