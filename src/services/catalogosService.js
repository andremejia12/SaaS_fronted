import { apiFetchJson } from './apiClient';

export async function getDepartamentos() {
  const data = await apiFetchJson('/catalogos/ubigeo-departamentos', {}, 'No se pudieron obtener los departamentos.');
  return (data || []).map((d) => ({ id_departamento: d.idDepartamento, nombre_departamento: d.nombreDepartamento }));
}

export async function getProvinciasPorDepartamento(idDepartamento) {
  if (!idDepartamento) return [];
  const data = await apiFetchJson('/catalogos/ubigeo-provincias', {}, 'No se pudieron obtener las provincias.');
  return (data || [])
    .map((p) => ({ id_provincia: p.idProvincia, id_departamento: p.idDepartamento, nombre_provincia: p.nombreProvincia }))
    .filter((p) => p.id_departamento === idDepartamento);
}

export async function getDistritosPorProvincia(idProvincia) {
  if (!idProvincia) return [];
  const data = await apiFetchJson('/catalogos/ubigeo-distritos', {}, 'No se pudieron obtener los distritos.');
  return (data || [])
    .map((d) => ({ id_distrito: d.idDistrito, id_provincia: d.idProvincia, nombre_distrito: d.nombreDistrito }))
    .filter((d) => d.id_provincia === idProvincia);
}

export async function getGastoInternoCategorias() {
  const data = await apiFetchJson('/catalogos/saas-gasto-categorias', {}, 'No se pudieron obtener las categorías de gastos internos.');
  return (data || []).map((c) => ({ id_categoria: c.idCategoria, nombre_categoria: c.nombreCategoria }));
}

export async function getFacturaEstados() {
  const data = await apiFetchJson('/catalogos/factura-estados', {}, 'No se pudieron obtener los estados de factura.');
  return (data || []).map((e) => ({ id_estado_pago: e.idEstadoPago, nombre_estado: e.nombreEstado }));
}

export async function getMetodosPago() {
  const data = await apiFetchJson('/catalogos/metodos-pago-saas', {}, 'No se pudieron obtener los métodos de pago.');
  return (data || []).map((m) => ({
    id_metodo_pago: m.idMetodoPago,
    nombre_metodo: m.nombreMetodo || m.nombreMetodoPago,
  }));
}

export async function getRolesSaas() {
  const data = await apiFetchJson('/catalogos/roles-saas', {}, 'No se pudieron obtener los roles.');
  return (data || []).map((r) => ({
    id_rol_saas: r.idRolSaas,
    nombre_rol: r.nombreRol,
    label: r.nombreRol.charAt(0).toUpperCase() + r.nombreRol.slice(1),
  }));
}

export async function getPlanesSaas() {
  const data = await apiFetchJson('/catalogos/planes-saas', {}, 'No se pudieron obtener los planes SaaS.');
  return (data || []).map((p) => ({
    id_saas_plan: p.idSaasPlan,
    nombre_plan: p.nombrePlan,
    limite_vehiculos: p.limiteVehiculos,
    precio_mensual: Number(p.precioMensual),
  }));
}

export async function getEstadosSuscripcion() {
  const data = await apiFetchJson('/catalogos/estados-suscripcion', {}, 'No se pudieron obtener los estados de suscripción.');
  return (data || []).map((e) => ({
    id_suscripcion_estado: Number(e.idSuscripcionEstado ?? e.id_suscripcion_estado),
    nombre_estado: e.nombreEstado ?? e.nombre_estado,
    descripcion: e.descripcion,
  })).filter((e) => Number.isFinite(e.id_suscripcion_estado) && e.nombre_estado);
}

export async function getMonedas() {
  const data = await apiFetchJson('/catalogos/monedas', {}, 'No se pudieron obtener las monedas.');
  return (data || []).map((m) => ({ codigo_iso: m.codigoIso, simbolo: m.simbolo }));
}
