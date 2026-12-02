# SICEN - Sistema de Gestión de Censos Escolares

SICEN es un sistema web para el Ministerio de Educación Pública (MEP) de Costa Rica. Lo usa la Dirección de Administración Educativa (DAE) para gestionar el censo escolar de punta a punta: diseña los formularios censales, abre y cierra los periodos de recolección, cada director de centro llena y envía los datos de su institución, los técnicos de la DAE validan esos datos y la Jefatura consulta reportes consolidados. Todo queda registrado en un historial de auditoría.

| | |
|---|---|
| **Autor** | Dylan Piña Moya · dpinam@ucenfotec.ac.cr |
| **Curso** | SOFT-11 Proyecto Integrador 1 · Universidad CENFOTEC · 2026-C3 |
| **Versión** | 1.0.0 (entrega final) |
| **Rama de entrega** | `main` |

---

## 1. Funcionalidades

| Rol | Puede hacer |
|-----|-------------|
| **Jefatura DAE** | Publicar noticias del censo; gestionar usuarios y roles; registrar centros educativos y asignarles director y técnico; crear, editar, publicar y eliminar formularios; configurar, abrir, pausar y cerrar censos; ver reportes y exportarlos; enviar comunicados; consultar la auditoría. |
| **Técnico DAE** | Revisar los formularios de sus centros asignados, ver las reglas de validación y aceptar o devolver cada formulario con un comentario; ver reportes; enviar comunicados a directores. |
| **Director de Centro Educativo** | Ver los censos abiertos, llenar el formulario de su centro, guardar borradores, enviarlo y corregirlo si se lo devuelven. |
| **Supervisor de Centro Educativo** | Consultar los censos y su avance, y ver reportes (solo lectura). |

Todos los roles leen el **canal de noticias** del censo (avisos, circulares y capacitaciones, con búsqueda y documentos adjuntos), reciben notificaciones dentro del sistema, cambian entre modo claro y oscuro con el botón luna/sol de la barra superior y pueden activar el alto contraste desde el menú de su usuario.

## 2. Tecnologías y dependencias

| Capa | Tecnología |
|------|-----------|
| Base de datos | MongoDB Atlas (NoSQL) con **Mongoose 8** (esquemas con validaciones) |
| Backend | **Node.js 18 o superior** + **Express 4** (API REST) |
| Seguridad | **jsonwebtoken** (JWT), **bcryptjs** (hash de contraseñas), control de acceso por permisos (RBAC) |
| Frontend | HTML5 semántico + CSS3 + JavaScript sin framework, **Bootstrap 5.3.3** y **Bootstrap Icons 1.11.3** |
| Pruebas | `node:test` (incluido en Node) + **supertest** |

Dependencias del backend (`backend/package.json`): se instalan con `npm install`, no hay que instalarlas una por una.

- **De ejecución:** `express`, `mongoose`, `jsonwebtoken`, `bcryptjs`, `cors`, `dotenv`.
- **De desarrollo:** `nodemon` (reinicio automático) y `supertest` (pruebas de la API).

El frontend no necesita instalación. Bootstrap, Bootstrap Icons y las fuentes Inter y Libre Baskerville ya vienen dentro de `frontend/vendor/`, así que la interfaz funciona aunque no haya acceso a un CDN.

## 3. Requisitos previos

1. **Node.js 18 o superior** (incluye `npm`). Para comprobarlo: `node -v`.
2. **Una base de datos de MongoDB Atlas.** Si no tiene una: cree un clúster gratuito (M0) en <https://cloud.mongodb.com>. Luego cree un usuario de base de datos en *Database Access* y autorice su IP en *Network Access*. Por último copie la cadena de conexión desde *Connect → Drivers*.
3. **Git** (opcional, para clonar el repositorio).

## 4. Instalación y configuración

```bash
# 1. Obtener el código
git clone https://github.com/dpinam/SICEN.git
cd SICEN/backend

# 2. Instalar las dependencias
npm install

# 3. Crear el archivo de configuración a partir de la plantilla
cp .env.example .env        # en Windows (cmd): copy .env.example .env
```

Abra `backend/.env` y complete los valores:

| Variable | Obligatoria | Descripción | Ejemplo |
|----------|-------------|-------------|---------|
| `MONGODB_URI` | Sí | Cadena de conexión de MongoDB Atlas | `mongodb+srv://usuario:clave@cluster0.xxxxx.mongodb.net/sicen?retryWrites=true&w=majority` |
| `JWT_SECRET` | Sí | Secreto para firmar los tokens (texto largo y aleatorio) | `f3b9...` |
| `JWT_EXPIRES_IN` | No | Duración de la sesión (por defecto `8h`) | `8h` |
| `PORT` | No | Puerto del servidor (por defecto `4000`) | `4000` |
| `MONGODB_DB_NAME` | No | Nombre de la base de datos si no viene en la URI | `sicen` |
| `CORS_ORIGIN` | No | Orígenes permitidos separados por coma (si se omite, se permite cualquiera) | `http://127.0.0.1:5500` |
| `SEED_DEMO_PASSWORD` | No | Contraseña de las cuentas de demostración (por defecto `Demo#2026`) | `Demo#2026` |

