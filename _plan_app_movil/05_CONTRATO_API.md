# 05 — Contrato API · Cars Morales App Móvil

> **FINAL — Revisión 4 (congelado)**
> **Convención:** `[EXISTE]` = endpoint verificado en backend. `[CREAR-B{n}]` = requiere tarea backend del Gap Analysis.
> **Base URL:** `https://cars-morales-backend.onrender.com/api` (configurable vía `EXPO_PUBLIC_API_URL`)
> **Autenticación (D9):** El backend opera completamente con `permitAll()` [VERIFICADO SecurityConfig.java]. La app móvil guarda el objeto `User` directamente en `AsyncStorage` (o `SecureStore`) y NO envía cabeceras Bearer. El aislamiento del cliente ocurre a nivel de app llamando `GET /api/vehicles/user/{id}` con su propio `user.id` (riesgo de seguridad aceptado para fines del proyecto escolar; ver `12_ANEXO_DIFERIDO.md`).
> **Push Notifications (D10):** El backend utiliza Firebase Admin SDK enviando al token FCM nativo del dispositivo (`getDevicePushTokenAsync()`).

---

## 1. Módulo de Autenticación

### POST /auth/register — [EXISTE]
**Propósito:** Registrar un nuevo usuario cliente en el sistema.

**Request:**
```json
{
  "name": "string (requerido)",
  "email": "string (requerido, único)",
  "password": "string (requerido, mín. 6 caracteres)"
}
```

**Response 201 (Objeto User devuelto directamente [VERIFICADO AuthService.java]):**
```json
{
  "id": 1,
  "name": "Carlos López",
  "email": "carlos@example.com",
  "role": "CLIENT",
  "wearablePin": "4921"
}
```

**Errores:**
- `400 Bad Request` — correo ya registrado, campos vacíos o contraseña menor a 6 caracteres.

---

### POST /auth/login — [EXISTE]
**Propósito:** Iniciar sesión con email y contraseña.

**Request:**
```json
{
  "email": "string",
  "password": "string"
}
```

**Response 200 (Objeto User devuelto directamente [VERIFICADO AuthService.java]):**
```json
{
  "id": 1,
  "name": "Carlos López",
  "email": "carlos@example.com",
  "role": "ADMIN",
  "wearablePin": "0000"
}
```

**Errores:**
- `400 Bad Request` — credenciales inválidas (mensaje genérico: `"Credenciales inválidas."`).

**Uso en la app:** La app almacena el objeto `User` devuelto. Si `user.role === 'ADMIN'` redirige a `AdminTabNavigator`; si `user.role === 'CLIENT'` redirige a `ClientTabNavigator`. No se manejan tokens ni cabeceras Bearer.

---

### PUT /users/{id}/fcm-token — [CREAR — B7]
**Propósito:** Registrar o actualizar el token FCM nativo del usuario para recibir notificaciones push.

> **Regla de token (D10 / C6):** La app obtiene el token FCM nativo invocando `(await Notifications.getDevicePushTokenAsync()).data`.

**Request:**
```json
{
  "fcmToken": "string (token FCM nativo del dispositivo)"
}
```

**Response 200:**
```json
{
  "message": "FCM token actualizado"
}
```

**Errores:**
- `404 Not Found` — usuario no encontrado.

---

## 2. Módulo de Vehículos

### GET /vehicles — [EXISTE]
**Propósito:** Listar todos los vehículos registrados en el taller (consumido por Admin).

**Response 200:**
```json
[
  {
    "id": 1,
    "model": "Toyota Corolla 2022",
    "plate": "QRO-123-A",
    "repairStatus": "En diagnóstico",
    "quoteDetails": "Cambio de balatas y rectificado de discos",
    "fcmToken": null,
    "ownerName": "Juan Pérez",
    "user": {
      "id": 5,
      "name": "Juan Pérez",
      "email": "juan@example.com",
      "role": "CLIENT",
      "wearablePin": "1234"
    }
  }
]
```

---

