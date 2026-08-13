import { useState, useEffect } from 'react';
import { 
  Wrench, 
  Calendar, 
  Car, 
  Bell, 
  RefreshCw, 
  LogOut, 
  PlusCircle, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  Smartphone,
  Watch
} from 'lucide-react';

const API_BASE_URL = 'https://cars-morales-backend.onrender.com/api';

export default function DashboardPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const [activeTab, setActiveTab] = useState('workshop'); // 'appointments' | 'workshop'
  const [appointments, setAppointments] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(false);

  // New vehicle form state
  const [newVehicle, setNewVehicle] = useState({
    model: '',
    plate: '',
    repairStatus: 'En diagnóstico',
    fcmToken: '',
  });
  const [showAddVehicleModal, setShowAddVehicleModal] = useState(false);

  // Live FCM notification log overlay
  const [notificationToast, setNotificationToast] = useState(null);

  useEffect(() => {
    const authStatus = localStorage.getItem('cars_morales_auth');
    if (authStatus === 'true') {
      setIsAuthenticated(true);
      fetchData();
    }
  }, []);

  const handleLogin = (e) => {
    e.preventDefault();
    if (username.trim() === 'gerente' && password.trim() === 'admin123') {
      localStorage.setItem('cars_morales_auth', 'true');
      setIsAuthenticated(true);
      setLoginError('');
      fetchData();
    } else {
      setLoginError('Usuario o contraseña incorrectos. Usa gerente / admin123 para este MVP.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('cars_morales_auth');
    setIsAuthenticated(false);
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const [resApp, resVeh] = await Promise.all([
        fetch(`${API_BASE_URL}/appointments`),
        fetch(`${API_BASE_URL}/vehicles`)
      ]);

      if (resApp.ok) {
        const dataApp = await resApp.json();
        setAppointments(dataApp);
      }

      if (resVeh.ok) {
        const dataVeh = await resVeh.json();
        setVehicles(dataVeh);
      }
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateVehicle = async (e) => {
    e.preventDefault();
    try {
      const tokenToUse = newVehicle.fcmToken.trim() || 'fcm_token_smartwatch_demo_992183';
      const response = await fetch(`${API_BASE_URL}/vehicles`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newVehicle,
          fcmToken: tokenToUse
        })
      });

      if (response.ok) {
        setShowAddVehicleModal(false);
        setNewVehicle({ model: '', plate: '', repairStatus: 'En diagnóstico', fcmToken: '' });
        fetchData();
      }
    } catch (err) {
      console.error('Error creating vehicle:', err);
    }
  };

  const handleStatusChange = async (vehicleId, newStatus) => {
    try {
      const response = await fetch(`${API_BASE_URL}/vehicles/${vehicleId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ repairStatus: newStatus })
      });

      if (response.ok) {
        const updatedVeh = await response.json();
        setVehicles(prev => prev.map(v => v.id === vehicleId ? updatedVeh : v));

        if (newStatus === 'Listo') {
          // Trigger Push Notification banner simulating Firebase Cloud Messaging sending to smartwatch
          setNotificationToast({
            title: '¡Push Notification Firebase Enviada!',
            message: `Notificación enviada al Smartwatch del cliente para el auto ${updatedVeh.model} (${updatedVeh.plate}): "¡Tu auto está listo para recoger!"`,
            token: updatedVeh.fcmToken || 'token_smartwatch_demo',
            time: new Date().toLocaleTimeString()
          });

          // Auto clear toast after 8 seconds
          setTimeout(() => {
            setNotificationToast(null);
          }, 8000);
        }
      }
    } catch (err) {
      console.error('Error updating status:', err);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600"></div>
          
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex items-center justify-center mx-auto mb-4 text-amber-400">
              <Wrench className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-white">Cars Morales</h2>
            <p className="text-slate-400 text-sm mt-1">Portal Privado de Gerencia</p>
          </div>

          {loginError && (
            <div className="mb-6 p-4 rounded-xl bg-red-950/80 border border-red-500/50 text-red-200 text-sm flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Usuario
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="gerente"
                className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-amber-500 transition-colors"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Contraseña
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-amber-500 transition-colors"
                required
              />
            </div>

            <div className="p-3 bg-amber-500/5 border border-amber-500/20 rounded-xl text-xs text-amber-300">
              💡 <strong>Credenciales de Prueba MVP:</strong><br/>
              Usuario: <code className="text-amber-200 bg-black/40 px-1 py-0.5 rounded">gerente</code> | Contraseña: <code className="text-amber-200 bg-black/40 px-1 py-0.5 rounded">admin123</code>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 px-4 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-bold rounded-xl shadow-lg transition-all transform active:scale-95"
            >
              Iniciar Sesión
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-6 lg:p-8">
      {/* Toast de Notificación FCM Firebase Push */}
      {notificationToast && (
        <div className="fixed top-6 right-6 z-50 max-w-md w-full bg-slate-900 border-2 border-emerald-500 rounded-2xl p-5 shadow-2xl animate-bounce-short text-white flex items-start gap-4">
          <div className="p-3 bg-emerald-500/20 text-emerald-400 rounded-xl shrink-0">
            <Watch className="w-8 h-8 animate-pulse" />
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1">
                <Bell className="w-3.5 h-3.5" /> {notificationToast.title}
              </span>
              <span className="text-[10px] text-slate-400">{notificationToast.time}</span>
            </div>
            <p className="text-sm font-semibold text-white mt-1">
              {notificationToast.message}
            </p>
            <div className="mt-2 pt-2 border-t border-slate-800 text-[11px] text-slate-400 flex items-center gap-2">
              <Smartphone className="w-3.5 h-3.5 text-amber-400" />
              <span className="truncate">FCM Token Target: {notificationToast.token}</span>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 border-b border-slate-800 mb-8">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
              <Wrench className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white tracking-tight">Cars Morales <span className="text-amber-400 text-sm font-normal px-2 py-0.5 rounded-full bg-amber-400/10 border border-amber-400/20">Panel Gerente</span></h1>
              <p className="text-xs text-slate-400">Monitoreo de citas y control de vehículos en taller</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchData}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold rounded-xl transition-all"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-amber-400' : ''}`} />
            Actualizar
          </button>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2.5 bg-red-950/40 hover:bg-red-900/60 border border-red-800/50 text-red-300 text-xs font-semibold rounded-xl transition-all"
          >
            <LogOut className="w-4 h-4" />
            Cerrar Sesión
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto space-y-8">
        {/* Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-medium">Citas Agendadas</p>
              <h3 className="text-3xl font-extrabold text-white mt-1">{appointments.length}</h3>
            </div>
            <div className="p-3 bg-blue-500/10 text-blue-400 rounded-xl">
              <Calendar className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-medium">Vehículos en Taller</p>
              <h3 className="text-3xl font-extrabold text-white mt-1">{vehicles.length}</h3>
            </div>
            <div className="p-3 bg-amber-500/10 text-amber-400 rounded-xl">
              <Car className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-medium">Autos Listos para Entrega</p>
              <h3 className="text-3xl font-extrabold text-emerald-400 mt-1">
                {vehicles.filter(v => v.repairStatus === 'Listo').length}
              </h3>
            </div>
            <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl">
              <CheckCircle2 className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-800 gap-8">
          <button
            onClick={() => setActiveTab('workshop')}
            className={`pb-4 text-sm font-bold flex items-center gap-2 border-b-2 transition-all ${
              activeTab === 'workshop'
                ? 'border-amber-500 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Car className="w-4 h-4" />
            Vehículos en Taller ({vehicles.length})
          </button>

          <button
            onClick={() => setActiveTab('appointments')}
            className={`pb-4 text-sm font-bold flex items-center gap-2 border-b-2 transition-all ${
              activeTab === 'appointments'
                ? 'border-amber-500 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Calendar className="w-4 h-4" />
            Citas de Clientes ({appointments.length})
          </button>
        </div>

        {/* WORKSHOP VIEW */}
        {activeTab === 'workshop' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <h2 className="text-lg font-bold text-white">Estado de Vehículos en Reparación</h2>
                <p className="text-xs text-slate-400">Al cambiar el estado a <span className="text-emerald-400 font-semibold">"Listo"</span>, el backend enviará una Notificación Push Firebase al Smartwatch del cliente.</p>
              </div>

              <button
                onClick={() => setShowAddVehicleModal(true)}
                className="flex items-center gap-2 px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-xl shadow-lg transition-all"
              >
                <PlusCircle className="w-4 h-4" />
                Ingresar Vehículo
              </button>
            </div>

            {/* Table */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-300">
                  <thead className="bg-slate-950/80 text-xs uppercase tracking-wider text-slate-400 border-b border-slate-800">
                    <tr>
                      <th className="px-6 py-4">ID</th>
                      <th className="px-6 py-4">Modelo</th>
                      <th className="px-6 py-4">Placa</th>
                      <th className="px-6 py-4">Token FCM Smartwatch</th>
                      <th className="px-6 py-4">Estado del Trabajo</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {vehicles.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="px-6 py-8 text-center text-slate-500 text-sm">
                          No hay vehículos ingresados en el taller. ¡Haz clic en "Ingresar Vehículo"!
                        </td>
                      </tr>
                    ) : (
                      vehicles.map((v) => (
                        <tr key={v.id} className="hover:bg-slate-800/40 transition-colors">
                          <td className="px-6 py-4 font-mono text-xs text-slate-500">#{v.id}</td>
                          <td className="px-6 py-4 font-semibold text-white">{v.model}</td>
                          <td className="px-6 py-4">
                            <span className="font-mono bg-slate-950 border border-slate-800 px-2.5 py-1 rounded text-amber-300 text-xs">
                              {v.plate}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-xs font-mono text-slate-400 max-w-[200px] truncate" title={v.fcmToken}>
                            {v.fcmToken ? (
                              <span className="flex items-center gap-1.5 text-slate-300">
                                <Watch className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                                <span className="truncate">{v.fcmToken}</span>
                              </span>
                            ) : (
                              <span className="text-slate-600 italic">Sin Token</span>
                            )}
                          </td>
                          <td className="px-6 py-4">
                            <select
                              value={v.repairStatus}
                              onChange={(e) => handleStatusChange(v.id, e.target.value)}
                              className={`px-3 py-2 rounded-xl text-xs font-bold border focus:outline-none transition-all cursor-pointer ${
                                v.repairStatus === 'Listo'
                                  ? 'bg-emerald-950/80 border-emerald-500 text-emerald-300'
                                  : v.repairStatus === 'Pintura'
                                  ? 'bg-purple-950/80 border-purple-500 text-purple-300'
                                  : v.repairStatus === 'Hojalatería'
                                  ? 'bg-blue-950/80 border-blue-500 text-blue-300'
                                  : 'bg-amber-950/80 border-amber-500 text-amber-300'
                              }`}
                            >
                              <option value="En diagnóstico">En diagnóstico</option>
                              <option value="Hojalatería">Hojalatería</option>
                              <option value="Pintura">Pintura</option>
                              <option value="Listo">Listo (Dispara Firebase Push 🚀)</option>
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

        {/* APPOINTMENTS VIEW */}
        {activeTab === 'appointments' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-bold text-white">Citas Registradas por Clientes</h2>
              <p className="text-xs text-slate-400">Listado completo de citas recibidas desde la página web pública.</p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-300">
                  <thead className="bg-slate-950/80 text-xs uppercase tracking-wider text-slate-400 border-b border-slate-800">
                    <tr>
                      <th className="px-6 py-4">ID</th>
                      <th className="px-6 py-4">Cliente</th>
                      <th className="px-6 py-4">Vehículo</th>
                      <th className="px-6 py-4">Fecha Programada</th>
                      <th className="px-6 py-4">Falla / Servicio</th>
                      <th className="px-6 py-4">Estado</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {appointments.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="px-6 py-8 text-center text-slate-500 text-sm">
                          No hay citas agendadas aún.
                        </td>
                      </tr>
                    ) : (
                      appointments.map((a) => (
                        <tr key={a.id} className="hover:bg-slate-800/40 transition-colors">
                          <td className="px-6 py-4 font-mono text-xs text-slate-500">#{a.id}</td>
                          <td className="px-6 py-4 font-semibold text-white">{a.clientName}</td>
                          <td className="px-6 py-4 text-slate-300">{a.vehicleDetails}</td>
                          <td className="px-6 py-4 font-semibold text-amber-400 flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-amber-500" />
                            {a.date}
                          </td>
                          <td className="px-6 py-4 text-slate-300">{a.issue}</td>
                          <td className="px-6 py-4">
                            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-500/10 border border-blue-500/30 text-blue-400">
                              {a.status || 'PENDIENTE'}
                            </span>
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
      </main>

      {/* Modal Ingresar Vehículo */}
      {showAddVehicleModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-md shadow-2xl relative">
            <h3 className="text-xl font-bold text-white mb-4">Ingresar Nuevo Vehículo a Taller</h3>
            <form onSubmit={handleCreateVehicle} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Modelo de Auto</label>
                <input
                  type="text"
                  placeholder="Ej. Nissan Sentra 2021"
                  value={newVehicle.model}
                  onChange={(e) => setNewVehicle({...newVehicle, model: e.target.value})}
                  className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-amber-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Placa</label>
                <input
                  type="text"
                  placeholder="Ej. UKM-8890"
                  value={newVehicle.plate}
                  onChange={(e) => setNewVehicle({...newVehicle, plate: e.target.value})}
                  className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-amber-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Estado Inicial</label>
                <select
                  value={newVehicle.repairStatus}
                  onChange={(e) => setNewVehicle({...newVehicle, repairStatus: e.target.value})}
                  className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-amber-500"
                >
                  <option value="En diagnóstico">En diagnóstico</option>
                  <option value="Hojalatería">Hojalatería</option>
                  <option value="Pintura">Pintura</option>
                  <option value="Listo">Listo</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Token FCM (Smartwatch Cliente)</label>
                <input
                  type="text"
                  placeholder="fcm_token_smartwatch_demo_123"
                  value={newVehicle.fcmToken}
                  onChange={(e) => setNewVehicle({...newVehicle, fcmToken: e.target.value})}
                  className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm font-mono focus:outline-none focus:border-amber-500"
                />
                <span className="text-[10px] text-slate-500 mt-1 block">Si se deja vacío se asignará un token demo.</span>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddVehicleModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-xl shadow-lg"
                >
                  Guardar Vehículo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
