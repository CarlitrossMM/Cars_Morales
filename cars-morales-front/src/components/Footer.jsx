import { Link } from 'react-router-dom';

/**
 * Footer – Full multi-column footer with contact, links, map, and credits
 */
export default function Footer({ onOpenBooking }) {
  return (
    <footer className="footer">
      <div className="footer-glow" />
      <div className="container" style={{ position: 'relative', zIndex: 1 }}>
        <div className="footer-grid">
          {/* Brand */}
          <div className="footer-brand">
            <Link to="/" className="navbar-logo" style={{ marginBottom: '1.25rem' }}>
              <div className="navbar-logo-img-wrap">
                <img src="/carslogo.jpg" alt="Cars Morales" className="navbar-logo-img" />
              </div>
              <div className="navbar-logo-text">
                <span className="navbar-logo-name">Cars Morales</span>
                <span className="navbar-logo-sub">Taller Automotriz • Qro</span>
              </div>
            </Link>
            <p>
              Taller automotriz de alta gama especializado en pintura con cabina de horneado,
              hojalatería estructural, mecánica avanzada y diagnóstico electrónico multimarca.
            </p>
            <div className="footer-academic">
              <strong>Proyecto Académico</strong><br />
              Universidad Tecnológica de Querétaro (UTEQ).<br />
              Ingeniería en Desarrollo de Software.
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="footer-col-title">Navegación</h4>
            <div className="footer-links">
              <Link to="/" className="footer-link">Inicio</Link>
              <Link to="/servicios" className="footer-link">Servicios</Link>
              <Link to="/nosotros" className="footer-link">Nosotros</Link>
              <Link to="/contacto" className="footer-link">Contacto</Link>
              <button className="footer-link" onClick={onOpenBooking} style={{ textAlign: 'left' }}>
                Reservar Cita
              </button>
            </div>
          </div>

          {/* Services */}
          <div>
            <h4 className="footer-col-title">Servicios</h4>
            <div className="footer-links">
              <Link to="/servicios" className="footer-link">Pintura Automotriz</Link>
              <Link to="/servicios" className="footer-link">Hojalatería</Link>
              <Link to="/servicios" className="footer-link">Mecánica General</Link>
              <Link to="/servicios" className="footer-link">Diagnóstico Escáner</Link>
              <Link to="/servicios" className="footer-link">Alineación y Balanceo</Link>
            </div>
          </div>

          {/* Contact */}
          <div>
            <h4 className="footer-col-title">Contacto</h4>

            <div className="footer-contact-item">
              <div className="footer-contact-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" /><circle cx="12" cy="10" r="3" />
                </svg>
              </div>
              <div className="footer-contact-text">
                Av. Pie de la Cuesta #300, Col. Centro,<br /> Santiago de Querétaro, Qro. 76000
              </div>
            </div>

            <div className="footer-contact-item">
              <div className="footer-contact-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
                </svg>
              </div>
              <div className="footer-contact-text">
                <strong>Horarios</strong>
                Lun – Vie: 8:00 AM — 6:00 PM<br />
                Sáb: 9:00 AM — 2:00 PM
              </div>
            </div>

            <div className="footer-contact-item">
              <div className="footer-contact-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z" />
                </svg>
              </div>
              <div className="footer-contact-text">
                <a href="tel:+524421234567" style={{ fontSize: '1.1rem' }}>+52 (442) 123 4567</a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="footer-bottom">
          <p className="footer-copy">
            © {new Date().getFullYear()} CARS MORALES QRO. TODOS LOS DERECHOS RESERVADOS.
          </p>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <Link to="/terminos" className="footer-link" style={{ fontSize: '0.85rem' }}>Términos y Condiciones</Link>
          </div>
          <div className="footer-author">
            Desarrollado por
            <span>Carlos E. Morales M.</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
