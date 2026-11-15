# 08 — Tareas de Implementación · Cars Morales App Móvil

> **FINAL — Revisión 4 (congelado)**
> **Para:** Implementador (Gemini o desarrollador asignado).
> **Prioridad única:** Proyecto escolar con urgencia. La aplicación debe FUNCIONAR de punta a punta. Se elimina JWT y endurecimiento de seguridad (D9).
>
> **Reglas de Trabajo:**
> 1. **Prioridades:** Cada tarea está etiquetada con `[P0]` (indispensable para funcionamiento), `[P1]` (importante) o `[P2]` (opcional, solo si todo lo demás pasó QA). **Ejecuta siempre las tareas [P0] primero dentro de cada bloque.**
> 2. **Checkpoints:** Al terminar cada bloque, detén tu turn y reporta resultados antes de pasar al siguiente.
> 3. **Tareas `[USUARIO]`:** Al encontrar una tarea `[USUARIO]`, detente y solicita que el dueño la realice manualmente.
> 4. **Verificación de dependencias:** Revisa la tabla de dependencias antes de iniciar cada tarea.
> 5. **Simplicidad:** Ante dos alternativas, elige siempre la más simple que funcione y que menos archivos toque.

---

## Tabla de Dependencias por Tarea

| Tarea ID | Tipo | Prioridad | Nombre de la Tarea | Depende Directamente De |
|---|---|---|---|---|
| **T-00.0** | [MOVIL] | **P0** | Diagnóstico inicial (expo-doctor, check, startup log) | — |
| **T-00.1** | [MOVIL] | **P0** | GestureHandlerRootView en App.js | T-00.0 |
| **T-00.2** | [MOVIL] | **P0** | Eliminar firebase JS, xhr2 y jest config (D12) | T-00.0 |
| **T-00.3** | [MOVIL] | **P0** | Instalar paquetes faltantes con expo install | T-00.2 |
| **T-00.4** | [MOVIL] | **P2** | Plugin de Reanimated en babel.config.js | T-00.3 |
| **T-00.5** | [MOVIL] | **P0** | Configurar plugins y permisos en app.json | T-00.3 |
| **T-00.6** | [MOVIL] | **P0** | Crear .env básico sin variables Firebase | T-00.2 |
| *Bloque 1* | — | — | *DIFERIDO — ver 12_ANEXO_DIFERIDO.md* | — |
| **T-02.1** | [MOVIL] | **P0** | Crear eas.json (perfil development APK) | T-00.5 |
| **T-02.2** | [MOVIL] | **P0** | Configurar scheme y projectId en app.json | T-02.1 |
| **T-02.U1**| [USUARIO] | **P0** | Cuenta Expo y eas login / eas init | T-02.2 |
| **T-02.U2**| [USUARIO] | **P0** | Registrar app Android en Firebase y descargar google-services.json | T-02.U1 |
| **T-02.U3**| [USUARIO] | **P0** | Compilar APK con eas build | T-02.U2 |
| **T-02.U4**| [USUARIO] | **P0** | Instalar APK en teléfono Android | T-02.U3 |
| **T-03.1** | [MOVIL] | **P0** | Crear tokens de tema en src/theme/ | T-00.1 |
| **T-03.1-F**| [MOVIL] | **P2** | Tipografías personalizadas Inter/Outfit (opcional) | T-03.1 |
| **T-03.2** | [MOVIL] | **P0** | Assets de logo basados en carslogo.jpg (225x225) | T-00.5 |
| **T-03.3** | [MOVIL] | **P0** | AuthContext.tsx simplificado sin JWT (login/logout) | T-03.1 |
| **T-03.4** | [MOVIL] | **P0** | Configurar api.ts (sin Bearer, timeout 15s, 1 retry) | T-00.6, T-03.3 |
| **T-03.6** | [MOVIL] | **P0** | Refactorizar App.tsx (AuthProvider + RootNavigator) | T-00.1, T-03.3 |
| **T-03.7** | [MOVIL] | **P0** | Constantes repairStatus.ts referenciando Colors | T-03.1 |
| **T-03.8** | [MOVIL] | **P0** | authService.ts, emergencyService.ts y eliminar HomeScreen | T-03.4 |
| **T-03.9** | [MOVIL] | **P0** | Módulo Compartido validarPlaca.ts (C1/R4-1) | T-00.0 |
| **T-04.1** | [MOVIL] | **P0** | LoginScreen.tsx conectado a /auth/login (guarda User) | T-03.3, T-03.4 |
| **T-04.2** | [MOVIL] | **P0** | RegisterScreen.tsx conectado a /auth/register (rol CLIENT) | T-03.3, T-03.4 |
| **T-05.B10**| [BACK] | **P0** | Canonicalizar repairStatus y regla de push D10 en backend | — |
| **T-05.B7** | [BACK] | **P0** | Endpoint PUT /users/{id}/fcm-token (sin JWT) | — |
| **T-05.B3** | [BACK] | **P0** | Entidad Emergency + POST /assistance/dispatch | — |
| **T-05.B4** | [BACK] | **P0** | Endpoint GET /assistance/emergencies | T-05.B3 |
| **T-05.B5** | [BACK] | **P1** | Push FCM a administradores en emergencia | T-05.B3, T-05.B7 |
| **T-05.B8** | [BACK] | **P0** | Tabla vehicle_evidence (BYTEA) + 3 endpoints evidencia | — |
| **T-05.B-link**|[BACK] | **P1** | Endpoint PUT /vehicles/{id}/link-user (D13) | — |
| **T-06.1** | [MOVIL] | **P0** | ClientVehicleScreen.tsx (GET /vehicles/user/{id}) | T-03.4, T-04.1 |
| **T-06.2** | [MOVIL] | **P0** | HelpRequestScreen.tsx (GPS + /assistance/dispatch) | T-03.4, T-05.B3 |
| **T-07.1** | [MOVIL] | **P0** | AdminDashboardScreen.tsx con métricas de taller | T-03.4, T-04.1 |
| **T-07.2** | [MOVIL] | **P0** | VehicleListScreen.tsx (Fuse.js, ruta /api/vehicles, sin mock) | T-03.4, T-03.7 |
| **T-07.3** | [MOVIL] | **P0** | VehicleRegisterScreen.tsx (validarPlaca, selector cliente) | T-07.2, T-03.9 |
| **T-07.4** | [MOVIL] | **P0** | VehicleDetailScreen.tsx (picker status, botón vincular web) | T-05.B10, T-05.B-link, T-07.2 |
| **T-07.5** | [MOVIL] | **P0** | EvidenceCaptureScreen.tsx (cámara, compresión, multipart, purga) | T-05.B8, T-07.2 |
| **T-07.6** | [MOVIL] | **P1** | EmergencyAlertScreen.tsx (lista de auxilio vial para admin) | T-05.B4, T-03.4 |
| **T-07.7** | [MOVIL] | **P0** | ProfileScreen.tsx (mostrar rol, token FCM y logout) | T-03.3 |
| **T-08.0** | [MOVIL] | **P0** | Spike OCR con ML Kit en Development Build | T-02.U4 |
| **T-08.2** | [MOVIL] | **P0** | ScannerScreen.tsx (escaneo continuo, buffer 3, confirmación) | T-08.0, T-03.9, T-07.2, T-07.3 |
| **T-09.1** | [MOVIL] | **P0** | Hook useRegisterPushToken y canal Android 'cars_morales_status' | T-02.U4, T-03.3, T-05.B7 |
| **T-09.2** | [MOVIL] | **P1** | NotificationsScreen.tsx con historial básico de push | T-09.1 |
| **T-09.3** | [MOVIL] | **P0** | Listeners de notificación push con navigationRef | T-09.1 |
| **T-10.1** | [WEB] | **P1** | Pestaña Emergencias en AdminDashboardPage.jsx web | T-05.B4 |
| **T-10.2** | [MOVIL] | **P2** | Animaciones con Reanimated (opcional) | T-00.4 |
| **T-10.3** | [MOVIL] | **P0** | QA integral y verificación de flujos de taller | T-06.1 a T-09.3 |

