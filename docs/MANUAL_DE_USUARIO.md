<div align="center">

# MANUAL DE USUARIO

## CiudadAr  
### Sistema de reportes ciudadanos georreferenciados  
#### Provincia de Tucumán

<br/><br/>

**Institución:** _________________________________  

**Carrera / Materia:** _________________________________  

**Autores / Integrantes:**  
_________________________________  
_________________________________  
_________________________________  

**Docente:** _________________________________  

**Año:** ________  

<br/><br/>

*Documento de uso de la aplicación · No incluye código fuente ni instalación de servidores*

</div>

---

# Instrucciones para armar el PDF de entrega

1. Abrí este archivo en **Word**, **Google Docs** o **Typora**.
2. Completá los datos de la **portada**.
3. Pegá las **capturas de pantalla** en los recuadros marcados como *Figura* (Print Screen o captura del celular/PC).
4. Exportá / guardá como **PDF**.
5. Entregá el PDF junto con la **carpeta del proyecto** (ZIP o enlace al repositorio).

**Consejo:** usá capturas reales de tu demo; el profesor valora ver la interfaz funcionando.

---

# Índice

1. Introducción  
2. Roles del sistema  
3. Requisitos  
4. Acceso: registro e inicio de sesión  
5. Vecino: identidad y celular  
6. Vecino: mapa, filtros y reportes  
7. Vecino: Mis reportes, Radar y notificaciones  
8. Vecino: Mi perfil y soporte  
9. Administrador municipal  
10. Operario / Cuadrilla  
11. Super administrador  
12. Glosario de estados  
13. Preguntas frecuentes  
14. Anexos  

---

# 1. Introducción

## 1.1 ¿Qué es CiudadAr?

CiudadAr es una aplicación web para que los vecinos de municipios y comunas de Tucumán **publiquen avisos en un mapa** (reparaciones urbanas, animales, cosas perdidas y situaciones de familias) y para que el **municipio** los revise, atienda y cierre, con apoyo de una **cuadrilla** en el terreno.

## 1.2 Objetivo de este manual

Explicar, paso a paso y en lenguaje sencillo, cómo usar CiudadAr según el tipo de usuario. **No** es un manual técnico de programación.

## 1.3 Tecnologías (referencia breve)

La aplicación está desarrollada principalmente en **JavaScript**, con interfaz en **React** y estilos en **CSS**, servidor en **Node.js / Express**, base de datos **MongoDB**, autenticación con **Firebase** y mapas con **Leaflet / Google Maps**.

---

# 2. Roles del sistema

| Rol | Quién es | Pantalla principal |
|-----|----------|--------------------|
| **Vecino** | Ciudadano | Mapa |
| **Administrador municipal** | Personal del municipio | Panel del municipio |
| **Operario / Cuadrilla** | Personal de terreno | Panel de casos |
| **Super administrador** | Equipo CiudadAr / provincia | Panel Super |

- El **vecino** debe completar identidad (nombre, DNI, celular, municipio y fotos del DNI) antes de usar el mapa.  
- El **admin** aprueba y gestiona casos de su jurisdicción; puede abrir **Vista vecino**.  
- El **operario** toma casos y propone cierres; el admin confirma.  
- El **Super** administra municipios, admins y cuadrillas; para atender casos elige un municipio y **Opera casos**.

---

# 3. Requisitos

- Navegador actualizado (Chrome, Edge, Firefox o Safari).  
- Conexión a internet.  
- Correo electrónico válido.  
- En el celular/PC del vecino: permiso de **cámara** (fotos del DNI) y, si se pide, **ubicación**.  
- Contraseña de al menos **6 caracteres** (registro con correo).

> Administradores, operarios y Super **no** pasan por el formulario de DNI ni por la confirmación OTP de celular del vecino.

---

# 4. Acceso: registro e inicio de sesión

## 4.1 Crear cuenta (vecino)

