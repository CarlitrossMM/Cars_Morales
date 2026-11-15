# 01 — Auditoría Backend · Cars Morales
> **Generado por:** backend-auditor (swarm agent)  
> **Fecha:** 2026-11-13  
> **Base del proyecto:** `cars-morales-back/`  
> **Reglas:** `[VERIFICADO]` = leído directamente del código (ruta + línea). `[SUPUESTO]` = inferencia sin respaldo directo. `NO ENCONTRADO` = buscado y ausente.
>
> ⚠️ **Nota de Vigencia (Revisión 4):** Este documento es una auditoría técnica del estado base inicial. Las decisiones operativas definitivas (D1 a D16: sin JWT, `permitAll()` permanente, evidencia en BYTEA, borrado en cascada en servicio, etc.) y los contratos vigentes residen en `04`, `05`, `07`, `08`, `09` y `10`.

---

## 1. Project Structure — Árbol de `src/`

```
cars-morales-back/src/main/
├── java/com/carsmorales/backend/
│   ├── CarsMoralesApplication.java          ← Entry point @SpringBootApplication
│   ├── config/
│   │   ├── DataSeeder.java                  ← CommandLineRunner: siembra admin + servicios al arrancar
│   │   ├── FirebaseConfig.java              ← Inicializa FirebaseApp y expone FirebaseDatabase @Bean
│   │   ├── SecurityConfig.java              ← Spring Security: filter chain, CORS, password encoder
│   │   └── WebConfig.java                   ← CORS adicional vía WebMvcConfigurer (localhost dev)
│   ├── controller/
│   │   ├── AppointmentController.java       ← CRUD citas (appointments)
│   │   ├── AuthController.java              ← Registro, login, login-por-PIN, listar usuarios
│   │   ├── ServiceController.java           ← Listar servicios del taller
│   │   ├── VehicleController.java           ← CRUD vehículos + actualizar status/cotización
│   │   └── WearableController.java          ← Endpoints ligeros para smartwatch WearOS
│   ├── exception/
│   │   ├── BadRequestException.java         ← RuntimeException para errores 400
│   │   └── GlobalExceptionHandler.java      ← @RestControllerAdvice global
│   ├── model/
│   │   ├── Appointment.java                 ← Entidad JPA: citas
│   │   ├── Role.java                        ← Enum: ADMIN | CLIENT
│   │   ├── ServiceEntity.java               ← Entidad JPA: servicios del taller
│   │   ├── User.java                        ← Entidad JPA: usuarios registrados
│   │   └── Vehicle.java                     ← Entidad JPA: vehículos en taller
│   ├── repository/
│   │   ├── AppointmentRepository.java       ← JpaRepository<Appointment, Long>
│   │   ├── ServiceRepository.java           ← JpaRepository<ServiceEntity, Long>
│   │   ├── UserRepository.java              ← JpaRepository<User, Long>
│   │   └── VehicleRepository.java           ← JpaRepository<Vehicle, Long>
│   └── service/
│       ├── AppointmentService.java          ← Lógica: validación fecha, límite 2 citas/día
│       ├── AuthService.java                 ← Registro, login (BCrypt), login-por-PIN, PIN único
│       ├── FirebaseService.java             ← FCM push + escritura Firebase RTDB (wearable)
│       └── VehicleService.java              ← CRUD vehículos; triggers Firebase al llegar a "Listo"
└── resources/
    ├── application.properties               ← Config DB, puerto, JPA
    ├── firebase-key.json                    ← Credenciales Firebase Admin SDK (producción)
    └── carsmorales-d60f3-firebase-adminsdk-fbsvc-1cdbb09eb5.json  ← Clave alternativa/backup Firebase
```

---

## 2. Entities / Models

### 2.1 `User` — tabla `users`
[VERIFICADO] `cars-morales-back/src/main/java/com/carsmorales/backend/model/User.java`

