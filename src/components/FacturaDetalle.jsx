import { useEffect } from 'react';
import './FacturaDetalle.css';

function fechaLocal(fecha) {
  if (!fecha) return '—';
  const [year, month, day] = fecha.substring(0, 10).split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString('es-PE');
}

function Campo({ label, value }) {
  return (
    <div className="factura-detail__field">
      <span>{label}</span>
      <strong>{value || '—'}</strong>
    </div>
  );
}

export default function FacturaDetalle({ factura, onClose, onDownload }) {
  useEffect(() => {
    const onKeyDown = (event) => { if (event.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  if (!factura) return null;
  const simbolo = factura.moneda === 'PEN' ? 'S/' : factura.moneda;

  return (
    <div className="factura-detail__backdrop" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <section className="factura-detail" role="dialog" aria-modal="true" aria-labelledby="factura-detail-title">
        <header className="factura-detail__header">
          <div>
            <span className="factura-detail__eyebrow">Factura emitida</span>
            <h2 id="factura-detail-title">{factura.numero_factura}</h2>
          </div>
          <button type="button" className="factura-detail__close" onClick={onClose} aria-label="Cerrar detalle">×</button>
        </header>

        <div className="factura-detail__section">
          <h3>Empresa</h3>
          <div className="factura-detail__grid">
            <Campo label="Nombre comercial" value={factura.nombre_empresa} />
            <Campo label="Razón social" value={factura.razon_social_empresa} />
            <Campo label="RUC" value={factura.ruc_empresa} />
            <Campo label="Correo" value={factura.email_empresa} />
            <Campo label="Dirección fiscal" value={factura.direccion_empresa} />
          </div>
        </div>

        <div className="factura-detail__section">
          <h3>Facturación y pago</h3>
          <div className="factura-detail__grid">
            <Campo label="Periodo" value={factura.periodo_facturado} />
            <Campo label="Emisión" value={fechaLocal(factura.fecha_emision)} />
            <Campo label="Vencimiento" value={fechaLocal(factura.fecha_vencimiento)} />
            <Campo label="Estado" value={factura.nombre_estado} />
            <Campo label="Fecha de pago" value={fechaLocal(factura.fecha_pago)} />
            <Campo label="Método de pago" value={factura.nombre_metodo_pago} />
            <Campo label="Referencia" value={factura.referencia_pago} />
          </div>
        </div>

        <div className="factura-detail__total">
          <span>Total</span>
          <strong>{simbolo} {Number(factura.monto).toLocaleString('es-PE', { minimumFractionDigits: 2 })}</strong>
        </div>

        <footer className="factura-detail__actions">
          <button type="button" className="factura-detail__secondary" onClick={onClose}>Cerrar</button>
          <button type="button" className="factura-detail__primary" onClick={() => onDownload(factura)}>Descargar PDF</button>
        </footer>
      </section>
    </div>
  );
}
