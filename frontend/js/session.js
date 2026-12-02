/**
 * Sesión del usuario en el navegador (token JWT y datos básicos).
 * URL de la API:
 *  - Si el frontend lo publica el propio backend (http://localhost:4000), usa /api.
 *  - Si se abre con otro servidor (p. ej. Live Server :5500), usa http://localhost:4000/api.
 *  - Se puede forzar otra URL definiendo window.SICEN_API_BASE_URL antes de este archivo.
 */
const SICEN_API_BASE_URL = window.SICEN_API_BASE_URL
  || (window.location.port === (window.SICEN_API_PORT || '4000') ? '/api' : 'http://localhost:4000/api');

const Session = {
  setSession(token, user) {
    localStorage.setItem('sicen_token', token);
    localStorage.setItem('sicen_user', JSON.stringify(user));
  },

  getToken() {
    return localStorage.getItem('sicen_token');
  },

  getUser() {
    try {
      return JSON.parse(localStorage.getItem('sicen_user'));
    } catch (e) {
      return null;
    }
  },

  setUser(user) {
    localStorage.setItem('sicen_user', JSON.stringify(user));
  },

  clear() {
    localStorage.removeItem('sicen_token');
    localStorage.removeItem('sicen_user');
  },

  isAuthenticated() {
    return Boolean(this.getToken());
  },

  /** Redirige al inicio de sesión si no hay token. */
  requireAuth() {
    if (!this.isAuthenticated()) {
      window.location.replace('index.html');
      return false;
    }
    return true;
  },

  hasPermission(user, required) {
    if (!required) return true;
    const granted = (user && user.permissions) || [];
    const list = Array.isArray(required) ? required : [required];
    return list.some((p) => granted.includes(p));
  },
};