| Campo | Tipo Java | Columna | Restricciones | Relaciones |
|---|---|---|---|---|
| `id` | `Long` | `id` (PK) | AUTO_INCREMENT, NOT NULL | — |
| `name` | `String` | `name` | NOT NULL | — |
| `email` | `String` | `email` | NOT NULL, UNIQUE | — |
| `password` | `String` | `password` | NOT NULL; `@JsonProperty(WRITE_ONLY)` → no se serializa en respuestas | — |
| `role` | `Role` (enum) | `role` | NOT NULL; almacenado como STRING ("ADMIN" / "CLIENT") | — |
| `wearablePin` | `String` | `wearable_pin` | UNIQUE, length=4; nullable | — |

**Líneas clave:** L7 `@Entity`, L8 `@Table(name="users")`, L30-32 `@Enumerated(EnumType.STRING)`, L34-35 `wearablePin`.

---

### 2.2 `Vehicle` — tabla `vehicles`
[VERIFICADO] `cars-morales-back/src/main/java/com/carsmorales/backend/model/Vehicle.java`

| Campo | Tipo Java | Columna | Restricciones | Relaciones |
|---|---|---|---|---|
| `id` | `Long` | `id` (PK) | AUTO_INCREMENT, NOT NULL | — |
| `model` | `String` | `model` | NOT NULL | — |
| `plate` | `String` | `plate` | NOT NULL | — |
| `repairStatus` | `String` | `repair_status` | NOT NULL | — |
| `quoteDetails` | `String` | `quote_details` | length=2000, nullable | — |
| `fcmToken` | `String` | `fcm_token` | nullable | — |
| `ownerName` | `String` | `owner_name` | nullable (clientes de paso sin cuenta) | — |
| `user` | `User` | FK `user_id` | nullable=true; FetchType.EAGER | @ManyToOne → User |

**Líneas clave:** L26 `repairStatus` comentado con estados de ejemplo. L33 `ownerName` comentado "Para clientes de paso / sin cuenta web". L36 `nullable = true` en FK user_id. L35-37 relación `@ManyToOne`.

---

### 2.3 `Appointment` — tabla `appointments`
[VERIFICADO] `cars-morales-back/src/main/java/com/carsmorales/backend/model/Appointment.java`

| Campo | Tipo Java | Columna | Restricciones | Relaciones |
|---|---|---|---|---|
| `id` | `Long` | `id` (PK) | AUTO_INCREMENT, NOT NULL | — |
| `clientName` | `String` | `client_name` | NOT NULL | — |
| `vehicleDetails` | `String` | `vehicle_details` | NOT NULL | — |
| `date` | `LocalDate` | `date` | NOT NULL | — |
| `issue` | `String` | `issue` | NOT NULL, length=1000 | — |
| `status` | `String` | `status` | default=`"PENDIENTE"` via `@Builder.Default` | — |
| `user` | `User` | FK `user_id` | nullable (sin @JoinColumn nullable=false) | @ManyToOne → User |

**Líneas clave:** L33 `@Builder.Default private String status = "PENDIENTE"`. L35-37 relación usuario.

---

### 2.4 `ServiceEntity` — tabla `services`
[VERIFICADO] `cars-morales-back/src/main/java/com/carsmorales/backend/model/ServiceEntity.java`

| Campo | Tipo Java | Columna | Restricciones |
|---|---|---|---|
| `id` | `Long` | `id` (PK) | AUTO_INCREMENT |
| `name` | `String` | `name` | NOT NULL, UNIQUE |
| `description` | `String` | `description` | length=1000, nullable |
| `estimatedPrice` | `String` | `estimated_price` | nullable (precio como texto, e.g. "Desde $650") |

---

### 2.5 `Role` — enum
[VERIFICADO] `cars-morales-back/src/main/java/com/carsmorales/backend/model/Role.java` L3-6

```java
public enum Role {
    ADMIN,
    CLIENT
}
```

Valores en BD (almacenados como String): `"ADMIN"`, `"CLIENT"`.

---

## 3. REST Endpoints

### 3.1 `AuthController` — `/api/auth`
[VERIFICADO] `cars-morales-back/src/main/java/com/carsmorales/backend/controller/AuthController.java`

---

#### `POST /api/auth/register` (L22-30)
- **Auth requerida:** Ninguna (`permitAll()` en SecurityConfig L37)
- **Request body** (`Map<String, String>`):
  ```json
  { "name": "string", "email": "string", "password": "string" }
  ```
