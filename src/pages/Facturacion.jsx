import { useEffect, useMemo, useState } from 'react';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import FacturaDetalle from '../components/FacturaDetalle';
import { getFacturas } from '../services/facturasService';
import { getEmpresas } from '../services/empresasService';
import { getPlanesSaas } from '../services/catalogosService';
import { descargarFacturaPdf } from '../services/facturaPdf';
import '../styles/tokens.css';
import './TablePage.css';
import './Facturacion.css';

const PAGE_SIZE = 10;

function estadoPago(estado) {
  if (estado === 'Activo') return { label: 'Pagado', tone: 'ok' };
  if (estado === 'Prueba') return { label: 'En prueba', tone: 'warn' };
  return { label: estado || 'Sin estado', tone: 'danger' };
}

function estadoFactura(nombreEstado) {
  if (nombreEstado === 'Pagado') return 'ok';
  if (nombreEstado === 'Pendiente') return 'warn';
  return 'danger';
}

function formatearFecha(fecha) {
  if (!fecha) return '—';
  const [year, month, day] = fecha.substring(0, 10).split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString('es-PE');
}

function csvValue(value) {
  return `"${String(value ?? '').replaceAll('"', '""')}"`;
}

function exportarCsv(facturas) {
  const headers = ['Factura', 'Empresa', 'RUC', 'Periodo', 'Monto', 'Moneda', 'Emisión', 'Vencimiento', 'Estado', 'Fecha de pago', 'Método de pago', 'Referencia'];
  const rows = facturas.map((f) => [
    f.numero_factura, f.nombre_empresa, f.ruc_empresa, f.periodo_facturado, f.monto, f.moneda,
    f.fecha_emision, f.fecha_vencimiento, f.nombre_estado, f.fecha_pago, f.nombre_metodo_pago, f.referencia_pago,
  ]);
  const csv = `\uFEFF${[headers, ...rows].map((row) => row.map(csvValue).join(';')).join('\r\n')}`;
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `facturas-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

export default function Facturacion({ onNavigate, rol, userName, onLogout }) {
  const [empresas, setEmpresas] = useState([]);
  const [planes, setPlanes] = useState([]);
  const [facturas, setFacturas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('facturacion_activa');
  const [busquedaActiva, setBusquedaActiva] = useState('');
  const [busquedaFactura, setBusquedaFactura] = useState('');
  const [empresaFiltro, setEmpresaFiltro] = useState('');
  const [estadoFiltro, setEstadoFiltro] = useState('');
  const [metodoFiltro, setMetodoFiltro] = useState('');
  const [periodoFiltro, setPeriodoFiltro] = useState('');
  const [desdeFactura, setDesdeFactura] = useState('');
  const [hastaFactura, setHastaFactura] = useState('');
  const [pagina, setPagina] = useState(1);
  const [facturaSeleccionada, setFacturaSeleccionada] = useState(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([getEmpresas(), getPlanesSaas(), getFacturas()])
      .then(([e, p, f]) => { if (!cancelled) { setEmpresas(e); setPlanes(p); setFacturas(f); } })
      .catch((err) => { if (!cancelled) setError(err.message || 'Error al cargar la facturación.'); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => { setPagina(1); }, [busquedaFactura, empresaFiltro, estadoFiltro, metodoFiltro, periodoFiltro, desdeFactura, hastaFactura]);

  const empresasFiltradas = empresas.filter((e) => {
    const term = busquedaActiva.toLowerCase();
    return !term || (e.nombre_comercial || '').toLowerCase().includes(term) || (e.razon_social || '').toLowerCase().includes(term);
  });

  const facturasFiltradas = useMemo(() => facturas.filter((f) => {
    const term = busquedaFactura.toLowerCase();
    const matchBusqueda = !term || (f.nombre_empresa || '').toLowerCase().includes(term) || (f.numero_factura || '').toLowerCase().includes(term);
    const fecha = f.fecha_emision?.substring(0, 10) || '';
    return matchBusqueda
      && (!empresaFiltro || f.id_empresa === empresaFiltro)
      && (!estadoFiltro || f.nombre_estado === estadoFiltro)
      && (!metodoFiltro || f.nombre_metodo_pago === metodoFiltro)
      && (!periodoFiltro || f.periodo_facturado === periodoFiltro)
      && (!desdeFactura || !fecha || fecha >= desdeFactura)
      && (!hastaFactura || !fecha || fecha <= hastaFactura);
  }), [facturas, busquedaFactura, empresaFiltro, estadoFiltro, metodoFiltro, periodoFiltro, desdeFactura, hastaFactura]);

  const estados = [...new Set(facturas.map((f) => f.nombre_estado).filter(Boolean))].sort();
  const metodos = [...new Set(facturas.map((f) => f.nombre_metodo_pago).filter(Boolean))].sort();
  const totalPaginas = Math.max(1, Math.ceil(facturasFiltradas.length / PAGE_SIZE));
  const facturasPagina = facturasFiltradas.slice((pagina - 1) * PAGE_SIZE, pagina * PAGE_SIZE);

  const getPlanInfo = (idSaasPlan) => planes.find((p) => p.id_saas_plan === idSaasPlan);
  const limpiarFiltros = () => {
    setBusquedaFactura(''); setEmpresaFiltro(''); setEstadoFiltro(''); setMetodoFiltro('');
    setPeriodoFiltro(''); setDesdeFactura(''); setHastaFactura('');
  };

  const handleDescargarPdf = async (factura) => {
    try { setError(''); await descargarFacturaPdf(factura); }
    catch (err) { setError(err.message || 'No se pudo generar el PDF.'); }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar active="facturacion" onNavigate={onNavigate} rol={rol} userName={userName} onLogout={onLogout} />
      <div className="dashboard-main">
        <Header userName={userName} />
        <main className="dashboard-content">
          <h1 className="dashboard-title">Facturación</h1>
          {error && <p className="billing-error" role="alert">{error}</p>}

          <div className="billing-tabs">
            <button type="button" className={activeTab === 'facturacion_activa' ? 'is-active' : ''} onClick={() => setActiveTab('facturacion_activa')}>Facturación activa</button>
            <button type="button" className={activeTab === 'facturas_emitidas' ? 'is-active' : ''} onClick={() => setActiveTab('facturas_emitidas')}>Facturas emitidas</button>
          </div>

          {activeTab === 'facturacion_activa' ? (
            <>
              <div className="billing-toolbar"><input type="search" placeholder="Buscar por empresa…" value={busquedaActiva} onChange={(e) => setBusquedaActiva(e.target.value)} /></div>
              <div className="table-card billing-table-wrap">
                {loading ? <p className="billing-empty">Cargando facturación…</p> : (
                  <table className="data-table"><thead><tr><th>Empresa</th><th>Plan</th><th>Límite de vehículos</th><th>Precio mensual</th><th>Estado</th></tr></thead>
                    <tbody>{empresasFiltradas.length === 0 ? <tr><td colSpan="5" className="billing-empty">No se encontraron registros.</td></tr> : empresasFiltradas.map((e) => {
                      const plan = getPlanInfo(e.id_saas_plan); const pago = estadoPago(e.nombre_estado);
                      return <tr key={e.id_empresa}><td>{e.nombre_comercial || e.razon_social}</td><td>{e.nombre_plan}</td><td>{plan ? (plan.limite_vehiculos === 999 ? 'Sin límite' : plan.limite_vehiculos) : '—'}</td><td>{plan ? `S/ ${plan.precio_mensual.toLocaleString('es-PE', { minimumFractionDigits: 2 })}` : '—'}</td><td><span className={`status-badge status-badge--${pago.tone}`}>{pago.label}</span></td></tr>;
                    })}</tbody></table>
                )}
              </div>
            </>
          ) : (
            <>
              <div className="billing-toolbar billing-toolbar--filters">
                <input type="search" placeholder="Empresa o factura…" value={busquedaFactura} onChange={(e) => setBusquedaFactura(e.target.value)} />
                <select value={empresaFiltro} onChange={(e) => setEmpresaFiltro(e.target.value)}><option value="">Todas las empresas</option>{empresas.map((e) => <option key={e.id_empresa} value={e.id_empresa}>{e.nombre_comercial || e.razon_social}</option>)}</select>
                <select value={estadoFiltro} onChange={(e) => setEstadoFiltro(e.target.value)}><option value="">Todos los estados</option>{estados.map((e) => <option key={e}>{e}</option>)}</select>
                <select value={metodoFiltro} onChange={(e) => setMetodoFiltro(e.target.value)}><option value="">Todos los métodos</option>{metodos.map((m) => <option key={m}>{m}</option>)}</select>
                <input type="month" aria-label="Periodo facturado" value={periodoFiltro} onChange={(e) => setPeriodoFiltro(e.target.value)} />
                <input type="date" aria-label="Fecha desde" value={desdeFactura} onChange={(e) => setDesdeFactura(e.target.value)} />
                <input type="date" aria-label="Fecha hasta" value={hastaFactura} onChange={(e) => setHastaFactura(e.target.value)} />
                <button type="button" className="billing-button billing-button--secondary" onClick={limpiarFiltros}>Limpiar</button>
                <button type="button" className="billing-button" onClick={() => exportarCsv(facturasFiltradas)} disabled={!facturasFiltradas.length}>Exportar CSV</button>
              </div>

              <div className="table-card billing-table-wrap">
                {loading ? <p className="billing-empty">Cargando facturas…</p> : facturasPagina.length === 0 ? <p className="billing-empty">No se encontraron facturas emitidas.</p> : (
                  <table className="data-table"><thead><tr><th>N.º factura</th><th>Empresa</th><th>Periodo</th><th>Monto</th><th>Emisión</th><th>Estado</th><th>Método</th><th>Documento</th></tr></thead>
                    <tbody>{facturasPagina.map((f) => <tr key={f.id_factura}><td><button type="button" className="billing-link" onClick={() => setFacturaSeleccionada(f)}>{f.numero_factura}</button></td><td>{f.nombre_empresa}</td><td>{f.periodo_facturado}</td><td>{f.moneda === 'PEN' ? 'S/' : f.moneda} {Number(f.monto).toLocaleString('es-PE', { minimumFractionDigits: 2 })}</td><td>{formatearFecha(f.fecha_emision)}</td><td><span className={`status-badge status-badge--${estadoFactura(f.nombre_estado)}`}>{f.nombre_estado}</span></td><td>{f.nombre_metodo_pago || '—'}</td><td><button type="button" className="billing-link" onClick={() => handleDescargarPdf(f)}>Descargar PDF</button></td></tr>)}</tbody></table>
                )}
              </div>

              <div className="billing-pagination">
                <span>{facturasFiltradas.length} factura{facturasFiltradas.length === 1 ? '' : 's'} · Página {pagina} de {totalPaginas}</span>
                <div><button type="button" disabled={pagina === 1} onClick={() => setPagina((p) => p - 1)}>Anterior</button><button type="button" disabled={pagina === totalPaginas} onClick={() => setPagina((p) => p + 1)}>Siguiente</button></div>
              </div>
            </>
          )}

          <p className="dashboard-updated">Actualizado: {new Date().toLocaleString('es-PE')}</p>
        </main>
      </div>
      <FacturaDetalle factura={facturaSeleccionada} onClose={() => setFacturaSeleccionada(null)} onDownload={handleDescargarPdf} />
    </div>
  );
}