---

## BLOQUE 0 — Diagnóstico y Estabilización

> **Objetivo:** Asegurar que la app compila, limpiar librerías obsoletas y resolver causas de crash.
> **Checkpoint:** Ejecutar y reportar antes de continuar.

### T-00.0 — [MOVIL] [P0] Diagnóstico Inicial de Salud y SDK
**Archivo:** Raíz de `cars_morales_app/`
**Pasos:**
1. Ejecutar `npx expo-doctor` para validar compatibilidad.
2. Ejecutar `npx expo install --check` para identificar desajustes en módulos nativos.
3. Ejecutar `npx expo start --clear` capturando las primeras 100 líneas del log para aislar causas del crash actual.
4. Reportar logs al coordinador.

---

### T-00.1 — [MOVIL] [P0] GestureHandlerRootView en App.js
**Archivo:** `cars_morales_app/App.js` (o `App.tsx`)
**Pasos:**
1. Importar: `import { GestureHandlerRootView } from 'react-native-gesture-handler';`.
2. Envolver el retorno completo de `App`: `<GestureHandlerRootView style={{ flex: 1 }}>...</GestureHandlerRootView>`.
**Criterio de aceptación:** No se lanzan excepciones relacionadas con `RNGestureHandlerRootView` ni fallan transiciones de gestos.

---

### T-00.2 — [MOVIL] [P0] Eliminar Firebase JS SDK, XHR2 y Configuración Jest (D12)
**Archivos:** `cars_morales_app/package.json`, `cars_morales_app/src/services/firebase.js`
**Pasos:**
1. Eliminar el archivo `cars_morales_app/src/services/firebase.js`.
2. En `package.json`, remover de `dependencies`: `"firebase"`.
3. En `package.json`, remover de `devDependencies`: `"xhr2"`.
4. En `package.json`, remover de `jest.moduleNameMapper` la entrada `"^@firebase/util$"`.
5. Ejecutar `npm install`.
**Criterio de aceptación:** El empaquetador Metro no intenta resolver `@firebase` ni falla por dependencias de Firebase JS.

---

### T-00.3 — [MOVIL] [P0] Instalar Paquetes Faltantes con Expo CLI
**Archivo:** `cars_morales_app/package.json`
**Pasos:**
1. Ejecutar en terminal:
   ```bash
   npx expo install expo-notifications expo-file-system expo-image-manipulator @react-native-community/netinfo react-native-reanimated
   npm install @react-native-ml-kit/text-recognition
   ```
2. **Tarea de verificación [SUPUESTO]:** Comprobar qué exporta `expo-file-system` ejecutando:
   ```bash
   node -e "console.log(Object.keys(require('expo-file-system')))"
   ```
   Si exporta `deleteAsync`, documentar uso directo. Si la API clásica reside en `/legacy`, registrar que se importará desde `expo-file-system/legacy`.
**Criterio de aceptación:** Todos los paquetes aparecen en `package.json` sin conflictos de peerDependencies.

---

### T-00.4 — [MOVIL] [P2] Configuración de Reanimated en Babel (Opcional)
**Archivo:** `cars_morales_app/babel.config.js`
**Pasos:**
1. Verificar si `react-native-reanimated/plugin` ya está presente.
2. Si no está, agregarlo como ÚLTIMO plugin en `plugins`:
   ```js
   module.exports = function(api) {
     api.cache(true);
     return {
       presets: ['babel-preset-expo'],
       plugins: ['react-native-reanimated/plugin'],
     };
   };
   ```
**Criterio de aceptación:** Metro no lanza advertencias de worklets o plugins de Reanimated.

---

### T-00.5 — [MOVIL] [P0] Configurar Plugins, Permisos y Assets en app.json
**Archivo:** `cars_morales_app/app.json`
**Pasos:**
1. Configurar plugins de cámara, ubicación y notificaciones (ver `07_ARQUITECTURA_MOVIL.md` §3.1).
2. Asegurar encoding UTF-8 correcto en cadenas de permisos.
3. Establecer `backgroundColor: "#060A13"` en `splash` y en `android.adaptiveIcon`.
4. Crear placeholder `assets/notification-icon.png` (96x96 px) si no existe.
**Criterio de aceptación:** `npx expo config` valida el JSON sin errores de esquema.

---

### T-00.6 — [MOVIL] [P0] Crear Archivo .env sin Variables Firebase
**Archivos:** `cars_morales_app/.env`, `cars_morales_app/.gitignore`
**Pasos:**
1. Crear `.env` únicamente con:
   ```
   EXPO_PUBLIC_API_URL=https://cars-morales-backend.onrender.com/api
   ```
