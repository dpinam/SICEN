# MATRIZ DE TRAZABILIDAD
## SICEN - Sistema de Gestión de Censos Escolares

**Autor:** Dylan Piña Moya
**Correo:** dpinam@ucenfotec.ac.cr
**Periodo:** 2026-C3
**Fecha:** Diciembre 2026
**Versión:** 3.1 (entrega final · Bitácora 4)

---

## CONTROL DE VERSIONES

| Versión | Fecha | Cambios |
|---------|-------|---------|
| 1.0 | 16/09/2026 | RF → épicas → historias (Bitácora 1). |
| 1.1 | 29/09/2026 | Se agregan los wireframes WF-01 a WF-09 (Bitácora 2). |
| 2.0 | 10/11/2026 | Se agregan la trazabilidad RF → endpoint y el estado implementado/diseñado (Bitácora 3). |
| 3.1 | 02/12/2026 | Se agrega RF-021 Canal de noticias (cambio solicitado por el cliente): historia SIC-56, tareas SIC-57 y SIC-58, endpoints `/api/news`, colección `news` y pruebas PI-49 a PI-53. |
| 3.0 | 02/12/2026 | Los 20 RF están **implementados y probados**. Cambios: claves reales de Jira (`SIC-xx`), componentes reales (páginas, scripts, controladores y colecciones), endpoints finales y casos de prueba que verifican cada RF. Se documenta la diferencia de numeración `US-xxx` entre Jira y la matriz anterior. |

---

## 1. INTRODUCCIÓN

La matriz relaciona cada requisito funcional de la [ERS v3.0](ERS_SICEN_COMPLETA.md) con:

- la historia de usuario y la épica en Jira;
- la pantalla y el script del frontend;
- el controlador y la colección del backend;
- los endpoints de la API;
- el wireframe original;
- los casos del [plan de pruebas](PLAN_DE_PRUEBAS_SICEN.md) que lo verifican.

**Jira:** proyecto **SIC** · https://ucenfotec-tarea1.atlassian.net/jira/software/projects/SIC/boards/100

> **Nota sobre la numeración de historias.** Las historias se crearon en Jira con títulos `US-xxx` que no siempre coinciden con el número del RF. Por ejemplo, en Jira "US-018" es *Crear nuevo usuario* (RF-019) y "US-019" es *Asignar técnico* (RF-020). Desde esta versión la matriz identifica cada historia por su **clave de Jira** (`SIC-xx`), que es única.

---

## 2. MATRIZ PRINCIPAL