1. En la pantalla de inicio, tocá **Registrarse**.  
2. Completá: Correo, Contraseña, Nombre y apellido, DNI (7 u 8 números) y Celular.  
3. Tocá **Registrarse**.  
4. Confirmá el correo que recibís.  
5. En la app, tocá **Ya confirmé, entrar** (o **Reenviar correo** si no llegó).

También podés usar **Registrarse con Google**.

```
┌────────────────────────────────────────────────────────────┐
│  FIGURA 1 — Pantalla de inicio / registro                  │
│                                                            │
│            [ Pegá aquí la captura de pantalla ]            │
│                                                            │
└────────────────────────────────────────────────────────────┘
```

*Figura 1. Pantalla de acceso a CiudadAr.*

## 4.2 Iniciar sesión

1. Correo + Contraseña → **Iniciar sesión**.  
2. O **Iniciar sesión con Google**.

## 4.3 Olvidé mi contraseña

1. Tocá **Olvidé mi contraseña**.  
2. Ingresá el correo y seguí el enlace recibido.

## 4.4 Cuenta desactivada

Si el municipio desactivó la cuenta, aparece **Cuenta desactivada** y no se puede usar la app hasta la reactivación.

```
┌────────────────────────────────────────────────────────────┐
│  FIGURA 2 — Mensaje de cuenta desactivada (si aplica)      │
│            [ Pegá aquí la captura ]                        │
└────────────────────────────────────────────────────────────┘
```

---

# 5. Vecino: identidad y celular

El **perfil completo** exige: nombre, DNI, celular confirmado, municipio (o “aún no activo”) y fotos del DNI (frente y dorso).

## 5.1 Completá tu identidad

1. Completá los campos habilitados.  
2. Buscá tu **municipio o comuna**. Si no figura, elegí la opción de municipio aún no activo (atiende CiudadAr).  
3. Sacá fotos con **Abrir cámara · frente** y **Abrir cámara · dorso**.  
   **Importante:** solo cámara con encuadre; no se sube desde la galería.  
4. Tocá **Guardar y continuar**.

Si el municipio liberó un solo dato, el título puede decir **Completá el dato liberado**.

```
┌────────────────────────────────────────────────────────────┐
│  FIGURA 3 — Completar identidad                            │
│            [ Pegá aquí la captura ]                        │
└────────────────────────────────────────────────────────────┘
```

*Figura 3. Formulario de identidad del vecino.*

```
┌────────────────────────────────────────────────────────────┐
│  FIGURA 4 — Captura de fotos del DNI (cámara)              │
│            [ Pegá aquí la captura ]                        │
└────────────────────────────────────────────────────────────┘
```

*Figura 4. Toma de fotos del DNI con cámara.*

## 5.2 Confirmá tu celular

1. Revisá el número.  
2. **Enviar código**.  
3. Ingresá el código de **6 dígitos**.  
4. **Confirmar celular**.

```
┌────────────────────────────────────────────────────────────┐
│  FIGURA 5 — Confirmación de celular (OTP)                  │
│            [ Pegá aquí la captura ]                        │
└────────────────────────────────────────────────────────────┘
```

*Figura 5. Pantalla de verificación del celular.*

---

# 6. Vecino: mapa, filtros y reportes

## 6.1 Menú del mapa

| Opción | Función |
|--------|---------|
| **Filtros** | Qué pines ver |
| **Reportar** | Publicar aviso |
| **Mis reportes** | Avisos propios |
| **Radar** | Cosas/animales cerca |
| **Notificaciones** | Avisos del sistema |
| **Mi perfil** | Datos y soporte |
| **Salir** | Cerrar sesión |

También: zoom, **Mi ubicación** y leyenda de colores.

```
┌────────────────────────────────────────────────────────────┐
│  FIGURA 6 — Mapa principal con menú                        │
│            [ Pegá aquí la captura ]                        │
└────────────────────────────────────────────────────────────┘
```

*Figura 6. Vista del mapa para el vecino.*

## 6.2 Filtros

