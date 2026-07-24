import { getFacturaEstados, getMetodosPago } from './catalogosService';
import { getEmpresas } from './empresasService';
import { apiFetchJson } from './apiClient';

function resolveNombres(f, empresas, estados, metodos) {
  const empresa = empresas.find((e) => e.id_empresa === f.id_empresa);
  const estado = estados.find((s) => s.id_estado_pago === f.id_estado_pago);
  const metodo = metodos.find((m) => m.id_metodo_pago === f.id_metodo_pago);
  return {
    ...f,
    nombre_empresa: empresa?.nombre_comercial || empresa?.razon_social || '',
    razon_social_empresa: empresa?.razon_social || '',
    ruc_empresa: empresa?.ruc_tax_id || '',
    direccion_empresa: empresa?.direccion_fiscal || '',
    email_empresa: empresa?.email_corporativo || '',
    nombre_estado: estado?.nombre_estado || '',
    nombre_metodo_pago: f.nombre_metodo_pago || metodo?.nombre_metodo || '',
  };
}

function mapToSnakeCase(f) {
  return {
    id_factura: f.idFactura,
    id_empresa: f.idEmpresa,
    numero_factura: f.numeroFactura,
    periodo_facturado: f.periodoFacturado,
    monto: Number(f.monto),
    moneda: f.moneda,
    fecha_emision: f.fechaEmision,
    fecha_vencimiento: f.fechaVencimiento,
    id_estado_pago: f.idEstadoPago,
    id_metodo_pago: f.idMetodoPago || f.idMetodo || null,
    nombre_empresa: f.nombreEmpresa || '',
    razon_social_empresa: f.razonSocialEmpresa || '',
    ruc_empresa: f.rucEmpresa || '',
    nombre_estado: f.nombreEstado || '',
    nombre_metodo_pago: f.nombreMetodo || f.nombreMetodoPago || f.metodoPago || '',
    referencia_pago: f.referenciaPago || null,
    fecha_pago: f.fechaPago || null,
  };
}

export async function getFacturas() {
  const [data, empresas, estados, metodos] = await Promise.all([
    apiFetchJson('/facturas-saas', {}, 'No se pudieron obtener las facturas.'),
    getEmpresas(),
    getFacturaEstados(),
    getMetodosPago(),
  ]);
  const mapped = (data || []).map(mapToSnakeCase);
  return mapped.map((factura) => ({
    ...resolveNombres(factura, empresas, estados, metodos),
    nombre_empresa: factura.nombre_empresa
      || empresas.find((e) => e.id_empresa === factura.id_empresa)?.nombre_comercial
      || empresas.find((e) => e.id_empresa === factura.id_empresa)?.razon_social
      || '',
    razon_social_empresa: factura.razon_social_empresa
      || empresas.find((e) => e.id_empresa === factura.id_empresa)?.razon_social
      || '',
    ruc_empresa: factura.ruc_empresa
      || empresas.find((e) => e.id_empresa === factura.id_empresa)?.ruc_tax_id
      || '',
    nombre_estado: factura.nombre_estado
      || estados.find((e) => e.id_estado_pago === factura.id_estado_pago)?.nombre_estado
      || '',
  }));
}

export async function getFacturasPorVencer() {
  return (await apiFetchJson('/dashboard-saas/facturas-por-vencer', {}, 'No se pudieron obtener las facturas por vencer.')) || [];
}
