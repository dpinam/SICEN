# ESPECIFICACIÓN DE DISEÑO DE SOFTWARE (ANÁLISIS Y DISEÑO)
## SICEN - Sistema de Gestión de Censos Escolares

**Autor:** Dylan Piña Moya
**Correo:** dpinam@ucenfotec.ac.cr
**Institución:** Universidad CENFOTEC · SOFT-11 Proyecto Integrador 1
**Periodo:** 2026-C3
**Fecha:** Diciembre 2026
**Versión:** 3.1 (entrega final)
**Documentos asociados:** [ERS v3.0](ERS_SICEN_COMPLETA.md) · [Matriz de trazabilidad v3.0](MATRIZ_TRAZABILIDAD_SICEN.md) · [Plan de pruebas](PLAN_DE_PRUEBAS_SICEN.md)

---

## CONTROL DE VERSIONES

| Versión | Fecha | Cambios |
|---------|-------|---------|
| 1.0 | 29/09/2026 | Propósito y alcance, casos de uso, wireframes WF-01 a WF-09, guía de estilos, usabilidad y navegación (Bitácora 2). |
| 2.0 | 10/11/2026 | Arquitectura por capas y patrones, diseño de la base de datos, estructura de carpetas, API REST y tecnologías (Bitácora 3). |
| 3.1 | 02/12/2026 | Cambio solicitado por el cliente: canal de noticias (RF-021) con la colección `news` y 5 endpoints; nueva barra superior (chip de usuario con menú de cuenta, botón único de tema siempre visible, menú "Administración"). |
| 3.0 | 02/12/2026 | Documento coherente con el sistema terminado (Bitácora 4): (1) los 20 RF quedan **implementados**; (2) las respuestas del formulario pasan a estar **embebidas** en `submissions`, por lo que la colección `responses` se elimina; (3) la autorización es por **permiso** (`requirePermission`) y no por nombre de rol; (4) la API final tiene 48 endpoints (53 en la versión 3.1), con el permiso que exige cada uno; (5) el frontend se rehízo con **Bootstrap 5.3**, con 11 páginas semánticas, modo claro/oscuro/automático y alto contraste; (6) se agregan el manejo de errores y las decisiones de diseño validadas. |

---

## 1. PROPÓSITO Y ALCANCE

### 1.1 Propósito
Este documento describe **cómo está construido** SICEN: el análisis del dominio, la arquitectura, la base de datos, la API REST, la interfaz y la navegación. Complementa la ERS, que dice *qué* hace el sistema, y la matriz de trazabilidad, que relaciona cada requisito con su implementación.

### 1.2 Alcance
Cubre los 4 perfiles (Jefatura DAE, Técnico DAE, Director de Centro Educativo y Supervisor de Centro Educativo) y los 21 requisitos funcionales, agrupados en 10 módulos:

1. Autenticación
2. Usuarios
3. Centros y asignaciones
4. Formularios
5. Censos
6. Llenado y envío
7. Validación
8. Reportes
9. Notificaciones y auditoría
10. Noticias

**Estado:** los 21 RF están implementados y cubiertos por pruebas automatizadas (ver [PLAN_DE_PRUEBAS_SICEN.md](PLAN_DE_PRUEBAS_SICEN.md)).

---

## 2. ANÁLISIS DEL DOMINIO

### 2.1 Diagrama de casos de uso
Está en `diagramas/sicen_casos_uso.html`. Resumen de los actores y sus casos de uso principales:

| Actor | Casos de uso |
|-------|--------------|
| Jefatura DAE | Publicar noticias · Gestionar usuarios · Gestionar centros · Asignar técnico · Gestionar formularios · Configurar, abrir, pausar y cerrar censos · Ver reportes · Enviar comunicados · Consultar auditoría |
| Técnico DAE | Revisar formularios recibidos · Ejecutar reglas de validación · Aceptar o devolver formularios · Ver reportes · Enviar comunicados a directores |
| Director de Centro | Ver censos abiertos · Llenar el formulario · Guardar borrador · Enviar · Corregir y reenviar |
| Supervisor de Centro | Consultar censos y avance · Ver reportes |
| Todos | Iniciar y cerrar sesión · Ver perfil · Ver notificaciones · Leer noticias · Cambiar el tema |

### 2.2 Ciclo de vida del censo (máquina de estados)

```mermaid
stateDiagram-v2
  [*] --> CONFIGURED: crear (RF-006)
  CONFIGURED --> OPEN: abrir (RF-007)
  OPEN --> PAUSED: pausar (RF-008)
  PAUSED --> OPEN: reabrir (RF-007)
  OPEN --> CLOSED: cerrar (RF-009)
  PAUSED --> CLOSED: cerrar (RF-009)
  CLOSED --> [*]
```

Cualquier otra transición responde **409**. Un censo solo se puede editar o eliminar en estado `CONFIGURED`.

