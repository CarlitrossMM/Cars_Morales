import { useState } from 'react';
import { Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AppointmentModal from './components/AppointmentModal';
import ScrollToTop from './components/ScrollToTop';

// Context
import { AuthProvider, useAuth } from './context/AuthContext';

// Pages
import HomePage from './pages/HomePage';
import ServicesPage from './pages/ServicesPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ClientDashboardPage from './pages/ClientDashboardPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import TerminosPage from './pages/TerminosPage';

// Simple Route Guard for Client Role
function ClientRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div style={{ padding: '2rem', textAlign: 'center', color: '#94a3b8', background: '#020617', minHeight: '100vh' }}>Cargando...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'CLIENT') return <Navigate to="/login" replace />;
  return children;
}

// Simple Route Guard for Admin Role
function AdminRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div style={{ padding: '2rem', textAlign: 'center', color: '#94a3b8', background: '#020617', minHeight: '100vh' }}>Cargando...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'ADMIN') return <Navigate to="/login" replace />;
  return children;
}

function AppContent() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [preselectedService, setPreselectedService] = useState('');
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleOpenBooking = (serviceName = '') => {
    if (!user) {
      navigate('/login', { state: { message: 'Debes iniciar sesión para agendar tu cita' } });
      return;
    }
    if (user.role === 'ADMIN') {
      return;
    }
    setPreselectedService(typeof serviceName === 'string' ? serviceName : '');
    setIsModalOpen(true);
  };

  // Rutas donde NO se muestra Navbar ni Footer (Auth pages standalone)
  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';

  // Rutas de dashboards protegidos que necesitan padding-top para no chocar con el navbar
  const isDashboardPage = location.pathname === '/admin' || location.pathname === '/client';

  return (
    <>
      <ScrollToTop />

      {/* NAVBAR: Solo se renderiza si NO es Auth page */}
      {!isAuthPage && <Navbar onOpenBooking={handleOpenBooking} />}

      {/* MAIN CONTENT */}
      {isAuthPage ? (
        /* Auth pages: Sin wrapper, el componente maneja su propio layout full-screen */
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Routes>
      ) : (
        /* Páginas normales: Con wrapper que aplica padding si es dashboard */
        <main style={isDashboardPage ? {
          paddingTop: '140px',
          paddingBottom: '3rem',
          minHeight: '100vh',
          background: '#020617'
        } : {
          minHeight: '70vh'
        }}>
          <Routes>
            <Route path="/" element={<HomePage onOpenBooking={handleOpenBooking} />} />
            <Route path="/servicios" element={<ServicesPage onOpenBooking={handleOpenBooking} />} />
            <Route path="/nosotros" element={<AboutPage />} />
            <Route path="/contacto" element={<ContactPage />} />
            <Route path="/terminos" element={<TerminosPage />} />
            
            {/* Protected Client Dashboard */}
            <Route 
              path="/client" 
              element={
                <ClientRoute>
                  <ClientDashboardPage />
                </ClientRoute>
              } 
            />
            
            {/* Protected Admin Dashboard */}
            <Route 
              path="/admin" 
              element={
                <AdminRoute>
                  <AdminDashboardPage />
                </AdminRoute>
              } 
            />

            {/* Fallbacks */}
            <Route path="/gerente" element={<Navigate to="/admin" replace />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      )}

      {/* FOOTER: Solo si NO es Auth page */}
      {!isAuthPage && <Footer onOpenBooking={handleOpenBooking} />}
      
      <AppointmentModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        preselectedService={preselectedService}
      />
    </>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
