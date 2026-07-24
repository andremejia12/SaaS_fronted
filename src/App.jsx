import { useEffect, useState } from 'react';
import Sidebar from './components/Sidebar';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Clientes from './pages/Clientes';
import Facturacion from './pages/Facturacion';
import GastosInternos from './pages/GastosInternos';
import Usuarios from './pages/Usuarios';
import Ajustes from './pages/Ajustes';
import { puedeAcceder, primeraSeccionPermitida } from './config/permisos';
import { getStoredSession } from './services/apiClient';
import { logoutAdmin } from './services/authService';


const PAGES = {
  resumen: Dashboard,
  clientes: Clientes,
  facturacion: Facturacion,
  gastos: GastosInternos,
  usuarios: Usuarios,
  ajustes: Ajustes,
}

export default function App() {
  const [admin, setAdmin] = useState(() => getStoredSession());
  const [page, setPage] = useState('resumen');

  const handleLoginSuccess = (adminData) => {
    setAdmin(adminData);
    setPage(primeraSeccionPermitida(adminData.rol));
  };

  const handleLogout = () => {
    logoutAdmin();
    setAdmin(null);
  };

  useEffect(() => {
    window.addEventListener('admin-session-expired', handleLogout);
    return () => window.removeEventListener('admin-session-expired', handleLogout);
  }, []);

  if (!admin) {
    return <Login onSubmit={handleLoginSuccess} />;
  }

  if (!puedeAcceder(admin.rol, page)) {
    return (
      <div style={{ display: 'flex', minHeight: '100vh' }}>
        <Sidebar active={page} onNavigate={setPage} rol={admin.rol} userName={admin.nombre} onLogout={handleLogout} />
        <div style={{ flex: 1, padding: '40px' }}>
          <h1>Acceso no autorizado</h1>
          <p>Tu rol ({admin.rol}) no tiene permiso para ver este módulo.</p>
        </div>
      </div>
    );
  }

  const Page = PAGES[page] ?? Dashboard;
  return <Page onNavigate={setPage} rol={admin.rol} userName={admin.nombre} onLogout={handleLogout} idAdmin={admin.id_admin} userEmail={admin.email} />;
}