> **Importante:** el archivo `.env` contiene credenciales y **no se sube al repositorio** (está en `.gitignore`). Solo se versiona `.env.example`.

## 5. Cargar los datos iniciales

```bash
npm run seed:demo
```

Este comando se puede ejecutar varias veces sin duplicar datos. Crea en MongoDB Atlas:

- los **4 roles** con sus permisos;
- **4 cuentas de demostración**, una por rol;
- **4 centros educativos** de ejemplo, con director y técnico asignados;
- el formulario publicado **"Censo Escolar Inicial"** (7 campos);
- un censo **abierto** que usa ese formulario;
- **5 noticias** de ejemplo en el canal de noticias.

Otros comandos de datos: `npm run seed:roles` crea solo los roles, `npm run seed:users` los roles y las cuentas, y `npm run seed:sample` los centros, el formulario y el censo.

## 6. Ejecutar el sistema

```bash
npm start          # producción
npm run dev        # desarrollo (se reinicia al guardar cambios)
```

Con el servidor en marcha, abra **<http://localhost:4000>** en el navegador. El backend publica la API en `/api` y también la interfaz web, así que **un solo comando levanta todo el sistema**.

Para comprobar que la API responde: <http://localhost:4000/api/health>.

> El frontend también se puede abrir con otro servidor estático (por ejemplo, la extensión *Live Server* de VS Code en el puerto 5500). En ese caso se conecta automáticamente a `http://localhost:4000/api`. Si la API está en otra dirección, defina `window.SICEN_API_BASE_URL` antes de cargar `js/session.js`.

### Cuentas de demostración

| Rol | Correo | Contraseña |
|-----|--------|-----------|
| Jefatura DAE | jefatura.dae@sicen.mep.go.cr | `Demo#2026` |
| Técnico DAE | tecnico.dae@sicen.mep.go.cr | `Demo#2026` |
| Director de Centro Educativo | director.centro@sicen.mep.go.cr | `Demo#2026` |
| Supervisor de Centro Educativo | supervisor.centro@sicen.mep.go.cr | `Demo#2026` |

La contraseña cambia si define `SEED_DEMO_PASSWORD` en `.env` antes de cargar los datos.

### Flujo principal (prueba rápida)

1. Entre como **Director** → *Mi censo*. Complete el formulario (por ejemplo: matrícula total 320, hombres 150, mujeres 170, docentes 18, internet Sí) y pulse **Enviar para validación**.
2. Entre como **Técnico DAE** → *Validación* → **Revisar**. Verá que todas las reglas se cumplen; pulse **Aceptar**.
3. Entre como **Jefatura DAE** → *Reportes*. Verá el avance y los totales; con **Excel** descarga el CSV y con **PDF** lo imprime.

## 7. Pruebas automatizadas

```bash
npm test                  # 53 pruebas de integración (necesita MongoDB local en mongodb://127.0.0.1:27017)
npm run test:atlas        # las mismas 53 pruebas contra la MONGODB_URI del .env (bases sicen_test_01 a 05)
npm run test:performance  # tiempos de respuesta con 200 peticiones por endpoint (usa la base del .env)
```

Las pruebas crean y borran sus propias bases `sicen_test_*`, así que **no tocan los datos reales**. El detalle de cada caso y los resultados están en [`PLAN_DE_PRUEBAS_SICEN.md`](PLAN_DE_PRUEBAS_SICEN.md).

## 8. API REST (resumen)

Todas las rutas, salvo `/api/health`, `/api/auth/login` y `/api/auth/register`, requieren el encabezado `Authorization: Bearer <token>`. Las respuestas de error tienen la forma `{ "message": "..." }` y usan estos códigos HTTP:

| Código | Cuándo se usa |
|--------|---------------|
| 400 | Datos inválidos |
| 401 | Sin sesión o sesión inválida |
| 403 | Sin permiso |
| 404 | No existe |
| 409 | Conflicto: duplicado o transición de estado no permitida |
| 500 | Error interno (sin exponer detalles) |

| Recurso | Endpoints |
|---------|-----------|
| Autenticación | `POST /api/auth/login`, `POST /api/auth/register` |
| Usuarios | `GET /api/users/me`, `GET/POST /api/users`, `GET/PUT/DELETE /api/users/:id`, `PATCH /api/users/:id/status` |
| Roles | `GET /api/roles` |
| Centros | `GET/POST /api/centers`, `GET/PUT/DELETE /api/centers/:id` |
| Asignaciones | `GET/POST /api/assignments`, `DELETE /api/assignments/:id` |
| Formularios | `GET/POST /api/forms`, `GET/PUT/DELETE /api/forms/:id` |
| Censos | `GET/POST /api/censuses`, `GET/PUT/DELETE /api/censuses/:id`, `PATCH /api/censuses/:id/open`, `/pause`, `/close` |
| Envíos | `GET /api/submissions`, `GET /api/submissions/my/:censusId`, `GET /api/submissions/:id`, `PUT /:id/responses`, `POST /:id/submit`, `GET /:id/checks`, `PATCH /:id/accept`, `PATCH /:id/return` |
| Reportes | `GET /api/reports?censusId=`, `GET /api/reports/export?censusId=` (CSV) |
| Notificaciones | `GET/POST /api/notifications`, `PATCH /api/notifications/read-all`, `PATCH /api/notifications/:id/read`, `DELETE /api/notifications/:id` |
| Auditoría | `GET /api/audit-logs` |
| Noticias | `GET/POST /api/news`, `GET/PUT/DELETE /api/news/:id` |

