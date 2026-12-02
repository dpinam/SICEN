# ESPECIFICACIÓN DE REQUISITOS DE SOFTWARE (ERS)
## SICEN - Sistema de Gestión de Censos Escolares

**Autor:** Dylan Piña Moya
**Correo:** dpinam@ucenfotec.ac.cr
**Institución:** Universidad CENFOTEC · SOFT-11 Proyecto Integrador 1
**Periodo:** 2026-C3
**Fecha:** Diciembre 2026
**Versión:** 3.1 (entrega final)
**Estado:** Aprobado. Todos los requisitos están implementados y probados.

---

## CONTROL DE VERSIONES

| Versión | Fecha | Cambios |
|---------|-------|---------|
| 1.0 | 16/09/2026 | Primera versión: perfiles de usuario, 20 requisitos funcionales, restricciones y requisitos no funcionales (Bitácora 1). |
| 1.2 | 29/09/2026 | Referencias a Jira y GitHub y Sprint 1 (Bitácora 2). |
| 3.1 | 02/12/2026 | Cambio solicitado por el cliente: se agrega **RF-021 Canal de noticias** (inspirado en la sección de noticias y del censo escolar del sitio del MEP). Además, la barra superior se rediseña y el modo claro/oscuro pasa a un botón siempre visible (sección 5.3). |
| 3.0 | 02/12/2026 | Versión final, coherente con el código. Se cambia la numeración de los RF a la que usan la matriz de trazabilidad, el diseño y el código; la equivalencia con la numeración anterior queda en el Anexo A. Cada RF incluye ahora: criterios de aceptación verificables, endpoints, pantalla y pruebas que lo cubren. Se ajustan las restricciones y los requisitos no funcionales a lo implementado y medido. Se corrige el glosario: DAE = Dirección de Administración Educativa (Bitácora 4). |

---

## REFERENCIAS Y ENLACES

| Recurso | Enlace |
|---------|--------|
| Repositorio GitHub (rama `main`) | https://github.com/dpinam/SICEN |
| Proyecto Jira (clave **SIC**) | https://ucenfotec-tarea1.atlassian.net/jira/software/projects/SIC/boards/100 |
| Documento de análisis y diseño | [ESPECIFICACION_DISENO_SICEN.md](ESPECIFICACION_DISENO_SICEN.md) |
| Matriz de trazabilidad | [MATRIZ_TRAZABILIDAD_SICEN.md](MATRIZ_TRAZABILIDAD_SICEN.md) |
| Plan de pruebas | [PLAN_DE_PRUEBAS_SICEN.md](PLAN_DE_PRUEBAS_SICEN.md) |
| Bitácora | [BITACORA_SICEN.md](BITACORA_SICEN.md) |
| Guía de instalación | [README.md](README.md) |
| Ministerio de Educación Pública | https://www.mep.go.cr |
| WCAG 2.1 (accesibilidad) | https://www.w3.org/WAI/WCAG21/quickref/ |
| OWASP Top 10 | https://owasp.org/www-project-top-ten/ |

---

## 1. DESCRIPCIÓN GENERAL DEL SISTEMA

### 1.1 Introducción
El Sistema de Gestión de Censos Escolares (SICEN) es una aplicación web para el Ministerio de Educación Pública (MEP) de Costa Rica. Centraliza el levantamiento, registro, seguimiento y validación de los datos estadísticos que reportan los centros educativos en cada censo escolar.

### 1.2 Problema que resuelve
Hoy el censo escolar se maneja con hojas de cálculo y correos. Eso causa varios problemas:

- datos duplicados o incoherentes, como una matrícula por sexo que no suma el total;
- no hay visibilidad del avance por región;
- no queda constancia de quién aceptó o devolvió cada formulario.

### 1.3 Objetivo general
Automatizar el ciclo completo del censo escolar: diseño del formulario, apertura del periodo, llenado por cada centro, validación por la DAE y consolidación en reportes. El objetivo es mejorar la confiabilidad, la trazabilidad y la rapidez de la información institucional.

### 1.4 Alcance
**Incluido** (implementado en la versión 1.0.0):

