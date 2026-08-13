import { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_BASE_URL = 'https://cars-morales-backend.onrender.com/api';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectMessage = location.state?.message;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Error al iniciar sesión.');
      }

      login(data);

      if (data.role === 'ADMIN') {
        navigate('/admin');
      } else {
        navigate('/client');
      }
    } catch (err) {
      console.error('Login error:', err);
      setError(err.message || 'No se pudo conectar con el servidor.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      width: '100%',
      background: '#020617',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '1rem',
      fontFamily: "'Inter', 'Outfit', system-ui, sans-serif"
    }}>
      <div style={{
        maxWidth: '28rem',
        width: '100%',
        background: '#0f172a',
        border: '1px solid #1e293b',
        borderRadius: '1.5rem',
        boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)',
        padding: '2.5rem',
        position: 'relative',
        overflow: 'hidden'
      }}>
        
        {/* Gradient Line Top */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '4px',
          background: 'linear-gradient(to right, #f59e0b, #fbbf24)'
        }} />

        {/* Logo Icon */}
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <div style={{
            width: '64px',
            height: '64px',
            background: 'rgba(245,158,11,0.1)',
            border: '1px solid rgba(245,158,11,0.3)',
            borderRadius: '1rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 1rem',
            fontSize: '1.75rem'
          }}>
            🔧
          </div>
          <h2 style={{
            fontSize: '1.875rem',
            fontWeight: 700,
            color: '#f1f5f9',
            marginBottom: '0.5rem'
          }}>Iniciar Sesión</h2>
          <p style={{ color: '#64748b', fontSize: '0.875rem' }}>
            Portal de Clientes y Gerencia
          </p>
        </div>

        {/* Redirect Message */}
        {redirectMessage && (
          <div style={{
            marginBottom: '1rem',
            padding: '0.875rem',
            borderRadius: '0.75rem',
            background: 'rgba(245,158,11,0.1)',
            border: '1px solid rgba(245,158,11,0.3)',
            color: '#fbbf24',
            fontSize: '0.8rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}>
            💡 {redirectMessage}
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div style={{
            marginBottom: '1rem',
            padding: '0.875rem',
            borderRadius: '0.75rem',
            background: 'rgba(239,68,68,0.1)',
            border: '1px solid rgba(239,68,68,0.4)',
            color: '#f87171',
            fontSize: '0.8rem',
            textAlign: 'center'
          }}>
            ⚠️ {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '1.25rem' }}>
            <label style={{
              display: 'block',
              fontSize: '0.8rem',
              fontWeight: 600,
              color: '#cbd5e1',
              marginBottom: '0.5rem'
            }}>
              Correo Electrónico
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@email.com"
              required
              style={{
                width: '100%',
                backgroundColor: '#020617',
                border: '1px solid #334155',
                color: '#e2e8f0',
                borderRadius: '0.75rem',
                padding: '0.75rem 1rem',
                fontSize: '0.875rem',
                outline: 'none',
                transition: 'border-color 0.2s ease',
                boxSizing: 'border-box'
              }}
              onFocus={(e) => { e.target.style.borderColor = '#f59e0b'; e.target.style.boxShadow = '0 0 0 1px #f59e0b'; }}
              onBlur={(e) => { e.target.style.borderColor = '#334155'; e.target.style.boxShadow = 'none'; }}
            />
          </div>

          <div style={{ marginBottom: '1.25rem' }}>
            <label style={{
              display: 'block',
              fontSize: '0.8rem',
              fontWeight: 600,
              color: '#cbd5e1',
              marginBottom: '0.5rem'
            }}>
              Contraseña
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              style={{
                width: '100%',
                backgroundColor: '#020617',
                border: '1px solid #334155',
                color: '#e2e8f0',
                borderRadius: '0.75rem',
                padding: '0.75rem 1rem',
                fontSize: '0.875rem',
                outline: 'none',
                transition: 'border-color 0.2s ease',
                boxSizing: 'border-box'
              }}
              onFocus={(e) => { e.target.style.borderColor = '#f59e0b'; e.target.style.boxShadow = '0 0 0 1px #f59e0b'; }}
              onBlur={(e) => { e.target.style.borderColor = '#334155'; e.target.style.boxShadow = 'none'; }}
            />
          </div>

          {/* Hint */}
          <div style={{
            padding: '0.75rem',
            background: '#020617',
            border: '1px solid #1e293b',
            borderRadius: '0.75rem',
            fontSize: '0.75rem',
            color: 'rgba(251,191,36,0.8)',
            lineHeight: 1.5
          }}>
            💡 <strong>Acceso Admin Sembrado:</strong><br />
            gerente@carsmorales.com / admin123
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              backgroundColor: '#f59e0b',
              color: '#0f172a',
              fontWeight: 700,
              fontSize: '1.05rem',
              padding: '0.875rem 1rem',
              borderRadius: '0.75rem',
              border: 'none',
              cursor: 'pointer',
              transition: 'background-color 0.2s ease',
              boxShadow: '0 10px 15px -3px rgba(245,158,11,0.2)',
              marginTop: '1.5rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem'
            }}
            onMouseEnter={(e) => { e.target.style.backgroundColor = '#fbbf24'; }}
            onMouseLeave={(e) => { e.target.style.backgroundColor = '#f59e0b'; }}
          >
            {loading ? 'Entrando...' : 'Ingresar →'}
          </button>
        </form>

        {/* Links */}
        <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.875rem', color: '#94a3b8' }}>
          ¿No tienes una cuenta de cliente?{' '}
          <Link to="/register" style={{ color: '#f59e0b', fontWeight: 600, textDecoration: 'none' }}>
            Regístrate aquí
          </Link>
        </div>

        <div style={{ textAlign: 'center', marginTop: '1rem' }}>
          <Link to="/" style={{ fontSize: '0.75rem', color: '#64748b', textDecoration: 'none' }}>
            ← Volver al Inicio
          </Link>
        </div>
      </div>
    </div>
  );
}