### 2.3 Ciclo de vida del formulario de un centro (envío)

```mermaid
stateDiagram-v2
  [*] --> draft: el director abre el censo (RF-010)
  draft --> draft: guardar borrador
  draft --> submitted: enviar (RF-011)
  submitted --> accepted: el técnico acepta (RF-013)
  submitted --> returned: el técnico devuelve con comentario (RF-014)
  returned --> submitted: el director corrige y reenvía
  accepted --> [*]
```

Solo se puede editar en `draft` o `returned`, y siempre que el censo esté `OPEN`.

### 2.4 Reglas de negocio principales

| ID | Regla | Dónde se aplica |
|----|-------|-----------------|
| RN-01 | Un director dirige como máximo un centro. | Índice único parcial `centers.directorId` + `centerController` |
| RN-02 | Un centro tiene un solo técnico activo. | Índice único parcial `assignments.centerId` (con `active: true`) |
| RN-03 | Solo un formulario publicado se puede usar en un censo. | `censusController.ensurePublishedForm` |
| RN-04 | Los campos de un formulario no cambian si un censo abierto, pausado o cerrado lo usa. | `formController.updateForm` (409) |
| RN-05 | Hay un solo envío por centro y censo. | Índice único `submissions {censusId, centerId}` |
| RN-06 | Estudiantes hombres + mujeres = matrícula total. | `services/submissionRules.runChecks` |
| RN-07 | Solo se acepta un formulario que supera todas las reglas. | `submissionController.review` (409) |
| RN-08 | Devolver un formulario exige un comentario de al menos 5 caracteres. | Esquema `Validation` + controlador |
| RN-09 | Un técnico solo ve los centros que tiene asignados. | `submissionController.assertAccess` / `listSubmissions` |
| RN-10 | Nadie cambia su propio rol ni desactiva o elimina su propia cuenta. | `userController` (400) |

---

## 3. INTERFAZ DE USUARIO (UI/UX)

### 3.1 De los wireframes a las pantallas implementadas

| Wireframe | Pantalla implementada | Rol | Requisitos |
|-----------|-----------------------|-----|------------|
| WF-01 Inicio de sesión | `index.html` | Todos | RF-001 |
| — Panel principal | `dashboard.html` | Todos | RF-002 |
| WF-02 Formulario censal | `mi-censo.html` | Director | RF-010, RF-011 |
| WF-03 Constructor de formularios | `formularios.html` | Jefatura | RF-003, RF-004, RF-005 |
| WF-04 Configuración de censo | `censos.html` | Jefatura (Supervisor solo lectura) | RF-006 a RF-009 |
| WF-05 Panel de validación | `validacion.html` | Técnico | RF-012, RF-013, RF-014 |
| WF-06 Gestión de usuarios | `usuarios.html` y `centros.html` | Jefatura | RF-002, RF-019, RF-020 |
| WF-07 Reportes | `reportes.html` | Jefatura, Técnico, Supervisor | RF-015, RF-016 |
| WF-08 Centro de notificaciones | `notificaciones.html` | Todos | RF-017 |
| WF-09 Historial de auditoría | `auditoria.html` | Jefatura | RF-018 |
| — Canal de noticias (nuevo) | `noticias.html` | Todos (publica la Jefatura) | RF-021 |

Los wireframes de baja fidelidad están en `diagramas/sicen_wireframes.html`.

### 3.2 Guía de estilos (Manual de Identidad Gráfica del MEP 2026-2030)

| Uso | Color | Hex |
|-----|-------|-----|
| Primario (barra superior, encabezados) | Azul marino MEP | `#021a53` |
| Botones primarios | Azul MEP | `#002e7a` |
| Secundario y enlaces | Azul | `#164687` |
| Acento institucional | Dorado MEP | `#cfac65` |
| Neutro | Gris MEP | `#c1c5c8` |
| Fondo (modo claro) | Gris azulado | `#eef1f6` |

- **Tipografía:** Libre Baskerville (títulos, serif institucional) e Inter (interfaz). Las dos se sirven localmente desde `frontend/vendor/fonts`.
- **Framework:** Bootstrap 5.3.3. La identidad del MEP se aplica sobrescribiendo las **variables CSS de Bootstrap** en `css/styles.css` (`--bs-primary`, `--bs-body-bg`, `--bs-list-group-active-bg`, `--bs-progress-bar-bg`, etc.), sin modificar Bootstrap.
- **Barra superior (rediseñada a pedido del cliente):**
  - a la izquierda, la marca SICEN y los módulos del rol (Inicio, Noticias, Mi censo, Validación, Censos, Reportes); los de administración (Usuarios, Centros, Formularios, Auditoría) se agrupan en el menú **Administración**;
  - la página actual se marca con una línea dorada inferior;
  - a la derecha, el **botón de tema** (luna/sol) siempre visible, la campana con el contador de notificaciones y el **chip de usuario** (avatar con iniciales, nombre y rol);
  - el chip abre el menú de la cuenta: avatar, nombre, correo, rol y centro; Mi perfil; Mis notificaciones; el interruptor de alto contraste y Cerrar sesión;
  - en teléfonos todo cabe en una línea y los módulos se abren con el botón de menú.