- autenticación con JWT y control de acceso por permisos para 4 roles;
- gestión de usuarios, centros educativos y asignación de técnicos;
- formularios censales dinámicos con 5 tipos de campo;
- ciclo de vida del censo (configurado → abierto ⇄ pausado → cerrado);
- llenado, borrador y envío del formulario por el director;
- validación automática y manual: aceptar o devolver con comentario;
- reportes por región con exportación a CSV (Excel) e impresión a PDF;
- notificaciones internas y comunicados;
- historial de auditoría;
- canal de noticias del censo (avisos, circulares y capacitaciones) con búsqueda y documentos adjuntos.

**Fuera de alcance** (posibles mejoras futuras):

- integración con los sistemas existentes del MEP;
- envío de correos electrónicos;
- recuperación de contraseña por correo;
- carga masiva de centros desde un archivo;
- despliegue en producción con alta disponibilidad.

---

## 2. PERFILES DE USUARIO Y ACTORES

| Rol (en el sistema) | Descripción | Permisos implementados |
|---------------------|-------------|------------------------|
| **Jefatura DAE** | Administra el sistema y el proceso censal. | `users:manage`, `centers:manage`, `assignments:manage`, `forms:manage`, `census:manage`, `submissions:view`, `reports:view`, `audit:view`, `notifications:send`, `notifications:view`, `news:manage` |
| **Técnico DAE** | Da seguimiento y valida los formularios de los centros que tiene asignados. | `submissions:validate`, `reports:view`, `notifications:send`, `notifications:view` |
| **Director de Centro Educativo** | Llena y envía el formulario censal de su centro (un centro por director). | `forms:fill`, `forms:submit`, `notifications:view` |
| **Supervisor de Centro Educativo** | Consulta el estado de los censos y los reportes. | `census:view`, `reports:view`, `notifications:view` |

El control de acceso se hace por **permiso** (`recurso:acción`), no por nombre de rol. Los permisos de cada rol están definidos en `backend/seed/roleDefinitions.js`, y el backend los vuelve a comprobar en cada petición.

---

## 3. SUPOSICIONES, DEPENDENCIAS Y RESTRICCIONES

### 3.1 Suposiciones
- Los directores tienen conocimientos básicos de informática y acceso a internet.
- La Jefatura DAE registra los centros educativos y asigna sus directores y técnicos antes de abrir un censo.
- Cada centro educativo tiene como máximo un director y, en cada momento, un único técnico asignado.

### 3.2 Dependencias
- Un clúster de **MongoDB Atlas** accesible desde el servidor.
- **Node.js 18 o superior** en el servidor.
- Un navegador moderno: Chrome, Edge, Firefox o Safari en sus versiones actuales.

### 3.3 Restricciones generales
- Stack obligatorio del curso: Node.js + Express + MongoDB Atlas en el backend, y HTML5 + CSS3 + JavaScript en el frontend, con Bootstrap 5.
- Toda la persistencia se hace en MongoDB Atlas. El frontend no guarda datos de negocio en el navegador; solo el token de sesión y las preferencias de apariencia.

---

## 4. REQUISITOS FUNCIONALES

Formato de cada requisito: descripción, actor, criterios de aceptación (CA), endpoints, pantalla y pruebas. Las pruebas `PI-xx` están en [PLAN_DE_PRUEBAS_SICEN.md](PLAN_DE_PRUEBAS_SICEN.md).

### 4.1 Seguridad y usuarios

#### RF-001: Autenticación de usuarios
- **Descripción:** el usuario inicia sesión con correo y contraseña y recibe un token JWT. Con ese token accede a las funciones de su rol.
- **Actor:** todos.
- **Criterios de aceptación:**
  - CA1: con credenciales válidas responde 200 y devuelve el token, el rol y los permisos.
  - CA2: con credenciales inválidas responde 401 con "Credenciales inválidas" y no indica si el correo existe.
  - CA3: un usuario inactivo no puede iniciar sesión, y su token deja de servir de inmediato.
  - CA4: las contraseñas se guardan con bcrypt (10 rondas).
  - CA5: el registro público siempre asigna el rol de menor privilegio (Director de Centro).
  - CA6: si la sesión expira, el frontend vuelve al inicio de sesión con un aviso.