1. Abrí **Filtros**.  
2. Elegí categoría y, si aplica, subtipo.  
3. Opcional: **Solo mis reportes**.  
4. **Ver en el mapa**.

**Privacidad — Familias:** los avisos de Familias de otras personas no se muestran en el mapa público.

```
┌────────────────────────────────────────────────────────────┐
│  FIGURA 7 — Panel de filtros                               │
│            [ Pegá aquí la captura ]                        │
└────────────────────────────────────────────────────────────┘
```

## 6.3 Publicar un reporte

1. Centrá el mapa en el lugar.  
2. Tocá **Reportar**.  
3. Elegí el tipo:

### Reparaciones
Problemas urbanos (descripción, zona, foto, ubicación).

### Familias
Ejemplos: violencia en la casa; hijos descuidados o lastimados; persona en situación de calle.  
Tratamiento sensible: el municipio puede derivar a oficinas sin exponer datos del vecino en el mapa.

### Perros y gatos
Abandonado · Perdido · En adopción (con celular de contacto si corresponde).

### Cosas perdidas
Indicá **Perdí** o **Encontré**, con descripción, zona y foto.

4. Completá los datos y confirmá.

Tras publicar, el aviso suele quedar **En revisión** hasta la aprobación municipal. Puede aparecer una sugerencia de casos cercanos similares. Algunos avisos vencen (p. ej. a los 15 días desde la aprobación) y se pueden renovar.

```
┌────────────────────────────────────────────────────────────┐
│  FIGURA 8 — Formulario de reporte                          │
│            [ Pegá aquí la captura ]                        │
└────────────────────────────────────────────────────────────┘
```

*Figura 8. Publicación de un aviso.*

## 6.4 Acciones sobre tu aviso

Según el estado: ver ficha, editar/eliminar (si aplica), **reportar que resolví**, responder pedidos de datos, reclamar / chat en cosas perdidas, **renovar publicación**.

---

# 7. Vecino: Mis reportes, Radar y notificaciones

## 7.1 Mis reportes

- **Activos:** en curso.  
- **Registro:** cerrados, anulados o vencidos.  

Podés buscar, filtrar y abrir en el mapa.

```
┌────────────────────────────────────────────────────────────┐
│  FIGURA 9 — Mis reportes                                   │
│            [ Pegá aquí la captura ]                        │
└────────────────────────────────────────────────────────────┘
```

## 7.2 Radar

1. Elegí **Cosas** o **Animales**.  
2. **Cerca** o **Míos**.  
3. Origen: **Cerca de mí** (GPS) u **Otra zona**.  
4. Radio aproximado: **500 m a 8 km**.

**Zona vigilada:** **Vigilar esta zona** / Actualizar / Ver / Dejar de vigilar.

```
┌────────────────────────────────────────────────────────────┐
│  FIGURA 10 — Radar                                         │
│            [ Pegá aquí la captura ]                        │
└────────────────────────────────────────────────────────────┘
```

*Figura 10. Radar de avisos cercanos.*

## 7.3 Notificaciones

Abrí **Notificaciones**, tocá un aviso para ir al caso, y usá **Marcar todas leídas** si está disponible.

```
┌────────────────────────────────────────────────────────────┐
│  FIGURA 11 — Notificaciones                                │
│            [ Pegá aquí la captura ]                        │
└────────────────────────────────────────────────────────────┘
```

---

# 8. Vecino: Mi perfil y soporte

## 8.1 Datos del perfil

| Dato | Cambio directo | Corrección |
|------|----------------|------------|
| Nombre y apellido | Solo si aún no está fijo | Soporte → **Editar** |
| DNI | Solo si aún no está fijo | Soporte |
| Fotos del DNI | No desde el perfil | Soporte |
| Correo | No | — |
| Municipio | No desde el perfil | Soporte |
| Celular | Sí (pide código si cambia) | Desde el perfil |

```
┌────────────────────────────────────────────────────────────┐
│  FIGURA 12 — Mi perfil                                     │
│            [ Pegá aquí la captura ]                        │
└────────────────────────────────────────────────────────────┘
```