- **Componentes:**
  - barra de navegación adaptable (`navbar-expand-xl`);
  - tarjetas de módulo;
  - tablas `table-responsive`;
  - ventanas modales para crear, editar y confirmar;
  - avisos (*toasts*) para los resultados;
  - insignias de estado;
  - barras de progreso.

### 3.3 Decisiones de interfaz que exige la rúbrica

| Criterio | Cómo se cumple |
|----------|----------------|
| Bootstrap responsivo | Grid `row`/`col-12 col-md-* col-xl-*`, `row-cols-*`, `table-responsive`, `navbar-expand-xl`. Probado a 390 px sin desplazamiento horizontal. |
| Sin estilos en línea | Ningún atributo `style=` ni bloque `<style>` en el HTML. Los anchos de las barras de progreso usan clases `.pct-0` … `.pct-100`. |
| HTML semántico | `header`, `nav`, `main`, `section`, `article`, `aside` y `footer` en todas las páginas, con un enlace "Saltar al contenido". |
| Texto alternativo | `alt` en todos los logotipos; los íconos decorativos llevan `aria-hidden="true"` y los botones de solo ícono, `aria-label`. |
| Modo claro/oscuro y alto contraste (WCAG AA) | Un solo botón visible en la barra y en el inicio de sesión cambia entre claro y oscuro (`data-bs-theme`). Sin preferencia guardada se sigue el sistema con `@media (prefers-color-scheme: dark)`. El alto contraste usa `[data-contrast='high']` y `@media (prefers-contrast: more)`. La preferencia se aplica antes de pintar la página (`js/theme.js`). |
| Actualización dinámica sin recargar | Todas las altas, ediciones, cambios de estado y eliminaciones actualizan la tabla o la tarjeta en memoria. El contador de notificaciones se consulta cada 60 s. |
| Errores sin `alert()` y sin envíos duplicados | Errores dentro del formulario (`.alert` con `role="alert"`), avisos (`UI.toast`), confirmaciones en modal (`UI.confirm`). `UI.setLoading` desactiva el botón y muestra un indicador mientras la petición está en curso. |
| Validación en el cliente | Validación HTML5 (`required`, `minlength`, `pattern`, `min`/`max`, `type="email"`) con estilos de Bootstrap (`was-validated`, `invalid-feedback`), más reglas propias (fechas del censo, identificadores únicos de campo). |

### 3.4 Accesibilidad
- Etiquetas `label for` en todos los campos y `aria-live` en las regiones que cambian.
- Foco visible y navegación completa por teclado: las filas de usuarios se abren con Enter y las modales se cierran con Esc.
- `prefers-reduced-motion` desactiva las animaciones.
- Contraste AA en ambos temas; el alto contraste usa texto blanco o amarillo sobre negro y bordes de 2 px.

---

## 4. DISEÑO DE NAVEGACIÓN

```mermaid
flowchart TD
  L[index.html<br/>Inicio de sesión] -->|JWT válido| D[dashboard.html<br/>Módulos según permisos]
  D --> U[usuarios.html]:::j
  D --> C[centros.html]:::j
  D --> F[formularios.html]:::j
  D --> CE[censos.html]:::js
  D --> A[auditoria.html]:::j
  D --> R[reportes.html]:::jts
  D --> V[validacion.html]:::t
  D --> M[mi-censo.html]:::d
  D --> N[notificaciones.html]
  D --> NO[noticias.html]
  classDef j fill:#e8edf7,stroke:#021a53
  classDef js fill:#e8edf7,stroke:#cfac65
  classDef jts fill:#fff6e0,stroke:#cfac65
  classDef t fill:#e6f4ea,stroke:#198754
  classDef d fill:#fde8e8,stroke:#b02a37
```

- La barra superior muestra solo los módulos permitidos (`NAV_ITEMS` y `ADMIN_ITEMS` en `js/layout.js`).
- Si alguien abre una página sin permiso, se le redirige a `dashboard.html?sinacceso=1` con un aviso.
- Si la sesión expira (401), se vuelve a `index.html?expirada=1`.

El mapa interactivo de la versión 1.0 sigue en `diagramas/sicen_diagrama.html`.

---

## 5. ARQUITECTURA DEL SISTEMA

### 5.1 Arquitectura por capas

![Arquitectura por capas de SICEN](diagramas/arquitectura_capas.png)