2. Asegurar que `.env` esté listado en `.gitignore`.
**Criterio de aceptación:** `process.env.EXPO_PUBLIC_API_URL` se resuelve en tiempo de ejecución.

---

> ⏸️ **CHECKPOINT BLOQUE 0:** Confirmar diagnóstico ejecutado, `GestureHandlerRootView` agregado y `firebase` JS eliminado.

---

## BLOQUE 1 — Seguridad y JWT en Backend

> ⚠️ **DIFERIDO — Ver `12_ANEXO_DIFERIDO.md`.**
> Per Decisión D9, se eliminan todas las tareas de JWT, filtros de seguridad, rotación de llaves y matriz de permisos para priorizar la funcionalidad completa del taller.

---

## BLOQUE 2 — Development Build (EAS)

> **Objetivo:** Generar APK para Android que vincule los binarios nativos de ML Kit OCR y notificaciones push.
> **Checkpoint:** Disponer de la app instalada en el dispositivo antes de probar cámara o push.

### T-02.1 — [MOVIL] [P0] Crear eas.json
**Archivo:** `cars_morales_app/eas.json`
**Pasos:**
1. Crear el archivo con perfiles de desarrollo y preview:
   ```json
   {
     "cli": { "version": ">= 16.0.0" },
     "build": {
       "development": {
         "developmentClient": true,
         "distribution": "internal",
         "android": { "buildType": "apk" }
       },
       "preview": {
         "distribution": "internal",
         "android": { "buildType": "apk" }
       },
       "production": {}
     }
   }
   ```
**Criterio de aceptación:** `eas build --help` reconoce la configuración.

---

### T-02.2 — [MOVIL] [P0] Configurar Scheme y Android Package en app.json
**Archivo:** `cars_morales_app/app.json`
**Pasos:**
1. Asignar `"scheme": "carsmorales"`.
2. Asignar en `"android"`: `"package": "com.carsmorales.app"`.
3. Asignar `"googleServicesFile": "./google-services.json"`.

---

### T-02.U1 — [USUARIO] [P0] Vincular Cuenta de Expo y EAS CLI
**Pasos que realiza el dueño:**
1. Instalar EAS CLI: `npm install -g eas-cli`.
2. Iniciar sesión: `eas login`.
3. Inicializar proyecto en Expo: `eas init` (escribe `extra.eas.projectId` en `app.json`).

---

