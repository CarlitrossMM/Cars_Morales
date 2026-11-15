# 07 — Arquitectura App Móvil · Cars Morales

> **FINAL — Revisión 4 (congelado)**
> **Rol:** Arquitecto de Software Senior y Auditor Técnico. Especificación técnica orientada a funcionalidad operativa directa de punta a punta.

---

## 1. SDK y Versiones Objetivo

| Paquete | Versión objetivo | Estado |
|---|---|---|
| `expo` | `~57.0.27` | ✅ Instalado. SDK 57 es la versión estable y latest de Expo (`sdk-57`). |
| `react-native` | `0.86.3` | ✅ Instalado. Es el runtime oficial compatible con Expo SDK 57 según `bundledNativeModules.json` [VERIFICADO]. |
| `react` | `19.2.3` | ✅ Instalado. Versión oficial requerida por React Native 0.86. |

**Decisión:** Se mantiene Expo SDK 57. Riesgo mínimo.

---

## 2. Dependencias — Paquetes a Instalar, Conservar y Eliminar

### 2.1 Paquetes a Instalar con `npx expo install`

| Paquete | Versión gestionada por Expo | Prioridad | Motivo |
|---|---|---|---|
| `expo-notifications` | `~57.0.22` | **P0** | Recepción de notificaciones push nativas FCM (D10 / R6). |
| `expo-file-system` | `~57.0.7` | **P0** | Eliminación de archivos temporales de cámara tras captura y subida (D11). |
| `expo-image-manipulator` | `~57.0.0` | **P0** | Compresión de fotografías antes de subida multipart a base de datos (D11). |
| `@react-native-ml-kit/text-recognition` | latest | **P0** | Reconocimiento óptico de caracteres (OCR) de placas on-device obligatorio (D6 / C2). |
| `@react-native-community/netinfo` | `12.0.1` | **P1** | Detección de conectividad para fallback a caché local (AsyncStorage). |
| `react-native-reanimated` | `4.5.1` | **P2** | Animaciones visuales sutiles (FadeIn, pulso de scanner). |
| `@expo-google-fonts/inter` | latest | **P2** | Tipografía idéntica a la web (si se omite, usar fuente de sistema con misma jerarquía). |
| `@expo-google-fonts/outfit` | latest | **P2** | Tipografía para encabezados idéntica a la web. |

### 2.2 Paquetes a Conservar (Ya Instalados en `package.json`)
- `@react-native-async-storage/async-storage` (`2.2.0`) — Almacén principal de sesión y caché local de vehículos.
- `expo-camera` (`~57.0.6`) — Visor de cámara para scanner OCR y captura de evidencias.
- `expo-location` (`~57.0.20`) — Geolocalización GPS para solicitud de auxilio vial.
- `@react-navigation/native`, `@react-navigation/stack`, `@react-navigation/bottom-tabs` — Navegación bifurcada.
- `react-native-gesture-handler` (`~2.32.0`) — Manejo de gestos (requiere `GestureHandlerRootView`).
- `react-native-safe-area-context`, `react-native-screens` — Soporte nativo de navegación.
- `fuse.js` (`^7.5.0`) — Búsqueda difusa de vehículos sobre caché local.
- `axios` (`^1.7.9`) — Cliente HTTP para backend REST.

### 2.3 Paquetes a Eliminar (D12)
- `firebase`: **ELIMINAR**. No se usa Firebase JS SDK en la app. El push se gestiona con `expo-notifications` + `google-services.json`.
- `xhr2`: **ELIMINAR**. Dependencia obsoleta de desarrollo.
- Eliminar de `jest` en `package.json` el bloque `moduleNameMapper` que apunta a `@firebase/util`.

---

## 3. Configuración en `app.json` y Babel