| Capa | Responsabilidad | Componentes |
|------|-----------------|-------------|
| **1. Presentación** | Mostrar la interfaz, validar el formato de los datos, consumir la API y mostrar errores. No contiene reglas de negocio. | 12 páginas HTML, `css/styles.css`, `js/session.js`, `js/api.js`, `js/ui.js`, `js/layout.js`, `js/theme.js`, `js/pages/*.js`, `vendor/` |
| **2. Lógica / API** | API REST: autenticación JWT, autorización por permisos, validación, reglas de negocio, auditoría y notificaciones. | `app.js`, `server.js`, `routes/`, `middlewares/`, `controllers/`, `services/`, `utils/`, `models/` |
| **3. Datos** | Persistir los documentos. | MongoDB Atlas, base `sicen`, 11 colecciones |

El backend también sirve el frontend como archivos estáticos (`express.static`). Así, `npm start` levanta todo el sistema en `http://localhost:4000`.

### 5.2 Comunicación entre capas

| Origen → Destino | Protocolo | Detalle |
|------------------|-----------|---------|
| Presentación → API | HTTP REST + JSON | `Api.request()` (`js/api.js`) agrega `Authorization: Bearer <token>`. La URL base es `/api` si la página la sirve el backend, o `http://localhost:4000/api` en otro caso. |
| API → Presentación | JSON + código HTTP | Éxito: `200`/`201` con `{ message, <recurso> }`. Error: `{ message }` con 400, 401, 403, 404, 409 o 500. Ante un 401, el cliente borra la sesión. |
| API → Datos | Mongoose sobre `mongodb+srv` (TLS) | Una conexión al arrancar (`config/db.js`, `MONGODB_URI`). |

**Ejemplo: el técnico acepta un formulario.**

1. `validacion.js` llama `PATCH /api/submissions/:id/accept`.
2. Los middlewares se ejecutan en orden: `requireAuth` → `requirePermission('submissions:validate')` → `validateObjectId()`.
3. `review('accepted')`:
   - verifica que el técnico tenga asignado el centro;
   - comprueba que el estado sea `submitted`;
   - ejecuta `runChecks`; si alguna regla falla, responde 409;
   - crea un documento `Validation`, actualiza el envío, registra `ACCEPT` en la auditoría y notifica al director.
4. Responde `200 { message: "Formulario aceptado", submission }`. El frontend cierra la modal y recarga la bandeja sin refrescar la página.

### 5.3 Manejo de errores

| Situación | Respuesta | Componente |
|-----------|-----------|------------|
| Error de validación de Mongoose | 400 + primer mensaje del esquema | `middlewares/errorHandler.js` |
| `ObjectId` mal formado | 400 "Identificador inválido" | `validateObjectId`, y `CastError` en el `errorHandler` |
| JSON mal formado | 400 | `errorHandler` (`entity.parse.failed`) |
| Clave duplicada (código 11000) | 409 | `errorHandler` |
| Regla de negocio | `HttpError(4xx, mensaje)` | Controladores |
| Ruta inexistente | 404 JSON | `notFound` |
| Error inesperado | 500 "Error interno del servidor", sin detalles | `errorHandler` |

Todos los controladores están envueltos en `asyncHandler`, así que cualquier excepción llega al manejador central. La auditoría (`utils/audit.js`) nunca interrumpe la operación principal.

### 5.4 Patrones empleados

| Patrón | Dónde | Justificación |
|--------|-------|---------------|
| Arquitectura en 3 capas | Frontend / API / Atlas | Separa la interfaz, las reglas de negocio y los datos. |
| MVC adaptado a REST (Route → Controller → Model) | `routes/`, `controllers/`, `models/` | Organización estándar de Express: es fácil ubicar el código de cada RF. |
| Cadena de middlewares | `requireAuth` → `requirePermission` → `validateObjectId` | La seguridad y las validaciones comunes se definen una sola vez. |
| RBAC por permisos | `roles.permissions` + `requirePermission(...)` | Agregar un rol o mover un permiso no exige tocar las rutas. |
| JWT sin estado | `authController.login` | No se guardan sesiones en el servidor. Como `requireAuth` recarga el usuario, la desactivación se aplica de inmediato. |
| Servicio de dominio | `services/submissionRules.js` | Las reglas de validación están en un solo lugar y se usan al guardar, enviar y validar. |
| Manejador de errores centralizado | `errorHandler` + `HttpError` + `asyncHandler` | Respuestas consistentes y sin filtrar detalles internos. |
| Plantilla de página (frontend) | `Layout.init({ permission })` | Encabezado, menú, permisos, tema y pie de página comunes en todas las páginas. |
| Configuración externa | `.env` / `.env.example` | Las credenciales quedan fuera del repositorio. |

---

## 6. DISEÑO DE LA BASE DE DATOS (MongoDB Atlas)

### 6.1 Diagrama de colecciones

![Diagrama de colecciones de SICEN](diagramas/modelo_colecciones.png)

Las relaciones se modelan **por referencia** (`ObjectId`), salvo dos casos:

- **Campos del formulario:** embebidos en `forms.fields`, porque siempre se leen junto con el formulario.
- **Respuestas del centro:** embebidas en `submissions.responses`. Se leen y se escriben siempre juntas y el documento queda pequeño (decenas de campos). Además, el envío y sus respuestas se guardan en **una sola escritura atómica**. Por esta decisión desaparece la colección `responses` de la versión 2.0.

Todas las colecciones tienen `_id` (ObjectId) y, cuando aplica, `createdAt`/`updatedAt` (`timestamps`).

### 6.2 Diccionario de datos

#### `roles` (RF-002)
| Campo | Tipo | Oblig. | Único | Validación |
|-------|------|:-----:|:----:|------------|
| `name` | String | Sí | Sí | `trim`. Valores: Jefatura DAE, Técnico DAE, Director de Centro Educativo, Supervisor de Centro Educativo. |
| `description` | String | No | No | `trim` |
| `permissions` | [String] | No | No | Formato `recurso:acción` |

#### `users` (RF-001, RF-019)
| Campo | Tipo | Oblig. | Único | Validación |
|-------|------|:-----:|:----:|------------|
| `username` | String | Sí | Sí | 3 a 40 caracteres, `trim` |
| `fullName` | String | No | No | Máximo 100 caracteres |
| `email` | String | Sí | Sí | Minúsculas y formato de correo |
| `passwordHash` | String | Sí | No | Hash bcrypt (10 rondas) de una contraseña de al menos 8 caracteres |
| `roleId` | ObjectId → roles | Sí | No | El rol debe existir |
| `status` | String | Sí (por defecto) | No | `active` o `inactive` |

#### `centers` (RF-020)
| Campo | Tipo | Oblig. | Único | Validación |
|-------|------|:-----:|:----:|------------|
| `code` | String | Sí | Sí | Mayúsculas, `^[A-Z0-9-]{3,15}$` |
| `name` | String | Sí | No | 3 a 120 caracteres |
| `region` | String | Sí | No | Dirección regional del MEP |
| `circuit` | String | No | No | `trim` |
| `directorId` | ObjectId → users | No | Sí (si existe) | Debe tener el rol Director (índice único parcial) |
| `status` | String | Sí (por defecto) | No | `active` o `inactive` |

#### `assignments` (RF-020)
| Campo | Tipo | Oblig. | Único | Validación |
|-------|------|:-----:|:----:|------------|
| `technicianId` | ObjectId → users | Sí | No | Debe tener el rol Técnico DAE |
| `centerId` | ObjectId → centers | Sí | Sí si `active` | Índice único parcial |
| `assignedAt` | Date | Sí (por defecto) | No | — |
| `active` | Boolean | Sí (por defecto) | No | Pasa a `false` al reasignar o quitar |

#### `forms` (RF-003 a RF-005)
| Campo | Tipo | Oblig. | Único | Validación |
|-------|------|:-----:|:----:|------------|
| `title` | String | Sí | No | 3 a 150 caracteres |
| `description` | String | No | No | Máximo 500 caracteres |
| `fields[]` | Subdocumento | Sí | — | Al menos 1 campo; `fieldId` únicos; un campo de selección necesita al menos 2 opciones |
| `fields.fieldId` | String | Sí | En el formulario | `^[a-z][a-z0-9_]{1,39}$` |
| `fields.label` | String | Sí | No | Máximo 120 caracteres |
| `fields.type` | String | Sí | No | `text`, `number`, `select`, `date` o `boolean` |
| `fields.required` / `options` / `min` / `max` | Boolean / [String] / Number | No | No | — |
| `status` | String | Sí (por defecto) | No | `draft`, `published` o `archived` |
| `isDeleted` | Boolean | Sí (por defecto) | No | Borrado lógico |
| `createdBy` | ObjectId → users | Sí | No | — |

#### `censuses` (RF-006 a RF-009)
| Campo | Tipo | Oblig. | Único | Validación |
|-------|------|:-----:|:----:|------------|
| `name` | String | Sí | No | 3 a 150 caracteres |
| `year` | Number | Sí | No | De 2020 a 2100 |
| `formId` | ObjectId → forms | Sí | No | El formulario debe estar publicado |
| `startDate` / `endDate` | Date | Sí | No | `endDate` posterior a `startDate` |
| `status` | String | Sí (por defecto) | No | `CONFIGURED`, `OPEN`, `PAUSED` o `CLOSED` |
| `createdBy` | ObjectId → users | Sí | No | — |

#### `submissions` (RF-010 a RF-014)
| Campo | Tipo | Oblig. | Único | Validación |
|-------|------|:-----:|:----:|------------|
| `censusId` + `centerId` | ObjectId | Sí | Sí (compuesto) | Un envío por centro y censo |
| `status` | String | Sí (por defecto) | No | `draft`, `submitted`, `accepted` o `returned` |
| `responses[]` | `{ fieldId, value }` | No | — | Tipo y rango según el campo (`submissionRules`) |
| `submittedBy` / `submittedAt` / `validatedAt` | ObjectId / Date | No | No | — |
| `lastComment` | String | No | No | Último comentario del técnico |

