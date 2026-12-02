/**
 * Definición única de los cuatro roles base del sistema SICEN
 * (ver ERS_SICEN_COMPLETA.md, sección 2) y de sus permisos.
 * La usan seedRoles.js, seedUsers.js y seedSample.js.
 *
 * Formato de permiso: recurso:acción
 */
const ROLES = [
  {
    name: 'Jefatura DAE',
    description: 'Administrador general: gestiona usuarios, centros, formularios, censos, reportes y noticias.',
    permissions: [
      'users:manage',
      'centers:manage',
      'assignments:manage',
      'forms:manage',
      'census:manage',
      'submissions:view',
      'reports:view',
      'audit:view',
      'notifications:send',
      'notifications:view',
      'news:manage',
    ],
  },
  {
    name: 'Técnico DAE',
    description: 'Valida los formularios remitidos por los centros educativos asignados.',
    permissions: ['submissions:validate', 'reports:view', 'notifications:send', 'notifications:view'],
  },
  {
    name: 'Director de Centro Educativo',
    description: 'Completa y envía los formularios censales de su institución.',
    permissions: ['forms:fill', 'forms:submit', 'notifications:view'],
  },
  {
    name: 'Supervisor de Centro Educativo',
    description: 'Consulta el avance de los censos y verifica el cumplimiento de los centros a su cargo.',
    permissions: ['census:view', 'reports:view', 'notifications:view'],
  },
];

module.exports = { ROLES };
