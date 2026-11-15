# 04 — Gap Analysis · Cars Morales App Móvil

> **FINAL — Revisión 4 (congelado)**
> **Basado en:** `01_AUDITORIA_BACKEND.md`, `02_AUDITORIA_FRONTEND_Y_ESTILOS.md`, `03_AUDITORIA_APP_MOVIL.md`.
> **Prioridad única:** Proyecto escolar con urgencia. La aplicación debe FUNCIONAR de punta a punta. Se elimina JWT y endurecimiento de seguridad (D9).

---

## 1. Tabla de Estado por Requisito Funcional

| Req | Área | Backend | Web | App Móvil | Acción Necesaria (Prioridad) |
|---|---|---|---|---|---|
| **R1 — Autenticación** | Login/Registro | ✅ `permitAll()` activo [VERIFICADO]. `login()` devuelve objeto `User` directamente. | ✅ Guarda objeto `User` en `localStorage`. | 🟡 Parcial — llama endpoint correcto pero genera token ficticio. | **[MOVIL] P0:** Crear `AuthContext` simplificado: guardar `User` en `AsyncStorage`, bifurcar nav por `user.role` (ADMIN vs CLIENT). Sin Bearer ni JWT (D9). |
| **R1 — Roles** | ADMIN / CLIENT | ✅ En BD como `Role.ADMIN` y `Role.CLIENT` [VERIFICADO]. | ✅ Usa `role` del objeto `User`. | ⚠️ Falta — pantalla de login no bifurca navegación por rol. | **[MOVIL] P0:** Bifurcar en `RootNavigator` a `AdminTabNavigator` o `ClientTabNavigator`. |
| **R1 — Aislamiento cliente** | Filtrado de datos | ✅ `GET /api/vehicles/user/{id}` existe y filtra por usuario [VERIFICADO]. | ✅ Muestra solo datos del cliente. | ❌ Falta — no hay pantalla de cliente. | **[MOVIL] P0:** `ClientVehicleScreen` consulta `GET /api/vehicles/user/{user.id}` con el ID propio. Aislamiento gestionado en la app (D9). |
| **R1 — Cold start de Render** | Resiliencia | — | — | 🟡 Timeout 12s sin reintentos. | **[MOVIL] P0:** Configurar timeout de 15s y 1 reintento simple ante fallos de red en `api.ts`. |
| **R2 — Dashboard Admin** | Métricas | ✅ `GET /api/vehicles` y `GET /api/appointments` existen. | ✅ `AdminDashboardPage` funcional. | ❌ Falta pantalla móvil. | **[MOVIL] P0:** Crear `AdminDashboardScreen` con métricas y conteos reales. |
| **R2 — Búsqueda difusa** | Fuse.js | — | 🟡 Búsqueda en catálogo web. | 🟡 Parcial — `VehicleListScreen` tiene Fuse.js pero rutas incorrectas. | **[MOVIL] P0:** Corregir rutas a `/api/vehicles`; Fuse.js sobre caché `AsyncStorage` (placa, modelo, propietario). |
| **R2 — Registro vehículo** | Formulario | ✅ `POST /api/vehicles` soporta cliente web o de paso (`ownerName`). | ✅ Formulario funcional en web. | ❌ Falta pantalla móvil. | **[MOVIL] P0:** Crear `VehicleRegisterScreen` con validación estricta de placa (D14) y selector de cliente. |
| **R2 — Vinculación posterior** | Asignación cliente | ❌ Falta endpoint específico. | ❌ No disponible. | ❌ Falta en móvil. | **[BACK/MOVIL] P1:** Crear `PUT /api/vehicles/{id}/link-user` (D13) y botón en `VehicleDetailScreen`. |
| **R2 — Cambio de status** | Flujo taller | ✅ `PUT /api/vehicles/{id}/status`. Trigger push en `"Listo"`. | ✅ Selector con 4 status. | 🟡 Parcial — pantalla móvil actualiza solo local con estados incorrectos. | **[MOVIL] P0:** Conectar picker con 4 valores canónicos (D7). **[BACK] P0:** Validar estados canónicos (B10). |
| **R2 — Evidencia en BD** | Fotos | ❌ No existe tabla ni endpoint. | — | 🟡 Captura foto pero persiste URI temporal. | **[BACK] P0:** Tabla `vehicle_evidence` (BYTEA) + endpoints x3 (D11/B8). **[MOVIL] P0:** Comprimir a <600KB, subir multipart y purgar temp local. |
| **R3 — Flujo Cliente** | Vistas propias | ✅ `GET /api/vehicles/user/{userId}` existe. | ✅ `ClientDashboardPage`. | ❌ Falta en móvil. | **[MOVIL] P0:** Crear `ClientVehicleScreen`. |
| **R3 — Auxilio Vial GPS** | Emergencias | ❌ Falta endpoint y entidad. | — | 🟡 `LocationScreen` con fallback silencioso. | **[BACK] P0:** Entidad `Emergency` + `POST /assistance/dispatch` (B3). **[MOVIL] P0:** Crear `HelpRequestScreen`. |
| **R3 — Alertas al admin** | Notificación | ❌ Falta endpoint. | ❌ No visible. | ❌ Falta en móvil. | **[BACK] P0:** `GET /assistance/emergencies` (B4). **[WEB] P1:** Mostrar alertas en web (W1). **[MOVIL] P0:** `EmergencyAlertScreen`. |
| **R4 — Escáner OCR** | Cámara | — | — | 🔴 Solo barcode/QR sin OCR real. | **[MOVIL] P0:** Integrar `@react-native-ml-kit/text-recognition` (D6) con escaneo continuo y buffer de 3 frames (C1/C2). |
| **R4 — Validador de placa** | Reglas estrictas | — | ❌ Web usa regex permisivo. | ❌ Falta en móvil. | **[MOVIL] P0:** Crear `src/utils/validarPlaca.ts` con Formato A y B, normalizador y corrector OCR determinista (D14/C1). |
| **R5 — Identidad visual** | Design tokens | — | ✅ Paleta gold y dark en `index.css`. | 🟡 Colores hardcodeados en pantallas. | **[MOVIL] P0:** Crear `src/theme/` con tokens de `index.css` (D1). |
| **R5 — Logo** | Assets | — | ✅ `carslogo.jpg` oficial (225×225 px). | ❌ Sin adaptive-icon configurado. | **[MOVIL] P0:** Componer icon/splash/adaptiveIcon sobre fondo `#060A13` (D1/P4). |
| **R5 — Animaciones** | Reanimated | — | — | ❌ No instalado. | **[MOVIL] P2:** Instalar y configurar plugin en Babel para micro-animaciones (opcional). |
| **R6 — Push FCM nativo** | Notificaciones | 🟡 Token en `Vehicle`, no en `User`. Trigger solo en `"Listo"`. | — | ❌ Sin recepción push. | **[BACK] P0:** `PUT /users/{id}/fcm-token` (B7), regla de token D10 y trigger extendido (B6/B10). **[MOVIL] P0:** `getDevicePushTokenAsync()`. |
| **R6 — Push en emergencia** | Alerta a admin | ❌ Falta. | — | ❌ Falta. | **[BACK] P1:** Despachar push prioritario a administradores al recibir solicitud de auxilio (B5). |
| **R7 — Manejo de errores** | Mensajes | ✅ `GlobalExceptionHandler` retorna mensajes limpios. | ✅ Mensajes genéricos. | 🔴 Login expone mensajes internos. | **[MOVIL] P0:** Error genérico `"Credenciales inválidas. Intenta de nuevo."` en LoginScreen. |

