import { useState, useEffect } from 'react';
import { getGastoInternoCategorias, getMetodosPago } from '../services/catalogosService';
import './EmpresaForm.css';

const initialForm = { concepto: '', id_categoria: '', id_metodo_pago: '', monto: '', fecha_gasto: '', comprobante_nro: '' };

export default function GastoInternoForm({ onCancel, onSubmit, submitting, gastoExistente, serverError }) {
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState('');
  const [categorias, setCategorias] = useState([]);
  const [metodosPago, setMetodosPago] = useState([]);

  useEffect(() => {
    Promise.all([getGastoInternoCategorias(), getMetodosPago()])
      .then(([listaCategorias, listaMetodos]) => {
        setCategorias(listaCategorias);
        setMetodosPago(listaMetodos);
      })
      .catch((err) => setError(err.message || 'No se pudieron cargar los catálogos.'));
  }, []);

  useEffect(() => {
    if (gastoExistente) {
      setForm({
        concepto: gastoExistente.concepto || '',
        id_categoria: gastoExistente.id_categoria || '',
        id_metodo_pago: gastoExistente.id_metodo_pago || '',
        monto: gastoExistente.monto || '',
        fecha_gasto: gastoExistente.fecha_gasto ? gastoExistente.fecha_gasto.substring(0, 10) : '',
        comprobante_nro: gastoExistente.comprobante_nro || '',
      });
    }
  }, [gastoExistente]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.concepto || !form.id_categoria || !form.id_metodo_pago || !form.monto || !form.fecha_gasto) {
      setError('Completa los campos obligatorios.');
      return;
    }
    const idCategoria = Number(form.id_categoria);
    const idMetodoPago = Number(form.id_metodo_pago);
    if (!Number.isInteger(idCategoria) || idCategoria <= 0 || !Number.isInteger(idMetodoPago) || idMetodoPago <= 0) {
      setError('Selecciona una categoría y un método de pago válidos.');
      return;
    }
    onSubmit({ ...form, id_categoria: idCategoria, id_metodo_pago: idMetodoPago, monto: Number(form.monto), moneda: 'PEN' });
  };

  return (
    <div className="empresa-form-wrapper">
      <div className="empresa-form-card">
        <h2>{gastoExistente ? 'Editar gasto de infraestructura' : 'Registro de gasto interno'}</h2>
        {(error || serverError) && <div className="empresa-form-error" role="alert">{error || serverError}</div>}
        <form onSubmit={handleSubmit} noValidate>
          <div className="empresa-form-group">
            <label htmlFor="concepto">Concepto</label>
            <input id="concepto" name="concepto" type="text" placeholder="Concepto del gasto"
              value={form.concepto} onChange={handleChange} disabled={submitting} />
          </div>
          <div className="empresa-form-row">
            <div className="empresa-form-group">
              <label htmlFor="id_categoria">Categoría</label>
              <select id="id_categoria" name="id_categoria" value={form.id_categoria} onChange={handleChange} disabled={submitting}>
                <option value="">{categorias.length ? 'Selecciona' : 'No hay categorías configuradas'}</option>
                {categorias.map((c) => (
                  <option key={c.id_categoria} value={c.id_categoria}>{c.nombre_categoria}</option>
                ))}
              </select>
            </div>
            <div className="empresa-form-group">
              <label htmlFor="monto">Monto (S/)</label>
              <input id="monto" name="monto" type="number" placeholder="850.00"
                value={form.monto} onChange={handleChange} disabled={submitting} />
            </div>
          </div>
          <div className="empresa-form-row">
            <div className="empresa-form-group">
              <label htmlFor="id_metodo_pago">Método de pago</label>
              <select id="id_metodo_pago" name="id_metodo_pago" value={form.id_metodo_pago} onChange={handleChange} disabled={submitting}>
                <option value="">Selecciona</option>
                {metodosPago.map((metodo) => (
                  <option key={metodo.id_metodo_pago} value={metodo.id_metodo_pago}>{metodo.nombre_metodo}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="empresa-form-row">
            <div className="empresa-form-group">
              <label htmlFor="fecha_gasto">Fecha del gasto</label>
              <input id="fecha_gasto" name="fecha_gasto" type="date"
                value={form.fecha_gasto} onChange={handleChange} disabled={submitting} />
            </div>
            <div className="empresa-form-group">
              <label htmlFor="comprobante_nro">N.º de comprobante</label>
              <input id="comprobante_nro" name="comprobante_nro" type="text" placeholder="F001-00891"
                value={form.comprobante_nro} onChange={handleChange} disabled={submitting} />
            </div>
          </div>
          <div className="empresa-form-actions">
            <button type="button" className="empresa-form-btn-secondary" onClick={onCancel} disabled={submitting}>Cancelar</button>
            <button type="submit" className="empresa-form-btn-primary" disabled={submitting}>
              {submitting ? (gastoExistente ? 'Guardando…' : 'Registrando…') : (gastoExistente ? 'Guardar cambios' : 'Registrar gasto')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