### T-02.U2 — [USUARIO] [P0] Registrar App Android en Firebase y Descargar google-services.json (D12)
**Pasos que realiza el dueño:**
1. Ir a [Firebase Console](https://console.firebase.google.com/) -> Proyecto `carsmorales-d60f3`.
2. En Configuración del Proyecto -> General -> Tus apps: **Agregar app Android**.
3. Registrar el paquete exacto: `com.carsmorales.app`.
4. Descargar el archivo `google-services.json`.
5. Colocar `google-services.json` directamente en la raíz de `cars_morales_app/`.

---

### T-02.U3 — [USUARIO] [P0] Compilar APK de Development Build
**Pasos que realiza el dueño:**
1. Ejecutar en terminal dentro de `cars_morales_app/`:
   ```bash
   eas build --profile development --platform android
   ```
2. Esperar enlace de descarga provisto por EAS al terminar la compilación.

---

### T-02.U4 — [USUARIO] [P0] Instalar APK en Dispositivo de Prueba
**Pasos que realiza el dueño:**
1. Descargar el archivo APK generado e instalarlo en el dispositivo físico Android.
2. Abrir la app instalada para verificar que arranca el launcher de Expo Dev Client.

---

> ⏸️ **CHECKPOINT BLOQUE 2:** APK instalado en el dispositivo y listo para conectar con Metro (`npx expo start --dev-client`).

---

## BLOQUE 3 — Base Móvil (Tema, AuthContext y Navegación)

### T-03.1 — [MOVIL] [P0] Crear Sistema de Tema Centralizado
**Archivos:** `src/theme/colors.ts`, `src/theme/typography.ts`, `src/theme/spacing.ts`, `src/theme/radius.ts`, `src/theme/shadows.ts`, `src/theme/animation.ts`, `src/theme/images.ts`, `src/theme/index.ts`
**Pasos:**
1. Crear los 8 archivos de tokens copiando exactamente las constantes de `06_DESIGN_TOKENS.md` (paleta gold `Colors.gold`, `Colors.statusPaint: '#A855F7'`, dark theme de `index.css`).
2. En `src/theme/typography.ts`: implementar la versión P0 con fuentes nativas del sistema (`Platform.select`) para asegurar cero crashes.
3. Exportar todo desde `src/theme/index.ts`.
**Criterio de aceptación:** `import { Colors, Radius, Spacing, Fonts } from '../theme'` funciona sin errores en cualquier componente.

---

### T-03.1-F — [MOVIL] [P2] Carga de Fuentes Inter y Outfit (Opcional)
**Archivo:** `src/theme/typography.ts`
**Pasos:**
1. Tarea opcional [P2]. La app funciona al 100% con fuentes del sistema de T-03.1 [P0].
2. Si se desea implementar, instalar `@expo-google-fonts/inter` y `@expo-google-fonts/outfit` y cargar con `useFonts`.

---

### T-03.2 — [MOVIL] [P0] Composición de Assets de Logo
**Archivos:** `assets/icon.png`, `assets/splash.png`, `assets/adaptive-icon.png`
**Pasos:**
1. Tomar `cars-morales-front/public/carslogo.jpg` (225x225 px [VERIFICADO]).
2. Centrarlo sobre fondo `Colors.bgBody` (`#060A13`) con 20% de padding para generar `icon.png` (1024x1024), `splash.png` (1080x1920) y `adaptive-icon.png` (1024x1024).

---

### T-03.3 — [MOVIL] [P0] Crear AuthContext.tsx Simplificado Sin JWT (D9 / C8)
**Archivo:** `src/context/AuthContext.tsx`
**Pasos:**
1. Crear contexto con interfaz:
   ```ts
   export interface UserData {
     id: number;
     name: string;
     email: string;
     role: 'ADMIN' | 'CLIENT';
     wearablePin?: string;
   }
   ```
2. Funciones `login(userData)` y `logout()`. Persistir en `AsyncStorage` (`@cars_morales_user`).
3. Al montar el Provider, leer de `AsyncStorage` y establecer `user`.
4. Exponer `isAdmin = user?.role === 'ADMIN'` y `isClient = user?.role === 'CLIENT'`.
**Criterio de aceptación:** Al reiniciar la app se mantiene la sesión guardada del usuario.

---

### T-03.4 — [MOVIL] [P0] Configurar api.ts (Sin Cabeceras Bearer)
**Archivo:** `src/services/api.ts`
**Pasos:**
1. Configurar `baseURL = process.env.EXPO_PUBLIC_API_URL || 'https://cars-morales-backend.onrender.com/api'`.
2. Establecer `timeout: 15000` (15 segundos para cold start).
3. **NO añadir interceptor de Bearer token.**
4. **NO añadir interceptor de logout en 401.**
5. Añadir reintento simple (1 retry) ante error de red o timeout.
**Criterio de aceptación:** Peticiones HTTP salen limpias sin cabecera `Authorization`.

---

### T-03.6 — [MOVIL] [P0] Refactorizar App.tsx y Navegación Raíz
**Archivos:** `App.tsx`, `src/navigation/RootNavigator.tsx`
**Pasos:**
1. En `App.tsx`: `<GestureHandlerRootView style={{ flex: 1 }}><AuthProvider><RootNavigator /></AuthProvider></GestureHandlerRootView>`.
2. En `RootNavigator.tsx`:
   - Si `isLoading`: mostrar pantalla de carga con fondo `Colors.bgBody` y logo.
   - Si `user == null`: renderizar `AuthNavigator` (`LoginScreen`, `RegisterScreen`).
   - Si `user.role === 'ADMIN'`: renderizar `AdminTabNavigator` (5 tabs).
   - Si `user.role === 'CLIENT'`: renderizar `ClientTabNavigator` (4 tabs).
**Criterio de aceptación:** La navegación bifurca correctamente según el rol del usuario logueado.

---

### T-03.7 — [MOVIL] [P0] Constantes repairStatus.ts Referenciando Colors del Tema (C4 / R4-2)
**Archivo:** `src/constants/repairStatus.ts`
**Pasos:**
1. Definir los 4 estados canónicos:
   ```ts
   import { Colors } from '../theme';

   export const REPAIR_STATUS = ['En diagnóstico', 'Hojalatería', 'Pintura', 'Listo'] as const;
   export type RepairStatus = typeof REPAIR_STATUS[number];

   export const REPAIR_STATUS_CONFIG: Record<RepairStatus, { label: string; color: string }> = {
     'En diagnóstico': { label: 'En diagnóstico', color: Colors.accentLight },
     'Hojalatería':    { label: 'Hojalatería',    color: Colors.goldLight },
     'Pintura':        { label: 'Pintura',         color: Colors.statusPaint },
     'Listo':          { label: '¡Listo! ✓',       color: Colors.success },
   };
   ```
**Criterio de aceptación:** Los colores provienen estrictamente de tokens de diseño, sin hexadecimales directos.

---

### T-03.8 — [MOVIL] [P0] Servicios Base y Eliminación de HomeScreen.js (C4)
**Archivos:** `src/services/authService.ts`, `src/services/emergencyService.ts`, eliminar `src/screens/HomeScreen.js`
**Pasos:**
1. Crear `authService.ts` con wrappers de `POST /api/auth/login` y `POST /api/auth/register`.
2. Crear `emergencyService.ts` con wrappers de `POST /api/assistance/dispatch` y `GET /api/assistance/emergencies`.
3. Eliminar el archivo obsoleto `src/screens/HomeScreen.js` y remover cualquier import huérfano.
**Criterio de aceptación:** La app compila sin referencias a `HomeScreen.js`.

---

### T-03.9 — [MOVIL] [P0] Módulo Compartido validarPlaca.ts (C1 / R4-1)
**Archivo:** `src/utils/validarPlaca.ts`
**Dependencias:** T-00.0 (módulo TypeScript puro sin dependencias nativas)
**Pasos:**
1. Exportar tipos y funciones: `PlacaResultado`, `normalizarPlaca`, `validarPlaca`, `extraerPlacaDeTextoOCR` y `claveBusqueda`.
2. Patrones oficiales únicos:
   - Formato A: `^[A-Z]{3}-\d{3}-[A-Z]$`
   - Formato B: `^[A-Z]{2}-\d{4}-[A-Z]$`
   *(Evaluados en mayúsculas, sin flag `i`, con guiones exactos y SIN dígito en última posición)*.
3. Algoritmo canónico con pista de layout (idéntico a `07_ARQUITECTURA_MOVIL.md` §8.3):
   a) Entrada cruda a mayúsculas y `trim()`. Pista de layout: separar por `[\s-]+`. Si las longitudes son exactamente `[3, 3, 1]` → Pista "A". Si son `[2, 4, 1]` → Pista "B". En cualquier otro caso → Sin pista.
   b) Limpieza: eliminar todo carácter fuera de `[A-Z0-9]`. Si longitud ≠ 7 → retornar `null`.
   c) Formatos a evaluar: si hay pista ("A" o "B"), evaluar ÚNICAMENTE el formato de la pista (si falla, `null` sin probar el otro). Si no hay pista, evaluar ambos (A y B). Clases: A = `L L L D D D L`; B = `L L D D D D L`.
   d) Primero match exacto (0 sustituciones). Si no, aplicar correcciones OCR por posición (máx. 2 sustituciones):
      - Donde se espera LETRA: `0→O`, `1→I`, `2→Z`, `5→S`, `8→B`.
      - Donde se espera DÍGITO: `O→0`, `I→1`, `Z→2`, `S→5`, `B→8`.
      - Carácter de clase contraria sin regla de mapeo descalifica ese formato. Conteo total > 2 descalifica.
   e) Desempate: gana el formato con menos sustituciones. Si hay empate → retornar `null` (caso ambiguo).
   f) Reinsertar guiones según formato ganador:
      - Formato A: `clean[0..2] + '-' + clean[3..5] + '-' + clean[6]`.
      - Formato B: `clean[0..1] + '-' + clean[2..5] + '-' + clean[6]`.