| RF | Requisito | Épica | Historia (Jira) | Pantalla / script | Backend (controlador) | Colecciones | Wireframe | Pruebas | Estado |
|----|-----------|-------|-----------------|-------------------|-----------------------|-------------|-----------|---------|--------|
| RF-001 | Autenticación | SIC-1 SEC-001 | SIC-10 | `index.html` / `js/pages/login.js`, `js/session.js`, `js/api.js` | `authController`, `authMiddleware` | users, roles, auditlogs | WF-01 | PI-02 a PI-05, PI-10, PI-48, E2E-01 | Implementado y probado |
| RF-002 | Roles y permisos (RBAC) | SIC-1 SEC-001 | SIC-27 | `dashboard.html` / `js/pages/dashboard.js`, `js/layout.js` | `permissionMiddleware`, `roleController` | roles | WF-06 | PI-06, PI-09, PI-13, PI-20, PI-39, E2E-05 | Implementado y probado |
| RF-003 | Crear formulario | SIC-2 FORM-001 | SIC-11 | `formularios.html` / `js/pages/formularios.js` | `formController` | forms | WF-03 | PI-18, PI-19, PI-20 | Implementado y probado |
| RF-004 | Editar formulario | SIC-2 FORM-001 | SIC-12 | `formularios.html` | `formController.updateForm` | forms, censuses | WF-03 | PI-19, PI-25 | Implementado y probado |
| RF-005 | Eliminar formulario | SIC-2 FORM-001 | SIC-13 | `formularios.html` | `formController.deleteForm` | forms | WF-03 | PI-27 | Implementado y probado |
| RF-006 | Configurar censo | SIC-3 CENSO-001 | SIC-14 | `censos.html` / `js/pages/censos.js` | `censusController` | censuses | WF-04 | PI-21, PI-22, PI-25, PI-28 | Implementado y probado |
| RF-007 | Abrir censo | SIC-3 CENSO-001 | SIC-15 | `censos.html` | `censusController.openCensus` | censuses, notifications | WF-04 | PI-23, PI-24 | Implementado y probado |
| RF-008 | Pausar censo | SIC-3 CENSO-001 | SIC-16 | `censos.html` | `censusController.pauseCensus` | censuses | WF-04 | PI-23 | Implementado y probado |
| RF-009 | Cerrar censo | SIC-3 CENSO-001 | SIC-17 | `censos.html` | `censusController.closeCensus` | censuses | WF-04 | PI-26 | Implementado y probado |
| RF-010 | Llenar formulario | SIC-4 DATA-001 | SIC-18 | `mi-censo.html` / `js/pages/mi-censo.js` | `submissionController.getMySubmission`, `saveResponses` | submissions | WF-02 | PI-28, PI-29, PI-31, E2E-02 | Implementado y probado |
| RF-011 | Enviar formulario | SIC-4 DATA-001 | SIC-19 | `mi-censo.html` | `submissionController.submitSubmission` | submissions, notifications | WF-02 | PI-30, PI-32, PI-37, E2E-02 | Implementado y probado |
| RF-012 | Validar datos | SIC-4 DATA-001 | SIC-20 | `validacion.html` / `js/pages/validacion.js` | `submissionController.listSubmissions`, `getChecks`, `services/submissionRules` | submissions, assignments | WF-05 | PI-33, PI-34, E2E-03 | Implementado y probado |
| RF-013 | Aceptar formulario | SIC-4 DATA-001 | SIC-21 | `validacion.html` | `submissionController.acceptSubmission` | submissions, validations | WF-05 | PI-35, PI-38, E2E-03 | Implementado y probado |
| RF-014 | Devolver formulario (y corregir) | SIC-4 DATA-001 | SIC-21 | `validacion.html`, `mi-censo.html` | `submissionController.returnSubmission` | submissions, validations | WF-05 | PI-36, PI-37 | Implementado y probado |
| RF-015 | Generar reportes (por región) | SIC-5 REPORT-001 | SIC-22, SIC-24 | `reportes.html` / `js/pages/reportes.js` | `reportController.getReport` | censuses, centers, submissions | WF-07 | PI-40, E2E-04 | Implementado y probado |
| RF-016 | Descargar reportes | SIC-5 REPORT-001 | SIC-23 | `reportes.html` | `reportController.exportReport` | submissions | WF-07 | PI-41, E2E-04 | Implementado y probado |
| RF-017 | Notificaciones | SIC-6 NOTIF-001 | SIC-25 | `notificaciones.html` / `js/pages/notificaciones.js`, campana en `js/layout.js` | `notificationController`, `utils/notify` | notifications | WF-08 | PI-24, PI-37, PI-42 | Implementado y probado (internas; el correo queda fuera de alcance) |
| RF-018 | Historial auditable | SIC-7 AUDIT-001 | SIC-26 | `auditoria.html` / `js/pages/auditoria.js` | `auditController`, `utils/audit` | auditlogs | WF-09 | PI-43 | Implementado y probado |
| RF-019 | Gestión de usuarios | SIC-8 USERS-001 | SIC-28 | `usuarios.html` / `js/pages/usuarios.js` | `userController` | users | WF-06 | PI-07 a PI-12, E2E-01 | Implementado y probado |
| RF-020 | Centros y asignación de técnicos | SIC-8 USERS-001 | SIC-29 | `centros.html` / `js/pages/centros.js` | `centerController`, `assignmentController` | centers, assignments | WF-06 | PI-14 a PI-17, PI-27 | Implementado y probado |
| RF-021 | Canal de noticias | SIC-6 NOTIF-001 | SIC-56 | `noticias.html` / `js/pages/noticias.js`; últimas noticias en `dashboard.html` | `newsController` | news, notifications | — (nuevo) | PI-49 a PI-53, E2E-09 | Implementado y probado |