### 3.1 `app.json` (Plugins y Permisos)
```json
{
  "expo": {
    "name": "Cars Morales",
    "slug": "cars-morales-app",
    "scheme": "carsmorales",
    "icon": "./assets/icon.png",
    "splash": {
      "image": "./assets/splash.png",
      "resizeMode": "contain",
      "backgroundColor": "#060A13"
    },
    "plugins": [
      ["expo-camera", {
        "cameraPermission": "Cars Morales requiere acceso a la cámara para escanear placas y capturar evidencia fotográfica."
      }],
      ["expo-location", {
        "locationWhenInUsePermission": "Cars Morales requiere su ubicación para despachar asistencia vial de emergencia."
      }],
      ["expo-notifications", {
        "icon": "./assets/notification-icon.png",
        "color": "#060A13",
        "sounds": []
      }],
      ["expo-file-system"]
    ],
    "android": {
      "package": "com.carsmorales.app",
      "googleServicesFile": "./google-services.json",
      "adaptiveIcon": {
        "foregroundImage": "./assets/adaptive-icon.png",
        "backgroundColor": "#060A13"
      }
    }
  }
}
```

### 3.2 `babel.config.js` y Reanimated (C4 / T-00.4)
> ⚠️ **Configuración de Reanimated en SDK 57:**
> `react-native-reanimated` **NO** se coloca en `app.json > plugins`.
> En `babel.config.js`, se agrega como último plugin:
```js
module.exports = function(api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      'react-native-reanimated/plugin' // SIEMPRE al final
    ],
  };
};
```
> **Verificación requerida:** Si al arrancar Metro advierte que `babel-preset-expo` ya maneja reanimated o worklets, el implementador verifica si el plugin explícito es redundante y ajusta acorde.

---

## 4. Estructura de Directorios en `src/`

```
src/
├── context/
│   └── AuthContext.tsx               ← Sesión global sin JWT: user, login(user), logout()
│
├── constants/
│   └── repairStatus.ts               ← Estados canónicos referenciando tokens de Colors
│
├── theme/                            ← Identidad visual de la web (index.css)
│   ├── colors.ts                     ← Paleta gold #D4A017, dark theme (#060A13, #111827)
│   ├── typography.ts                 ← Inter/Outfit o fuentes de sistema equivalentes
│   ├── spacing.ts                    ← Espaciados (sm=8, md=12, lg=16, xl=24)
│   ├── radius.ts                     ← Radios de borde (sm=8, md=12, lg=16, xl=24)
│   ├── shadows.ts                    ← Elevaciones nativas
│   ├── images.ts                     ← Logo oficial carslogo.jpg
│   └── index.ts                      ← Barrel export
│
├── navigation/                       ← Flujo bifurcado por rol (C3 / C13)
│   ├── RootNavigator.tsx             ← Splash / AuthNavigator / AppNavigator (Admin vs Client)
│   ├── AdminTabNavigator.tsx         ← 5 Tabs para ADMIN
│   ├── ClientTabNavigator.tsx        ← 4 Tabs para CLIENT
│   └── types.ts                      ← ParamLists tipadas para React Navigation
│
├── screens/
│   ├── auth/
│   │   ├── LoginScreen.tsx           ← Login email/pwd → POST /api/auth/login (guarda user)
│   │   └── RegisterScreen.tsx        ← Registro → POST /api/auth/register (rol CLIENT)
│   ├── admin/
│   │   ├── AdminDashboardScreen.tsx  ← Métricas y conteos reales del taller
│   │   ├── VehicleListScreen.tsx     ← Cache-first AsyncStorage + Fuse.js fuzzy search
│   │   ├── VehicleDetailScreen.tsx   ← Detalle, cotización, picker status y vincular cliente web
│   │   ├── VehicleRegisterScreen.tsx ← Registro estricto (placa normalizada, cliente web o de paso)
│   │   ├── EvidenceCaptureScreen.tsx ← Captura cámara, compresión < 600KB, upload multipart y purga
│   │   └── EmergencyAlertScreen.tsx  ← Alertas activas de auxilio con deep link a Google Maps
│   ├── client/
│   │   ├── ClientVehicleScreen.tsx   ← GET /api/vehicles/user/{id} con id propio
│   │   ├── HelpRequestScreen.tsx     ← Despacho GPS de auxilio vial (POST /assistance/dispatch)
│   │   └── NotificationsScreen.tsx   ← Historial de push recibidos en dispositivo
│   └── shared/
│       ├── ScannerScreen.tsx         ← Scanner OCR continuo ML Kit (D6) con buffer 3 frames
│       └── ProfileScreen.tsx         ← Perfil, registro token FCM nativo y logout
│
├── services/
│   ├── api.ts                        ← Axios instance, baseURL configurable, timeout 15s + 1 retry
│   ├── authService.ts                ← Wrappers para login y register
│   ├── vehicleService.ts             ← GET/POST/PUT /api/vehicles, link-user, evidencias
│   ├── emergencyService.ts           ← Solicitudes y listado de auxilio vial
│   └── notificationService.ts        ← FCM listeners, canal Android, getDevicePushTokenAsync
│
├── utils/
│   └── validarPlaca.ts               ← Algoritmo determinista estricto (Formato A y B) y corrección OCR
│
└── types/
    └── vehicle.ts                    ← Interfaces Vehicle, RepairStatus, User, Emergency
```

