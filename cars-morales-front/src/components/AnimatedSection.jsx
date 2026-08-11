import { useState, useEffect, useRef } from 'react';

/**
 * AnimatedSection – Wrapper that animates children on scroll using IntersectionObserver
 */
export default function AnimatedSection({ children, className = '', delay = 0, threshold = 0.15, type = 'fade' }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(el);
        }
      },
      { threshold }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);

  const baseClass = type === 'scale' ? 'anim-scale-hidden' : 'anim-hidden';
  const visibleClass = type === 'scale' ? 'anim-scale-visible' : 'anim-visible';
  const delayClass = delay > 0 ? `anim-delay-${delay}` : '';

  return (
    <div
      ref={ref}
      className={`${baseClass} ${visible ? visibleClass : ''} ${delayClass} ${className}`}
    >
      {children}
    </div>
  );
}
