import { useState, useEffect, useCallback } from 'react';
import Fuse from 'fuse.js';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const API_BASE_URL = 'https://cars-morales-backend.onrender.com/api';

const isReadyStatus = (status) => status === 'Listo' || status === 'READY';
const isPendingApprovalStatus = (status) => status === 'PENDING_ADMIN_APPROVAL';

/* ───────────────────────── INLINE STYLE OBJECTS ───────────────────────── */
const styles = {
  page: {
    color: '#e2e8f0',
    padding: '1.5rem 2rem 4rem',
    fontFamily: "'Inter', 'Outfit', system-ui, sans-serif"
  },
  header: {
    maxWidth: '82rem',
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
    margin: '0.25rem 0 0'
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
  btnSuccess: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.4rem',
    padding: '0.6rem 1.1rem',
    background: '#10b981',
    color: '#020617',
    fontWeight: 700,
    fontSize: '0.8rem',
    borderRadius: '0.75rem',
    border: 'none',
    cursor: 'pointer'
  },
  btnSecondary: {
    display: 'inline-flex',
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
    display: 'inline-flex',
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
  alertBanner: {
    maxWidth: '82rem',
    margin: '0 auto 1.5rem',
    background: 'rgba(245,158,11,0.1)',
    border: '1px solid rgba(245,158,11,0.45)',
    borderRadius: '1rem',
    padding: '1rem 1.25rem',
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '1rem'
  },
  metricsRow: {
    maxWidth: '82rem',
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
    maxWidth: '82rem',
    margin: '0 auto 1.5rem',
    display: 'flex',
    flexWrap: 'wrap',
    gap: '0.5rem',
    borderBottom: '2px solid #1e293b'
  },
  tabActive: {
    padding: '0.875rem 1.25rem',
    fontWeight: 700,
    fontSize: '0.85rem',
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
    padding: '0.875rem 1.25rem',
    fontWeight: 600,
    fontSize: '0.85rem',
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
    maxWidth: '82rem',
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
    padding: '0.95rem 1.25rem',
    fontWeight: 700,
    fontSize: '0.7rem',
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    textAlign: 'left'
  },
  td: {
    padding: '0.95rem 1.25rem',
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
  roleBadge: (role) => ({
    padding: '0.25rem 0.65rem',
    borderRadius: '9999px',
    fontSize: '0.7rem',
    fontWeight: 700,
    border: '1px solid',
    background:
      role === 'ADMIN'
        ? 'rgba(245,158,11,0.12)'
        : role === 'MECHANIC'
        ? 'rgba(59,130,246,0.12)'
        : 'rgba(16,185,129,0.12)',
    borderColor:
      role === 'ADMIN' ? '#f59e0b' : role === 'MECHANIC' ? '#3b82f6' : '#10b981',
    color:
      role === 'ADMIN' ? '#fbbf24' : role === 'MECHANIC' ? '#93c5fd' : '#6ee7b7'
  }),
  selectStatus: (status) => {
    const ready = isReadyStatus(status);
    const pending = isPendingApprovalStatus(status);
    return {
      padding: '0.5rem 0.75rem',
      borderRadius: '0.75rem',
      fontSize: '0.75rem',
      fontWeight: 700,
      border: '1px solid',
      cursor: 'pointer',
      outline: 'none',
      background: ready
        ? 'rgba(6,78,59,0.7)'
        : pending
        ? 'rgba(217,119,6,0.35)'
        : status === 'Pintura'
        ? 'rgba(88,28,135,0.6)'
        : status === 'Hojalatería'
        ? 'rgba(30,58,138,0.6)'
        : 'rgba(120,53,15,0.6)',
      borderColor: ready ? '#10b981' : pending ? '#f59e0b' : status === 'Pintura' ? '#a855f7' : status === 'Hojalatería' ? '#3b82f6' : '#f59e0b',
      color: ready ? '#6ee7b7' : pending ? '#fde68a' : status === 'Pintura' ? '#c084fc' : status === 'Hojalatería' ? '#93c5fd' : '#fcd34d'
    };
  },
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
    padding: '1.5rem'
  },
  modalCard: {
    background: '#0f172a',
    border: '1px solid #1e293b',
    borderRadius: '1.25rem',
    padding: '2rem',
    width: '100%',
    maxWidth: '30rem',
    maxHeight: '90vh',
    overflowY: 'auto',
    boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)',
    position: 'relative'
  },
  modalTitle: {
    fontSize: '1.25rem',
    fontWeight: 700,
    color: '#f1f5f9',
    margin: '0 0 0.5rem'
  },
  modalSub: {
    fontSize: '0.75rem',
    color: '#64748b',
    margin: '0 0 1.5rem'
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
    padding: '0.375rem 0.5rem',
    background: 'rgba(245,158,11,0.1)',
    border: '1px solid rgba(245,158,11,0.25)',
    color: '#fbbf24',
    cursor: 'pointer',
    borderRadius: '0.5rem',
    fontSize: '0.75rem'
  },
  btnSmallDelete: {
    padding: '0.45rem 0.65rem',
    background: 'rgba(127,29,29,0.2)',
    border: '1px solid rgba(239,68,68,0.25)',
    color: '#f87171',
    cursor: 'pointer',
    borderRadius: '0.5rem',
    fontSize: '0.75rem'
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
  },
  validationCard: {
    background: '#0f172a',
    border: '1px solid rgba(245,158,11,0.35)',
    borderRadius: '1.25rem',
    padding: '1.5rem',
    marginBottom: '1.25rem',
    boxShadow: '0 10px 25px rgba(0,0,0,0.3)'
  }
};