- **Validaciones (AuthService L29-41):**
  - `name` no nulo/vacío → 400
  - `email` no nulo/vacío → 400
  - `password` min 6 chars → 400
  - `email` único → 400 "El correo electrónico ya está registrado."
- **Response (201 Created):** Objeto `User` completo (sin `password` por `@JsonProperty(WRITE_ONLY)`)
  ```json
  { "id": 1, "name": "...", "email": "...", "role": "CLIENT", "wearablePin": "4921" }
  ```
- **Notas:** El rol siempre es `CLIENT` (hardcoded en AuthService L49). Se genera wearablePin automático único.

---

#### `POST /api/auth/login` (L32-39)
- **Auth requerida:** Ninguna
- **Request body:**
  ```json
  { "email": "string", "password": "string" }
  ```
- **Response (200 OK):** Objeto `User` completo
  ```json
  { "id": 1, "name": "...", "email": "...", "role": "ADMIN|CLIENT", "wearablePin": "0000" }
  ```
- **Errores:**
  - 400 "Credenciales inválidas." si email no existe o password incorrecto (mismo mensaje, no revela cuál falla)
- **⚠️ IMPORTANTE:** No se emite JWT. La autenticación es **stateless sin token**; el frontend recibe el objeto User directamente y gestiona sesión en el cliente.

---

#### `POST /api/auth/wearable/login` (L46-51)
- **Auth requerida:** Ninguna (explícitamente `permitAll()` L35)
- **Request body:**
  ```json
  { "pin": "4921" }
  ```
- **Validaciones (AuthService L78-83):** PIN exactamente 4 dígitos → 400
- **Response (200 OK):**
  ```json
  { "userId": 1, "name": "Carlos", "email": "carlos@mail.com" }
  ```
- **Errores:** 400 "El PIN debe ser de 4 dígitos." / "PIN no encontrado. Verifica tu código."

---

#### `GET /api/auth/users` (L53-56)
- **Auth requerida:** Ninguna (`.anyRequest().permitAll()` L38 — **sin protección real**)
- **Request:** Sin parámetros
- **Response (200 OK):** Array de objetos `User` (sin passwords)
  ```json
  [{ "id":1, "name":"...", "email":"...", "role":"ADMIN", "wearablePin":"0000" }]
  ```
- **⚠️ RIESGO:** Endpoint que lista TODOS los usuarios (con wearablePins) sin ninguna autenticación.

---

### 3.2 `VehicleController` — `/api/vehicles`
[VERIFICADO] `cars-morales-back/src/main/java/com/carsmorales/backend/controller/VehicleController.java`

---

#### `GET /api/vehicles` (L22-25)
- **Auth:** Ninguna
- **Response (200):** Array de `Vehicle` completos (incluye objeto `user` anidado)

---

#### `GET /api/vehicles/user/{userId}` (L27-30)
- **Auth:** Ninguna
- **Path param:** `userId` (Long)
- **Response (200):** Array de `Vehicle` del usuario

---

#### `POST /api/vehicles` (L32-57)
- **Auth:** Ninguna
- **Request body** (`Map<String, Object>`):
  ```json
  {
    "model": "string (requerido)",
    "plate": "string (requerido)",
    "repairStatus": "string (opcional, default: 'En diagnóstico')",
    "quoteDetails": "string (opcional)",
    "fcmToken": "string (opcional, token FCM del móvil del cliente)",
    "ownerName": "string (opcional, para clientes sin cuenta)",
    "userId": "Long (opcional, si existe cuenta registrada)"
  }
  ```
- **Response (201):** Objeto `Vehicle` creado (con `user` anidado si se enlazó)
- **Notas:** Si `userId` se provee y es válido, `ownerName` se sobreescribe con `user.getName()` [VehicleService L49].

---

#### `PUT /api/vehicles/{id}/status` (L59-69)
- **Auth:** Ninguna
- **Path param:** `id` (Long)
- **Request body:**
  ```json
  { "repairStatus": "string" }
  ```
  (también acepta `"status"` como clave fallback, L65)
