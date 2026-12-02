# PLAN DE PRUEBAS
## SICEN - Sistema de Gestión de Censos Escolares

**Autor:** Dylan Piña Moya
**Correo:** dpinam@ucenfotec.ac.cr
**Periodo:** 2026-C3
**Fecha:** Diciembre 2026
**Versión:** 1.1 (entrega final · Bitácora 4)

---

## CONTROL DE VERSIONES

| Versión | Fecha | Cambios |
|---------|-------|---------|
| 1.1 | 02/12/2026 | Se agregan PI-49 a PI-53 (canal de noticias, RF-021), E2E-09 y E2E-10 (noticias y nueva barra superior) y el resultado de la ejecución contra MongoDB Atlas: 53 de 53 aprobadas. |
| 1.0 | 02/12/2026 | Primera versión: estrategia, entorno, 48 casos de integración (PI), 5 de rendimiento (PR), 8 de extremo a extremo (E2E), con sus resultados. |

---

## 1. OBJETIVO Y ALCANCE

Verificar que SICEN cumple los requisitos funcionales RF-001 a RF-021 y los no funcionales de la [ERS v3.0](ERS_SICEN_COMPLETA.md). En particular, se comprueba que:

- el CRUD de cada recurso persiste correctamente en MongoDB;
- las validaciones rechazan los datos incorrectos con el código HTTP adecuado;
- los permisos de cada rol se respetan;
- el flujo principal (director → técnico → jefatura) funciona de punta a punta en el navegador y en menos de 30 segundos.

**Fuera de alcance:** pruebas de carga a gran escala, pruebas de penetración y pruebas en navegadores antiguos.

---

## 2. ESTRATEGIA

| Nivel | Herramienta | Qué cubre | Cómo se ejecuta |
|-------|-------------|-----------|-----------------|
| Integración de la API (PI) | `node:test` + `supertest` | Cada endpoint con datos válidos e inválidos, permisos, reglas de negocio y errores | `npm test` (MongoDB local) o `npm run test:atlas` (MongoDB Atlas) |
| Rendimiento (PR) | `tests/performance.js` | Tiempo promedio, p95 y máximo con 200 peticiones por endpoint y concurrencia 10 | `npm run test:performance` |
| Extremo a extremo (E2E) | Navegador Chromium automatizado (Playwright) | Pantallas reales contra el backend real: flujo principal, validación en el cliente, temas, diseño adaptable, errores de consola | Ejecutado por el equipo de desarrollo y documentado con capturas |
| Revisión manual | Navegador | Consistencia visual, accesibilidad con teclado, textos | Antes de la exposición final |

**Aislamiento de datos.** Cada archivo de pruebas crea su propia base (`sicen_test_01` a `sicen_test_05`) y la elimina al terminar, así que las pruebas nunca modifican la base `sicen` de la aplicación. Los datos de prueba se generan en `tests/helpers.js`: 4 roles, 5 usuarios (jefatura, técnico, técnico2, director y supervisor) con la contraseña `Prueba#2026`.

---

## 3. ENTORNO

| Elemento | Valor |
|----------|-------|
| Node.js | 18 o superior (verificado con Node 22) |
| Base de datos | MongoDB 8 local (`npm test`) y MongoDB Atlas (`npm run test:atlas`) |
| Navegador E2E | Chromium, ventana de 1366×900 y móvil de 390×844 |
| Datos de demostración | `npm run seed:demo` (4 centros, formulario "Censo Escolar Inicial", censo abierto) |

---

## 4. CRITERIOS DE ACEPTACIÓN DEL PLAN

1. El 100 % de las pruebas de integración se aprueban.
2. Cada RF está cubierto por al menos una prueba (ver la [matriz de trazabilidad](MATRIZ_TRAZABILIDAD_SICEN.md)).
3. Ninguna página muestra errores de JavaScript en la consola.
4. El flujo principal se completa en menos de 30 s.
5. Las consultas de la API tienen un p95 menor a 500 ms.

