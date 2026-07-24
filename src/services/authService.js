/**
 * authService.js — Panel Admin SaaS
 * ------------------------------------------------------------------
 * Modela administradores_saas + rol_saas (equipo interno de
 * FleetTrackPro, SIN id_empresa — no son usuarios de un tenant).
 * ------------------------------------------------------------------
 */

import { API_URL, clearSession, storeSession } from './apiClient';

export async function loginAdmin(email, contrasenia) {
  try {
    const response = await fetch(`${API_URL}/admin-auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, contrasenia }),
    });

    if (response.ok) {
      const data = await response.json();
      const session = {
        id_admin: data.idAdmin,
        nombre: data.nombre,
        email: data.email,
        rol: data.rol,
        token: data.token,
      };
      storeSession(session);
      return session;
    }

    const errorText = await response.text();
    let msg = 'Correo electrónico o contraseña incorrectos.';
    try {
      const errJson = JSON.parse(errorText);
      msg = errJson.mensaje || msg;
    } catch {}
    throw new Error(msg);
  } catch (err) {
    clearSession();
    if (err instanceof TypeError) {
      throw new Error('No se pudo conectar con el servidor. Inténtalo nuevamente.');
    }
    throw err;
  }
}

export function logoutAdmin() {
  clearSession();
}