- **Response (200):** `Vehicle` actualizado
- **Side-effects:** Si `repairStatus == "Listo"` (case-insensitive) Y el vehículo tiene `user` vinculado → dispara notificación Firebase RTDB wearable + push FCM [VehicleService L68-93]

---

#### `PUT /api/vehicles/{id}/quote` (L71-78)
- **Auth:** Ninguna
- **Path param:** `id` (Long)
- **Request body:**
  ```json
  { "quoteDetails": "string" }
  ```
- **Response (200):** `Vehicle` actualizado con nueva cotización

---

#### `DELETE /api/vehicles/{id}` (L80-84)
- **Auth:** Ninguna
- **Path param:** `id` (Long)
- **Response (204 No Content)**
- **Error:** 400 si no existe el vehículo

---

### 3.3 `AppointmentController` — `/api/appointments`
[VERIFICADO] `cars-morales-back/src/main/java/com/carsmorales/backend/controller/AppointmentController.java`

---

#### `GET /api/appointments` (L23-26)
- **Auth:** Ninguna
- **Response (200):** Array de `Appointment` ordenados por fecha ascendente

---

#### `GET /api/appointments/user/{userId}` (L28-31)
- **Auth:** Ninguna
- **Path param:** `userId` (Long)
- **Response (200):** Array de `Appointment` del usuario ordenados por fecha

---

#### `POST /api/appointments` (L33-58)
- **Auth:** Ninguna
- **Request body:**
  ```json
  {
    "clientName": "string (requerido)",
    "vehicleDetails": "string (requerido)",
    "date": "string ISO-8601, e.g. '2024-12-25' (requerido)",
    "issue": "string (requerido)",
    "status": "string (opcional, default: 'PENDIENTE')",
    "userId": "Long (opcional)"
  }
  ```
- **Validaciones:**
  - `date` no nula → 400
  - Fecha no en el pasado → 400 "No es posible agendar citas en fechas pasadas."
  - Máximo 2 citas por día → 400 "No hay disponibilidad para este día"
- **Response (201):** Objeto `Appointment` creado

---

#### `PUT /api/appointments/{id}/status` (L60-65)
- **Auth:** Ninguna
- **Path param:** `id` (Long)
- **Request body:**
  ```json
  { "status": "string" }
  ```
- **Response (200):** `Appointment` actualizado
- **Nota:** No hay validación de valores permitidos; cualquier string es aceptado.

---

### 3.4 `ServiceController` — `/api/services`
[VERIFICADO] `cars-morales-back/src/main/java/com/carsmorales/backend/controller/ServiceController.java`

---

#### `GET /api/services` (L20-23)
- **Auth:** Ninguna
- **Response (200):** Array de `ServiceEntity`
  ```json
  [{ "id":1, "name":"Pintura Automotriz Completa", "description":"...", "estimatedPrice":"Desde $8,500" }]
  ```

---

### 3.5 `WearableController` — `/api/wearable`
[VERIFICADO] `cars-morales-back/src/main/java/com/carsmorales/backend/controller/WearableController.java`

---

#### `GET /api/wearable/vehicles/{userId}` (L31-45)
- **Auth:** Ninguna (explícitamente `permitAll()` en SecurityConfig L36)
- **Path param:** `userId` (Long)
- **Response (200):** Array de DTOs ligeros (sin relaciones JPA):
  ```json
  [{ "id":1, "model":"Toyota Corolla", "plate":"ABC-123", "status":"En diagnóstico", "quoteDetails":"..." }]
  ```
- **Propósito:** Endpoint optimizado para smartwatch/wearable WearOS con bajo consumo de datos.

---

## 4. Authentication & Security

[VERIFICADO] `cars-morales-back/src/main/java/com/carsmorales/backend/config/SecurityConfig.java`

### 4.1 Mecanismo de autenticación
- **NO HAY JWT.** El backend no emite ni valida tokens JWT.
- **Librería:** Solo `spring-boot-starter-security` (pom.xml L10) — usado únicamente para BCrypt y CORS.
- **Autenticación real:** El login devuelve el objeto `User` completo. El cliente (frontend/app) guarda `id` y `role` en memoria/localStorage y los envía como parámetros en las peticiones siguientes (e.g., `userId` en body/path).
- **Refresh token:** NO EXISTE.
- **Secret key / expiration:** NO APLICA (no hay JWT).