- **Endpoints:** `POST /api/auth/login`, `POST /api/auth/register`, `GET /api/users/me`.
- **Pantalla:** `index.html`.
- **Pruebas:** PI-02, PI-03, PI-04, PI-05, PI-10, PI-48.

#### RF-002: Gestión de roles y permisos (RBAC)
- **Descripción:** cada usuario tiene un rol con permisos. El menú y los endpoints se habilitan según esos permisos.
- **Actor:** Jefatura DAE (asigna roles); el sistema (aplica los permisos).
- **Criterios de aceptación:**
  - CA1: existen 4 roles base con los permisos de la sección 2.
  - CA2: un endpoint sin el permiso requerido responde 403.
  - CA3: el panel principal muestra solo los módulos del rol; los demás aparecen como "Sin acceso".
  - CA4: nadie puede cambiar el rol de su propia cuenta.
- **Endpoints:** `GET /api/roles`, `POST /api/users`, `PUT /api/users/:id` (campo `roleName`).
- **Pantalla:** `dashboard.html`, `usuarios.html`.
- **Pruebas:** PI-06, PI-09, PI-13, PI-20, PI-39.

#### RF-019: Gestión de usuarios
- **Descripción:** la Jefatura registra, consulta, edita, activa o desactiva y elimina colaboradores.
- **Actor:** Jefatura DAE.
- **Criterios de aceptación:**
  - CA1: el alta valida un usuario de al menos 3 caracteres, un correo válido y una contraseña de al menos 8. Si los datos son inválidos responde 400; si el correo o el usuario ya existen, 409.
  - CA2: la edición usa PUT y la contraseña es opcional.
  - CA3: nadie puede desactivar ni eliminar su propia cuenta (400).
  - CA4: la tabla se actualiza sin recargar la página y permite filtrar por texto, rol y estado.
- **Endpoints:** `GET/POST /api/users`, `GET/PUT/DELETE /api/users/:id`, `PATCH /api/users/:id/status`.
- **Pantalla:** `usuarios.html`.
- **Pruebas:** PI-07, PI-08, PI-09, PI-11, PI-12.

#### RF-020: Centros educativos y asignación de técnicos
- **Descripción:** la Jefatura registra los centros educativos (código, nombre, dirección regional, circuito y director) y asigna a cada uno el Técnico DAE que validará sus formularios.
- **Actor:** Jefatura DAE.
- **Criterios de aceptación:**
  - CA1: el código del centro es único y tiene de 3 a 15 caracteres (letras, números o guion).
  - CA2: un director solo puede dirigir un centro (si no, 409).
  - CA3: un centro tiene una única asignación activa; al reasignarlo se finaliza la anterior.
  - CA4: solo se puede asignar un usuario con rol Técnico DAE (si no, 400).
  - CA5: no se puede eliminar un centro que ya tiene formularios censales (409).
- **Endpoints:** `GET/POST /api/centers`, `GET/PUT/DELETE /api/centers/:id`, `GET/POST /api/assignments`, `DELETE /api/assignments/:id`.
- **Pantalla:** `centros.html`.
- **Pruebas:** PI-14, PI-15, PI-16, PI-17, PI-27.

### 4.2 Formularios censales

#### RF-003: Crear formulario censal
- **Descripción:** la Jefatura crea un formulario con título, descripción y campos dinámicos.
- **Actor:** Jefatura DAE.
- **Criterios de aceptación:**
  - CA1: tipos de campo: texto, número (con mínimo y máximo), selección (al menos 2 opciones), fecha y Sí/No.
  - CA2: el formulario debe tener al menos 1 campo, y los identificadores de campo deben ser únicos.
  - CA3: se crea en estado Borrador y se puede publicar después.
- **Endpoints:** `POST /api/forms`, `GET /api/forms`, `GET /api/forms/:id`.
- **Pantalla:** `formularios.html`.
- **Pruebas:** PI-18, PI-19, PI-20.

