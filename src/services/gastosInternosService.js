import { getGastoInternoCategorias, getMetodosPago } from './catalogosService';
import { apiFetchJson } from './apiClient';

function resolveNombres(g, categorias, metodos) {
  return {
    ...g,
    categoria: categorias.find((c) => c.id_categoria === g.id_categoria)?.nombre_categoria || '',
    nombre_metodo_pago: metodos.find((m) => m.id_metodo_pago === g.id_metodo_pago)?.nombre_metodo || '',
  };
}

function mapToSnakeCase(g) {
  return {
    id_gasto_interno: g.idGastoInterno,
    concepto: g.concepto,
    id_categoria: g.idCategoria,
    monto: Number(g.monto),
    moneda: g.moneda,
    fecha_gasto: g.fechaGasto,
    comprobante_nro: g.comprobanteNro,
    id_metodo_pago: g.idMetodoPago,
    descripcion: g.descripcion,
  };
}

function toBody(payload) {
  const idCategoria = Number(payload.id_categoria);
  const idMetodoPago = Number(payload.id_metodo_pago);
  if (!Number.isInteger(idCategoria) || idCategoria <= 0) {
    throw new Error('La categoría seleccionada no tiene un identificador válido.');
  }
  if (!Number.isInteger(idMetodoPago) || idMetodoPago <= 0) {
    throw new Error('El método de pago seleccionado no tiene un identificador válido.');
  }
  return {
    concepto: payload.concepto,
    idCategoria,
    monto: payload.monto,
    moneda: payload.moneda,
    fechaGasto: payload.fecha_gasto,
    comprobanteNro: payload.comprobante_nro || null,
    idMetodoPago,
    descripcion: payload.descripcion || null,
  };
}

export async function getGastosInternos() {
  const [data, categorias, metodos] = await Promise.all([
    apiFetchJson('/gastos-internos-saas', {}, 'No se pudieron obtener los gastos internos.'),
    getGastoInternoCategorias(),
    getMetodosPago(),
  ]);
  return (data || []).map(mapToSnakeCase).map((gasto) => resolveNombres(gasto, categorias, metodos));
}

export async function crearGastoInterno(payload) {
  const data = await apiFetchJson('/gastos-internos-saas', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(toBody(payload)),
  }, 'No se pudo registrar el gasto interno.');
  const [categorias, metodos] = await Promise.all([getGastoInternoCategorias(), getMetodosPago()]);
  return resolveNombres(mapToSnakeCase(data), categorias, metodos);
}

export async function actualizarGastoInterno(idGasto, payload) {
  const data = await apiFetchJson(`/gastos-internos-saas/${idGasto}`, {
    method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(toBody(payload)),
  }, 'No se pudo actualizar el gasto interno.');
  const [categorias, metodos] = await Promise.all([getGastoInternoCategorias(), getMetodosPago()]);
  return resolveNombres(mapToSnakeCase(data), categorias, metodos);
}