---

## 5. Navegación por Rol (C3 / C13)

```
App.js (GestureHandlerRootView)
└── NavigationContainer
    └── AuthProvider
        └── RootNavigator
            ├── SplashScreen (mientras isLoading = true)
            ├── AuthNavigator (si user = null)
            │   ├── LoginScreen
            │   └── RegisterScreen
            └── AppNavigator (bifurcación por user.role):
                ├── if (user.role === 'ADMIN')  → AdminTabNavigator (5 tabs)
                └── if (user.role === 'CLIENT') → ClientTabNavigator (4 tabs)
```

### 5.1 AdminTabNavigator (5 Tabs)
1. **"Dashboard"** → `AdminDashboardScreen` (métricas de vehículos y citas).
2. **"Vehículos"** → `VehicleListStack`:
   - `VehicleListScreen` (lista con Fuse.js)
   - `VehicleDetailScreen` (detalle, cambio de status, cotización, botón "Vincular a cuenta web")
   - `VehicleRegisterScreen` (formulario con validación estricta de placa)
   - `EvidenceCaptureScreen` (cámara de evidencia y subida)
3. **"Scanner"** → `ScannerScreen` (OCR continuo de placas).
4. **"Alertas"** → `EmergencyAlertScreen` (solicitudes de auxilio vial de clientes).
5. **"Perfil"** → `ProfileScreen` (datos del admin, token FCM y botón logout).

### 5.2 ClientTabNavigator (4 Tabs)
1. **"Mis Vehículos"** → `ClientVehicleScreen` (consulta `GET /api/vehicles/user/{user.id}`).
2. **"Ayuda"** → `HelpRequestScreen` (solicitud GPS de auxilio vial).
3. **"Notificaciones"** → `NotificationsScreen` (historial de notificaciones push recibidas).
4. **"Perfil"** → `ProfileScreen` (datos del cliente, token FCM y botón logout).

---

## 6. Manejo de Estado y Autenticación Sin JWT (D9 / C3 / C8)

### `AuthContext.tsx` — Interfaz Simplificada
```ts
export interface UserData {
  id: number;
  name: string;
  email: string;
  role: 'ADMIN' | 'CLIENT';
  wearablePin?: string;
  fcmToken?: string;
}

export interface AuthContextValue {
  user: UserData | null;
  isLoading: boolean;
  login: (userData: UserData) => Promise<void>;
  logout: () => Promise<void>;
  isAdmin: boolean;  // user?.role === 'ADMIN'
  isClient: boolean; // user?.role === 'CLIENT'
}
```

### Flujo Operativo:
1. **Al iniciar la app:**
   - Lee `@cars_morales_user` de `AsyncStorage`.
   - Si existe: `setUser(JSON.parse(raw))`.
   - `setIsLoading(false)`.
2. **Al llamar `login(userData)`:**
   - Guarda `userData` en `AsyncStorage` bajo `@cars_morales_user`.
   - `setUser(userData)`.
3. **Al llamar `logout()`:**
   - Borra `@cars_morales_user` de `AsyncStorage`.
   - `setUser(null)`.
4. **Configuración de `api.ts`:**
   - `baseURL = process.env.EXPO_PUBLIC_API_URL || 'https://cars-morales-backend.onrender.com/api'`.
   - `timeout = 15000` (15 segundos para cold start de Render).
   - **NO se agregan cabeceras Bearer.**
   - **NO hay interceptor de logout por 401.**
   - Un reintento simple ante errores de red (código de estado >= 500 o timeout).