4. `validarPlaca(texto)`: retorna `normalizarPlaca(texto) !== null`.
5. `extraerPlacaDeTextoOCR(bloques)`: ventana multi-token con buffer de separación de máx. 3 caracteres para analizar tokens contiguos de una misma línea que sumen 7 caracteres alfanuméricos.
6. `claveBusqueda(texto)`: retorna caracteres alfanuméricos en mayúsculas sin guiones.
7. Verificar contra la tabla de casos de prueba de `07_ARQUITECTURA_MOVIL.md` §8.6 (incluyendo `"QR0-123-A"` → `"QRO-123-A"`).
**Criterio de aceptación:** Todas las pruebas pasan idénticas a la especificación de arquitectura.

---

> ⏸️ **CHECKPOINT BLOQUE 3:** Tema, AuthContext y navegación base listos.

---

## BLOQUE 4 — Pantallas de Autenticación

### T-04.1 — [MOVIL] [P0] Implementar LoginScreen.tsx
**Archivo:** `src/screens/auth/LoginScreen.tsx`
**Pasos:**
1. Formulario con campos email y password.
2. Llamar `authService.login(email, password)` -> consume `POST /api/auth/login`.
3. Recibir el objeto `User` devuelto por Spring Boot y pasarlo a `authContext.login(userData)`.
4. Manejo de error: mostrar siempre el mensaje genérico `"Credenciales inválidas. Intenta de nuevo."`.
5. **Eliminar cualquier modo offline.**
**Criterio de aceptación:** Usuario inicia sesión exitosamente y es redirigido a sus tabs según rol.

---

### T-04.2 — [MOVIL] [P0] Implementar RegisterScreen.tsx
**Archivo:** `src/screens/auth/RegisterScreen.tsx`
**Pasos:**
1. Formulario con nombre, email y password (mínimo 6 caracteres).
2. Llamar `authService.register(name, email, password)` -> consume `POST /api/auth/register`.
3. Recibir objeto `User` devuelto (con `role: 'CLIENT'`) y llamar `authContext.login(userData)`.
4. Redirigir automáticamente a `ClientTabNavigator`.
**Criterio de aceptación:** Nuevo usuario queda registrado y autenticado de inmediato.

---

> ⏸️ **CHECKPOINT BLOQUE 4:** Flujos de login y registro verificados contra el backend.

---

## BLOQUE 5 — Backend de Funciones (Spring Boot)

### T-05.B10 — [BACK] [P0] Canonicalizar repairStatus, Payload Push y AndroidConfig (D10 / R4-3)
**Archivos:** `VehicleController.java`, `VehicleService.java`, `FirebaseService.java`, nuevo `RepairStatus.java`
**Pasos:**
1. Crear enum o lista constante con los 4 valores canónicos: `"En diagnóstico"`, `"Hojalatería"`, `"Pintura"`, `"Listo"`.
2. En `PUT /api/vehicles/{id}/status`: validar que el estado recibido coincida con uno de los 4. Si no, retornar `400 Bad Request`.
3. **Refactorizar `FirebaseService.java` (R4-3):**
   - Eliminar `putData("click_action", "FLUTTER_NOTIFICATION_CLICK")` y `putData("status", "READY")` obsoletos.
   - Configurar `AndroidConfig`:
     ```java
     .setAndroidConfig(AndroidConfig.builder()
         .setPriority(AndroidConfig.Priority.HIGH)
         .setNotification(AndroidNotification.builder()
             .setChannelId("cars_morales_status")
             .build())
         .build())
     ```
   - Construir payload `data` estructurado:
     `putData("type", "VEHICLE_STATUS")`, `putData("status", repairStatus)`, `putData("vehicleId", String.valueOf(vehicleId))`.
   - Construir `Notification` con título `"Cars Morales"` y cuerpo descriptivo (ej. `"Tu vehículo con placas " + plate + " cambió de estado a: " + repairStatus`).
4. **Regla de despacho push en `VehicleService.java` (D10):**
   - Evaluar `vehicle.getUser()`. Si es null, no enviar notificación push.
   - Si `vehicle.getUser() != null`, enviar al token `vehicle.getUser().getFcmToken()`.
   - Si `user.getFcmToken()` es null, enviar a `vehicle.getFcmToken()` como respaldo de smartwatch.
   - Despachar push en los 4 estados canónicos (informativo en los 3 primeros, prioritario en `"Listo"`).
**Criterio de aceptación:** Cambiar estado valida valores y despacha push con AndroidConfig prioritario respetando la regla D10.

---

### T-05.B7 — [BACK] [P0] Endpoint de Registro de FCM Token en User
**Archivos:** `User.java`, `UserController.java` (o `AuthController.java`)
**Pasos:**
1. Agregar campo `fcmToken` a la entidad `User`: `@Column private String fcmToken;`.
2. Exponer `PUT /api/users/{id}/fcm-token` con payload `{ "fcmToken": "..." }`.
3. Actualizar `user.setFcmToken(token)` en base de datos.
**Criterio de aceptación:** Actualiza el token del usuario y responde HTTP 200.

---

### T-05.B3 — [BACK] [P0] Entidad Emergency y Endpoint de Despacho
**Archivos:** `Emergency.java`, `EmergencyRepository.java`, `EmergencyController.java`, `EmergencyService.java`
**Pasos:**
1. Crear entidad `Emergency` con campos: `id`, `user` (ManyToOne nullable), `latitude`, `longitude`, `altitude`, `accuracy`, `timestamp`, `status` (`RECEIVED`), `serviceType`.
2. Crear endpoint `POST /api/assistance/dispatch` que persista la solicitud y retorne `201 Created`.
**Criterio de aceptación:** Se guarda la emergencia en base de datos.

---

### T-05.B4 — [BACK] [P0] Endpoint de Consulta de Emergencias para Admin
**Archivo:** `EmergencyController.java`
**Pasos:**
1. Exponer `GET /api/assistance/emergencies` que liste las emergencias ordenadas por fecha descendente.
2. Incluir campo computado `mapsUrl = "https://maps.google.com/?q=" + lat + "," + lng`.
**Criterio de aceptación:** Retorna lista JSON de emergencias activas.

---

### T-05.B5 — [BACK] [P1] Push FCM a Administradores en Emergencia
**Archivo:** `EmergencyService.java`
**Pasos:**
1. Al recibir una emergencia en `POST /assistance/dispatch`, buscar usuarios con `role == Role.ADMIN` que tengan `fcmToken != null`.
2. Enviar push de alta prioridad: título `"🚨 ¡Solicitud de Auxilio Vial!"`, cuerpo con nombre de usuario y coordenadas.
**Criterio de aceptación:** El dispositivo admin recibe notificación al despacharse un auxilio.

