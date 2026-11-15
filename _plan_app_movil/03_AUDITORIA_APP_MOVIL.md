# 03 — Auditoría App Móvil · Cars Morales

> **Generado por:** Coordinator (análisis directo del código fuente)
> **Fecha:** 2026-11-13
> **Reglas:** `[VERIFICADO]` = leído directamente del código (ruta + función). `[SUPUESTO]` = inferencia sin respaldo. `NO ENCONTRADO` = buscado y ausente.
>
> ⚠️ **Nota de Vigencia (Revisión 4):** Este documento audita el código inicial defectuoso generado por una IA previa. La arquitectura definitiva, tokens visuales del frontend web y el plan de tareas paso a paso para el rework están congelados en los documentos 04 a 10.

---

## 1. Inventario de Archivos

```
cars_morales_app/
├── App.js                                   ← Raíz de la app. Stack Navigator con 4 rutas.
├── app.json                                 ← Config Expo. SIN sdkVersion explícito.
├── babel.config.js                          ← Solo preset 'babel-preset-expo'. SIN plugin reanimated.
├── package.json                             ← Dependencias declaradas.
├── package-lock.json                        ← Lock file.
├── tsconfig.json                            ← Config TypeScript.
├── .gitignore
├── scripts/
│   └── patch-metro.js                      ← Workaround OneDrive/ReparsePoint para Metro.
├── src/
│   ├── navigation/
│   │   └── MainTabNavigator.tsx            ← Bottom Tab (4 tabs) + DirectoryStack anidado.
│   ├── screens/
│   │   ├── LoginScreen.js                  ← Login con email/password → AsyncStorage.
│   │   ├── HomeScreen.js                   ← Menú principal (Scanner, Location). Huérfano*.
│   │   ├── ScannerScreen.js                ← CameraView + barcode scanner. Sin OCR real.
│   │   ├── LocationScreen.js               ← expo-location + POST /assistance/dispatch.
│   │   ├── VehicleListScreen.tsx           ← Cache-first + Fuse.js fuzzy search.
│   │   ├── VehicleDetailScreen.tsx         ← Detail + status update (local cache).
│   │   ├── EvidenceCaptureScreen.tsx       ← CameraView + base64 volatile + POST /vehiculos/{id}/evidencias.
│   │   ├── NotificationsScreen.tsx         ← Mock hardcoded. Sin integración real push.
│   │   └── ProfileScreen.tsx               ← Logout + datos del usuario desde AsyncStorage.
│   ├── services/
│   │   ├── api.js                          ← Axios instance. BaseURL hardcoded. AsyncStorage para token.
│   │   ├── firebase.js                     ← initializeApp + getFirestore. SIN FCM/messaging.
│   │   └── vehicleService.ts               ← Cache AsyncStorage + mock data + API calls a rutas INCORRECTAS.
│   ├── types/
│   │   └── vehicle.ts                      ← Tipos TS + tipos de nav params. Duplica export de VehicleStatus.
│   └── utils/
│       └── validaciones.js                 ← Solo valida reportes genéricos. SIN validador de placas.
└── __tests__/
    ├── firebase.integration.test.js        ← Test de integración Firebase.
    └── validaciones.test.js                ← Tests de validaciones.
```

> *HomeScreen.js es la pantalla de menú original pero está desconectada: `App.js` navega directo a `MainTabNavigator` con la ruta `"Home"` — HomeScreen ya no se usa como pantalla de entrada real.

---

## 2. Análisis de Dependencias

### 2.1 Versiones instaladas (leídas de node_modules)

