import './KpiCard.css';

export default function KpiCard({ label, value, icon, trend }) {
  return (
    <div className="kpi-card">
      <div className="kpi-card__top">
        <span className="kpi-card__label">{label}</span>
        {icon && <span className="kpi-card__icon" aria-hidden="true">{icon}</span>}
      </div>
      <div className="kpi-card__bottom">
        <span className="kpi-card__value">{value}</span>
        {trend && (
          <span className={`kpi-card__trend kpi-card__trend--${trend.direction}`}>
            {trend.direction === 'down' ? '↓' : '↑'}
          </span>
        )}
      </div>
    </div>
  );
}
