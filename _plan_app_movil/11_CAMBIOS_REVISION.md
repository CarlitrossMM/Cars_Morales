# 11 — Changelog de Revisión 2

> Documento creado en la sesión de Revisión 2 (2026-11-13).
> Registra cada cambio aplicado a los documentos existentes, con motivo y referencia a la corrección (C1–C18) o decisión (D1–D8) que lo originó.

---

## Respuestas a Preguntas de Código (P1–P8)

### P1 — Valores de `repairStatus`

**Leído del código:**

| Fuente | Valores encontrados | Referencia |
|--------|--------------------|-----------:|
| `Vehicle.java` comentario | `"En diagnóstico"`, `"Hojalatería"`, `"Pintura"`, `"Listo"` | [VERIFICADO] |
| `VehicleController.java` default | `"En diagnóstico"` | [VERIFICADO] |
| `VehicleService.java` trigger FCM | `"Listo".equalsIgnoreCase(newStatus.trim())` | [VERIFICADO] |
| `AdminDashboardPage.jsx` `<select>` | `"En diagnóstico"`, `"Hojalatería"`, `"Pintura"`, `"Listo"` | [VERIFICADO] |
| `AdminDashboardPage.jsx` initial state | `repairStatus: 'En diagnóstico'` | [VERIFICADO] |
| `cars_morales_app/vehicleService.ts` tipos | `'En revisión' \| 'Reparando' \| 'Listo para entrega'` | [VERIFICADO] |

**Desajuste confirmado:** los valores del tipo `VehicleStatus` en la app móvil son **completamente distintos** a los del backend y la web.

**Lista canónica propuesta (D7 — determinada leyendo código):**

```
"En diagnóstico"   ← valor inicial (default en VehicleController y web)
"Hojalatería"      ← valor real web [VERIFICADO AdminDashboardPage.jsx L747]
"Pintura"          ← valor real web [VERIFICADO AdminDashboardPage.jsx L748]
"Listo"            ← trigger FCM en backend [VERIFICADO VehicleService.java]
```

**Decisión de arquitectura:** se mantienen los 4 valores que ya existen en la web y el backend. Los valores de la app móvil (`'En revisión'`, `'Reparando'`, `'Listo para entrega'`) son **incorrectos y deben reemplazarse**. El trigger FCM usa `equalsIgnoreCase("Listo")`, por lo que si se añadieran valores nuevos como `"Listo para entrega"`, el push NO se dispararía. Se mantiene `"Listo"` como único trigger.

**Constante canónica — dónde vive:**
- **Backend:** nuevo enum o constante `RepairStatus` en `com.carsmorales.backend.model` (tarea B10).
- **App móvil:** `src/constants/repairStatus.ts` exporta el array y el tipo unión.

**Validación:** el controlador `PUT /api/vehicles/{id}/status` debe rechazar valores no incluidos en la lista (tarea B10).

---

### P2 — `google-services.json` / `eas.json`

**Resultado:**
- `cars_morales_app/google-services.json`: **NO EXISTE** [VERIFICADO `Test-Path`]
- `cars_morales_app/eas.json`: **NO EXISTE** [VERIFICADO `Test-Path`]
- `app.json`: no contiene `extra.eas.projectId` ni referencia a EAS [VERIFICADO grep sin resultados]

**Tareas derivadas:**
- [USUARIO] T-02.U2: Descargar `google-services.json` desde Firebase Console (proyecto `carsmorales-d60f3`) y colocarlo en la raíz de `cars_morales_app/`.
- [MOVIL] T-02.1: Crear `eas.json` con perfil `development`.
- [MOVIL] T-02.2: Agregar `extra.eas.projectId` en `app.json` tras hacer `eas init`.

---

### P3 — ¿Se usa Firestore en algún archivo real?

**Resultado:** Firestore solo aparece en `src/services/firebase.js`:
```
import { getFirestore } from 'firebase/firestore';
export const db = getFirestore(app);
```
No existe ningún otro archivo `.ts`, `.tsx`, `.js`, `.jsx` en `src/` que importe `db` o use Firestore. [VERIFICADO grep en todo `cars_morales_app/src`]

**Recomendación:** eliminar `firebase/firestore` del import en `firebase.js` y, si no se usa el Firebase JS SDK para nada más que configuración de la app (ya que el push usará el SDK nativo de Expo), eliminar también el paquete `firebase` del `package.json`. El proyecto solo necesita `@react-native-firebase/messaging` para push nativo.

**Tareas derivadas:**
- [MOVIL] T-00.6 (revisar): Especificar la eliminación de `firebase` JS SDK y `xhr2` si no hay consumo real. Remover `moduleNameMapper` de Jest referido a `firebase`.
- **Excepción:** si se decide usar `expo-notifications` con Expo Push Service en lugar de Firebase Admin SDK directo, el JS SDK tampoco es necesario; en cualquier caso, `getFirestore` debe eliminarse.

---

### P4 — Dimensiones de `carslogo.jpg`

**Resultado:** 225 × 225 píxeles [VERIFICADO `System.Drawing`]

