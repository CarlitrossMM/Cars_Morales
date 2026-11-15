# 12 — Anexo: Especificaciones de Seguridad Diferidas (Post-Escolar)

> **Versión:** Revisión 3 (2026-11-13) — Creado per Decisión D9.
> **Propósito:** Alojar todas las especificaciones de seguridad, autenticación JWT, filtros de autorización, rotación de llaves y endurecimiento técnico que fueron **DIFERIDAS** para priorizar la funcionalidad operativa de punta a punta del proyecto escolar.
> **Estado:** ⚠️ **NO EJECUTABLE EN ESTA FASE.** El implementador NO debe realizar ninguna de las tareas o configuraciones descritas en este documento.

---

## 1. Motivo del Diferimiento (Decisión D9)

Para la entrega escolar de Cars Morales, la prioridad absoluta es que la aplicación móvil y el backend interactúen sin fricción y cumplan todos los flujos de negocio (registro de vehículos, cambio de estados, subida de evidencia en BD, escaneo OCR de placas y auxilio vial con push).

El backend Spring Boot mantiene su configuración actual con `.anyRequest().permitAll()`, sin filtros JWT y sin exigir cabeceras `Authorization: Bearer`. El aislamiento de los datos del cliente se gestiona en la app móvil consultando `GET /api/vehicles/user/{id}` con el ID propio del usuario autenticado. Se acepta este nivel de aislamiento para fines de evaluación académica.

---

## 2. Bloque 1 Original: Autenticación JWT en Backend

A continuación se preserva la especificación técnica de JWT para su implementación futura en un entorno comercial:

### 2.1 Tarea T-01.U1 — [USUARIO] Configurar JWT_SECRET en Render
- Generación de un secreto criptográfico aleatorio de 64+ caracteres en el panel de variables de entorno de Render (`JWT_SECRET`).

### 2.2 Tarea T-01.1 — [BACK] Dependencias JJWT en pom.xml
```xml
<dependency>
  <groupId>io.jsonwebtoken</groupId>
  <artifactId>jjwt-api</artifactId>
  <version>0.12.6</version>
</dependency>
<dependency>
  <groupId>io.jsonwebtoken</groupId>
  <artifactId>jjwt-impl</artifactId>
  <version>0.12.6</version>
  <scope>runtime</scope>
</dependency>
<dependency>
  <groupId>io.jsonwebtoken</groupId>
  <artifactId>jjwt-jackson</artifactId>
  <version>0.12.6</version>
  <scope>runtime</scope>
</dependency>
```

### 2.3 Tarea T-01.2 — [BACK] JwtUtil
- Clase utilitaria para emitir tokens firmados con HMAC-SHA256, expiración a 7 días y extracción de claims (`sub`, `userId`, `role`).

### 2.4 Tarea T-01.3 — [BACK] JwtFilter
- Filtro `OncePerRequestFilter` para interceptar cabeceras `Authorization: Bearer <token>`, validar la firma y poblar el `SecurityContextHolder`.

### 2.5 Tarea T-01.4 — [BACK] Configuración de Seguridad Stateless
- `SecurityConfig` configurado con `SessionCreationPolicy.STATELESS`.
- Restricciones de autorización por roles:
  - `GET /api/vehicles` → `hasRole('ADMIN')`
  - `GET /api/vehicles/user/{userId}` → `hasAnyRole('ADMIN', 'CLIENT')`
  - `POST /api/vehicles` → `hasRole('ADMIN')`
  - `PUT /api/vehicles/{id}/status` → `hasRole('ADMIN')`
  - `POST /api/assistance/dispatch` → `hasRole('CLIENT')`
  - `GET /api/assistance/emergencies` → `hasRole('ADMIN')`

### 2.6 Tarea T-01.5 — [BACK] Respuesta de Login con Token
- Modificación de `AuthController.login()` para retornar DTO envolvente:
  `{ "token": "eyJ...", "user": { "id": 1, "name": "...", "email": "...", "role": "..." } }`.

---

## 3. Matriz de Autorización por Endpoint Diferida (B1 y B2)

| Endpoint | Método | Rol Requerido en Producción | Mecanismo |
|---|---|---|---|
| `/api/vehicles` | GET | `ADMIN` | `@PreAuthorize("hasRole('ADMIN')")` |
| `/api/vehicles/user/{id}` | GET | `CLIENT` o `ADMIN` | Valida que `jwt.userId == path.id` o `jwt.role == 'ADMIN'` |
| `/api/vehicles` | POST | `ADMIN` | `@PreAuthorize("hasRole('ADMIN')")` |
| `/api/vehicles/{id}/status` | PUT | `ADMIN` | `@PreAuthorize("hasRole('ADMIN')")` |
| `/api/vehicles/{id}/link-user` | PUT | `ADMIN` | `@PreAuthorize("hasRole('ADMIN')")` |
| `/api/vehicles/{id}/evidence` | POST | `ADMIN` | `@PreAuthorize("hasRole('ADMIN')")` |
| `/api/assistance/dispatch` | POST | `CLIENT` | `@PreAuthorize("hasRole('CLIENT')")` |
| `/api/assistance/emergencies` | GET | `ADMIN` | `@PreAuthorize("hasRole('ADMIN')")` |
| `/api/users/{id}/fcm-token` | PUT | `CLIENT` / `ADMIN` | Valida que `jwt.userId == path.id` |

---

## 4. Tareas de Endurecimiento de Secretos Diferidas

### 4.1 Tarea T-00.U1 — Rotación de DB_PASSWORD
- Modificación de credenciales en Supabase y remoción del valor por defecto en `application.properties`.
- Actual: `spring.datasource.password=${DB_PASSWORD:Mor4men#04$}` (se conserva para garantizar arranque inmediato sin configuración extra).

### 4.2 Tarea T-00.U2 — Rotación de Service Account de Firebase
- Generación de nuevas credenciales en Firebase Console y migración a variable de entorno `FIREBASE_CREDENTIALS_JSON`.

### 4.3 Tarea T-00.U3 — Verificación Estricta de .gitignore para Claves
- Limpieza histórica de commits con BFG Repo-Cleaner o `git filter-branch`.

### 4.4 Manejo de 401 con Cierre de Sesión en App Móvil
- Interceptor en Axios para capturar respuestas HTTP 401 y borrar credenciales de `expo-secure-store`. Diferido debido a que el backend opera sin autenticación activa.