### GET /vehicles/user/{userId} — [EXISTE]
**Propósito:** Consultar los vehículos asociados a un usuario específico. La app móvil de cliente envía su propio `user.id` para consultar únicamente sus vehículos (D9).

**Response 200:** Array de vehículos con el mismo esquema de `GET /vehicles`.

---

### POST /vehicles — [EXISTE]
**Propósito:** Registrar un vehículo en el taller desde la app móvil o web.

**Request:**
```json
{
  "model": "string (requerido, ej. 'Chevrolet Aveo 2020')",
  "plate": "string (requerido, validado con formato estricto QRO-123-A o QR-1234-A)",
  "repairStatus": "En diagnóstico",
  "quoteDetails": "string (opcional)",
  "ownerName": "string (requerido si userId es null)",
  "userId": null
}
```

**Reglas de negocio [VERIFICADO VehicleController.java]:**
- Si `userId` es provisto y existe: `vehicle.user` queda vinculado; `ownerName` se autoasigna con el nombre del usuario.
- Si `userId` es null: `ownerName` es obligatorio (propietario de paso).
- El campo `fcmToken` es opcional (no se muestra en el formulario móvil; se asigna automáticamente cuando el cliente usa la app).

**Response 201:** Objeto `Vehicle` creado.

---

### PUT /vehicles/{id}/status — [EXISTE]
**Propósito:** Actualizar el estado de reparación de un vehículo.

**Valores canónicos permitidos (D7 / C10):**
1. `"En diagnóstico"`
2. `"Hojalatería"`
3. `"Pintura"`
4. `"Listo"`

**Request:**
```json
{
  "repairStatus": "Listo"
}
```

**Response 200:** Objeto `Vehicle` actualizado.

**Disparo de notificación push (D10):**
El backend envía la notificación push evaluando la siguiente jerarquía:
1. Si el vehículo tiene usuario vinculado (`vehicle.user != null`) y `vehicle.user.fcmToken != null`, envía el push a `vehicle.user.fcmToken`.
2. Si `vehicle.user` es null, no se envía notificación.
3. Si `vehicle.user != null` pero su token es null, usa `vehicle.fcmToken` como respaldo (compatibilidad con smartwatch demo).

---

### PUT /vehicles/{id}/link-user — [CREAR — D13]
**Propósito:** Vincular un vehículo registrado sin cuenta a un usuario cliente registrado posteriormente en la web o app móvil.

**Request:**
```json
{
  "userId": 5
}
```

**Lógica del backend:**
1. Buscar el vehículo por `{id}`. Si no existe, retornar `404 Not Found`.
2. Buscar el usuario por `userId`. Si no existe, retornar `404 Not Found`.
3. Asignar `vehicle.setUser(user)`.
4. Asignar `vehicle.setOwnerName(user.getName())`.
5. Guardar y retornar el `Vehicle` actualizado.

**Response 200:** Objeto `Vehicle` con la relación `user` establecida.

---

### PUT /vehicles/{id}/quote — [EXISTE]
**Propósito:** Actualizar el texto o presupuesto de la cotización de servicio.

**Request:**
```json
{
  "quoteDetails": "Presupuesto autorizado: $3,400 MXN. Incluye mano de obra y refacciones originales."
}
```

**Response 200:** Objeto `Vehicle` actualizado.

---

### DELETE /vehicles/{id} — [EXISTE]
**Propósito:** Eliminar un vehículo del registro de taller.

**Response 204:** Sin contenido.

---

## 3. Módulo de Evidencia Fotográfica (D11 / B8)

> **Decisión de Almacenamiento (D11):** La evidencia fotográfica se guarda DIRECTAMENTE en la base de datos PostgreSQL de Supabase en una columna binaria `image_data` de tipo `BYTEA`. No se utiliza almacenamiento en disco local ni Supabase Storage. En la app móvil, el archivo temporal tomado por la cámara se elimina inmediatamente tras enviarse al backend.

### Esquema de la tabla `vehicle_evidence` (PostgreSQL)

