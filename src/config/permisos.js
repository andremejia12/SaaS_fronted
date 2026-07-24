/**
 * permisos.js — Panel Admin SaaS
 * ------------------------------------------------------------------
 * Cada clave debe coincidir con las keys usadas en PAGES (App.jsx) y
 * NAV_ITEMS (Sidebar.jsx). 'ajustes' queda fuera de todos los roles
 * por ahora porque esa página todavía no existe.
 * ------------------------------------------------------------------
 */
export const PERMISOS = {
  administrador: ['resumen', 'clientes', 'facturacion', 'gastos', 'usuarios', 'ajustes'],
  soporte: ['clientes', 'ajustes'],
  finanzas: ['resumen', 'facturacion', 'gastos', 'ajustes'],
};

export function puedeAcceder(rol, seccion) {
  return (PERMISOS[rol] || []).includes(seccion);
}

export function primeraSeccionPermitida(rol) {
  return (PERMISOS[rol] || [])[0] || 'clientes';
}