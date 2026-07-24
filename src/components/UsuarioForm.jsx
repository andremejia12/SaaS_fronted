import { useState, useEffect } from 'react';
import { getRolesSaas } from '../services/catalogosService';
import '../components/EmpresaForm.css';

const initialForm = { nombre: '', email: '', contrasenia: '', rol: '', estado_cuenta: 'Activo' };

export default function UsuarioForm({ onCancel, onSubmit, submitting, miembroExistente }) {
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState('');
  const [roles, setRoles] = useState([]);

  useEffect(() => {
    getRolesSaas().then(setRoles);
  }, []);

  useEffect(() => {
    if (miembroExistente) {
      setForm({
        nombre: miembroExistente.nombre || '',
        email: miembroExistente.email || '',
        contrasenia: '',
        rol: miembroExistente.rol || '',
        estado_cuenta: miembroExistente.estado_cuenta || 'Activo',
      });
    }
  }, [miembroExistente]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.nombre || !form.email || (!miembroExistente && !form.contrasenia) || !form.rol) {
      setError('Completa todos los campos obligatorios antes de guardar.');
      return;
    }
    if (!miembroExistente && form.contrasenia.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }
    onSubmit(form);
  };

  return (
    <div className="empresa-form-wrapper">
      <div className="empresa-form-card">
        <h2>{miembroExistente ? 'Editar miembro del equipo' : 'Agregar miembro del equipo'}</h2>

        {error && <div className="empresa-form-error">{error}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="empresa-form-group">
            <label htmlFor="nombre">Nombre completo</label>
            <input id="nombre" name="nombre" type="text" placeholder="Mariana Quispe"
              value={form.nombre} onChange={handleChange} disabled={submitting} />
          </div>

          <div className="empresa-form-group">
            <label htmlFor="email">Correo electrónico</label>
            <input id="email" name="email" type="email" placeholder="mquispe@fleettrackpro.com"
              value={form.email} onChange={handleChange} disabled={submitting || !!miembroExistente} />
          </div>

          {!miembroExistente && (
            <div className="empresa-form-group">
              <label htmlFor="contrasenia">Contraseña temporal</label>
              <input id="contrasenia" name="contrasenia" type="password" placeholder="Mínimo 6 caracteres"
                value={form.contrasenia} onChange={handleChange} disabled={submitting} />
            </div>
          )}

          <div className="empresa-form-group">
            <label htmlFor="rol">Rol</label>
            <select id="rol" name="rol" value={form.rol} onChange={handleChange} disabled={submitting}>
              <option value="">Selecciona</option>
              {roles.map((r) => (
                <option key={r.id_rol_saas} value={r.nombre_rol}>{r.label}</option>
              ))}
            </select>
          </div>

          {miembroExistente && (
            <div className="empresa-form-group">
              <label htmlFor="estado_cuenta">Estado de cuenta</label>
              <select id="estado_cuenta" name="estado_cuenta" value={form.estado_cuenta} onChange={handleChange} disabled={submitting}>
                <option value="Activo">Activo</option>
                <option value="Inactivo">Inactivo</option>
              </select>
            </div>
          )}

          <div className="empresa-form-actions">
            <button type="button" className="empresa-form-btn-secondary" onClick={onCancel} disabled={submitting}>
              Cancelar
            </button>
            <button type="submit" className="empresa-form-btn-primary" disabled={submitting}>
              {submitting ? (miembroExistente ? 'Guardando…' : 'Agregando…') : (miembroExistente ? 'Guardar cambios' : 'Agregar al equipo')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}