| Paquete | Versión declarada | Versión instalada | Estado |
|---|---|---|---|
| `expo` | `~57.0.27` | `57.0.27` | ✅ OK — SDK 57 real y estable |
| `react-native` | `0.86.3` | `0.86.3` | ✅ REAL — `0.86-stable` existe en npm [VERIFICADO] |
| `react` | `19.2.3` | `19.2.3` | ✅ Confirmado por bundledNativeModules.json SDK 57 |
| `firebase` | `^13.1.0` | `13.1.0` | ⚠️ VERSIÓN REAL pero es EAP (Early Access Program, tag `eap-crashlytics`) — NO es stable. `latest` es 13.3.0 [VERIFICADO npm] |
| `typescript` | `~6.0.3` | `6.0.3` | ✅ REAL — TypeScript 6 existe (latest 7.0.2). v6 instalada. |
| `@react-native-async-storage/async-storage` | `2.2.0` | `2.2.0` | ✅ Versión correcta para SDK 57 |
| `expo-camera` | `~57.0.6` | `57.0.6` | ✅ OK |
| `expo-location` | `~57.0.20` | `57.0.20` | ✅ OK |
| `expo-modules-core` | `~57.0.24` | `57.0.24` | ✅ OK |
| `expo-status-bar` | `~57.0.1` | `57.0.1` | ✅ OK |
| `babel-preset-expo` | `~57.0.0` | `57.0.0` | ✅ OK |
| `react-native-gesture-handler` | `~2.32.0` | `2.32.0` | ✅ Correcto para SDK 57 |
| `react-native-safe-area-context` | `~5.7.0` | `5.7.0` | ✅ OK |
| `react-native-screens` | `~4.26.0` | `4.26.0` | ✅ OK |
| `@react-navigation/native` | `^6.1.18` | (a verificar) | ⚠️ v6 con RN 0.86 — compatible [SUPUESTO] |
| `@react-navigation/stack` | `^6.4.1` | (a verificar) | ⚠️ Requiere GestureHandlerRootView wrapper |
| `@react-navigation/bottom-tabs` | `^6.6.1` | (a verificar) | ⚠️ Requiere @react-navigation/native instalado |
| `fuse.js` | `^7.5.0` | `7.5.0` | ✅ OK — puro JS, sin dependencias nativas |
| `axios` | `^1.7.9` | `1.7.9` | ✅ OK |

### 2.2 Paquetes críticos AUSENTES en package.json

| Paquete | Versión para SDK 57 | ¿Por qué falta? | Impacto |
|---|---|---|---|
| `expo-secure-store` | `~57.0.4` | No instalado | 🟡 Opcional para almacenar sesión; AsyncStorage es suficiente para entrega escolar per D9. |
| `react-native-reanimated` | `4.5.1` | No instalado | 🔴 Si algún módulo de navegación lo importa internamente, crash garantizado. R5 incumplido. |
| `expo-notifications` | `~57.0.22` | No instalado | 🔴 Push notifications imposibles. R6 incumplido. |
| `@react-native-community/netinfo` | `12.0.1` | No instalado | 🟡 Detección de red offline no implementable. |
| `expo-file-system` | `~57.0.7` | No instalado | 🟡 Necesario para limpiar archivos temporales de takePictureAsync. |

### 2.3 `scripts/patch-metro.js` — análisis

[VERIFICADO] `cars_morales_app/scripts/patch-metro.js`

El script **parchea** `node_modules/@expo/metro-file-map/build/crawlers/node/index.js` para corregir el comportamiento de `isSymbolicLink()` cuando el proyecto está dentro de **OneDrive**. OneDrive crea ReparsePoints (puntos de análisis) en Windows que Metro confunde con enlaces simbólicos, lo que hace que el bundler los omita o entre en bucle infinito.

**Cambio:**
```js
// ANTES:
const isSymbolicLink = entry.isSymbolicLink();

// DESPUÉS (patch):
const isSymbolicLink = entry.isSymbolicLink() && (fs.lstatSync ? !fs.lstatSync(file).isFile() : true);
```

**Veredicto:** Es un workaround válido y necesario para este entorno. [VERIFICADO — el proyecto está en OneDrive según el path `C:\Users\carlo\OneDrive\...`]. Este patch debe mantenerse y ejecutarse en `postinstall`.

**Cuando el patch NO se aplica** (ej. primer `npm install` antes de que `postinstall` corra), Metro puede crashear antes de arrancar con `EPERM` o no encontrar archivos. Esto es una causa de crash durante el setup inicial.

---

## 3. Análisis de App.js

[VERIFICADO] `cars_morales_app/App.js`

```
App.js:
- Importa React, StatusBar, NavigationContainer, createStackNavigator
- Importa LoginScreen, ScannerScreen, LocationScreen
- Importa MainTabNavigator
- NO importa GestureHandlerRootView (necesario para @react-navigation/stack)
- NO registra con registerRootComponent (lo hace expo/AppEntry.js)
```