#### RF-004: Editar formulario censal
- **Descripción:** se pueden modificar el título, la descripción, el estado y los campos.
- **Criterios de aceptación:**
  - CA1: los campos no se pueden cambiar si el formulario ya se usa en un censo abierto, pausado o cerrado (409).
  - CA2: publicar un formulario lo deja disponible para configurar censos.
- **Endpoints:** `PUT /api/forms/:id`.
- **Pantalla:** `formularios.html`.
- **Pruebas:** PI-19, PI-25.

#### RF-005: Eliminar formulario censal
- **Descripción:** borrado lógico (`isDeleted`). El historial de los censos que lo usaron se conserva.
- **Criterios de aceptación:**
  - CA1: no se puede eliminar si está asociado a un censo abierto o pausado (409).
  - CA2: un formulario eliminado responde 404 y no aparece en la lista.
  - CA3: se pide confirmación en una ventana modal.
- **Endpoints:** `DELETE /api/forms/:id`.
- **Pantalla:** `formularios.html`.
- **Pruebas:** PI-27.

### 4.3 Ciclo de vida del censo

#### RF-006: Configurar censo
- **Descripción:** se define el nombre, el año, el formulario publicado y las fechas de inicio y cierre.
- **Criterios de aceptación:**
  - CA1: la fecha de cierre debe ser posterior a la de inicio (400).
  - CA2: el formulario debe estar publicado (400).
  - CA3: solo se puede editar o eliminar un censo en estado Configurado (409).
  - CA4: los directores solo ven los censos abiertos.
- **Endpoints:** `GET/POST /api/censuses`, `GET/PUT/DELETE /api/censuses/:id`.
- **Pantalla:** `censos.html`.
- **Pruebas:** PI-21, PI-22, PI-25, PI-28.

#### RF-007: Abrir censo
- **Descripción:** habilita la recolección y notifica a todos los directores.
- **Criterios de aceptación:**
  - CA1: solo se puede abrir desde Configurado o Pausado.
  - CA2: al abrirlo se crea una notificación "Censo abierto" para los directores.
- **Endpoints:** `PATCH /api/censuses/:id/open`.
- **Pruebas:** PI-23, PI-24.

#### RF-008: Pausar censo
- **Descripción:** suspende temporalmente el censo. Mientras está pausado no se pueden guardar ni enviar respuestas.
- **Criterios de aceptación:** solo se puede pausar desde Abierto; mientras está en pausa los directores no pueden editar (409).
- **Endpoints:** `PATCH /api/censuses/:id/pause`.
- **Pruebas:** PI-23.

#### RF-009: Cerrar censo
- **Descripción:** finaliza el periodo de recolección de forma definitiva.
- **Criterios de aceptación:** se puede cerrar desde Abierto o Pausado; un censo cerrado no se puede reabrir (409).
- **Endpoints:** `PATCH /api/censuses/:id/close`.
- **Pruebas:** PI-26.

### 4.4 Llenado y envío

#### RF-010: Llenar formulario censal
- **Descripción:** el director abre el formulario de su centro para un censo abierto y guarda su avance como borrador.
- **Criterios de aceptación:**
  - CA1: el borrador se crea automáticamente la primera vez; hay uno solo por centro y censo.
  - CA2: el borrador permite datos parciales, pero valida el tipo de cada valor (400 si no corresponde).
  - CA3: un director no puede ver ni modificar el formulario de otro centro (403).
- **Endpoints:** `GET /api/submissions/my/:censusId`, `PUT /api/submissions/:id/responses`.
- **Pantalla:** `mi-censo.html`.
- **Pruebas:** PI-28, PI-29, PI-31.

#### RF-011: Enviar formulario
- **Descripción:** el envío final pasa el formulario a estado Enviado y notifica al técnico asignado.
- **Criterios de aceptación:**
  - CA1: si faltan campos obligatorios o hay valores fuera de rango responde 400, y el frontend marca esos campos.
  - CA2: una vez enviado no se puede modificar, salvo que el técnico lo devuelva.
  - CA3: el botón se desactiva mientras se procesa el envío, para evitar envíos duplicados.
