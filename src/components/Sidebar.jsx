import './Sidebar.css';
import { PERMISOS } from '../config/permisos';
import fleetLogo from '../assets/Fleet.png';

const NAV_ITEMS = [
  { key: 'resumen', label: 'Resumen SaaS', icon: '📊' },
  { key: 'clientes', label: 'Clientes', icon: '🏢' },
  { key: 'facturacion', label: 'Facturación', icon: '🧾' },
  { key: 'gastos', label: 'Gastos internos', icon: '💳' },
  { key: 'usuarios', label: 'Usuarios', icon: '👤' },
  { key: 'ajustes', label: 'Ajustes', icon: '⚙️' },
];

export default function Sidebar({ active, onNavigate, rol, userName, onLogout }) {
  const itemsPermitidos = NAV_ITEMS.filter((item) => (PERMISOS[rol] || []).includes(item.key));

  return (
    <aside className="sidebar">
      <div className="sidebar__brand" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <img src={fleetLogo} alt="FleetTrackPro" style={{ height: '32px', width: 'auto', objectFit: 'contain' }} />
        <span>FleetTrackPro</span>
      </div>
      <nav className="sidebar__nav">
        {itemsPermitidos.map((item) => (
          <button
            key={item.key}
            className={`sidebar__item ${active === item.key ? 'sidebar__item--active' : ''}`}
            onClick={() => onNavigate?.(item.key)}
          >
            <span className="sidebar__icon" aria-hidden="true">{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>

      <div className="sidebar__footer">
        {userName && <div className="sidebar__user">Sesión: {userName}</div>}
        <button className="sidebar__logout" onClick={onLogout}>
          Cerrar sesión
        </button>
      </div>
    </aside>
  );
}