---

## 7. Estrategia de Caché Local

- **Admin:** Cache-first en `AsyncStorage` (`@cars_morales_vehicles_cache`).
  - Muestra la caché de inmediato. En segundo plano llama `GET /api/vehicles` y actualiza la caché.
  - Búsqueda difusa instantánea con `Fuse.js` (campos indexados: `plate`, `model`, `ownerName`, peso 0.4, 0.4, 0.2).
  - Si la API falla por red, se conserva la caché.
  - **Eliminación de Mock (C12):** `INITIAL_VEHICLES` queda totalmente eliminado. Si no hay red y no hay caché, se muestra pantalla vacía indicando que no hay conexión.
- **Cliente:** Consulta directa a `GET /api/vehicles/user/{user.id}`. Sin caché compartida entre usuarios.

---

## 8. Validador y Normalizador de Placas (D14 / C1 / R4-1 — Especificación Canónica)

**Archivo:** `src/utils/validarPlaca.ts`
> ⚠️ **REGLA ESTRICTA (C1 / R4-1):** Esta especificación es la ÚNICA válida para la app móvil y es idéntica a T-03.9. Se prohíbe el uso de patrones permisivos en la app móvil.

### 8.1 Tipos y Exportaciones
```ts
export interface PlacaResultado {
  placa: string;          // Formato normalizado con guiones (ej. 'QRO-123-A')
  clave: string;          // Solo caracteres alfanuméricos sin guiones (ej. 'QRO123A')
  sustituciones: number;  // 0, 1 o 2
  formato: 'A' | 'B';
}

export function normalizarPlaca(texto: string): string | null;
export function validarPlaca(texto: string): boolean;
export function extraerPlacaDeTextoOCR(bloques: string[]): PlacaResultado | null;
export function claveBusqueda(texto: string): string;
```

### 8.2 Patrones Oficiales Únicos
- **Formato A (3 letras, 3 dígitos, 1 letra):** `^[A-Z]{3}-\d{3}-[A-Z]$` (ej. `QRO-123-A`)
- **Formato B (2 letras, 4 dígitos, 1 letra):** `^[A-Z]{2}-\d{4}-[A-Z]$` (ej. `MO-1234-X`)

*Ambos patrones se evalúan estrictamente en MAYÚSCULAS, con guiones exactos, sin flag `i` y SIN dígito en la última posición.*

### 8.3 Algoritmo Determinista con Pista de Layout (`normalizarPlaca`)
1. **Entrada cruda y Pista de Layout:**
   - Convertir a mayúsculas y aplicar `trim()`.
   - Separar la entrada cruda por delimitadores `[\s-]+`.
   - Si las longitudes de los tokens son exactamente `[3, 3, 1]` → **Pista "A"**.
   - Si las longitudes de los tokens son exactamente `[2, 4, 1]` → **Pista "B"**.
   - En cualquier otro caso → **Sin pista**.
2. **Limpieza y Longitud:**
   - Eliminar todo carácter fuera de `[A-Z0-9]`.
   - Si la longitud resultante no es exactamente **7**, retornar `null`.
3. **Formatos a Evaluar:**
   - Si hay pista ("A" o "B"): **SOLO se evalúa el formato indicado por la pista**. Si ese formato falla, retornar `null` inmediatamente **SIN probar el otro formato**.
   - Si no hay pista: se evalúan ambos formatos (**A y B**).
   - Clases esperadas por posición:
     - Formato A: `[L, L, L, D, D, D, L]`
     - Formato B: `[L, L, D, D, D, D, L]`
4. **Evaluación de Formato (Match Exacto y Correcciones Posicionales):**
   - **Match exacto:** Si los 7 caracteres coinciden con las clases de ese formato → 0 sustituciones.
   - **Correcciones OCR por posición (máximo 2 sustituciones en total):**
     - Donde se espera **LETRA (L)**: `'0'→'O'`, `'1'→'I'`, `'2'→'Z'`, `'5'→'S'`, `'8'→'B'`.
     - Donde se espera **DÍGITO (D)**: `'O'→'0'`, `'I'→'1'`, `'Z'→'2'`, `'S'→'5'`, `'B'→'8'`.
     - Un carácter de clase contraria sin regla de mapeo descalifica ese formato por completo.
     - Si el conteo total de sustituciones requeridas es > 2, el formato queda descalificado.