**Estructura de navegación:**
```
Stack.Navigator (initialRoute: "Login")
├── "Login"   → LoginScreen (headerShown: false)
├── "Home"    → MainTabNavigator (headerShown: false) ← Punto de entrada post-login
├── "Scanner" → ScannerScreen
└── "Location"→ LocationScreen
```

**Hallazgo crítico:** `@react-navigation/stack` requiere que toda la app esté envuelta en `<GestureHandlerRootView>`. **Falta este wrapper en App.js.** Esto es una causa de crash conocida y documentada.

**Entry point:** `main: "expo/AppEntry.js"` → `expo/AppEntry.js` importa `registerRootComponent` y lo llama con `App`. [VERIFICADO] El archivo existe en `node_modules/expo/AppEntry.js`. Este patrón es válido y sigue siendo compatible con Expo SDK 57.

---

## 4. Análisis por Archivo `src/`

### 4.1 `src/services/api.js` [VERIFICADO]

- **BaseURL hardcodeada:** `'https://cars-morales-backend.onrender.com/api'` — funciona, pero no es configurable por entorno.
- **Token:** Se lee de AsyncStorage (inseguro). Debe migrarse a `expo-secure-store`.
- **Timeout:** 12 segundos — adecuado para cold start de Render.
- **401 handling:** Solo hace `console.warn`. No hay logout automático.
- **Interceptor de respuesta:** Maneja 401 pero no redirige.

### 4.2 `src/services/firebase.js` [VERIFICADO]

- Usa **Firebase JS SDK 13.1.0** (`firebase/app`, `firebase/firestore`).
- **Solo inicializa Firestore**, no FCM/Messaging.
- **API key expuesta en código:** `AIzaSyBMxyTiu17pf5q6rdesb9oP_K_OP8GHjuE` — debe ir en variables de entorno.
- **Firebase JS SDK en React Native** requiere configuración adicional de Metro para resolver módulos correctamente. Firebase 13.x tiene mejor soporte en RN que versiones anteriores, pero puede tener conflictos con el bundler.

### 4.3 `src/services/vehicleService.ts` [VERIFICADO]

- **Rutas incorrectas:** Llama a `/vehiculos` y `/vehiculos/{id}/estado` — el backend real usa `/api/vehicles` y `/api/vehicles/{id}/status`. [VERIFICADO comparando con 01_AUDITORIA_BACKEND.md]
- **Mock data hardcodeado:** `INITIAL_VEHICLES` con 5 vehículos de demo. Estos llenan AsyncStorage si el backend falla.
- **Tiene doble export:** El tipo `VehicleStatus` y la interfaz `Vehicle` están definidos TANTO en `vehicleService.ts` como en `types/vehicle.ts`. El import en `VehicleListScreen.tsx` trae de `types/vehicle`, pero el service también los exporta — potencial confusión.
- **evidenceUris:** Se guarda la URI del archivo temporal en AsyncStorage, violando el requisito de evidencia volátil (R2).

### 4.4 `src/screens/LoginScreen.js` [VERIFICADO]

- Llama a `POST /auth/login` — **ruta correcta** ✅
- Guarda el objeto `User` completo en AsyncStorage (`@cars_morales_user`) y genera un "token" falso: `auth-session-${data.id}` si el backend no retorna JWT.
- **Tiene modo offline:** Si falla el login, ofrece entrar con `'offline-tech-demo-token'`. ⚠️ Esto es un riesgo de seguridad que debe eliminarse en producción.
- No aplica validación de contraseña antes de enviar.
- Error messages podrían revelar si un usuario existe (pasa el `message` del backend directamente). Debe usar mensaje genérico.

### 4.5 `src/screens/ScannerScreen.js` [VERIFICADO]

- Usa `CameraView` + `onBarcodeScanned` — **solo lee QR/barcodes, NO hace OCR de texto**.
- El texto leído no pasa por ningún validador de formato de placa. `setPlateText(cleanText)` sin validación.
- Placa por defecto hardcodeada: `'MOR-4821-X'`.
- El botón "Validar y Enviar" no tiene validación real — acepta cualquier texto.
- **No implementa R4 (validación regex de placas, corrección OCR, múltiples frames).**

### 4.6 `src/screens/LocationScreen.js` [VERIFICADO]