export default function AdminDashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('workshop');
  const [appointments, setAppointments] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredVehicles, setFilteredVehicles] = useState([]);
  const [users, setUsers] = useState([]);
  const [adminNotifications, setAdminNotifications] = useState([]);
  const [emergencies, setEmergencies] = useState([]);
  const [loading, setLoading] = useState(false);

  // Evidencias por vehículo (cargadas bajo demanda y para bandeja de validación)
  const [evidencesByVehicle, setEvidencesByVehicle] = useState({});
  const [evidenceModalVehicle, setEvidenceModalVehicle] = useState(null);
  const [uploadingEvidence, setUploadingEvidence] = useState(false);
  const [newEvidenceDesc, setNewEvidenceDesc] = useState('');
  const [newEvidenceTipo, setNewEvidenceTipo] = useState('REPARACION');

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

  // CRUD Users Modal
  const [showUserModal, setShowUserModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [userForm, setUserForm] = useState({ name: '', email: '', password: '', role: 'CLIENT' });
  const [userFormError, setUserFormError] = useState('');
  const [savingUser, setSavingUser] = useState(false);

  // Reject / Return approval modal
  const [rejectVehicleTarget, setRejectVehicleTarget] = useState(null);
  const [rejectNotes, setRejectNotes] = useState('');
  const [rejectReturnStatus, setRejectReturnStatus] = useState('En diagnóstico');

  // Toast
  const [notificationToast, setNotificationToast] = useState(null);
  const [processingApprovalId, setProcessingApprovalId] = useState(null);

  const showToast = (title, message, token = '') => {
    setNotificationToast({
      title,
      message,
      token,
      time: new Date().toLocaleTimeString()
    });
    setTimeout(() => setNotificationToast(null), 7000);
  };

  const loadEvidencesForVehicle = useCallback(async (vehicleId) => {
    try {
      const res = await fetch(`${API_BASE_URL}/vehicles/${vehicleId}/evidences`);
      if (res.ok) {
        const list = await res.json();
        setEvidencesByVehicle((prev) => ({ ...prev, [vehicleId]: list }));
        return list;
      }
    } catch (err) {
      console.error('Error loading evidences:', err);
    }
    return [];
  }, []);

  const fetchData = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const [resApp, resVeh, resUsers, resNotif, resEmerg] = await Promise.all([
        fetch(`${API_BASE_URL}/appointments`),
        fetch(`${API_BASE_URL}/vehicles`),
        fetch(`${API_BASE_URL}/admin/users?requesterId=${user.id}`),
        fetch(`${API_BASE_URL}/admin/notifications`),
        fetch(`${API_BASE_URL}/assistance/emergencies`)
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

      if (resVeh.ok) {
        const vehData = await resVeh.json();
        setVehicles(vehData);
        const pendingList = vehData.filter((v) => isPendingApprovalStatus(v.repairStatus));
        if (pendingList.length > 0) {
          Promise.all(pendingList.map((v) => loadEvidencesForVehicle(v.id)));
        }
      }

      if (resUsers.ok) {
        setUsers(await resUsers.json());
      } else {
        const fallbackUsers = await fetch(`${API_BASE_URL}/auth/users`);
        if (fallbackUsers.ok) setUsers(await fallbackUsers.json());
      }

      if (resNotif.ok) setAdminNotifications(await resNotif.json());
      if (resEmerg.ok) setEmergencies(await resEmerg.json());
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  }, [user?.id, loadEvidencesForVehicle]);

  useEffect(() => {
    if (!user || user.role !== 'ADMIN') {
      navigate('/login');
      return;
    }
    fetchData();
    const interval = setInterval(fetchData, 25000);
    return () => clearInterval(interval);
  }, [user, navigate, fetchData]);

  useEffect(() => {
    if (!vehicles || vehicles.length === 0) {
      setFilteredVehicles([]);
      return;
    }
    if (!searchQuery || searchQuery.trim().length < 2) {
      setFilteredVehicles(vehicles);
      return;
    }

    const options = {
      includeScore: true,
      threshold: 0.4,
      keys: [
        { name: 'model', weight: 0.5 },
        { name: 'plate', weight: 0.3 },
        { name: 'ownerName', weight: 0.1 },
        { name: 'repairStatus', weight: 0.1 }
      ]
    };
    const fuse = new Fuse(vehicles, options);
    setFilteredVehicles(fuse.search(searchQuery).map((r) => r.item));
  }, [vehicles, searchQuery]);

  const pendingValidations = vehicles.filter((v) => isPendingApprovalStatus(v.repairStatus));
  const unreadAdminAlerts = adminNotifications.filter((n) => !n.read);

  /* ───── Appointments ───── */
  const handleAppointmentStatusChange = async (appId, newStatus) => {
    try {
      const res = await fetch(`${API_BASE_URL}/appointments/${appId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) fetchData();
    } catch (err) {
      console.error('Error updating appointment status:', err);
    }
  };

  /* ───── Vehicle CRUD & Validation ───── */
  const handleCreateVehicle = async (e) => {
    e.preventDefault();
    setAddVehicleError(null);
    if (creatingVehicle) return;

    const model = (newVehicle.model || '').trim();
    const plate = (newVehicle.plate || '').trim().toUpperCase();
    const plateRegex = /^[A-Z0-9-]{4,12}$/i;
    if (!model) { setAddVehicleError('El campo "Modelo" es obligatorio.'); return; }
    if (!plate) { setAddVehicleError('El campo "Placa" es obligatorio.'); return; }
    if (!plateRegex.test(plate)) { setAddVehicleError('La placa tiene un formato inválido.'); return; }
    if (newVehicle.isWebUser && !newVehicle.userId) { setAddVehicleError('Seleccione un cliente web.'); return; }
    if (!newVehicle.isWebUser && !newVehicle.ownerName) { setAddVehicleError('El nombre del propietario es obligatorio.'); return; }

    const exists = vehicles.find((v) => v.plate && v.plate.toLowerCase() === plate.toLowerCase());
    if (exists) { setAddVehicleError('Ya existe un vehículo con esa placa.'); return; }

    setCreatingVehicle(true);
    try {
      const tokenToUse = newVehicle.fcmToken.trim() || 'fcm_token_smartwatch_demo_' + Math.floor(Math.random() * 100000);
      const payload = {
        model,
        plate,
        repairStatus: newVehicle.repairStatus,
        quoteDetails: newVehicle.quoteDetails,
        fcmToken: tokenToUse,
        userId: newVehicle.isWebUser ? newVehicle.userId : null,
        ownerName: newVehicle.isWebUser ? '' : newVehicle.ownerName
      };
      const res = await fetch(`${API_BASE_URL}/vehicles`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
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
    } catch (err) {
      setAddVehicleError('Error de red al crear el vehículo.');
    } finally {
      setCreatingVehicle(false);
    }
  };

  const handleStatusChange = async (vehicleId, newStatus) => {
    try {
      const res = await fetch(`${API_BASE_URL}/vehicles/${vehicleId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          repairStatus: newStatus,
          actorRole: 'ADMIN',
          actorName: user?.name || 'Administrador'
        })
      });
      if (res.ok) {
        const updatedVeh = await res.json();
        setVehicles((prev) => prev.map((v) => (v.id === vehicleId ? updatedVeh : v)));
        if (isReadyStatus(updatedVeh.repairStatus) && updatedVeh.user) {
          showToast(
            '¡Push Notification Firebase Enviada!',
            `Notificación enviada al Cliente y Smartwatch de ${updatedVeh.user.name}: "¡Tu auto está listo para recoger!"`,
            updatedVeh.fcmToken || updatedVeh.user.fcmToken || ''
          );
        }
      }
    } catch (err) {
      console.error('Error updating status:', err);
    }
  };

  const handleApproveReady = async (vehicle) => {
    if (processingApprovalId) return;
    setProcessingApprovalId(vehicle.id);
    try {
      const res = await fetch(`${API_BASE_URL}/vehicles/${vehicle.id}/approve-ready`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminId: user.id, adminName: user.name })
      });
      if (res.ok) {
        const updatedVeh = await res.json();
        setVehicles((prev) => prev.map((v) => (v.id === vehicle.id ? updatedVeh : v)));
        showToast(
          '¡Entrega Validada y Aprobada!',
          updatedVeh.user
            ? `Se notificó al Cliente (${updatedVeh.user.name}) y su Smartwatch que ${updatedVeh.model} (${updatedVeh.plate}) está listo.`
            : `${updatedVeh.model} (${updatedVeh.plate}) marcado como Listo para entrega.`,
          updatedVeh.user?.fcmToken || updatedVeh.fcmToken || ''
        );
        fetchData();
      }
    } catch (err) {
      console.error('Error approving vehicle:', err);
    } finally {
      setProcessingApprovalId(null);
    }
  };

  const handleRejectApproval = async (e) => {
    e.preventDefault();
    if (!rejectVehicleTarget) return;
    try {
      const res = await fetch(`${API_BASE_URL}/vehicles/${rejectVehicleTarget.id}/reject-approval`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ returnStatus: rejectReturnStatus, notes: rejectNotes })
      });
      if (res.ok) {
        setRejectVehicleTarget(null);
        setRejectNotes('');
        fetchData();
        showToast('Vehículo devuelto al taller', 'El mecánico verá la observación para completar la revisión.');
      }
    } catch (err) {
      console.error('Error rejecting approval:', err);
    }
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
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quoteDetails: tempQuote })
      });
      if (res.ok) {
        const updatedVeh = await res.json();
        setVehicles((prev) => prev.map((v) => (v.id === editingVehicle.id ? updatedVeh : v)));
        setShowQuoteModal(false);
        setEditingVehicle(null);
      }
    } catch (err) {
      console.error('Error saving quote:', err);
    }
  };

  const handleDeleteVehicle = async (id) => {
    if (!window.confirm('¿Estás seguro de eliminar este vehículo del taller?')) return;
    try {
      const res = await fetch(`${API_BASE_URL}/vehicles/${id}`, { method: 'DELETE' });
      if (res.ok) fetchData();
    } catch (err) {
      console.error('Error deleting vehicle:', err);
    }
  };

  /* ───── Evidences Modal Handlers ───── */
  const handleOpenEvidenceModal = async (veh) => {
    setEvidenceModalVehicle(veh);
    await loadEvidencesForVehicle(veh.id);
  };

  const handleUploadWebEvidence = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !evidenceModalVehicle) return;
    setUploadingEvidence(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('tipo', newEvidenceTipo);
      if (newEvidenceDesc.trim()) formData.append('description', newEvidenceDesc.trim());
      formData.append('uploadedBy', user.name);

      const res = await fetch(`${API_BASE_URL}/vehicles/${evidenceModalVehicle.id}/evidences`, {
        method: 'POST',
        body: formData
      });
      if (res.ok) {
        setNewEvidenceDesc('');
        await loadEvidencesForVehicle(evidenceModalVehicle.id);
      }
    } catch (err) {
      console.error('Error uploading evidence:', err);
    } finally {
      setUploadingEvidence(false);
      e.target.value = '';
    }
  };

  const handleDeleteEvidence = async (vehicleId, evidenceId) => {
    if (!window.confirm('¿Eliminar esta fotografía de evidencia?')) return;
    try {
      const res = await fetch(`${API_BASE_URL}/vehicles/${vehicleId}/evidences/${evidenceId}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        await loadEvidencesForVehicle(vehicleId);
      }
    } catch (err) {
      console.error('Error deleting evidence:', err);
    }
  };

  /* ───── Users CRUD Handlers ───── */
  const openCreateUserModal = () => {
    setEditingUser(null);
    setUserForm({ name: '', email: '', password: '', role: 'CLIENT' });
    setUserFormError('');
    setShowUserModal(true);
  };

  const openEditUserModal = (u) => {
    setEditingUser(u);
    setUserForm({ name: u.name, email: u.email, password: '', role: u.role || 'CLIENT' });
    setUserFormError('');
    setShowUserModal(true);
  };

  const handleSaveUser = async (e) => {
    e.preventDefault();
    setUserFormError('');
    if (savingUser) return;

    if (!userForm.name.trim() || !userForm.email.trim()) {
      setUserFormError('Nombre y correo son obligatorios.');
      return;
    }
    if (!editingUser && !userForm.password) {
      setUserFormError('La contraseña es requerida al crear un usuario.');
      return;
    }

    setSavingUser(true);
    try {
      const url = editingUser
        ? `${API_BASE_URL}/admin/users/${editingUser.id}?requesterId=${user.id}`
        : `${API_BASE_URL}/admin/users?requesterId=${user.id}`;
      const method = editingUser ? 'PUT' : 'POST';

      const payload = {
        name: userForm.name.trim(),
        email: userForm.email.trim(),
        role: userForm.role
      };
      if (userForm.password) payload.password = userForm.password;

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || 'No se pudo guardar el usuario.');
      }

      setShowUserModal(false);
      await fetchData();
      showToast(
        editingUser ? 'Usuario actualizado' : 'Usuario creado',
        `Cuenta de ${payload.name} (${payload.role}) guardada correctamente.`
      );
    } catch (err) {
      setUserFormError(err.message || 'Error al guardar usuario.');
    } finally {
      setSavingUser(false);
    }
  };

  const handleQuickRoleChange = async (targetUser, newRole) => {
    if (targetUser.id === user.id && newRole !== 'ADMIN') {
      alert('No puedes degradar tu propio rol de Administrador en sesión.');
      return;
    }
    try {
      const res = await fetch(`${API_BASE_URL}/admin/users/${targetUser.id}/role?requesterId=${user.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: newRole })
      });
      if (res.ok) {
        const updated = await res.json();
        setUsers((prev) => prev.map((u) => (u.id === targetUser.id ? updated : u)));
      } else {
        const err = await res.json().catch(() => ({}));
        alert(err.message || 'No se pudo cambiar el rol.');
      }
    } catch (err) {
      console.error('Error changing user role:', err);
    }
  };

  const handleDeleteUser = async (targetUser) => {
    if (targetUser.id === user.id) {
      alert('No puedes eliminar tu propia cuenta de Administrador en sesión.');
      return;
    }
    if (!window.confirm(`¿Eliminar permanentemente al usuario "${targetUser.name}" (${targetUser.email})?`)) return;

    try {
      const res = await fetch(`${API_BASE_URL}/admin/users/${targetUser.id}?requesterId=${user.id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        await fetchData();
        showToast('Usuario eliminado', `${targetUser.email} fue eliminado del sistema.`);
      } else {
        const err = await res.json().catch(() => ({}));
        alert(err.message || 'No se pudo eliminar al usuario.');
      }
    } catch (err) {
      console.error('Error deleting user:', err);
    }
  };

  const handleMarkNotificationsRead = async () => {
    try {
      await fetch(`${API_BASE_URL}/admin/notifications/read-all`, { method: 'PUT' });
      fetchData();
    } catch (err) {
      console.error('Error marking notifications read:', err);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div style={styles.page}>
      {notificationToast && (
        <div style={styles.toast}>
          <div style={{ padding: '0.625rem', background: 'rgba(16,185,129,0.15)', color: '#34d399', borderRadius: '0.75rem' }}>🔔</div>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#34d399' }}>
                {notificationToast.title}
              </span>
              <span style={{ fontSize: '0.6rem', color: '#475569' }}>{notificationToast.time}</span>
            </div>
            <p style={{ fontSize: '0.8rem', fontWeight: 600, color: '#f1f5f9', marginTop: '0.25rem' }}>{notificationToast.message}</p>
            {notificationToast.token && (
              <div style={{ marginTop: '0.5rem', paddingTop: '0.5rem', borderTop: '1px solid #1e293b', fontSize: '0.65rem', color: '#475569' }}>
                📱 FCM Token: {notificationToast.token}
              </div>
            )}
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
            <p style={styles.headerSub}>Administración de taller, validaciones, usuarios, evidencias y citas</p>
          </div>
        </div>

        <div style={styles.headerActions}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <input
              type="text"
              placeholder="Buscar vehículos por modelo, placa o estado"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ ...styles.formInput, width: '18rem', marginBottom: 0 }}
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} style={{ ...styles.btnSecondary, padding: '0.5rem 0.75rem' }}>Limpiar</button>
            )}
          </div>
          <button
            onClick={() => setShowAddVehicleModal(true)}
            style={styles.btnPrimary}
            onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#fbbf24'; }}
            onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#f59e0b'; }}
          >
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

      {/* ─── Alerta de Validación Pendiente (Mecánico -> Admin) ─── */}
      {(pendingValidations.length > 0 || unreadAdminAlerts.length > 0) && (
        <div style={styles.alertBanner}>
          <div>
            <strong style={{ color: '#fbbf24', fontSize: '0.9rem' }}>
              🔔 {pendingValidations.length} vehículo(s) esperando validación de calidad
            </strong>
            <p style={{ margin: '0.25rem 0 0', fontSize: '0.78rem', color: '#e2e8f0' }}>
              Los mecánicos han finalizado reparaciones. Revisa las fotografías y aprueba la entrega para notificar al cliente y su Smartwatch.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button onClick={() => setActiveTab('validations')} style={styles.btnPrimary}>
              ✅ Ir a Validaciones ({pendingValidations.length})
            </button>
            {unreadAdminAlerts.length > 0 && (
              <button onClick={handleMarkNotificationsRead} style={styles.btnSecondary}>
                Marcar alertas leídas
              </button>
            )}
          </div>
        </div>
      )}

      {/* ─── Metrics ─── */}
      <div style={styles.metricsRow}>
        <div style={styles.metricCard}>
          <div>
            <p style={styles.metricLabel}>Por Validar (Admin)</p>
            <h3 style={{ ...styles.metricNumber, color: '#fbbf24' }}>{pendingValidations.length}</h3>
          </div>
          <div style={{ ...styles.metricIcon, background: 'rgba(245,158,11,0.12)', color: '#fbbf24' }}>🛡️</div>
        </div>
        <div style={styles.metricCard}>
          <div>
            <p style={styles.metricLabel}>Vehículos en Taller</p>
            <h3 style={styles.metricNumber}>{vehicles.length}</h3>
          </div>
          <div style={{ ...styles.metricIcon, background: 'rgba(16,185,129,0.1)', color: '#34d399' }}>🚗</div>
        </div>
        <div style={styles.metricCard}>
          <div>
            <p style={styles.metricLabel}>Citas Totales</p>
            <h3 style={styles.metricNumber}>{appointments.length}</h3>
          </div>
          <div style={{ ...styles.metricIcon, background: 'rgba(59,130,246,0.1)', color: '#60a5fa' }}>📅</div>
        </div>
        <div style={styles.metricCard}>
          <div>
            <p style={styles.metricLabel}>Usuarios Totales</p>
            <h3 style={{ ...styles.metricNumber, color: '#818cf8' }}>{users.length}</h3>
          </div>
          <div style={{ ...styles.metricIcon, background: 'rgba(99,102,241,0.1)', color: '#818cf8' }}>👥</div>
        </div>
      </div>

      {/* ─── Tabs ─── */}
      <div style={styles.tabRow}>
        <button onClick={() => setActiveTab('workshop')} style={activeTab === 'workshop' ? styles.tabActive : styles.tabInactive}>
          🚗 Control del Taller ({vehicles.length})
        </button>
        <button onClick={() => setActiveTab('validations')} style={activeTab === 'validations' ? styles.tabActive : styles.tabInactive}>
          ✅ Validaciones Pendientes ({pendingValidations.length})
        </button>
        <button onClick={() => setActiveTab('appointments')} style={activeTab === 'appointments' ? styles.tabActive : styles.tabInactive}>
          📅 Citas Recibidas ({appointments.length})
        </button>
        <button onClick={() => setActiveTab('users')} style={activeTab === 'users' ? styles.tabActive : styles.tabInactive}>
          👥 Usuarios y Roles ({users.length})
        </button>
        <button onClick={() => setActiveTab('emergencies')} style={activeTab === 'emergencies' ? styles.tabActive : styles.tabInactive}>
          🚨 Auxilio Vial ({emergencies.length})
        </button>
      </div>

      {/* ─── TAB: Workshop ─── */}
      {activeTab === 'workshop' && (
        <div style={styles.contentArea}>
          <div style={{ marginBottom: '1rem' }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#f1f5f9', margin: 0 }}>🔧 Vehículos Ingresados</h2>
            <p style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.25rem' }}>Administra estados, cotizaciones y evidencias fotográficas.</p>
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
                    <th style={styles.th}>Evidencias</th>
                    <th style={styles.th}>Estado del Trabajo</th>
                    <th style={{ ...styles.th, textAlign: 'center' }}>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredVehicles.length === 0 ? (
                    <tr><td colSpan="7" style={styles.emptyRow}>No hay vehículos ingresados. Haz clic en <strong>"Nuevo Vehículo"</strong> para registrar uno.</td></tr>
                  ) : (
                    filteredVehicles.map((v) => (
                      <tr
                        key={v.id}
                        style={{ transition: 'background 0.15s' }}
                        onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(30,41,59,0.4)'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                      >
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
                          <button onClick={() => handleOpenEvidenceModal(v)} style={styles.btnSmallEdit}>
                            📸 Ver / Subir
                          </button>
                        </td>
                        <td style={styles.td}>
                          {isPendingApprovalStatus(v.repairStatus) ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                              <span style={{ ...styles.selectStatus('PENDING_ADMIN_APPROVAL'), display: 'inline-block', textAlign: 'center' }}>
                                🛡️ Listo - Por validar
                              </span>
                              <button onClick={() => handleApproveReady(v)} style={{ ...styles.btnSuccess, padding: '0.35rem 0.65rem', fontSize: '0.7rem' }}>
                                ✅ Validar y Aprobar
                              </button>
                            </div>
                          ) : (
                            <select
                              value={v.repairStatus === 'READY' ? 'READY' : v.repairStatus}
                              onChange={(e) => handleStatusChange(v.id, e.target.value)}
                              style={styles.selectStatus(v.repairStatus)}
                            >
                              <option value="En diagnóstico">En diagnóstico</option>
                              <option value="Hojalatería">Hojalatería</option>
                              <option value="Pintura">Pintura</option>
                              <option value="Reparando">Reparando</option>
                              <option value="READY">Listo para entrega (FCM 🚀)</option>
                              {v.repairStatus === 'Listo' && <option value="Listo">Listo (FCM Push 🚀)</option>}
                            </select>
                          )}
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

      {/* ─── TAB: Validaciones Pendientes (Mecánico -> Admin) ─── */}
      {activeTab === 'validations' && (
        <div style={styles.contentArea}>
          <div style={{ marginBottom: '1rem' }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#f1f5f9', margin: 0 }}>🛡️ Bandeja de Validación y Aprobación de Entrega</h2>
            <p style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.25rem' }}>
              Revisa las fotografías de evidencia y notas del mecánico. El cliente y su Smartwatch solo serán notificados al aprobar la entrega.
            </p>
          </div>

          {pendingValidations.length === 0 ? (
            <div style={{ ...styles.tableCard, ...styles.emptyRow }}>
              No hay vehículos pendientes de validación en este momento.
            </div>
          ) : (
            pendingValidations.map((v) => {
              const photos = evidencesByVehicle[v.id] || [];
              return (
                <div key={v.id} style={styles.validationCard}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', marginBottom: '1rem' }}>
                    <div>
                      <span style={{ ...styles.plateBadge, marginTop: 0, marginRight: '0.5rem' }}>{v.plate}</span>
                      <span style={{ fontSize: '0.75rem', color: '#fbbf24', fontWeight: 700 }}>• Listo - Por validar</span>
                      <h3 style={{ margin: '0.5rem 0 0.25rem', color: '#ffffff', fontSize: '1.15rem' }}>{v.model}</h3>
                      <p style={{ margin: 0, fontSize: '0.8rem', color: '#94a3b8' }}>
                        Cliente: {v.user ? `${v.user.name} (${v.user.email})` : v.ownerName || 'Cliente de paso'}
                      </p>
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
                      <button
                        onClick={() => handleApproveReady(v)}
                        disabled={processingApprovalId === v.id}
                        style={styles.btnSuccess}
                      >
                        {processingApprovalId === v.id ? '⏳ Aprobando...' : '✅ Validar y Aprobar Entrega'}
                      </button>
                      <button
                        onClick={() => { setRejectVehicleTarget(v); setRejectNotes(''); setRejectReturnStatus('En diagnóstico'); }}
                        style={styles.btnDanger}
                      >
                        ↩️ Devolver a Taller
                      </button>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
                    <div style={{ background: '#020617', padding: '0.875rem', borderRadius: '0.75rem', border: '1px solid #1e293b' }}>
                      <div style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.3rem' }}>Notas del Mecánico</div>
                      <div style={{ fontSize: '0.8rem', color: '#e2e8f0' }}>{v.repairNotes || 'Sin observaciones adicionales.'}</div>
                    </div>
                    <div style={{ background: '#020617', padding: '0.875rem', borderRadius: '0.75rem', border: '1px solid #1e293b' }}>
                      <div style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.3rem' }}>Cotización</div>
                      <div style={{ fontSize: '0.8rem', color: '#e2e8f0' }}>{v.quoteDetails || 'Sin cotización registrada.'}</div>
                    </div>
                  </div>

                  <div>
                    <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#94a3b8', marginBottom: '0.5rem' }}>
                      📸 Evidencias Fotográficas Adjuntas ({photos.length})
                    </div>
                    {photos.length === 0 ? (
                      <div style={{ fontSize: '0.8rem', color: '#f87171', fontStyle: 'italic' }}>
                        No se encontraron fotografías adjuntas para este vehículo.
                      </div>
                    ) : (
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '0.75rem' }}>
                        {photos.map((ev) => (
                          <div key={ev.id} style={{ background: '#020617', border: '1px solid #334155', borderRadius: '0.75rem', overflow: 'hidden' }}>
                            <img
                              src={`${API_BASE_URL}/evidence/${ev.id}/image`}
                              alt={ev.description || ev.tipo}
                              style={{ width: '100%', height: '110px', objectFit: 'cover', display: 'block', cursor: 'pointer' }}
                              onClick={() => handleOpenEvidenceModal(v)}
                            />
                            <div style={{ padding: '0.4rem 0.5rem', fontSize: '0.68rem', color: '#cbd5e1' }}>
                              <div style={{ fontWeight: 700, color: '#fbbf24' }}>{ev.tipo}</div>
                              {ev.description && <div style={{ color: '#94a3b8' }}>{ev.description}</div>}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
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
                      <tr
                        key={a.id}
                        style={{ transition: 'background 0.15s' }}
                        onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(30,41,59,0.4)'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                      >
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

      {/* ─── TAB: CRUD Usuarios y Roles ─── */}
      {activeTab === 'users' && (
        <div style={styles.contentArea}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
            <div>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#f1f5f9', margin: 0 }}>👥 Gestión de Usuarios y Roles</h2>
              <p style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.25rem' }}>Crea cuentas, asigna roles (CLIENT, MECHANIC, ADMIN) y administra accesos.</p>
            </div>
            <button onClick={openCreateUserModal} style={styles.btnPrimary}>
              ➕ Nuevo Usuario
            </button>
          </div>

          <div style={styles.tableCard}>
            <div style={{ overflowX: 'auto' }}>
              <table style={styles.table}>
                <thead>
                  <tr style={styles.thRow}>
                    <th style={styles.th}>ID</th>
                    <th style={styles.th}>Nombre</th>
                    <th style={styles.th}>Correo Electrónico</th>
                    <th style={styles.th}>Rol Asignado</th>
                    <th style={styles.th}>PIN Wearable</th>
                    <th style={{ ...styles.th, textAlign: 'center' }}>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {users.length === 0 ? (
                    <tr><td colSpan="6" style={styles.emptyRow}>No hay usuarios registrados.</td></tr>
                  ) : (
                    users.map((u) => {
                      const isSelf = u.id === user.id;
                      return (
                        <tr key={u.id}>
                          <td style={{ ...styles.td, fontFamily: 'monospace', fontSize: '0.72rem', color: '#64748b' }}>#{u.id}</td>
                          <td style={{ ...styles.td, fontWeight: 600, color: '#f8fafc' }}>
                            {u.name} {isSelf && <span style={{ fontSize: '0.68rem', color: '#fbbf24' }}>(Tú)</span>}
                          </td>
                          <td style={{ ...styles.td, color: '#cbd5e1' }}>{u.email}</td>
                          <td style={styles.td}>
                            <select
                              value={u.role || 'CLIENT'}
                              onChange={(e) => handleQuickRoleChange(u, e.target.value)}
                              disabled={isSelf}
                              style={{
                                ...styles.roleBadge(u.role),
                                cursor: isSelf ? 'not-allowed' : 'pointer',
                                outline: 'none'
                              }}
                            >
                              <option value="CLIENT" style={{ background: '#020617', color: '#e2e8f0' }}>CLIENT</option>
                              <option value="MECHANIC" style={{ background: '#020617', color: '#e2e8f0' }}>MECHANIC</option>
                              <option value="ADMIN" style={{ background: '#020617', color: '#e2e8f0' }}>ADMIN</option>
                            </select>
                          </td>
                          <td style={{ ...styles.td, fontFamily: 'monospace', color: '#fbbf24' }}>{u.wearablePin || '—'}</td>
                          <td style={{ ...styles.td, textAlign: 'center' }}>
                            <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                              <button onClick={() => openEditUserModal(u)} style={styles.btnSmallEdit} title="Editar Usuario">
                                ✏️ Editar
                              </button>
                              <button
                                onClick={() => handleDeleteUser(u)}
                                disabled={isSelf}
                                style={{
                                  ...styles.btnSmallDelete,
                                  opacity: isSelf ? 0.35 : 1,
                                  cursor: isSelf ? 'not-allowed' : 'pointer'
                                }}
                                title={isSelf ? 'No puedes eliminar tu propia sesión' : 'Eliminar Usuario'}
                              >
                                🗑️
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ─── TAB: Emergencias Viales ─── */}
      {activeTab === 'emergencies' && (
        <div style={styles.contentArea}>
          <div style={{ marginBottom: '1rem' }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#f1f5f9', margin: 0 }}>🚨 Solicitudes de Auxilio Vial (GPS)</h2>
            <p style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.25rem' }}>Coordenadas reales enviadas desde la app móvil por clientes varados.</p>
          </div>

          <div style={styles.tableCard}>
            <div style={{ overflowX: 'auto' }}>
              <table style={styles.table}>
                <thead>
                  <tr style={styles.thRow}>
                    <th style={styles.th}>Fecha / Hora</th>
                    <th style={styles.th}>Cliente</th>
                    <th style={styles.th}>Coordenadas GPS</th>
                    <th style={styles.th}>Estado</th>
                    <th style={styles.th}>Mapa</th>
                  </tr>
                </thead>
                <tbody>
                  {emergencies.length === 0 ? (
                    <tr><td colSpan="5" style={styles.emptyRow}>No hay solicitudes de auxilio vial registradas.</td></tr>
                  ) : (
                    emergencies.map((em) => (
                      <tr key={em.id}>
                        <td style={{ ...styles.td, color: '#fbbf24' }}>{new Date(em.timestamp).toLocaleString()}</td>
                        <td style={{ ...styles.td, fontWeight: 600 }}>{em.userName || 'Cliente'}</td>
                        <td style={{ ...styles.td, fontFamily: 'monospace' }}>{em.latitude?.toFixed(6)}, {em.longitude?.toFixed(6)}</td>
                        <td style={styles.td}><span style={styles.roleBadge('ADMIN')}>{em.status}</span></td>
                        <td style={styles.td}>
                          <a href={em.mapsUrl} target="_blank" rel="noreferrer" style={{ color: '#60a5fa', fontWeight: 600 }}>
                            Abrir en Google Maps ↗
                          </a>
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

      {/* ═══ MODAL: Evidencias Fotográficas ═══ */}
      {evidenceModalVehicle && (
        <div style={styles.modalOverlay} onClick={() => setEvidenceModalVehicle(null)}>
          <div style={{ ...styles.modalCard, maxWidth: '42rem' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <div>
                <h3 style={styles.modalTitle}>📸 Evidencias: {evidenceModalVehicle.model}</h3>
                <p style={{ ...styles.modalSub, marginBottom: 0 }}>Placa: {evidenceModalVehicle.plate}</p>
              </div>
              <button onClick={() => setEvidenceModalVehicle(null)} style={styles.btnSecondary}>Cerrar ✕</button>
            </div>

            <div style={{ background: '#020617', padding: '1rem', borderRadius: '0.875rem', border: '1px solid #1e293b', marginBottom: '1rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label style={styles.formLabel}>Tipo de Evidencia</label>
                  <select value={newEvidenceTipo} onChange={(e) => setNewEvidenceTipo(e.target.value)} style={{ ...styles.formSelect, marginBottom: 0 }}>
                    <option value="RECEPCION_DANOS">Recepción / Daños</option>
                    <option value="REPARACION">Proceso de Reparación</option>
                    <option value="ENTREGA">Entrega Final</option>
                  </select>
                </div>
                <div>
                  <label style={styles.formLabel}>Descripción (Opcional)</label>
                  <input
                    type="text"
                    placeholder="Ej. Pintura de cofre terminada"
                    value={newEvidenceDesc}
                    onChange={(e) => setNewEvidenceDesc(e.target.value)}
                    style={{ ...styles.formInput, marginBottom: 0 }}
                  />
                </div>
              </div>
              <div style={{ marginTop: '0.75rem' }}>
                <label style={{ ...styles.btnPrimary, display: 'inline-flex', cursor: uploadingEvidence ? 'wait' : 'pointer' }}>
                  {uploadingEvidence ? '⏳ Subiendo foto...' : '📤 Adjuntar Fotografía'}
                  <input type="file" accept="image/*" onChange={handleUploadWebEvidence} disabled={uploadingEvidence} style={{ display: 'none' }} />
                </label>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '0.875rem' }}>
              {(evidencesByVehicle[evidenceModalVehicle.id] || []).length === 0 ? (
                <p style={{ color: '#64748b', fontSize: '0.85rem', gridColumn: '1 / -1', textAlign: 'center', padding: '1.5rem 0' }}>
                  No hay fotografías guardadas en la base de datos para este vehículo.
                </p>
              ) : (
                (evidencesByVehicle[evidenceModalVehicle.id] || []).map((ev) => (
                  <div key={ev.id} style={{ background: '#020617', border: '1px solid #334155', borderRadius: '0.75rem', overflow: 'hidden' }}>
                    <img
                      src={`${API_BASE_URL}/evidence/${ev.id}/image`}
                      alt={ev.description || ev.tipo}
                      style={{ width: '100%', height: '130px', objectFit: 'cover', display: 'block' }}
                    />
                    <div style={{ padding: '0.5rem', fontSize: '0.72rem' }}>
                      <div style={{ color: '#fbbf24', fontWeight: 700 }}>{ev.tipo}</div>
                      {ev.description && <div style={{ color: '#cbd5e1', marginTop: '0.2rem' }}>{ev.description}</div>}
                      {ev.uploadedBy && <div style={{ color: '#64748b', marginTop: '0.2rem' }}>Por: {ev.uploadedBy}</div>}
                      <button
                        onClick={() => handleDeleteEvidence(evidenceModalVehicle.id, ev.id)}
                        style={{ ...styles.btnSmallDelete, marginTop: '0.4rem', width: '100%' }}
                      >
                        🗑️ Eliminar
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* ═══ MODAL: Devolver a Taller ═══ */}
      {rejectVehicleTarget && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalCard}>
            <h3 style={styles.modalTitle}>↩️ Devolver a Taller</h3>
            <p style={styles.modalSub}>{rejectVehicleTarget.model} ({rejectVehicleTarget.plate})</p>
            <form onSubmit={handleRejectApproval}>
              <label style={styles.formLabel}>Regresar al estado</label>
              <select value={rejectReturnStatus} onChange={(e) => setRejectReturnStatus(e.target.value)} style={styles.formSelect}>
                <option value="En diagnóstico">En diagnóstico</option>
                <option value="Hojalatería">Hojalatería</option>
                <option value="Pintura">Pintura</option>
                <option value="Reparando">Reparando</option>
              </select>
              <label style={styles.formLabel}>Motivo / Detalle pendiente para el mecánico</label>
              <textarea
                rows={3}
                value={rejectNotes}
                onChange={(e) => setRejectNotes(e.target.value)}
                placeholder="Ej. Falta pulir fascia delantera y adjuntar foto final."
                required
                style={{ ...styles.formInput, resize: 'vertical' }}
              />
              <div style={styles.modalFooter}>
                <button type="button" onClick={() => setRejectVehicleTarget(null)} style={styles.btnSecondary}>Cancelar</button>
                <button type="submit" style={styles.btnDanger}>Confirmar Devolución</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ═══ MODAL: Crear / Editar Usuario ═══ */}
      {showUserModal && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalCard}>
            <h3 style={styles.modalTitle}>{editingUser ? '✏️ Editar Usuario' : '➕ Nuevo Usuario'}</h3>
            <p style={styles.modalSub}>Asigna credenciales y rol operativo dentro de Cars Morales.</p>
            <form onSubmit={handleSaveUser}>
              {userFormError && (
                <div style={{ marginBottom: '1rem', padding: '0.75rem', borderRadius: '0.5rem', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)', color: '#f87171', fontSize: '0.8rem' }}>
                  {userFormError}
                </div>
              )}
              <label style={styles.formLabel}>Nombre Completo *</label>
              <input
                type="text"
                value={userForm.name}
                onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
                placeholder="Ej. Ing. Roberto Morales"
                required
                style={styles.formInput}
              />

              <label style={styles.formLabel}>Correo Electrónico *</label>
              <input
                type="email"
                value={userForm.email}
                onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                placeholder="usuario@carsmorales.com"
                required
                style={styles.formInput}
              />

              <label style={styles.formLabel}>
                {editingUser ? 'Nueva Contraseña (dejar vacío para mantener la actual)' : 'Contraseña *'}
              </label>
              <input
                type="password"
                value={userForm.password}
                onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                placeholder="••••••••"
                required={!editingUser}
                style={styles.formInput}
              />

              <label style={styles.formLabel}>Rol del Usuario *</label>
              <select
                value={userForm.role}
                onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
                disabled={editingUser?.id === user.id}
                style={styles.formSelect}
              >
                <option value="CLIENT">CLIENT (Cliente)</option>
                <option value="MECHANIC">MECHANIC (Mecánico de Taller)</option>
                <option value="ADMIN">ADMIN (Administrador)</option>
              </select>

              <div style={styles.modalFooter}>
                <button type="button" onClick={() => setShowUserModal(false)} style={styles.btnSecondary} disabled={savingUser}>Cancelar</button>
                <button type="submit" style={styles.btnPrimary} disabled={savingUser}>
                  {savingUser ? 'Guardando...' : 'Guardar Usuario'}
                </button>
              </div>
            </form>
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
              <label style={styles.formLabel}>Modelo de Auto / Moto *</label>
              <input
                type="text"
                placeholder="Ej. Chevrolet Aveo 2020"
                value={newVehicle.model}
                onChange={(e) => setNewVehicle({ ...newVehicle, model: e.target.value })}
                style={styles.formInput}
                required
                disabled={creatingVehicle}
              />

              <label style={styles.formLabel}>Placa *</label>
              <input
                type="text"
                placeholder="Ej. QRO-123-A o H3A44S"
                value={newVehicle.plate}
                onChange={(e) => setNewVehicle({ ...newVehicle, plate: e.target.value.toUpperCase() })}
                style={styles.formInput}
                required
                disabled={creatingVehicle}
              />

              <div style={styles.checkboxRow}>
                <input
                  type="checkbox"
                  id="isWebUser"
                  checked={newVehicle.isWebUser}
                  onChange={(e) => setNewVehicle({ ...newVehicle, isWebUser: e.target.checked })}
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
                    onChange={(e) => setNewVehicle({ ...newVehicle, userId: e.target.value })}
                    style={styles.formSelect}
                    required={newVehicle.isWebUser}
                    disabled={creatingVehicle}
                  >
                    <option value="">Selecciona un cliente</option>
                    {users.filter((c) => c.role === 'CLIENT').map((c) => (
                      <option key={c.id} value={c.id}>{c.name} ({c.email})</option>
                    ))}
                  </select>
                </>
              ) : (
                <>
                  <label style={styles.formLabel}>Nombre del Propietario (Paso) *</label>
                  <input
                    type="text"
                    placeholder="Ej. María Fernanda"
                    value={newVehicle.ownerName}
                    onChange={(e) => setNewVehicle({ ...newVehicle, ownerName: e.target.value })}
                    style={styles.formInput}
                    required={!newVehicle.isWebUser}
                    disabled={creatingVehicle}
                  />
                </>
              )}

              <label style={styles.formLabel}>Detalles de Cotización (Opcional)</label>
              <input
                type="text"
                placeholder="Ej. Presupuesto estimado: $2,500 MXN."
                value={newVehicle.quoteDetails}
                onChange={(e) => setNewVehicle({ ...newVehicle, quoteDetails: e.target.value })}
                style={styles.formInput}
                disabled={creatingVehicle}
              />

              <label style={styles.formLabel}>FCM Token Smartwatch (Opcional)</label>
              <input
                type="text"
                placeholder="fcm_token_smartwatch_demo_123"
                value={newVehicle.fcmToken}
                onChange={(e) => setNewVehicle({ ...newVehicle, fcmToken: e.target.value })}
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