5. **Desempate:**
   - Si ambos formatos resultan válidos (solo cuando no hay pista): gana el formato con menor cantidad de sustituciones.
   - Si hay empate en número de sustituciones (ej. 1 y 1): descartar y retornar `null` (caso ambiguo).
6. **Reinsertar guiones:**
   - Según el formato ganador:
     - Formato A: `XXX-000-X` (guiones tras índice 3 y 6: `clean[0..2] + '-' + clean[3..5] + '-' + clean[6]`).
     - Formato B: `XX-0000-X` (guiones tras índice 2 y 6: `clean[0..1] + '-' + clean[2..5] + '-' + clean[6]`).

### 8.4 Extracción de Texto OCR (`extraerPlacaDeTextoOCR`)
- Recibe las líneas y elementos de texto reconocidos por ML Kit.
- Ventana deslizante multi-token con buffer de separación de hasta 3 caracteres (espacios o guiones):
  1. Cada línea individual limpia.
  2. Tokens individuales.
  3. Secuencias adyacentes de 2 a 3 tokens de una misma línea separados por espacios o guiones que sumen exactamente 7 caracteres alfanuméricos.
- **Regla estricta:** NUNCA concatenar líneas diferentes ni aplicar ventanas sobre párrafos largos.
- El primer candidato para el que `normalizarPlaca(candidato) !== null` genera el `PlacaResultado`.

### 8.5 Clave de Búsqueda (`claveBusqueda`)
- Retorna la placa limpia en `[A-Z0-9]` sin guiones (ej. `"QRO123A"`).
- Al buscar vehículos en la caché local o API, se comparan las claves de ambos lados. Esto garantiza encontrar registros antiguos creados en la web sin guiones (ej. `"UMX-2918"` -> clave `"UMX2918"`).
- Si la placa provino de OCR con sustituciones, la app busca con la clave corregida Y con la clave cruda sin sustitución.

### 8.6 Casos de Prueba Verificados a Mano

| Entrada | Normalizado (`normalizarPlaca`) | Válido (`validarPlaca`) | Notas del Algoritmo |
|---|---|---|---|
| `"QRO-123-A"` | `"QRO-123-A"` | `true` | Pista A `[3,3,1]`. Match exacto Formato A (0 sust). |
| `"qro123a"` | `"QRO-123-A"` | `true` | Sin pista. A da 0 sust; B da 1 sust ('O' pos 2). Gana A (0 vs 1). |
| `" QR 1234 B "` | `"QR-1234-B"` | `true` | Pista B `[2,4,1]`. Match exacto Formato B (0 sust). |
| `"AB1234C"` | `"AB-1234-C"` | `true` | Sin pista. B da 0 sust; A da 1 sust ('1' pos 2). Gana B (0 vs 1). |
| `"QR0-123-A"` | `"QRO-123-A"` | `true` | Pista A `[3,3,1]`. Evalúa SOLO Formato A: pos 2 es '0'→'O' (1 sust). Formato B no se evalúa por la pista. |
| `"QR0123A"` | `"QR-0123-A"` | `true` | Sin pista. Formato B match exacto (0 sust). Formato A requiere 1 sust ('0'→'O'). Gana B (0 vs 1). [Caso de ambigüedad sin separadores]. |
| `"QRO-I23-A"` | `"QRO-123-A"` | `true` | Pista A `[3,3,1]`. Pos 3: 'I'→'1' (1 sust). |
| `"QRO-12S-A"` | `"QRO-125-A"` | `true` | Pista A `[3,3,1]`. Pos 5: 'S'→'5' (1 sust). |
| `"MO-1234-5"` | `"MO-1234-S"` | `true` | Pista B `[2,4,1]`. Pos 6: '5'→'S' (1 sust). |
| `"12-AB"` | `null` | `false` | Longitud limpia 4 != 7. |
| `"AB-1"` | `null` | `false` | Longitud limpia 3 != 7. |
| `"ABCDEFGH"` | `null` | `false` | Longitud limpia 8 != 7. |
| `"QUERETARO"` | `null` | `false` | Longitud limpia 9 != 7. |
| `"ABC-1234"` | `null` | `false` | Sin pista. Última posición '4' no tiene mapeo a letra para Formato A; pos 2 'C' no tiene mapeo a dígito para Formato B. |
| `"UMX-2918"` | `"UMX-291-B"` | `true` | [CASO AMBIGUO]: Sin pista. Pos 6: '8'→'B' en A (1 sust). Formato B inválido ('X' pos 2). Búsqueda usa clave corregida `UMX291B` y clave cruda `UMX2918`. |

