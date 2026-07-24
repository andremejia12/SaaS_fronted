import { useState } from 'react';
import { loginAdmin } from '../services/authService';
import fleetLogo from '../assets/Fleet.png';
import '../styles/tokens.css';
import './Login.css';

export default function Login({ onSubmit }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!email || !password) {
      setError('Ingresa tu correo y contraseña.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const resultado = await loginAdmin(email, password);
      onSubmit?.(resultado);
    } catch (err) {
      setError(err.message || 'Error de conexión con el servidor.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-screen">
      <div className="login-screen__backdrop" aria-hidden="true" />
      <form className="login-card" onSubmit={handleSubmit} noValidate>
        <div className="login-card__icon" style={{ background: 'none' }}>
          <img src={fleetLogo} alt="FleetTrackPro" style={{ width: '48px', height: '48px', objectFit: 'contain' }} />
        </div>
        <h1 className="login-card__title">FleetTrackPro</h1>
        <p className="login-card__subtitle">Accede al panel de administración</p>

        <label className="login-field">
          <span className="login-field__label">Correo electrónico</span>
          <input
            type="email"
            placeholder="admin@fleettrackpro.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="username"
            disabled={loading}
          />
        </label>

        <label className="login-field">
          <span className="login-field__label">Contraseña</span>
          <div className="login-field__password">
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              disabled={loading}
            />
            <button
              type="button"
              className="login-field__toggle"
              onClick={() => setShowPassword((v) => !v)}
            >
              {showPassword ? 'Ocultar' : 'Mostrar'}
            </button>
          </div>
        </label>

        {error && <p className="login-card__error" role="alert">{error}</p>}

        <button type="submit" className="login-card__submit" disabled={loading}>
          {loading ? 'Validando…' : 'Ingresar al panel'}
        </button>

        <p className="login-card__footer">Panel administrador · FleetTrackPro</p>
      </form>
    </div>
  );
}