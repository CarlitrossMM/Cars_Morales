import { services } from '../data/services';
import AnimatedSection from '../components/AnimatedSection';
import CounterStats from '../components/CounterStats';
import ServiceCard from '../components/ServiceCard';
import TestimonialCarousel from '../components/TestimonialCarousel';

/**
 * HomePage — Landing page con Hero, Stats, Servicios, Features, Testimonios, CTA
 */
export default function HomePage({ onOpenBooking }) {
  // Show only featured + some extra
  const featuredServices = services.filter(s => s.destacado).slice(0, 6);

  return (
    <>
      {/* ═══════════  HERO  ═══════════ */}
      <section className="hero">
        <div className="hero-bg">
          <div className="hero-bg-gradient" />
          <div className="hero-bg-grid" />
          <div className="hero-bg-orb" />
          <div className="hero-bg-orb" />
        </div>

        <div className="container">
          <div className="hero-content">
            <AnimatedSection delay={0}>
              <div className="hero-badge">
                <span className="hero-badge-dot" />
                Taller de Confianza en Querétaro
              </div>
            </AnimatedSection>

            <AnimatedSection delay={1}>
              <h1 className="hero-title">
                Tu Auto en las
                <span className="highlight">Mejores Manos</span>
              </h1>
            </AnimatedSection>

            <AnimatedSection delay={2}>
              <p className="hero-subtitle">
                Más de <strong>15 años de experiencia</strong> en restauración, pintura automotriz, mecánica avanzada
                y diagnóstico electrónico. Calidad garantizada en cada servicio.
              </p>
            </AnimatedSection>

            <AnimatedSection delay={3}>
              <div className="hero-actions">
                <button className="btn btn-primary btn-large" onClick={onOpenBooking}>
                  Reservar Cita
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </button>
                <a href="/servicios" className="btn btn-secondary btn-large">
                  Ver Servicios
                </a>
              </div>
            </AnimatedSection>
          </div>
        </div>
      </section>

      {/* ═══════════  STATS  ═══════════ */}
      <CounterStats />

      {/* ═══════════  SERVICIOS DESTACADOS  ═══════════ */}
      <section className="section" style={{ background: 'var(--bg-body)' }}>
        <div className="container">
          <AnimatedSection>
            <div className="section-header">
              <span className="section-tag">Catálogo</span>
              <h2 className="section-title">Servicios <span className="text-gradient">Destacados</span></h2>
              <p className="section-subtitle">
                Ofrecemos más de 17 servicios especializados. Estos son los más solicitados por nuestros clientes.
              </p>
            </div>
          </AnimatedSection>

          <div className="services-grid">
            {featuredServices.map((service, i) => (
              <AnimatedSection key={service.id} delay={i + 1}>
                <ServiceCard service={service} onBook={(name) => onOpenBooking(name)} />
              </AnimatedSection>
            ))}
          </div>

          <AnimatedSection>
            <div style={{ textAlign: 'center', marginTop: '3rem' }}>
              <a href="/servicios" className="btn btn-outline-gold">
                Ver todos los servicios
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </a>
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* ═══════════  ¿POR QUÉ ELEGIRNOS?  ═══════════ */}
      <section className="section" style={{ background: 'var(--bg-section)', borderTop: '1px solid var(--border)' }}>
        <div className="container">
          <AnimatedSection>
            <div className="section-header">
              <span className="section-tag">Ventajas</span>
              <h2 className="section-title">¿Por qué <span className="text-gradient">Elegirnos</span>?</h2>
              <p className="section-subtitle">
                Nos distinguimos por la calidad, la honestidad y el compromiso con cada cliente.
              </p>
            </div>
          </AnimatedSection>

          <div className="features-grid">
            {[
              {
                icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>,
                title: 'Garantía en Cada Servicio',
                text: 'Todos nuestros trabajos cuentan con garantía por escrito. Tu tranquilidad es nuestra prioridad.',
              },
              {
                icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 11-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>,
                title: 'Técnicos Certificados',
                text: 'Nuestro equipo cuenta con capacitación continua y certificaciones en las mejores marcas automotrices.',
              },
              {
                icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 1v22M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" /></svg>,
                title: 'Precios Transparentes',
                text: 'Sin sorpresas. Te damos un presupuesto detallado antes de comenzar y respetamos el precio acordado.',
              },
              {
                icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>,
                title: 'Entrega Puntual',
                text: 'Nos comprometemos con fechas de entrega realistas y cumplimos con cada una de ellas.',
              },
              {
                icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 9V5a3 3 0 00-3-3l-4 9v11h11.28a2 2 0 002-1.7l1.38-9a2 2 0 00-2-2.3H14z" /><path d="M4 22H2V11h2" /></svg>,
                title: 'Refacciones Originales',
                text: 'Utilizamos refacciones OEM y de alta calidad para asegurar la durabilidad de cada reparación.',
              },
              {
                icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" /></svg>,
                title: 'Atención Personalizada',
                text: 'Cada cliente recibe un trato único. Explicamos cada proceso y resolvemos todas tus dudas.',
              },
            ].map((feature, i) => (
              <AnimatedSection key={i} delay={i + 1}>
                <div className="feature-card">
                  <div className="feature-icon">{feature.icon}</div>
                  <h3 className="feature-title">{feature.title}</h3>
                  <p className="feature-text">{feature.text}</p>
                </div>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════  TESTIMONIOS  ═══════════ */}
      <section className="section testimonials-section">
        <div className="container">
          <AnimatedSection>
            <div className="section-header">
              <span className="section-tag">Opiniones</span>
              <h2 className="section-title">Lo que Dicen <span className="text-gradient">Nuestros Clientes</span></h2>
              <p className="section-subtitle">
                La satisfacción de nuestros clientes es nuestro mejor aval.
              </p>
            </div>
          </AnimatedSection>

          <AnimatedSection>
            <TestimonialCarousel />
          </AnimatedSection>
        </div>
      </section>

      {/* ═══════════  CTA BANNER  ═══════════ */}
      <section className="cta-banner">
        <div className="container">
          <AnimatedSection type="scale">
            <div className="cta-banner-inner">
              <div className="cta-banner-glow" />
              <div className="cta-banner-glow" />
              <h2 className="cta-banner-title" style={{ position: 'relative' }}>
                ¿Listo para darle a tu auto el <span className="text-gradient">cuidado que merece</span>?
              </h2>
              <p className="cta-banner-text">
                Agenda tu cita hoy y recibe un diagnóstico gratuito. Nuestro equipo está listo para atenderte.
              </p>
              <button className="btn btn-primary btn-large" onClick={onOpenBooking} style={{ position: 'relative' }}>
                Reservar Cita Ahora
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </AnimatedSection>
        </div>
      </section>
    </>
  );
}