- **Endpoints:** `POST /api/submissions/:id/submit`.
- **Pantalla:** `mi-censo.html`.
- **Pruebas:** PI-30, PI-32, PI-37.

### 4.5 Validación

#### RF-012: Validar datos censales
- **Descripción:** el técnico ve los formularios de sus centros asignados y ejecuta las reglas automáticas.
- **Criterios de aceptación:**
  - CA1: cada técnico solo ve los centros que tiene asignados.
  - CA2: reglas aplicadas:
    - campos obligatorios completos;
    - formato y rango de cada campo;
    - coherencia: estudiantes hombres + mujeres = matrícula total.
  - CA3: cada regla se muestra como cumplida o no cumplida, con su explicación.
- **Endpoints:** `GET /api/submissions`, `GET /api/submissions/:id`, `GET /api/submissions/:id/checks`.
- **Pantalla:** `validacion.html`.
- **Pruebas:** PI-33, PI-34.

#### RF-013: Aceptar formulario
- **Criterios de aceptación:**
  - CA1: solo se puede aceptar si todas las reglas se cumplen (si no, 409).
  - CA2: queda registrada una validación con el técnico, la fecha y las reglas evaluadas.
  - CA3: se notifica al director.
- **Endpoints:** `PATCH /api/submissions/:id/accept`.
- **Pruebas:** PI-35, PI-38.

#### RF-014: Devolver formulario
- **Criterios de aceptación:**
  - CA1: el comentario es obligatorio, con al menos 5 caracteres (si no, 400).
  - CA2: el formulario queda Devuelto; el director ve el comentario y puede corregirlo y reenviarlo.
- **Endpoints:** `PATCH /api/submissions/:id/return`.
- **Pruebas:** PI-36, PI-37.

### 4.6 Reportes, comunicación y auditoría

#### RF-015: Generar reportes
- **Descripción:** reporte consolidado de un censo con:
  - cantidad de centros por estado;
  - porcentaje de avance;
  - avance por dirección regional;
  - totales, promedios, mínimos y máximos de los campos numéricos;
  - distribución de los campos de selección.
- **Criterios de aceptación:** se puede filtrar por región y por alcance (solo los aceptados o todos los enviados).
- **Endpoints:** `GET /api/reports?censusId=&region=&scope=`.
- **Pantalla:** `reportes.html`.
- **Pruebas:** PI-40.

#### RF-016: Descargar reportes
- **Descripción:** se descarga el reporte en CSV (separado por `;` y con BOM UTF-8, para que Excel lo abra bien) o se imprime a PDF desde el navegador.
- **Criterios de aceptación:** el CSV protege contra la inyección de fórmulas en Excel (celdas que empiezan con `=`, `+`, `-` o `@`).
- **Endpoints:** `GET /api/reports/export?censusId=`.
- **Pantalla:** `reportes.html`.
- **Pruebas:** PI-41.

#### RF-017: Notificaciones
- **Descripción:** el sistema genera notificaciones automáticas cuando:
  - se abre un censo;
  - se envía un formulario;
  - se acepta o se devuelve un formulario;
  - se asigna un técnico a un centro.
  Además, la Jefatura y los técnicos pueden enviar comunicados por rol.
- **Criterios de aceptación:**
  - CA1: el contador de notificaciones sin leer se actualiza sin recargar la página.
  - CA2: se puede marcar una o todas como leídas y eliminarlas.
  - CA3: el técnico solo puede escribir a los directores.
- **Endpoints:** `GET/POST /api/notifications`, `PATCH /api/notifications/read-all`, `PATCH /api/notifications/:id/read`, `DELETE /api/notifications/:id`.
- **Pantalla:** `notificaciones.html` y la campana del menú.
- **Pruebas:** PI-24, PI-37, PI-42.

