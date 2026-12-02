import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const API_BASE_URL = 'https://cars-morales-backend.onrender.com/api';

const isReadyStatus = (status) => status === 'Listo' || status === 'READY';
const isPendingApprovalStatus = (status) => status === 'PENDING_ADMIN_APPROVAL';

const formatStatusLabel = (status) => {
  if (isReadyStatus(status)) return '¡Listo para entrega! 🚗✨';
  if (isPendingApprovalStatus(status)) return 'En revisión final de calidad';
  return status;
};

/* ───────────────────────── INLINE STYLE OBJECTS ───────────────────────── */
const styles = {
  page: {
    color: '#e2e8f0',
    padding: '1.5rem 2rem 4rem',
    fontFamily: "'Inter', 'Outfit', system-ui, sans-serif"
  },
  header: {
    maxWidth: '75rem',
    margin: '0 auto 2.5rem',
    display: 'flex',
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '1.25rem',
    paddingBottom: '1.5rem',
    borderBottom: '1px solid #1e293b'
  },
  headerLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.875rem'
  },
  headerIcon: {
    width: '48px',
    height: '48px',
    borderRadius: '1rem',
    background: 'rgba(245,158,11,0.12)',
    border: '1px solid rgba(245,158,11,0.25)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '1.5rem'
  },
  headerTitle: {
    fontSize: '1.625rem',
    fontWeight: 850,
    color: '#ffffff',
    margin: 0,
    letterSpacing: '-0.02em'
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
  btnAction: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.625rem 1.125rem',
    background: '#0f172a',
    color: '#cbd5e1',
    fontWeight: 600,
    fontSize: '0.8rem',
    borderRadius: '0.75rem',
    border: '1px solid #334155',
    cursor: 'pointer',
    transition: 'background 0.2s'
  },
  btnDanger: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.625rem 1.125rem',
    background: 'rgba(127,29,29,0.3)',
    color: '#fca5a5',
    fontWeight: 600,
    fontSize: '0.8rem',
    borderRadius: '0.75rem',
    border: '1px solid rgba(153,27,27,0.4)',
    cursor: 'pointer'
  },
  main: {
    maxWidth: '75rem',
    margin: '0 auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '2.5rem'
  },
  sectionTitle: {
    fontSize: '1.25rem',
    fontWeight: 700,
    color: '#ffffff',
    margin: '0 0 1.25rem',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem'
  },
  sectionIcon: {
    color: '#fbbf24'
  },
  pinCard: {
    background: 'linear-gradient(135deg, rgba(15,23,42,1) 0%, rgba(30,41,59,0.8) 100%)',
    border: '2px solid #f59e0b',
    borderRadius: '1.5rem',
    padding: '2rem 2.5rem',
    boxShadow: '0 0 40px rgba(245,158,11,0.08), 0 15px 30px rgba(0,0,0,0.4)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    position: 'relative',
    overflow: 'hidden'
  },
  pinGlow: {
    position: 'absolute',
    top: '-50%',
    left: '50%',
    transform: 'translateX(-50%)',
    width: '300px',
    height: '300px',
    background: 'radial-gradient(circle, rgba(245,158,11,0.06) 0%, transparent 70%)',
    pointerEvents: 'none'
  },
  pinHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    marginBottom: '1rem',
    position: 'relative',
    zIndex: 1
  },
  pinWatch: {
    width: '48px',
    height: '48px',
    borderRadius: '1rem',
    background: 'rgba(245,158,11,0.12)',
    border: '1px solid rgba(245,158,11,0.3)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '1.5rem'
  },
  pinTitle: {
    fontSize: '1.1rem',
    fontWeight: 700,
    color: '#fbbf24',
    margin: 0
  },
  pinSubtitle: {
    fontSize: '0.75rem',
    color: '#94a3b8',
    margin: 0
  },
  pinDigits: {
    fontSize: '3.5rem',
    fontFamily: "'Courier New', 'Fira Code', monospace",
    fontWeight: 900,
    letterSpacing: '0.5em',
    color: '#ffffff',
    textShadow: '0 0 20px rgba(245,158,11,0.3)',
    margin: '1rem 0 0.5rem',
    padding: '0.75rem 1.5rem',
    background: '#020617',
    border: '1px solid #1e293b',
    borderRadius: '1rem',
    position: 'relative',
    zIndex: 1,
    userSelect: 'all'
  },
  pinInstruction: {
    fontSize: '0.8rem',
    color: '#64748b',
    lineHeight: 1.5,
    maxWidth: '22rem',
    margin: '0.75rem 0 0',
    position: 'relative',
    zIndex: 1
  },
  vehiclesGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
    gap: '1.5rem'
  },
  vehicleCard: {
    background: '#0f172a',
    border: '1px solid #1e293b',
    borderRadius: '1.25rem',
    padding: '1.5rem',
    boxShadow: '0 10px 25px rgba(0,0,0,0.35)',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
    transition: 'transform 0.2s, border-color 0.2s'
  },
  cardTop: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: '1rem'
  },
  modelName: {
    fontSize: '1.15rem',
    fontWeight: 700,
    color: '#ffffff',
    margin: 0
  },
  plateBadge: {
    display: 'inline-block',
    fontFamily: 'monospace',
    fontSize: '0.75rem',
    fontWeight: 700,
    color: '#f59e0b',
    background: '#020617',
    border: '1px solid #1e293b',
    borderRadius: '0.5rem',
    padding: '0.3rem 0.625rem',
    marginTop: '0.5rem'
  },
  statusBadge: (status) => {
    const ready = isReadyStatus(status);
    const pending = isPendingApprovalStatus(status);
    return {
      padding: '0.4rem 0.75rem',
      borderRadius: '0.75rem',
      fontSize: '0.7rem',
      fontWeight: 700,
      border: '1px solid',
      whiteSpace: 'nowrap',
      background: ready
        ? 'rgba(16,185,129,0.1)'
        : pending
        ? 'rgba(59,130,246,0.12)'
        : status === 'Pintura'
        ? 'rgba(168,85,247,0.1)'
        : status === 'Hojalatería'
        ? 'rgba(59,130,246,0.1)'
        : 'rgba(245,158,11,0.1)',
      borderColor: ready ? '#10b981' : pending ? '#60a5fa' : status === 'Pintura' ? '#a855f7' : status === 'Hojalatería' ? '#3b82f6' : '#f59e0b',
      color: ready ? '#34d399' : pending ? '#93c5fd' : status === 'Pintura' ? '#c084fc' : status === 'Hojalatería' ? '#60a5fa' : '#fbbf24'
    };
  },
  quoteSection: {
    background: '#020617',
    border: '1px solid #1e293b',
    borderRadius: '1rem',
    padding: '1rem'
  },
  quoteTitle: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.4rem',
    fontSize: '0.7rem',
    fontWeight: 700,
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    marginBottom: '0.5rem'
  },
  quoteText: {
    fontSize: '0.825rem',
    color: '#cbd5e1',
    lineHeight: 1.5,
    margin: 0,
    whiteSpace: 'pre-line'
  },
  evidenceGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(84px, 1fr))',
    gap: '0.625rem',
    marginTop: '0.5rem'
  },
  evidenceThumbBtn: {
    padding: 0,
    border: '1px solid #334155',
    borderRadius: '0.625rem',
    overflow: 'hidden',
    background: '#020617',
    cursor: 'pointer',
    height: '76px'
  },
  evidenceThumbImg: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    display: 'block'
  },
  tableCard: {
    background: '#0f172a',
    border: '1px solid #1e293b',
    borderRadius: '1.25rem',
    overflow: 'hidden',
    boxShadow: '0 10px 25px rgba(0,0,0,0.3)'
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
    padding: '1rem 1.25rem',
    fontWeight: 700,
    fontSize: '0.7rem',
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    textAlign: 'left'
  },
  td: {
    padding: '1rem 1.25rem',
    borderBottom: '1px solid rgba(30,41,59,0.5)',
    verticalAlign: 'middle'
  },
  appStatusBadge: (status) => ({
    padding: '0.3rem 0.625rem',
    borderRadius: '9999px',
    fontSize: '0.7rem',
    fontWeight: 700,
    border: '1px solid',
    display: 'inline-block',
    background: status === 'COMPLETADA' ? 'rgba(16,185,129,0.1)' : status === 'CANCELADA' ? 'rgba(239,68,68,0.1)' : 'rgba(59,130,246,0.1)',
    borderColor: status === 'COMPLETADA' ? '#10b981' : status === 'CANCELADA' ? '#ef4444' : '#3b82f6',
    color: status === 'COMPLETADA' ? '#34d399' : status === 'CANCELADA' ? '#f87171' : '#60a5fa'
  }),
  emptyState: {
    background: 'rgba(15,23,42,0.6)',
    border: '1px dashed #1e293b',
    borderRadius: '1.25rem',
    padding: '2.5rem',
    textAlign: 'center',
    color: '#64748b'
  },
  emptyIcon: {
    fontSize: '2.25rem',
    marginBottom: '0.75rem'
  },
  emptyText: {
    fontSize: '0.875rem',
    fontWeight: 500,
    color: '#cbd5e1',
    margin: '0 0 0.25rem'
  },
  emptySubtext: {
    fontSize: '0.75rem',
    color: '#475569',
    margin: 0
  },
  modalOverlay: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(2,6,23,0.9)',
    backdropFilter: 'blur(8px)',
    zIndex: 9999,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '1.5rem'
  },
  modalCard: {
    background: '#0f172a',
    border: '1px solid #334155',
    borderRadius: '1.25rem',
    padding: '1.5rem',
    maxWidth: '46rem',
    width: '100%'
  }
};

