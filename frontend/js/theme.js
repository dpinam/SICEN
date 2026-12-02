/**
 * Tema claro / oscuro y alto contraste.
 * - Se carga en el <head> y aplica la preferencia ANTES de pintar la página.
 * - Sin preferencia guardada se usa la del sistema (prefers-color-scheme y
 *   prefers-contrast), con las media queries de css/styles.css.
 * - Un solo botón (Theme.toggle) cambia entre claro y oscuro.
 * Preferencias en localStorage: sicen_theme = light | dark | auto,
 * sicen_contrast = normal | high.
 */
var Theme = {
  read: function (key, fallback) {
    try {
      return localStorage.getItem(key) || fallback;
    } catch (e) {
      return fallback;
    }
  },

  save: function (key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (e) {
      /* almacenamiento no disponible: la preferencia dura hasta recargar */
    }
  },

  apply: function () {
    var root = document.documentElement;
    var theme = Theme.read('sicen_theme', 'auto');
    var contrast = Theme.read('sicen_contrast', 'normal');
    var mq = window.matchMedia ? window.matchMedia.bind(window) : function () { return { matches: false }; };
    var prefersDark = mq('(prefers-color-scheme: dark)').matches;
    var prefersMore = mq('(prefers-contrast: more)').matches;
    root.setAttribute('data-theme', theme);
    root.setAttribute('data-bs-theme', theme === 'auto' ? (prefersDark ? 'dark' : 'light') : theme);
    root.setAttribute('data-contrast', contrast === 'high' || (contrast === 'normal' && prefersMore && theme === 'auto') ? 'high' : 'normal');
    Theme.sync();
  },

  /** Cambia entre claro y oscuro a partir del tema que se ve en pantalla. */
  toggle: function () {
    var current = document.documentElement.getAttribute('data-bs-theme');
    Theme.save('sicen_theme', current === 'dark' ? 'light' : 'dark');
    Theme.apply();
  },

  toggleContrast: function () {
    var high = document.documentElement.getAttribute('data-contrast') === 'high';
    Theme.save('sicen_contrast', high ? 'off' : 'high');
    Theme.apply();
  },

  /** Actualiza el ícono y el texto accesible de los controles de tema. */
  sync: function () {
    var root = document.documentElement;
    var dark = root.getAttribute('data-bs-theme') === 'dark';
    var high = root.getAttribute('data-contrast') === 'high';
    document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
      var label = dark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro';
      btn.setAttribute('aria-label', label);
      btn.setAttribute('title', label);
      btn.setAttribute('aria-pressed', String(dark));
      var icon = btn.querySelector('i');
      if (icon) icon.className = 'bi ' + (dark ? 'bi-sun-fill' : 'bi-moon-stars-fill');
    });
    document.querySelectorAll('[data-contrast-toggle]').forEach(function (input) {
      input.checked = high;
    });
    // Los menús desplegables de la barra (que es siempre oscura) siguen el tema de la página.
    document.querySelectorAll('.app-navbar .dropdown-menu').forEach(function (menu) {
      menu.setAttribute('data-bs-theme', dark ? 'dark' : 'light');
    });
  },

  bind: function () {
    document.querySelectorAll('[data-theme-toggle]:not([data-bound])').forEach(function (btn) {
      btn.setAttribute('data-bound', '1');
      btn.addEventListener('click', Theme.toggle);
    });
    document.querySelectorAll('[data-contrast-toggle]:not([data-bound])').forEach(function (input) {
      input.setAttribute('data-bound', '1');
      input.addEventListener('change', Theme.toggleContrast);
    });
    Theme.sync();
  },
};

Theme.apply();
if (window.matchMedia) {
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', Theme.apply);
}
document.addEventListener('DOMContentLoaded', Theme.bind);