| Columna | Tipo de dato | Restricción | Descripción |
|---|---|---|---|
| `id` | `BIGSERIAL` | `PRIMARY KEY` | Identificador único de la evidencia |
| `vehicle_id` | `BIGINT` | `REFERENCES vehicles(id)` | Vehículo al que pertenece (borrado en cascada gestionado en servicio) |
| `tipo` | `VARCHAR(30)` | `NOT NULL` | `'RECEPCION_DANOS'`, `'REPARACION'`, `'ENTREGA'` |
| `image_data` | `BYTEA` | `NOT NULL` | Bytes binarios de la imagen |
| `content_type` | `VARCHAR(50)` | `NOT NULL` | Ej. `'image/jpeg'` |
| `size_bytes` | `BIGINT` | `NOT NULL` | Tamaño en bytes de la imagen |
| `uploaded_at` | `TIMESTAMP` | `NOT NULL` | Fecha y hora de carga en el servidor |

> ⚠️ **Integridad Referencial y Borrado en Cascada (R4-4):**
> Dado que PostgreSQL / Supabase opera con `ddl-auto=update` en Spring Boot, Hibernate no añade `ON DELETE CASCADE` de forma automática a llaves foráneas en bases de datos existentes. Por ello, la eliminación en cascada de evidencias asociadas se realiza **a nivel de servicio** en `VehicleService.deleteVehicle(id)` invocando explícitamente `vehicleEvidenceRepository.deleteByVehicleId(id)` antes de `vehicleRepository.deleteById(id)` bajo una anotación `@Transactional`.

**Mapeo en Spring Data JPA (D11):**
```java
@Column(name = "image_data", columnDefinition = "bytea", nullable = false)
private byte[] imageData; // SIN anotación @Lob para evitar mapeo a oid en PostgreSQL
```

---

### POST /vehicles/{id}/evidence — [CREAR — B8]
**Propósito:** Cargar una fotografía de evidencia para un vehículo.

**Request:** `multipart/form-data`
- `file`: Archivo de imagen binario (JPEG o PNG, comprimido por la app móvil a máx. 1280 px de ancho, calidad 0.7, peso < 600 KB; límite máximo del servidor: 5 MB).
- `tipo`: Cadena de texto (`"RECEPCION_DANOS"`, `"REPARACION"` o `"ENTREGA"`).

**Response 201:**
```json
{
  "id": 1,
  "vehicleId": 5,
  "tipo": "RECEPCION_DANOS",
  "contentType": "image/jpeg",
  "sizeBytes": 420500,
  "uploadedAt": "2026-11-13T19:00:00Z"
}
```

**Errores:**
- `400 Bad Request` — archivo vacío o supera los 5 MB.
- `404 Not Found` — vehículo no encontrado.

---

### GET /vehicles/{id}/evidence — [CREAR — B8]
**Propósito:** Listar los metadatos de las evidencias registradas para un vehículo (sin transferir los bytes de imagen para optimizar ancho de banda).

**Response 200:**
```json
[
  {
    "id": 1,
    "tipo": "RECEPCION_DANOS",
    "contentType": "image/jpeg",
    "sizeBytes": 420500,
    "uploadedAt": "2026-11-13T19:00:00Z"
  }
]
```

---

### GET /evidence/{id}/image — [CREAR — B8]
**Propósito:** Descargar y visualizar los bytes binarios de la fotografía para renderizarla en `<Image source={{ uri: '...' }} />`.

**Response 200:**
- Cabecera: `Content-Type: image/jpeg` (o el tipo almacenado).
- Cuerpo: Flujo de bytes binarios directos de `image_data`.

**Errores:**
- `404 Not Found` — evidencia no encontrada.

---

## 4. Módulo de Emergencias y Asistencia Vial

### POST /assistance/dispatch — [CREAR — B3]
**Propósito:** Enviar solicitud de auxilio vial con coordenadas GPS desde la app móvil del cliente.

**Request:**
```json
{
  "userId": 5,
  "latitude": 20.588793,
  "longitude": -100.388960,
  "altitude": 1820.5,
  "accuracy": 12.3,
  "timestamp": "2026-11-13T19:00:00Z",
  "serviceType": "EMERGENCIA_ASISTENCIA_VIAL"
}
```

