import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import GastoInternoForm from '../components/GastoInternoForm';
import { getGastosInternos, crearGastoInterno, actualizarGastoInterno } from '../services/gastosInternosService';
import '../styles/tokens.css';
import './TablePage.css';

export default function GastosInternos({ onNavigate, rol, userName, onLogout }) {
  const [gastos, setGastos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [vista, setVista] = useState('lista');
  const [guardando, setGuardando] = useState(false);
  const [gastoAEditar, setGastoAEditar] = useState(null);

  // Estados de filtro
  const [busqueda, setBusqueda] = useState('');
  const [desde, setDesde] = useState('');
  const [hasta, setHasta] = useState('');

  useEffect(() => {
    let cancelled = false;
    getGastosInternos()
      .then((data) => { if (!cancelled) setGastos(data); })
      .catch((err) => { if (!cancelled) setError(err.message || 'Error al cargar los gastos.'); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const handleRegistrar = async (payload) => {
    try {
      setGuardando(true);
      setError(null);
      if (gastoAEditar) {
        const actualizado = await actualizarGastoInterno(gastoAEditar.id_gasto_interno, payload);
        setGastos((prev) => prev.map((g) => g.id_gasto_interno === gastoAEditar.id_gasto_interno ? actualizado : g));
      } else {
        const nuevo = await crearGastoInterno(payload);
        setGastos((prev) => [...prev, nuevo]);
      }
      setVista('lista');
      setGastoAEditar(null);
    } catch (err) {
      setError(err.message || 'No se pudo guardar el gasto.');
    } finally {
      setGuardando(false);
    }
  };

  const handleEditarClick = (gasto) => {
    setError(null);
    setGastoAEditar(gasto);
    setVista('registro');
  };

  // Filtrado de gastos
  const gastosFiltrados = gastos.filter((g) => {
    const matchBusqueda =
      !busqueda ||
      (g.concepto && g.concepto.toLowerCase().includes(busqueda.toLowerCase())) ||
      (g.categoria && g.categoria.toLowerCase().includes(busqueda.toLowerCase())) ||
      (g.nombre_metodo_pago && g.nombre_metodo_pago.toLowerCase().includes(busqueda.toLowerCase()));

    const matchRangoFecha = (() => {
      if (!g.fecha_gasto) return true;
      const dVal = g.fecha_gasto.substring(0, 10);
      if (desde && dVal < desde) return false;
      if (hasta && dVal > hasta) return false;
      return true;
    })();

    return matchBusqueda && matchRangoFecha;
  });

  const totalGastos = gastosFiltrados.reduce((sum, g) => sum + Number(g.monto), 0);

  const formatearFecha = (fecha) => {
    if (!fecha) return '—';
    const [year, month, day] = fecha.substring(0, 10).split('-').map(Number);
    return new Date(year, month - 1, day).toLocaleDateString('es-PE');
  };

  return (
    <div className="dashboard-layout">
      <Sidebar active="gastos" onNavigate={onNavigate} rol={rol} userName={userName} onLogout={onLogout} />
      <div className="dashboard-main">
        <Header userName={userName} />
        <main className="dashboard-content">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h1 className="dashboard-title" style={{ marginBottom: 0 }}>Control de gastos de infraestructura</h1>
            {vista === 'lista' && rol === 'administrador' && (
              <button className="empresa-form-btn-primary" style={{ flex: 'none', padding: '10px 18px' }}
                onClick={() => { setError(null); setGastoAEditar(null); setVista('registro'); }}>
                + Registrar gasto
              </button>
            )}
          </div>

          {vista === 'registro' ? (
            <GastoInternoForm 
              onCancel={() => { setVista('lista'); setGastoAEditar(null); }} 
              onSubmit={handleRegistrar} 
              submitting={guardando} 
              gastoExistente={gastoAEditar}
              serverError={error}
            />
          ) : (
            <>
              {/* Filtros */}
              <div style={{ display: 'flex', gap: '16px', marginBottom: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
                <input
                  type="text"
                  placeholder="Buscar por concepto, categoría o método..."
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  style={{
                    flex: '1',
                    minWidth: '200px',
                    maxWidth: '300px',
                    padding: '8px 12px',
                    borderRadius: 'var(--radius-md, 6px)',
                    border: '1px solid var(--border)',
                    background: 'var(--surface)',
                    color: 'var(--text-primary)',
                    fontSize: '14px',
                    outline: 'none',
                  }}
                />
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Desde:</span>
                  <input
                    type="date"
                    value={desde}
                    onChange={(e) => setDesde(e.target.value)}
                    style={{
                      padding: '8px 12px',
                      borderRadius: 'var(--radius-md, 6px)',
                      border: '1px solid var(--border)',
                      background: 'var(--surface)',
                      color: 'var(--text-primary)',
                      fontSize: '14px',
                      outline: 'none',
                    }}
                  />
                  <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Hasta:</span>
                  <input
                    type="date"
                    value={hasta}
                    onChange={(e) => setHasta(e.target.value)}
                    style={{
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
              </div>

              <div className="table-card">
                {loading && <p style={{ padding: '20px', color: 'var(--text-secondary)' }}>Cargando gastos…</p>}
                {error && <p style={{ padding: '20px', color: 'var(--danger)' }}>Error: {error}</p>}

                {!loading && !error && (
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Concepto</th>
                        <th>Categoría</th>
                        <th>Monto (S/)</th>
                        <th>Fecha</th>
                        <th>Comprobante</th>
                        <th>Método de pago</th>
                        {rol === 'administrador' && <th>Acciones</th>}
                      </tr>
                    </thead>
                    <tbody>
                      {gastosFiltrados.length === 0 ? (
                        <tr>
                          <td colSpan={rol === 'administrador' ? 7 : 6} style={{ padding: '20px', color: 'var(--text-secondary)', textAlign: 'center' }}>
                            No se encontraron gastos registrados.
                          </td>
                        </tr>
                      ) : (
                        gastosFiltrados.map((g) => (
                          <tr key={g.id_gasto_interno}>
                            <td>{g.concepto}</td>
                            <td>{g.categoria}</td>
                            <td>S/ {Number(g.monto).toLocaleString('es-PE', { minimumFractionDigits: 2 })}</td>
                            <td>{formatearFecha(g.fecha_gasto)}</td>
                            <td>{g.comprobante_nro || '—'}</td>
                            <td>{g.nombre_metodo_pago || '—'}</td>
                            {rol === 'administrador' && (
                              <td>
                                <button
                                  type="button"
                                  onClick={() => handleEditarClick(g)}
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
                              </td>
                            )}
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                )}
              </div>

              <div className="summary-box">
                <p>Total de gastos registrados: <strong>S/ {totalGastos.toLocaleString('es-PE', { minimumFractionDigits: 2 })}</strong></p>
              </div>
            </>
          )}

          <p className="dashboard-updated">Actualizado: {new Date().toLocaleString('es-PE')}</p>
        </main>
      </div>
    </div>
  );
}
