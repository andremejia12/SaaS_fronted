import { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import KpiCard from '../components/KpiCard';
import { getFacturas, getFacturasPorVencer } from '../services/facturasService';
import '../styles/tokens.css';
import './Dashboard.css';

function fechaLocal(fecha) {
  if (!fecha) return null;
  const [year, month, day] = fecha.substring(0, 10).split('-').map(Number);
  return new Date(year, month - 1, day);
}

function esMesActual(fecha) {
  const valor = fechaLocal(fecha);
  const hoy = new Date();
  return valor && valor.getMonth() === hoy.getMonth() && valor.getFullYear() === hoy.getFullYear();
}

function sumar(facturas) {
  return facturas.reduce((total, factura) => total + Number(factura.monto || 0), 0);
}

function construirIngresosMensuales(facturas) {
  const formatter = new Intl.DateTimeFormat('es-PE', { month: 'short' });
  return Array.from({ length: 6 }, (_, index) => {
    const fecha = new Date();
    fecha.setDate(1);
    fecha.setMonth(fecha.getMonth() - (5 - index));
    const year = fecha.getFullYear();
    const month = fecha.getMonth();
    const total = facturas
      .filter((factura) => {
        if (!factura.fecha_emision) return false;
        const emision = new Date(`${factura.fecha_emision.substring(0, 10)}T00:00:00`);
        return emision.getFullYear() === year && emision.getMonth() === month;
      })
      .reduce((sum, factura) => sum + Number(factura.monto || 0), 0);
    return { month: formatter.format(fecha), total };
  });
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="dashboard-tooltip">
      <p className="dashboard-tooltip__month">{label}</p>
      <p className="dashboard-tooltip__value">S/ {payload[0].value.toLocaleString('es-PE')}</p>
    </div>
  );
}

export default function Dashboard({ onNavigate, rol, userName, onLogout }) {
  const [facturasPorVencer, setFacturasPorVencer] = useState([]);
  const [facturas, setFacturas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    Promise.all([getFacturasPorVencer(), getFacturas()])
      .then(([porVencer, todas]) => { if (!cancelled) { setFacturasPorVencer(porVencer); setFacturas(todas); } })
      .catch((err) => { if (!cancelled) setError(err.message || 'No se pudo cargar el resumen.'); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const facturadoMes = sumar(facturas.filter((f) => esMesActual(f.fecha_emision)));
  const cobradoMes = sumar(facturas.filter((f) => f.nombre_estado === 'Pagado' && esMesActual(f.fecha_pago)));
  const pendientes = facturas.filter((f) => f.nombre_estado !== 'Pagado');
  const pendienteCobro = sumar(pendientes);
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const totalVencido = sumar(pendientes.filter((f) => f.nombre_estado === 'Vencido' || (fechaLocal(f.fecha_vencimiento) && fechaLocal(f.fecha_vencimiento) < hoy)));
  const ingresosMensuales = construirIngresosMensuales(facturas);

  return (
    <div className="dashboard-layout">
      <Sidebar active="resumen" onNavigate={onNavigate} rol={rol} userName={userName} onLogout={onLogout} />

      <div className="dashboard-main">
        <Header userName={userName} />

        <main className="dashboard-content">
          <h1 className="dashboard-title">Salud del negocio SaaS</h1>
          {error && <p role="alert" style={{ color: 'var(--danger)', marginBottom: '16px' }}>{error}</p>}

          <div className="dashboard-kpis">
            <KpiCard
              label="Facturado este mes"
              value={loading ? '—' : `S/ ${facturadoMes.toLocaleString('es-PE', { minimumFractionDigits: 2 })}`}
              icon="🧾"
            />
            <KpiCard label="Cobrado este mes" value={loading ? '—' : `S/ ${cobradoMes.toLocaleString('es-PE', { minimumFractionDigits: 2 })}`} icon="💰" />
            <KpiCard label="Pendiente de cobro" value={loading ? '—' : `S/ ${pendienteCobro.toLocaleString('es-PE', { minimumFractionDigits: 2 })}`} icon="⏳" />
            <KpiCard label="Total vencido" value={loading ? '—' : `S/ ${totalVencido.toLocaleString('es-PE', { minimumFractionDigits: 2 })}`} icon="⚠️" />
          </div>

          <div className="dashboard-chart-card">
            <div className="dashboard-chart-card__header">
              <span className="dashboard-chart-card__legend-dot" />
              <span>Facturación emitida (últimos 6 meses)</span>
            </div>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={ingresosMensuales} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eef0f3" vertical={false} />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false}
                  tickFormatter={(v) => `${v / 1000}k`} />
                <Tooltip content={<CustomTooltip />} />
                <Line type="monotone" dataKey="total" stroke="#14b8a6" strokeWidth={2.5}
                  dot={{ r: 4, fill: '#14b8a6' }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Alertas de facturas por vencer */}
          <div style={{
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)',
            padding: '20px',
            marginTop: '24px'
          }}>
            <h2 style={{
              fontFamily: 'var(--font-display)',
              fontSize: '16px',
              fontWeight: 600,
              color: 'var(--text-primary)',
              margin: '0 0 16px'
            }}>Facturas por vencer</h2>
            {loading && <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Cargando alertas…</p>}
            {!loading && facturasPorVencer.length === 0 && (
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Ninguna factura pendiente vence en los próximos 15 días.</p>
            )}
            {!loading && facturasPorVencer.map((a, idx) => {
              let badgeBg = '#f1f5f9';
              let badgeColor = '#475569';
              let badgeText = '';

              if (a.diasRestantes < 0) {
                badgeBg = 'var(--danger-bg)';
                badgeColor = 'var(--danger)';
                badgeText = 'Vencida';
              } else if (a.diasRestantes === 0) {
                badgeBg = '#fff4e5';
                badgeColor = '#b45309';
                badgeText = 'Hoy';
              } else {
                badgeText = `en ${a.diasRestantes} días`;
                if (a.diasRestantes <= 7) {
                  badgeBg = '#fff4e5';
                  badgeColor = '#b45309';
                }
              }

              const isLast = idx === facturasPorVencer.length - 1;

              return (
                <div key={a.idFactura} style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '12px 0',
                  borderBottom: isLast ? 'none' : '1px solid var(--border)'
                }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <strong style={{ fontSize: '14px', color: 'var(--text-primary)' }}>{a.nombreEmpresa}</strong>
                    <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                      Factura {a.numeroFactura} · {a.moneda} {a.monto.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                  <span style={{
                    display: 'inline-block',
                    padding: '4px 10px',
                    borderRadius: '999px',
                    fontSize: '12px',
                    fontWeight: '600',
                    background: badgeBg,
                    color: badgeColor
                  }}>
                    {badgeText}
                  </span>
                </div>
              );
            })}
          </div>

          <p className="dashboard-updated">Actualizado: {new Date().toLocaleString('es-PE')}</p>
        </main>
      </div>
    </div>
  );
}