La lista completa, con el permiso que exige cada endpoint y el requisito que cubre, está en [`ESPECIFICACION_DISENO_SICEN.md`](ESPECIFICACION_DISENO_SICEN.md) (sección 8) y en [`MATRIZ_TRAZABILIDAD_SICEN.md`](MATRIZ_TRAZABILIDAD_SICEN.md).

## 9. Estructura del repositorio

```
SICEN/
├── README.md                         # Esta guía
├── ERS_SICEN_COMPLETA.md             # Especificación de requisitos (RF-001 a RF-021)
├── ESPECIFICACION_DISENO_SICEN.md    # Documento de análisis y diseño
├── MATRIZ_TRAZABILIDAD_SICEN.md      # Matriz requisito → historia → endpoint → pantalla → prueba
├── PLAN_DE_PRUEBAS_SICEN.md          # Plan de pruebas y resultados
├── BITACORA_SICEN.md                 # Bitácora del proyecto (Bitácoras 1 a 4)
├── backend/
│   ├── server.js                     # Punto de entrada: conecta a MongoDB y levanta Express
│   ├── app.js                        # Aplicación Express: rutas de la API y frontend estático
│   ├── config/db.js                  # Conexión a MongoDB Atlas
│   ├── models/                       # 11 esquemas Mongoose con validaciones
│   ├── controllers/                  # Lógica de cada módulo
│   ├── routes/                       # Rutas REST por recurso
│   ├── middlewares/                  # JWT, permisos, validación de ids y manejo de errores
│   ├── services/submissionRules.js   # Reglas de validación de los formularios censales
│   ├── utils/                        # Auditoría, notificaciones, errores HTTP
│   ├── seed/                         # Datos iniciales (roles, cuentas demo, datos de ejemplo)
│   ├── tests/                        # Pruebas de integración y de rendimiento
│   └── .env.example                  # Plantilla de variables de entorno
├── frontend/
│   ├── index.html                    # Inicio de sesión
│   ├── dashboard.html                # Panel principal por rol
│   ├── usuarios.html, centros.html, formularios.html, censos.html,
│   │   mi-censo.html, validacion.html, reportes.html,
│   │   notificaciones.html, auditoria.html, noticias.html
│   ├── css/styles.css                # Identidad gráfica MEP, temas y alto contraste
│   ├── js/                           # session, api, ui, layout, theme
│   ├── js/pages/                     # Un script por página
│   ├── img/                          # Logotipos oficiales e íconos
│   └── vendor/                       # Bootstrap, Bootstrap Icons y fuentes (locales)
├── diagramas/                        # Casos de uso, navegación, wireframes, arquitectura, colecciones
└── docs/                             # Versiones Word de la bitácora
```

## 10. Convenciones

- **Commits:** mensajes descriptivos en español, en imperativo; por ejemplo, *"Agregar validación de coherencia de matrícula"*.
- **Ramas:** `main` contiene la entrega. Cada avance se trabajó en su propia rama, por ejemplo `avance-1`.
- **Código:** camelCase en variables y funciones, PascalCase en modelos, 2 espacios de sangría, comillas simples.
- **Documentos `.md`:** encabezado con autor, versión y fecha; tabla de control de versiones; secciones numeradas.

## 11. Solución de problemas

| Síntoma | Causa probable y solución |
|---------|---------------------------|
| `Falta la variable JWT_SECRET` o `MONGODB_URI no está definida` al iniciar | No existe `backend/.env` o le falta la variable (ver sección 4). |
| `MongoServerSelectionError` / no conecta a Atlas | La IP no está autorizada en *Network Access*, o el usuario o la clave de la URI son incorrectos. |
| El login muestra "No fue posible conectar con el servidor" | El backend no está en ejecución o se abrió el frontend desde otra dirección (ver sección 6). |
| "Credenciales inválidas" con las cuentas demo | Ejecute `npm run seed:demo` contra la misma base del `.env`. |
| `querySrv ENOTFOUND _mongodb._tcp...` | El clúster de Atlas está pausado (los gratuitos se pausan tras un tiempo sin uso) o no existe. Entre a cloud.mongodb.com, abra el clúster y pulse **Resume**; espere unos minutos y vuelva a intentar. |
| El puerto 4000 está ocupado | Cambie `PORT` en `.env` y abra `http://localhost:<puerto>`. |

## Licencia

MIT. Ver [LICENSE](LICENSE).
