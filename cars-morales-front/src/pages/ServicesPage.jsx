import { useState } from 'react';
import { services, categories } from '../data/services';
import AnimatedSection from '../components/AnimatedSection';
import ServiceCard from '../components/ServiceCard';
import ElasticSearch from '../components/ElasticSearch';

/**
 * ServicesPage — Catálogo completo con buscador Elastic Search y filtros por categoría
 */
export default function ServicesPage({ onOpenBooking }) {
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchedService, setSearchedService] = useState(null);

  const filteredServices = activeCategory === 'all'
    ? services
    : services.filter(s => s.categoria === activeCategory);

  const handleSearchSelect = (service) => {
    setActiveCategory(service.categoria);
    setSearchedService(service);
    // Scroll to the service
    setTimeout(() => {
      const el = document.getElementById(`service-${service.id}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      // Highlight briefly
      if (el) {
        el.style.boxShadow = '0 0 40px rgba(212, 160, 23, 0.4)';
        setTimeout(() => { el.style.boxShadow = ''; }, 2000);
      }
    }, 200);
  };

  // Category icon
  const CatIcon = ({ name }) => {
    const props = { width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' };
    switch (name) {
      case 'grid': return <svg {...props}><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /></svg>;
      case 'paint': return <svg {...props}><path d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" /></svg>;
      case 'hammer': return <svg {...props}><path d="M14.121 14.121L19 19m-7-7l7-7m-7 7l-2.879 2.879M12 12L9.121 9.121m0 5.758a3 3 0 10-4.243-4.243 3 3 0 004.243 4.243z" /></svg>;
      case 'wrench': return <svg {...props}><path d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35" /><circle cx="12" cy="12" r="3" /></svg>;
      case 'cpu': return <svg {...props}><rect x="4" y="4" width="16" height="16" rx="2" /><rect x="9" y="9" width="6" height="6" /><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3" /></svg>;
      case 'shield': return <svg {...props}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>;
      default: return null;
    }
  };

  return (
    <>
      {/* Page Hero */}
      <section className="page-hero">
        <div className="page-hero-bg" />
        <div className="container" style={{ position: 'relative' }}>
          <AnimatedSection>
            <h1 className="page-hero-title">
              Nuestros <span className="text-gradient">Servicios</span>
            </h1>
            <p className="page-hero-subtitle">
              Más de 17 servicios especializados para mantener tu vehículo en perfectas condiciones.
            </p>
          </AnimatedSection>

          {/* Search */}
          <AnimatedSection delay={1}>
            <div style={{ marginTop: '2.5rem' }}>
              <ElasticSearch onSelectService={handleSearchSelect} />
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* Services Grid */}
      <section className="section" style={{ background: 'var(--bg-body)' }}>
        <div className="container">
          {/* Category Filters */}
          <AnimatedSection>
            <div className="category-filters">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  className={`category-btn ${activeCategory === cat.id ? 'active' : ''}`}
                  onClick={() => { setActiveCategory(cat.id); setSearchedService(null); }}
                >
                  <CatIcon name={cat.icon} />
                  {cat.label}
                </button>
              ))}
            </div>
          </AnimatedSection>

          {/* Grid */}
          <div className="services-grid">
            {filteredServices.map((service, i) => (
              <AnimatedSection key={service.id} delay={Math.min(i + 1, 6)}>
                <div id={`service-${service.id}`} style={{ transition: 'box-shadow 0.5s ease' }}>
                  <ServiceCard service={service} onBook={(name) => onOpenBooking(name)} />
                </div>
              </AnimatedSection>
            ))}
          </div>

          {filteredServices.length === 0 && (
            <div style={{ textAlign: 'center', padding: '4rem 1rem' }}>
              <p style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-white)', marginBottom: '0.5rem' }}>
                No hay servicios en esta categoría
              </p>
              <p style={{ color: 'var(--text-muted)' }}>
                Selecciona otra categoría o usa el buscador.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="cta-banner">
        <div className="container">
          <AnimatedSection type="scale">
            <div className="cta-banner-inner">
              <div className="cta-banner-glow" />
              <div className="cta-banner-glow" />
              <h2 className="cta-banner-title" style={{ position: 'relative' }}>
                ¿No encuentras lo que buscas?
              </h2>
              <p className="cta-banner-text">
                Contáctanos directamente y con gusto te asesoramos sobre el servicio que necesita tu vehículo.
              </p>
              <button className="btn btn-primary btn-large" onClick={onOpenBooking} style={{ position: 'relative' }}>
                Reservar Cita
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
