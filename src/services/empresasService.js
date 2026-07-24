import { apiFetchJson } from './apiClient';

function mapToSnakeCase(e) {
  return {
    id_empresa: e.idEmpresa,
    ruc_tax_id: e.rucTaxId,
    razon_social: e.razonSocial,
    nombre_comercial: e.nombreComercial,
    giro_negocio: e.giroNegocio,
    descripcion_corporativa: e.descripcionCorporativa,
    direccion_fiscal: e.direccionFiscal,
    telefono_corporativo: e.telefonoCorporativo,
    email_corporativo: e.emailCorporativo,
    sitio_web: e.sitioWeb,
    id_saas_plan: Number(e.idSaasPlan),
    nombre_plan: e.nombrePlan,
    id_suscripcion_estado: Number(e.idSuscripcionEstado),
    nombre_estado: e.nombreEstado,
    moneda_base: e.monedaBase,
    pais_operacion: e.paisOperacion,
    fecha_registro_saas: e.fechaRegistroSaas ? e.fechaRegistroSaas.substring(0, 10) : '',
    logo_url: e.logoUrl,
  };
}

export async function getEmpresas() {
  const data = await apiFetchJson('/empresas', {}, 'No se pudieron obtener las empresas.');
  return (data || []).map(mapToSnakeCase);
}

export async function crearEmpresa(payload) {
  const { direccion_calle, ...resto } = payload;
  const direccionFiscal = direccion_calle.trim();

  const body = {
    rucTaxId: resto.ruc_tax_id,
    razonSocial: resto.razon_social,
    nombreComercial: resto.nombre_comercial,
    giroNegocio: resto.giro_negocio,
    descripcionCorporativa: resto.descripcion_corporativa,
    direccionFiscal: direccionFiscal,
    telefonoCorporativo: resto.telefono_corporativo,
    emailCorporativo: resto.email_corporativo,
    sitioWeb: resto.sitio_web,
    idSuscripcionEstado: Number(resto.id_suscripcion_estado),
    idSaasPlan: Number(resto.id_saas_plan),
    monedaBase: resto.moneda_base,
    logoUrl: resto.logo_url || null,
    paisOperacion: resto.pais_operacion,
  };

  const data = await apiFetchJson('/empresas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }, 'No se pudo registrar la empresa.');
  return mapToSnakeCase(data);
}

export async function actualizarEmpresa(id, payload) {
  const { direccion_calle, ...resto } = payload;
  const direccionFiscal = direccion_calle.trim();

  const body = {
    rucTaxId: resto.ruc_tax_id,
    razonSocial: resto.razon_social,
    nombreComercial: resto.nombre_comercial,
    giroNegocio: resto.giro_negocio,
    descripcionCorporativa: resto.descripcion_corporativa,
    direccionFiscal: direccionFiscal,
    telefonoCorporativo: resto.telefono_corporativo,
    emailCorporativo: resto.email_corporativo,
    sitioWeb: resto.sitio_web,
    idSuscripcionEstado: Number(resto.id_suscripcion_estado),
    idSaasPlan: Number(resto.id_saas_plan),
    monedaBase: resto.moneda_base,
    logoUrl: resto.logo_url || null,
    paisOperacion: resto.pais_operacion,
  };

  const data = await apiFetchJson(`/empresas/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }, 'No se pudo actualizar la empresa.');
  return mapToSnakeCase(data);
}
