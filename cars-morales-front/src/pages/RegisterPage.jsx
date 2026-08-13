import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_BASE_URL = 'https://cars-morales-backend.onrender.com/api';

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const doRegister = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Error al registrar la cuenta.');
      }

      login(data);
      navigate('/client');
    } catch (err) {
      console.error('Register error:', err);
      setError(err.message || 'No se pudo conectar con el servidor.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    // If user hasn't accepted terms, open modal to require acceptance
    if (!acceptedTerms) {
      setShowTermsModal(true);
      return;
    }
    doRegister();
  };

  const inputStyle = {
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
  };

  const labelStyle = {
    display: 'block',
    fontSize: '0.8rem',
    fontWeight: 600,
    color: '#cbd5e1',
    marginBottom: '0.5rem'
  };

  return (
    <>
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
              👤
            </div>
            <h2 style={{
              fontSize: '1.875rem',
              fontWeight: 700,
              color: '#f1f5f9',
              marginBottom: '0.5rem'
            }}>Registro de Cliente</h2>
            <p style={{ color: '#64748b', fontSize: '0.875rem' }}>
              Crea tu cuenta para dar seguimiento a tus vehículos
            </p>
          </div>

          {/* Error */}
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
              <label style={labelStyle}>Nombre Completo</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej. María Morales"
                required
                style={inputStyle}
                onFocus={(e) => { e.target.style.borderColor = '#f59e0b'; e.target.style.boxShadow = '0 0 0 1px #f59e0b'; }}
                onBlur={(e) => { e.target.style.borderColor = '#334155'; e.target.style.boxShadow = 'none'; }}
              />
            </div>

            <div style={{ marginBottom: '1.25rem' }}>
              <label style={labelStyle}>Correo Electrónico</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="maria@ejemplo.com"
                required
                style={inputStyle}
                onFocus={(e) => { e.target.style.borderColor = '#f59e0b'; e.target.style.boxShadow = '0 0 0 1px #f59e0b'; }}
                onBlur={(e) => { e.target.style.borderColor = '#334155'; e.target.style.boxShadow = 'none'; }}
              />
            </div>

            <div style={{ marginBottom: '1.25rem' }}>
              <label style={labelStyle}>Contraseña (mínimo 6 caracteres)</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                minLength={6}
                required
                style={inputStyle}
                onFocus={(e) => { e.target.style.borderColor = '#f59e0b'; e.target.style.boxShadow = '0 0 0 1px #f59e0b'; }}
                onBlur={(e) => { e.target.style.borderColor = '#334155'; e.target.style.boxShadow = 'none'; }}
              />
            </div>

            <div style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <input
                id="acceptedTerms"
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                style={{ width: '16px', height: '16px' }}
              />
              <label htmlFor="acceptedTerms" style={{ color: '#94a3b8', fontSize: '0.85rem' }}>
                Acepto los{' '}
                <a href="/terminos" style={{ color: '#f59e0b', textDecoration: 'none' }}>Términos y Condiciones</a>
              </label>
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
                cursor: loading ? 'not-allowed' : 'pointer',
                opacity: loading ? 0.7 : 1,
                transition: 'background-color 0.2s ease',
                boxShadow: '0 10px 15px -3px rgba(245,158,11,0.2)',
                marginTop: '1.5rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem'
              }}
              onMouseEnter={(e) => { if (!loading) e.target.style.backgroundColor = '#fbbf24'; }}
              onMouseLeave={(e) => { if (!loading) e.target.style.backgroundColor = '#f59e0b'; }}
            >
              {loading ? 'Creando cuenta...' : 'Registrarme →'}
            </button>
          </form>

          {/* Links */}
          <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.875rem', color: '#94a3b8' }}>
            ¿Ya tienes cuenta?{' '}
            <Link to="/login" style={{ color: '#f59e0b', fontWeight: 600, textDecoration: 'none' }}>
              Inicia sesión aquí
            </Link>
          </div>

          <div style={{ textAlign: 'center', marginTop: '1rem' }}>
            <Link to="/" style={{ fontSize: '0.75rem', color: '#64748b', textDecoration: 'none' }}>
              ← Volver al Inicio
            </Link>
          </div>
        </div>
      </div>

      <TermsModal
        open={showTermsModal}
        onAccept={() => {
          setAcceptedTerms(true);
          setShowTermsModal(false);
          // proceed to register after accepting
          doRegister();
        }}
        onClose={() => {
          setShowTermsModal(false);
          setError('Debes aceptar los Términos y Condiciones para registrarte.');
        }}
      />
    </>
  );
}

// Terms Modal rendered inline to force acceptance during registration
function TermsModal({ open, onAccept, onClose }) {
  if (!open) return null;
  const longText = `TÉRMINOS Y CONDICIONES

Por favor lea atentamente estos términos y condiciones antes de utilizar el sitio web y los servicios proporcionados por Cars Morales Qro. Al registrarse o utilizar nuestros servicios, usted acepta cumplir con estos términos.

1. Aceptación de los términos
Al acceder o utilizar el sitio web, usted acepta estar sujeto a estos términos. Si no está de acuerdo con alguno de los términos, por favor no utilice el servicio.

2. Uso del servicio
El uso del sitio y de los servicios debe ser conforme a la ley aplicable. Está prohibido usar la plataforma para actividades ilícitas.

3. Responsabilidad
Cars Morales Qro no se hace responsable por daños indirectos, pérdida de datos o beneficios relacionados con el uso del servicio. La información proporcionada tiene fines informativos.

4. Privacidad
El manejo de datos personales está regulado por nuestra política de privacidad y las leyes aplicables. Consulte la política de privacidad para más detalles.

5. Modificaciones
Cars Morales Qro se reserva el derecho de modificar estos términos en cualquier momento. Las modificaciones se publicarán en esta página.

6. Contacto
Para dudas o aclaraciones sobre estos términos, comuníquese con soporte@carsmorales.example

---

ESTOS TÉRMINOS SON UN EJEMPLO PARA PROPÓSITOS ACADÉMICOS Y DE VEHÍCULO DEMOSTRATIVO. AJUSTE LEGAL RECOMENDADO ANTES DE USO EN PRODUCCIÓN.`;

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(2,6,23,0.75)' }}>
      <div style={{ width: 'min(920px, 96%)', maxHeight: '80vh', background: '#0f172a', borderRadius: '0.75rem', border: '1px solid #1e293b', padding: '1.25rem', overflow: 'hidden' }}>
        <h3 style={{ color: '#f1f5f9', marginBottom: '0.5rem' }}>Términos y Condiciones</h3>
        <div style={{ overflowY: 'auto', maxHeight: '60vh', paddingRight: '0.5rem', color: '#cbd5e1', whiteSpace: 'pre-wrap' }}>
          {longText}
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.75rem' }}>
          <button onClick={onClose} style={{ background: 'transparent', color: '#94a3b8', border: '1px solid #334155', padding: '0.5rem 0.75rem', borderRadius: '0.5rem' }}>Rechazar</button>
          <button onClick={onAccept} style={{ background: '#f59e0b', color: '#0f172a', padding: '0.5rem 0.9rem', borderRadius: '0.5rem', border: 'none', fontWeight: 700 }}>Aceptar y Continuar</button>
        </div>
      </div>
    </div>
  );
}