---

## 5. PRUEBAS DE INTEGRACIÓN DE LA API (PI-01 a PI-53)

Archivos: `backend/tests/01-auth-usuarios.test.js`, `02-centros-formularios-censos.test.js`, `03-flujo-censo.test.js`, `04-errores.test.js` y `05-noticias.test.js`.

### Autenticación, roles y usuarios

| ID | Caso de prueba (resultado esperado incluido) | RF | Resultado |
|----|-----------------------------------------------|----|-----------|
| PI-01 | GET /api/health responde 200 | — | ✅ Aprobado |
| PI-02 | login correcto devuelve token, rol y permisos | RF-001 | ✅ Aprobado |
| PI-03 | login con contraseña incorrecta responde 401 | RF-001 | ✅ Aprobado |
| PI-04 | el registro público ignora roleName y asigna Director de Centro | RF-001 | ✅ Aprobado |
| PI-05 | rutas protegidas sin token responden 401 | RF-001 | ✅ Aprobado |
| PI-06 | un rol sin permiso recibe 403 (Director → gestión de usuarios) | RF-002 | ✅ Aprobado |
| PI-07 | Jefatura crea un colaborador (POST) y rechaza duplicados (409) | RF-019 | ✅ Aprobado |
| PI-08 | validaciones de alta: correo inválido y contraseña corta → 400 | RF-019 | ✅ Aprobado |
| PI-09 | Jefatura edita un colaborador con PUT (nombre y rol) | RF-019, RF-002 | ✅ Aprobado |
| PI-10 | un usuario desactivado no puede iniciar sesión y su token deja de servir | RF-001, RF-019 | ✅ Aprobado |
| PI-11 | nadie puede desactivar ni eliminar su propia cuenta (400) | RF-019 | ✅ Aprobado |
| PI-12 | Jefatura elimina un colaborador con DELETE (200) y luego responde 404 | RF-019 | ✅ Aprobado |
| PI-13 | GET /api/roles lista los 4 roles con sus permisos | RF-002 | ✅ Aprobado |

### Centros, formularios y censos

| ID | Caso de prueba (resultado esperado incluido) | RF | Resultado |
|----|-----------------------------------------------|----|-----------|
| PI-14 | crea un centro educativo con director (POST 201) y valida el código (400) | RF-020 | ✅ Aprobado |
| PI-15 | un director no puede dirigir dos centros (409) y el código es único (409) | RF-020 | ✅ Aprobado |
| PI-16 | edita un centro con PUT | RF-020 | ✅ Aprobado |
| PI-17 | asigna un técnico a un centro y reasigna sin duplicar la asignación activa | RF-020 | ✅ Aprobado |
| PI-18 | formulario inválido: sin campos o selección sin opciones → 400 | RF-003 | ✅ Aprobado |
| PI-19 | crea (POST), consulta (GET) y edita (PUT) un formulario | RF-003, RF-004 | ✅ Aprobado |
| PI-20 | un técnico no puede administrar formularios (403) | RF-002, RF-003 | ✅ Aprobado |
| PI-21 | censo: fecha de cierre anterior a la de inicio → 400; formulario en borrador → 400 | RF-006 | ✅ Aprobado |
| PI-22 | configura un censo (RF-006) y lo edita mientras está CONFIGURED | RF-006 | ✅ Aprobado |
| PI-23 | abrir (RF-007), pausar (RF-008) y reabrir el censo | RF-007, RF-008 | ✅ Aprobado |
| PI-24 | al abrir el censo se notifica al director del centro (RF-017) | RF-007, RF-017 | ✅ Aprobado |
| PI-25 | no se edita un censo abierto ni los campos de su formulario (409) | RF-004, RF-006 | ✅ Aprobado |
| PI-26 | cerrar el censo (RF-009) y transición inválida CLOSED → OPEN (409) | RF-009 | ✅ Aprobado |
| PI-27 | borrado lógico del formulario (RF-005) y eliminación de centro (DELETE) | RF-005, RF-020 | ✅ Aprobado |

