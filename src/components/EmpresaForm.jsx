import { useState, useEffect } from 'react';
import { getPlanesSaas, getEstadosSuscripcion, getMonedas } from '../services/catalogosService';
import './EmpresaForm.css';

const initialForm = {
  ruc_tax_id: '', razon_social: '', nombre_comercial: '', giro_negocio: '',
  descripcion_corporativa: '', direccion_calle: '',
  telefono_corporativo: '', email_corporativo: '', sitio_web: '', id_saas_plan: '',
  id_suscripcion_estado: '', moneda_base: 'PEN', pais_operacion: 'Peru',
};

export default function EmpresaForm({ onCancel, onSubmit, submitting, empresaExistente }) {
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState('');
  const [planes, setPlanes] = useState([]);
  const [estados, setEstados] = useState([]);
  const [monedas, setMonedas] = useState([]);

  useEffect(() => {
    getPlanesSaas().then(setPlanes);
    getEstadosSuscripcion().then((data) => {
      setEstados(data);
      if (!empresaExistente) {
        const prueba = data.find((estado) => estado.nombre_estado.toLowerCase() === 'prueba');
        if (prueba) {
          setForm((prev) => ({
            ...prev,
            id_suscripcion_estado: prev.id_suscripcion_estado || prueba.id_suscripcion_estado,
          }));
        }
      }
    });
    getMonedas().then(setMonedas);
  }, [empresaExistente]);

  useEffect(() => {
    if (empresaExistente) {
      const parts = (empresaExistente.direccion_fiscal || '').split(',');
      const calle = parts[0] || '';
      
      setForm({
        ruc_tax_id: empresaExistente.ruc_tax_id || '',
        razon_social: empresaExistente.razon_social || '',
        nombre_comercial: empresaExistente.nombre_comercial || '',
        giro_negocio: empresaExistente.giro_negocio || '',
        descripcion_corporativa: empresaExistente.descripcion_corporativa || '',
        direccion_calle: calle,
        telefono_corporativo: empresaExistente.telefono_corporativo || '',
        email_corporativo: empresaExistente.email_corporativo || '',
        sitio_web: empresaExistente.sitio_web || '',
        id_saas_plan: empresaExistente.id_saas_plan ? Number(empresaExistente.id_saas_plan) : '',
        id_suscripcion_estado: empresaExistente.id_suscripcion_estado
          ? Number(empresaExistente.id_suscripcion_estado)
          : '',
        moneda_base: empresaExistente.moneda_base || 'PEN',
        pais_operacion: empresaExistente.pais_operacion || 'Peru',
      });
    }
  }, [empresaExistente]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.ruc_tax_id || !form.razon_social || !form.direccion_calle
        || !form.id_saas_plan || !form.id_suscripcion_estado) {
      setError('Completa los campos obligatorios antes de guardar la empresa.');
      return;
    }
    onSubmit(form);
  };

  return (
    <div className="empresa-form-wrapper">
      <div className="empresa-form-card">
        <h2>{empresaExistente ? 'Editar empresa' : 'Registro de empresa cliente'}</h2>

        {error && <div className="empresa-form-error">{error}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="empresa-form-row">
            <div className="empresa-form-group">
              <label htmlFor="ruc_tax_id">RUC</label>
              <input id="ruc_tax_id" name="ruc_tax_id" type="text" placeholder="20601234567"
                value={form.ruc_tax_id} onChange={handleChange} disabled={submitting} />
            </div>
            <div className="empresa-form-group">
              <label htmlFor="razon_social">Razón social</label>
              <input id="razon_social" name="razon_social" type="text" placeholder="Razón social de la empresa"
                value={form.razon_social} onChange={handleChange} disabled={submitting} />
            </div>
          </div>

          <div className="empresa-form-row">
            <div className="empresa-form-group">
              <label htmlFor="nombre_comercial">Nombre comercial</label>
              <input id="nombre_comercial" name="nombre_comercial" type="text" placeholder="Nombre comercial"
                value={form.nombre_comercial} onChange={handleChange} disabled={submitting} />
            </div>
            <div className="empresa-form-group">
              <label htmlFor="giro_negocio">Giro de negocio</label>
              <input id="giro_negocio" name="giro_negocio" type="text" placeholder="Transporte de carga pesada"
                value={form.giro_negocio} onChange={handleChange} disabled={submitting} />
            </div>
          </div>

          <div className="empresa-form-group">
            <label htmlFor="descripcion_corporativa">Descripción corporativa</label>
            <textarea id="descripcion_corporativa" name="descripcion_corporativa" rows="2"
              placeholder="Resumen de actividades de la empresa"
              value={form.descripcion_corporativa} onChange={handleChange} disabled={submitting} />
          </div>

          <div className="empresa-form-group">
            <label htmlFor="direccion_calle">Dirección (calle y número)</label>
            <input id="direccion_calle" name="direccion_calle" type="text" placeholder="Av. Argentina 2100"
              value={form.direccion_calle} onChange={handleChange} disabled={submitting} />
          </div>

          <div className="empresa-form-row">
            <div className="empresa-form-group">
              <label htmlFor="telefono_corporativo">Teléfono corporativo</label>
              <input id="telefono_corporativo" name="telefono_corporativo" type="text" placeholder="01-4567890"
                value={form.telefono_corporativo} onChange={handleChange} disabled={submitting} />
            </div>
            <div className="empresa-form-group">
              <label htmlFor="email_corporativo">Correo corporativo</label>
              <input id="email_corporativo" name="email_corporativo" type="email" placeholder="contacto@empresa.pe"
                value={form.email_corporativo} onChange={handleChange} disabled={submitting} />
            </div>
          </div>

          <div className="empresa-form-group">
            <label htmlFor="sitio_web">Sitio web</label>
            <input id="sitio_web" name="sitio_web" type="text" placeholder="www.empresa.pe"
              value={form.sitio_web} onChange={handleChange} disabled={submitting} />
          </div>

          <div className="empresa-form-row">
            <div className="empresa-form-group">
              <label htmlFor="id_saas_plan">Plan</label>
              <select id="id_saas_plan" name="id_saas_plan" value={form.id_saas_plan}
                onChange={handleChange} disabled={submitting}>
                <option value="">Selecciona</option>
                {planes.map((p) => (
                  <option key={p.id_saas_plan} value={p.id_saas_plan}>{p.nombre_plan}</option>
                ))}
              </select>
            </div>
            <div className="empresa-form-group">
              <label htmlFor="id_suscripcion_estado">Estado de suscripción</label>
              <select id="id_suscripcion_estado" name="id_suscripcion_estado" value={form.id_suscripcion_estado}
                onChange={handleChange} disabled={submitting}>
                <option value="">Selecciona</option>
                {estados.map((e) => (
                  <option key={e.id_suscripcion_estado} value={e.id_suscripcion_estado}>{e.nombre_estado}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="empresa-form-group">
            <label htmlFor="moneda_base">Moneda base</label>
            <select id="moneda_base" name="moneda_base" value={form.moneda_base}
              onChange={handleChange} disabled={submitting}>
              {monedas.map((m) => (
                <option key={m.codigo_iso} value={m.codigo_iso}>{m.simbolo} {m.codigo_iso}</option>
              ))}
            </select>
          </div>

          <div className="empresa-form-actions">
            <button type="button" className="empresa-form-btn-secondary" onClick={onCancel} disabled={submitting}>
              Cancelar
            </button>
            <button type="submit" className="empresa-form-btn-primary" disabled={submitting}>
              {submitting ? (empresaExistente ? 'Guardando…' : 'Registrando…') : (empresaExistente ? 'Guardar cambios' : 'Registrar empresa')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