---

## 3. TRAZABILIDAD REQUISITO → ENDPOINT

| RF | Método | Endpoint | Controlador | Permiso | Código de éxito / error |
|----|--------|----------|-------------|---------|-------------------------|
| RF-001 | POST | `/api/auth/login` | `authController.login` | Público | 200 / 400, 401 |
| RF-001 | POST | `/api/auth/register` | `authController.register` | Público | 201 / 400, 409 |
| RF-001 | GET | `/api/users/me` | `userController.getProfile` | Autenticado | 200 / 401 |
| RF-002 | GET | `/api/roles` | `roleController.listRoles` | `users:manage` / `notifications:send` | 200 / 403 |
| RF-019 | GET | `/api/users` | `userController.listUsers` | `users:manage` | 200 / 403 |
| RF-019, RF-002 | POST | `/api/users` | `userController.createUser` | `users:manage` | 201 / 400, 409 |
| RF-019 | GET | `/api/users/:id` | `userController.getUser` | `users:manage` | 200 / 400, 404 |
| RF-019, RF-002 | PUT | `/api/users/:id` | `userController.updateUser` | `users:manage` | 200 / 400, 404, 409 |
| RF-019 | PATCH | `/api/users/:id/status` | `userController.updateUserStatus` | `users:manage` | 200 / 400 |
| RF-019 | DELETE | `/api/users/:id` | `userController.deleteUser` | `users:manage` | 200 / 400, 404 |
| RF-020 | GET | `/api/centers` | `centerController.listCenters` | `centers:manage` / `reports:view` | 200 |
| RF-020 | POST | `/api/centers` | `centerController.createCenter` | `centers:manage` | 201 / 400, 409 |
| RF-020 | GET | `/api/centers/:id` | `centerController.getCenter` | `centers:manage` | 200 / 404 |
| RF-020 | PUT | `/api/centers/:id` | `centerController.updateCenter` | `centers:manage` | 200 / 400, 409 |
| RF-020 | DELETE | `/api/centers/:id` | `centerController.deleteCenter` | `centers:manage` | 200 / 409 |
| RF-020 | GET | `/api/assignments` | `assignmentController.listAssignments` | `assignments:manage` | 200 |
| RF-020 | POST | `/api/assignments` | `assignmentController.createAssignment` | `assignments:manage` | 201 / 400 |
| RF-020 | DELETE | `/api/assignments/:id` | `assignmentController.removeAssignment` | `assignments:manage` | 200 / 404 |
| RF-003 | GET | `/api/forms`, `/api/forms/:id` | `formController.listForms` / `getForm` | `forms:manage` | 200 / 404 |
| RF-003 | POST | `/api/forms` | `formController.createForm` | `forms:manage` | 201 / 400, 403 |
| RF-004 | PUT | `/api/forms/:id` | `formController.updateForm` | `forms:manage` | 200 / 400, 409 |
| RF-005 | DELETE | `/api/forms/:id` | `formController.deleteForm` | `forms:manage` | 200 / 409 |
| RF-006 | GET | `/api/censuses`, `/api/censuses/:id` | `censusController.listCensuses` / `getCensus` | Autenticado | 200 |
| RF-006 | POST | `/api/censuses` | `censusController.createCensus` | `census:manage` | 201 / 400 |
| RF-006 | PUT | `/api/censuses/:id` | `censusController.updateCensus` | `census:manage` | 200 / 409 |
| RF-006 | DELETE | `/api/censuses/:id` | `censusController.deleteCensus` | `census:manage` | 200 / 409 |
| RF-007 | PATCH | `/api/censuses/:id/open` | `censusController.openCensus` | `census:manage` | 200 / 409 |
| RF-008 | PATCH | `/api/censuses/:id/pause` | `censusController.pauseCensus` | `census:manage` | 200 / 409 |
| RF-009 | PATCH | `/api/censuses/:id/close` | `censusController.closeCensus` | `census:manage` | 200 / 409 |
| RF-010 | GET | `/api/submissions/my/:censusId` | `submissionController.getMySubmission` | `forms:fill` | 200 / 403, 409 |
| RF-010 | PUT | `/api/submissions/:id/responses` | `submissionController.saveResponses` | `forms:fill` | 200 / 400, 403, 409 |
| RF-011 | POST | `/api/submissions/:id/submit` | `submissionController.submitSubmission` | `forms:submit` | 200 / 400, 409 |
| RF-012 | GET | `/api/submissions` | `submissionController.listSubmissions` | `submissions:validate` / `submissions:view` | 200 |
| RF-012 | GET | `/api/submissions/:id` | `submissionController.getSubmission` | Acceso al centro | 200 / 403, 404 |
| RF-012 | GET | `/api/submissions/:id/checks` | `submissionController.getChecks` | `submissions:validate` | 200 |
| RF-013 | PATCH | `/api/submissions/:id/accept` | `submissionController.acceptSubmission` | `submissions:validate` | 200 / 409 |
| RF-014 | PATCH | `/api/submissions/:id/return` | `submissionController.returnSubmission` | `submissions:validate` | 200 / 400, 409 |
| RF-015 | GET | `/api/reports` | `reportController.getReport` | `reports:view` | 200 / 400, 404 |
| RF-016 | GET | `/api/reports/export` | `reportController.exportReport` | `reports:view` | 200 (text/csv) |
| RF-017 | GET | `/api/notifications` | `notificationController.listMine` | Autenticado | 200 |
| RF-017 | POST | `/api/notifications` | `notificationController.sendNotification` | `notifications:send` | 201 / 400, 403 |
| RF-017 | PATCH | `/api/notifications/read-all`, `/:id/read` | `markAllRead` / `markRead` | Autenticado | 200 / 404 |
| RF-017 | DELETE | `/api/notifications/:id` | `notificationController.removeMine` | Autenticado | 200 / 404 |
| RF-018 | GET | `/api/audit-logs` | `auditController.listAuditLogs` | `audit:view` | 200 / 403 |
| RF-021 | GET | `/api/news` | `newsController.listNews` | Autenticado | 200 / 400 |
| RF-021 | GET | `/api/news/:id` | `newsController.getNews` | Autenticado | 200 / 404 |
| RF-021 | POST | `/api/news` | `newsController.createNews` | `news:manage` | 201 / 400, 403 |
| RF-021 | PUT | `/api/news/:id` | `newsController.updateNews` | `news:manage` | 200 / 400, 404 |
| RF-021 | DELETE | `/api/news/:id` | `newsController.deleteNews` | `news:manage` | 200 / 404 |