#### `validations` (RF-012 a RF-014)
| Campo | Tipo | Oblig. | Único | Validación |
|-------|------|:-----:|:----:|------------|
| `submissionId` | ObjectId → submissions | Sí | No | — |
| `technicianId` | ObjectId → users | Sí | No | — |
| `result` | String | Sí | No | `accepted` o `returned` |
| `comment` | String | Condicional | No | Al menos 5 caracteres si `returned`; máximo 1000 |
| `checks[]` | `{ rule, passed, message }` | No | — | Resultado de las reglas en ese momento |

#### `notifications` (RF-017)
| Campo | Tipo | Oblig. | Único | Validación |
|-------|------|:-----:|:----:|------------|
| `userId` | ObjectId → users | Sí | No | — |
| `title` | String | Sí | No | Máximo 120 caracteres |
| `message` | String | Sí | No | Máximo 1000 caracteres |
| `type` | String | Sí (por defecto) | No | `info`, `alert` o `reminder` |
| `read` | Boolean | Sí (por defecto) | No | — |

#### `auditlogs` (RF-018)
| Campo | Tipo | Oblig. | Validación |
|-------|------|:-----:|------------|
| `userId` | ObjectId → users | No | — |
| `action` | String | Sí | `LOGIN`, `CREATE`, `UPDATE`, `DELETE`, `STATUS_CHANGE`, `SUBMIT`, `ACCEPT`, `RETURN`, `ASSIGN` o `UNASSIGN` |
| `resourceType` / `resourceId` | String / ObjectId | Sí / No | — |
| `details` | Mixed | No | Datos clave de la operación (nunca contraseñas) |
| `ip` / `timestamp` | String / Date | No / Sí (por defecto) | — |

#### `news` (RF-021)
| Campo | Tipo | Oblig. | Único | Validación |
|-------|------|:-----:|:----:|------------|
| `title` | String | Sí | No | 5 a 160 caracteres |
| `summary` | String | Sí | No | Máximo 300 caracteres |
| `body` | String | Sí | No | Máximo 8000 caracteres; párrafos separados por una línea en blanco |
| `category` | String | Sí (por defecto) | No | `Censo`, `Circular`, `Capacitación` o `Aviso` |
| `featured` | Boolean | Sí (por defecto) | No | Aparece en "Noticias destacadas" |
| `status` | String | Sí (por defecto) | No | `published` o `draft` |
| `publishedAt` | Date | Sí (por defecto) | No | Orden de la lista |
| `attachments[]` | `{ label, url }` | No | — | Máximo 5; `url` debe empezar con http:// o https:// |
| `createdBy` | ObjectId → users | Sí | No | Autor (Jefatura DAE) |

### 6.3 Relaciones y cardinalidad

| Relación | Card. | Referencia |
|----------|:----:|------------|
| roles — users | 1 : N | `users.roleId` |
| users (director) — centers | 1 : 0..1 | `centers.directorId` |
| users (técnico) — centers | N : M en el tiempo, 1 activo | `assignments` |
| users — forms / censuses | 1 : N | `createdBy` |
| forms — censuses | 1 : N | `censuses.formId` |
| censuses — submissions | 1 : N | `submissions.censusId` |
| centers — submissions | 1 : N (1 por censo) | `submissions.centerId` |
| submissions — validations | 1 : N | `validations.submissionId` |
| users — notifications / auditlogs | 1 : N | `userId` |
| users — news | 1 : N | `news.createdBy` |

### 6.4 Índices
`users.email` y `users.username` (únicos), `roles.name` (único), `centers.code` (único), `centers.directorId` (único parcial), `assignments.centerId` (único parcial con `active: true`), `submissions {censusId, centerId}` (único), `validations {submissionId, createdAt}`, `notifications {userId, createdAt}`, `auditlogs {timestamp}` y `{userId, timestamp}`, `news {status, publishedAt}`.

---

## 7. ESTRUCTURA DEL SISTEMA (CARPETAS)