*Figura 12. Perfil del vecino.*

## 8.2 Pedir a soporte

1. Tocá **Editar** en el dato bloqueado.  
2. Escribí el motivo.  
3. Confirmá → pedido **pendiente**.  
4. Cuando **liberen** el dato: cerrá sesión o recargá y completalo.  
5. Si responden **sin liberar**, vas a ver la nota del municipio.

**Reglas:** un solo pedido pendiente a la vez; se libera un solo campo (nombre, DNI, fotos o municipio).

```
┌────────────────────────────────────────────────────────────┐
│  FIGURA 13 — Pedido de soporte                             │
│            [ Pegá aquí la captura ]                        │
└────────────────────────────────────────────────────────────┘
```

## 8.3 Cambiar contraseña

Si entraste con correo: **Cambiar contraseña** (actual + nueva, mín. 6 caracteres).  
Si entraste con Google: se gestiona en Google.

---

# 9. Administrador municipal

## 9.1 Menú del panel

| Sección | Función |
|---------|---------|
| **Inicio** | Tablero de atención |
| **Estadísticas** | Indicadores (KPI) del municipio |
| **Por aprobar** | Casos en revisión |
| **Reportes** | Cola de reportes |
| **Reparaciones** | Cola de reparaciones |
| **Cosas perdidas** | Objetos |
| **Animales** | Abandonados / Perdidos / Adopción |
| **Registro** | Histórico de bajas |
| **Cuadrilla** | Alta/baja de operarios |
| **Usuarios** | Vecinos |
| **Soporte** | Pedidos de identidad |
| **Mi perfil** | Cuenta de trabajo |

```
┌────────────────────────────────────────────────────────────┐
│  FIGURA 14 — Inicio del administrador                      │
│            [ Pegá aquí la captura ]                        │
└────────────────────────────────────────────────────────────┘
```

*Figura 14. Panel del administrador municipal.*

## 9.2 Por aprobar

1. Abrí el caso.  
2. Revisá foto, texto, ubicación y reportante.  
3. **Aprobar** o **Anular / No aprobar**.  
4. Opcional: **Pedir datos al vecino**.

```
┌────────────────────────────────────────────────────────────┐
│  FIGURA 15 — Cola Por aprobar / ficha del caso             │
│            [ Pegá aquí la captura ]                        │
└────────────────────────────────────────────────────────────┘
```

## 9.3 Reportes y Reparaciones

Filtros: **Por atender** / **Omitidos**.  
Acciones: pedir datos, **Avisar a cuadrilla**, omitir/retomar, confirmar cierre de cuadrilla o **Reabrir · en proceso**, cerrar/anular, ver perfil del reportante, mensajes.

## 9.4 Cosas perdidas y Animales

Gestión de avisos de objetos y de animales. En casos sensibles: **Avisar oficina** (derivación a áreas competentes).

## 9.5 Registro

Filtros: Resuelto · Anulado · Vencido · Oficina avisada; categoría; período; búsqueda.  
Acción: **Reabrir caso del Registro**.

```
┌────────────────────────────────────────────────────────────┐
│  FIGURA 16 — Registro municipal                            │
│            [ Pegá aquí la captura ]                        │
└────────────────────────────────────────────────────────────┘
```

## 9.6 Cuadrilla

1. Email del operario + municipio.  
2. **Sumar operario**.  
3. **Quitar** cuando corresponda.

El operario propone cierre; el admin confirma.

## 9.7 Usuarios

Buscar por email, nombre o DNI · Activos / Desactivados · ficha con identidad.  
Acciones: **Liberar** nombre/DNI/municipio/fotos · **Desactivar** / **Activar** cuenta.

```
┌────────────────────────────────────────────────────────────┐
│  FIGURA 17 — Panel Usuarios                                │
│            [ Pegá aquí la captura ]                        │
└────────────────────────────────────────────────────────────┘
```

## 9.8 Soporte (identidad)