- Usa `expo-location` ✅ — solicita permisos foreground correctamente.
- Envía a `POST /api/assistance/dispatch` — **endpoint NO existe en el backend** [VERIFICADO: 01_AUDITORIA_BACKEND.md sección 9 — NO ENCONTRADO].
- El error de endpoint inexistente está manejado con un `try/catch` silencioso con fallback — funciona offline pero no cumple R3.
- Payload incluye lat, lng, altitude, accuracy, timestamp, serviceType. Bien estructurado.

### 4.7 `src/screens/EvidenceCaptureScreen.tsx` [VERIFICADO]

- Llama a `POST /api/vehiculos/{vehicleId}/evidencias` — **endpoint NO existe** (backend usa `/api/vehicles`, y no hay endpoint de evidencias).
- Usa `takePictureAsync({ base64: true, skipProcessing: false })` — genera archivo temporal en caché del sistema. `volatilePhoto.uri` apunta a ese archivo temporal, que NO se borra.
- **El URI temporal se guarda en AsyncStorage** via `attachEvidenceToVehicle` — viola el requisito de evidencia volátil.
- El `base64` sí queda solo en RAM (state) si se usa así, pero la `uri` del archivo temporal persiste.

### 4.8 `src/screens/VehicleListScreen.tsx` [VERIFICADO]

- Implementa cache-first correctamente: AsyncStorage → API en segundo plano.
- Fuse.js configurado sobre `plate`, `brand`, `model`, `clientName` [SUPUESTO — no visible en snippet, pero importa Fuse].
- Llama a `fetchVehiclesFromApi` → que llama a `/vehiculos` (ruta incorrecta).
- Muestra todos los vehículos sin filtrar por usuario — correcto para Admin, incorrecto para Cliente.

### 4.9 `src/screens/NotificationsScreen.tsx` [VERIFICADO]

- **100% mock.** Solo muestra `INITIAL_NOTIFICATIONS` hardcodeadas. No hay integración FCM.
- No escucha notificaciones en foreground. No muestra push reales.

### 4.10 `src/navigation/MainTabNavigator.tsx` [VERIFICADO]

- Importa `StackNavigationProp` de `@react-navigation/stack` — requiere el paquete instalado.
- NO envuelve en `GestureHandlerRootView`.
- Usa emojis como íconos de tabs (funciona, pero no es la práctica recomendada).

### 4.11 `babel.config.js` [VERIFICADO]

```js
module.exports = function(api) {
  api.cache(true);
  return { presets: ['babel-preset-expo'] };
};
```

**Falta el plugin de reanimated:** `'react-native-reanimated/plugin'` debe ser el **último plugin** si se instala `react-native-reanimated`. Como aún no está instalado, esto no causa crash hoy, pero será necesario al instalarlo.

### 4.12 `tsconfig.json` [VERIFICADO — sin leer directamente]

TypeScript compila sin errores (`npx tsc --noEmit` retornó código 0 sin output). [VERIFICADO]

---

## 5. Diagnóstico del Crash — Hipótesis Ordenadas por Causa Raíz

> ⚠️ **Recomendación de Entorno (OneDrive):** El proyecto se encuentra dentro de `C:\Users\carlo\OneDrive\...`. Windows OneDrive utiliza ReparsePoints (puntos de reanálisis) que con frecuencia interfieren con el crawler de Metro bundler, disparando bucles infinitos, errores `EPERM` o fallos silenciosos en la carga de módulos. Si los errores persisten tras aplicar `patch-metro.js`, se recomienda fuertemente clonar o mover la carpeta de trabajo fuera de OneDrive (ej. `C:\proyectos\Cars_Morales`).

### T-00.0 — Fase Diagnóstica Obligatoria (Previa a Modificaciones)
Antes de alterar código, el implementador debe ejecutar y reportar:
1. `npx expo-doctor` para comprobar salud del proyecto y SDK.
2. `npx expo install --check` para verificar desalineación de módulos nativos.
3. `npx expo start --clear` capturando las primeras 100 líneas del log de error para identificar si el crash ocurre en tiempo de empaquetado (Metro) o en runtime nativo/JS.

---

### H1 — Problemas de resolución y bundling en Metro por Firebase 13.1.0 EAP ★★★★☆ ALTO

