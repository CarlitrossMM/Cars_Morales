import { useState, useEffect } from 'react';

/**
 * CounterStats – Animated number counters with IntersectionObserver trigger
 */

const statsData = [
  { value: 15, suffix: '+', label: 'Años de Experiencia' },
  { value: 4800, suffix: '+', label: 'Vehículos Atendidos' },
  { value: 17, suffix: '', label: 'Servicios Disponibles' },
  { value: 98, suffix: '%', label: 'Clientes Satisfechos' },
];

function AnimatedNumber({ target, suffix, duration = 2000, trigger }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!trigger) return;
    let start = 0;
    const increment = target / (duration / 16);
    const timer = setInterval(() => {
      start += increment;
      if (start >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [trigger, target, duration]);

  const formatted = target >= 1000
    ? count.toLocaleString('es-MX')
    : count;

  return <>{formatted}{suffix}</>;
}

export default function CounterStats() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = document.getElementById('stats-section');
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="stats-section" id="stats-section">
      <div className="container">
        <div className="stats-grid">
          {statsData.map((stat, i) => (
            <div key={i} className="stat-card">
              <div className="stat-number">
                <AnimatedNumber target={stat.value} suffix={stat.suffix} trigger={visible} />
              </div>
              <div className="stat-label">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
