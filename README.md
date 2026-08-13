# Cars Morales Qro — Proyecto

Versión: v1.0.0-stable

Descripción
- Aplicación de gestión de talleres (frontend web en React + Vite, backend en Spring Boot, cliente móvil/IoT en Flutter y sincronización con Firebase Realtime Database).

Arquitectura
- Backend: Spring Boot (REST API)
- Frontend Web: React + Vite
- Móvil / Wearable: Flutter (carpeta `smartwatch_auth` y otros recursos)
- Persistencia en tiempo real: Firebase Realtime Database (configuración en `src/resources` y las claves JSON en `src/main/resources` del backend)

Endpoints principales (ejemplos)
- POST /api/auth/login — Iniciar sesión
- POST /api/auth/register — Registrar usuario
- GET /api/services — Listar servicios
- POST /api/appointments — Crear cita
- GET /api/vehicles — Listar vehículos

Manejo de errores (auditable)
- El backend devuelve JSON estructurado para errores con los campos: `timestamp`, `status`, `error`, `message`.
- Implementado mediante un `@RestControllerAdvice` global en `cars-morales-back/src/main/java/com/carsmorales/backend/exception/GlobalExceptionHandler.java`.

Cómo ejecutar localmente

Requisitos previos
- Java 11+ y Maven
- Node.js 16+
- (Opcional) Firebase account / credenciales para probar integraciones con RTDB

Backend (Spring Boot)

1. Ir a la carpeta `cars-morales-back`:

```bash
cd cars-morales-back
```

2. Construir y ejecutar:

```bash
mvn clean package
mvn spring-boot:run
```

El backend quedará disponible por defecto en `http://localhost:8080`.

Frontend (Web) — React + Vite

1. Ir a la carpeta `cars-morales-front`:

```bash
cd cars-morales-front
```

2. Instalar dependencias (si no están instaladas):

```bash
npm install
```

3. Ejecutar en modo desarrollo:

```bash
npm run dev
```

Abrir `http://localhost:5173` (o la URL que indique Vite).


Buscador con Fuse.js
- El frontend integra `fuse.js` para búsquedas difusas (fuzzy search) en tiempo real.
- `Fuse` se usa en la búsqueda de servicios web (`ElasticSearch` component) y en el panel de administrador para filtrar `vehicles` por `model`, `plate` y `repairStatus`.



---
Generado automáticamente: versión v1.0.0-stable

-----------------------------------------------------------
-----------------------------------------------------------

🚗 Cars Morales - Wear OS App
Esta es la extensión para Wear OS del ecosistema Cars Morales. Permite a los clientes de la mecánica monitorear el estado de sus vehículos en tiempo real directamente desde su Smartwatch o desde un navegador web.
📱 Características Principales
•
Acceso Seguro por PIN: Login optimizado para pantallas pequeñas mediante un teclado numérico de alta respuesta.
•
Monitoreo en Tiempo Real: Visualización de la lista de vehículos asociados al usuario con su estado actual (ej. En Revisión, Listo, En Lavado).
•
Refresco Automático: Sincronización constante con el backend cada 5 segundos para asegurar datos actualizados.
•
Alertas Inteligentes: Integración con Firebase Realtime Database para lanzar alertas instantáneas cuando un vehículo cambia su estado a "Listo".
•
Diseño Adaptativo: Interfaz construida con wear_plus que se ajusta perfectamente a pantallas redondas y cuadradas, así como a navegadores web.
🛠️ Stack Tecnológico
•
Framework: Flutter
•
Plataformas: Wear OS (Android) & Flutter Web
•
Base de Datos en Tiempo Real: Firebase Realtime Database (para notificaciones)
•
API de Datos: Integración vía HTTP con Backend REST (Node.js/Spring Boot)
•
Persistencia: SharedPreferences para gestión de sesiones locales.
🚀 Configuración del Proyecto
Para correr este proyecto localmente, asegúrate de tener configurado:
1.
SDK de Flutter: Versión 3.10 o superior.
2.
Firebase:
◦
Colocar el archivo   google-services.json en android/app/.
◦
Configurar   firebase_options.dart con tus credenciales.
3.
Backend: El servidor de Cars Morales debe estar corriendo (por defecto en http://localhost:8080).
Shell Script
# Instalar dependencias
flutter pub get

# Ejecutar en el emulador de Wear OS
flutter run