### 4.2 Security Filter Chain (SecurityConfig L29-42)
```java
http
  .cors(Customizer.withDefaults())
  .csrf(AbstractHttpConfigurer::disable)        // CSRF deshabilitado
  .authorizeHttpRequests(auth -> auth
      .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
      .requestMatchers("/api/auth/wearable/login").permitAll()
      .requestMatchers("/api/wearable/**").permitAll()
      .requestMatchers("/api/auth/**").permitAll()
      .anyRequest().permitAll()                  // ← TODOS los endpoints son públicos
  );
```

> **⚠️ CRÍTICO:** `.anyRequest().permitAll()` — **absolutamente NINGÚN endpoint está protegido por rol**. No existen `@PreAuthorize`, `@Secured`, ni `@RolesAllowed` en ningún controlador.

### 4.3 Roles
- **Valores definidos:** `ADMIN`, `CLIENT` [VERIFICADO Role.java L4-5]
- **Almacenamiento:** Campo `role` en tabla `users` como STRING (EnumType.STRING) [VERIFICADO User.java L30-32]
- **Rol por defecto al registrar:** `CLIENT` hardcoded [VERIFICADO AuthService.java L49]
- **Rol ADMIN:** Solo se puede crear desde `DataSeeder` al arranque o manualmente en BD.
- **Uso en autorizaciones:** `role` viaja en el objeto `User` JSON de respuesta del login. No se usa para proteger endpoints.

### 4.4 CORS
Dos configuraciones presentes (posible conflicto en dev):

**SecurityConfig.java (producción/principal)** [VERIFICADO L44-55]:
- `allowedOriginPatterns(List.of("*"))` → cualquier origen permitido
- Métodos: GET, POST, PUT, DELETE, OPTIONS, PATCH
- Headers: `*`
- `allowCredentials(true)`

**WebConfig.java (dev override)** [VERIFICADO L11-16]:
- `allowedOrigins("http://localhost:5173", "http://localhost:3000", "http://127.0.0.1:5173")`
- Mismos métodos y headers
- `allowCredentials(true)`

> [SUPUESTO] En producción (Render) `SecurityConfig` tiene precedencia por ser un `CorsConfigurationSource` @Bean registrado en el filter chain.

### 4.5 Password Encoder
- BCryptPasswordEncoder [VERIFICADO SecurityConfig.java L24-26]

---

## 5. Vehicle/Client Registration

### 5.1 ¿Soporta el backend un propietario SIN cuenta de usuario?
**SÍ.** [VERIFICADO Vehicle.java L33-37]

```java
private String ownerName; // Para clientes de paso / sin cuenta web

@ManyToOne(fetch = FetchType.EAGER)
@JoinColumn(name = "user_id", nullable = true)
private User user; // Opcional (puede ser nulo si el cliente no está registrado)
```

Cuando se crea un vehículo sin `userId`, se guarda con `user = null` y `ownerName` libre [VehicleService.java L50-52].

### 5.2 Endpoint de registro de vehículo
`POST /api/vehicles` — ver sección 3.2 arriba.

**Caso sin cuenta (cliente de paso):**
```json
// Request
{
  "model": "Honda Civic 2019",
  "plate": "XYZ-999",
  "repairStatus": "En diagnóstico",
  "ownerName": "Juan Pérez",
  "fcmToken": "fcm_token_del_movil_si_aplica"
}
// userId omitido o null

// Response 201
{
  "id": 42,
  "model": "Honda Civic 2019",
  "plate": "XYZ-999",
  "repairStatus": "En diagnóstico",
  "quoteDetails": null,
  "fcmToken": "fcm_token_del_movil_si_aplica",
  "ownerName": "Juan Pérez",
  "user": null
}
```