---

## 4. REQUISITOS POR COMPONENTE

### 4.1 Frontend

| Página | Script | RF |
|--------|--------|----|
| `index.html` | `js/pages/login.js` | RF-001 |
| `dashboard.html` | `js/pages/dashboard.js` | RF-002, RF-006 (censos abiertos), RF-017 (recientes), RF-021 (últimas noticias) |
| `usuarios.html` | `js/pages/usuarios.js` | RF-002, RF-019 |
| `centros.html` | `js/pages/centros.js` | RF-020 |
| `formularios.html` | `js/pages/formularios.js` | RF-003, RF-004, RF-005 |
| `censos.html` | `js/pages/censos.js` | RF-006, RF-007, RF-008, RF-009 |
| `mi-censo.html` | `js/pages/mi-censo.js` | RF-010, RF-011, RF-014 (corrección) |
| `validacion.html` | `js/pages/validacion.js` | RF-012, RF-013, RF-014 |
| `reportes.html` | `js/pages/reportes.js` | RF-015, RF-016 |
| `notificaciones.html` | `js/pages/notificaciones.js` | RF-017 |
| `auditoria.html` | `js/pages/auditoria.js` | RF-018 |
| `noticias.html` | `js/pages/noticias.js` | RF-021 |
| Todas | `js/session.js`, `js/api.js`, `js/ui.js`, `js/layout.js`, `js/theme.js` | RF-001, RF-002, accesibilidad |