```
SICEN/
├── backend/
│   ├── server.js                Arranque: valida JWT_SECRET, conecta a Atlas y escucha en PORT
│   ├── app.js                   Express: CORS, JSON, rutas /api/*, frontend estático y errores
│   ├── config/db.js             connectDB(uri, dbName)
│   ├── models/                  User, Role, Center, Assignment, Form, Census, Submission,
│   │                            Validation, Notification, AuditLog, News
│   ├── controllers/             auth, user, role, center, assignment, form, census,
│   │                            submission, report, notification, audit, news
│   ├── routes/                  Un archivo por recurso (12)
│   ├── middlewares/             authMiddleware (requireAuth), permissionMiddleware
│   │                            (requirePermission, hasPermission), validateObjectId, errorHandler
│   ├── services/                submissionRules (normalizar, validar y reglas de coherencia)
│   ├── utils/                   asyncHandler, httpError, audit, notify, validators
│   ├── seed/                    roleDefinitions, seedHelpers, seedRoles, seedUsers, seedSample
│   ├── tests/                   01..05 *.test.js (53 casos), helpers, run-atlas, performance
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── index.html … noticias.html    12 páginas
│   ├── css/styles.css           Identidad MEP, temas y alto contraste
│   ├── js/theme.js              Aplica el tema antes de pintar la página
│   ├── js/session.js            Token, usuario y permisos
│   ├── js/api.js                Cliente REST y manejo de 401
│   ├── js/ui.js                 Toasts, modales, carga, validación, formato
│   ├── js/layout.js             Encabezado, menú por permisos, perfil, tema, notificaciones
│   ├── js/pages/*.js            Lógica de cada página
│   ├── img/                     Logotipos del MEP
│   └── vendor/                  Bootstrap 5.3.3, Bootstrap Icons 1.11.3, fuentes
├── diagramas/                   Casos de uso, navegación, wireframes, arquitectura, colecciones
└── *.md                         ERS, diseño, matriz, plan de pruebas, bitácora, README
```

---

## 8. API REST

Prefijo base: `/api`. Las rutas marcadas "Autenticado" piden solo un token válido.

| RF | Método | Endpoint | Descripción | Permiso requerido |
|----|--------|----------|-------------|-------------------|
| — | GET | `/health` | Estado del servicio | Público |
| RF-001 | POST | `/auth/login` | Inicio de sesión: devuelve token, rol y permisos | Público |
| RF-001 | POST | `/auth/register` | Registro público (siempre como Director) | Público |
| RF-001 | GET | `/users/me` | Perfil propio, con permisos y centro | Autenticado |
| RF-002 | GET | `/roles` | Roles y permisos | `users:manage` o `notifications:send` |
| RF-019 | GET | `/users?role=&status=` | Lista de usuarios | `users:manage` |
| RF-019 | POST | `/users` | Alta de colaborador con rol | `users:manage` |
| RF-019 | GET | `/users/:id` | Detalle | `users:manage` |
| RF-019 | PUT | `/users/:id` | Editar datos, rol y contraseña | `users:manage` |
| RF-019 | PATCH | `/users/:id/status` | Activar o desactivar | `users:manage` |
| RF-019 | DELETE | `/users/:id` | Eliminar | `users:manage` |
| RF-020 | GET | `/centers?region=` | Lista de centros, con director y técnico | `centers:manage` o `reports:view` |
| RF-020 | POST | `/centers` | Crear centro | `centers:manage` |
| RF-020 | GET | `/centers/:id` | Detalle | `centers:manage` |
| RF-020 | PUT | `/centers/:id` | Editar | `centers:manage` |
| RF-020 | DELETE | `/centers/:id` | Eliminar (409 si tiene envíos) | `centers:manage` |
| RF-020 | GET | `/assignments?all=` | Asignaciones activas o todas | `assignments:manage` |
| RF-020 | POST | `/assignments` | Asignar o reasignar técnico | `assignments:manage` |
| RF-020 | DELETE | `/assignments/:id` | Finalizar asignación | `assignments:manage` |
| RF-003 | GET | `/forms?status=` | Lista de formularios | `forms:manage` |
| RF-003 | POST | `/forms` | Crear | `forms:manage` |
| RF-003 | GET | `/forms/:id` | Detalle | `forms:manage` |
| RF-004 | PUT | `/forms/:id` | Editar o publicar | `forms:manage` |
| RF-005 | DELETE | `/forms/:id` | Borrado lógico | `forms:manage` |
| RF-006 | GET | `/censuses?status=` | Lista con avance (los directores solo ven los abiertos) | Autenticado |
| RF-006 | POST | `/censuses` | Configurar censo | `census:manage` |
| RF-006 | GET | `/censuses/:id` | Detalle | Autenticado |
| RF-006 | PUT | `/censuses/:id` | Editar (solo en CONFIGURED) | `census:manage` |
| RF-006 | DELETE | `/censuses/:id` | Eliminar (solo en CONFIGURED y sin envíos) | `census:manage` |
| RF-007 | PATCH | `/censuses/:id/open` | Abrir y notificar | `census:manage` |
| RF-008 | PATCH | `/censuses/:id/pause` | Pausar | `census:manage` |
| RF-009 | PATCH | `/censuses/:id/close` | Cerrar | `census:manage` |
| RF-010 | GET | `/submissions/my/:censusId` | Formulario del centro del director (crea el borrador) | `forms:fill` |
| RF-010 | PUT | `/submissions/:id/responses` | Guardar borrador | `forms:fill` |
| RF-011 | POST | `/submissions/:id/submit` | Enviar para validación | `forms:submit` |
| RF-012 | GET | `/submissions?censusId=&status=` | Bandeja (el técnico ve solo sus centros) | `submissions:validate` o `submissions:view` |
| RF-012 | GET | `/submissions/:id` | Detalle con historial | Autenticado + acceso al centro |
| RF-012 | GET | `/submissions/:id/checks` | Ejecutar reglas | `submissions:validate` |
| RF-013 | PATCH | `/submissions/:id/accept` | Aceptar | `submissions:validate` |
| RF-014 | PATCH | `/submissions/:id/return` | Devolver con comentario | `submissions:validate` |
| RF-015 | GET | `/reports?censusId=&region=&scope=` | Reporte consolidado | `reports:view` |
| RF-016 | GET | `/reports/export?censusId=&region=` | Descarga CSV | `reports:view` |
| RF-017 | GET | `/notifications` | Mis notificaciones y cantidad sin leer | Autenticado |
| RF-017 | POST | `/notifications` | Comunicado a un rol | `notifications:send` |
| RF-017 | PATCH | `/notifications/read-all` | Marcar todas como leídas | Autenticado |
| RF-017 | PATCH | `/notifications/:id/read` | Marcar una como leída | Autenticado (propia) |
| RF-017 | DELETE | `/notifications/:id` | Eliminar | Autenticado (propia) |
| RF-018 | GET | `/audit-logs?action=&resourceType=&from=&to=&page=&limit=` | Historial paginado | `audit:view` |
| RF-021 | GET | `/news?q=&category=&from=&to=&featured=&page=&limit=` | Noticias publicadas, paginadas | Autenticado |
| RF-021 | GET | `/news/:id` | Detalle de una noticia | Autenticado |
| RF-021 | POST | `/news` | Publicar noticia (avisa a todos) | `news:manage` |
| RF-021 | PUT | `/news/:id` | Editar noticia | `news:manage` |
| RF-021 | DELETE | `/news/:id` | Eliminar noticia | `news:manage` |