---

### T-05.B8 — [BACK] [P0] Entidad VehicleEvidence en BD (BYTEA), Endpoints x3 y Borrado en Cascada (D11 / R4-4)
**Archivos:** `VehicleEvidence.java`, `VehicleEvidenceRepository.java`, `EvidenceController.java`, `VehicleService.java`, `application.properties`
**Pasos:**
1. Crear entidad `VehicleEvidence`:
   - `id` (Long PK)
   - `vehicle` (`@ManyToOne` con `Vehicle`)
   - `tipo` (String: `"RECEPCION_DANOS"`, `"REPARACION"`, `"ENTREGA"`)
   - `imageData`: `@Column(name = "image_data", columnDefinition = "bytea", nullable = false) private byte[] imageData;` (SIN `@Lob` para evitar mapping a `oid` en PostgreSQL).
   - `contentType` (String)
   - `sizeBytes` (Long)
   - `uploadedAt` (LocalDateTime)
2. En `VehicleEvidenceRepository.java`:
   - Declarar `void deleteByVehicleId(Long vehicleId);` y `List<VehicleEvidence> findByVehicleId(Long vehicleId);`.
3. **Borrado en Cascada en `VehicleService.deleteVehicle` (R4-4):**
   - Como Hibernate con `ddl-auto=update` no añade `ON DELETE CASCADE` automáticamente a nivel de base de datos en PostgreSQL, inyectar `VehicleEvidenceRepository` en `VehicleService`.
   - En `deleteVehicle(Long id)`: anotar con `@Transactional` y ejecutar:
     ```java
     vehicleEvidenceRepository.deleteByVehicleId(id);
     vehicleRepository.deleteById(id);
     ```
   - Esto previene excepciones `DataIntegrityViolationException` al eliminar vehículos que tengan fotos asociadas.
4. En `application.properties`: configurar `spring.servlet.multipart.max-file-size=5MB` y `spring.servlet.multipart.max-request-size=10MB`.
5. Crear endpoints:
   - `POST /api/vehicles/{id}/evidence`: recibe `MultipartFile file` y `String tipo`. Guarda en BD y retorna metadatos HTTP 201.
   - `GET /api/vehicles/{id}/evidence`: retorna lista de metadatos (sin el arreglo de bytes).
   - `GET /api/evidence/{id}/image`: busca por ID y retorna `ResponseEntity.ok().contentType(MediaType.parseMediaType(ev.getContentType())).body(ev.getImageData())`.
**Criterio de aceptación:** Se puede subir una foto, consultarla vía URL directa y eliminar un vehículo con evidencias sin error de clave foránea.

---

### T-05.B-link — [BACK] [P1] Endpoint PUT /vehicles/{id}/link-user (D13)
**Archivo:** `VehicleController.java`
**Pasos:**
1. Exponer `PUT /api/vehicles/{id}/link-user` con body `{ "userId": Long }`.
2. Buscar vehículo y usuario. Asignar `vehicle.setUser(user)` y `vehicle.setOwnerName(user.getName())`.
3. Guardar y retornar el `Vehicle` actualizado.
**Criterio de aceptación:** Asocia un vehículo existente al cliente web correspondiente.

---

> ⏸️ **CHECKPOINT BLOQUE 5:** Endpoints de backend verificados con curl o Postman.

---

## BLOQUE 6 — Flujo Cliente

### T-06.1 — [MOVIL] [P0] Implementar ClientVehicleScreen.tsx
**Archivo:** `src/screens/client/ClientVehicleScreen.tsx`
**Dependencias:** T-03.4, T-04.1
**Pasos:**
1. Consultar `GET /api/vehicles/user/{user.id}` utilizando el ID del `AuthContext` (D9).
2. Renderizar lista de vehículos con placa en badge dorado, modelo, estado y cotización.
3. Pull-to-refresh para actualizar.
4. **NO usar mock `INITIAL_VEHICLES`.** Si la lista está vacía, mostrar mensaje `"No tienes vehículos registrados"`.
**Criterio de aceptación:** El cliente visualiza exclusivamente sus vehículos.

---

### T-06.2 — [MOVIL] [P0] Implementar HelpRequestScreen.tsx
**Archivo:** `src/screens/client/HelpRequestScreen.tsx`
**Dependencias:** T-03.4, T-05.B3
**Pasos:**
1. Solicitar permisos de GPS con `Location.requestForegroundPermissionsAsync()`.
2. Obtener posición con `Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High })`.
3. Botón de confirmación que envía `POST /api/assistance/dispatch` con `{ userId: user.id, latitude, longitude, ... }`.
4. Mostrar feedback de éxito: `"Solicitud recibida. Un técnico se comunicará contigo."`.
**Criterio de aceptación:** Envía coordenadas al backend y muestra confirmación visual.

---

> ⏸️ **CHECKPOINT BLOQUE 6:** Flujos de consulta y auxilio vial del cliente funcionales.

---

## BLOQUE 7 — Flujo Admin

### T-07.1 — [MOVIL] [P0] Implementar AdminDashboardScreen.tsx
**Archivo:** `src/screens/admin/AdminDashboardScreen.tsx`
**Dependencias:** T-03.4, T-04.1
**Pasos:**
1. Consultar `GET /api/vehicles` y calcular métricas: total en taller, desglose por estado canónico.
2. Mostrar tarjetas estilizadas con tokens de `src/theme/`.
**Criterio de aceptación:** Métricas coinciden con los registros reales de la base de datos.

---

### T-07.2 — [MOVIL] [P0] VehicleListScreen.tsx con Fuse.js y Rutas Corregidas
**Archivo:** `src/screens/admin/VehicleListScreen.tsx`
**Dependencias:** T-03.4, T-03.7
**Pasos:**
1. Cargar caché de `AsyncStorage` (`@cars_morales_vehicles_cache`) de inmediato.
2. En segundo plano llamar `GET /api/vehicles` y actualizar caché.
3. Búsqueda difusa instantánea con `Fuse.js` sobre `plate`, `model`, `ownerName`.
4. **Eliminar por completo el mock `INITIAL_VEHICLES` (C12).**
**Criterio de aceptación:** Muestra vehículos reales, tolera desconexión temporal y busca en tiempo real.

