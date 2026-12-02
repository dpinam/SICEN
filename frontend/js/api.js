/**
 * Cliente HTTP de la API REST de SICEN (fetch + JSON + token JWT).
 * - Lanza ApiError con el mensaje del backend cuando la respuesta no es 2xx.
 * - Ante 401 (sesión expirada o cuenta desactivada) limpia la sesión y vuelve al login.
 */
class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

const Api = {
  async request(path, { method = 'GET', body, headers } = {}) {
    let response;
    try {
      response = await fetch(`${SICEN_API_BASE_URL}${path}`, {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...(Session.getToken() ? { Authorization: `Bearer ${Session.getToken()}` } : {}),
          ...headers,
        },
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });
    } catch (err) {
      throw new ApiError('No fue posible conectar con el servidor. Verifique que el backend esté en ejecución.', 0);
    }

    let data = null;
    const type = response.headers.get('content-type') || '';
    if (type.includes('application/json')) {
      data = await response.json().catch(() => null);
    }

    if (response.status === 401 && !path.startsWith('/auth/')) {
      Session.clear();
      window.location.replace('index.html?expirada=1');
      throw new ApiError('Su sesión expiró. Inicie sesión nuevamente.', 401);
    }

    if (!response.ok) {
      throw new ApiError((data && data.message) || `Error ${response.status}`, response.status);
    }
    return data;
  },

  get(path) {
    return this.request(path);
  },
  post(path, body) {
    return this.request(path, { method: 'POST', body: body || {} });
  },
  put(path, body) {
    return this.request(path, { method: 'PUT', body: body || {} });
  },
  patch(path, body) {
    return this.request(path, { method: 'PATCH', body: body || {} });
  },
  delete(path) {
    return this.request(path, { method: 'DELETE' });
  },

  /** Descarga un archivo (por ejemplo el reporte CSV) usando el token. */
  async download(path, fallbackName) {
    const response = await fetch(`${SICEN_API_BASE_URL}${path}`, {
      headers: { Authorization: `Bearer ${Session.getToken()}` },
    });
    if (!response.ok) {
      const data = await response.json().catch(() => null);
      throw new ApiError((data && data.message) || `Error ${response.status}`, response.status);
    }
    const blob = await response.blob();
    const disposition = response.headers.get('content-disposition') || '';
    const match = disposition.match(/filename="([^"]+)"/);
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = match ? match[1] : fallbackName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(link.href);
  },
};