### 4.2 Backend

| Componente | RF |
|------------|----|
| `authController`, `middlewares/authMiddleware` | RF-001 |
| `permissionMiddleware`, `roleController`, `seed/roleDefinitions` | RF-002 |
| `userController` | RF-019 (y RF-001 `/me`) |
| `centerController`, `assignmentController` | RF-020 |
| `formController` | RF-003, RF-004, RF-005 |
| `censusController` | RF-006 a RF-009 |
| `submissionController`, `services/submissionRules` | RF-010 a RF-014 |
| `reportController` | RF-015, RF-016 |
| `notificationController`, `utils/notify` | RF-017 |
| `auditController`, `utils/audit` | RF-018 |
| `newsController` | RF-021 |
| `errorHandler`, `validateObjectId`, `asyncHandler`, `HttpError` | Todos (manejo de errores) |

### 4.3 Colecciones (MongoDB Atlas)

| Colección | RF |
|-----------|----|
| `roles` | RF-002 |
| `users` | RF-001, RF-019 |
| `centers` | RF-020, RF-010, RF-015 |
| `assignments` | RF-020, RF-012 |
| `forms` | RF-003 a RF-005 |
| `censuses` | RF-006 a RF-009 |
| `submissions` (respuestas embebidas) | RF-010 a RF-016 |
| `validations` | RF-012 a RF-014 |
| `notifications` | RF-017 |
| `auditlogs` | RF-018 |
| `news` | RF-021 |

---

## 5. SPRINTS EN JIRA

| Sprint | Periodo | Contenido | Estado de las incidencias |
|--------|---------|-----------|---------------------------|
| SIC Sprint 1 | 16/09 – 30/09/2026 | SIC-10, SIC-27, SIC-28 (autenticación, roles, usuarios) | Listo |
| SIC Sprint 2 | 30/09 – 14/10/2026 | SIC-30 a SIC-35 (diseño: casos de uso, wireframes, estilos, navegación) | Listo |
| SIC Sprint 3 | 28/10 – 11/11/2026 | SIC-36 a SIC-43 (arquitectura, base de datos, API, corrección de seguridad) | Listo |
| SIC Sprint 4 | 01/12 – 03/12/2026 | Historias SIC-11 a SIC-26, SIC-29 y SIC-56; tareas SIC-44 a SIC-53, SIC-57 y SIC-58; errores SIC-54, SIC-55 y SIC-59 | Listo |

---

## 6. RESUMEN DE COBERTURA

| Indicador | Valor |
|-----------|-------|
| Requisitos funcionales | 21 |
| RF con historia en Jira | 21 / 21 (100 %) |
| RF implementados | 21 / 21 (100 %) |
| RF con al menos una prueba automatizada | 21 / 21 (100 %) |
| Endpoints de la API | 53 |
| Pruebas de integración | 53, todas aprobadas (MongoDB local y Atlas) |
| Pruebas E2E | 10, todas aprobadas |

---

**Documento actualizado:** 02/12/2026 · **Versión:** 3.1
