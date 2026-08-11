import { services } from '../data/services';

/**
 * ServiceIcon – Returns an SVG icon based on icon name
 */
export function ServiceIcon({ name, className = '' }) {
  const props = { className, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' };

  switch (name) {
    case 'paint':
      return <svg {...props}><path d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" /></svg>;
    case 'brush':
      return <svg {...props}><path d="M18.37 2.63a2.12 2.12 0 013 3L14 13l-4 1 1-4 7.37-7.37z" /><path d="M9 14.5A3.5 3.5 0 005.5 18H4a2 2 0 01-2-2V7a5 5 0 015-5h9" /></svg>;
    case 'sparkle':
      return <svg {...props}><path d="M12 3l1.5 5.5L19 10l-5.5 1.5L12 17l-1.5-5.5L5 10l5.5-1.5L12 3z" /><path d="M18 15l.67 2.33L21 18l-2.33.67L18 21l-.67-2.33L15 18l2.33-.67L18 15z" /></svg>;
    case 'hammer':
      return <svg {...props}><path d="M14.121 14.121L19 19m-7-7l7-7m-7 7l-2.879 2.879M12 12L9.121 9.121m0 5.758a3 3 0 10-4.243-4.243 3 3 0 004.243 4.243z" /></svg>;
    case 'dent':
      return <svg {...props}><path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" /><path d="M8 12s1.5-2 4-2 4 2 4 2" /><path d="M9 8h.01M15 8h.01" /></svg>;
    case 'car-door':
      return <svg {...props}><rect x="2" y="6" width="20" height="12" rx="2" /><path d="M12 6v12M2 12h10M17 10h.01" /></svg>;
    case 'engine':
    case 'wrench':
      return <svg {...props}><path d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><circle cx="12" cy="12" r="3" /></svg>;
    case 'oil':
      return <svg {...props}><path d="M12 2v6M6.8 8.8l1.5 1.5M17.2 8.8l-1.5 1.5" /><path d="M6 18a6 6 0 0012 0c0-4-6-8-6-8s-6 4-6 8z" /></svg>;
    case 'brake':
      return <svg {...props}><circle cx="12" cy="12" r="10" /><circle cx="12" cy="12" r="4" /><path d="M12 2v4M12 18v4M2 12h4M18 12h4" /></svg>;
    case 'suspension':
      return <svg {...props}><path d="M4 20h4M16 20h4M6 20v-4c0-2 1-3 3-3h6c2 0 3 1 3 3v4" /><path d="M6 13V8M18 13V8" /><path d="M6 8c0-3.314 2.686-6 6-6s6 2.686 6 6" /></svg>;
    case 'gear':
      return <svg {...props}><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 112.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" /></svg>;
    case 'cpu':
      return <svg {...props}><rect x="4" y="4" width="16" height="16" rx="2" /><rect x="9" y="9" width="6" height="6" /><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3" /></svg>;
    case 'bolt':
      return <svg {...props}><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" /></svg>;
    case 'snowflake':
      return <svg {...props}><path d="M12 2v20M17 7l-5 5-5-5M17 17l-5-5-5 5M2 12h20M7 7l5 5 5-5M7 17l5-5 5 5" /></svg>;
    case 'wheel':
      return <svg {...props}><circle cx="12" cy="12" r="10" /><circle cx="12" cy="12" r="3" /><path d="M12 2v7M12 15v7M2 12h7M15 12h7" /></svg>;
    case 'shield':
      return <svg {...props}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>;
    default:
      return <svg {...props}><circle cx="12" cy="12" r="10" /></svg>;
  }
}

/**
 * ServiceCard – Premium service card component
 */
export default function ServiceCard({ service, onBook }) {
  return (
    <div className="service-card" onClick={() => onBook && onBook(service.nombre)}>
      {service.destacado && <span className="service-card-badge">Popular</span>}

      <div className="service-card-icon">
        <ServiceIcon name={service.icon} />
      </div>

      <h3 className="service-card-title">{service.nombre}</h3>
      <p className="service-card-desc">{service.descripcion}</p>

      <div className="service-card-footer">
        <span className="service-card-price">{service.precio}</span>
        <span className="service-card-duration">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
          {service.duracion}
        </span>
      </div>
    </div>
  );
}
