import { getRolesSaas } from './catalogosService';
import { apiFetchJson } from './apiClient';

function mapToSnakeCase(a) {
  return {
    id_admin: a.idAdmin,
    nombre: a.nombre,
    email: a.email,
    rol: a.rol,
    estado_cuenta: a.estadoCuenta,
    fecha_creacion: a.fechaCreacion ? a.fechaCreacion.substring(0, 10) : '',
    ultimo_acceso: a.ultimoAcceso,
  };
}

export async function getAdministradores() {
  const data = await apiFetchJson('/administradores-saas', {}, 'No se pudieron obtener los administradores.');
  return (data || []).map(mapToSnakeCase);
}

export async function crearAdministrador(payload) {
  const roles = await getRolesSaas();
  const rolObj = roles.find((r) => r.nombre_rol === payload.rol);
  if (!rolObj) throw new Error('El rol seleccionado no existe en el backend.');

  const data = await apiFetchJson('/administradores-saas', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      nombre: payload.nombre,
      email: payload.email,
      contrasenia: payload.contrasenia,
      idRolSaas: rolObj.id_rol_saas,
    }),
  }, 'No se pudo crear el administrador.');
  return mapToSnakeCase(data);
}

export async function cambiarContrasenia(idAdmin, contraseniaActual, contraseniaNueva) {
  await apiFetchJson(`/administradores-saas/${idAdmin}/password`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contraseniaActual, contraseniaNueva }),
  }, 'No se pudo cambiar la contraseña.');
  return { ok: true };
}

export async function actualizarAdministrador(idAdmin, payload) {
  const roles = await getRolesSaas();
  const rolObj = roles.find((r) => r.nombre_rol === payload.rol);
  if (!rolObj) throw new Error('El rol seleccionado no existe en el backend.');

  const data = await apiFetchJson(`/administradores-saas/${idAdmin}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      nombre: payload.nombre,
      idRolSaas: rolObj.id_rol_saas,
      estadoCuenta: payload.estado_cuenta,
    }),
  }, 'No se pudo actualizar el miembro del equipo.');
  return mapToSnakeCase(data);
}