export default function ClientDashboardPage() {
  const { user, login, logout } = useAuth();
  const navigate = useNavigate();

  const [vehicles, setVehicles] = useState([]);
  const [evidencesByVehicle, setEvidencesByVehicle] = useState({});
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [previewEvidence, setPreviewEvidence] = useState(null);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchClientData();
  }, [user]);

  const fetchClientData = async () => {
    setLoading(true);
    try {
      const [resVeh, resApp, resUsers] = await Promise.all([
        fetch(`${API_BASE_URL}/vehicles/user/${user.id}`),
        fetch(`${API_BASE_URL}/appointments/user/${user.id}`),
        fetch(`${API_BASE_URL}/auth/users`)
      ]);

      if (resVeh.ok) {
        const vehList = await resVeh.json();
        setVehicles(vehList);
        const evPairs = await Promise.all(
          vehList.map(async (v) => {
            try {
              const r = await fetch(`${API_BASE_URL}/vehicles/${v.id}/evidences`);
              if (r.ok) return [v.id, await r.json()];
            } catch {
              // ignore individual photo fetch failure
            }
            return [v.id, []];
          })
        );
        setEvidencesByVehicle(Object.fromEntries(evPairs));
      }
      if (resApp.ok) setAppointments(await resApp.json());
      if (resUsers.ok) {
        const allUsers = await resUsers.json();
        const currentUser = allUsers.find(u => u.id === user.id);
        if (currentUser && currentUser.wearablePin && currentUser.wearablePin !== user.wearablePin) {
          login(currentUser);
        }
      }
    } catch (err) {
      console.error('Error fetching client data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <div style={styles.headerLeft}>
          <div style={styles.headerIcon}>🚗</div>
          <div>
            <h1 style={styles.headerTitle}>
              Bienvenido, <span style={{ color: '#fbbf24' }}>{user?.name}</span>
            </h1>
            <p style={styles.headerSub}>Panel del Cliente • Seguimiento de Reparación, Evidencias y Cotizaciones</p>
          </div>
        </div>

        <div style={styles.headerActions}>
          <button onClick={fetchClientData} disabled={loading} style={styles.btnAction}>
            {loading ? '⏳' : '🔄'} Actualizar
          </button>
          <button onClick={handleLogout} style={styles.btnDanger}>
            🚪 Cerrar Sesión
          </button>
        </div>
      </header>

      <main style={styles.main}>
        {vehicles.some((v) => isReadyStatus(v.repairStatus)) && (
          <div style={{
            background: 'rgba(16,185,129,0.12)',
            border: '1px solid #10b981',
            borderRadius: '1rem',
            padding: '1rem 1.25rem',
            color: '#6ee7b7',
            fontWeight: 600,
            fontSize: '0.9rem'
          }}>
            🎉 ¡Aviso importante! Tienes un vehículo validado y listo para recoger en Cars Morales.
          </div>
        )}

        {user?.wearablePin && (
          <section>
            <div style={styles.pinCard}>
              <div style={styles.pinGlow} />
              <div style={styles.pinHeader}>
                <div style={styles.pinWatch}>⌚</div>
                <div style={{ textAlign: 'left' }}>
                  <h2 style={styles.pinTitle}>Vincula tu Smartwatch</h2>
                  <p style={styles.pinSubtitle}>Tu código único de emparejamiento</p>
                </div>
              </div>

              <div style={styles.pinDigits}>
                {user.wearablePin}
              </div>

              <p style={styles.pinInstruction}>
                Ingresa este código en tu reloj para recibir alertas instantáneas cuando tu vehículo esté validado y listo para recoger.
              </p>
            </div>
          </section>
        )}

        <section>
          <h2 style={styles.sectionTitle}>
            <span style={styles.sectionIcon}>🔧</span>
            Mis Vehículos en Taller ({vehicles.length})
          </h2>

          {loading ? (
            <div style={{ ...styles.emptyState, borderStyle: 'solid' }}>
              <div style={styles.emptyIcon}>⏳</div>
              <p style={styles.emptyText}>Cargando información de tus vehículos...</p>
            </div>
          ) : vehicles.length === 0 ? (
            <div style={styles.emptyState}>
              <div style={styles.emptyIcon}>🚗</div>
              <p style={styles.emptyText}>No tienes ningún vehículo en el taller en este momento.</p>
              <p style={styles.emptySubtext}>Cuando ingreses tu auto a servicio, el equipo de Cars Morales lo vinculará a tu cuenta.</p>
            </div>
          ) : (
            <div style={styles.vehiclesGrid}>
              {vehicles.map((v) => {
                const photos = evidencesByVehicle[v.id] || [];
                return (
                  <div
                    key={v.id}
                    style={styles.vehicleCard}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = '#fbbf24';
                      e.currentTarget.style.transform = 'translateY(-2px)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = '#1e293b';
                      e.currentTarget.style.transform = 'translateY(0)';
                    }}
                  >
                    <div style={styles.cardTop}>
                      <div>
                        <h3 style={styles.modelName}>{v.model}</h3>
                        <span style={styles.plateBadge}>Placa: {v.plate}</span>
                      </div>
                      <span style={styles.statusBadge(v.repairStatus)}>
                        {formatStatusLabel(v.repairStatus)}
                      </span>
                    </div>

                    <div style={styles.quoteSection}>
                      <div style={styles.quoteTitle}>
                        <span>📋</span> Detalles de Cotización
                      </div>
                      <p style={styles.quoteText}>
                        {v.quoteDetails || 'El mecánico asignado está elaborando el diagnóstico y cotización del servicio.'}
                      </p>
                    </div>

                    {v.repairNotes && (
                      <div style={styles.quoteSection}>
                        <div style={styles.quoteTitle}>
                          <span>🛠️</span> Notas del Mecánico
                        </div>
                        <p style={styles.quoteText}>{v.repairNotes}</p>
                      </div>
                    )}

                    <div style={styles.quoteSection}>
                      <div style={styles.quoteTitle}>
                        <span>📸</span> Evidencias Fotográficas ({photos.length})
                      </div>
                      {photos.length === 0 ? (
                        <p style={{ ...styles.quoteText, color: '#64748b', fontStyle: 'italic' }}>
                          Aún no hay fotografías adjuntas de este servicio.
                        </p>
                      ) : (
                        <div style={styles.evidenceGrid}>
                          {photos.map((ev) => (
                            <button
                              key={ev.id}
                              type="button"
                              style={styles.evidenceThumbBtn}
                              onClick={() => setPreviewEvidence({ ...ev, vehicleModel: v.model, vehiclePlate: v.plate })}
                              title={ev.description || ev.tipo}
                            >
                              <img
                                src={`${API_BASE_URL}/evidence/${ev.id}/image`}
                                alt={ev.description || ev.tipo}
                                style={styles.evidenceThumbImg}
                              />
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section>
          <h2 style={styles.sectionTitle}>
            <span style={styles.sectionIcon}>📅</span>
            Mis Citas Programadas ({appointments.length})
          </h2>

          {loading ? (
            <div style={{ ...styles.emptyState, borderStyle: 'solid' }}>
              <div style={styles.emptyIcon}>⏳</div>
              <p style={styles.emptyText}>Cargando citas...</p>
            </div>
          ) : appointments.length === 0 ? (
            <div style={styles.emptyState}>
              <div style={styles.emptyIcon}>📅</div>
              <p style={styles.emptyText}>No tienes citas agendadas activas.</p>
            </div>
          ) : (
            <div style={styles.tableCard}>
              <div style={{ overflowX: 'auto' }}>
                <table style={styles.table}>
                  <thead>
                    <tr style={styles.thRow}>
                      <th style={styles.th}>Fecha Cita</th>
                      <th style={styles.th}>Vehículo</th>
                      <th style={styles.th}>Motivo / Falla</th>
                      <th style={styles.th}>Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {appointments.map((a) => (
                      <tr
                        key={a.id}
                        style={{ transition: 'background 0.15s' }}
                        onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(30,41,59,0.4)'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                      >
                        <td style={{ ...styles.td, fontWeight: 600, color: '#fbbf24' }}>🕐 {a.date}</td>
                        <td style={{ ...styles.td, color: '#ffffff', fontWeight: 500 }}>{a.vehicleDetails}</td>
                        <td style={{ ...styles.td, color: '#cbd5e1' }}>{a.issue}</td>
                        <td style={styles.td}>
                          <span style={styles.appStatusBadge(a.status || 'PENDIENTE')}>
                            {a.status || 'PENDIENTE'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>
      </main>

      {previewEvidence && (
        <div style={styles.modalOverlay} onClick={() => setPreviewEvidence(null)}>
          <div style={styles.modalCard} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <div>
                <h3 style={{ margin: 0, color: '#f8fafc', fontSize: '1.05rem' }}>
                  {previewEvidence.vehicleModel} ({previewEvidence.vehiclePlate})
                </h3>
                <p style={{ margin: '0.25rem 0 0', fontSize: '0.75rem', color: '#94a3b8' }}>
                  {previewEvidence.tipo} • {previewEvidence.description || 'Evidencia de servicio'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewEvidence(null)}
                style={{ ...styles.btnAction, padding: '0.4rem 0.75rem' }}
              >
                Cerrar ✕
              </button>
            </div>
            <img
              src={`${API_BASE_URL}/evidence/${previewEvidence.id}/image`}
              alt="Evidencia del vehículo"
              style={{ width: '100%', maxHeight: '65vh', objectFit: 'contain', borderRadius: '0.75rem', background: '#020617' }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