**Total:** 53 endpoints (52 de negocio más `/health`). Usan GET, POST, PUT, PATCH y DELETE.

---

## 9. TECNOLOGÍAS UTILIZADAS

| Tecnología | Versión | Propósito |
|------------|---------|-----------|
| Node.js | 18 LTS o superior | Entorno de ejecución del backend |
| Express | 4.x | API REST, middlewares y archivos estáticos |
| MongoDB Atlas | Servicio gestionado | Base de datos NoSQL en la nube |
| Mongoose | 8.x | Esquemas, validaciones e índices |
| jsonwebtoken | 9.x | Tokens JWT |
| bcryptjs | 2.4.x | Hash de contraseñas |
| cors / dotenv | 2.8 / 16.x | CORS y variables de entorno |
| nodemon | 3.x | Recarga en desarrollo |
| node:test + supertest | Node 18+ / 7.x | Pruebas de integración de la API |
| Playwright | — | Pruebas de extremo a extremo en el navegador (verificación) |
| Bootstrap | 5.3.3 | Componentes y grid responsivo |
| Bootstrap Icons | 1.11.3 | Iconografía |
| HTML5 / CSS3 / JavaScript (ES2020) | — | Interfaz sin framework |
| Git / GitHub · Jira | — | Control de versiones y gestión del proyecto |

---

## 10. DECISIONES DE DISEÑO VALIDADAS CON EL CLIENTE

| Decisión | Motivo | Validación |
|----------|--------|------------|
| Identidad gráfica del MEP 2026-2030 (azul marino y dorado, Libre Baskerville) | Coherencia institucional | Mostrada en la Exposición I (29/10/2026) |
| Un formulario por centro y censo, con borrador | Los directores llenan los datos en varias sesiones | Flujo WF-02 aprobado en la Bitácora 2 |
| La devolución exige comentario | El centro necesita saber qué corregir | Regla RN-08 |
| Regla de coherencia de matrícula (hombres + mujeres = total) | Error más frecuente en los censos | Regla RN-06 |
| Reporte en CSV con `;` y BOM | Excel en español lo abre directamente | RF-016 |
| Modo oscuro y alto contraste | Requisito de accesibilidad WCAG AA | Sección 3.3 |
| Un solo servidor para la API y el frontend | Instalación simple para la DAE (`npm start`) | README |
| Canal de noticias como el del sitio del MEP | Los centros necesitan circulares, guías y avisos en un solo lugar | Solicitado por el cliente el 02/12/2026 (RF-021) |
| Barra superior ordenada y botón único de tema | El cliente pidió que el usuario se viera mejor y que el modo claro/oscuro no hubiera que buscarlo | Solicitado por el cliente el 02/12/2026 |

---

**Documento actualizado:** 02/12/2026 · **Versión:** 3.1 · **Estado:** Completo