### 8.7 Buffer de Confirmación (C1)
- La app acumula lecturas consecutivas: **Requiere 3 lecturas válidas idénticas consecutivas** para activar la confirmación.
- Las lecturas nulas se ignoran (no suman ni reinician el contador).
- Una lectura válida distinta reinicia el conteo en 1 con la nueva placa.
- Lecturas con más de 5 segundos de antigüedad son descartadas.
- El valor del buffer es **3** tanto en arquitectura como en tareas.

---

## 9. Evidencia Fotográfica Persistente en Base de Datos (D11 / C9)

### 9.1 Almacenamiento en BD PostgreSQL
- Las fotos se almacenan en la columna binaria `image_data` de tipo `BYTEA` dentro de la tabla `vehicle_evidence` (PostgreSQL / Supabase).
- No se guarda en filesystem ni Supabase Storage.
- En Spring Data JPA se mapea con `@Column(name = "image_data", columnDefinition = "bytea")` y **SIN `@Lob`** (en PostgreSQL `@Lob byte[]` suele mapearse a `oid` en lugar de `bytea`).

### 9.2 Optimización y Purga en el Dispositivo Móvil
1. **Captura:** `CameraView.takePictureAsync({ quality: 0.7, skipProcessing: false })`.
2. **Compresión:** `ImageManipulator.manipulateAsync` reduciendo ancho a máx. 1280 px, formato JPEG, calidad 0.7. Peso final estimado: 300 KB – 600 KB (límite del servidor: 5 MB).
3. **Envío Multipart:** `FormData` con `file` y `tipo` enviado a `POST /api/vehicles/{id}/evidence`.
4. **Purga Inmediata:** En el bloque `finally` de la subida (éxito o fallo):
   - Eliminar el archivo temporal invocando `FileSystem.deleteAsync(photoUri, { idempotent: true })`.
   - [SUPUESTO / Verificación T-00.3]: Si en Expo SDK 57 la función clásica reside en `expo-file-system/legacy`, el implementador importa desde allí.
   - NUNCA persistir la URI temporal local en `AsyncStorage`.

---

## 10. Escáner OCR de Placas (D6 / C2)

### 10.1 Obligatoriedad y Librería
El OCR de placas es obligatorio (D6) utilizando `@react-native-ml-kit/text-recognition`.
- Requiere **Development Build (EAS)** con APK para Android.

### 10.2 Spike Técnico Obligatorio (T-08.0 — P0)
- **Criterios de éxito:** Reconocer correctamente al menos 3 de 5 placas físicas o fotos nítidas con tiempo de OCR < 2.5 segundos por lectura.
- **Plan B:** `react-native-vision-camera` + frame processor de OCR.
- **Plan C:** Disparo mediante `expo-image-picker` (`launchCameraAsync`) pasando la foto a ML Kit.
- [SUPUESTO]: Compatibilidad de `@react-native-ml-kit/text-recognition` con React Native 0.86 / Expo SDK 57. Se verifica con `npx expo-doctor` tras la instalación.

