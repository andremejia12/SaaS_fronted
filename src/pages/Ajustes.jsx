import { useState } from 'react';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import { cambiarContrasenia } from '../services/administradoresService';
import '../styles/tokens.css';
import '../components/EmpresaForm.css';

const ROL_LABELS = { administrador: 'Administrador', soporte: 'Soporte', finanzas: 'Finanzas' };

export default function Ajustes({ onNavigate, rol, userName, onLogout, idAdmin, userEmail }) {
  const [actual, setActual] = useState('');
  const [nueva, setNueva] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [error, setError] = useState('');
  const [exito, setExito] = useState('');
  const [guardando, setGuardando] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setExito('');
    if (!actual || !nueva || !confirmar) {
      setError('Completa los 3 campos.');
      return;
    }
    if (nueva !== confirmar) {
      setError('La nueva contraseña y su confirmación no coinciden.');
      return;
    }
    try {
      setGuardando(true);
      await cambiarContrasenia(idAdmin, actual, nueva);
      setExito('Contraseña actualizada correctamente.');
      setActual('');
      setNueva('');
      setConfirmar('');
    } catch (err) {
      setError(err.message || 'No se pudo actualizar la contraseña.');
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar active="ajustes" onNavigate={onNavigate} rol={rol} userName={userName} onLogout={onLogout} />
      <div className="dashboard-main">
        <Header userName={userName} />
        <main className="dashboard-content">
          <h1 className="dashboard-title">Ajustes del sistema</h1>

          <div className="empresa-form-card" style={{ maxWidth: '480px', marginBottom: '24px' }}>
            <h2>Mi cuenta</h2>
            <div className="empresa-form-group">
              <label>Nombre</label>
              <p style={{ margin: 0, fontSize: '14px', color: 'var(--text-primary)' }}>{userName}</p>
            </div>
            <div className="empresa-form-group">
              <label>Correo</label>
              <p style={{ margin: 0, fontSize: '14px', color: 'var(--text-primary)' }}>{userEmail}</p>
            </div>
            <div className="empresa-form-group" style={{ marginBottom: 0 }}>
              <label>Rol</label>
              <p style={{ margin: 0, fontSize: '14px', color: 'var(--text-primary)' }}>{ROL_LABELS[rol] || rol}</p>
            </div>
          </div>

          <div className="empresa-form-card" style={{ maxWidth: '480px' }}>
            <h2>Cambiar contraseña</h2>
            {error && <div className="empresa-form-error">{error}</div>}
            {exito && (
              <div style={{ background: 'var(--success-bg, #e8f7ee)', color: 'var(--success, #16a34a)', fontSize: '13px', padding: '10px 14px', borderRadius: '8px', marginBottom: '16px' }}>
                {exito}
              </div>
            )}
            <form onSubmit={handleSubmit} noValidate>
              <div className="empresa-form-group">
                <label htmlFor="actual">Contraseña actual</label>
                <input id="actual" type="password" value={actual} onChange={(e) => setActual(e.target.value)} disabled={guardando} />
              </div>
              <div className="empresa-form-group">
                <label htmlFor="nueva">Nueva contraseña</label>
                <input id="nueva" type="password" value={nueva} onChange={(e) => setNueva(e.target.value)} disabled={guardando} />
              </div>
              <div className="empresa-form-group">
                <label htmlFor="confirmar">Confirmar nueva contraseña</label>
                <input id="confirmar" type="password" value={confirmar} onChange={(e) => setConfirmar(e.target.value)} disabled={guardando} />
              </div>
              <button type="submit" className="empresa-form-btn-primary" disabled={guardando}>
                {guardando ? 'Guardando…' : 'Actualizar contraseña'}
              </button>
            </form>
          </div>
        </main>
      </div>
    </div>
  );
}