---

### T-07.3 — [MOVIL] [P0] VehicleRegisterScreen.tsx con Validación Estricta (D14 / R4-6)
**Archivo:** `src/screens/admin/VehicleRegisterScreen.tsx`
**Dependencias:** T-07.2, T-03.9
**Pasos:**
1. Formulario con: Modelo, Placa, Switch "¿Cliente registrado?", Selector de cliente (carga `GET /api/auth/users`) o Nombre de propietario de paso, Cotización opcional.
2. **Normalización en onBlur:** En el evento `onBlur` del campo placa, ejecutar `normalizarPlaca(plate)`. Si retorna una placa válida, actualizar el campo con el valor formateado (incluyendo guiones canónicos).
3. **Validación estricta:** Validar con `validarPlaca(plate)`. Si es inválido, mostrar mensaje `"Placa no cumple formato oficial (ej. QRO-123-A o MO-1234-X)"` y bloquear el envío del formulario. Se prohíben patrones permisivos (D14).
4. Enviar `POST /api/vehicles` sin campo manual de `fcmToken`.
**Criterio de aceptación:** Registra vehículo validando formato oficial estricto y normalizando en blur.

---

### T-07.4 — [MOVIL] [P0] VehicleDetailScreen.tsx y Botón Vincular Web (D13)
**Archivo:** `src/screens/admin/VehicleDetailScreen.tsx`
**Dependencias:** T-05.B10, T-05.B-link, T-07.2
**Pasos:**
1. Mostrar datos de vehículo, placa y cotización editable.
2. Picker de estados con los 4 canónicos de `repairStatus.ts`. Al cambiar, llamar `PUT /api/vehicles/{id}/status`.
3. **Botón "Vincular a cuenta web" (D13):**
   - Visible solo si `vehicle.user == null`.
   - Despliega modal con buscador de clientes (`GET /api/auth/users`).
   - Al seleccionar cliente: llama `PUT /api/vehicles/{id}/link-user` con `{ userId }`.
**Criterio de aceptación:** Permite actualizar estado y vincular propietarios de paso a cuentas registradas.

---

### T-07.5 — [MOVIL] [P0] EvidenceCaptureScreen.tsx con Subida Multipart y Purga (D11 / R4-4)
**Archivo:** `src/screens/admin/EvidenceCaptureScreen.tsx`
**Dependencias:** T-05.B8, T-07.2
**Pasos:**
1. Visor de cámara con `CameraView`.
2. Capturar con `takePictureAsync`.
3. Comprimir con `ImageManipulator.manipulateAsync` a ancho máx. 1280 px, calidad 0.7 JPEG (< 600 KB).
4. Subir vía `FormData` multipart con `api.post` (o método documentado en T-00.3) a `POST /api/vehicles/{id}/evidence`.
5. En bloque `finally` (éxito o error): purgar el archivo temporal invocando `FileSystem.deleteAsync(uri, { idempotent: true })`.
6. **NO persistir la URI temporal en `AsyncStorage`.**
**Criterio de aceptación:** La foto se visualiza en backend y no deja residuos en memoria del teléfono.

---

### T-07.6 — [MOVIL] [P1] EmergencyAlertScreen.tsx para Administrador
**Archivo:** `src/screens/admin/EmergencyAlertScreen.tsx`
**Dependencias:** T-05.B4, T-03.4
**Pasos:**
1. Consultar `GET /api/assistance/emergencies`.
2. Renderizar tarjetas de auxilio con cliente, hora y botón "Abrir en Google Maps" (`Linking.openURL(item.mapsUrl)`).
**Criterio de aceptación:** Admin puede abrir la ubicación de auxilio directamente en Maps.

---

### T-07.7 — [MOVIL] [P0] ProfileScreen.tsx y Gestión de Sesión
**Archivo:** `src/screens/shared/ProfileScreen.tsx`
**Dependencias:** T-03.3
**Pasos:**
1. Mostrar datos del usuario autenticado y badge de rol (`ADMIN` o `CLIENT`).
2. El registro del token FCM nativo está centralizado en el hook `useRegisterPushToken` (T-09.1); ProfileScreen no registra token en mount. Muestra el estado del token o indicador informativo si ya está sincronizado.
3. Botón "Cerrar Sesión" -> llama `authContext.logout()`.
**Criterio de aceptación:** Cierre de sesión limpio y visualización del perfil de usuario.

---

> ⏸️ **CHECKPOINT BLOQUE 7:** Todas las pantallas de administración operativas de punta a punta.

---

## BLOQUE 8 — Escáner OCR de Placas (D6 / C1 / C2 / R4-5)

> ⚠️ **Regla Estricta de Importación en Expo Go (R4-5):**
> NUNCA importar `@react-native-ml-kit/text-recognition` antes de T-08.0 y NUNCA importarlo en ningún archivo fuera de `src/screens/shared/ScannerScreen.tsx`. Si se requiere desarrollar temporalmente en Expo Go previo a la compilación del APK, usar import dinámico o componente mock visual para no romper Metro.

### T-08.0 — [MOVIL] [P0] Spike Técnico de OCR con ML Kit (C2 / R4-5)
**Archivo:** Componente temporal o prueba de integración en Development Build
**Dependencias:** Bloque 2 (APK instalado)
**Pasos:**
1. Importar `TextRecognition` de `@react-native-ml-kit/text-recognition` dentro de la prueba.
2. Tomar captura de placa física o imagen nítida y llamar `TextRecognition.recognize(uri)`.
3. **Criterios de éxito:** Reconocer correctamente al menos 3 de 5 placas nítidas en < 2.5 segundos por lectura.
4. **Plan B:** Si falla la integración con Expo Camera, probar `react-native-vision-camera`.
5. **Plan C:** Instalar `expo-image-picker` como fallback de captura con cámara del sistema ÚNICAMENTE si fallan Plan A y Plan B.
**Criterio de aceptación:** Spike exitoso reportado antes de integrar en pantalla definitiva.

---