### 10.3 Modo de Escaneo en `ScannerScreen.tsx`
- Escaneo continuo mientras la pantalla esté enfocada mediante un temporizador de ~1000 ms.
- En cada ciclo: captura snapshot -> corre OCR -> borra el archivo temporal de snapshot.
- Se proporciona también un botón manual de captura.
- Sonido del obturador: [SUPUESTO] en Android `takePictureAsync` puede emitir sonido del sistema; si la opción `shutterSound: false` es soportada, se deshabilita para el escaneo continuo.
- Al confirmarse la placa (3 lecturas iguales):
  1. Mostrar modal/pantalla de confirmación con la placa en input editable.
  2. Al presionar "Continuar": buscar con `claveBusqueda` en caché local y luego en API (`GET /api/vehicles`).
  3. Si existe: navegar a `VehicleDetailScreen`.
  4. Si no existe: navegar a `VehicleRegisterScreen` con la placa prellenada.
  5. Siempre disponible opción de captura manual.

---

## 11. Development Build con EAS (D8 / C3)

El APK de desarrollo es indispensable para ejecutar código nativo de ML Kit y notificaciones push.

### Procedimiento de Generación de APK:
1. `eas.json` con perfil `development` (`buildType: "apk"`).
2. [USUARIO]: En Firebase Console (proyecto `carsmorales-d60f3`), agregar una aplicación Android con el package exacto `com.carsmorales.app`.
3. [USUARIO]: Descargar el archivo `google-services.json` resultante y colocarlo en la raíz de `cars_morales_app/`.
4. Ejecutar `eas build --profile development --platform android`.
5. Descargar el APK e instalarlo en el dispositivo físico Android.
6. Iniciar servidor Metro local: `npx expo start --dev-client`.

---

## 12. Notificaciones Push FCM Nativas (D10 / C6 / R4-3)

### 12.1 Hook Centralizado `useRegisterPushToken` (T-09.1)
- El registro del token no se acopla a pantallas individuales (como `ProfileScreen`), sino que se gestiona mediante el hook reactivo `useRegisterPushToken`:
  ```ts
  // src/hooks/useRegisterPushToken.ts
  export function useRegisterPushToken() {
    const { user } = useAuth();
    useEffect(() => {
      if (!user?.id) return;
      (async () => {
        const { status } = await Notifications.requestPermissionsAsync();
        if (status !== 'granted') return;
        const token = (await Notifications.getDevicePushTokenAsync()).data;
        await api.put(`/users/${user.id}/fcm-token`, { fcmToken: token });
      })().catch(console.error);
    }, [user?.id]);
  }
  ```
- **Regla de despacho en backend (D10 / T-05.B10):**
  - Al cambiar status en `PUT /api/vehicles/{id}/status`:
  - Se despacha a `vehicle.user.fcmToken`.
  - Si el vehículo no tiene usuario vinculado (`vehicle.user == null`), no se envía push.
  - Si `vehicle.user != null` pero su `fcmToken` es nulo, usa `vehicle.fcmToken` como respaldo.

### 12.2 Configuración del Canal Android y Notificaciones en Primer Plano
- **Canal Android:** Se crea al inicializar la app con id `'cars_morales_status'`, nombre `'Estado de Vehículo'`, e importancia `Notifications.AndroidImportance.HIGH`.
- **Manejo en Primer Plano (Foreground):**
  ```ts
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
  ```
- **Navegación al interactuar con el Push:**
  `Notifications.addNotificationResponseReceivedListener` extrae `data.vehicleId` o navega a `ClientVehicleScreen` mediante `navigationRef`.
- **Payload estructurado en Firebase Admin SDK (Backend):**
  - `notification`: título y cuerpo descriptivo del estado.
  - `data`: `{ type: "VEHICLE_STATUS", status: vehicle.repairStatus, vehicleId: String(vehicle.id) }`.
  - `AndroidConfig`: con `channelId("cars_morales_status")` y `Priority.HIGH`.
- **Caso B5:** Al recibir auxilio vial (`POST /assistance/dispatch`), push prioritario a administradores (`user.role === 'ADMIN'`).

---

## 13. Variables de Entorno (`.env`)

En `cars_morales_app/.env` (D12 — sin claves de Firebase JS SDK):
```
EXPO_PUBLIC_API_URL=https://cars-morales-backend.onrender.com/api
```
Cualquier archivo `.env` y `google-services.json` deben estar incluidos en `.gitignore`.
