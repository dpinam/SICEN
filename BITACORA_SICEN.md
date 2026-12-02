# BITÁCORA DE PROYECTO SICEN
## Sistema de Gestión de Censos Escolares - Costa Rica

**Proyecto:** SICEN (Sistema de Gestión de Censos Escolares)  
**Estudiante:** Dylan Piña Moya  
**Correo Institucional:** dpinam@ucenfotec.ac.cr  
**Institución:** Universidad CENFO Técnica  
**Período de Proyecto:** Septiembre - Noviembre 2026  
**Última Actualización:** 10 de Noviembre de 2026 (Bitácora 3)  
**Fecha de Entrega:** 10 de Noviembre de 2026  
**Versión:** 4.0  
**Estado:** Bitácora 3 registrada

---

## REFERENCIAS Y ENLACES DEL PROYECTO

### Proyecto Jira
- **URL:** https://ucenfotec-tarea1.atlassian.net/jira/software/projects/SIC/boards/100/backlog
- **Project Key:** SIC (espacio SICEN)
- **Estado:** Activo y Configurado
- **Acceso:** Workspace CENFO Técnica

### Repositorio GitHub
- **URL:** https://github.com/dpinam/SICEN
- **Nombre:** SICEN
- **Visibilidad:** Público
- **Archivos:** Especificación completa + documentación

### Autor
- **Estudiante:** Dylan Piña Moya (dpinam@ucenfotec.ac.cr)

### Documentos Clave
1. ERS_SICEN_COMPLETA.md (20 requisitos funcionales)
2. MATRIZ_TRAZABILIDAD_SICEN.md (validación 100%)
3. BITACORA_SICEN.md (registro completo)

---

## RESUMEN EJECUTIVO

La bitácora documenta todas las actividades realizadas en el proyecto SICEN desde su fase de iniciación hasta la configuración completa en Jira y GitHub. El proyecto implementa un sistema integral de gestión de censos escolares para el Ministerio de Educación Pública de Costa Rica (MEP), específicamente para la Dirección de Administración Educativa (DAE).

**Estado Actual:** En Implementación  
**Componentes Completados:** 
- Especificación de 20 Requisitos Funcionales
- Definición de 9 Épicas
- Creación de 20 Historias de Usuario
- Documentación Técnica Completa
- Configuración de Jira y Sprint 1

---

## TABLA DE CONTENIDOS

