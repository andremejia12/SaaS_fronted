import './Header.css';

export default function Header({ userName = 'Carlos Torres' }) {
  const initials = userName
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('');

  return (
    <header className="admin-header">
      <button className="admin-header__menu" aria-label="Abrir menú">☰</button>
      <div className="admin-header__spacer" />
      <button className="admin-header__bell" aria-label="Notificaciones">🔔</button>
      <div className="admin-header__user">
        <div className="admin-header__avatar">{initials}</div>
        <div className="admin-header__user-text">
          <span className="admin-header__user-role">Admin</span>
          <span className="admin-header__user-name">{userName}</span>
        </div>
      </div>
    </header>
  );
}
