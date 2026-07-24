import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import UsuarioForm from '../components/UsuarioForm';
import { getAdministradores, crearAdministrador, actualizarAdministrador } from '../services/administradoresService';
import '../styles/tokens.css';
import './TablePage.css';

const ROL_LABELS = { administrador: 'Administrador', soporte: 'Soporte', finanzas: 'Finanzas' };

export default function Usuarios({ onNavigate, rol, userName, onLogout }) {
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [vista, setVista] = useState('lista');
  const [guardando, setGuardando] = useState(false);
  const [miembroAEditar, setMiembroAEditar] = useState(null);

  useEffect(() => {
    let cancelled = false;
    getAdministradores()
      .then((data) => { if (!cancelled) setAdmins(data); })
      .catch((err) => { if (!cancelled) setError(err.message || 'Error al cargar el equipo.'); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const handleAgregar = async (payload) => {
    try {
      setGuardando(true);
      if (miembroAEditar) {
        const actualizado = await actualizarAdministrador(miembroAEditar.id_admin, payload);
        setAdmins((prev) => prev.map((a) => a.id_admin === miembroAEditar.id_admin ? actualizado : a));
      } else {
        const nuevo = await crearAdministrador(payload);
        setAdmins((prev) => [...prev, nuevo]);
      }
      setVista('lista');
      setMiembroAEditar(null);
    } catch (err) {
      setError(err.message || 'No se pudo guardar el miembro del equipo.');
    } finally {
      setGuardando(false);
    }
  };

  const handleEditarClick = (admin) => {
    setMiembroAEditar(admin);
    setVista('registro');
  };

  const handleDesactivar = async (admin) => {
    if (!window.confirm(`¿Estás seguro de que deseas desactivar a ${admin.nombre}?`)) {
      return;
    }
    try {
      setLoading(true);
      const payload = {
        ...admin,
        estado_cuenta: 'Inactivo'
      };
      const actualizado = await actualizarAdministrador(admin.id_admin, payload);
      setAdmins((prev) => prev.map((a) => a.id_admin === admin.id_admin ? actualizado : a));
    } catch (err) {
      setError(err.message || 'No se pudo desactivar al miembro.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar active="usuarios" onNavigate={onNavigate} rol={rol} userName={userName} onLogout={onLogout} />
      <div className="dashboard-main">
        <Header userName={userName} />
        <main className="dashboard-content">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h1 className="dashboard-title" style={{ marginBottom: 0 }}>Equipo FleetTrackPro</h1>
            {vista === 'lista' && (
              <button className="empresa-form-btn-primary" style={{ flex: 'none', padding: '10px 18px' }}
                onClick={() => { setMiembroAEditar(null); setVista('registro'); }}>
                + Agregar miembro
              </button>
            )}
          </div>

          {vista === 'registro' ? (
            <UsuarioForm 
              onCancel={() => { setVista('lista'); setMiembroAEditar(null); }} 
              onSubmit={handleAgregar} 
              submitting={guardando} 
              miembroExistente={miembroAEditar}
            />
          ) : (
            <div className="table-card">
              {loading && <p style={{ padding: '20px', color: 'var(--text-secondary)' }}>Cargando equipo…</p>}
              {error && <p style={{ padding: '20px', color: 'var(--danger)' }}>Error: {error}</p>}

              {!loading && !error && (
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Nombre</th>
                      <th>Correo</th>
                      <th>Rol</th>
                      <th>Fecha de ingreso</th>
                      <th>Estado</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {admins.map((a) => (
                      <tr key={a.id_admin}>
                        <td>{a.nombre}</td>
                        <td>{a.email}</td>
                        <td>{ROL_LABELS[a.rol] || a.rol}</td>
                        <td>{new Date(a.fecha_creacion).toLocaleDateString('es-PE')}</td>
                        <td>
                          <span className={`status-badge status-badge--${a.estado_cuenta === 'Activo' ? 'ok' : 'danger'}`}>
                            {a.estado_cuenta}
                          </span>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '12px' }}>
                            <button
                              type="button"
                              onClick={() => handleEditarClick(a)}
                              style={{
                                background: 'none',
                                border: 'none',
                                color: 'var(--teal-600)',
                                fontWeight: '600',
                                cursor: 'pointer',
                                fontSize: '13px'
                              }}
                            >
                              Editar
                            </button>
                            {a.estado_cuenta === 'Activo' && (
                              <button
                                type="button"
                                onClick={() => handleDesactivar(a)}
                                style={{
                                  background: 'none',
                                  border: 'none',
                                  color: 'var(--danger)',
                                  fontWeight: '600',
                                  cursor: 'pointer',
                                  fontSize: '13px'
                                }}
                              >
                                Desactivar
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          <p className="dashboard-updated">Actualizado: {new Date().toLocaleString('es-PE')}</p>
        </main>
      </div>
    </div>
  );
}
