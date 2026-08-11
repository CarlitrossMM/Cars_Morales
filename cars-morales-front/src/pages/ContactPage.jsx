import { useState } from 'react';
import AnimatedSection from '../components/AnimatedSection';

/**
 * ContactPage — Formulario, mapa interactivo y horarios
 */
export default function ContactPage() {
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    telefono: '',
    asunto: '',
    mensaje: ''
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    // Reiniciar tras 4s
    setTimeout(() => {
      setSubmitted(false);
      setFormData({ nombre: '', email: '', telefono: '', asunto: '', mensaje: '' });
    }, 4000);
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
                    Av. Pie de la Cuesta #300, Col. Centro<br />
                    Santiago de Querétaro, Qro. C.P. 76000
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

                <div className="contact-info-card" style={{ padding: '0', overflow: 'hidden' }}>
                  <div className="map-container">
                    <div className="map-dark" />
                    <div className="map-road-h" />
                    <div className="map-road-v" />
                    <div className="map-pin">
                      <div className="map-pin-label">Cars Morales</div>
                      <svg viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 0C7.58 0 4 3.58 4 8c0 5.25 8 13 8 13s8-7.75 8-13c0-4.42-3.58-8-8-8zm0 11a3 3 0 1 1 0-6 3 3 0 0 1 0 6z" />
                      </svg>
                    </div>
                    <div className="map-badge">Av. Pie de la Cuesta #300</div>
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
