import { useState, useEffect } from 'react';
import Fuse from 'fuse.js';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const API_BASE_URL = 'https://cars-morales-backend.onrender.com/api';

/* ───────────────────────── INLINE STYLE OBJECTS ───────────────────────── */
const styles = {
  page: {
    color: '#e2e8f0',
    padding: '1rem 1.5rem 3rem',
    fontFamily: "'Inter', 'Outfit', system-ui, sans-serif"
  },
  header: {
    maxWidth: '80rem',
    margin: '0 auto',
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '1rem',
    paddingBottom: '1.5rem',
    borderBottom: '1px solid #1e293b',
    marginBottom: '2rem'
  },
  headerLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem'
  },
  headerIcon: {
    width: '44px',
    height: '44px',
    borderRadius: '0.75rem',
    background: 'rgba(245,158,11,0.15)',
    border: '1px solid rgba(245,158,11,0.3)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '1.25rem'
  },
  headerTitle: {
    fontSize: '1.5rem',
    fontWeight: 700,
    color: '#f1f5f9',
    margin: 0,
    letterSpacing: '-0.02em'
  },
  headerBadge: {
    fontSize: '0.7rem',
    fontWeight: 600,
    padding: '0.25rem 0.75rem',
    borderRadius: '9999px',
    background: 'rgba(245,158,11,0.1)',
    border: '1px solid rgba(245,158,11,0.25)',
    color: '#fbbf24',
    marginLeft: '0.5rem'
  },
  headerSub: {
    fontSize: '0.75rem',
    color: '#64748b',
    margin: 0
  },
  headerActions: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    flexWrap: 'wrap'
  },
  btnPrimary: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.625rem 1.25rem',
    background: '#f59e0b',
    color: '#0f172a',
    fontWeight: 700,
    fontSize: '0.8rem',
    borderRadius: '0.75rem',
    border: 'none',
    cursor: 'pointer',
    boxShadow: '0 4px 14px rgba(245,158,11,0.25)',
    transition: 'background-color 0.2s'
  },
  btnSecondary: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.625rem 1rem',
    background: '#0f172a',
    color: '#cbd5e1',
    fontWeight: 600,
    fontSize: '0.8rem',
    borderRadius: '0.75rem',
    border: '1px solid #334155',
    cursor: 'pointer',
    transition: 'background-color 0.2s'
  },
  btnDanger: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.625rem 1rem',
    background: 'rgba(127,29,29,0.4)',
    color: '#fca5a5',
    fontWeight: 600,
    fontSize: '0.8rem',
    borderRadius: '0.75rem',
    border: '1px solid rgba(153,27,27,0.5)',
    cursor: 'pointer'
  },
  metricsRow: {
    maxWidth: '80rem',
    margin: '0 auto 2rem',
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '1.25rem'
  },
  metricCard: {
    background: '#0f172a',
    border: '1px solid #1e293b',
    borderRadius: '1rem',
    padding: '1.25rem 1.5rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  metricLabel: {
    fontSize: '0.75rem',
    color: '#64748b',
    fontWeight: 500,
    margin: 0
  },
  metricNumber: {
    fontSize: '2rem',
    fontWeight: 800,
    color: '#f1f5f9',
    margin: '0.25rem 0 0'
  },
  metricIcon: {
    width: '48px',
    height: '48px',
    borderRadius: '0.75rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '1.5rem'
  },
  tabRow: {
    maxWidth: '80rem',
    margin: '0 auto 1.5rem',
    display: 'flex',
    gap: '0.5rem',
    borderBottom: '2px solid #1e293b'
  },
  tabActive: {
    padding: '0.875rem 1.5rem',
    fontWeight: 700,
    fontSize: '0.875rem',
    background: '#0f172a',
    color: '#fbbf24',
    border: 'none',
    borderBottom: '3px solid #f59e0b',
    borderRadius: '0.75rem 0.75rem 0 0',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem'
  },
  tabInactive: {
    padding: '0.875rem 1.5rem',
    fontWeight: 600,
    fontSize: '0.875rem',
    background: 'transparent',
    color: '#64748b',
    border: 'none',
    borderBottom: '3px solid transparent',
    borderRadius: '0.75rem 0.75rem 0 0',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem'
  },
  contentArea: {
    maxWidth: '80rem',
    margin: '0 auto'
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: '0.8rem'
  },
  thRow: {
    background: '#020617',
    borderBottom: '1px solid #1e293b'
  },
  th: {
    padding: '0.875rem 1.25rem',
    fontWeight: 700,
    fontSize: '0.7rem',
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    textAlign: 'left'
  },
  td: {
    padding: '0.875rem 1.25rem',
    borderBottom: '1px solid rgba(30,41,59,0.5)',
    verticalAlign: 'middle'
  },
  tableCard: {
    background: '#0f172a',
    border: '1px solid #1e293b',
    borderRadius: '1rem',
    overflow: 'hidden',
    boxShadow: '0 10px 30px rgba(0,0,0,0.3)'
  },
  plateBadge: {
    display: 'inline-block',
    fontFamily: 'monospace',
    fontSize: '0.7rem',
    color: '#fbbf24',
    background: '#020617',
    border: '1px solid #1e293b',
    borderRadius: '0.375rem',
    padding: '0.2rem 0.5rem',
    marginTop: '0.25rem'
  },
  webBadge: {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    background: '#10b981',
    display: 'inline-block',
    marginRight: '0.35rem'
  },
  selectStatus: (status) => ({
    padding: '0.5rem 0.75rem',
    borderRadius: '0.75rem',
    fontSize: '0.75rem',
    fontWeight: 700,
    border: '1px solid',
    cursor: 'pointer',
    outline: 'none',
    background: status === 'Listo' ? 'rgba(6,78,59,0.7)' : status === 'Pintura' ? 'rgba(88,28,135,0.6)' : status === 'Hojalatería' ? 'rgba(30,58,138,0.6)' : 'rgba(120,53,15,0.6)',
    borderColor: status === 'Listo' ? '#10b981' : status === 'Pintura' ? '#a855f7' : status === 'Hojalatería' ? '#3b82f6' : '#f59e0b',
    color: status === 'Listo' ? '#6ee7b7' : status === 'Pintura' ? '#c084fc' : status === 'Hojalatería' ? '#93c5fd' : '#fcd34d'
  }),
  selectAppStatus: (status) => ({
    padding: '0.5rem 0.75rem',
    borderRadius: '0.75rem',
    fontSize: '0.75rem',
    fontWeight: 700,
    border: '1px solid',
    cursor: 'pointer',
    outline: 'none',
    background: status === 'COMPLETADA' ? 'rgba(6,78,59,0.7)' : status === 'CANCELADA' ? 'rgba(127,29,29,0.6)' : 'rgba(30,58,138,0.6)',
    borderColor: status === 'COMPLETADA' ? '#10b981' : status === 'CANCELADA' ? '#ef4444' : '#3b82f6',
    color: status === 'COMPLETADA' ? '#6ee7b7' : status === 'CANCELADA' ? '#fca5a5' : '#93c5fd'
  }),
  modalOverlay: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(2,6,23,0.85)',
    backdropFilter: 'blur(8px)',
    zIndex: 9999,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '1rem'
  },
  modalCard: {
    background: '#0f172a',
    border: '1px solid #1e293b',
    borderRadius: '1.25rem',
    padding: '2rem',
    width: '100%',
    maxWidth: '28rem',
    boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)',
    position: 'relative'
  },
  modalTitle: {
    fontSize: '1.25rem',
    fontWeight: 700,
    color: '#f1f5f9',
    marginBottom: '0.5rem'
  },
  modalSub: {
    fontSize: '0.75rem',
    color: '#64748b',
    marginBottom: '1.5rem'
  },
  formLabel: {
    display: 'block',
    fontSize: '0.75rem',
    fontWeight: 600,
    color: '#94a3b8',
    marginBottom: '0.375rem'
  },
  formInput: {
    width: '100%',
    backgroundColor: '#020617',
    border: '1px solid #334155',
    color: '#e2e8f0',
    borderRadius: '0.75rem',
    padding: '0.625rem 0.875rem',
    fontSize: '0.8rem',
    outline: 'none',
    boxSizing: 'border-box',
    marginBottom: '1rem'
  },
  formSelect: {
    width: '100%',
    backgroundColor: '#020617',
    border: '1px solid #334155',
    color: '#e2e8f0',
    borderRadius: '0.75rem',
    padding: '0.625rem 0.875rem',
    fontSize: '0.8rem',
    outline: 'none',
    boxSizing: 'border-box',
    marginBottom: '1rem',
    cursor: 'pointer'
  },
  checkboxRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.75rem 0',
    borderTop: '1px solid rgba(30,41,59,0.6)',
    borderBottom: '1px solid rgba(30,41,59,0.6)',
    marginBottom: '1rem'
  },
  modalFooter: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '0.75rem',
    paddingTop: '1rem',
    borderTop: '1px solid #1e293b',
    marginTop: '0.5rem'
  },
  btnSmallEdit: {
    padding: '0.375rem',
    background: 'transparent',
    border: 'none',
    color: '#fbbf24',
    cursor: 'pointer',
    borderRadius: '0.375rem',
    fontSize: '0.8rem'
  },
  btnSmallDelete: {
    padding: '0.5rem',
    background: 'rgba(127,29,29,0.2)',
    border: 'none',
    color: '#f87171',
    cursor: 'pointer',
    borderRadius: '0.75rem',
    fontSize: '0.8rem'
  },
  toast: {
    position: 'fixed',
    top: '1.5rem',
    right: '1.5rem',
    zIndex: 10000,
    maxWidth: '26rem',
    width: '100%',
    background: '#0f172a',
    border: '2px solid #10b981',
    borderRadius: '1rem',
    padding: '1.25rem',
    boxShadow: '0 20px 40px rgba(0,0,0,0.5)',
    color: '#f1f5f9',
    display: 'flex',
    alignItems: 'flex-start',
    gap: '1rem'
  },
  emptyRow: {
    padding: '2.5rem 1.25rem',
    textAlign: 'center',
    color: '#475569'
  }
};

