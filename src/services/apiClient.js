export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8080').replace(/\/$/, '');
const SESSION_KEY = 'fleettrackpro_admin_session';

export function getStoredSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    localStorage.removeItem(SESSION_KEY);
    return null;
  }
}

export function storeSession(session) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

export async function apiFetch(path, options = {}) {
  const session = getStoredSession();
  const headers = new Headers(options.headers || {});

  if (session?.token) {
    headers.set('Authorization', `Bearer ${session.token}`);
  }

  const response = await fetch(`${API_URL}${path}`, { ...options, headers });

  if (response.status === 401) {
    clearSession();
    window.dispatchEvent(new Event('admin-session-expired'));
  }

  return response;
}

export async function apiFetchJson(path, options = {}, fallbackMessage = 'Error al comunicarse con el servidor.') {
  const response = await apiFetch(path, options);

  if (!response.ok) {
    let message = fallbackMessage;
    try {
      const body = await response.json();
      message = body.mensaje || body.message || body.details || body.error || message;
    } catch {
      // El backend puede responder sin cuerpo en algunos errores.
    }
    throw new Error(message);
  }

  if (response.status === 204) return null;
  return response.json();
}
