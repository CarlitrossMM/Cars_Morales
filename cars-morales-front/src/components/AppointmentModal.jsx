import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

const API_BASE_URL = 'https://cars-morales-backend.onrender.com/api';

/**
 * AppointmentModal – Formulario de cita con select dinámico de servicios y campos separados.
 */
export default function AppointmentModal({ isOpen, onClose, preselectedService = '' }) {
  const todayStr = new Date().toISOString().split('T')[0];
  const { user } = useAuth();

  const [formData, setFormData] = useState({
    clientName: user?.name || '',
    vehicleModel: '',
    vehiclePlate: '',
    date: todayStr,
    issue: preselectedService || '',
  });

  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [submitted, setSubmitted] = useState(false);

  // Cargar servicios dinámicos desde el backend
  useEffect(() => {
    if (isOpen) {
      fetch(`${API_BASE_URL}/services`)
        .then(res => res.json())
        .then(data => setServices(data))
        .catch(err => console.error('Error loading services:', err));
    }
  }, [isOpen]);

  // Mantener actualizado el nombre del cliente si cambia el estado del usuario
  useEffect(() => {
    if (user) {
      setFormData(prev => ({ ...prev, clientName: user.name }));
    }
  }, [user]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (errorMessage) setErrorMessage(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage(null);

    if (formData.date < todayStr) {
      setErrorMessage('No es posible seleccionar una fecha pasada.');
      setLoading(false);
      return;
    }

    // Concatenar modelo y placa para vehicleDetails
    const vehicleDetails = `${formData.vehicleModel} (${formData.vehiclePlate})`;

    try {
      const response = await fetch(`${API_BASE_URL}/appointments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          clientName: user?.name || formData.clientName,
          vehicleDetails: vehicleDetails,
          date: formData.date,
          issue: formData.issue,
          status: 'PENDIENTE',
          userId: user?.id || null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Error al agendar la cita. Por favor intenta de nuevo.');
      }

      setSubmitted(true);
    } catch (err) {
      console.error('Error booking appointment:', err);
      setErrorMessage(err.message || 'No se pudo conectar con el servidor.');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setSubmitted(false);
    setErrorMessage(null);
    setFormData({ clientName: user?.name || '', vehicleModel: '', vehiclePlate: '', date: todayStr, issue: '' });
    onClose();
  };

  return (
    <div className="modal-overlay" id="appointment-modal">
      <div className="modal-backdrop" onClick={handleClose} />
      <div className="modal-content max-w-lg w-full">
        <div className="modal-glow" />
        <button className="modal-close" onClick={handleClose} aria-label="Cerrar">
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        {!submitted ? (
          <>
            <div className="modal-header text-center mb-4">
              <div className="modal-icon w-12 h-12 mx-auto mb-2 bg-amber-500/20 text-amber-400 rounded-full flex items-center justify-center">
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
              </div>
              <h3 className="modal-title text-xl font-bold">Agendar <span className="text-amber-400">Cita</span></h3>
              <p className="modal-subtitle text-xs text-gray-400 mt-1">
                Máximo <strong>2 citas por día</strong> permitidas por disponibilidad de taller.
              </p>
            </div>

            {errorMessage && (
              <div className="mb-4 p-3.5 rounded-xl bg-red-950/90 border border-red-500/60 text-red-100 flex items-start gap-3 shadow-xl animate-fade-in max-w-full">
                <div className="w-8 h-8 min-w-[32px] min-h-[32px] max-w-[32px] max-h-[32px] bg-red-600/40 rounded-lg flex items-center justify-center text-red-300 shrink-0 mt-0.5">
                  <svg className="w-5 h-5 max-w-[20px] max-h-[20px]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="flex-1 text-left min-w-0">
                  <h4 className="font-bold text-red-300 text-xs uppercase tracking-wide">Disponibilidad Agotada (Error 400)</h4>
                  <p className="text-xs text-red-200 mt-0.5 font-medium leading-relaxed">{errorMessage}</p>
                  <p className="text-[11px] text-red-400/90 mt-1">Por favor selecciona otro día en el calendario.</p>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              
              {/* Información Autocompletada del Cliente Logueado */}
              {user ? (
                <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl flex items-center gap-3">
                  <div className="w-8 h-8 bg-amber-500/10 text-amber-400 rounded-full flex items-center justify-center font-bold text-xs uppercase">
                    {user.name.charAt(0)}
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Cliente Solicitante</span>
                    <span className="text-sm font-bold text-white">{user.name}</span>
                  </div>
                </div>
              ) : (
                <div className="form-group">
                  <label className="form-label text-xs font-semibold text-gray-300" htmlFor="clientName">Nombre del Cliente</label>
                  <input
                    id="clientName"
                    name="clientName"
                    type="text"
                    className="form-input text-sm"
                    placeholder="Ej. Juan Pérez"
                    value={formData.clientName}
                    onChange={handleChange}
                    required
                  />
                </div>
              )}

              {/* Modelo y Placa separados */}
              <div className="form-row grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="form-group">
                  <label className="form-label text-xs font-semibold text-gray-300" htmlFor="vehicleModel">Modelo del Auto</label>
                  <input
                    id="vehicleModel"
                    name="vehicleModel"
                    type="text"
                    className="form-input text-sm"
                    placeholder="Ej. Mazda 3 2022"
                    value={formData.vehicleModel}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label text-xs font-semibold text-gray-300" htmlFor="vehiclePlate">Placa del Vehículo</label>
                  <input
                    id="vehiclePlate"
                    name="vehiclePlate"
                    type="text"
                    className="form-input text-sm"
                    placeholder="Ej. UKM-4521"
                    value={formData.vehiclePlate}
                    onChange={handleChange}
                    required
                    style={{ textTransform: 'uppercase' }}
                  />
                </div>
              </div>

              {/* Select dinámico de servicios desde la BD */}
              <div className="form-group">
                <label className="form-label text-xs font-semibold text-gray-300" htmlFor="issue">Servicio Requerido</label>
                <select
                  id="issue"
                  name="issue"
                  className="form-input text-sm"
                  value={formData.issue}
                  onChange={handleChange}
                  required
                  style={{
                    backgroundColor: '#020617',
                    border: '1px solid #334155',
                    color: '#e2e8f0',
                    borderRadius: '0.75rem',
                    padding: '0.625rem 0.875rem',
                    fontSize: '0.8rem',
                    outline: 'none',
                    boxSizing: 'border-box',
                    width: '100%',
                    cursor: 'pointer'
                  }}
                >
                  <option value="">Selecciona un servicio...</option>
                  {services.length > 0 ? (
                    services.map((s) => (
                      <option key={s.id} value={s.name}>
                        {s.name} — {s.estimatedPrice}
                      </option>
                    ))
                  ) : (
                    /* Fallback si no cargaron los servicios del backend */
                    <>
                      <option value="Pintura Automotriz Completa">Pintura Automotriz Completa</option>
                      <option value="Hojalatería Estructural">Hojalatería Estructural</option>
                      <option value="Afinación Mayor">Afinación Mayor</option>
                      <option value="Sistema de Frenos">Sistema de Frenos</option>
                      <option value="Diagnóstico por Escáner OBD-II">Diagnóstico por Escáner OBD-II</option>
                      <option value="Otro">Otro servicio</option>
                    </>
                  )}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label text-xs font-semibold text-gray-300" htmlFor="date">Fecha de Cita</label>
                <input
                  id="date"
                  name="date"
                  type="date"
                  min={todayStr}
                  className="form-input text-sm text-amber-300 font-semibold"
                  value={formData.date}
                  onChange={handleChange}
                  required
                />
              </div>

              <button 
                type="submit" 
                disabled={loading}
                className="btn btn-primary btn-large modal-submit w-full mt-2 flex items-center justify-center gap-2 cursor-pointer"
              >
                {loading ? 'Verificando cupo...' : 'Confirmar Reservación'}
                {!loading && (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                )}
              </button>
            </form>
          </>
        ) : (
          <div className="modal-success text-center py-6">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <h3 className="modal-success-title text-2xl font-bold text-white mb-2">¡Cita Registrada!</h3>
            <p className="modal-success-text text-gray-300 max-w-sm mx-auto mb-6 text-sm">
              Tu cita para el <strong className="text-amber-400">{formData.date}</strong> fue agendada exitosamente en Cars Morales.
            </p>
            <button className="btn btn-primary btn-large" onClick={handleClose}>
              Entendido
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