#### RF-018: Historial auditable
- **Descripción:** queda registro de los inicios de sesión y de cada creación, modificación, eliminación, cambio de estado, envío, aceptación, devolución y asignación. Cada registro guarda el usuario, la IP y la fecha.
- **Criterios de aceptación:** se puede filtrar por acción, recurso y rango de fechas, con paginación; solo la Jefatura tiene acceso (otros roles reciben 403).
- **Endpoints:** `GET /api/audit-logs`.
- **Pantalla:** `auditoria.html`.
- **Pruebas:** PI-43.

#### RF-021: Canal de noticias del censo
- **Descripción:** la Jefatura DAE publica noticias del censo escolar (avisos, circulares, capacitaciones) con documentos adjuntos, por ejemplo la guía de llenado. Todos los usuarios las consultan, al estilo de la sección de noticias del sitio del MEP. *Cambio solicitado por el cliente el 02/12/2026.*
- **Actor:** Jefatura DAE (publica); todos los roles (consultan).
- **Criterios de aceptación:**
  - CA1: la página muestra "Noticias destacadas" (las 4 más recientes marcadas como destacadas) y la lista completa, paginada y ordenada de la más reciente a la más antigua.
  - CA2: se puede buscar por texto y filtrar por categoría y rango de fechas, con el total de resultados ("Mostrando X de N").
  - CA3: cada noticia se lee completa con su fecha, categoría, autor y documentos adjuntos (hasta 5 enlaces http/https).
  - CA4: validaciones: título de 5 a 160 caracteres, resumen obligatorio de hasta 300, categoría válida y enlaces válidos (si no, 400).
  - CA5: solo la Jefatura publica, edita o elimina (otros roles reciben 403); los borradores solo los ve la Jefatura.
  - CA6: al publicar una noticia se notifica a todos los usuarios activos, y el panel principal muestra las 3 últimas.
- **Endpoints:** `GET /api/news`, `GET /api/news/:id`, `POST /api/news`, `PUT /api/news/:id`, `DELETE /api/news/:id`.
- **Pantalla:** `noticias.html` y el panel principal (`dashboard.html`).
- **Pruebas:** PI-49 a PI-53, E2E-09.

---

## 5. RESTRICCIONES DE DISEÑO E IMPLEMENTACIÓN

### 5.1 Tecnologías

| Componente | Tecnología | Versión |
|-----------|-----------|---------|
| Base de datos | MongoDB Atlas + Mongoose | Mongoose 8 |
| Backend | Node.js + Express | Node 18 o superior, Express 4 |
| Autenticación | JWT (jsonwebtoken) + bcryptjs | — |
| Frontend | HTML5 + CSS3 + JavaScript + Bootstrap | Bootstrap 5.3.3 |
| API | REST con JSON | — |

### 5.2 Normas de codificación
- Variables y funciones en camelCase; modelos en PascalCase; constantes en UPPER_SNAKE_CASE.
- Sangría de 2 espacios, punto y coma obligatorio, comillas simples.
- Commits descriptivos en español; rama de entrega `main`.

### 5.3 Restricciones de interfaz
- Bootstrap con clases responsivas (grid `col-*`, `row-cols-*`, `table-responsive`).
- Sin estilos en línea ni bloques `<style>` en el HTML; todos los estilos están en `css/styles.css`.
- HTML semántico: `header`, `nav`, `main`, `section`, `article`, `aside` y `footer`.
- Texto alternativo (`alt`) en todas las imágenes.
- Errores y confirmaciones en avisos (toasts) y ventanas modales; no se usan `alert()` ni `confirm()`.
- El botón de modo claro/oscuro está siempre visible en la barra superior y en el inicio de sesión: un solo clic cambia el tema.

### 5.4 Seguridad
- JWT en cada petición protegida. El backend vuelve a cargar el usuario en cada petición, así que una cuenta desactivada pierde el acceso de inmediato.
- Contraseñas con bcrypt (10 rondas). Nunca se devuelven en las respuestas.
- Validación en el cliente (HTML5 y Bootstrap) y en el servidor (esquemas Mongoose y controladores).
- Errores 500 sin detalles internos. Un identificador inválido responde 400; un JSON mal formado, 400.
- El archivo `.env` con las credenciales queda fuera del repositorio.