**Evidencia:** `firebase@^13.1.0` es una versión EAP (Early Access Program) inestable orientada a Crashlytics [VERIFICADO npm dist-tags]. El proyecto incluye `xhr2` en devDependencies y un `moduleNameMapper` en Jest (`^@firebase/util$`), lo que confirma antecedentes de fricción en la resolución de módulos. Además, el código solo importa `getFirestore` en `firebase.js` y no se utiliza en ninguna pantalla [VERIFICADO].

**Cómo confirmar:** El log de Metro muestra `Unable to resolve module @firebase/...` o errores de sintaxis/empaquetado durante el handshake inicial.

**Solución:** Actualizar a versión estable `~13.3.0` o remover la dependencia de Firebase JS SDK y `xhr2` si no hay consumo real de Firestore, delegando push a librerías nativas.

---

### H2 — Conflicto de archivos / ReparsePoints de OneDrive en Metro ★★★★☆ ALTO

**Evidencia:** El archivo `scripts/patch-metro.js` existe precisamente porque Metro falla al escanear directorios sincronizados por OneDrive. Si el desarrollador ejecuta `npx expo start` directamente en lugar del comando de script `npm start`, el parche no se ejecuta y Metro se congela o lanza errores de lectura de archivos.

**Cómo confirmar:** Errores `EPERM`, `EBUSY`, o Metro detenido en 0% durante el escaneo de carpetas.

---

### H3 — Ausencia de GestureHandlerRootView en App.js ★★★☆☆ MEDIO

**Evidencia:** `App.js` inicializa `@react-navigation/stack` sin envolver la jerarquía con `<GestureHandlerRootView style={{ flex: 1 }}>` [VERIFICADO]. Si bien en versiones recientes esto no siempre causa un crash inmediato al boot de React Native, **sí produce fallos en el reconocimiento de gestos, congelamiento de transiciones de pantalla o excepciones fatales al interactuar con stacks de navegación**.

**Cómo confirmar:** Advertencias o excepciones en consola: `GestureHandlerRootView was not found in the UIManager` o toques no responsivos.

---

### H4 — Desalineación del plugin de Reanimated en Babel / Config Plugins ★★☆☆☆ BAJO-MEDIO

**Evidencia:** `babel.config.js` solo tiene `babel-preset-expo` [VERIFICADO]. Si alguna dependencia de navegación o componente invoca `react-native-reanimated` sin el plugin Babel correspondiente, se produce una excepción inmediata de inicialización. (Nota: el plugin va en `babel.config.js`, no como plugin de Expo en `app.json`).

---

### H5 — Incompatibilidad de dependencias nativas frente a React Native 0.86 / SDK 57 ★★☆☆☆ BAJO

**Evidencia:** React Native 0.86 incluye la Nueva Arquitectura activada por defecto o cambios en APIs C++. Librerías nativas antiguas que no soporten RN 0.86 pueden fallar durante el build o en runtime. `npx expo install --check` identificará desajustes.

---

## 6. Matriz de Decisión Archivo por Archivo