**Caso con cuenta registrada:**
```json
// Request
{ "model": "...", "plate": "...", "userId": 5 }
// ownerName se autorrellena desde user.getName()

// Response 201 — user anidado incluido
{ "id": 43, ..., "ownerName": "Carlos López", "user": { "id":5, "name":"Carlos López", ... } }
```

---

## 6. Status / Statuses

### 6.1 `Vehicle.repairStatus`
[VERIFICADO] `Vehicle.java L26` (comentario en código), `VehicleController.java L49`, `VehicleService.java L42, 68`

**Tipo:** `String` libre — **NO es enum**. Los valores documentados en el comentario del campo son:

| Valor exacto | Descripción |
|---|---|
| `"En diagnóstico"` | Estado inicial por defecto al crear vehículo |
| `"Hojalatería"` | En taller de carrocería |
| `"Pintura"` | En proceso de pintura |
| `"Listo"` | Reparación terminada (trigger para notificaciones) |

> [SUPUESTO] Otros valores son posibles; el campo es un String libre sin validación backend.

**Valor trigger:** `"Listo"` (case-insensitive via `.equalsIgnoreCase()`) dispara notificaciones FCM + RTDB [VehicleService.java L68].

**Endpoint para cambiar status:**
`PUT /api/vehicles/{id}/status` — ver sección 3.2.

---

### 6.2 `Appointment.status`
[VERIFICADO] `Appointment.java L33`, `AppointmentService.java L49`, `AppointmentController.java L53`

**Tipo:** `String` libre. Valor por defecto: `"PENDIENTE"`.

Valores observados en código:

| Valor | Origen |
|---|---|
| `"PENDIENTE"` | Default en Builder y en servicio |
| Cualquier string | Aceptado por `PUT /api/appointments/{id}/status` sin validación |

> [SUPUESTO] El frontend puede usar "CONFIRMADA", "CANCELADA", etc., pero no están definidos en el backend.

**Endpoint para cambiar status de cita:**
`PUT /api/appointments/{id}/status`

---

## 7. Photos / Evidence

**NO ENCONTRADO.**

No existe ningún endpoint que reciba `multipart/form-data` ni imágenes en base64. Se buscó en todos los controllers (`AuthController`, `VehicleController`, `AppointmentController`, `ServiceController`, `WearableController`) y en los services. Ninguno usa `@RequestPart`, `MultipartFile`, ni procesamiento de base64.

---

## 8. Push Notifications / FCM

**ENCONTRADO. Firebase Admin SDK integrado.**

### 8.1 Dependencia
[VERIFICADO] `pom.xml` → `com.google.firebase:firebase-admin`

### 8.2 Configuración Firebase
[VERIFICADO] `FirebaseConfig.java L21-45`
- Archivo de credenciales: `firebase-key.json` (en classpath/resources)
- Firebase Realtime Database URL: `https://carsmorales-d60f3-default-rtdb.firebaseio.com` (L22)
- Proyecto Firebase: `carsmorales-d60f3`

### 8.3 Almacenamiento de FCM token
[VERIFICADO] `Vehicle.java L31`
```java
private String fcmToken;
```
El `fcmToken` se almacena en la entidad `Vehicle` (no en `User`). Se provee al crear el vehículo via `POST /api/vehicles` con el campo `"fcmToken"`.

### 8.4 `FirebaseService` — servicios de notificación
[VERIFICADO] `FirebaseService.java`

**Método 1 — Push FCM (L31-53):**
```java
public void sendPushNotification(String token, String title, String body)
```
- Envía mensaje FCM al token del vehículo.
- Data extra: `"click_action": "FLUTTER_NOTIFICATION_CLICK"`, `"status": "READY"` → **indica integración prevista con Flutter**.
- Se invoca desde `VehicleService.updateRepairStatus()` cuando status pasa a `"Listo"`.
- Título fijo: `"Cars Morales"`, Body fijo: `"¡Tu auto está listo para recoger!"`.

**Método 2 — Wearable RTDB (L59-88):**
```java
public void writeWearableNotification(Long userId, Vehicle vehicle)
```
- Escribe en Firebase Realtime Database en la ruta:
  `/wearable_notifications/{userId}/{UUID}`
