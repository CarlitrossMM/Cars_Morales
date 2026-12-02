import { useState } from 'react';
import AnimatedSection from '../components/AnimatedSection';

/**
 * ContactPage — Formulario, mapa interactivo, horarios, redes sociales y WhatsApp
 */

const WHATSAPP_NUMBER = '524421687265'; // 442 168 7265 con lada de México
const FACEBOOK_URL = 'https://www.facebook.com/p/CARS-Morales-QRO-100063482592608/';
const INSTAGRAM_URL = 'https://www.instagram.com/cars.morales_qro?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw==&igsi=ZDNlZDc0MzIxNw==';
const ADDRESS_TEXT = 'Jardineros #88, Col. San Pedrito Peñuelas, Querétaro, Qro., 76148';
const GOOGLE_MAPS_URL = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Jardineros #88, Col. San Pedrito Peñuelas, Querétaro, Qro., 76148, México');

export default function ContactPage() {
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    telefono: '',
    asunto: '',
    mensaje: ''
  });
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (sending) return;
    setSending(true);
    setSubmitError('');

    try {
      const response = await fetch('https://cars-morales-backend.onrender.com/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.message || 'No se pudo enviar tu mensaje.');
      }

      setSubmitted(true);
      setFormData({ nombre: '', email: '', telefono: '', asunto: '', mensaje: '' });
      setTimeout(() => {
        setSubmitted(false);
      }, 4500);
    } catch (err) {
      setSubmitError(err.message || 'Error de conexión al enviar el mensaje.');
    } finally {
      setSending(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <>
      <section className="page-hero">
        <div className="page-hero-bg" />
        <div className="container" style={{ position: 'relative' }}>
          <AnimatedSection>
            <h1 className="page-hero-title">
              Ponte en <span className="text-gradient">Contacto</span>
            </h1>
            <p className="page-hero-subtitle">
              Estamos aquí para resolver tus dudas. Escríbenos, llámanos o visítanos en nuestro taller.
            </p>
          </AnimatedSection>
        </div>
      </section>

      <section className="section" style={{ background: 'var(--bg-body)' }}>
        <div className="container">
          <div className="contact-grid">

            {/* Formulario */}
            <AnimatedSection delay={1}>
              <div className="contact-form-card">
                <h2 className="section-title" style={{ fontSize: '2rem', marginBottom: '1.5rem' }}>Envíanos un mensaje</h2>

                {submitted ? (
                  <div className="modal-success" style={{ margin: '3rem 0' }}>
                    <div className="modal-success-icon">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    </div>
                    <h3 className="modal-success-title">¡Mensaje Enviado!</h3>
                    <p className="modal-success-text">Gracias por contactarnos. Te responderemos lo más pronto posible.</p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit}>
                    {submitError && (
                      <div style={{ marginBottom: '1rem', padding: '0.75rem', borderRadius: '0.75rem', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.35)', color: '#f87171', fontSize: '0.85rem' }}>
                        {submitError}
                      </div>
                    )}
                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label" htmlFor="nombre">Nombre</label>
                        <input id="nombre" name="nombre" type="text" className="form-input" required value={formData.nombre} onChange={handleChange} />
                      </div>
                      <div className="form-group">
                        <label className="form-label" htmlFor="telefono">Teléfono</label>
                        <input id="telefono" name="telefono" type="tel" className="form-input" required value={formData.telefono} onChange={handleChange} />
                      </div>
                    </div>

                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label" htmlFor="email">Email</label>
                        <input id="email" name="email" type="email" className="form-input" required value={formData.email} onChange={handleChange} />
                      </div>
                      <div className="form-group">
                        <label className="form-label" htmlFor="asunto">Asunto</label>
                        <input id="asunto" name="asunto" type="text" className="form-input" required value={formData.asunto} onChange={handleChange} />
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label" htmlFor="mensaje">Mensaje</label>
                      <textarea id="mensaje" name="mensaje" className="form-textarea" rows={5} required value={formData.mensaje} onChange={handleChange} />
                    </div>

                    <button type="submit" className="btn btn-primary btn-large" style={{ width: '100%', marginTop: '1rem' }}>
                      Enviar Mensaje
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="22" y1="2" x2="11" y2="13" />
                        <polygon points="22 2 15 22 11 13 2 9 22 2" />
                      </svg>
                    </button>
                  </form>
                )}
              </div>
            </AnimatedSection>

            {/* Información y Mapa */}
            <AnimatedSection delay={2}>
              <div className="contact-info-section">

                <div className="contact-info-card">
                  <div className="contact-info-card-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" /><circle cx="12" cy="10" r="3" />
                    </svg>
                  </div>
                  <h3 className="contact-info-card-title">Visítanos</h3>
                  <p className="contact-info-card-text">
                    <a href={GOOGLE_MAPS_URL} target="_blank" rel="noopener noreferrer">
                      {ADDRESS_TEXT}
                    </a>
                  </p>
                </div>

                <div className="contact-info-card">
                  <div className="contact-info-card-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z" />
                    </svg>
                  </div>
                  <h3 className="contact-info-card-title">Llámanos</h3>
                  <p className="contact-info-card-text">
                    <a href="tel:+524421234567">+52 (442) 123 4567</a><br />
                    <a href="mailto:contacto@carsmorales.com">contacto@carsmorales.com</a>
                  </p>
                </div>

                {/* WhatsApp */}
                <div className="contact-info-card">
                  <div className="contact-info-card-icon" style={{ color: '#25D366' }}>
                    <svg viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 004.74 1.2h.01c5.46 0 9.91-4.45 9.91-9.91C21.96 6.45 17.5 2 12.04 2zm5.8 14.09c-.24.68-1.4 1.3-1.93 1.38-.5.08-1.11.11-1.79-.11-.41-.13-.94-.3-1.62-.6-2.85-1.23-4.7-4.1-4.85-4.29-.14-.19-1.16-1.54-1.16-2.94 0-1.4.73-2.08 1-2.37.26-.28.57-.35.76-.35.19 0 .38 0 .55.01.17.01.41-.07.64.49.24.57.81 1.98.88 2.12.07.15.12.32.02.51-.1.19-.15.31-.29.48-.15.17-.31.38-.44.51-.15.15-.3.31-.13.6.17.29.76 1.26 1.63 2.04 1.12 1 2.06 1.31 2.35 1.46.29.15.46.13.63-.08.17-.21.72-.84.92-1.13.19-.28.38-.24.64-.14.26.1 1.66.78 1.94.92.29.14.48.21.55.33.07.12.07.68-.17 1.36z" />
                    </svg>
                  </div>
                  <h3 className="contact-info-card-title">WhatsApp</h3>
                  <p className="contact-info-card-text">
                    <a href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent('Hola, me gustaría más información 🚗')}`} target="_blank" rel="noopener noreferrer">
                      +52 442 168 7265
                    </a>
                  </p>
                </div>

                {/* Redes Sociales */}
                <div className="contact-info-card">
                  <h3 className="contact-info-card-title" style={{ marginBottom: '0.75rem' }}>Síguenos</h3>
                  <div style={{ display: 'flex', gap: '0.75rem' }}>
                    <a
                      href={FACEBOOK_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Facebook"
                      className="contact-info-card-icon"
                      style={{ width: '44px', height: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none' }}
                    >
                      <svg viewBox="0 0 24 24" fill="currentColor" width="22" height="22">
                        <path d="M22 12.06C22 6.51 17.52 2 12 2S2 6.51 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.85c0-2.51 1.49-3.9 3.77-3.9 1.09 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.78-1.63 1.57v1.87h2.78l-.44 2.91h-2.34V22c4.78-.76 8.44-4.92 8.44-9.94z" />
                      </svg>
                    </a>
                    <a
                      href={INSTAGRAM_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Instagram"
                      className="contact-info-card-icon"
                      style={{ width: '44px', height: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none' }}
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="22" height="22">
                        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                        <path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z" />
                        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                      </svg>
                    </a>
                  </div>
                </div>

                <div className="contact-info-card" style={{ padding: '0', overflow: 'hidden' }}>
                  <div className="map-container">
                    <div className="map-dark" />
                    <div className="map-road-h" />
                    <div className="map-road-v" />
                    <a href={GOOGLE_MAPS_URL} target="_blank" rel="noopener noreferrer" className="map-pin" style={{ textDecoration: 'none' }}>
                      <div className="map-pin-label">Cars Morales</div>
                      <svg viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 0C7.58 0 4 3.58 4 8c0 5.25 8 13 8 13s8-7.75 8-13c0-4.42-3.58-8-8-8zm0 11a3 3 0 1 1 0-6 3 3 0 0 1 0 6z" />
                      </svg>
                    </a>
                    <a href={GOOGLE_MAPS_URL} target="_blank" rel="noopener noreferrer" className="map-badge" style={{ textDecoration: 'none' }}>
                      {ADDRESS_TEXT}
                    </a>
                  </div>
                </div>

              </div>
            </AnimatedSection>
          </div>
        </div>
      </section>

      {/* Horarios */}
      <section className="section" style={{ background: 'var(--bg-section)', borderTop: '1px solid var(--border)' }}>
        <div className="container" style={{ maxWidth: '800px' }}>
          <AnimatedSection>
            <div className="section-header" style={{ marginBottom: '2.5rem' }}>
              <span className="section-tag">Atención</span>
              <h2 className="section-title">Horarios de <span className="text-gradient">Servicio</span></h2>
            </div>

            <table className="schedule-table">
              <thead>
                <tr>
                  <th>Día</th>
                  <th>Horario</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Lunes a Viernes</td>
                  <td>8:00 AM — 6:00 PM</td>
                </tr>
                <tr>
                  <td>Sábado</td>
                  <td>9:00 AM — 2:00 PM</td>
                </tr>
                <tr>
                  <td>Domingo</td>
                  <td className="schedule-closed">Cerrado</td>
                </tr>
                <tr>
                  <td>Días Festivos Oficiales</td>
                  <td className="schedule-closed">Cerrado (Sujeto a cambios)</td>
                </tr>
              </tbody>
            </table>
          </AnimatedSection>
        </div>
      </section>
    </>
  );
}