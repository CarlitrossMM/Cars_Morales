# 09 — Preguntas Abiertas, Decisiones Tomadas y Supuestos

> **FINAL — Revisión 4 (congelado)**
> **Estado:** Separación rigurosa entre decisiones tomadas y resueltas vs. temas abiertos dependientes del entorno del dueño.

---

## 1. Decisiones Tomadas y Preguntas Respondidas (D1 a D16)

Las siguientes definiciones fueron tomadas por el dueño del proyecto o resueltas auditando directamente el código fuente. **Son inmutables para el implementador.**

| Ref | Tema | Resolución / Definición Oficial |
|---|---|---|
| **D1** | Identidad visual y logo | La app móvil usa **exclusivamente la identidad visual del frontend web** (paleta gold `#D4A017`, dark theme de `index.css`, radios y tipografías). El logo oficial **ES `carslogo.jpg`** (225×225 px [VERIFICADO]); se compone centrado sobre fondo `#060A13`. |
| **D2** | Validación en web | La validación estricta de placas es **SOLO para la app móvil**. No se altera el formulario web existente. |
| **D3** | Roles del sistema | En el sistema **solo existen `ADMIN` y `CLIENT`** [VERIFICADO `Role.java`]. "Mecánico" equivale a `ADMIN`. |
| **D4** | Backend y Wear OS | La URL de Render `https://cars-morales-backend.onrender.com/api` es la oficial. Wear OS queda fuera de alcance. |
| **D5 / D11** | Evidencia fotográfica | **Persiste directamente en la base de datos** PostgreSQL (tabla `vehicle_evidence`, columna `image_data BYTEA`, sin filesystem ni Supabase Storage). En el móvil se purga el archivo local de inmediato tras enviarse. |
| **D6** | Escáner OCR | El OCR real de placas **es OBLIGATORIO** en la app móvil con `@react-native-ml-kit/text-recognition` (on-device). |
| **D7 / P1** | Valores de `repairStatus` | Los valores canónicos válidos son los 4 existentes en web y backend: `"En diagnóstico"`, `"Hojalatería"`, `"Pintura"`, `"Listo"`. |
| **D8** | Target de compilación | El objetivo es **Development Build (EAS)** generando un APK para Android, necesario por los binarios nativos de ML Kit y push FCM. |
| **D9** | Seguridad fuera de alcance | **Se ELIMINA JWT.** El backend se mantiene con `permitAll()`. `POST /auth/login` y `register` devuelven el objeto `User` directamente. La app decide navegación por `user.role` y NO envía cabeceras Bearer. El aislamiento del cliente ocurre a nivel de app llamando `GET /vehicles/user/{id}` con su propio ID (riesgo aceptado por alcance escolar). Tareas de JWT movidas a `12_ANEXO_DIFERIDO.md`. |
| **D10** | Destino del Push FCM | El push se envía al token de `vehicle.user.fcmToken` (campo nuevo en `User`, B7). Si el vehículo no tiene usuario vinculado, no se envía nada. Si `user.fcmToken` es null, usa `vehicle.fcmToken` como respaldo de smartwatch. Endpoint `PUT /users/{id}/fcm-token` sin validación JWT. |
| **D12** | Eliminación de Firebase JS | Se elimina el paquete `firebase`, `xhr2` y jest config de la app móvil. El push usa `expo-notifications` + `getDevicePushTokenAsync()`. Se agrega paso de registrar app Android con package `com.carsmorales.app` en Firebase Console antes de descargar `google-services.json`. |
| **D13** | Vinculación posterior | Se crea `PUT /api/vehicles/{id}/link-user` (body `{"userId": number}`) para asociar vehículos de paso a usuarios registrados. Botón en `VehicleDetailScreen` con selector de clientes web. |
| **D14** | Validación estricta de placas | Validación estricta **únicamente en la app móvil**. Se elimina por completo el patrón permisivo en la app móvil. Rigen únicamente Formato A (`^[A-Z]{3}-\d{3}-[A-Z]$`) y Formato B (`^[A-Z]{2}-\d{4}-[A-Z]$`). |
| **D15** | Prioridades de tareas | Cada tarea en `08_TAREAS_IMPLEMENTACION.md` lleva etiqueta P0 (indispensable), P1 (importante) o P2 (opcional). Reanimated, fuentes personalizadas y badges complejos son P2. |
| **D16** | Refinamientos Operativos de Revisión 4 | **1.** Algoritmo de placas con pista de layout por tokens `[\s-]+` ([3,3,1]->A, [2,4,1]->B; sin pista evalúa A y B; desempate por menos sustituciones o null). Extracción OCR multi-token con buffer de separación de máx. 3 caracteres. Tarea movida a **T-03.9** en Bloque 3 para eliminar dependencias hacia adelante.<br>**2.** Borrado de vehículos y evidencias: `VehicleService.deleteVehicle` inyecta `VehicleEvidenceRepository.deleteByVehicleId(id)` bajo `@Transactional` antes de borrar el vehículo para evitar fallo de FK en PostgreSQL/Hibernate con `ddl-auto=update`.<br>**3.** Notificaciones push completas: registro centralizado mediante hook `useRegisterPushToken` (T-09.1) que reacciona a cambios de usuario en `AuthContext`; limpieza de `FirebaseService.java` (`AndroidConfig` alta prioridad, canal `cars_morales_status`, remoción de flags obsoletos); manejo de alertas en primer plano con `setNotificationHandler`.<br>**4.** Tipografía y tema: `typography.ts` [P0] utiliza fuentes del sistema vía `Platform.select` para garantizar cero crashes; adición de token `Colors.statusPaint: '#A855F7'`. |
| **P2** | Archivos de EAS y Firebase | `google-services.json` y `eas.json` no existían en el repo. Se definieron tareas para crearlos. |
| **P3** | Uso de Firestore | No se utiliza en la app. Eliminado en D12. |
| **P4** | Dimensiones de logo | 225×225 px [VERIFICADO]. Composición documentada en `06_DESIGN_TOKENS.md` §7. |
| **P5** | Formulario web | Formulario web documentado; campo fcmToken omitido del formulario móvil. |
| **P6** | Envío FCM backend | Backend usa Firebase Admin SDK con tokens FCM nativos (`getDevicePushTokenAsync()`). Se eliminó `click_action: FLUTTER_NOTIFICATION_CLICK`. |
| **P8** | Límite multipart | Se especifica `spring.servlet.multipart.max-file-size=5MB` en `application.properties`. La app comprime fotos a < 600 KB. |