- Payload escrito:
  ```json
  {
    "vehicleId": Long,
    "vehicleModel": "string",
    "plates": "string",
    "title": "¡Vehículo Listo!",
    "message": "Tu vehículo con placas XYZ ya está listo para ser recogido.",
    "status": "Listo",
    "timestamp": 1234567890,
    "read": false
  }
  ```

### 8.5 Flujo de notificación completo
1. Admin llama `PUT /api/vehicles/{id}/status` con `{"repairStatus": "Listo"}`
2. `VehicleService.updateRepairStatus()` detecta `"Listo"` y vehículo tiene `user` vinculado
3. → `firebaseService.writeWearableNotification(userId, vehicle)` escribe en RTDB
4. → `firebaseService.sendPushNotification(vehicle.fcmToken, ...)` envía push FCM

---

## 9. Emergency / Help Requests

**NO ENCONTRADO.**

Se buscaron los términos "emergencia", "asistencia", "ayuda", "help", "pedir ayuda" en todos los archivos Java de controllers, services, models y repositories. No existe ninguna entidad, endpoint ni DTO relacionado con solicitudes de emergencia o asistencia.

---

## 10. Error Handling

[VERIFICADO] `GlobalExceptionHandler.java` (`@RestControllerAdvice`)

### Formato de respuesta de error (todos los casos)
```json
{
  "timestamp": "2024-12-25T10:30:00",
  "status": 400,
  "error": "Bad Request",
  "message": "Mensaje específico del error"
}
```

### Excepciones manejadas

| Excepción | HTTP Code | Mensaje |
|---|---|---|
| `BadRequestException` (L17-25) | **400** | Mensaje específico del dominio (e.g., "El correo ya está registrado.") |
| `IllegalArgumentException` (L27-35) | **400** | Mensaje de la excepción |
| `NoHandlerFoundException` (L37-45) | **404** | Mensaje de Spring (ruta no encontrada) |
| `HttpRequestMethodNotSupportedException` (L47-55) | **405** | Mensaje de Spring |
| `Exception` (L57-65) | **500** | `ex.getMessage()` si no nulo, si no "Unexpected error" |

### Evaluación de mensajes
- Los mensajes de **BadRequestException son específicos y útiles** (e.g., "El correo electrónico ya está registrado.", "No hay disponibilidad para este día").
- Los mensajes de **login revelan el tipo de error** mediante un mensaje genérico único ("Credenciales inválidas.") — correcto.
- El **handler genérico (500)** expone `ex.getMessage()` directamente — potencialmente revelador de detalles internos en producción.
- **No existe** un handler para `EntityNotFoundException` de JPA ni para `DataIntegrityViolationException` (violaciones de constraint unique pueden producir 500 con stack trace si no pasan por BadRequestException).

---

## 11. Deployment Config

[VERIFICADO] `cars-morales-back/src/main/resources/application.properties`

```properties
spring.application.name=cars-morales-backend
server.port=${PORT:8080}                          # Variable de entorno PORT (Render lo setea)

spring.datasource.url=${DB_URL:jdbc:postgresql://db.kbpddglzszagiaagmeju.supabase.co:5432/postgres}
spring.datasource.username=${DB_USERNAME:postgres}
spring.datasource.password=${DB_PASSWORD:Mor4men#04$}   # ⚠️ PASSWORD EN TEXTO PLANO en repo

spring.jpa.hibernate.ddl-auto=update              # Auto-migración de schema
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.PostgreSQLDialect
spring.jpa.show-sql=true                          # ⚠️ SQL en logs en producción

spring.mvc.throw-exception-if-no-handler-found=true
spring.web.resources.add-mappings=false
```

### Variables de entorno reconocidas

| Variable | Uso | Valor por defecto (fallback) |
|---|---|---|
| `PORT` | Puerto HTTP | `8080` |
| `DB_URL` | URL completa de PostgreSQL | Supabase hardcoded |
| `DB_USERNAME` | Usuario BD | `postgres` |
| `DB_PASSWORD` | Contraseña BD | `Mor4men#04$` (**⚠️ expuesta en repo**) |