### Flujo del censo, reportes, notificaciones y auditoría

| ID | Caso de prueba (resultado esperado incluido) | RF | Resultado |
|----|-----------------------------------------------|----|-----------|
| PI-28 | el director ve los censos abiertos y obtiene el borrador de su centro (RF-010) | RF-006, RF-010 | ✅ Aprobado |
| PI-29 | guardar borrador valida tipos (texto en campo numérico → 400) y guarda parciales (200) | RF-010 | ✅ Aprobado |
| PI-30 | enviar sin los campos obligatorios → 400 (RF-011) | RF-011 | ✅ Aprobado |
| PI-31 | otro director no puede ver ni modificar el formulario ajeno (403) | RF-010 | ✅ Aprobado |
| PI-32 | envío completo con datos incoherentes (60 + 50 ≠ 120) queda Enviado (RF-011) | RF-011 | ✅ Aprobado |
| PI-33 | el técnico asignado ve el envío en su bandeja; otro técnico no (RF-012) | RF-012 | ✅ Aprobado |
| PI-34 | la validación de datos detecta la incoherencia de matrícula (RF-012) | RF-012 | ✅ Aprobado |
| PI-35 | no se puede aceptar un formulario que no supera las reglas (409) | RF-013 | ✅ Aprobado |
| PI-36 | devolver exige comentario (400) y con comentario queda Devuelto (RF-014) | RF-014 | ✅ Aprobado |
| PI-37 | el director recibe la notificación de devolución, corrige y reenvía | RF-014, RF-017 | ✅ Aprobado |
| PI-38 | el técnico acepta el formulario corregido (RF-013) y queda el historial | RF-013 | ✅ Aprobado |
| PI-39 | un director no puede validar formularios (403) | RF-002 | ✅ Aprobado |
| PI-40 | reporte consolidado: avance, totales y distribución (RF-015) | RF-015 | ✅ Aprobado |
| PI-41 | descarga del reporte en CSV para Excel (RF-016) | RF-016 | ✅ Aprobado |
| PI-42 | comunicado a directores y marcar como leído (RF-017) | RF-017 | ✅ Aprobado |
| PI-43 | historial auditable con filtros (RF-018); sin permiso → 403 | RF-018 | ✅ Aprobado |

### Manejo de errores

| ID | Caso de prueba (resultado esperado incluido) | RF | Resultado |
|----|-----------------------------------------------|----|-----------|
| PI-44 | identificador con formato inválido → 400 | RNF-05 | ✅ Aprobado |
| PI-45 | recurso inexistente con id válido → 404 | RNF-05 | ✅ Aprobado |
| PI-46 | ruta desconocida → 404 en JSON | RNF-05 | ✅ Aprobado |
| PI-47 | cuerpo JSON mal formado → 400 sin exponer detalles internos | RNF-05 | ✅ Aprobado |
| PI-48 | token manipulado → 401 | RF-001 | ✅ Aprobado |

### Canal de noticias (RF-021)

| ID | Caso de prueba (resultado esperado incluido) | RF | Resultado |
|----|-----------------------------------------------|----|-----------|
| PI-49 | la Jefatura publica una noticia (POST 201) y se notifica a los usuarios | RF-021, RF-017 | ✅ Aprobado |
| PI-50 | validaciones: título corto, enlace inválido y categoría inexistente → 400 | RF-021 | ✅ Aprobado |
| PI-51 | el Director lee noticias pero no ve borradores ni puede publicar (403) | RF-021, RF-002 | ✅ Aprobado |
| PI-52 | búsqueda por texto, filtro de fechas (fecha inválida → 400) y paginación | RF-021 | ✅ Aprobado |
| PI-53 | edita (PUT) y elimina (DELETE) una noticia; luego responde 404 | RF-021 | ✅ Aprobado |