---

## 2. Preguntas y Pendientes Reales Abiertos

Únicamente quedan abiertos los aspectos que dependen directamente de la ejecución en la máquina del desarrollador o del dueño:

| ID | Tema | Impacto | Supuesto Activo |
|---|---|---|---|
| **O1** | **Stack trace específico del crash al arrancar la app móvil** | Confirmará la causa raíz exacta (ej. Metro en OneDrive vs. librerías nativas). | Se ejecuta la tarea obligatoria **T-00.0** (`npx expo-doctor`, `npx expo install --check`, log de startup) al inicio del Bloque 0 para capturar el error exacto antes de modificar código. |
| **O2** | **Soporte y pruebas en iOS** | El desarrollo escolar se enfoca al 100% en Android (APK generado por EAS). Para iOS se requieren certificados Apple Developer ($99 USD/año). | Plataforma prioritaria = **Android**. La configuración de iOS se mantiene a nivel de esquema en `app.json`, pero el target de entrega es Android. |
| **O3** | **Disponibilidad de logo vectorial (SVG)** | Si el dueño provee un SVG en el futuro, se podrán regenerar los iconos con mayor nitidez. | Se utiliza la composición de `carslogo.jpg` sobre fondo `#060A13` descrita en `06_DESIGN_TOKENS.md`. |