### T-08.2 — [MOVIL] [P0] ScannerScreen.tsx con Escaneo Continuo y Confirmación (C1 / C2 / R4-1)
**Archivo:** `src/screens/shared/ScannerScreen.tsx`
**Dependencias:** T-08.0, T-03.9, T-07.2, T-07.3
**Pasos:**
1. Cámara continua con temporizador de ~1000 ms mientras la pantalla está enfocada + botón manual.
2. Cada snapshot se pasa a `TextRecognition.recognize` y se purga el archivo temporal de inmediato con `FileSystem.deleteAsync`.
3. Filtrar texto con `extraerPlacaDeTextoOCR` y `normalizarPlaca` del módulo `src/utils/validarPlaca.ts` (T-03.9).
4. **Buffer de confirmación:** Acumular 3 lecturas idénticas consecutivas. Lecturas nulas no reinician; lectura distinta reinicia en 1; lecturas > 5s expiran.
5. Al confirmar: modal de confirmación con input editable.
6. Al presionar "Continuar": buscar con `claveBusqueda` (buscando con la clave corregida Y con la clave cruda si hubo sustitución) en caché local y luego en `GET /api/vehicles`.
   - Si existe: navegar a `VehicleDetailScreen`.
   - Si no existe: navegar a `VehicleRegisterScreen` con placa prellenada.
7. Proveer botón permanente para entrada manual.
**Criterio de aceptación:** Detecta placas físicas, confirma tras 3 frames y enlaza al flujo de taller.

---

> ⏸️ **CHECKPOINT BLOQUE 8:** Escáner OCR validado en dispositivo físico.

---

## BLOQUE 9 — Notificaciones Push Nativas (D10 / C6 / R4-3)

### T-09.1 — [MOVIL] [P0] Hook useRegisterPushToken y Canal Android 'cars_morales_status' (R4-3)
**Archivos:** `src/hooks/useRegisterPushToken.ts`, `App.tsx`
**Dependencias:** Bloque 2 (APK), T-03.3, T-05.B7
**Pasos:**
1. Crear el hook `src/hooks/useRegisterPushToken.ts`:
   - Escuchar cambios en `user` de `AuthContext`.
   - Cuando `user?.id` esté definido: solicitar permisos con `Notifications.requestPermissionsAsync()`.
   - Si se concede permiso, obtener el token nativo: `(await Notifications.getDevicePushTokenAsync()).data`.
   - Registrar en backend llamando `PUT /api/users/{user.id}/fcm-token` con `{ "fcmToken": token }`.
2. Crear canal Android al montar la app en `App.tsx`:
   ```ts
   if (Platform.OS === 'android') {
     await Notifications.setNotificationChannelAsync('cars_morales_status', {
       name: 'Estado de Vehículo',
       importance: Notifications.AndroidImportance.HIGH,
       vibrationPattern: [0, 250, 250, 250],
       lightColor: Colors.gold,
     });
   }
   ```
3. Invocar `useRegisterPushToken()` dentro de `RootNavigator.tsx` o `App.tsx`.
**Criterio de aceptación:** El token se registra en base de datos automáticamente tras iniciar sesión.

---

### T-09.2 — [MOVIL] [P1] NotificationsScreen.tsx con Historial de Notificaciones
**Archivo:** `src/screens/client/NotificationsScreen.tsx`
**Dependencias:** T-09.1
**Pasos:**
1. Almacenar las notificaciones recibidas en `AsyncStorage` (`@cars_morales_notifications`).
2. Renderizar lista con título, cuerpo y hora de recepción.
3. Badge en icono de tab: `[P2]` opcional.

---

### T-09.3 — [MOVIL] [P0] Listeners Push con Cleanup y navigationRef (R4-3)
**Archivo:** `App.tsx`
**Dependencias:** T-09.1
**Pasos:**
1. Configurar el manejador de notificaciones en primer plano:
   ```ts
   Notifications.setNotificationHandler({
     handleNotification: async () => ({
       shouldShowAlert: true,
       shouldPlaySound: true,
       shouldSetBadge: false,
     }),
   });
   ```
2. Registrar listeners con `Notifications.addNotificationReceivedListener` y `Notifications.addNotificationResponseReceivedListener`.
3. Al tocar la notificación: usar `navigationRef` para redirigir a `ClientVehicleScreen` (o detalle del vehículo según `response.notification.request.content.data.vehicleId`).
4. Retornar función de limpieza en `useEffect` invocando `.remove()`.
**Criterio de aceptación:** Notificación abre la pantalla del vehículo correspondiente tanto en primer plano como en segundo plano.

---

> ⏸️ **CHECKPOINT BLOQUE 9:** Notificación push recibida en teléfono físico al cambiar estado a "Listo".

---

## BLOQUE 10 — Alertas Web, Pulido y QA Final

### T-10.1 — [WEB] [P1] Alertas de Auxilio Vial en AdminDashboardPage.jsx
**Archivo:** `cars-morales-front/src/pages/AdminDashboardPage.jsx`
**Dependencias:** T-05.B4
**Pasos:**
1. Agregar sección o modal "Emergencias" que consulte `GET /api/assistance/emergencies`.
2. Mostrar lista de auxilios con nombre del cliente, fecha y botón "Ver en Mapa" que enlace a `mapsUrl`.
**Criterio de aceptación:** El dashboard web muestra las alertas creadas desde la app móvil.

---

### T-10.2 — [MOVIL] [P2] Micro-Animaciones con Reanimated (Opcional)
**Archivo:** Componentes de tarjetas y botones
**Dependencias:** T-00.4
**Pasos:**
1. Entrada suave `FadeInDown` en tarjetas de vehículos.
2. Pulso sutil en el marco del escáner OCR.

---

### T-10.3 — [MOVIL] [P0] Verificación y QA Integral de Punta a Punta
**Checklist de Pruebas de Taller:**
- [ ] Login de cliente abre 4 tabs; login de admin abre 5 tabs.
- [ ] Escáner OCR reconoce placa y abre formulario con placa normalizada.
- [ ] Registro de vehículo con cliente de paso y posterior vinculación a cuenta web (`link-user`).
- [ ] Cambio de estado a "Listo" dispara push al cliente en dispositivo físico.
- [ ] Subida de fotografía de evidencia persiste en base de datos PostgreSQL y se visualiza en detalle.
- [ ] Archivo temporal de foto se purga inmediatamente del almacenamiento del teléfono.
- [ ] Cliente envía solicitud de auxilio vial y admin recibe alerta con coordenadas.
- [ ] App opera con caché local si se desconecta de internet.
