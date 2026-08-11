import { useState, useEffect } from 'react';
import { testimonials } from '../data/testimonials';

/**
 * TestimonialCarousel – Auto-rotating testimonial cards
 */
export default function TestimonialCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);

  // How many cards visible depends on viewport — we use CSS for responsive sizing
  // and just translate the carousel
  const totalSlides = testimonials.length;

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % totalSlides);
    }, 5000);
    return () => clearInterval(timer);
  }, [totalSlides]);

  const StarIcon = () => (
    <svg viewBox="0 0 24 24" fill="currentColor" stroke="none">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );

  return (
    <div>
      <div className="testimonials-track">
        <div
          className="testimonials-carousel"
          style={{ transform: `translateX(-${activeIndex * (100 / 3)}%)` }}
        >
          {/* Duplicate for infinite feel */}
          {[...testimonials, ...testimonials].map((t, i) => (
            <div key={`${t.id}-${i}`} className="testimonial-card">
              <div className="testimonial-header">
                <div className="testimonial-avatar">{t.iniciales}</div>
                <div className="testimonial-info">
                  <div className="testimonial-name">{t.nombre}</div>
                  <div className="testimonial-vehicle">{t.vehiculo}</div>
                </div>
              </div>

              <div className="testimonial-stars">
                {Array.from({ length: t.rating }).map((_, j) => (
                  <StarIcon key={j} />
                ))}
              </div>

              <p className="testimonial-text">"{t.texto}"</p>

              <span className="testimonial-service">{t.servicio}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="testimonials-nav">
        {testimonials.map((_, i) => (
          <button
            key={i}
            className={`testimonials-dot ${i === activeIndex ? 'active' : ''}`}
            onClick={() => setActiveIndex(i)}
            aria-label={`Ir al testimonio ${i + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
