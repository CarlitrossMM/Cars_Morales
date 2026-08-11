import AnimatedSection from '../components/AnimatedSection';

/**
 * AboutPage — Historia, Valores, y Equipo del Taller
 */
export default function AboutPage() {
  return (
    <>
      {/* Hero */}
      <section className="page-hero">
        <div className="page-hero-bg" />
        <div className="container" style={{ position: 'relative' }}>
          <AnimatedSection>
            <h1 className="page-hero-title">
              Nuestra <span className="text-gradient">Historia</span>
            </h1>
            <p className="page-hero-subtitle">
              Conoce el equipo y la pasión detrás de Cars Morales Querétaro.
            </p>
          </AnimatedSection>
        </div>
      </section>

      {/* Historia (Timeline) */}
      <section className="section" style={{ background: 'var(--bg-body)' }}>
        <div className="container">
          <AnimatedSection>
            <div className="section-header">
              <span className="section-tag">Trayectoria</span>
              <h2 className="section-title">De la Pasión a la <span className="text-gradient">Excelencia</span></h2>
              <p className="section-subtitle">
                Un recorrido por nuestros más de 15 años de experiencia en el mundo automotriz.
              </p>
            </div>
          </AnimatedSection>

          <AnimatedSection delay={1}>
            <div className="timeline">
              <div className="timeline-item">
                <div className="timeline-dot" />
                <div className="timeline-year">2008</div>
                <h3 className="timeline-title">Los Inicios</h3>
                <p className="timeline-text">
                  Cars Morales abre sus puertas como un pequeño taller de hojalatería y pintura básica. Desde el primer día, nuestro enfoque fue la honestidad y el trabajo bien hecho.
                </p>
              </div>

              <div className="timeline-item">
                <div className="timeline-dot" />
                <div className="timeline-year">2012</div>
                <h3 className="timeline-title">Ampliación y Tecnología</h3>
                <p className="timeline-text">
                  Adquirimos nuestra primera cabina de horneado profesional y expandimos los servicios a mecánica general, comenzando a posicionarnos en Querétaro.
                </p>
              </div>

              <div className="timeline-item">
                <div className="timeline-dot" />
                <div className="timeline-year">2018</div>
                <h3 className="timeline-title">Alta Mecánica y Diagnóstico</h3>
                <p className="timeline-text">
                  Nos convertimos en especialistas en diagnóstico electrónico multimarca. Invertimos en escáneres de última generación y capacitación técnica constante.
                </p>
              </div>

              <div className="timeline-item">
                <div className="timeline-dot" />
                <div className="timeline-year">2026</div>
                <h3 className="timeline-title">Ecosistema Web & IoT</h3>
                <p className="timeline-text">
                  Lanzamos nuestra nueva plataforma digital integrada para brindar un servicio más transparente, moderno y eficiente a todos nuestros clientes.
                </p>
              </div>
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* Valores */}
      <section className="section" style={{ background: 'var(--bg-section)', borderTop: '1px solid var(--border)' }}>
        <div className="container">
          <AnimatedSection>
            <div className="section-header">
              <span className="section-tag">Filosofía</span>
              <h2 className="section-title">Nuestros <span className="text-gradient">Valores</span></h2>
            </div>
          </AnimatedSection>

          <div className="features-grid">
            <AnimatedSection delay={1}>
              <div className="feature-card">
                <div className="feature-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
                </div>
                <h3 className="feature-title">Honestidad</h3>
                <p className="feature-text">Cobramos lo justo y solo realizamos las reparaciones que tu vehículo realmente necesita. Transparencia total.</p>
              </div>
            </AnimatedSection>

            <AnimatedSection delay={2}>
              <div className="feature-card">
                <div className="feature-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 11-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>
                </div>
                <h3 className="feature-title">Excelencia</h3>
                <p className="feature-text">No entregamos un vehículo hasta que estamos completamente satisfechos con el resultado. Perfeccionismo automotriz.</p>
              </div>
            </AnimatedSection>

            <AnimatedSection delay={3}>
              <div className="feature-card">
                <div className="feature-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
                </div>
                <h3 className="feature-title">Innovación</h3>
                <p className="feature-text">Mantenernos actualizados con las últimas tecnologías, herramientas y métodos de reparación del mercado.</p>
              </div>
            </AnimatedSection>
          </div>
        </div>
      </section>

      {/* Equipo */}
      <section className="section" style={{ background: 'var(--bg-body)' }}>
        <div className="container">
          <AnimatedSection>
            <div className="section-header">
              <span className="section-tag">El Equipo</span>
              <h2 className="section-title">Expertos a tu <span className="text-gradient">Servicio</span></h2>
            </div>
          </AnimatedSection>

          <div className="team-grid">
            <AnimatedSection delay={1}>
              <div className="team-card">
                <div className="team-avatar">CM</div>
                <h3 className="team-name">Carlos Morales</h3>
                <div className="team-role">Director General</div>
                <p className="team-bio">Fundador y experto en hojalatería estructural con más de 25 años de experiencia.</p>
              </div>
            </AnimatedSection>

            <AnimatedSection delay={2}>
              <div className="team-card">
                <div className="team-avatar">JR</div>
                <h3 className="team-name">Javier Ruiz</h3>
                <div className="team-role">Jefe de Pintura</div>
                <p className="team-bio">Especialista en colorimetría y aplicación de poliuretanos de alta gama.</p>
              </div>
            </AnimatedSection>

            <AnimatedSection delay={3}>
              <div className="team-card">
                <div className="team-avatar">MG</div>
                <h3 className="team-name">Miguel García</h3>
                <div className="team-role">Técnico Electromecánico</div>
                <p className="team-bio">Certificado en diagnóstico electrónico avanzado y reparación de ECUs.</p>
              </div>
            </AnimatedSection>

            <AnimatedSection delay={4}>
              <div className="team-card">
                <div className="team-avatar">AL</div>
                <h3 className="team-name">Ana López</h3>
                <div className="team-role">Atención al Cliente</div>
                <p className="team-bio">Encargada de asegurar la mejor experiencia y seguimiento para cada cliente.</p>
              </div>
            </AnimatedSection>
          </div>
        </div>
      </section>
    </>
  );
}