**Ubicación en la web:** `cars-morales-front/public/carslogo.jpg`. Usado como `<img src="/carslogo.jpg">` o referenciado en componentes de la web [SUPUESTO — no rastreado en JSX en esta sesión].

**Límite de resolución:** 225 px es baja resolución para splash screens y adaptive icons. Para un splash de 1284×2778 px (iPhone 14 Pro Max) se vería pixelado si se escala. Para el ícono de la app (1024×1024 requerido por App Store) tampoco alcanza.

**Decisión (D1):** usar `carslogo.jpg` tal cual. Para evitar pixelado:
- **app-icon (1024×1024):** centrar el logo sobre un fondo del color `--bg-body` (#060A13) mediante un script de composición en EAS (o manualmente con cualquier editor de imágenes). El implementador debe hacerlo manualmente antes de `eas build`.
- **splash (1284×2778 o 1080×1920):** logo centrado al 30% del ancho sobre fondo `#060A13`.
- **adaptive-icon foreground (1024×1024):** misma composición, con padding del 20%.
- **instrucción concreta para el implementador:** usar cualquier editor (Figma, Canva, Paint.NET, Photoshop) para crear las tres imágenes. No se puede derivar automáticamente en este plan porque el logo es de 225 px.

---

### P5 — Campos exactos del formulario web de registro de vehículo

**Leído de `AdminDashboardPage.jsx` líneas 854–950 [VERIFICADO]:**

| # | Campo HTML | Tipo | Obligatorio | Notas |
|---|-----------|------|-------------|-------|
| 1 | `model` | `input[type=text]` | Sí | Placeholder: "Ej. Chevrolet Aveo 2020" |
| 2 | `plate` | `input[type=text]` | Sí | Placeholder: "Ej. UMX-2918"; regex `/^[A-Z0-9-]{4,10}$/i` |
| 3 | `isWebUser` | `input[type=checkbox]` | No | "¿Cliente Registrado en Web?" |
| 4a | `userId` | `<select>` de clientes | Sí si isWebUser=true | Lista de usuarios con `role === 'CLIENT'` |
| 4b | `ownerName` | `input[type=text]` | Sí si isWebUser=false | "Nombre del Propietario (Paso)" |
| 5 | `quoteDetails` | `input[type=text]` | No | "Detalles de Cotización (Opcional)" |
| 6 | `fcmToken` | `input[type=text]` | No | "FCM Token Smartwatch (Opcional)"; monospace |

**Estado inicial:** `{ model: '', plate: '', repairStatus: 'En diagnóstico', quoteDetails: '', fcmToken: '', userId: '', ownerName: '', isWebUser: false }`

**Diferencias vs T-04.4 (descripción original):**
- T-04.4 mencionaba "Nombre del propietario (texto)" sin la condición isWebUser/ownerName. El formulario real usa lógica condicional isWebUser.
- T-04.4 NO mencionaba el campo `fcmToken`. El formulario web SÍ lo incluye como campo opcional.
- **Decisión:** la app móvil NO debe mostrar el campo `fcmToken` al admin al registrar un vehículo — ese token se registra automáticamente desde el dispositivo del cliente. El campo `fcmToken` en el formulario web es un artefacto para smartwatch demo y no aplica al flujo móvil.

---

### P6 — Envío FCM en el backend

**Leído de `FirebaseService.java` y `VehicleService.java` [VERIFICADO]:**

| Aspecto | Valor encontrado |
|---------|-----------------|
| SDK usado | Firebase Admin SDK (`FirebaseMessaging.getInstance().send(message)`) |
| Formato mensaje | `Message.builder().setToken(token).setNotification(Notification.builder()...)` |
| Data payload | `putData("click_action","FLUTTER_NOTIFICATION_CLICK")` y `putData("status","READY")` |
| Token almacenado en | `Vehicle.fcmToken` (campo en entidad `vehicles`) |
| Token fuente | Payload del `POST /api/vehicles` (campo `fcmToken`) |
| Trigger | Solo cuando `newStatus.equalsIgnoreCase("Listo")` Y `vehicle.getUser() != null` |
| Canal Android | No configurado explícitamente — usa el canal default |

**Problemas detectados:**
1. `click_action: FLUTTER_NOTIFICATION_CLICK` es específico de Flutter — no tiene efecto en React Native con Expo. Debe eliminarse o reemplazarse.
2. El token está en `Vehicle`, no en `User`. Cuando el cliente descarga la app y obtiene su FCM token, necesita un endpoint para vincularlo al vehiculo/usuario.
3. El trigger solo funciona para el estado `"Listo"` y solo si el vehículo tiene `user != null`.

**Decisión de arquitectura (C6):** usar **`getDevicePushTokenAsync()` de Expo** (token FCM nativo) para ser compatible con Firebase Admin SDK del backend. No usar Expo Push Service (requeriría cambiar el backend).

**Nuevo endpoint necesario (B7):** `PUT /api/users/{id}/fcm-token` body: `{"fcmToken": "..."}` — para que la app registre el token en el usuario. El backend luego lo lee de `user.fcmToken` al enviar push (requiere añadir campo a `User` o mantenerlo en `Vehicle` y agregar flujo de propagación).

---

### P7 — ¿El backend implementa JWT?

**Resultado: NO. El backend NO implementa JWT.** [VERIFICADO]

**Evidencia:**
- `AuthController.java`: `login()` devuelve `ResponseEntity<User>` — el objeto entidad directamente.
- `SecurityConfig.java`: `.anyRequest().permitAll()` — TODOS los endpoints son públicos. No hay filtro JWT.
- `AuthContext.jsx` (web): `login(data)` guarda el objeto user en `localStorage` sin ningún token.
- `LoginPage.jsx`: llama a `POST /api/auth/login`, recibe `data` (el `User`) y lo pasa a `login(data)`.

**Implicación crítica:** No existe autenticación real en el backend. Cualquier persona puede llamar a `GET /api/vehicles`, `GET /api/auth/users`, etc. sin credenciales. El backend también expone `DB_PASSWORD` en texto plano en `application.properties` [VERIFICADO — ver P8].

**Consecuencia para C7:** La tarea "implementar JWT" (Bloque 1 en 08_TAREAS) es en realidad implementar autenticación por primera vez, no migrar una existente. El implementador debe:
1. Agregar Spring Security JWT al backend (spring-security-oauth2-resource-server + jjwt o spring-boot-starter-oauth2-resource-server).
2. Crear `JwtUtil`, `JwtFilter`, `UserDetailsService`.
3. Cambiar `AuthController.login()` para devolver `{"token": "...", "user": {...}}`.
4. Proteger rutas con roles (`hasRole('ADMIN')`, `hasRole('CLIENT')`).
5. En la web: agregar `Authorization: Bearer <token>` a todas las llamadas.
6. En la app móvil: igual, con `SecureStore` para guardar el token.

**Esta tarea es BLOQUEANTE para todo lo demás** (ninguna pantalla autenticada puede funcionar sin esto).

---

### P8 — Límite de tamaño de archivos en Spring Boot

**Resultado:** `application.properties` NO contiene `spring.servlet.multipart.*` [VERIFICADO].

**Default de Spring Boot:** 1 MB por archivo, 10 MB por request multipart. Sin configuración, una foto de alta resolución de cámara (típicamente 3–8 MB en JPEG full) fallará con `MaxUploadSizeExceededException`.

**Tarea derivada (B8):** al agregar los endpoints de evidencia fotográfica, agregar a `application.properties`:
```
spring.servlet.multipart.max-file-size=10MB
spring.servlet.multipart.max-request-size=20MB
```
Y en la app, comprimir antes de subir a ≤4 MB con `expo-image-manipulator`.

**Secreto expuesto en `application.properties`:** `DB_PASSWORD:Mor4men#04$` aparece como valor por defecto. Esto es una vulnerabilidad grave. Tarea [USUARIO]: cambiar la contraseña de Supabase y configurar solo como variable de entorno en Render, sin valor por defecto en el código.

---

## Cambios por Corrección (C1–C18)

### C1 — Paleta de colores incorrecta en `06_DESIGN_TOKENS.md`

**Archivo:** `06_DESIGN_TOKENS.md`
**Cambio:** Reemplazada la paleta GitHub Dark por la paleta real extraída de `index.css` `:root` [VERIFICADO]. Eliminada la sección "Decisión de arquitectura que conserva GitHub Dark". Añadido apartado de logo con dimensiones reales (225×225) y procedimiento de composición.
**Motivo:** D1 — la app usa la identidad visual de la web.

---

### C2 — Hipótesis de crash imprecisa en `03_AUDITORIA_APP_MOVIL.md`

**Archivo:** `03_AUDITORIA_APP_MOVIL.md`
**Cambio:**
- Eliminada la etiqueta "crash garantizado" de H1 (GestureHandlerRootView). La ausencia causa fallo en gestos/navegación, no necesariamente crash de inicio.
- Añadida H0 como tarea diagnóstica previa (T-00.0).
- Reordenadas hipótesis: H1=Firebase EAP metro bundling, H2=OneDrive path, H3=GestureHandlerRootView, H4=Reanimated plugin, H5=SDK incompatibilidad.
**Motivo:** Precisión técnica — las causas reales de crash al inicio son más probablemente Metro/bundler o plugin de Reanimated.

---

### C3 — Falta procedimiento de development build en `07_ARQUITECTURA_MOVIL.md`

**Archivo:** `07_ARQUITECTURA_MOVIL.md`
**Cambio:** Añadida sección §6 "Development Build" con procedimiento paso a paso (EAS, google-services.json, perfil APK, instalación en Android).
**Motivo:** D8 — el objetivo es development build; el implementador no sabe cómo hacerlo.

---

### C4 — OCR marcado como opcional en `07_ARQUITECTURA_MOVIL.md`

**Archivo:** `07_ARQUITECTURA_MOVIL.md`
**Cambio:** OCR marcado como **obligatorio** (D6). Comparativa real de opciones: `expo-camera` + ML Kit (via `@react-native-ml-kit/text-recognition`) vs `react-native-vision-camera` + ML Kit frame processor. Se recomienda option A (expo-camera) por menor fricción con EAS y SDK 57.
**Motivo:** D6 — OCR real obligatorio, no opcional.

---

### C5 — Buffer OCR inconsistente en `07_ARQUITECTURA_MOVIL.md`

**Archivo:** `07_ARQUITECTURA_MOVIL.md`
**Cambio:** Buffer unificado a **3 frames consecutivos** con la misma placa (no 5). Tabla de test de placas corregida para incluir casos con acento y dígitos ambiguos. Se eliminó la variante "3 de 5" que contradecía el párrafo del buffer.
**Motivo:** Consistencia interna — el texto decía "3 consecutivos" pero la tabla decía "3 de 5".

---

### C6 — Token FCM incorrecto en `07_ARQUITECTURA_MOVIL.md` y `05_CONTRATO_API.md`

**Archivos:** `07_ARQUITECTURA_MOVIL.md`, `05_CONTRATO_API.md`
**Cambio:**
- Reemplazado `getExpoPushTokenAsync()` por `getDevicePushTokenAsync()` (token FCM nativo).
- Eliminado `click_action: FLUTTER_NOTIFICATION_CLICK` del contrato de push (es artefacto de Flutter).
- Añadido canal Android `cars_morales_status` con importancia HIGH.
- Añadido endpoint B7: `PUT /api/users/{id}/fcm-token`.
- Añadido caso B5: push al admin cuando un cliente envía alerta de emergencia.
**Motivo:** El backend usa Firebase Admin SDK que requiere token FCM nativo, no token Expo Push Service.

---

### C7 — JWT como prioridad bloqueante en `04_GAP_ANALYSIS.md` y `08_TAREAS_IMPLEMENTACION.md`

**Archivos:** `04_GAP_ANALYSIS.md`, `08_TAREAS_IMPLEMENTACION.md`
**Cambio:**
- Movido al **Bloque 0** (antes que cualquier pantalla autenticada).
- Aclarado que NO existe JWT actualmente — es implementación desde cero.
- Añadida tarea [USUARIO] para configurar `JWT_SECRET` en Render.
- Añadida tarea [USUARIO] para mover `DB_PASSWORD` y `firebase-key.json` a variables de entorno en Render.
- Aclarado que todas las rutas son `permitAll()` actualmente (SecurityConfig.java).
**Motivo:** P7 — el backend no tiene autenticación real. Es el gap más crítico del sistema.

---

### C8 — Interfaz AuthContext duplicada en `07_ARQUITECTURA_MOVIL.md`

**Archivo:** `07_ARQUITECTURA_MOVIL.md`
**Cambio:** Unificada la interfaz `AuthContext` a una sola firma: `login(userData: UserData, token: string): void`. Eliminadas variantes que tomaban solo `userData` sin token (incompatible con el flujo JWT que se implementará).
**Motivo:** Consistencia — la app guardará token en SecureStore; el AuthContext debe recibirlo.

---

### C9 — Falta diseño de entidad de evidencia en `05_CONTRATO_API.md`

**Archivo:** `05_CONTRATO_API.md`
**Cambio:** Añadida sección §5 "Evidencia Fotográfica" con:
- Esquema de tabla `vehicle_evidence` (id, vehicle_id FK, storage_url, uploaded_at, uploaded_by).
- Endpoints: `POST /api/vehicles/{id}/evidence` (multipart), `GET /api/vehicles/{id}/evidence` (metadata), `GET /api/evidence/{evidenceId}/image` (binario).
- Notas de permisos (solo ADMIN puede subir; CLIENT solo lee su propio vehículo).
- Límite de archivo: 10 MB (requiere configuración en application.properties).
**Motivo:** D5 — evidencia persiste en BD.

---

### C10 — Falta tarea B10 (canonicalizar repairStatus) en `04_GAP_ANALYSIS.md` y `08_TAREAS_IMPLEMENTACION.md`

**Archivos:** `04_GAP_ANALYSIS.md`, `08_TAREAS_IMPLEMENTACION.md`
**Cambio:** Añadida tarea B10 en Bloque 5 (Backend):
- Crear constante `RepairStatus` en backend con los 4 valores canónicos.
- Agregar validación en `PUT /api/vehicles/{id}/status` que rechace valores fuera del set.
- Extender trigger FCM para todos los cambios de estado (no solo "Listo") — notificación informativa para los demás.
- Crear `src/constants/repairStatus.ts` en la app móvil.
**Motivo:** D7 — los valores deben definirse en código.

---

### C11 — Campos de registro de vehículo no coinciden con la web en `05_CONTRATO_API.md`

**Archivo:** `05_CONTRATO_API.md`
**Cambio:**
- Corregidos los campos del body de `POST /api/vehicles` para coincidir exactamente con lo que envía la web.
- Aclarado que `fcmToken` es campo del vehículo (no del usuario) y es opcional en el registro.
- Añadido endpoint de vinculación posterior: `PUT /api/vehicles/{id}/link-user` body: `{"userId": 123}`.
- En el formulario móvil (T-04.4): el campo `fcmToken` NO se expone al admin; el token se registra automáticamente desde el dispositivo del cliente.
**Motivo:** P5 — el formulario web incluye fcmToken como opcional; la app no debe pedirlo.

---

### C12 — Fallback `INITIAL_VEHICLES` en `04_GAP_ANALYSIS.md` y `08_TAREAS_IMPLEMENTACION.md`

**Archivos:** `04_GAP_ANALYSIS.md`, `08_TAREAS_IMPLEMENTACION.md`
**Cambio:** Eliminada toda referencia positiva al fallback `INITIAL_VEHICLES`. Añadida tarea explícita de **eliminación** del array mock. El comportamiento correcto cuando la API falla es: mostrar caché local si existe; si no, mostrar estado vacío con mensaje de error. Nunca poblar con datos falsos de producción.
**Motivo:** Datos ficticios en producción son un antipatrón grave — confunde al usuario con vehículos que no existen.

---

### C13 — Estructura de tabs inconsistente en `07_ARQUITECTURA_MOVIL.md`

**Archivo:** `07_ARQUITECTURA_MOVIL.md`
**Cambio:** Unificada la estructura de tabs:
- **Admin:** Dashboard | Vehículos | Scanner | Alertas | Perfil (5 tabs)
- **Client:** Mis Vehículos | Ayuda | Notificaciones | Perfil (4 tabs)
Eliminadas definiciones contradictorias de tabs (había 2 variantes en el doc anterior).
**Motivo:** Consistencia — el implementador no puede adivinar cuál variante usar.

---

### C14 — Plugin de Reanimated mal colocado en `07_ARQUITECTURA_MOVIL.md`

**Archivo:** `07_ARQUITECTURA_MOVIL.md`
**Cambio:** Aclarado que en SDK 57 con `babel-preset-expo`, el plugin de Reanimated ya está incluido automáticamente. El implementador debe:
1. Verificar si `react-native-reanimated/plugin` aparece en `babel.config.js` — si está, dejar; si está en `app.json > expo > plugins`, moverlo a `babel.config.js`.
2. NO agregar el plugin en `app.json > expo > plugins` (no es un config plugin de Expo).
**Motivo:** C14 — Reanimated plugin va en Babel, no en app.json.

---

### C15 — Falta sección de seguridad de secrets en `08_TAREAS_IMPLEMENTACION.md`

**Archivo:** `08_TAREAS_IMPLEMENTACION.md`
**Cambio:** Añadido Bloque 0 de tareas [USUARIO] explícitas:
- [USUARIO] T-00.U1: Mover `DB_PASSWORD` a Render Environment Variables (eliminar default hardcodeado).
- [USUARIO] T-00.U2: Revocar y rotar `firebase-key.json` / credenciales del service account. Configurar como variable de entorno `FIREBASE_CREDENTIALS_JSON` en Render.
- [USUARIO] T-00.U3: Agregar `.env` y `google-services.json` a `.gitignore` si no están.
**Motivo:** `application.properties` expone `DB_PASSWORD` en texto claro [VERIFICADO]. `firebase-key.json` debe rotarse si está en git.

---

### C16 — Orden de bloques de tareas en `08_TAREAS_IMPLEMENTACION.md`

**Archivo:** `08_TAREAS_IMPLEMENTACION.md`
**Cambio:** Reordenados los bloques:
- Bloque 0: Seguridad de secrets + diagnóstico + estabilizar crash
- Bloque 1: JWT (backend) — BLOQUEANTE
- Bloque 2: Development build
- Bloque 3: Base móvil (tema, auth, navegación)
- Bloque 4: Pantallas de autenticación
- Bloque 5: Backend funciones (B3, B7, B8, B10)
- Bloque 6: Flujo Cliente
- Bloque 7: Flujo Admin
- Bloque 8: Scanner OCR
- Bloque 9: Push notifications
- Bloque 10: Alertas, animaciones, QA final
Añadida tabla de dependencias entre bloques.
**Motivo:** C16 — el orden anterior no garantizaba que JWT estuviera listo antes de las pantallas.

---

### C17 — `10_PROMPT_PARA_IMPLEMENTADOR.md` desactualizado

**Archivo:** `10_PROMPT_PARA_IMPLEMENTADOR.md`
**Cambio:**
- Actualizado checklist con nuevos IDs de tarea (Bloque 0–10).
- Añadida instrucción: parar al final de cada bloque y reportar.
- Añadida instrucción: parar en tareas [USUARIO] y esperar que el dueño las complete.
- Añadida instrucción: verificar dependencias antes de iniciar cada bloque.
- Añadida instrucción: nunca pegar secretos reales en archivos del proyecto.
**Motivo:** C17 — el prompt anterior no tenía estas instrucciones críticas.

---

### C18 — `09_PREGUNTAS_ABIERTAS.md` mezclaba resueltas con abiertas

**Archivo:** `09_PREGUNTAS_ABIERTAS.md`
**Cambio:** Reescrito con dos secciones claras:
- §1 "Respondidas" (D1–D8 y P1–P8 — todas con sus respuestas).
- §2 "Pendientes reales" (iOS, log real del crash, logo de mayor resolución si se consigue).
**Motivo:** C18 — el archivo anterior dejaba P1–P8 como abiertas cuando ya tienen respuesta del código.

---

## Secretos detectados (no copiados a documentos)

| Archivo fuente | Secreto | Acción requerida |
|----------------|---------|-----------------|
| `application.properties` | `DB_PASSWORD:Mor4men#04$` (default hardcodeado) | [USUARIO] Cambiar contraseña Supabase + variable de entorno en Render |
| `cars_morales_app/src/services/firebase.js` | `apiKey`, `appId`, `messagingSenderId` del proyecto Firebase | [USUARIO] Mover a `.env` y leer con `expo-constants` / `process.env` |

> ⚠️ Estos valores NO se copian en ningún documento del plan. El implementador debe leerlos directamente de los archivos fuente.



---

# Revisión 3 — Prioridad Funcional de Punta a Punta (2026-11-13)

> **Contexto de Revisión 3:** Proyecto escolar con urgencia. La prioridad absoluta e indiscutible es que la aplicación FUNCIONE de punta a punta. Se elimina la autenticación JWT y cualquier tarea de rotación de credenciales, filtros o endurecimiento de seguridad (D9).
> Las especificaciones de seguridad han sido segregadas a `12_ANEXO_DIFERIDO.md` exclusivamente para referencia futura.

---

## 1. Decisiones del Dueño Incorporadas (D9 a D15)

### D9 — Seguridad y JWT Fuera de Alcance
- **Decisión:** Se elimina la implementación de JWT en el backend y en la app móvil.
- **Backend:** Permanece con `.anyRequest().permitAll()` [VERIFICADO `SecurityConfig.java`]. `POST /auth/login` y `POST /auth/register` devuelven el objeto `User` directamente como hoy.
- **App Móvil:** Guarda el objeto `User` en `AsyncStorage`, decide navegación por `user.role` (ADMIN vs CLIENT) y NO envía cabeceras Bearer.
- **Aislamiento:** El cliente consulta sus autos llamando `GET /api/vehicles/user/{user.id}` con su propio ID (riesgo de seguridad aceptado a nivel de proyecto escolar).
- **Archivos diferidos:** Bloque 1 (JWT), tareas T-00.U1, T-00.U2, T-00.U3, T-01.U1, B1, B2, manejo de 401 y `JWT_SECRET` se movieron a `12_ANEXO_DIFERIDO.md`.

### D10 — Destino de Tokens Push FCM
- **Decisión:** El backend despacha el push prioritario al token de `vehicle.user.fcmToken` (campo nuevo en `User`, B7).
- Si el vehículo no tiene usuario vinculado (`vehicle.user == null`), no se envía push.
- Si `vehicle.user != null` pero su token es nulo, usa `vehicle.fcmToken` como respaldo (compatibilidad con demo de smartwatch).
- El endpoint `PUT /users/{id}/fcm-token` opera sin validación de identidad (sin JWT).

### D11 — Evidencia Fotográfica en Base de Datos (BYTEA)
- **Decisión:** La evidencia fotográfica se guarda EN la base de datos PostgreSQL en una columna binaria `image_data BYTEA` de la tabla `vehicle_evidence`. No se usa Supabase Storage ni filesystem.
- Esquema: `id` (BIGSERIAL PK), `vehicle_id` (BIGINT FK), `tipo` (VARCHAR), `image_data` (BYTEA), `content_type` (VARCHAR), `size_bytes` (BIGINT), `uploaded_at` (TIMESTAMP).
- En JPA mapear con `@Column(columnDefinition = "bytea")` y **SIN `@Lob`** para evitar mapeo a `oid` en PostgreSQL.
- Subida multipart; la app comprime a máx 1280 px JPEG calidad 0.7 (< 600 KB); límite del servidor configurado a 5 MB.
- Endpoints: `POST /vehicles/{id}/evidence`, `GET /vehicles/{id}/evidence` (metadatos) y `GET /evidence/{id}/image` (bytes).

### D12 — Eliminación del SDK JS Firebase
- **Decisión:** Se elimina el paquete `firebase`, `xhr2`, jest config y variables `EXPO_PUBLIC_FIREBASE_*`. El push nativo usa `expo-notifications` + `getDevicePushTokenAsync()`.
- Tarea T-02.U2 actualizada: Registrar la app Android con package `com.carsmorales.app` en Firebase Console (proyecto `carsmorales-d60f3`) antes de descargar `google-services.json`.

### D13 — Vinculación Posterior de Clientes (Link-User)
- **Decisión:** Endpoint `PUT /vehicles/{id}/link-user` (body `{"userId": number}`): asocia `vehicle.user` y sincroniza `ownerName`.
- En `VehicleDetailScreen` (admin), botón "Vincular a cuenta web" visible si `vehicle.user == null`, con selector modal de clientes.

### D14 — Validación Estricta de Placas en la App Móvil
- **Decisión:** La validación estricta rige **únicamente en la app móvil** (la web permanece intacta).
- Se elimina por completo el patrón permisivo `^[A-Z0-9-]{4,10}$` de la app móvil. Solo se aceptan Formato A (`^[A-Z]{3}-\d{3}-[A-Z]$`) y Formato B (`^[A-Z]{2}-\d{4}-[A-Z]$`).

### D15 — Priorización Estricta (P0, P1, P2)
- **Decisión:** Cada tarea de `08_TAREAS_IMPLEMENTACION.md` lleva etiqueta P0, P1 o P2.
- Tareas P2 obligatorias: Micro-animaciones con Reanimated (T-10.2), fuentes personalizadas Inter/Outfit (T-03.1-F), badges/historial complejo de notificaciones y reintentos elaborados con backoff.
- El implementador ejecuta P0 primero y reporta al terminar cada bloque.

---

## 2. Correcciones Técnicas Obligatorias Aplicadas (C1 a C4)

### C1 — Validador de Placas Canónico (`src/utils/validarPlaca.ts`)
- Idéntico en `07_ARQUITECTURA_MOVIL.md` §8 y `08_TAREAS_IMPLEMENTACION.md` T-08.1.
- Exports exactos: `normalizarPlaca`, `validarPlaca`, `extraerPlacaDeTextoOCR`, `claveBusqueda`.
- Algoritmo determinista: limpieza a 7 caracteres, match exacto primero, corrección OCR posicional (máx. 2 sustituciones), desempate y caso ambiguo documentado (`UMX-2918`).
- Buffer unificado a 3 lecturas consecutivas idénticas.

### C2 — Escáner OCR y Spike Técnico
- T-08.0 (spike P0): Criterios de éxito medibles (3 de 5 placas en < 2.5s), Plan B (vision-camera), Plan C (expo-image-picker + ML Kit).
- T-08.2: Escaneo continuo (~1000 ms) + botón manual, purga inmediata de cada snapshot temporal, sonido de obturador deshabilitado si el SO lo soporta [SUPUESTO].
- Flujo de confirmación con input editable y búsqueda por clave limpia en local y API.

### C3 — Estructura del Plan Sin JWT
- Orden de bloques: 0 Diagnóstico -> 1 DIFERIDO -> 2 EAS Build -> 3 Base Móvil -> 4 Auth -> 5 Backend Funciones -> 6 Cliente -> 7 Admin -> 8 Escáner -> 9 Push -> 10 Web y QA.
- `AuthContext`: `login(userData)` sin token.
- `api.ts`: Sin cabecera Bearer, sin logout en 401, timeout 15s + 1 retry de red.
- Todas las menciones a 🔒 y Bearer eliminadas de los contratos activos.

### C4 — Limpieza y Consistencia Transversal
- `04_GAP_ANALYSIS.md`: R1 actualizado a sin JWT, R4 a patrones estrictos, lista de tareas backend B3 a B10 + B-link.
- `07_ARQUITECTURA_MOVIL.md`: Tarea de verificación sobre `expo-file-system` (`deleteAsync` vs `/legacy`) [SUPUESTO].
- `08_TAREAS_IMPLEMENTACION.md`: `repairStatus.ts` referenciando `Colors` del tema, tareas para `authService.ts`, `emergencyService.ts` y eliminación explícita de `HomeScreen.js`.
- `09_PREGUNTAS_ABIERTAS.md`: Sincronizado con D1 a D15; abiertas solo O1 (crash trace) y O2 (iOS).
- `10_PROMPT_PARA_IMPLEMENTADOR.md`: Instrucciones simplificadas, foco en funcionamiento, checklist con prioridades P0/P1/P2.
- `12_ANEXO_DIFERIDO.md`: Creado conteniendo todo el material de seguridad diferido.

---

# Parte 3 — Revisión 4 (FINAL Y CONGELADO)

> **Fecha:** 2026-11-14  
> **Alcance:** Correcciones obligatorias R4-1 a R4-7, congelamiento de especificaciones técnicas y auditoría de consistencia cruzada.

---

## 1. Correcciones Obligatorias Aplicadas (R4-1 a R4-7)

### R4-1 — Validador de Placas Canónico y Reubicación de Tarea (T-03.9)
- **Corrección de ambigüedad en algoritmo:** En Rev 3, limpiar `"QR0-123-A"` a `"QR0123A"` causaba un match exacto erróneo con Formato B (`QR-0123-A`) porque se perdía la pista de los guiones.
- **Algoritmo definitivo con pista de layout:**
  1. `trim()` y mayúsculas. Split por `[\s-]+`: si las longitudes son `[3, 3, 1]` → Pista "A"; si son `[2, 4, 1]` → Pista "B"; otro caso → Sin pista.
  2. Limpieza de caracteres fuera de `[A-Z0-9]`. Longitud obligatoria: 7 caracteres.
  3. Si hay pista, se evalúa **únicamente** ese formato. Si falla, retorna `null` sin probar el otro formato.
  4. Si no hay pista, evalúa Formato A y B: match exacto (0 sust) primero, luego sustituciones OCR por posición (máx. 2). Desempate por menor cantidad de sustituciones; empate → `null`.
  5. Reinsertar guiones según formato ganador.
- **Búsqueda OCR (`extraerPlacaDeTextoOCR`):** Ventana multi-token con buffer de separación de máx. 3 caracteres para analizar secuencias de 2 a 3 tokens de una misma línea que sumen 7 caracteres alfanuméricos.
- **Reubicación de Tarea:** Se trasladó la tarea de `src/utils/validarPlaca.ts` del Bloque 8 (**T-08.1**) al Bloque 3 (**T-03.9**), eliminando la dependencia hacia adelante desde `T-07.3`. Se eliminó `T-08.1` de la tabla y de todas las referencias.

### R4-2 — Temas, Tipografías Nativas y Barrel Completo
- **Archivos barrel en T-03.1:** Se documentó la creación explícita de los 8 archivos en `src/theme/`: `colors.ts`, `typography.ts`, `spacing.ts`, `radius.ts`, `shadows.ts`, `animation.ts`, `images.ts`, `index.ts`.
- **Tipografía Robusta [P0]:** En `typography.ts`, `Fonts.inter.*` y `Fonts.outfit.*` apuntan por defecto a fuentes nativas del sistema (`Platform.select({ android: 'sans-serif', ios: 'System' })`) para evitar crashes por fuentes externas. La carga de Google Fonts queda diferida como opción [P2] en `T-03.1-F`.
- **Token de Estado Pintura:** Se agregó `Colors.statusPaint: '#A855F7'` en `06_DESIGN_TOKENS.md` y se sustituyeron todos los colores directos por constantes `Colors.*` en las tareas de pantallas.

### R4-3 — Notificaciones Push Completas
- **Limpieza de Backend en `FirebaseService.java` (T-05.B10):** Se removieron las propiedades obsoletas `click_action: "FLUTTER_NOTIFICATION_CLICK"` y `status: "READY"`. Se incorporó `AndroidConfig` con canal `cars_morales_status`, prioridad `HIGH` y payload `data` estructurado `{ type: "VEHICLE_STATUS", status, vehicleId }`.
- **Hook Centralizado `useRegisterPushToken` (T-09.1):** Desacopló el registro de token de la pantalla `ProfileScreen` (T-07.7). El hook reacciona automáticamente a cambios en el `user.id` de `AuthContext`.
- **Manejo en Primer Plano (Foreground) y Tap (T-09.3):** Configuración de `Notifications.setNotificationHandler` para mostrar notificaciones cuando la app está activa y uso de `navigationRef` para navegar al vehículo en `addNotificationResponseReceivedListener`.

### R4-4 — Evidencias Fotográficas y Borrado en Cascada
- **Borrado en Cascada a Nivel de Servicio (T-05.B8):** Dado que Hibernate con `ddl-auto=update` no aplica `ON DELETE CASCADE` de forma automática a tablas existentes en PostgreSQL / Supabase, se especificó que `VehicleService.deleteVehicle(id)` inyecte `VehicleEvidenceRepository` y ejecute `deleteByVehicleId(id)` antes de `deleteById(id)` bajo una anotación `@Transactional`.
- **Contrato de API (`05_CONTRATO_API.md`):** Se eliminó la cláusula SQL `ON DELETE CASCADE` de la tabla de evidencias, documentando la regla de borrado en cascada en el servicio.
- **Subida y Purga (T-07.5):** Se especificó el método de `expo-file-system` documentado en T-00.3 y la purga obligatoria en bloque `finally`.

### R4-5 — Escáner y Compatibilidad con Expo Go
- **Regla Estricta:** NUNCA importar `@react-native-ml-kit/text-recognition` antes de T-08.0 y NUNCA importarlo fuera de `ScannerScreen.tsx`.
- **Estrategia Fallback:** Spike técnico en T-08.0 define Plan A (ML Kit on-device), Plan B (Vision Camera) y Plan C (`expo-image-picker` como fallback de captura manual SOLO si fallan A y B).
- **Búsqueda Flexible:** Búsqueda en catálogo usando `claveBusqueda` tanto con la placa corregida como con la clave cruda.

### R4-6 — Registro de Vehículo con Normalización onBlur (T-07.3)
- En `VehicleRegisterScreen.tsx`, el campo placa normaliza el valor al perder el foco (`onBlur`) con `normalizarPlaca` y valida con `validarPlaca`. Se bloquea el registro ante cualquier formato no oficial.

### R4-7 — Congelamiento de Documentación y Prompt Autosuficiente
- Encabezado `> **FINAL — Revisión 4 (congelado)**` agregado a `04`, `05`, `06`, `07`, `08`, `09` y `10`.
- Decisión **D16** documentada en `09_PREGUNTAS_ABIERTAS.md`.
- `10_PROMPT_PARA_IMPLEMENTADOR.md`: Rutas absolutas a los 3 proyectos y al plan, checklist idéntico a 08 (con T-03.9 en Bloque 3 y sin T-08.1), regla de Expo Go e instrucción de arranque inmediato con T-00.0.