Filtros: **Pendientes** · **Liberados** · **Respondidos**.  
Por pedido: **Liberar [dato]** o **Responder sin liberar**.

```
┌────────────────────────────────────────────────────────────┐
│  FIGURA 18 — Sección Soporte                               │
│            [ Pegá aquí la captura ]                        │
└────────────────────────────────────────────────────────────┘
```

*Figura 18. Atención de pedidos de identidad.*

## 9.9 Estadísticas

Indicadores del municipio (**KPI** = *Key Performance Indicator*, número clave: casos abiertos, usuarios nuevos, etc.). Períodos 7 / 30 / 90 días o personalizado; exportación CSV si está disponible.

```
┌────────────────────────────────────────────────────────────┐
│  FIGURA 19 — Estadísticas del municipio                    │
│            [ Pegá aquí la captura ]                        │
└────────────────────────────────────────────────────────────┘
```

## 9.10 Vista vecino

El admin puede abrir el mapa (**Vista vecino**) y volver al **Dashboard admin**.

---

# 10. Operario / Cuadrilla

## 10.1 Menú

**Inicio** · **Casos** · **Registro** · Notificaciones · **Mi perfil**

```
┌────────────────────────────────────────────────────────────┐
│  FIGURA 20 — Panel de cuadrilla                            │
│            [ Pegá aquí la captura ]                        │
└────────────────────────────────────────────────────────────┘
```

## 10.2 Atender un caso

1. Filtrá: **Por tomar** / **En atención** / **Cierre propuesto · esperando al admin**.  
2. Abrí el caso.  
3. **Tomar · En atención**.  
4. Opcional: **Iniciar guía** GPS.  
5. **Pedir datos al vecino** si hace falta.  
6. **Proponer cierre** (nota y foto del trabajo si se pide).  
7. Esperá confirmación del admin.  
8. Respondé mensajes del admin.

**No hace el operario:** aprobar casos, confirmar cierre final, ni gestionar Usuarios/Soporte.

```
┌────────────────────────────────────────────────────────────┐
│  FIGURA 21 — Ficha de caso en atención                     │
│            [ Pegá aquí la captura ]                        │
└────────────────────────────────────────────────────────────┘
```

---

# 11. Super administrador

## 11.1 Menú Super

| Sección | Función |
|---------|---------|
| **Inicio** | Gobernanza provincial |
| **Estadísticas** | Indicadores globales / por municipio |
| **Jurisdicciones** | Activar / pausar municipios y comunas |
| **Admins** | Asignar / quitar admins |
| **Cuadrillas** | Asignar / quitar operarios |
| **Usuarios** | Vecinos por municipio |
| **Sin jurisdicción** | Casos sin municipio |
| **Registro / Soporte / Operar casos** | Entra al panel de un municipio elegido |
| **Vista vecino** | Mapa |

```
┌────────────────────────────────────────────────────────────┐
│  FIGURA 22 — Panel Super (Inicio)                          │
│            [ Pegá aquí la captura ]                        │
└────────────────────────────────────────────────────────────┘
```

*Figura 22. Tablero del Super administrador.*

## 11.2 Operar un municipio

1. Tocá **Operar casos** (o Registro / Soporte).  
2. Elegí municipio/comuna.  
3. Entrá con banner **Super · operando**.  
4. Cambiá de municipio si hace falta.  
5. Volvé con **Panel super**.

```
┌────────────────────────────────────────────────────────────┐
│  FIGURA 23 — Selector de municipio / operando              │
│            [ Pegá aquí la captura ]                        │
└────────────────────────────────────────────────────────────┘
```

## 11.3 Jurisdicciones, Admins y Cuadrillas

Activar o pausar jurisdicciones; asignar emails a admins y operarios; gestionar **Sin jurisdicción**.

```
┌────────────────────────────────────────────────────────────┐
│  FIGURA 24 — Jurisdicciones o Admins                       │
│            [ Pegá aquí la captura ]                        │
└────────────────────────────────────────────────────────────┘
```

---

# 12. Glosario de estados