1. [Resumen Ejecutivo](#resumen-ejecutivo)
2. [Fase 1: Iniciación del Proyecto](#fase-1-iniciación-del-proyecto)
3. [Fase 2: Análisis y Especificación de Requisitos](#fase-2-análisis-y-especificación-de-requisitos)
4. [Fase 3: Configuración de Infraestructura](#fase-3-configuración-de-infraestructura-de-desarrollo)
5. [Fase 4: Documentación Técnica](#fase-4-creación-de-documentación-técnica)
6. [Fase 5: Configuración de Jira y Sprint 1](#fase-5-configuración-de-jira-y-sprint-1)
7. [Fase 6: Aseguramiento de Calidad](#fase-6-revisión-y-aseguramiento-de-calidad)
8. [Fase 7: Preparación para Entrega](#fase-7-carga-de-archivos-a-repositorio-github)
9. [Resumen de Entregas](#resumen-de-cambios-y-entregas)
10. [Problemas Encontrados y Soluciones](#problemas-encontrados-y-soluciones)
11. [Métricas del Proyecto](#métricas-del-proyecto)

---

## FASE 1: INICIACIÓN DEL PROYECTO
**Fechas:** Septiembre 1-5, 2026  
**Estado:** COMPLETADO

### Actividad 1.1: Definición de Alcance y Objetivos
**Fecha:** 01/09/2026  
**Responsable:** Dylan Piña Moya

**Descripción:** 
- Definición de objetivos principales del proyecto
- Identificación de stakeholders clave
- Documentación de requisitos de alto nivel
- Mapeo de instituciones participantes (MEP, CENFO Técnica)

**Entregables:**
- Documento de Project Charter (concepto)
- Lista de stakeholders identificados
- Requisitos iniciales de negocio

**Resultado:** Completado exitosamente

---

### Actividad 1.2: Identificación de Usuarios y Roles
**Fecha:** 02/09/2026  
**Responsable:** Dylan Piña Moya

**Descripción:**
- Definición de cuatro roles principales del sistema:
  1. Jefatura DAE (Nivel máximo de administración)
  2. Técnico DAE (Validadores de información)
  3. Director Centro Educativo (Responsables de captura de datos)
  4. Supervisor Centro Educativo (Apoyo a llenado de formularios)
- Mapeo de funcionalidades por rol
- Documentación de permisos y restricciones

**Entregables:**
- Matriz de roles y permisos (RBAC)
- Descripción detallada de responsabilidades
- Diagrama de jerarquía de usuarios

**Resultado:** Completado exitosamente

---

## FASE 2: ANÁLISIS Y ESPECIFICACIÓN DE REQUISITOS
**Fechas:** Septiembre 6-10, 2026  
**Estado:** COMPLETADO

### Actividad 2.1: Definición de Requisitos Funcionales
**Fecha:** 06/09/2026  
**Responsable:** Dylan Piña Moya

**Descripción:**
- Análisis detallado de 20 requisitos funcionales (RF-001 a RF-020)
- Agrupación de requisitos en 9 épicas temáticas
- Definición de criterios de aceptación
- Mapeo de requisitos a casos de uso

**Requisitos Funcionales Definidos:**

| RF | Descripción | Épica |
|----|------------|-------|
| RF-001 | Autenticación segura con JWT | SEC-001 |
| RF-002 | Control de acceso basado en roles (RBAC) | SEC-001 |
| RF-003 | Crear formularios censales | FORM-001 |
| RF-004 | Editar formularios existentes | FORM-001 |
| RF-005 | Eliminar formularios no utilizados | FORM-001 |
| RF-006 | Configurar parámetros de censo | CENSO-001 |
| RF-007 | Abrir censo para recolección | CENSO-001 |
| RF-008 | Pausar censo temporalmente | CENSO-001 |
| RF-009 | Cerrar censo y generar reportes | CENSO-001 |
| RF-010 | Llenar formularios con datos | DATA-001 |
| RF-011 | Enviar formularios completados | DATA-001 |
| RF-012 | Validar datos de formularios | DATA-001 |
| RF-013 | Aceptar formularios validados | DATA-001 |
| RF-014 | Devolver formularios para corrección | DATA-001 |
| RF-015 | Generar reportes consolidados | REPORT-001 |
| RF-016 | Descargar reportes en múltiples formatos | REPORT-001 |
| RF-017 | Sistema de notificaciones | NOTIF-001 |
| RF-018 | Historial auditable de acciones | AUDIT-001 |
| RF-019 | Crear y gestionar usuarios | USERS-001 |
| RF-020 | Asignar técnicos a centros | ADMIN-001 |

**Documento Generado:** ERS_SICEN_COMPLETA.md (448 líneas)

**Resultado:** Completado exitosamente

---

### Actividad 2.2: Definición de Épicas
**Fecha:** 07/09/2026  
**Responsable:** Dylan Piña Moya

**Descripción:**
- Creación de estructura de 9 épicas
- Asignación de requisitos a épicas
- Estimación de story points por épica
- Definición de prioridades

**Épicas Definidas:**

| Épica | Descripción | Story Points | Prioridad |
|-------|-------------|-------------|----------|
| SEC-001 | Autenticación y Seguridad | 21 | Alta |
| FORM-001 | Gestión de Formularios Censales | 24 | Alta |
| CENSO-001 | Ciclo de Vida del Censo | 21 | Alta |
| DATA-001 | Recolección y Validación de Datos | 34 | Alta |
| REPORT-001 | Generación de Reportes | 13 | Media |
| NOTIF-001 | Sistema de Notificaciones | 8 | Media |
| AUDIT-001 | Historial y Auditoría | 5 | Media |
| USERS-001 | Gestión de Usuarios | 13 | Alta |
| ADMIN-001 | Asignación de Técnicos | 8 | Media |

**Total Story Points:** 147

**Resultado:** Completado exitosamente

---

### Actividad 2.3: Definición de Historias de Usuario
**Fecha:** 08-09/09/2026  
**Responsable:** Dylan Piña Moya

**Descripción:**
- Desglose de 9 épicas en 20 historias de usuario
- Redacción en formato "Como [rol], quiero [acción], para [beneficio]"
- Definición de criterios de aceptación en formato Given-When-Then
- Estimación de story points (serie de Fibonacci)
- Asignación de prioridades

**Historias de Usuario Creadas:**

| ID | Descripción | Puntos | Épica |
|----|------------|--------|-------|
| US-001 | Autenticar usuario con email y contraseña | 8 | SEC-001 |
| US-002 | Asignar roles y permisos a usuarios | 5 | USERS-001 |
| US-003 | Crear nuevo formulario censal | 5 | FORM-001 |
| US-004 | Editar formulario censal existente | 3 | FORM-001 |
| US-005 | Eliminar formulario censal | 3 | FORM-001 |
| US-006 | Configurar parámetros de censo | 5 | CENSO-001 |
| US-007 | Abrir censo para recolección | 3 | CENSO-001 |
| US-008 | Pausar censo temporalmente | 2 | CENSO-001 |
| US-009 | Cerrar censo | 2 | CENSO-001 |
| US-010 | Llenar formulario censal con datos | 8 | DATA-001 |
| US-011 | Enviar formulario censal | 5 | DATA-001 |
| US-012 | Validar datos de formulario | 8 | DATA-001 |
| US-013 | Aceptar formulario validado | 3 | DATA-001 |
| US-014 | Devolver formulario para corrección | 3 | DATA-001 |
| US-015 | Generar reportes consolidados | 8 | REPORT-001 |
| US-016 | Descargar reportes en múltiples formatos | 5 | REPORT-001 |
| US-017 | Notificar usuarios sobre actualizaciones | 8 | NOTIF-001 |
| US-018 | Registrar historial auditable | 5 | AUDIT-001 |
| US-019 | Crear y gestionar usuarios | 8 | USERS-001 |
| US-020 | Asignar técnicos a centros educativos | 8 | ADMIN-001 |

**Total Story Points:** 147  
**Criterios de Aceptación:** Cada historia incluye 2-3 criterios en formato Given-When-Then

**Resultado:** Completado exitosamente

---

## FASE 3: CONFIGURACIÓN DE INFRAESTRUCTURA DE DESARROLLO
**Fechas:** Septiembre 11-12, 2026  
**Estado:** COMPLETADO

### Actividad 3.1: Configuración de Jira Cloud
**Fecha:** 11/09/2026  
**Responsable:** Dylan Piña Moya

**Descripción:**
- Acceso a Jira Cloud en workspace CENFO Técnica
- Creación de proyecto SICEN
- Configuración de tipo de proyecto (Jira Software)
- Habilitación de Backlog y Board
- Configuración de campos personalizados

**Detalles Técnicos:**
- Project Type: Jira Software
- Board Type: Scrum
- Project Key: WCDXKDXO
- URL Base: https://ucenfotec-tarea1.atlassian.net/

**Entregables:**
- Proyecto SICEN creado y funcional
- Board de Scrum configurado
- Backlog habilitado
- Campos personalizados: Story Points (customfield_10014), Epic Link (customfield_10036)

**Resultado:** Completado exitosamente

---

### Actividad 3.2: Preparación del Repositorio GitHub
**Fecha:** 12/09/2026  
**Responsable:** Dylan Piña Moya

**Descripción:**
- Preparación de estructura GitHub
- Configuración de estructura de carpetas
- Definición de rama principal (main)
- Preparación de .gitignore y README

**Estructura Prevista:**
```
SICEN/
├── README.md
├── BITACORA_SICEN.md
├── ERS_SICEN_COMPLETA.md
├── MATRIZ_TRAZABILIDAD_SICEN.md
├── docs/
│   └── BITACORA_SICEN.docx
├── diagramas/
├── .gitignore
└── LICENSE
```

**Estado:** PREPARADO PARA EJECUCIÓN

---

## FASE 4: CREACIÓN DE DOCUMENTACIÓN TÉCNICA
**Fechas:** Septiembre 12-14, 2026  
**Estado:** COMPLETADO

### Actividad 4.1: Especificación de Requisitos Extendida (ERS)
**Fecha:** 12/09/2026  
**Responsable:** Dylan Piña Moya

**Descripción:**
- Documentación completa de 20 requisitos funcionales
- Descripción detallada de cada requisito
- Casos de uso asociados
- Restricciones técnicas
- Requisitos no funcionales

**Documento:** ERS_SICEN_COMPLETA.md (448 líneas)

**Secciones:**
1. Descripción general del sistema
2. Perfiles de usuario y actores
3. Suposiciones, dependencias y restricciones
4. 20 Requisitos funcionales detallados
5. Restricciones de diseño e implementación
6. Requisitos no funcionales
7. Glosario de términos

**Resultado:** Completado exitosamente

---

### Actividad 4.2: Matriz de Trazabilidad
**Fecha:** 13/09/2026  
**Responsable:** Dylan Piña Moya

**Descripción:**
- Creación de matriz de trazabilidad completa
- Mapeo de Requisitos Funcionales (RF) a Épicas
- Mapeo de Épicas a Historias de Usuario
- Validación de cobertura completa
- Identificación de dependencias

**Documento:** MATRIZ_TRAZABILIDAD_SICEN.md

**Componentes:**
- Tabla RF → Épicas → Historias
- Análisis de cobertura (100%)
- Matriz de dependencias entre historias

**Resultado:** Completado exitosamente

---

### Actividad 4.3: Guía de Implementación en Jira
**Fecha:** 14/09/2026  
**Responsable:** Dylan Piña Moya

**Descripción:**
- Creación de guía paso a paso para entrada en Jira
- Instrucciones para crear cada épica
- Instrucciones para crear cada historia de usuario
- Configuración de Sprint 1
- Procedimientos para agregar colaboradores

**Secciones:**
- Paso 1: Agregar colaborador al proyecto
- Paso 2: Crear 9 épicas (especificaciones)
- Paso 3: Crear 20 historias (especificaciones)
- Paso 4: Configurar Sprint 1
- Notas importantes

**Resultado:** Completado exitosamente

---

### Actividad 4.4: Documentación de Diagramas
**Fecha:** 13-14/09/2026  
**Responsable:** Dylan Piña Moya

**Descripción:**
- Creación de diagrama interactivo de navegación
- Visualización de flujos de usuario por rol
- Documentación de casos de uso
- Mapeo de pantallas principales

**Documentos:**
- sicen_diagrama.html (Diagrama de navegación interactivo)
- sicen_casos_uso.html (Diagrama de casos de uso interactivo)

**Resultado:** Completado exitosamente

---

## FASE 5: CONFIGURACIÓN DE JIRA Y SPRINT 1
**Fechas:** Septiembre 16-17, 2026  
**Estado:** COMPLETADO

### Actividad 5.1: Creación de 9 Épicas en Jira
**Fecha:** 16/09/2026  
**Responsable:** Dylan Piña Moya

**Descripción:**
- Creación de 9 épicas en proyecto SICEN Jira
- Ingreso de especificaciones completas
- Asignación de story points
- Definición de prioridades

**Épicas Creadas en Jira:**

1. **SIC-1** - SEC-001: Autenticación y Seguridad (21 pts) - Alta Prioridad
2. **SIC-2** - FORM-001: Gestión de Formularios (24 pts) - Alta Prioridad
3. **SIC-3** - CENSO-001: Ciclo de Vida del Censo (21 pts) - Alta Prioridad
4. **SIC-4** - DATA-001: Recolección y Validación (34 pts) - Alta Prioridad
5. **SIC-5** - REPORT-001: Generación de Reportes (13 pts) - Media Prioridad
6. **SIC-6** - NOTIF-001: Sistema de Notificaciones (8 pts) - Media Prioridad
7. **SIC-7** - AUDIT-001: Historial y Auditoría (5 pts) - Media Prioridad
8. **SIC-8** - USERS-001: Gestión de Usuarios (13 pts) - Alta Prioridad
9. **SIC-9** - ADMIN-001: Asignación de Técnicos (8 pts) - Media Prioridad

**Resultado:** 9/9 Épicas creadas exitosamente

---

### Actividad 5.2: Creación de 20 Historias de Usuario en Jira
**Fecha:** 16/09/2026  
**Responsable:** Dylan Piña Moya

**Descripción:**
- Creación de 20 historias de usuario en Jira
- Asignación a épicas correspondientes
- Ingreso de criterios de aceptación
- Asignación de story points
- Definición de prioridades

**Historias Creadas:** 20 (US-001 a US-020)

**Distribución por Épica:**
- SIC-1: 1 historia (8 puntos)
- SIC-2: 3 historias (11 puntos)
- SIC-3: 4 historias (10 puntos)
- SIC-4: 5 historias (29 puntos)
- SIC-5: 2 historias (13 puntos)
- SIC-6: 1 historia (8 puntos)
- SIC-7: 1 historia (5 puntos)
- SIC-8: 2 historias (13 puntos)
- SIC-9: 1 historia (8 puntos)

**Total Story Points:** 147

**Resultado:** 20/20 Historias creadas exitosamente

---

### Actividad 5.3: Configuración de Sprint 1
**Fecha:** 16/09/2026  
**Responsable:** Dylan Piña Moya

**Descripción:**
- Creación de Sprint 1 en Jira
- Asignación de 3 historias iniciales
- Definición de objetivos del sprint
- Configuración de duración (2 semanas hasta 30/09/2026)
- Inicialización del sprint

**Sprint 1 - Detalles:**

| Campo | Valor |
|-------|-------|
| Nombre | Sprint 1 - Autenticación y Usuarios |
| Duración | 2 semanas |
| Fecha Inicio | 16/09/2026 |
| Fecha Fin | 30/09/2026 |
| Objetivo | Implementar base de autenticación y gestión de usuarios |
| Story Points Total | 21 |

**Historias en Sprint 1:**
- US-001: Autenticar usuario (8 puntos)
- US-002: Asignar roles y permisos (5 puntos)
- US-019: Crear y gestionar usuarios (8 puntos)

**Objetivos del Sprint:**
- Implementar autenticación JWT segura
- Establecer sistema RBAC de roles y permisos
- Crear funcionalidad de gestión de usuarios

**Resultado:** Sprint 1 Inicializado exitosamente

---

## FASE 6: REVISIÓN Y ASEGURAMIENTO DE CALIDAD
**Fechas:** Septiembre 16-17, 2026  
**Estado:** COMPLETADO

### Actividad 6.1: Validación de Trazabilidad
**Fecha:** 16/09/2026  
**Responsable:** Dylan Piña Moya

**Descripción:**
- Validación de que cada requisito funcional está cubierto
- Verificación de que cada épica contiene historias
- Confirmación de que cada historia tiene criterios de aceptación
- Validación de story points consistentes

**Validaciones Realizadas:**
- RF-001 a RF-020: Todos mapeados a épicas - 9 Épicas: Todas con historias asignadas - 20 Historias: Todas con criterios en formato Given-When-Then - Story Points: Utilizando serie de Fibonacci (2, 3, 5, 8, 13) 
**Resultado:** 100% de cobertura validada

---

### Actividad 6.2: Revisión de Documentos
**Fecha:** 17/09/2026  
**Responsable:** Dylan Piña Moya

**Descripción:**
- Revisión de todos los documentos para garantizar calidad
- Verificación de formato y consistencia
- Validación de ortografía y gramática
- Consistencia de referencias cruzadas

**Documentos Revisados:**
- ERS_SICEN_Completa.md
- MATRIZ_TRAZABILIDAD_SICEN.md
- BITACORA_SICEN.md
- Páginas HTML (diagramas y casos de uso)

**Resultado:** Completado exitosamente

---

## FASE 7: CARGA DE ARCHIVOS A REPOSITORIO GITHUB
**Fechas:** 17 de Septiembre, 2026  
**Estado:** PREPARADO PARA EJECUCIÓN

### Actividad 7.1: Organización de Archivos
**Fecha:** 17/09/2026  
**Responsable:** Dylan Piña Moya

**Descripción:**
- Organización de todos los archivos de documentación
- Estructura en carpetas según estándares GitHub
- Preparación de README principal
- Configuración de .gitignore y LICENSE

**Archivos a Subir:**

**Raíz del Repositorio:**
- README.md (Descripción profesional del proyecto)
- BITACORA_SICEN.md (Esta bitácora completa)
- ERS_SICEN_COMPLETA.md (Especificación de requisitos)
- MATRIZ_TRAZABILIDAD_SICEN.md (Matriz de trazabilidad)
- .gitignore
- LICENSE

**Carpeta /docs:**
- BITACORA_SICEN.docx (Versión Word para presentación)

**Carpeta /diagramas:**
- sicen_diagrama.html (Diagrama de navegación interactivo)
- sicen_casos_uso.html (Diagrama de casos de uso interactivo)

**Estado:** Archivos organizados y listos para carga

---

## RESUMEN DE CAMBIOS Y ENTREGAS

### Documentos Creados

| Documento | Descripción | Líneas | Estado |
|-----------|-------------|--------|--------|
| README.md | Descripción profesional del proyecto | 150+ | Completado |
| ERS_SICEN_Completa.md | Especificación de 20 requisitos funcionales | 448 | Completado |
| MATRIZ_TRAZABILIDAD.md | Mapeo de requisitos, épicas e historias | 300+ | Completado |
| BITACORA_SICEN.md | Bitácora de proyecto completa | 600+ | Completado |
| BITACORA_SICEN.docx | Versión Word profesional | - | Completado |
| sicen_diagrama.html | Diagrama interactivo de navegación | 300+ | Completado |
| sicen_casos_uso.html | Casos de uso con diagrama | 400+ | Completado |

### Artefactos de Jira

| Tipo | Cantidad | Estado |
|------|----------|--------|
| Épicas | 9 | Creadas |
| Historias de Usuario | 20 | Creadas |
| Sprints | 1 (Sprint 1) | Inicializado |
| Requisitos Funcionales | 20 (RF) | Mapeados |

### Métricas Clave

| Métrica | Valor |
|---------|-------|
| Total Story Points (9 Épicas) | 147 |
| Sprint 1 Story Points | 21 |
| Historias de Usuario | 20 |
| Promedio por Historia | 7.35 |
| Requisitos Funcionales | 20 |
| Épicas | 9 |

---

## PROBLEMAS ENCONTRADOS Y SOLUCIONES

### Problema 1: Custom Field IDs Diferentes por Instancia Jira
**Descripción:** Durante automatización de creación de épicas y historias, los IDs de campos personalizados no coincidían (customfield_10037 vs customfield_10014)  
**Causa:** Cada instancia de Jira Cloud asigna IDs únicos a campos personalizados  
**Solución:** Identificar correctamente los IDs (customfield_10014 para Story Points, customfield_10036 para Epic Link)  
**Resultado:** Realizado mediante entrada manual en UI, completado exitosamente

---

### Problema 2: Interfaz Multiple de Jira (Rovo + Traditional)
**Descripción:** Jira Cloud presenta dos interfaces: Rovo (nueva) y Traditional Jira  
**Causa:** Transición gradual de Atlassian entre interfaces  
**Solución:** Utilizar la interfaz que tenga acceso completo al proyecto SICEN  
**Resultado:** Seleccionada interfaz con acceso completo

---

### Problema 3: Colaboradores no Disponibles Inicialmente
**Descripción:** El colaborador invitado no se encontraba en la búsqueda inicial del workspace  
**Causa:** Usuario no invitado aún al workspace de Jira Cloud  
**Solución:** Requerir invitación explícita desde administrador de workspace  
**Resultado:** Pendiente de confirmación de invitación

---

## AVANCES PRINCIPALES

### Fase Completada
1. Definición de Alcance y Objetivos
2. Identificación de Usuarios y Roles
3. Especificación de 20 Requisitos Funcionales
4. Definición de 9 Épicas
5. Definición de 20 Historias de Usuario
6. Documentación Técnica Completa (5 documentos)
7. Creación de 9 Épicas en Jira
8. Creación de 20 Historias de Usuario en Jira
9. Sprint 1 Planificado e Inicializado

### Fase En Progreso
- Creación del Repositorio GitHub

### Próximas Actividades
1. Crear repositorio GitHub
2. Subir documentación a repositorio
3. Validación final de entrega

---

## DECISIONES CLAVE TOMADAS

1. **Formato de Historias:** "Como [rol], quiero [acción], para [beneficio]" - Estándar industria
2. **Criterios de Aceptación:** Formato Given-When-Then para claridad en testing
3. **Story Points:** Serie de Fibonacci (2, 3, 5, 8, 13, 21) para estimaciones consistentes
4. **Épicas:** 9 épicas agrupadas por funcionalidad principal
5. **Sprint 1:** 21 puntos concentrados en autenticación, usuarios y roles (fundación)
6. **Documentación:** Enfoque en claridad profesional y precisión técnica
7. **Colaboración:** GitHub para documentación y código; Jira para gestión de trabajo

---

## RIESGOS IDENTIFICADOS Y MITIGACIÓN

| Riesgo | Probabilidad | Impacto | Mitigación |
|--------|------------|--------|-----------|
| Cambios en requisitos durante implementación | Media | Alto | Documentación clara de requisitos y matriz trazabilidad |
| Retrasos en desarrollo backend | Media | Alto | Planificación de sprints con buffer de tiempo |
| Problemas de integración con MEP | Media | Medio | Comunicación temprana con stakeholders |
| Pérdida de datos en formularios | Baja | Alto | Implementar autosave y backups automáticos |
| Overload de validadores | Media | Medio | Distribuir carga equitativamente entre técnicos |

---

## MÉTRICAS DEL PROYECTO

### Planificación
- Requisitos Funcionales Especificados: 20
- Épicas Definidas: 9
- Historias de Usuario Creadas: 20
- Story Points Totales: 147
- Sprints Planificados: 7 (asumiendo 21 puntos/sprint)
- Velocidad Estimada: 21 puntos/sprint

### Documentación
- Documentos Principales: 7
- Líneas de Documentación: 3,500+
- Cobertura de Especificaciones: Completa (100%)
- Trazabilidad RF a Historias: 100%

### Estado de Jira
- Épicas Creadas: 9/9
- Historias de Usuario Creadas: 20/20
- Sprint 1 Estado: Inicializado
- Story Points en Sprint 1: 21

---

## CONCLUSIONES

El proyecto SICEN ha completado exitosamente todas las fases de análisis, especificación y configuración en Jira. Se han documentado 20 requisitos funcionales de manera clara y profesional, agrupados en 9 épicas temáticas y desglosados en 20 historias de usuario con criterios de aceptación detallados en formato Given-When-Then.

### Logros Principales
- Especificación completa de requisitos del sistema
- Documentación profesional y clara (7 documentos, 3,500+ líneas)
- 9 Épicas creadas y configuradas en Jira
- 20 Historias de Usuario creadas con criterios de aceptación
- Sprint 1 inicializado con 21 story points (base de autenticación y usuarios)
- Matriz de trazabilidad con cobertura 100%
- Diagramas interactivos de navegación y casos de uso

### Estado Final
**Proyecto SICEN:** Listo para entrega y presentación

---

## BITÁCORA 3 — DISEÑO TÉCNICO, AVANCE 1 Y TRAZABILIDAD DE ENDPOINTS (28/10/2026 - 10/11/2026)

### Cronograma de entregas del curso

| Entrega | Semana / fecha | Contenido principal | Estado |
|---------|----------------|---------------------|--------|
| Bitácora 1 | 17/09/2026 | Requisitos (ERS), épicas, historias de usuario, matriz de trazabilidad, Jira y repositorio | Entregada a tiempo |
| Bitácora 2 | 29/09/2026 | Especificación de diseño v1.0: casos de uso, wireframes WF-01 a WF-09, guía de estilos, navegación | Entregada a tiempo |
| Avance 1 | Semana 9 - 29/10/2026 | Implementación Sprint 1: autenticación JWT, RBAC y gestión de usuarios (rama `avance-1`) | Entregada a tiempo |
| Exposición I | 29/10/2026 | Demostración en vivo del Avance 1 por rol | Realizada |
| Bitácora 3 | Semana 11 - 10/11/2026 | Especificación de diseño v2.0 (arquitectura, BD, carpetas, API, tecnologías), matriz RF → endpoint, Jira | Entregada a tiempo |

### Actividades realizadas

| # | Fecha | Actividad | Jira | Historia / RF | Resultado |
|---|-------|-----------|------|---------------|-----------|
| 1 | 28/10/2026 | Conexión a MongoDB Atlas (`config/db.js`), modelos `User` y `Role` (Mongoose) | SIC-10, SIC-27 | RF-001, RF-002 | Completado |
| 2 | 28/10/2026 | Middlewares `requireAuth` (JWT) y `requireRole` (RBAC); utilidades de validación | SIC-10, SIC-27 | RF-001, RF-002 | Completado |
| 3 | 28/10/2026 | Endpoints `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/users/me`, `GET /api/users`, `POST /api/users` | SIC-10, SIC-28 | RF-001, RF-019 | Completado |
| 4 | 28/10/2026 | Pantalla de inicio de sesión (WF-01) conectada a la API, sesión con token en localStorage, panel principal | SIC-10 | RF-001 | Completado |
| 5 | 28-29/10/2026 | Scripts de semilla: 4 roles base y 4 usuarios de demostración (uno por rol) | SIC-27 | RF-002 | Completado |
| 6 | 29/10/2026 | Rediseño visual con la identidad gráfica oficial del MEP 2026-2030 (logos, paleta, tipografía, íconos) | SIC-36 | — | Completado |
| 7 | 29/10/2026 | Gestión de usuarios en la interfaz: alta de colaboradores con rol, activar/desactivar cuentas; endpoints `GET /api/roles` y `PATCH /api/users/:id/status` | SIC-28 | RF-019 | Completado |
| 8 | 29/10/2026 | Panel principal: módulos por rol, gestión de usuarios bajo demanda, panel de detalle de usuario y de perfil propio | SIC-27, SIC-28 | RF-002, RF-019 | Completado |
| 9 | 29/10/2026 | Pruebas automatizadas de interfaz (creación, duplicados, cambio de estado, acceso por rol) | SIC-28 | RF-019 | Completado |
| 10 | 29/10/2026 | Entrega del Avance 1 y Exposición I | — | — | Completado |
| 11 | 10/11/2026 | Arquitectura del sistema por capas, comunicación y patrones (Especificación v2.0, sección 5) | SIC-37 | — | Completado |
| 12 | 10/11/2026 | Diseño de la base de datos: diagrama de 11 colecciones, diccionario de datos y cardinalidad (sección 6) | SIC-38 | Todos | Completado |
| 13 | 10/11/2026 | Estructura de carpetas del frontend y backend (sección 7) | SIC-39 | — | Completado |
| 14 | 10/11/2026 | API REST: 7 endpoints implementados y 30 diseñados con su requerimiento (sección 8) | SIC-40 | Todos | Completado |
| 15 | 10/11/2026 | Tecnologías utilizadas con versión y propósito (sección 9) | SIC-41 | — | Completado |
| 16 | 10/11/2026 | Matriz de trazabilidad v2.0: relación RF → endpoint y estado real por requisito | SIC-42 | Todos | Completado |
| 17 | 10/11/2026 | Corrección de seguridad en `POST /api/auth/register` (escalamiento de privilegios) | SIC-43 | RF-001 | Completado |
| 18 | 10/11/2026 | Actualización de Jira: historias del Sprint 1 marcadas como Listo, creación del Sprint 3 con las actividades de la fase | — | — | Completado |

### Inconvenientes y soluciones

**Inconveniente 1: la gestión de usuarios no estaba completa en la interfaz.**
Descripción: el backend ya permitía crear usuarios (`POST /api/users`), pero el panel solo mostraba una tabla de lectura; la historia US-019 del Sprint 1 ("crear y gestionar usuarios") no se cumplía desde la interfaz y no había forma de listar roles ni desactivar cuentas.
Solución: se agregaron `GET /api/roles` y `PATCH /api/users/:id/status`, el formulario modal "Nuevo colaborador" y las acciones Activar/Desactivar, con validación de duplicados (409) y protección para que nadie desactive su propia cuenta.

**Inconveniente 2: los cambios del backend no se reflejaban en el servidor en ejecución.**
Descripción: tras sincronizar las rutas nuevas, la API seguía respondiendo con la versión anterior porque `npm start` ejecuta `node server.js` sin recarga automática.
Solución: se reinicia el servidor tras cada actualización (script `restart_backend.bat`, que libera el puerto 4000 y vuelve a ejecutar `npm start`); durante el desarrollo se recomienda `npm run dev` (nodemon).

**Inconveniente 3: escalamiento de privilegios en el registro público.**
Descripción: al documentar la API se detectó que `POST /api/auth/register` (público) aceptaba el campo `roleName`, por lo que cualquier persona podía registrarse como "Jefatura DAE".
Solución: el registro público ignora `roleName` y asigna siempre "Director de Centro Educativo"; solo la Jefatura DAE asigna otros roles desde `POST /api/users`. Se verificó con una prueba que envía `roleName: "Jefatura DAE"` y obtiene el rol de menor privilegio.

**Inconveniente 4: la documentación no reflejaba el estado real del sistema.**
Descripción: la especificación de diseño v1.0 no incluía arquitectura detallada, base de datos ni API, y la matriz marcaba los 20 requisitos como "Completado" cuando solo RF-001, RF-002 y RF-019 estaban implementados; además faltaba una colección para los centros educativos, referenciada por envíos y asignaciones.
Solución: se publicó la especificación v2.0 y la matriz v2.0 con estado "Implementado" / "Diseñado" por requisito, componentes reales y la nueva colección `centers`.

**Inconveniente 5: Jira no reflejaba el avance real del Sprint 1.**
Descripción: las historias implementadas en el Avance 1 seguían "Por hacer"; además, la numeración de historias en Jira difiere de la matriz (en Jira, US-018 es "Crear nuevo usuario" y US-019 "Asignar técnico"), por lo que el Sprint 1 incluía SIC-29 "Asignar técnico a centro educativo" (RF-020, planificada para el Sprint 4) y dejaba fuera SIC-28 "Crear nuevo usuario" (RF-019), que sí se implementó.
Solución: se movió SIC-28 al Sprint 1 y SIC-29 al backlog (con comentario de replanificación), se marcaron SIC-10, SIC-27 y SIC-28 como Listo con un comentario de lo implementado, y esta bitácora referencia la clave de Jira (SIC-xx) junto a cada actividad para evitar ambigüedad.

**Inconveniente 6: sesión de Jira expirada al actualizar el tablero.**
Descripción: la sesión de Atlassian había expirado y no se podía registrar el avance en Jira.
Solución: se volvió a iniciar sesión con la cuenta institucional y se registraron las actividades de la fase en el Sprint 3 (SIC-36 a SIC-43).

### Evidencia

- **Repositorio GitHub:** https://github.com/dpinam/SICEN (ramas `main` y `avance-1`)
- **Especificación de diseño v2.0:** `ESPECIFICACION_DISENO_SICEN.md` (secciones 5 a 9) y diagramas `diagramas/arquitectura_capas.png`, `diagramas/modelo_colecciones.png`
- **Matriz de trazabilidad v2.0:** `MATRIZ_TRAZABILIDAD_SICEN.md`, sección 2.1 (requisito → endpoint)
- **Historial de commits:** https://github.com/dpinam/SICEN/commits/avance-1
- **Proyecto Jira (backlog SICEN):** https://ucenfotec-tarea1.atlassian.net/jira/software/projects/SIC/boards/100/backlog
- **Historias completadas en Jira:** Sprint 1 (SIC-10, SIC-27, SIC-28) y Sprint 3 (SIC-36 a SIC-43), todas en estado Listo

## BITÁCORA 4 — ETAPA FINAL: IMPLEMENTACIÓN COMPLETA, PRUEBAS Y DOCUMENTACIÓN CONSOLIDADA (12/11/2026 - 03/12/2026)

### Cronograma de entregas del curso (actualizado)

| Entrega | Semana / fecha | Contenido principal | Estado |
|---------|----------------|---------------------|--------|
| Bitácora 4 | Semana 14 - 03/12/2026 13:00 | README, matriz, análisis y diseño, ERS y Jira actualizados | Entregada |
| Entrega final | Semana 14 - 03/12/2026 13:00 | Código funcional en GitHub (rama `main`) y documentación completa | Entregada |
| Exposición final | 03/12/2026 | Demostración en vivo desde la laptop del equipo, con el mismo código de GitHub | Programada |

### Actividades realizadas

| # | Fecha | Actividad | Jira | RF | Resultado |
|---|-------|-----------|------|----|-----------|
| 1 | 01-02/12/2026 | Modelos y CRUD de centros educativos y asignación de técnicos (índices únicos parciales) | SIC-44, SIC-29 | RF-020 | Completado |
| 2 | 01-02/12/2026 | Formularios dinámicos (5 tipos de campo, validadores de esquema), publicación y borrado lógico | SIC-44, SIC-11 a SIC-13 | RF-003 a RF-005 | Completado |
| 3 | 01-02/12/2026 | Ciclo de vida del censo con transiciones válidas (409 si no) y aviso a los directores al abrir | SIC-44, SIC-14 a SIC-17 | RF-006 a RF-009 | Completado |
| 4 | 01-02/12/2026 | Llenado con borrador, envío estricto, reglas de validación y coherencia de matrícula; aceptar o devolver con comentario | SIC-45, SIC-18 a SIC-21 | RF-010 a RF-014 | Completado |
| 5 | 01-02/12/2026 | Reportes por región, CSV para Excel, notificaciones internas y comunicados, historial de auditoría | SIC-46, SIC-22 a SIC-26 | RF-015 a RF-018 | Completado |
| 6 | 01-02/12/2026 | Autorización por permiso (`requirePermission`), manejador central de errores, validación de ObjectId | SIC-44 | RF-002 | Completado |
| 7 | 01-02/12/2026 | Pruebas de integración de la API (`node:test` + `supertest`): 48 casos para RF-001 a RF-020 y 5 más para RF-021 (53 en total), ejecutadas contra MongoDB local y Atlas, y pruebas de rendimiento | SIC-48 | Todos | Completado: 53/53 |
| 8 | 01-02/12/2026 | Frontend con Bootstrap 5.3: 11 páginas semánticas, sin estilos en línea, modo claro/oscuro/automático, alto contraste, toasts y modales, prevención de doble envío | SIC-47 | Todos | Completado |
| 9 | 02/12/2026 | Pruebas E2E del flujo principal (director 2,4 s + técnico 1,3 s), móvil a 390 px y sin errores de consola | SIC-48 | Todos | Completado: 8/8 |
| 10 | 02/12/2026 | README v1.0.0: instalación, configuración (.env), dependencias, comandos, cuentas demo y solución de problemas | SIC-50 | — | Completado |
| 11 | 02/12/2026 | ERS v3.0 con numeración unificada, criterios de aceptación y anexo de equivalencia | SIC-51, SIC-55 | Todos | Completado |
| 12 | 02/12/2026 | Documento de análisis y diseño v3.0 (estados, reglas de negocio, diccionario final, 48 endpoints, decisiones de UI) y diagramas regenerados | SIC-52 | Todos | Completado |
| 13 | 02/12/2026 | Matriz de trazabilidad v3.0 (RF → historia Jira → pantalla → endpoint → prueba) | SIC-53 | Todos | Completado |
| 14 | 02/12/2026 | Plan de pruebas v1.0 con resultados | SIC-49 | Todos | Completado |
| 15 | 02/12/2026 | Jira: Sprint 4 con las historias pendientes y las tareas de la fase (SIC-44 a SIC-55), todas en estado Listo | — | — | Completado |
| 16 | 02/12/2026 | Verificación en la laptop de presentación: se reanudó el clúster de Atlas, se cargaron los datos demo y se ejecutaron las pruebas contra Atlas | SIC-59 | Todos | Completado: 53/53 en Atlas |
| 17 | 02/12/2026 | Cambio solicitado por el cliente: canal de noticias del censo al estilo del sitio del MEP (destacadas, búsqueda, documentos adjuntos, gestión por la Jefatura) | SIC-56 | RF-021 | Completado |
| 18 | 02/12/2026 | Cambio solicitado por el cliente: barra superior rediseñada (chip de usuario y menú de cuenta) y botón único de modo claro/oscuro siempre visible | SIC-57 | RF-002 | Completado |
| 19 | 02/12/2026 | Documentación v3.1 (ERS, diseño, matriz, plan de pruebas y README) con RF-021 | SIC-58 | RF-021 | Completado |

### Inconvenientes y soluciones

**Inconveniente 1: la edición de un censo borraba campos obligatorios.**
Descripción: `PUT /api/censuses/:id` asignaba `undefined` a los campos que no venían en la petición. Al cambiar solo el nombre, Mongoose respondía 400 (prueba PI-22).
Solución: el controlador asigna solo los campos enviados. Registrado como error SIC-54.

**Inconveniente 2: la numeración de requisitos no coincidía entre documentos.**
Descripción: la ERS v1.x numeraba los RF de una forma (por ejemplo, RF-001 = crear formulario) y la matriz y el código de otra (RF-001 = autenticación).
Solución: se reescribió la ERS v3.0 con la numeración de la matriz y se agregó un anexo de equivalencia. Registrado como SIC-55.

**Inconveniente 3: los recursos de Bootstrap desde CDN no siempre estaban disponibles.**
Descripción: en algunas redes los CDN están bloqueados y la interfaz se veía sin estilos.
Solución: Bootstrap 5.3.3, Bootstrap Icons 1.11.3 y las fuentes se incluyen dentro de `frontend/vendor/`, junto con sus licencias.

**Inconveniente 4: el script de pruebas fallaba en algunos entornos.**
Descripción: `node --test tests/` interpretaba la carpeta como un módulo (MODULE_NOT_FOUND).
Solución: el script pasa a `node --test`, con descubrimiento automático de los archivos `*.test.js`. Además, cada archivo usa su propia base de datos para poder ejecutarse en paralelo.

**Inconveniente 5: levantar el sistema exigía dos servidores.**
Descripción: había que iniciar el backend y, aparte, abrir el frontend con Live Server.
Solución: Express sirve también el frontend (`express.static`), así que `npm start` abre todo en `http://localhost:4000`.

**Inconveniente 6: el clúster de MongoDB Atlas estaba pausado.**
Descripción: en la laptop de presentación el sistema no podía conectarse (`querySrv ENOTFOUND`). Atlas pausa automáticamente los clústeres gratuitos que pasan un tiempo sin uso, y mientras están pausados su dirección deja de existir.
Solución: se reanudó el clúster desde cloud.mongodb.com (la lista de acceso ya permitía 0.0.0.0/0). El README explica cómo hacerlo si vuelve a pasar. Registrado como SIC-59.

**Inconveniente 7: Atlas rechazó una base de prueba por nombre largo.**
Descripción: `sicen_test_02_centros_formularios_censos` supera el límite de 38 bytes que Atlas impone al nombre de una base de datos.
Solución: las bases de prueba se nombran con el número del archivo (`sicen_test_01` a `sicen_test_05`). Después de eso, las 53 pruebas pasaron contra Atlas.

### Evidencia

- **Repositorio GitHub (rama de entrega `main`):** https://github.com/dpinam/SICEN
- **Documentación actualizada:** `README.md`, `ERS_SICEN_COMPLETA.md` (v3.1), `ESPECIFICACION_DISENO_SICEN.md` (v3.1), `MATRIZ_TRAZABILIDAD_SICEN.md` (v3.1), `PLAN_DE_PRUEBAS_SICEN.md` (v1.1)
- **Historial de commits:** https://github.com/dpinam/SICEN/commits/main
- **Proyecto Jira (backlog):** https://ucenfotec-tarea1.atlassian.net/jira/software/projects/SIC/boards/100/backlog
- **Historias completadas en Jira:** Sprint 4, con SIC-11 a SIC-26, SIC-29 y SIC-44 a SIC-59 en estado Listo

---

## FIRMAS Y APROBACIONES

**Estudiante:**  
Nombre: Dylan Piña Moya  
Correo Institucional: dpinam@ucenfotec.ac.cr  
Institución: Universidad CENFO Técnica  
Primera entrega: 17 de Septiembre de 2026  
Entrega final: 3 de Diciembre de 2026

---

**Documento:** BITACORA_SICEN.md  
**Versión:** 5.0  
**Última Actualización:** 2 de Diciembre de 2026  
**Estado:** Completo y Listo para Entrega  
**Responsable:** Dylan Piña Moya
