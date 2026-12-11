# CiudadAr — Sistema de reportes ciudadanos georreferenciados

Aplicación web para la provincia de **Tucumán** en la que los vecinos publican avisos en un mapa y el municipio o comuna correspondiente los revisa, los atiende con su cuadrilla y los cierra.

---

## Índice

1. [Qué hace](#qué-hace)
2. [Roles](#roles)
3. [Categorías y estados](#categorías-y-estados)
4. [Tecnologías](#tecnologías)
5. [Estructura del proyecto](#estructura-del-proyecto)
6. [Instalación y puesta en marcha](#instalación-y-puesta-en-marcha)
7. [Scripts del backend](#scripts-del-backend)
8. [Modelo de datos](#modelo-de-datos)
9. [API](#api)
10. [Seguridad y privacidad](#seguridad-y-privacidad)
11. [Limitaciones conocidas](#limitaciones-conocidas)
12. [Solución de problemas](#solución-de-problemas)

---

## Qué hace

- **Mapa único para toda la provincia.** Cada aviso se asigna automáticamente al municipio o comuna donde está el punto, usando los límites oficiales (consulta geoespacial `$geoIntersects` de MongoDB). Cada municipio solo ve y gestiona los suyos.
- **Identidad verificada del vecino.** Para publicar hace falta correo confirmado, nombre, DNI (uno por cuenta), municipio, fotos del DNI (frente y dorso, sacadas con la cámara) y celular confirmado con código.
- **Circuito completo de un caso:** el vecino publica → el municipio aprueba → avisa a la cuadrilla → el operario toma el caso y propone el cierre → el administrador confirma o reabre.
- **Comunicación:** pedidos de datos al vecino, chat entre vecinos para devolver objetos perdidos, notificaciones y derivación de casos sensibles a la oficina que corresponde.
- **Radar:** cosas perdidas y animales cerca de la ubicación del vecino o de otra zona, con aviso de publicaciones nuevas en una zona vigilada.
- **Estadísticas** por municipio y para toda la provincia, con exportación a CSV.

---

## Roles

| Rol | Cómo se asigna | Qué puede hacer |
|-----|----------------|-----------------|
| **Vecino** | Cualquier persona registrada | Publicar avisos, ver el mapa, Mis reportes, Radar, notificaciones, perfil y pedidos de soporte |
| **Administrador municipal** | Su correo se agrega a un municipio o comuna (`npm run admins` o panel super) | Aprobar o anular avisos, gestionar casos, cuadrilla, usuarios, soporte y estadísticas de su jurisdicción |
| **Operario (cuadrilla)** | Lo suma el administrador o el super | Tomar casos, pedir datos al vecino, proponer el cierre |
| **Super administrador** | Su correo está en `ADMIN_USERS` del `.env` | Todo lo anterior en cualquier jurisdicción, más activar o pausar jurisdicciones, asignar admins y cuadrillas y atender casos sin jurisdicción |

---

## Categorías y estados

### Categorías

| Categoría | Subtipos | Visibilidad |
|-----------|----------|-------------|
| `reparaciones` | — | Pública |
| `familias` | `violencia`, `hijos`, `calle` | **Privada**: solo quien la creó y el municipio |
| `perros_gatos` | `abandonado`, `perdido`, `adopcion` | Pública, con celular de contacto |
| `cosas_perdidas` | `perdi`, `encontre` | Pública, con chat entre vecinos |

### Estados

| Estado | Significado |
|--------|-------------|
| `pendiente_aprobacion` | En revisión: lo ven solo quien lo creó y el municipio |
| `pendiente` | Publicado, sin atender |
| `en_proceso` | El municipio o la cuadrilla lo está atendiendo |
| `pendiente_cierre` | La cuadrilla propuso el cierre; falta que el administrador lo confirme |
| `resuelto` | Cerrado |
| `rechazado` | Anulado |

Los casos **nunca se borran físicamente**: al resolverse, anularse o vencer pasan al **Registro** (borrado lógico con `eliminadoAt`) y se pueden reabrir. Los avisos de **perros y gatos** y de **cosas perdidas** vencen **15 días después de aprobados** y el vecino puede renovarlos.

### Límites

- Hasta **5 reportes cada 24 horas** por cuenta.
- La foto del reporte es **obligatoria**.
- Las fotos del DNI pueden pesar hasta 6 MB cada una.

---

## Tecnologías

**Frontend**
- React 18 (Create React App)
- Google Maps (`@react-google-maps/api`)
- Firebase Authentication (correo y contraseña, y Google)
- Axios
- CSS propio

**Backend**
- Node.js y Express
- MongoDB con Mongoose (incluye índices geoespaciales `2dsphere`)
- Multer en memoria: las imágenes se guardan dentro de MongoDB
- Google Maps Platform para geocodificación y rutas de la guía del operario

---

## Estructura del proyecto

```
CiudadAr/
├── backend/
│   ├── config/admins.js          # Super admins (desde ADMIN_USERS)
│   ├── data/tucuman.geojson      # Límites oficiales: provincia, 19 municipios y 93 comunas
│   ├── models/                   # marker, usuario, tenant, notificacion, chatMensaje
│   ├── routes/
│   │   ├── markerRoutes.js       # Casos: vecino, admin, cuadrilla, chat, imágenes
│   │   ├── usuarioRoutes.js      # Perfil, identidad, OTP, soporte, usuarios
│   │   ├── superRoutes.js        # Panel super: jurisdicciones, admins, estadísticas
│   │   ├── notificacionRoutes.js
│   │   ├── publicRoutes.js       # Mapa público
│   │   ├── geocodeRoutes.js      # Direcciones (Google)
│   │   └── rutasRoutes.js        # Guía de recorrido del operario
│   ├── scripts/                  # Importación, admins, datos de prueba
│   │   └── fotos-semilla/        # Fotos por categoría para los datos de prueba
│   ├── utils/                    # Jurisdicciones, vencimientos, estadísticas, notificaciones
│   ├── server.js
│   └── .env.example
├── public/
├── src/
│   ├── App.js                    # Flujo de acceso y ruteo por rol
│   └── components/
│       ├── Login.js, VerificarEmail.js, CompletarCelular.js, VerificarCelular.js
│       ├── MapComponent.js       # Mapa del vecino
│       ├── Barra.js, MiPerfil.js
│       ├── AdminDashboard.js     # Panel municipal
│       ├── OperarioDashboard.js  # Panel de cuadrilla
│       ├── SuperDashboard.js     # Panel super
│       └── Estadisticas*.js, UsuariosPanel.js, ChatReclamo.js, …
├── GUIA_DE_PRUEBA.md
└── README.md
```

---

## Instalación y puesta en marcha

### Requisitos

- Node.js y npm (desarrollado con Node 20)
- Una base de datos MongoDB (local o MongoDB Atlas)
- Conexión a internet (Firebase y Google Maps)

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env      # completar los valores
npm run import            # solo la primera vez: carga Tucumán, sus municipios y comunas
npm start
```

Deberías ver `Server is running on port 5001` y `Connected to MongoDB`.

**Variables de `backend/.env`:**

| Variable | Obligatoria | Descripción |
|----------|-------------|-------------|
| `MONGODB_URI` | Sí | Conexión a MongoDB |
| `ADMIN_USERS` | Sí | Correos de los super administradores, separados por coma |
| `PORT` | No | Puerto del backend (por defecto `5001`) |
| `GOOGLE_MAPS_API_KEY` | No | Clave para direcciones y rutas (si falta, usa la del código) |
| `OTP_DEMO` | No | Con `0` deja de mostrar el código del celular en pantalla |

### 2. Frontend

Desde la raíz del proyecto:

```bash
npm install
npm start
```

Se abre en `http://localhost:3000`.

> El frontend llama al backend en `http://localhost:5001`, y el backend acepta pedidos solo de `localhost:3000` y `localhost:3001`. Los dos tienen que correr en la misma computadora.

### 3. Primer uso

1. Registrar una cuenta con el correo puesto en `ADMIN_USERS`: entra como super administrador.
2. Desde el panel super, en **Admins**, asignar administradores a los municipios. También se puede hacer con `npm run admins`.
3. Opcional: cargar casos de prueba con `npm run seed:completo`.

---

## Scripts del backend

Todos se corren desde `backend/`.

| Comando | Qué hace |
|---------|----------|
| `npm start` | Inicia el servidor |
| `npm run import` | Importa los límites de Tucumán y reasigna los casos existentes. Se puede volver a correr sin duplicar datos |
| `npm run admins -- list` | Lista quién administra cada jurisdicción |
| `npm run admins -- find "yerba"` | Busca el identificador (*slug*) de un municipio |
| `npm run admins -- add <slug> <correo>` | Asigna un administrador |
| `npm run admins -- remove <slug> <correo>` | Quita un administrador |
| `npm run seed:completo` | Crea casos de prueba de todas las categorías y estados, con fotos de `scripts/fotos-semilla/`. Exige una base sin casos |
| `npm run seed:completo -- --agregar` | Igual, pero agrega a los casos existentes |
| `npm run seed:completo:smt-talitas` | Agrega casos solo en San Miguel de Tucumán y Las Talitas |
| `npm run seed` / `npm run seed:limpiar` | Datos de prueba simples / borrarlos |
| `npm run seed:borrar` | ⚠️ Borra **todos** los casos, chats y notificaciones (no toca usuarios ni jurisdicciones) |
| `npm run probar:limite` | Prueba el tope de 5 reportes en 24 h (con el backend corriendo) |
| `npm run probar:limite:limpiar` | Borra los casos de esa prueba |

**Fotos de prueba:** `scripts/fotos-semilla/` tiene una carpeta por categoría (`reparaciones/`, `familias/`, `cosas_perdidas/`, `perros_gatos/<subtipo>/`) y `resolucion/` para las fotos de "cómo quedó". Acepta JPG, PNG, WEBP y AVIF de hasta 2 MB. Si una carpeta está vacía, se usa una imagen de color liso.

---

## Modelo de datos

### Marker (caso)

Campos principales:

| Campo | Descripción |
|-------|-------------|
| `caseId` | Número de caso visible (#1, #2…) |
| `lat`, `lng`, `direccion` | Ubicación |
| `tenant`, `province` | Jurisdicción asignada automáticamente |
| `category` | Categoría |
| `familiasTipo`, `animalTipo`, `perdidaTipo`, `objeto` | Subtipos y detalle |
| `status` | Estado |
| `description`, `date`, `time` | Descripción, fecha y hora del reporte |
| `image` | Foto (binario en MongoDB) |
| `createdBy` | Correo de quien lo publicó |
| `contacto` | Celular de contacto (animales) |
| `aprobadoAt` | Fecha de aprobación; desde ahí cuenta el vencimiento |
| `atendidoPor`, `cierrePropuestoPor`, `notaCuadrilla`, `respuestaCuadrilla` | Trabajo de la cuadrilla |
| `colaAdminAt`, `motivoCola` | Orden en la cola del administrador y casos omitidos |
| `pideDatosMensaje`, `respuestaDatosMensaje`, `respuestaDatosImage` | Pedido de datos al vecino y su respuesta |
| `claims`, `chatAbiertoPor`, `confirmacionesPerdida` | Reclamos y devolución en cosas perdidas |
| `resolvedBy`, `resolutionDescription`, `resolutionImage` | Resolución informada por un vecino |
| `avisadoAt` | Derivado a la oficina correspondiente |
| `eliminadoAt`, `eliminadoPor`, `motivoEliminacion` | Paso al Registro (borrado lógico) |

### Usuario

Correo, nombre, DNI (único), celular y su confirmación por OTP, fotos del DNI, proveedor (`correo` o `google`), municipio de residencia, estado de la cuenta (activa o desactivada), pedido de soporte y zona vigilada del Radar.

### Tenant (jurisdicción)

Nombre, slug, código oficial, tipo (`province`, `municipality` o `commune`), provincia a la que pertenece, límite geográfico (GeoJSON con índice `2dsphere`), administradores, operarios y estado (`active`, `inactive` o `pending`).

### Otros

- `Notificacion`: avisos para vecinos, administradores y operarios.
- `ChatMensaje`: mensajes del chat de cosas perdidas, con imagen opcional.

---

## API

Todas las rutas privadas identifican al usuario con el header `x-user-id` (su correo).

| Prefijo | Contenido |
|---------|-----------|
| `GET /api/auth/me` | Rol del usuario (`PUBLIC_USER`, `JURISDICTION_ADMIN`, `OPERARIO`, `SUPER_ADMIN`) y sus jurisdicciones |
| `/api/markers` | Crear, editar y listar casos; imágenes; resolver; renovar; reclamos y chat; acciones de admin y cuadrilla (aprobar, rechazar, avisar a cuadrilla, proponer, confirmar o reabrir cierre, omitir y retomar, pedir datos, reabrir desde el Registro); panel y estadísticas |
| `/api/usuarios` | Perfil (`/me`), alta de cuenta, disponibilidad de DNI, fotos del DNI, OTP de celular, ubicación y zona vigilada, municipios, soporte y gestión de usuarios (desactivar, activar, liberar datos) |
| `/api/super` | Estadísticas y ranking provincial, jurisdicciones, admins, casos sin jurisdicción |
| `/api/notificaciones` | Listar y marcar como leídas |
| `/api/public/markers` | Casos visibles del mapa público |
| `/api/geocode` | Direcciones (búsqueda e inversa) |
| `/api/rutas/guia` | Ruta para la guía del operario |

---

## Seguridad y privacidad

- **Autenticación** con Firebase: correo con confirmación por enlace, o cuenta de Google.
- **Una cuenta por DNI.** El DNI se valida antes de crear la cuenta.
- **Fotos del DNI** sacadas con la cámara en el momento (no se pueden subir desde la galería). Solo las ven los administradores.
- **Avisos de Familias** ocultos para los demás vecinos.
- **Cada administrador** accede solo a los casos y usuarios de su jurisdicción.
- **Borrado lógico:** los casos quedan en el Registro.
- **Datos sensibles fuera del código:** la conexión a la base y los super admins van en `backend/.env`, que no se sube al repositorio.

---

## Limitaciones conocidas

- **El backend no verifica el token de Firebase.** Confía en el header `x-user-id`. Para producción habría que validar el ID token con Firebase Admin en cada pedido.
- **No hay SMS real.** El código del celular se muestra en pantalla ("modo demo") y en la consola del backend.
- **Direcciones fijas:** el frontend apunta a `http://localhost:5001` y CORS acepta solo `localhost`. Para usarlo desde otro dispositivo hay que configurar dominio y HTTPS.
- **Claves en el código:** la clave de Google Maps del frontend está en `src/components/Home.js` y la configuración de Firebase en `src/components/credenciales.js`.

---

## Solución de problemas

| Problema | Solución |
|----------|----------|
| `Error connecting to MongoDB … ENOTFOUND` | Revisar `MONGODB_URI`. Si es Atlas, reanudar el cluster si está pausado |
| La app no carga datos | Verificar que el backend esté corriendo en el puerto 5001 |
| Error de CORS | Abrir el frontend en `localhost:3000` o `localhost:3001` |
| No aparece el panel de administración | Super: el correo tiene que estar en `ADMIN_USERS` (y reiniciar el backend). Municipal: revisar con `npm run admins -- list` |
| No aparecen municipios para elegir | Correr `npm run import` |
| Un caso dice "Fuera de las jurisdicciones registradas" | El punto está fuera de Tucumán o en una jurisdicción no activa |
| Desaparecieron casos del mapa | Revisar los Filtros. Los resueltos, anulados y vencidos están en el **Registro** |
| La cámara no abre | Dar permiso de cámara al navegador; solo funciona en `localhost` o con HTTPS |