**Resultado:** 53 de 53 aprobadas, tanto con MongoDB local (`npm test`) como con MongoDB Atlas (`npm run test:atlas`).

---

## 6. PRUEBAS DE RENDIMIENTO (PR-01 a PR-05)

200 peticiones por endpoint, con concurrencia 10, contra la API local con los datos de demostración.

| ID | Endpoint | Errores | Promedio (ms) | p95 (ms) | Máximo (ms) | Peticiones/s | Resultado |
|----|----------|:-------:|:-------------:|:--------:|:-----------:|:------------:|-----------|
| PR-01 | `POST /api/auth/login` | 0 | 705,9 | 840,1 | 1221,5 | 14 | ✅ Aprobado. bcrypt con 10 rondas es costoso a propósito; el inicio de sesión se hace una vez por sesión. |
| PR-02 | `GET /api/users/me` | 0 | 41,4 | 51,7 | 69,6 | 240 | ✅ Aprobado |
| PR-03 | `GET /api/censuses` | 0 | 55,3 | 77,3 | 108,4 | 178 | ✅ Aprobado |
| PR-04 | `GET /api/centers` | 0 | 79,5 | 116,4 | 146,9 | 125 | ✅ Aprobado |
| PR-05 | `GET /api/reports` | 0 | 44,8 | 56,9 | 73,3 | 222 | ✅ Aprobado |

---

## 7. PRUEBAS DE EXTREMO A EXTREMO (E2E)

Se ejecutan contra `http://localhost:4000`, con el backend real y los datos de `npm run seed:demo`.

| ID | Escenario | Pasos | Resultado esperado | Resultado |
|----|-----------|-------|--------------------|-----------|
| E2E-01 | Inicio de sesión y gestión de usuarios | Iniciar sesión con una contraseña incorrecta; luego como Jefatura. En *Usuarios*, pulsar Guardar con el formulario vacío, crear un colaborador y eliminarlo confirmando en la modal | Mensaje "Credenciales inválidas" dentro del formulario; campos marcados en rojo sin enviar nada; avisos "Colaborador registrado exitosamente" y "Colaborador eliminado correctamente"; la tabla se actualiza sin recargar | ✅ Aprobado |
| E2E-02 | Director llena y envía el censo (RF-010, RF-011) | *Mi censo* → completar los 7 campos → Guardar borrador → Enviar → confirmar | Avisos "Borrador guardado" y "Formulario enviado para validación"; el estado cambia a Enviado y el formulario queda en solo lectura | ✅ Aprobado en **2,4 s** |
| E2E-03 | Técnico valida y acepta (RF-012, RF-013) | *Validación* → Revisar → ver las 8 reglas → Aceptar | Todas las reglas en verde; aviso "Formulario aceptado"; la bandeja se actualiza | ✅ Aprobado en **1,3 s** |
| E2E-04 | Reportes y exportación (RF-015, RF-016) | *Reportes* como Jefatura → botón Excel | Indicadores (4 centros, 1 aceptado, 25 % de avance), tablas por región y por campo; se descarga `reporte-censo-escolar-2027.csv` | ✅ Aprobado |
| E2E-05 | Control de acceso en el frontend (RF-002) | Supervisor abre `usuarios.html` directamente | Redirige al panel con el aviso "Su rol no tiene acceso a ese módulo"; en *Censos* solo ve "Solo consulta" | ✅ Aprobado |
| E2E-06 | Diseño adaptable | Login y panel a 390×844 | Menú colapsado, tarjetas en una columna, sin desplazamiento horizontal | ✅ Aprobado |
| E2E-07 | Modo oscuro y alto contraste | Botón luna/sol de la barra → modo oscuro; menú de usuario → interruptor Alto contraste | Cambia el tema sin recargar; el alto contraste usa fondo negro, texto blanco o amarillo y bordes visibles | ✅ Aprobado |
| E2E-08 | Errores de consola | Recorrer las 12 páginas con los 4 roles | Ninguna excepción de JavaScript. El único mensaje es el 401 esperado del intento de inicio de sesión fallido de E2E-01 | ✅ Aprobado |
| E2E-09 | Canal de noticias (RF-021) | Jefatura: *Noticias* → Guardar con el formulario vacío → crear una noticia con un documento adjunto → buscar "coherencia" → abrir "Ir a la noticia". Director: leer noticias | Campos marcados sin enviar; aviso "Noticia publicada correctamente"; la noticia aparece primera en "Noticias destacadas"; la búsqueda muestra "Mostrando 2 de 2 noticias"; el detalle muestra el documento adjunto; el director recibe la notificación y no ve el botón "Nueva noticia" | ✅ Aprobado |
| E2E-10 | Barra superior y botón de tema | Un clic en el botón luna/sol (en el login y en la barra) · abrir el menú del usuario · abrir "Administración" · ver la barra a 390 px | El tema cambia de claro a oscuro y vuelve; el menú muestra avatar, nombre, correo, rol y el interruptor de alto contraste; Administración agrupa Usuarios, Centros, Formularios y Auditoría; en el teléfono la barra ocupa una sola línea | ✅ Aprobado |

