import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import EmpresaForm from '../components/EmpresaForm';
import { getEmpresas, crearEmpresa, actualizarEmpresa } from '../services/empresasService';
import { getEstadosSuscripcion } from '../services/catalogosService';
import '../styles/tokens.css';
import './TablePage.css';

function estadoToBadge(estado) {
  if (estado === 'Activo') return 'ok';
  if (estado === 'Prueba') return 'warn';
  return 'danger';
}

export default function Clientes({ onNavigate, rol, userName, onLogout }) {
  const [empresas, setEmpresas] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [vista, setVista] = useState('lista');
  const [guardando, setGuardando] = useState(false);
  const [empresaAEditar, setEmpresaAEditar] = useState(null);
  const [estadosSuscripcion, setEstadosSuscripcion] = useState([]);

  useEffect(() => {
    let cancelled = false;
    Promise.all([getEmpresas(), getEstadosSuscripcion()])
      .then(([data, estados]) => {
        if (!cancelled) {
          setEmpresas(data);
          setEstadosSuscripcion(estados);
        }
      })
      .catch((err) => { if (!cancelled) setError(err.message || 'Error al cargar empresas.'); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const handleRegistrar = async (payload) => {
    try {
      setGuardando(true);
      if (empresaAEditar) {
        const actualizada = await actualizarEmpresa(empresaAEditar.id_empresa, payload);
        setEmpresas((prev) => prev.map((e) => e.id_empresa === empresaAEditar.id_empresa ? actualizada : e));
      } else {
        const nueva = await crearEmpresa(payload);
        setEmpresas((prev) => [...prev, nueva]);
      }
      setVista('lista');
      setEmpresaAEditar(null);
    } catch (err) {
      setError(err.message || 'No se pudo guardar la empresa.');
    } finally {
      setGuardando(false);
    }
  };

  const handleEditarClick = (empresa) => {
    setEmpresaAEditar(empresa);
    setVista('registro');
  };

  const handleDarDeBaja = async (empresa) => {
    if (!window.confirm(`¿Estás seguro de que deseas dar de baja a ${empresa.nombre_comercial || empresa.razon_social}?`)) {
      return;
    }
    try {
      setLoading(true);
      const suspendido = estadosSuscripcion.find(
        (estado) => estado.nombre_estado.toLowerCase() === 'suspendido'
      );
      if (!suspendido) {
        throw new Error('El estado Suspendido no está configurado.');
      }
      const payload = {
        ...empresa,
        id_suscripcion_estado: suspendido.id_suscripcion_estado
      };
      const actualizada = await actualizarEmpresa(empresa.id_empresa, payload);
      setEmpresas((prev) => prev.map((e) => e.id_empresa === empresa.id_empresa ? actualizada : e));
    } catch (err) {
      setError(err.message || 'No se pudo dar de baja a la empresa.');
    } finally {
      setLoading(false);
    }
  };

  const empresasFiltradas = empresas.filter((e) => {
    const term = busqueda.toLowerCase();
    const comercial = (e.nombre_comercial || '').toLowerCase();
    const social = (e.razon_social || '').toLowerCase();
    return comercial.includes(term) || social.includes(term);
  });

  return (
    <div className="dashboard-layout">
      <Sidebar active="clientes" onNavigate={onNavigate} rol={rol} userName={userName} onLogout={onLogout} />
      <div className="dashboard-main">
        <Header userName={userName} />
        <main className="dashboard-content">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h1 className="dashboard-title" style={{ marginBottom: 0 }}>Clientes</h1>
            {vista === 'lista' && (
              <button className="empresa-form-btn-primary" style={{ flex: 'none', padding: '10px 18px' }}
                onClick={() => { setEmpresaAEditar(null); setVista('registro'); }}>
                + Registrar empresa
              </button>
            )}
          </div>

          {vista === 'registro' ? (
            <EmpresaForm 
              onCancel={() => { setVista('lista'); setEmpresaAEditar(null); }} 
              onSubmit={handleRegistrar} 
              submitting={guardando} 
              empresaExistente={empresaAEditar}
            />
          ) : (
            <>
              <div style={{ display: 'flex', gap: '16px', marginBottom: '16px', flexWrap: 'wrap' }}>
                <input
                  type="text"
                  placeholder="Buscar por nombre comercial o razón social..."
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  style={{
                    flex: '1',
                    minWidth: '200px',
                    maxWidth: '320px',
                    padding: '8px 12px',
                    borderRadius: 'var(--radius-md, 6px)',
                    border: '1px solid var(--border)',
                    background: 'var(--surface)',
                    color: 'var(--text-primary)',
                    fontSize: '14px',
                    outline: 'none',
                  }}
                />
              </div>

              <div className="table-card">
                {loading && <p style={{ padding: '20px', color: 'var(--text-secondary)' }}>Cargando empresas…</p>}
                {error && <p style={{ padding: '20px', color: 'var(--danger)' }}>Error: {error}</p>}

                {!loading && !error && (
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Empresa</th>
                        <th>RUC</th>
                        <th>Giro de negocio</th>
                        <th>Plan</th>
                        <th>Fecha de alta</th>
                        <th>Estado</th>
                        <th>Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {empresasFiltradas.length === 0 ? (
                        <tr>
                          <td colSpan="7" style={{ padding: '20px', color: 'var(--text-secondary)', textAlign: 'center' }}>
                            No se encontraron empresas.
                          </td>
                        </tr>
                      ) : (
                        empresasFiltradas.map((e) => (
                          <tr key={e.id_empresa}>
                            <td>{e.nombre_comercial || e.razon_social}</td>
                            <td>{e.ruc_tax_id}</td>
                            <td>{e.giro_negocio}</td>
                            <td>{e.nombre_plan}</td>
                            <td>{new Date(e.fecha_registro_saas).toLocaleDateString('es-PE')}</td>
                            <td>
                              <span className={`status-badge status-badge--${estadoToBadge(e.nombre_estado)}`}>
                                {e.nombre_estado}
                              </span>
                            </td>
                            <td>
                              <div style={{ display: 'flex', gap: '12px' }}>
                                <button
                                  type="button"
                                  onClick={() => handleEditarClick(e)}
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
                                {e.nombre_estado !== 'Suspendido' && (
                                  <button
                                    type="button"
                                    onClick={() => handleDarDeBaja(e)}
                                    style={{
                                      background: 'none',
                                      border: 'none',
                                      color: 'var(--danger)',
                                      fontWeight: '600',
                                      cursor: 'pointer',
                                      fontSize: '13px'
                                    }}
                                  >
                                    Dar de baja
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                )}
              </div>
            </>
          )}

          <p className="dashboard-updated">Actualizado: {new Date().toLocaleString('es-PE')}</p>
        </main>
      </div>
    </div>
  );
}