---

## 6. REQUISITOS NO FUNCIONALES

| ID | Requisito | Meta | Resultado medido |
|----|-----------|------|------------------|
| RNF-01 | Rendimiento de la API | p95 menor a 500 ms en consultas | p95 de 52 a 116 ms en consultas; el inicio de sesión tarda unos 700 ms por el costo de bcrypt (PR-01 a PR-05) |
| RNF-02 | Usabilidad | El flujo principal se completa en menos de 30 s | Director 2,4 s y técnico 1,3 s en la prueba automatizada (E2E-01) |
| RNF-03 | Accesibilidad | WCAG 2.1 AA | Modo claro, oscuro y automático (`prefers-color-scheme`); alto contraste (`prefers-contrast: more`); `alt`, etiquetas `label` y regiones `aria-live` |
| RNF-04 | Diseño adaptable | Sin desplazamiento horizontal a 390 px | Verificado en la prueba E2E-06 |
| RNF-05 | Confiabilidad | Errores con el código HTTP correcto y mensaje claro | Verificado en PI-44 a PI-48 |
| RNF-06 | Mantenibilidad | Pruebas automatizadas de la API | 53 pruebas de integración, todas aprobadas |
| RNF-07 | Persistencia | Todos los datos en MongoDB Atlas | 11 colecciones con validación por esquema |

---

## 7. GLOSARIO

| Término | Definición |
|---------|-----------|
| **Censo** | Periodo de recolección de datos de los centros educativos que usa un formulario publicado. |
| **Envío (submission)** | Formulario de un centro para un censo: borrador, enviado, aceptado o devuelto. |
| **DAE** | Dirección de Administración Educativa del MEP. |
| **MEP** | Ministerio de Educación Pública de Costa Rica. |
| **RBAC** | Control de acceso basado en roles. En SICEN se aplica por permisos. |
| **JWT** | JSON Web Token, el token firmado que identifica la sesión. |
| **CA** | Criterio de aceptación. |

---

## ANEXO A. EQUIVALENCIA CON LA NUMERACIÓN ANTERIOR (ERS v1.x)

La ERS v1.x numeraba los requisitos de otra forma que la matriz de trazabilidad y el código. Desde la versión 3.0 se usa en todos los documentos la numeración de la matriz.

| ERS v1.x | Nombre en v1.x | Numeración vigente (v3.0) |
|----------|----------------|---------------------------|
| RF-001 | Crear formularios censales | RF-003 |
| RF-002 | Editar y actualizar formularios | RF-004 |
| RF-003 | Eliminar formularios | RF-005 |
| RF-004 | Configurar censos | RF-006 |
| RF-005 | Abrir/pausar/cerrar censos | RF-007, RF-008, RF-009 |
| RF-006 | Registrar colaboradores de la DAE | RF-019 |
| RF-007 | Asignar permisos y seguimiento | RF-002, RF-020 |
| RF-008 | Completar formularios censales | RF-010 |
| RF-009 | Enviar censo completo | RF-011 |
| RF-010 | Recibir notificaciones | RF-017 |
| RF-011 | Revisar formularios remitidos | RF-012 |
| RF-012 | Aceptar formularios | RF-013 |
| RF-013 | Devolver formularios para subsanación | RF-014 |
| RF-014 | Enviar comunicados a supervisores | RF-017 |
| RF-015 | Configurar notificador | RF-017 |
| RF-016 | Generar reportes de seguimiento | RF-015 |
| RF-017 | Consultar reportes generales | RF-015, RF-016 |
| RF-018 | Generar cortes de matrícula censal | RF-015 (totales por campo) |
| RF-019 | Consultar historial de gestiones | RF-018 |
| RF-020 | Ver estado del censo | RF-006, RF-015 (avance) |
| — | (no existía como RF) | RF-001 Autenticación |
| — | (nuevo, 02/12/2026) | RF-021 Canal de noticias |

---

**Documento actualizado:** 02/12/2026 · **Versión:** 3.1 · **Estado:** Aprobado