**Efecto secundario (D10 / B5):** El backend despacha de inmediato un push prioritario a todos los usuarios con rol `ADMIN` que tengan un `fcmToken` registrado.

**Response 201:**
```json
{
  "id": 1,
  "status": "RECEIVED",
  "message": "Solicitud de asistencia recibida con éxito. Un técnico se pondrá en contacto.",
  "timestamp": "2026-11-13T19:00:00Z"
}
```

---

### GET /assistance/emergencies — [CREAR — B4]
**Propósito:** Consultar la lista de alertas de emergencia activas (consumido por AdminDashboard web y móvil).

**Response 200:**
```json
[
  {
    "id": 1,
    "userId": 5,
    "userName": "Carlos López",
    "latitude": 20.588793,
    "longitude": -100.388960,
    "timestamp": "2026-11-13T19:00:00Z",
    "status": "RECEIVED",
    "serviceType": "EMERGENCIA_ASISTENCIA_VIAL",
    "mapsUrl": "https://maps.google.com/?q=20.588793,-100.388960"
  }
]
```

---

## 5. Módulo de Catálogo y Usuarios

### GET /services — [EXISTE]
**Propósito:** Obtener catálogo general de servicios del taller con precios.

---

### GET /auth/users — [EXISTE]
**Propósito:** Listar usuarios registrados con rol `CLIENT` para poblar el selector en el registro de vehículos y en la vinculación posterior (`PUT /vehicles/{id}/link-user`).

**Response 200:**
```json
[
  {
    "id": 5,
    "name": "Carlos López",
    "email": "carlos@example.com",
    "role": "CLIENT"
  }
]
```

---

## 6. Tabla Resumen de Endpoints del Sistema

| Método | Endpoint | Consumidor | Propósito | Estado Backend |
|---|---|---|---|---|
| POST | `/api/auth/login` | Móvil / Web | Iniciar sesión (devuelve User) | EXISTE |
| POST | `/api/auth/register` | Móvil / Web | Registro de cliente | EXISTE |
| PUT | `/api/users/{id}/fcm-token` | Móvil | Registro de token FCM nativo | CREAR (B7) |
| GET | `/api/auth/users` | Móvil / Web | Listar clientes para vincular | EXISTE |
| GET | `/api/vehicles` | Móvil Admin / Web | Listar todos los vehículos | EXISTE |
| GET | `/api/vehicles/user/{userId}` | Móvil Cliente / Web | Vehículos propios del cliente | EXISTE |
| POST | `/api/vehicles` | Móvil Admin / Web | Registrar vehículo nuevo | EXISTE |
| PUT | `/api/vehicles/{id}/status` | Móvil Admin / Web | Actualizar status (trigger push) | EXISTE (Extender B10) |
| PUT | `/api/vehicles/{id}/link-user` | Móvil Admin / Web | Vincular vehículo a cliente web | CREAR (D13) |
| PUT | `/api/vehicles/{id}/quote` | Móvil Admin / Web | Actualizar cotización | EXISTE |
| DELETE | `/api/vehicles/{id}` | Móvil Admin / Web | Eliminar vehículo | EXISTE |
| POST | `/api/vehicles/{id}/evidence` | Móvil Admin | Subir foto a BD (BYTEA) | CREAR (B8) |
| GET | `/api/vehicles/{id}/evidence` | Móvil Admin / Web | Metadatos de fotos | CREAR (B8) |
| GET | `/api/evidence/{id}/image` | Móvil / Web | Descargar bytes de imagen | CREAR (B8) |
| POST | `/api/assistance/dispatch` | Móvil Cliente | Enviar coordenadas de auxilio | CREAR (B3) |
| GET | `/api/assistance/emergencies` | Móvil Admin / Web | Listar emergencias | CREAR (B4) |
| GET | `/api/services` | Móvil / Web | Catálogo de servicios | EXISTE |