### Vecino
| Estado | Significado |
|--------|-------------|
| En revisión | Esperando aprobación |
| Publicado / pendiente de atención | Aprobado, sin atender |
| El municipio lo está atendiendo | En proceso |
| Cierre propuesto | Falta confirmación del admin |
| Resuelto / Anulado | Cierre |

### Admin / Super
Por aprobar · Publicado · En proceso · Resuelto · Anulado  
Registro: Resuelto · Anulado · Vencido · Oficina avisada  

### Operario
Por tomar · En atención · Cierre propuesto · esperando al admin  

---

# 13. Preguntas frecuentes

**¿Puedo cambiar solo mi DNI o nombre?**  
No, una vez fijos. Pedí soporte en Mi perfil; el municipio libera el dato y lo volvés a cargar.

**¿Por qué fotos del DNI con cámara?**  
Para reducir cuentas falsas e identificar al reportante.

**¿Quién ve Familias?**  
Es sensible: no se publica como pin abierto de otros; lo gestiona el municipio.

**¿Qué es un KPI?**  
Indicador clave de rendimiento (ej.: casos abiertos, usuarios nuevos).

**¿Funciona en el celular?**  
Sí, como aplicación web en el navegador.

***¿Mi municipio no figura?**  
Elegí la opción de municipio aún no activo; atiende CiudadAr.

**Liberaron un dato y sigue igual**  
Confirmá que usaron **Liberar** (no “sin liberar”), recargá o cerrá sesión y completá el campo vacío.

---

# 14. Anexos

## Anexo A — Resumen rápido

| Quiero… | Rol | Ir a… |
|---------|-----|-------|
| Reportar un bache | Vecino | Mapa → Reportar → Reparaciones |
| Buscar algo perdido cerca | Vecino | Radar → Cosas |
| Corregir mi DNI | Vecino | Mi perfil → Editar (soporte) |
| Aprobar un aviso | Admin | Por aprobar |
| Mandar a cuadrilla | Admin | Ficha → Avisar a cuadrilla |
| Liberar un nombre | Admin / Super | Soporte → Liberar |
| Tomar un caso | Operario | Casos → Por tomar |
| Activar un municipio | Super | Jurisdicciones |
| Ver números provinciales | Super | Estadísticas |

## Anexo B — Lista de capturas sugeridas (checklist)

Marcá las que ya pegaste:

- [ ] Fig. 1 — Login / registro  
- [ ] Fig. 2 — Cuenta desactivada (opcional)  
- [ ] Fig. 3 — Completar identidad  
- [ ] Fig. 4 — Cámara DNI  
- [ ] Fig. 5 — OTP celular  
- [ ] Fig. 6 — Mapa  
- [ ] Fig. 7 — Filtros  
- [ ] Fig. 8 — Reportar  
- [ ] Fig. 9 — Mis reportes  
- [ ] Fig. 10 — Radar  
- [ ] Fig. 11 — Notificaciones  
- [ ] Fig. 12 — Mi perfil  
- [ ] Fig. 13 — Soporte (pedido)  
- [ ] Fig. 14 — Panel admin Inicio  
- [ ] Fig. 15 — Por aprobar  
- [ ] Fig. 16 — Registro  
- [ ] Fig. 17 — Usuarios  
- [ ] Fig. 18 — Soporte admin  
- [ ] Fig. 19 — Estadísticas  
- [ ] Fig. 20 — Panel operario  
- [ ] Fig. 21 — Caso en atención  
- [ ] Fig. 22 — Panel Super  
- [ ] Fig. 23 — Operar municipio  
- [ ] Fig. 24 — Jurisdicciones / Admins  

## Anexo C — Datos de la entrega

| Ítem | Completar |
|------|-----------|
| Nombre del sistema | CiudadAr |
| Carpeta / repositorio del proyecto | _______________________ |
| Link (si aplica) | _______________________ |
| Contacto del grupo | _______________________ |

---

**Fin del Manual de usuario — CiudadAr**