### Base de datos
- **Motor:** PostgreSQL
- **Host:** Supabase (`db.kbpddglzszagiaagmeju.supabase.co:5432`) — no Render DB
- **DDL:** `hibernate.ddl-auto=update` — schema gestionado por Hibernate

### CORS en producción
- `SecurityConfig`: `allowedOriginPatterns(List.of("*"))` → cualquier origen
- `WebConfig`: solo localhost (dev) — [SUPUESTO] sobrescrita por SecurityConfig en prod

### Firebase
- Proyecto: `carsmorales-d60f3` [VERIFICADO FirebaseConfig.java L22]
- DB URL: `https://carsmorales-d60f3-default-rtdb.firebaseio.com`
- Credenciales: `firebase-key.json` en resources (commiteado en repo — ⚠️)

---

## 12. Summary Table — Endpoints para App Móvil

| Método | Path | Auth Requerida | Rol | Propósito | ¿Relevante Móvil? |
|---|---|---|---|---|---|
| POST | `/api/auth/register` | No | — | Registrar nuevo usuario CLIENT | ✅ Sí |
| POST | `/api/auth/login` | No | — | Login con email/password → devuelve User con role | ✅ Sí |
| POST | `/api/auth/wearable/login` | No | — | Login por PIN 4 dígitos (smartwatch/wearable) | ⌚ Wearable |
| GET | `/api/auth/users` | No | — | Listar todos los usuarios (**⚠️ sin protección**) | ⚠️ Admin only |
| GET | `/api/vehicles` | No | — | Listar todos los vehículos | ⚠️ Admin only |
| GET | `/api/vehicles/user/{userId}` | No | — | Vehículos del usuario autenticado | ✅ Sí |
| POST | `/api/vehicles` | No | — | Registrar vehículo (con o sin cuenta) | ✅ Sí (admin registra) |
| PUT | `/api/vehicles/{id}/status` | No | — | Actualizar estado de reparación + notificaciones | ⚠️ Admin only |
| PUT | `/api/vehicles/{id}/quote` | No | — | Actualizar cotización del vehículo | ⚠️ Admin only |
| DELETE | `/api/vehicles/{id}` | No | — | Eliminar vehículo | ⚠️ Admin only |
| GET | `/api/appointments` | No | — | Listar todas las citas | ⚠️ Admin only |
| GET | `/api/appointments/user/{userId}` | No | — | Citas del usuario | ✅ Sí |
| POST | `/api/appointments` | No | — | Crear nueva cita (con validación de fecha/cupo) | ✅ Sí |
| PUT | `/api/appointments/{id}/status` | No | — | Actualizar estado de cita | ⚠️ Admin only |
| GET | `/api/services` | No | — | Listar servicios del taller con precios | ✅ Sí |
| GET | `/api/wearable/vehicles/{userId}` | No | — | Vehículos resumidos para wearable | ⌚ Wearable |

---

## Hallazgos Críticos para el Equipo Mobile

> [!CAUTION]
> **Sin JWT / Sin Auth real:** Todos los endpoints son completamente públicos. La app móvil debe asumir que cualquier otro usuario puede acceder a datos de cualquier otro si conoce el `userId`. **Implementar JWT antes de producción móvil.**

> [!WARNING]
> **FCM token en Vehicle, no en User:** La app móvil debe enviar su `fcmToken` al crear/actualizar el vehículo. No hay endpoint dedicado para registrar el FCM token del dispositivo.

> [!IMPORTANT]
> **Sin JWT → Sin refresh token:** El flujo de sesión de la app móvil debe guardar el objeto `User` localmente (SharedPreferences/SecureStorage) y reenviarlo en cada request. Al retomar la app, re-autenticar si es necesario.

> [!NOTE]
> **Data extra en push FCM:** `"click_action": "FLUTTER_NOTIFICATION_CLICK"` sugiere que el backend ya fue diseñado pensando en Flutter. Compatible con la app móvil Flutter si se implementa.

> [!TIP]
> **Clientes sin cuenta:** El backend soporta vehículos con `ownerName` y `user = null`. La app puede mostrar el estado del vehículo a través del `fcmToken` sin que el cliente tenga cuenta. Útil para flujos de "consulta por placa" sin registro.
