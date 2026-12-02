/**
 * Aplica el tema guardado (claro, oscuro o automático) y el alto contraste
 * ANTES de pintar la página, para evitar parpadeos. Se carga en el <head>.
 * Preferencias en localStorage: sicen_theme = light | dark | auto,
 * sicen_contrast = normal | high.
 */
(function () {
  var root = document.documentElement;
  var theme = 'auto';
  var contrast = 'normal';
  try {
    theme = localStorage.getItem('sicen_theme') || 'auto';
    contrast = localStorage.getItem('sicen_contrast') || 'normal';
  } catch (e) {
    /* almacenamiento no disponible: se usan los valores por defecto */
  }
  var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  var prefersMore = window.matchMedia && window.matchMedia('(prefers-contrast: more)').matches;
  root.setAttribute('data-theme', theme);
  root.setAttribute('data-bs-theme', theme === 'auto' ? (prefersDark ? 'dark' : 'light') : theme);
  root.setAttribute('data-contrast', contrast === 'high' || (contrast === 'normal' && prefersMore && theme === 'auto') ? 'high' : 'normal');
})();