/* ───────────────────────── COMPONENT ───────────────────────── */
export default function AdminDashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('workshop');
  const [appointments, setAppointments] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredVehicles, setFilteredVehicles] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(false);

  // Edit Quote
  const [editingVehicle, setEditingVehicle] = useState(null);
  const [tempQuote, setTempQuote] = useState('');
  const [showQuoteModal, setShowQuoteModal] = useState(false);

  // Add Vehicle
  const [newVehicle, setNewVehicle] = useState({
    model: '', plate: '', repairStatus: 'En diagnóstico',
    quoteDetails: '', fcmToken: '', userId: '', ownerName: '', isWebUser: false
  });
  const [showAddVehicleModal, setShowAddVehicleModal] = useState(false);
  const [creatingVehicle, setCreatingVehicle] = useState(false);
  const [addVehicleError, setAddVehicleError] = useState(null);

  // Toast
  const [notificationToast, setNotificationToast] = useState(null);

  useEffect(() => {
    if (!user || user.role !== 'ADMIN') { navigate('/login'); return; }
    fetchData();
  }, [user]);

  // Setup Fuse instance and compute filtered vehicles when vehicles or searchQuery change
  useEffect(() => {
    if (!vehicles || vehicles.length === 0) { setFilteredVehicles([]); return; }
    if (!searchQuery || searchQuery.trim().length < 2) { setFilteredVehicles(vehicles); return; }

    const options = {
      includeScore: true,
      threshold: 0.4,
      keys: [
        { name: 'model', weight: 0.6 },
        { name: 'plate', weight: 0.3 },
        { name: 'repairStatus', weight: 0.1 }
      ]
    };
    const fuse = new Fuse(vehicles, options);
    const res = fuse.search(searchQuery).map(r => r.item);
    setFilteredVehicles(res);
  }, [vehicles, searchQuery]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [resApp, resVeh, resCli] = await Promise.all([
        fetch(`${API_BASE_URL}/appointments`),
        fetch(`${API_BASE_URL}/vehicles`),
        fetch(`${API_BASE_URL}/auth/users`)
      ]);
      if (resApp.ok) {
        const rawApps = await resApp.json();
        const sorted = rawApps.sort((x, y) => {
          const xStatus = x.status || 'PENDIENTE';
          const yStatus = y.status || 'PENDIENTE';
          const xIsPending = xStatus === 'PENDIENTE';
          const yIsPending = yStatus === 'PENDIENTE';
          if (xIsPending && !yIsPending) return -1;
          if (!xIsPending && yIsPending) return 1;
          return new Date(x.date) - new Date(y.date);
        });
        setAppointments(sorted);
      }
      if (resVeh.ok) setVehicles(await resVeh.json());
      if (resCli.ok) setClients(await resCli.json());
    } catch (err) { console.error('Error fetching data:', err); }
    finally { setLoading(false); }
  };

  const handleAppointmentStatusChange = async (appId, newStatus) => {
    try {
      const res = await fetch(`${API_BASE_URL}/appointments/${appId}/status`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        fetchData();
      }
    } catch (err) { console.error('Error updating appointment status:', err); }
  };

  /* ───── Vehicle CRUD ───── */
  const handleCreateVehicle = async (e) => {
    e.preventDefault();
    setAddVehicleError(null);
    if (creatingVehicle) return; // prevent double submit

    // Client-side validations
    const model = (newVehicle.model || '').trim();
    const plate = (newVehicle.plate || '').trim();
    const plateRegex = /^[A-Z0-9-]{4,10}$/i;
    if (!model) { setAddVehicleError('El campo "Modelo" es obligatorio.'); return; }
    if (!plate) { setAddVehicleError('El campo "Placa" es obligatorio.'); return; }
    if (!plateRegex.test(plate)) { setAddVehicleError('La placa tiene un formato inválido.'); return; }
    if (newVehicle.isWebUser && !newVehicle.userId) { setAddVehicleError('Seleccione un cliente web.'); return; }
    if (!newVehicle.isWebUser && !newVehicle.ownerName) { setAddVehicleError('El nombre del propietario es obligatorio para clientes de paso.'); return; }

    // Prevent duplicate plate locally
    const exists = vehicles.find(v => v.plate && v.plate.toLowerCase() === plate.toLowerCase());
    if (exists) { setAddVehicleError('Ya existe un vehículo con esa placa.'); return; }

    setCreatingVehicle(true);
    try {
      const tokenToUse = newVehicle.fcmToken.trim() || 'fcm_token_smartwatch_demo_' + Math.floor(Math.random() * 100000);
      const payload = {
        model: model, plate: plate,
        repairStatus: newVehicle.repairStatus, quoteDetails: newVehicle.quoteDetails,
        fcmToken: tokenToUse,
        userId: newVehicle.isWebUser ? newVehicle.userId : null,
        ownerName: newVehicle.isWebUser ? '' : newVehicle.ownerName
      };
      const res = await fetch(`${API_BASE_URL}/vehicles`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        setShowAddVehicleModal(false);
        setNewVehicle({ model: '', plate: '', repairStatus: 'En diagnóstico', quoteDetails: '', fcmToken: '', userId: '', ownerName: '', isWebUser: false });
        fetchData();
      } else {
        const data = await res.json().catch(() => ({}));
        setAddVehicleError(data.message || 'Error al crear el vehículo.');
      }
    } catch (err) { console.error('Error creating vehicle:', err); setAddVehicleError('Error de red al crear el vehículo.'); }
    finally { setCreatingVehicle(false); }
  };

  const handleStatusChange = async (vehicleId, newStatus) => {
    try {
      const res = await fetch(`${API_BASE_URL}/vehicles/${vehicleId}/status`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ repairStatus: newStatus })
      });
      if (res.ok) {
        const updatedVeh = await res.json();
        setVehicles(prev => prev.map(v => v.id === vehicleId ? updatedVeh : v));
        if (newStatus === 'Listo' && updatedVeh.user) {
          setNotificationToast({
            title: '¡Push Notification Firebase Enviada!',
            message: `Notificación enviada al Smartwatch de ${updatedVeh.user.name}: "¡Tu auto está listo para recoger!"`,
            token: updatedVeh.fcmToken || 'token_smartwatch_demo',
            time: new Date().toLocaleTimeString()
          });
          setTimeout(() => setNotificationToast(null), 8000);
        }
      }
    } catch (err) { console.error('Error updating status:', err); }
  };

  const handleOpenQuoteModal = (veh) => {
    setEditingVehicle(veh);
    setTempQuote(veh.quoteDetails || '');
    setShowQuoteModal(true);
  };

  const handleSaveQuote = async (e) => {
    e.preventDefault();
    if (!editingVehicle) return;
    try {
      const res = await fetch(`${API_BASE_URL}/vehicles/${editingVehicle.id}/quote`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quoteDetails: tempQuote })
      });
      if (res.ok) {
        const updatedVeh = await res.json();
        setVehicles(prev => prev.map(v => v.id === editingVehicle.id ? updatedVeh : v));
        setShowQuoteModal(false);
        setEditingVehicle(null);
      }
    } catch (err) { console.error('Error saving quote:', err); }
  };

  const handleDeleteVehicle = async (id) => {
    if (!window.confirm('¿Estás seguro de eliminar este vehículo del taller?')) return;
    try {
      const res = await fetch(`${API_BASE_URL}/vehicles/${id}`, { method: 'DELETE' });
      if (res.ok) fetchData();
    } catch (err) { console.error('Error deleting vehicle:', err); }
  };

  const handleLogout = () => { logout(); navigate('/login'); };

  /* ───── RENDER ───── */
  return (
    <div style={styles.page}>

      {/* ─── Push Notification Toast ─── */}
      {notificationToast && (
        <div style={styles.toast}>
          <div style={{ padding: '0.625rem', background: 'rgba(16,185,129,0.15)', color: '#34d399', borderRadius: '0.75rem' }}>⌚</div>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#34d399' }}>
                🔔 {notificationToast.title}
              </span>
              <span style={{ fontSize: '0.6rem', color: '#475569' }}>{notificationToast.time}</span>
            </div>
            <p style={{ fontSize: '0.8rem', fontWeight: 600, color: '#f1f5f9', marginTop: '0.25rem' }}>{notificationToast.message}</p>
            <div style={{ marginTop: '0.5rem', paddingTop: '0.5rem', borderTop: '1px solid #1e293b', fontSize: '0.65rem', color: '#475569' }}>
              📱 FCM Token: {notificationToast.token}
            </div>
          </div>
        </div>
      )}

      {/* ─── Header ─── */}
      <header style={styles.header}>
        <div style={styles.headerLeft}>
          <div style={styles.headerIcon}>🔧</div>
          <div>
            <h1 style={styles.headerTitle}>
              Cars Morales <span style={styles.headerBadge}>Panel Administrador</span>
            </h1>
            <p style={styles.headerSub}>Administración de taller, cotizaciones y citas de clientes</p>
          </div>
        </div>

        <div style={styles.headerActions}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <input
              type="text"
              placeholder="Buscar vehículos por modelo, placa o estado"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ ...styles.formInput, width: '20rem', marginRight: '0.25rem' }}
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} style={{ ...styles.btnSecondary, padding: '0.5rem' }}>Limpiar</button>
            )}
          </div>
          {/* ★ BOTÓN PRINCIPAL DE CRUD — SIEMPRE VISIBLE ★ */}
          <button onClick={() => setShowAddVehicleModal(true)} style={styles.btnPrimary}
            onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#fbbf24'; }}
            onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#f59e0b'; }}>
            ➕ Nuevo Vehículo
          </button>
          <button onClick={fetchData} disabled={loading} style={styles.btnSecondary}>
            {loading ? '⏳' : '🔄'} Actualizar
          </button>
          <button onClick={handleLogout} style={styles.btnDanger}>
            🚪 Cerrar Sesión
          </button>
        </div>
      </header>

      {/* ─── Metrics ─── */}
      <div style={styles.metricsRow}>
        <div style={styles.metricCard}>
          <div>
            <p style={styles.metricLabel}>Citas Totales</p>
            <h3 style={styles.metricNumber}>{appointments.length}</h3>
          </div>
          <div style={{ ...styles.metricIcon, background: 'rgba(59,130,246,0.1)', color: '#60a5fa' }}>📅</div>
        </div>
        <div style={styles.metricCard}>
          <div>
            <p style={styles.metricLabel}>Vehículos en Taller</p>
            <h3 style={styles.metricNumber}>{vehicles.length}</h3>
          </div>
          <div style={{ ...styles.metricIcon, background: 'rgba(245,158,11,0.1)', color: '#fbbf24' }}>🚗</div>
        </div>
        <div style={styles.metricCard}>
          <div>
            <p style={styles.metricLabel}>Clientes Registrados</p>
            <h3 style={{ ...styles.metricNumber, color: '#818cf8' }}>{clients.filter(c => c.role === 'CLIENT').length}</h3>
          </div>
          <div style={{ ...styles.metricIcon, background: 'rgba(99,102,241,0.1)', color: '#818cf8' }}>👤</div>
        </div>
      </div>

      {/* ─── Tabs ─── */}
      <div style={styles.tabRow}>
        <button
          onClick={() => setActiveTab('workshop')}
          style={activeTab === 'workshop' ? styles.tabActive : styles.tabInactive}
        >
          🚗 Control del Taller ({vehicles.length})
        </button>
        <button
          onClick={() => setActiveTab('appointments')}
          style={activeTab === 'appointments' ? styles.tabActive : styles.tabInactive}
        >
          📅 Citas Recibidas ({appointments.length})
        </button>
      </div>

      {/* ─── TAB: Workshop ─── */}
      {activeTab === 'workshop' && (
        <div style={styles.contentArea}>
          <div style={{ marginBottom: '1rem' }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#f1f5f9', margin: 0 }}>🔧 Vehículos Ingresados</h2>
            <p style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.25rem' }}>Administra el estado de reparación y envía notificaciones a los clientes.</p>
          </div>

          <div style={styles.tableCard}>
            <div style={{ overflowX: 'auto' }}>
              <table style={styles.table}>
                <thead>
                  <tr style={styles.thRow}>
                    <th style={styles.th}>ID</th>
                    <th style={styles.th}>Vehículo / Placa</th>
                    <th style={styles.th}>Propietario / Cliente</th>
                    <th style={styles.th}>Cotización</th>
                    <th style={styles.th}>Estado del Trabajo</th>
                    <th style={{ ...styles.th, textAlign: 'center' }}>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredVehicles.length === 0 ? (
                    <tr><td colSpan="6" style={styles.emptyRow}>No hay vehículos ingresados. Haz clic en <strong>"Nuevo Vehículo"</strong> para registrar uno.</td></tr>
                  ) : (
                    filteredVehicles.map((v) => (
                      <tr key={v.id} style={{ transition: 'background 0.15s' }}
                          onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(30,41,59,0.4)'; }}
                          onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}>
                        <td style={{ ...styles.td, fontFamily: 'monospace', fontSize: '0.7rem', color: '#475569' }}>#{v.id}</td>
                        <td style={styles.td}>
                          <div style={{ fontWeight: 600, color: '#f1f5f9' }}>{v.model}</div>
                          <span style={styles.plateBadge}>{v.plate}</span>
                        </td>
                        <td style={{ ...styles.td, fontSize: '0.75rem' }}>
                          {v.user ? (
                            <div>
                              <span style={{ fontWeight: 600, color: '#e2e8f0' }}>
                                <span style={styles.webBadge}></span>
                                {v.user.name} (Web)
                              </span>
                              <span style={{ display: 'block', fontSize: '0.65rem', color: '#64748b', marginLeft: '0.65rem' }}>{v.user.email}</span>
                            </div>
                          ) : (
                            <div>
                              <span style={{ fontWeight: 600, color: '#cbd5e1' }}>{v.ownerName || 'Sin nombre'}</span>
                              <span style={{ display: 'block', fontSize: '0.65rem', color: '#475569', fontStyle: 'italic' }}>Cliente de Paso</span>
                            </div>
                          )}
                        </td>
                        <td style={{ ...styles.td, maxWidth: '200px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontStyle: 'italic', color: '#cbd5e1', fontSize: '0.75rem' }} title={v.quoteDetails}>
                              {v.quoteDetails || 'Sin cotización...'}
                            </span>
                            <button onClick={() => handleOpenQuoteModal(v)} style={styles.btnSmallEdit} title="Editar Cotización">✏️</button>
                          </div>
                        </td>
                        <td style={styles.td}>
                          <select
                            value={v.repairStatus}
                            onChange={(e) => handleStatusChange(v.id, e.target.value)}
                            style={styles.selectStatus(v.repairStatus)}
                          >
                            <option value="En diagnóstico">En diagnóstico</option>
                            <option value="Hojalatería">Hojalatería</option>
                            <option value="Pintura">Pintura</option>
                            <option value="Listo">Listo (FCM Push 🚀)</option>
                          </select>
                        </td>
                        <td style={{ ...styles.td, textAlign: 'center' }}>
                          <button onClick={() => handleDeleteVehicle(v.id)} style={styles.btnSmallDelete} title="Eliminar Vehículo">🗑️</button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ─── TAB: Appointments ─── */}
      {activeTab === 'appointments' && (
        <div style={styles.contentArea}>
          <div style={{ marginBottom: '1rem' }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#f1f5f9', margin: 0 }}>📅 Listado de Citas Recibidas</h2>
            <p style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.25rem' }}>Verifica los clientes agendados en la plataforma.</p>
          </div>

          <div style={styles.tableCard}>
            <div style={{ overflowX: 'auto' }}>
              <table style={styles.table}>
                <thead>
                  <tr style={styles.thRow}>
                    <th style={styles.th}>Fecha Cita</th>
                    <th style={styles.th}>Cliente</th>
                    <th style={styles.th}>Vehículo</th>
                    <th style={styles.th}>Falla / Motivo</th>
                    <th style={styles.th}>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.length === 0 ? (
                    <tr><td colSpan="5" style={styles.emptyRow}>No hay citas programadas en el sistema.</td></tr>
                  ) : (
                    appointments.map((a) => (
                      <tr key={a.id} style={{ transition: 'background 0.15s' }}
                          onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(30,41,59,0.4)'; }}
                          onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}>
                        <td style={{ ...styles.td, fontWeight: 600, color: '#fbbf24' }}>🕐 {a.date}</td>
                        <td style={{ ...styles.td, fontWeight: 600, color: '#f1f5f9' }}>
                          {a.clientName}
                          {a.user && <span style={{ display: 'block', fontSize: '0.65rem', color: '#64748b', fontWeight: 400 }}>{a.user.email}</span>}
                        </td>
                        <td style={{ ...styles.td, color: '#cbd5e1' }}>{a.vehicleDetails}</td>
                        <td style={{ ...styles.td, color: '#cbd5e1' }}>{a.issue}</td>
                        <td style={styles.td}>
                          <select
                            value={a.status || 'PENDIENTE'}
                            onChange={(e) => handleAppointmentStatusChange(a.id, e.target.value)}
                            style={styles.selectAppStatus(a.status || 'PENDIENTE')}
                          >
                            <option value="PENDIENTE">PENDIENTE 🕐</option>
                            <option value="COMPLETADA">COMPLETADA ✅</option>
                            <option value="CANCELADA">CANCELADA ❌</option>
                          </select>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ═══ MODAL: Editar Cotización ═══ */}
      {showQuoteModal && editingVehicle && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalCard}>
            <h3 style={styles.modalTitle}>Editar Cotización</h3>
            <p style={styles.modalSub}>Actualizar cotización para: {editingVehicle.model} ({editingVehicle.plate})</p>
            <form onSubmit={handleSaveQuote}>
              <label style={styles.formLabel}>Monto y Detalles del Servicio</label>
              <textarea
                value={tempQuote}
                onChange={(e) => setTempQuote(e.target.value)}
                placeholder="Ej. Afinación mayor de motor con cambio de bujías de platino y lavado de inyectores. Total: $3,200 MXN."
                rows={4}
                required
                style={{ ...styles.formInput, resize: 'vertical', minHeight: '80px' }}
              />
              <div style={styles.modalFooter}>
                <button type="button" onClick={() => setShowQuoteModal(false)} style={{ ...styles.btnSecondary, fontSize: '0.75rem' }}>Cancelar</button>
                <button type="submit" style={{ ...styles.btnPrimary, fontSize: '0.75rem' }}>Guardar Cotización</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ═══ MODAL: Registrar Nuevo Vehículo (CRUD) ═══ */}
      {showAddVehicleModal && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalCard}>
            <h3 style={styles.modalTitle}>🚗 Registrar Nuevo Vehículo</h3>
            <p style={styles.modalSub}>Ingresa los datos del vehículo para el taller</p>
            <form onSubmit={handleCreateVehicle}>
              {addVehicleError && (
                <div style={{ marginBottom: '1rem', padding: '0.75rem', borderRadius: '0.5rem', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.18)', color: '#f87171' }}>{addVehicleError}</div>
              )}
              <label style={styles.formLabel}>Modelo de Auto *</label>
              <input
                type="text" placeholder="Ej. Chevrolet Aveo 2020"
                value={newVehicle.model}
                onChange={(e) => setNewVehicle({...newVehicle, model: e.target.value})}
                style={styles.formInput} required
                disabled={creatingVehicle}
              />

              <label style={styles.formLabel}>Placa *</label>
              <input
                type="text" placeholder="Ej. UMX-2918"
                value={newVehicle.plate}
                onChange={(e) => setNewVehicle({...newVehicle, plate: e.target.value})}
                style={styles.formInput} required
                disabled={creatingVehicle}
              />

              {/* Toggle cliente registrado */}
              <div style={styles.checkboxRow}>
                <input
                  type="checkbox" id="isWebUser"
                  checked={newVehicle.isWebUser}
                  onChange={(e) => setNewVehicle({...newVehicle, isWebUser: e.target.checked})}
                  style={{ width: '16px', height: '16px', accentColor: '#f59e0b', cursor: 'pointer' }}
                  disabled={creatingVehicle}
                />
                <label htmlFor="isWebUser" style={{ fontSize: '0.8rem', fontWeight: 600, color: '#e2e8f0', cursor: 'pointer' }}>
                  ¿Cliente Registrado en Web?
                </label>
              </div>

              {newVehicle.isWebUser ? (
                <>
                  <label style={styles.formLabel}>Seleccionar Cliente Web</label>
                  <select
                    value={newVehicle.userId}
                    onChange={(e) => setNewVehicle({...newVehicle, userId: e.target.value})}
                    style={styles.formSelect}
                    required={newVehicle.isWebUser}
                    disabled={creatingVehicle}
                  >
                    <option value="">Selecciona un cliente</option>
                    {clients.filter(c => c.role === 'CLIENT').map(c => (
                      <option key={c.id} value={c.id}>{c.name} ({c.email})</option>
                    ))}
                  </select>
                </>
              ) : (
                <>
                  <label style={styles.formLabel}>Nombre del Propietario (Paso) *</label>
                  <input
                    type="text" placeholder="Ej. María Fernanda"
                    value={newVehicle.ownerName}
                    onChange={(e) => setNewVehicle({...newVehicle, ownerName: e.target.value})}
                    style={styles.formInput}
                    required={!newVehicle.isWebUser}
                    disabled={creatingVehicle}
                  />
                </>
              )}

              <label style={styles.formLabel}>Detalles de Cotización (Opcional)</label>
              <input
                type="text" placeholder="Ej. Presupuesto estimado: $2,500 MXN."
                value={newVehicle.quoteDetails}
                onChange={(e) => setNewVehicle({...newVehicle, quoteDetails: e.target.value})}
                style={styles.formInput}
                disabled={creatingVehicle}
              />

              <label style={styles.formLabel}>FCM Token Smartwatch (Opcional)</label>
              <input
                type="text" placeholder="fcm_token_smartwatch_demo_123"
                value={newVehicle.fcmToken}
                onChange={(e) => setNewVehicle({...newVehicle, fcmToken: e.target.value})}
                style={{ ...styles.formInput, fontFamily: 'monospace' }}
                disabled={creatingVehicle}
              />

              <div style={styles.modalFooter}>
                <button type="button" onClick={() => setShowAddVehicleModal(false)} style={{ ...styles.btnSecondary, fontSize: '0.75rem' }} disabled={creatingVehicle}>Cancelar</button>
                <button type="submit" style={{ ...styles.btnPrimary, fontSize: '0.75rem', cursor: creatingVehicle ? 'not-allowed' : 'pointer', opacity: creatingVehicle ? 0.7 : 1 }} disabled={creatingVehicle}>
                  {creatingVehicle ? 'Registrando...' : 'Registrar Vehículo'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