---

## 2. Cambios Requeridos en Backend [BACK]

| ID | Cambio | Prioridad | Descripción |
|---|---|---|---|
| ~~B1~~ | ~~Implementar JWT~~ | **DIFERIDO** | Movido a `12_ANEXO_DIFERIDO.md` per Decisión D9. El backend se mantiene en `permitAll()`. |
| ~~B2~~ | ~~Filtrado de JWT~~ | **DIFERIDO** | Movido a `12_ANEXO_DIFERIDO.md` per Decisión D9. Aislamiento manejado por la app móvil. |
| **B10** | Canonicalizar `repairStatus` y regla de push | **P0** | Definir constantes/enum en backend (`"En diagnóstico"`, `"Hojalatería"`, `"Pintura"`, `"Listo"`). Validar en `PUT /api/vehicles/{id}/status`. Regla de push D10: enviar a `vehicle.user.fcmToken`; si no tiene usuario, no enviar; si es null, fallback a `vehicle.fcmToken`. |
| **B7** | Endpoint registro FCM token en `User` | **P0** | Agregar campo `fcmToken` a entidad `User`. Crear `PUT /api/users/{id}/fcm-token` con body `{ "fcmToken": "..." }`. |
| **B3** | Entidad Emergency + despacho | **P0** | Tabla `emergencies(id, user_id, latitude, longitude, altitude, accuracy, timestamp, status, service_type)`. Endpoint `POST /api/assistance/dispatch`. |
| **B4** | Endpoint para listar emergencias | **P0** | Endpoint `GET /api/assistance/emergencies` para consultar alertas activas de auxilio vial. |
| **B5** | Push FCM a administradores en emergencia | **P1** | Al registrarse una Emergency en B3, enviar push a todos los usuarios con rol `ADMIN` que tengan `fcmToken`. |
| **B8** | Entidad VehicleEvidence en BD (BYTEA) | **P0** | Tabla `vehicle_evidence` con columna `image_data BYTEA` (D11). Endpoints: `POST /api/vehicles/{id}/evidence` (multipart, máx 5MB), `GET /api/vehicles/{id}/evidence` (metadatos) y `GET /api/evidence/{id}/image` (bytes binarios con `Content-Type: image/jpeg`). |
| **B-link**| Endpoint vinculación posterior de cliente | **P1** | Crear `PUT /api/vehicles/{id}/link-user` (D13) con body `{ "userId": number }`. Asigna `vehicle.user` y actualiza `ownerName`. |

---

## 3. Cambios Requeridos en Frontend Web [WEB]

| ID | Cambio | Prioridad | Descripción |
|---|---|---|---|
| **W1** | Mostrar alertas de emergencia en AdminDashboard | **P1** | Agregar pestaña o sección "Emergencias" en `AdminDashboardPage.jsx` consumiendo `GET /api/assistance/emergencies` con enlace a Google Maps. |
| ~~W2~~ | ~~Validador de placas en formulario web~~ | **ELIMINADO** | Eliminado per D2. El formulario web no se modifica. |

---

## 4. Resumen de Brechas Críticas para Funcionamiento

1. **Crash de Gestos:** Falta envolver la raíz en `<GestureHandlerRootView style={{ flex: 1 }}>` en `App.js`.
2. **Dependencias Nativo/EAS:** Se requiere Development Build para que `@react-native-ml-kit/text-recognition` y notificaciones push funcionen (no corren en Expo Go).
3. **Persistencia de Evidencias:** Falta la tabla binaria `vehicle_evidence` (BYTEA) en PostgreSQL y sus 3 endpoints correspondientes.
4. **Rutas Incorrectas:** `vehicleService.ts` llama a `/vehiculos` en lugar de `/api/vehicles`.
5. **Limpieza de Mock:** Se debe eliminar `INITIAL_VEHICLES` para evitar mostrar datos ficticios.
