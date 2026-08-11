import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, LayoutDashboard, Key, ClipboardList } from 'lucide-react';

/**
 * Navbar – Premium glassmorphism navbar dynamically displaying Auth state
 */
export default function Navbar({ onOpenBooking }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  
  const { user, logout } = useAuth();
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location]);

  const isActive = (path) => location.pathname === path;

  // Determine dashboard link based on role
  const getDashboardPath = () => {
    if (!user) return '/login';
    return user.role === 'ADMIN' ? '/admin' : '/client';
  };

  // Hide appointment booking button for ADMIN
  const showBookingBtn = !user || user.role !== 'ADMIN';

  return (
    <>
      <header className={`navbar ${scrolled ? 'scrolled' : ''}`}>
        <div className="navbar-inner flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="navbar-logo">
            <div className="navbar-logo-img-wrap">
              <div className="navbar-logo-glow" />
              <img
                src="/carslogo.jpg"
                alt="Cars Morales Querétaro"
                className="navbar-logo-img"
              />
            </div>
            <div className="navbar-logo-text">
              <span className="navbar-logo-name">Cars Morales</span>
              <span className="navbar-logo-sub text-[9px] block">Taller Automotriz • Qro</span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="navbar-links hidden md:flex items-center gap-6 text-sm">
            <Link to="/" className={`navbar-link ${isActive('/') ? 'active text-amber-400 font-semibold' : 'text-slate-300'}`}>
              Inicio
            </Link>
            <Link to="/servicios" className={`navbar-link ${isActive('/servicios') ? 'active text-amber-400 font-semibold' : 'text-slate-300'}`}>
              Servicios
            </Link>
            <Link to="/nosotros" className={`navbar-link ${isActive('/nosotros') ? 'active text-amber-400 font-semibold' : 'text-slate-300'}`}>
              Nosotros
            </Link>
            <Link to="/contacto" className={`navbar-link ${isActive('/contacto') ? 'active text-amber-400 font-semibold' : 'text-slate-300'}`}>
              Contacto
            </Link>

            {/* Dynamic Dashboard / Auth links */}
            {user ? (
              <Link 
                to={getDashboardPath()} 
                className={`navbar-link flex items-center gap-1.5 px-3 py-1 bg-slate-900 border border-slate-800 rounded-xl ${
                  isActive('/admin') || isActive('/client') ? 'text-amber-400 font-bold border-amber-500/40 bg-slate-900/80' : 'text-amber-300/90'
                }`}
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                {user.role === 'ADMIN' ? 'Panel Admin' : 'Mi Auto'}
              </Link>
            ) : (
              <Link 
                to="/login" 
                className={`navbar-link text-amber-300 hover:text-amber-200 ${isActive('/login') ? 'active' : ''}`}
              >
                Área Clientes 🔒
              </Link>
            )}
          </nav>

          {/* Actions */}
          <div className="navbar-actions flex items-center gap-4">
            {user && (
              <div className="hidden lg:flex items-center gap-3 text-xs text-slate-400 bg-slate-900/50 border border-slate-800/80 px-3.5 py-1.5 rounded-full font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
                <span>Sesión: <strong className="text-white">{user.name}</strong></span>
                <button 
                  onClick={logout}
                  className="text-red-400 hover:text-red-300 font-bold ml-1.5 flex items-center gap-1 cursor-pointer"
                  title="Cerrar sesión"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {showBookingBtn && (
              <button
                className="btn btn-primary btn-small navbar-cta flex items-center gap-2"
                onClick={onOpenBooking}
              >
                <ClipboardList className="w-4 h-4 shrink-0" />
                Agendar Cita
              </button>
            )}

            {/* Hamburger */}
            <button
              className={`hamburger ${mobileOpen ? 'open' : ''}`}
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Menú"
            >
              <span /><span /><span />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Overlay */}
      <div
        className={`mobile-menu-overlay ${mobileOpen ? 'open' : ''}`}
        onClick={() => setMobileOpen(false)}
      />

      {/* Mobile Drawer */}
      <nav className={`mobile-menu ${mobileOpen ? 'open' : ''} p-6 flex flex-col gap-5 bg-slate-900 border-l border-slate-800`}>
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <span className="font-bold text-white text-base">Menú</span>
          {user && (
            <span className="text-xs text-slate-400 font-medium">
              Hola, <strong className="text-amber-400">{user.name}</strong>
            </span>
          )}
        </div>

        <Link to="/" className="mobile-menu-link text-slate-200">Inicio</Link>
        <Link to="/servicios" className="mobile-menu-link text-slate-200">Servicios</Link>
        <Link to="/nosotros" className="mobile-menu-link text-slate-200">Nosotros</Link>
        <Link to="/contacto" className="mobile-menu-link text-slate-200">Contacto</Link>

        {user ? (
          <>
            <Link to={getDashboardPath()} className="mobile-menu-link text-amber-400 font-bold flex items-center gap-2">
              <LayoutDashboard className="w-4 h-4" />
              {user.role === 'ADMIN' ? 'Panel de Administración' : 'Seguimiento de Mi Vehículo'}
            </Link>
            <button 
              onClick={() => { setMobileOpen(false); logout(); }} 
              className="mobile-menu-link text-red-400 font-bold text-left flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              Cerrar Sesión
            </button>
          </>
        ) : (
          <Link to="/login" className="mobile-menu-link text-amber-400 font-bold flex items-center gap-2">
            <Key className="w-4 h-4" />
            Acceso Clientes / Gerente 🔒
          </Link>
        )}

        {showBookingBtn && (
          <button 
            className="btn btn-primary mt-4" 
            onClick={() => { setMobileOpen(false); onOpenBooking(); }}
          >
            Agendar Cita
          </button>
        )}
      </nav>
    </>
  );
}