| Archivo | Estado Actual | Decisión | Motivo |
|---|---|---|---|
| `App.js` | Falta GestureHandlerRootView, falta lógica de rol | **MODIFICAR** | Añadir wrapper, lógica de routing por rol (ADMIN/CLIENT), AuthContext |
| `app.json` | Sin foregroundImage en adaptiveIcon, permisos incompletos, encoding broken | **MODIFICAR** | Añadir foregroundImage, FCM config, limpiar encoding |
| `babel.config.js` | Falta plugin reanimated | **MODIFICAR** | Añadir `'react-native-reanimated/plugin'` al instalar reanimated |
| `package.json` | Falta expo-secure-store, reanimated, expo-notifications; firebase EAP | **MODIFICAR** | Añadir paquetes faltantes; upgradear firebase a latest stable |
| `tsconfig.json` | Funciona (tsc pasa sin errores) | **CONSERVAR** | Sin issues |
| `scripts/patch-metro.js` | Workaround válido para OneDrive | **CONSERVAR** | Necesario en este entorno |
| `src/services/api.js` | URL hardcoded, sin env var | **MODIFICAR** | URL a env var; timeout 15s + 1 retry; sin Bearer ni logout 401 (D9) |
| `src/services/firebase.js` | Inicializa Firestore innecesario; API key expuesta | **MODIFICAR** | Eliminar `getFirestore` y `db` (P3 no se usan); mover keys a env vars; preparar soporte push |
| `src/services/vehicleService.ts` | Rutas incorrectas, mock `INITIAL_VEHICLES`, tipos duplicados | **MODIFICAR** | Corregir rutas a `/api/vehicles`; ELIMINAR `INITIAL_VEHICLES` de producción (C12); usar `repairStatus.ts` canónico |
| `src/types/vehicle.ts` | Tipos duplicados vs vehicleService.ts | **MODIFICAR** | Importar `RepairStatus` canónico de `src/constants/repairStatus.ts`; unificar contrato con backend |
| `src/utils/validaciones.js` | Sin validador de placas | **MODIFICAR** | Crear `src/utils/validarPlaca.ts` con regex de placas mexicanas y normalizador |
| `src/navigation/MainTabNavigator.tsx` | Sin GestureHandlerRootView; no bifurca por rol | **MODIFICAR** | Reemplazar por `AdminTabNavigator` (5 tabs) y `ClientTabNavigator` (4 tabs) |
| `src/screens/LoginScreen.js` | Modo offline inseguro; errores exponen datos | **MODIFICAR** | Eliminar modo offline; errores genéricos ("Credenciales inválidas"); guardar User en AsyncStorage (D9) |
| `src/screens/HomeScreen.js` | Huérfano (no se usa en nav actual) | **ELIMINAR** | La navegación post-login bifurca directo a tabs de Admin o Cliente |
| `src/screens/ScannerScreen.js` | Barcode/QR sin OCR real; placa mock hardcoded | **MODIFICAR** | Implementar OCR REAL obligatorio (D6) con `expo-camera` + ML Kit; buffer de 3 frames y validación regex |
| `src/screens/LocationScreen.js` | Endpoint no existe en backend | **MODIFICAR** | Conectar a `POST /api/assistance/dispatch` (B3); renombrar/adaptar a `HelpRequestScreen` |
| `src/screens/VehicleListScreen.tsx` | Rutas incorrectas (`/vehiculos`); fallback a mock | **MODIFICAR** | Rutas correctas (`/api/vehicles`); eliminar mock fallback; Fuse.js sobre caché AsyncStorage |
| `src/screens/VehicleDetailScreen.tsx` | Status solo local; valores incompatibles con backend | **MODIFICAR** | Conectar a `PUT /api/vehicles/{id}/status` con los 4 valores canónicos (B10); disparar push |
| `src/screens/EvidenceCaptureScreen.tsx` | Archivos temporales no se purgan; endpoint no existe | **MODIFICAR** | Subir vía multipart a `POST /api/vehicles/{id}/evidence` (D5/B8); purgar temp con `expo-file-system` |
| `src/screens/NotificationsScreen.tsx` | 100% mock | **MODIFICAR** | Integrar `expo-notifications` con token nativo FCM (`getDevicePushTokenAsync`) y listeners reales |
| `src/screens/ProfileScreen.tsx` | Funcional básico | **MODIFICAR** | Mostrar rol y datos de usuario; registrar token FCM en backend; logout seguro |
| `__tests__/firebase.integration.test.js` | Test de integración | **CONSERVAR / LIMPIAR** | Actualizar si se remueve Firestore |
| `__tests__/validaciones.test.js` | Tests genéricos | **MODIFICAR** | Añadir test cases exhaustivos para placas |
| Pantalla: `ClientVehicleScreen` | NO EXISTE | **CREAR** | Vista de vehículos propios para rol CLIENT (`GET /api/vehicles/user/{id}`) |
| Pantalla: `VehicleRegisterScreen` | NO EXISTE | **CREAR** | Formulario idéntico a la web (modelo, placa, cliente web / de paso, cotización) |
| Pantalla: `EmergencyAlertScreen` | NO EXISTE | **CREAR** | Lista de alertas de auxilio vial para el admin |
| Contexto: `AuthContext.tsx` | NO EXISTE | **CREAR** | Gestión de sesión global, User en AsyncStorage, `login(user)`, `logout()` (D9) |
| Tema: `src/theme/` | NO EXISTE | **CREAR** | Tokens extraídos de `index.css` de la web (dorado `#D4A017`, dark theme, radios, tipografías) |