**Tiempo del flujo principal (RNF-02):** director 2,4 s + técnico 1,3 s, medido con automatización e incluyendo el inicio de sesión. Una persona que ya conoce el sistema lo completa en menos de 30 s, porque el formulario de demostración tiene 7 campos.

---

## 8. VERIFICACIÓN CON MONGODB ATLAS

`npm run test:atlas` ejecuta las mismas pruebas usando la `MONGODB_URI` del archivo `.env`, en bases temporales `sicen_test_01` a `sicen_test_05` del mismo clúster.

**Resultado (02/12/2026, laptop de presentación con Windows):** `npm run seed:demo` cargó los datos de demostración en Atlas (4 centros, el formulario, el censo abierto y 5 noticias) y `npm run test:atlas` terminó con **53 pruebas, 53 aprobadas, 0 fallidas**. Las dos se ejecutan juntas con `preparar_exposicion.bat`.

---

## 9. DEFECTOS ENCONTRADOS Y CORREGIDOS

| ID | Defecto | Detectado por | Corrección | Estado |
|----|---------|---------------|------------|--------|
| D-01 | El registro público aceptaba `roleName` (escalamiento de privilegios) | Revisión de la API (Bitácora 3) | `register` asigna siempre el rol Director | Corregido · PI-04 |
| D-02 | `PUT /api/censuses/:id` borraba los campos obligatorios al editar solo el nombre (400) | PI-22 | Solo se asignan los campos enviados | Corregido · Jira SIC-54 |
| D-03 | `node --test tests/` fallaba con MODULE_NOT_FOUND en algunas versiones y en Windows | Ejecución de `npm test` | El script pasa a `node --test` (descubrimiento automático) | Corregido |
| D-04 | La ERS v1.x numeraba los RF distinto a la matriz y al código | Revisión de coherencia (Bitácora 4) | ERS v3.0 con anexo de equivalencia | Corregido · Jira SIC-55 |
| D-05 | Los íconos de las tarjetas de módulo no quedaban centrados en su insignia | E2E-01 (captura) | `display: inline-flex` en `.module-icon` | Corregido |
| D-06 | En Atlas, `sicen_test_02_centros_formularios_censos` superaba el límite de 38 bytes para el nombre de una base de datos | `npm run test:atlas` en la laptop de presentación | Las bases de prueba se nombran con el número del archivo (`sicen_test_01` a `sicen_test_04`) | Corregido |
| D-07 | El clúster de MongoDB Atlas estaba pausado por inactividad (`querySrv ENOTFOUND`) | Ejecución de `seed:demo` en la laptop | Se reanudó el clúster en Atlas; la lista de acceso ya permitía 0.0.0.0/0 | Corregido · Jira SIC-59 |

---

**Documento:** Plan de pruebas v1.1 · 02/12/2026
