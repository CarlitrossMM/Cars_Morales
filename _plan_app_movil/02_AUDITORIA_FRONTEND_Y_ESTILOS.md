# 02 — AUDITORÍA FRONTEND Y ESTILOS
## Cars Morales — React Web Frontend

> **Ruta base del proyecto:** `cars-morales-front/`  
> **Generado por:** frontend-auditor (swarm)  
> **Fecha:** 2026-11-13
>
> ⚠️ **Nota de Vigencia (Revisión 4):** Este documento audita el código web original. Las decisiones definitivas (D1 a D16: uso de `carslogo.jpg`, diseño gold de `index.css` en la app móvil, no tocar formulario web D2, solo agregar pestaña de emergencias en web W1) rigen en los documentos 04 a 10.

---

## 1. Project Structure — Árbol de `src/`

```
src/
├── App.jsx                        — Router raíz, route guards, layout global
├── main.jsx                       — Entry point React 19 / BrowserRouter mount
├── index.css                      — Design System completo (2401 líneas): CSS vars, utilidades, componentes
├── firebase.js                    — Inicialización Firebase (solo App, no Messaging)
│
├── assets/
│   ├── hero.png                   — Imagen hero de la página de inicio
│   ├── react.svg                  — SVG por defecto de Vite (no usado en producción)
│   └── vite.svg                   — SVG por defecto de Vite (no usado en producción)
│
├── components/
│   ├── Navbar.jsx                 — Navbar glassmorphism responsiva con estado auth dinámico
│   ├── Footer.jsx                 — Footer con links, horarios y CTA
│   ├── AppointmentModal.jsx       — Modal de cita con formulario + select de servicios desde API
│   ├── ElasticSearch.jsx          — Buscador fuzzy (Fuse.js + Levenshtein) sobre catálogo local
│   ├── AnimatedSection.jsx        — Wrapper de animaciones on-scroll (IntersectionObserver)
│   ├── CounterStats.jsx           — Contadores animados de estadísticas
│   ├── ScrollToTop.jsx            — Scroll al tope en cada cambio de ruta
│   ├── ServiceCard.jsx            — Card de servicio individual (icono + precio + duración)
│   └── TestimonialCarousel.jsx    — Carrusel de testimonios con autoplay
│
├── context/
│   └── AuthContext.jsx            — Contexto global de autenticación (useState + localStorage)
│
├── data/
│   ├── services.js                — Catálogo local de 17 servicios con tags para búsqueda fuzzy
│   └── testimonials.js            — Testimonios hardcodeados para el carrusel
│
└── pages/
    ├── HomePage.jsx               — Página principal: hero, stats, servicios, búsqueda, testimonios
    ├── ServicesPage.jsx           — Catálogo filtrable de servicios con categorías
    ├── AboutPage.jsx              — Historia, equipo, timeline de la empresa
    ├── ContactPage.jsx            — Formulario de contacto + mapa ficticio + horarios
    ├── LoginPage.jsx              — Login form standalone (email + password → /api/auth/login)
    ├── RegisterPage.jsx           — Registro form standalone + modal de Términos y Condiciones
    ├── AdminDashboardPage.jsx     — Panel Admin: métricas, CRUD vehículos, citas, Fuse.js search
    ├── ClientDashboardPage.jsx    — Panel Cliente: mis vehículos, cotizaciones, citas, PIN smartwatch
    ├── DashboardPage.jsx          — [SUPUESTO] Archivo existente en el listado pero no analizado; posiblemente redirect
    └── TerminosPage.jsx           — Página de Términos y Condiciones completa
```

---

## 2. API / Axios Config

> **No existe una instancia Axios centralizada.** El proyecto usa `fetch` nativo del browser.

### Base URL
- **Hardcoded** en cada page/component que hace llamadas:
  ```js
  const API_BASE_URL = 'https://cars-morales-backend.onrender.com/api';
  ```
- Aparece en:
  - `LoginPage.jsx` línea 5 [VERIFICADO]
  - `RegisterPage.jsx` línea 5 [VERIFICADO]
  - `AdminDashboardPage.jsx` línea 6 [VERIFICADO]
  - `ClientDashboardPage.jsx` línea 5 [VERIFICADO]
  - `AppointmentModal.jsx` línea 4 [VERIFICADO]

### Interceptores
- **NO hay interceptores.** No existe instancia Axios ni middleware global de `fetch`.
- No hay lógica de retry, 401 handling automático, ni refresh de token.
- El token JWT **NO se adjunta en ningún header** en ninguna llamada. Todas las peticiones son sin `Authorization`. [VERIFICADO — revisión exhaustiva de todos los `fetch` en el proyecto]

### Timeout
- **NO configurado.** `fetch` nativo sin AbortController. [VERIFICADO]

### Implicación para mobile
- Se necesita crear una instancia Axios con interceptores para adjuntar JWT y manejar 401 automáticamente.

---

## 3. Auth Flow

### Login
- **Endpoint:** `POST https://cars-morales-backend.onrender.com/api/auth/login`
  - Archivo: `LoginPage.jsx` línea 25 [VERIFICADO]
- **Payload enviado:**
  ```json
  {
    "email": "<string>",
    "password": "<string>"
  }
  ```
  - Archivo: `LoginPage.jsx` líneas 27–29 [VERIFICADO]

### Respuesta del Login
- El frontend llama a `login(data)` donde `data` es el body JSON completo de la respuesta.
- Campos consumidos desde la respuesta:
  - `data.role` — para redirigir a `/admin` o `/client` (línea 39, `LoginPage.jsx`) [VERIFICADO]
  - `data.name` — mostrado en Navbar y dashboards [VERIFICADO]
  - `data.id` — usado en `ClientDashboardPage.jsx` para filtrar vehículos y citas [VERIFICADO]
  - `data.wearablePin` — PIN de smartwatch mostrado en `ClientDashboardPage.jsx` línea 407 [VERIFICADO]
- **Valores del campo `role`:** `'ADMIN'` y `'CLIENT'` [VERIFICADO — `App.jsx` líneas 27, 36]

### Almacenamiento
- **`localStorage`**, clave: `cars_morales_user`
  - Archivo: `AuthContext.jsx` líneas 11, 24 [VERIFICADO]
  - Se guarda el objeto JSON completo de la respuesta.
  - Se recupera al montar `AuthProvider` (línea 11).

### Adjuntar Token en requests
- **NO SE ADJUNTA.** Ninguna llamada al backend incluye un header `Authorization`. [VERIFICADO]
- El backend aparentemente no requiere JWT en sus endpoints (configuración permisiva o sin implementar).

### Registro
- **Endpoint:** `POST /api/auth/register`
  - Archivo: `RegisterPage.jsx` línea 23 [VERIFICADO]
- **Payload:**
  ```json
  {
    "name": "<string>",
    "email": "<string>",
    "password": "<string>"  // minLength: 6
  }
  ```
  - Archivo: `RegisterPage.jsx` líneas 26 [VERIFICADO]
- Tras registro exitoso, llama `login(data)` y navega a `/client`.

### Route Guards
- `ClientRoute` — requiere `user.role === 'CLIENT'` → else → `/login` (`App.jsx` líneas 23–28) [VERIFICADO]
- `AdminRoute` — requiere `user.role === 'ADMIN'` → else → `/login` (`App.jsx` líneas 32–38) [VERIFICADO]

---

## 4. Vehicle Registration Form

**Componente:** `AdminDashboardPage.jsx` — Modal "Registrar Nuevo Vehículo" (líneas 847–946) [VERIFICADO]

### Campos del Formulario

| Campo (state var) | Tipo HTML | Validación | Notas |
|---|---|---|---|
| `model` | `text` | Required. No vacío (`trim()` en línea 485). | "Modelo de Auto *" |
| `plate` | `text` | Required. Regex `/^[A-Z0-9-]{4,10}$/i` (línea 487). Sin duplicado local (línea 495). | "Placa *" |
| `isWebUser` | `checkbox` | Booleano. Controla qué campo aparece debajo. | "¿Cliente Registrado en Web?" |
| `userId` | `select` | Required si `isWebUser === true`. Opciones: clientes con `role === 'CLIENT'`. | "Seleccionar Cliente Web" |
| `ownerName` | `text` | Required si `isWebUser === false`. | "Nombre del Propietario (Paso) *" |
| `quoteDetails` | `text` | Opcional. | "Detalles de Cotización (Opcional)" |
| `fcmToken` | `text` | Opcional. Si vacío, se genera uno random (`fcm_token_smartwatch_demo_XXXXX`). | "FCM Token Smartwatch (Opcional)" |
| `repairStatus` | No visible en el modal | Valor por defecto: `'En diagnóstico'` | Inicializado en estado |

### Payload enviado al backend

```json
{
  "model": "<string>",
  "plate": "<string>",
  "repairStatus": "<string>",
  "quoteDetails": "<string>",
  "fcmToken": "<string>",
  "userId": "<number | null>",
  "ownerName": "<string>"
}
```

- `userId`: ID del cliente web si `isWebUser === true`, `null` si cliente de paso.
- `ownerName`: nombre textual si `isWebUser === false`, cadena vacía si es web user.
- Archivo: `AdminDashboardPage.jsx` líneas 501–507 [VERIFICADO]

### Lógica "Web User" vs "Nombre-only Owner"

```
isWebUser = true  → userId = <id del cliente seleccionado>; ownerName = ''
isWebUser = false → userId = null; ownerName = <texto libre>
```
Implementado en `AdminDashboardPage.jsx` líneas 505–506 [VERIFICADO]

---

## 5. Dashboard

### Admin Dashboard (`AdminDashboardPage.jsx`)

#### Métricas mostradas (líneas 643–665) [VERIFICADO]
| Métrica | Fuente | Descripción |
|---|---|---|
| Citas Totales | `appointments.length` | Total de citas en el sistema |
| Vehículos en Taller | `vehicles.length` | Total de vehículos registrados |
| Clientes Registrados | `clients.filter(c => c.role === 'CLIENT').length` | Clientes con rol CLIENT |

#### Endpoints llamados (líneas 442–446) [VERIFICADO]
```
GET /api/appointments       → Lista todas las citas
GET /api/vehicles           → Lista todos los vehículos
GET /api/auth/users         → Lista todos los usuarios
```

#### Estructura de respuesta esperada

**Appointments** (usado en líneas 450–456, 795–800):
```json
[{
  "id": number,
  "date": string,
  "clientName": string,
  "vehicleDetails": string,
  "issue": string,
  "status": "PENDIENTE" | "COMPLETADA" | "CANCELADA",
  "user": { "email": string }
}]
```

**Vehicles** (usado en líneas 712–751):
```json
[{
  "id": number,
  "model": string,
  "plate": string,
  "repairStatus": "En diagnóstico" | "Hojalatería" | "Pintura" | "Listo",
  "quoteDetails": string,
  "fcmToken": string,
  "user": { "name": string, "email": string } | null,
  "ownerName": string | null
}]
```

**Users** (usado en líneas 900–902):
```json
[{
  "id": number,
  "name": string,
  "email": string,
  "role": "ADMIN" | "CLIENT"
}]
```

#### Tabs
- **"Control del Taller"** — tabla de vehículos con acciones: cambio de estado, editar cotización, eliminar.
- **"Citas Recibidas"** — tabla de citas con cambio de estado.

---

### Client Dashboard (`ClientDashboardPage.jsx`)

#### Endpoints llamados (líneas 352–356) [VERIFICADO]
```
GET /api/vehicles/user/{userId}       → Vehículos del cliente actual
GET /api/appointments/user/{userId}   → Citas del cliente actual
GET /api/auth/users                   → Lista usuarios (para actualizar wearablePin)
```

#### Datos mostrados
- **PIN Smartwatch** — `user.wearablePin` si existe (línea 407) [VERIFICADO]
- **Mis Vehículos** — lista de cards con modelo, placa, `repairStatus`, `quoteDetails`
- **Mis Citas** — tabla con fecha, vehículo, motivo, estado

---

## 6. Search Functionality

### ElasticSearch Component (`src/components/ElasticSearch.jsx`)

**Librería:** Fuse.js v6 [VERIFICADO — `package.json` línea dependencia, `ElasticSearch.jsx` línea 2]

**Implementación custom adicional:** Algoritmo Levenshtein propio (`ElasticSearch.jsx` líneas 13–26) + función `fuzzyMatch` (líneas 28–44) + sugerencias (líneas 68–77).

**Datos indexados:** Catálogo local `src/data/services.js` (17 servicios, NO desde API) [VERIFICADO]

**Campos indexados en Fuse.js:**
```js
keys: [
  { name: 'nombre',      weight: 0.60 },
  { name: 'tags',        weight: 0.25 },
  { name: 'descripcion', weight: 0.15 }
]
```
Archivo: `ElasticSearch.jsx` líneas 50–54 [VERIFICADO]

**Threshold Fuse:** `0.4`  
**Activación:** query ≥ 2 caracteres (línea 99)

---

### Admin Search (`AdminDashboardPage.jsx`)

**Librería:** Fuse.js [VERIFICADO — `AdminDashboardPage.jsx` línea 2]

**Datos indexados:** Lista de vehículos cargada del API (`/api/vehicles`).

**Campos indexados:**
```js
keys: [
  { name: 'model',        weight: 0.6 },
  { name: 'plate',        weight: 0.3 },
  { name: 'repairStatus', weight: 0.1 }
]
```
Archivo: `AdminDashboardPage.jsx` líneas 428–433 [VERIFICADO]

**Threshold Fuse:** `0.4`  
**Activación:** query ≥ 2 caracteres (línea 423)

---

## 7. Design Tokens — Extracción Exacta

### 7.1 CSS Variables (`:root`) — `src/index.css` líneas 11–62 [VERIFICADO]

```css
:root {
  /* ── Colores Gold ── */
  --gold:              #D4A017;
  --gold-light:        #F0C850;
  --gold-dark:         #B8860B;
  --gold-glow:         rgba(212, 160, 23, 0.25);
  --gold-glow-strong:  rgba(212, 160, 23, 0.5);

  /* ── Colores Accent (Azul) ── */
  --accent:            #2563EB;
  --accent-light:      #3B82F6;

  /* ── Fondos ── */
  --bg-body:           #060A13;
  --bg-section:        #0A0E17;
  --bg-card:           #111827;
  --bg-elevated:       #1A2332;
  --bg-input:          #0D1321;
  --bg-glass:          rgba(10, 14, 23, 0.75);

  /* ── Texto ── */
  --text-white:        #F1F5F9;
  --text-light:        #CBD5E1;
  --text-muted:        #64748B;
  --text-dark:         #334155;

  /* ── Bordes ── */
  --border:            rgba(255, 255, 255, 0.06);
  --border-light:      rgba(255, 255, 255, 0.1);
  --border-gold:       rgba(212, 160, 23, 0.3);

  /* ── Estado ── */
  --success:           #10B981;
  --danger:            #EF4444;

  /* ── Espaciado ── */
  --section-py:        6rem;
  --section-px:        1.5rem;
  --container:         1280px;

  /* ── Border Radii ── */
  --radius-sm:         0.5rem;    /* 8px */
  --radius-md:         0.75rem;   /* 12px */
  --radius-lg:         1rem;      /* 16px */
  --radius-xl:         1.5rem;    /* 24px */
  --radius-2xl:        2rem;      /* 32px */
  --radius-full:       9999px;

  /* ── Transiciones ── */
  --ease:              cubic-bezier(0.4, 0, 0.2, 1);
  --ease-spring:       cubic-bezier(0.34, 1.56, 0.64, 1);
  --duration:          300ms;
  --duration-slow:     500ms;

  /* ── Sombras ── */
  --shadow-card:       0 4px 30px rgba(0, 0, 0, 0.3);
  --shadow-gold:       0 0 30px rgba(212, 160, 23, 0.2);
  --shadow-gold-strong:0 0 50px rgba(212, 160, 23, 0.35);
  --shadow-elevated:   0 20px 60px rgba(0, 0, 0, 0.5);
}
```

---

### 7.2 Colores — Inventario Completo

| Hex | CSS Var | Uso |
|---|---|---|
| `#D4A017` | `--gold` | Color primario de marca: texto, íconos, bordes, underlines, scrollbar hover |
| `#F0C850` | `--gold-light` | Gradientes botón primario, highlight de texto |
| `#B8860B` | `--gold-dark` | Gradientes oscuros gold |
| `#2563EB` | `--accent` | Orbes decorativos del hero, elementos secundarios |
| `#3B82F6` | `--accent-light` | Estado "Hojalatería" border en dashboard |
| `#060A13` | `--bg-body` | Fondo body global |
| `#0A0E17` | `--bg-section` | Fondo de secciones, mobile drawer, modal |
| `#111827` | `--bg-card` | Cards de servicios, testimonios, features |
| `#1A2332` | `--bg-elevated` | Iconos elevados, íconos de servicios |
| `#0D1321` | `--bg-input` | Fondo de inputs del formulario CSS |
| `#F1F5F9` | `--text-white` | Texto principal headings |
| `#CBD5E1` | `--text-light` | Texto secundario |
| `#64748B` | `--text-muted` | Texto terciario, placeholders, labels |
| `#334155` | `--text-dark` | Placeholder inputs, scrollbar thumb |
| `#10B981` | `--success` | Estado "Listo", toast success, online badge |
| `#EF4444` | `--danger` | Estado "CANCELADA", hover botón close |
| `#050810` | (hardcoded) | Footer background — `index.css` línea 1695 [VERIFICADO] |
| `#020617` | (hardcoded) | Auth pages background, table header background — múltiples archivos [VERIFICADO] |
| `#0f172a` | (hardcoded) | Cards en dashboards (Auth pages, AdminDashboard, ClientDashboard) [VERIFICADO] |
| `#1e293b` | (hardcoded) | Bordes en dashboards, table separators [VERIFICADO] |
| `#334155` | (hardcoded) | Input borders en dashboards [VERIFICADO] |
| `#f59e0b` | (hardcoded) | Botón primario en dashboards (Tailwind amber-500) — `LoginPage.jsx` L234, `AdminDashboardPage.jsx` L76 [VERIFICADO] |
| `#fbbf24` | (hardcoded) | Hover de botón primario (Tailwind amber-400) [VERIFICADO] |
| `#e2e8f0` | (hardcoded) | Color texto en inputs de dashboard [VERIFICADO] |
| `#94a3b8` | (hardcoded) | Texto secundario en auth/dashboard [VERIFICADO] |
| `#a855f7` | (hardcoded) | Estado "Pintura" border — `AdminDashboardPage.jsx` L247 [VERIFICADO] |
| `#818cf8` | (hardcoded) | Contador de clientes — `AdminDashboardPage.jsx` L661 [VERIFICADO] |

> **Nota:** Los dashboards (Admin y Client) usan **colores inline hardcoded** (estilo Tailwind-compatible), NO las CSS variables del design system del sitio público.

---

### 7.3 Tipografía

#### Font Families
```css
/* Global body */
font-family: 'Inter', 'Outfit', system-ui, -apple-system, sans-serif;
/* index.css línea 80 [VERIFICADO] */

/* Títulos/headings */
font-family: 'Outfit', sans-serif;
/* Clases: .section-title, .hero-title, .navbar-logo-name, etc. — index.css múltiples líneas [VERIFICADO] */

/* Monospace (placa, PIN) */
font-family: 'Courier New', 'Fira Code', monospace;
/* ClientDashboardPage.jsx línea 162 [VERIFICADO] */
font-family: monospace;
/* AdminDashboardPage.jsx plateBadge — línea 221 [VERIFICADO] */
```

#### Importación de Fonts
```css
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=Outfit:wght@400;500;600;700;800;900&display=swap');
/* index.css línea 2 [VERIFICADO] */
```

#### Font Sizes (representativos)
| Clase/Elemento | Tamaño | Archivo + Línea |
|---|---|---|
| `.section-tag` | `0.75rem` (12px) | index.css L157 |
| `.navbar-link` | `0.875rem` (14px) | index.css L393 |
| `.navbar-logo-name` | `1.25rem` (20px) | index.css L366 |
| `.navbar-logo-sub` | `0.65rem` (10.4px) | index.css L375 |
| `.hero-title` | `clamp(2.5rem, 7vw, 5.5rem)` | index.css L670 |
| `.section-title` | `clamp(2rem, 5vw, 3.5rem)` | index.css L174 |
| `.stat-number` | `3rem` (48px) | index.css L753 |
| `.service-card-title` | `1.25rem` (20px) | index.css L875 |
| `.service-card-desc` | `0.875rem` (14px) | index.css L887 |
| `.form-label` | `0.8125rem` (13px) | index.css L1582 |
| `.form-input` | `0.9375rem` (15px) | index.css L1599 |
| `.modal-title` | `1.75rem` (28px) | index.css L1563 |
| `.search-input` | `1rem` (16px) | index.css L973 |
| `body (line-height)` | `1.6` | index.css L86 |

---

### 7.4 Border Radii

| Variable | Valor | Equivalente px |
|---|---|---|
| `--radius-sm` | `0.5rem` | 8px |
| `--radius-md` | `0.75rem` | 12px |
| `--radius-lg` | `1rem` | 16px |
| `--radius-xl` | `1.5rem` | 24px |
| `--radius-2xl` | `2rem` | 32px |
| `--radius-full` | `9999px` | Pill/círculo completo |

Archivo: `index.css` líneas 45–50 [VERIFICADO]

Valores hardcoded adicionales en dashboards:
- `0.75rem` (12px) — inputs, botones, modales de dashboard
- `1.25rem` (20px) — cards de dashboard (`vehicleCard`, `tableCard`)
- `1.5rem` (24px) — card auth (login/register)
- `1rem` (16px) — `metricCard`, `pinDigits`

---

### 7.5 Input Styles

#### Desde CSS Design System (`.form-input`)
```css
.form-input {
  width: 100%;
  padding: 0.875rem 1rem;        /* 14px 16px */
  background: var(--bg-input);  /* #0D1321 */
  border: 1px solid var(--border-light);  /* rgba(255,255,255,0.1) */
  border-radius: var(--radius-md);       /* 12px */
  color: var(--text-white);              /* #F1F5F9 */
  font-size: 0.9375rem;                  /* 15px */
  transition: all 300ms ease;
}
.form-input:focus {
  border-color: var(--gold);            /* #D4A017 */
  box-shadow: 0 0 0 3px rgba(212,160,23,0.15);
}
```
Archivo: `index.css` líneas 1590–1609 [VERIFICADO]

#### En Dashboards (inline styles)
```js
formInput: {
  backgroundColor: '#020617',
  border: '1px solid #334155',
  color: '#e2e8f0',
  borderRadius: '0.75rem',
  padding: '0.625rem 0.875rem',
  fontSize: '0.8rem',
}
```
Archivo: `AdminDashboardPage.jsx` líneas 301–312 [VERIFICADO]

#### En Auth Pages (inline styles)
```js
inputStyle: {
  backgroundColor: '#020617',
  border: '1px solid #334155',
  color: '#e2e8f0',
  borderRadius: '0.75rem',
  padding: '0.75rem 1rem',
  fontSize: '0.875rem',
}
// + onFocus → borderColor: '#f59e0b', boxShadow: '0 0 0 1px #f59e0b'
```
Archivo: `RegisterPage.jsx` líneas 56–67 [VERIFICADO]

---

### 7.6 Button Styles

#### Botón Primario — CSS Design System
```css
.btn-primary {
  display: inline-flex;
  align-items: center;
  padding: 0.875rem 2rem;        /* 14px 32px */
  border-radius: var(--radius-full);  /* pill */
  font-size: 0.875rem;
  font-weight: 700;
  background: linear-gradient(135deg, #F0C850, #D4A017);
  color: #0A0E17;
  box-shadow: 0 0 30px rgba(212,160,23,0.2);
}
/* .btn-large → padding: 1.125rem 2.5rem, font-size: 1rem */
/* .btn-small → padding: 0.625rem 1.25rem, font-size: 0.8rem */
```
Archivo: `index.css` líneas 219–230, 262–270 [VERIFICADO]

#### Botón Primario — Dashboards (inline)
```js
btnPrimary: {
  padding: '0.625rem 1.25rem',
  background: '#f59e0b',
  color: '#0f172a',
  fontWeight: 700,
  fontSize: '0.8rem',
  borderRadius: '0.75rem',
  boxShadow: '0 4px 14px rgba(245,158,11,0.25)',
}
// hover → backgroundColor: '#fbbf24'
```
Archivo: `AdminDashboardPage.jsx` líneas 71–85 [VERIFICADO]

#### Botón Secundario — CSS Design System
```css
.btn-secondary {
  background: rgba(255, 255, 255, 0.05);
  color: var(--text-white);
  border: 1px solid rgba(255,255,255,0.1);
  padding: 0.875rem 2rem;
  border-radius: var(--radius-full);
}
```
Archivo: `index.css` líneas 235–248 [VERIFICADO]

---

### 7.7 Card Styles

#### Service Card
```css
.service-card {
  background: var(--bg-card);        /* #111827 */
  border: 1px solid var(--border);   /* rgba(255,255,255,0.06) */
  border-radius: var(--radius-2xl);  /* 32px */
  padding: 2rem;
  transition: all 500ms ease;
}
/* hover → border-color: rgba(212,160,23,0.3), translateY(-6px), shadow gold */
```
Archivo: `index.css` líneas 786–793 [VERIFICADO]

#### Metric Card (Admin Dashboard)
```js
metricCard: {
  background: '#0f172a',
  border: '1px solid #1e293b',
  borderRadius: '1rem',
  padding: '1.25rem 1.5rem',
}
```
Archivo: `AdminDashboardPage.jsx` líneas 120–128 [VERIFICADO]

#### Vehicle Card (Client Dashboard)
```js
vehicleCard: {
  background: '#0f172a',
  border: '1px solid #1e293b',
  borderRadius: '1.25rem',
  padding: '1.5rem',
  boxShadow: '0 10px 25px rgba(0,0,0,0.35)',
}
/* hover → borderColor: '#fbbf24', translateY(-2px) */
```
Archivo: `ClientDashboardPage.jsx` líneas 192–202 [VERIFICADO]

---

### 7.8 Dark Theme Colors — Resumen Navy/Slate

| Color | Uso principal |
|---|---|
| `#060A13` | Body background (design system) |
| `#0A0E17` | Section backgrounds, mobile menu, modal |
| `#111827` | Tarjetas públicas |
| `#1A2332` | Elementos elevados |
| `#020617` | Auth page backgrounds, table headers, inputs en dashboard |
| `#0f172a` | Cards en dashboards, Navbar inline |
| `#1e293b` | Bordes en dashboards |
| `#050810` | Footer background |

---

## 8. Logo

### Logo Principal (navbar)
- **Archivo:** `cars-morales-front/public/carslogo.jpg`
- **Ruta relativa al workspace root:** `cars-morales-front/public/carslogo.jpg`
- **Formato:** JPEG (`.jpg`)
- **Tamaño de archivo:** 5,934 bytes (~5.8 KB)
- **Dimensiones en código:** 48×48 px (CSS `.navbar-logo-img { width: 48px; height: 48px; }`)
  - Archivo: `index.css` líneas 350–356 [VERIFICADO]
- **Referencia en JSX:** `<img src="/carslogo.jpg" alt="Cars Morales Querétaro" />`
  - Archivo: `Navbar.jsx` línea 46 [VERIFICADO]

### Favicon
- **Archivo:** `cars-morales-front/public/favicon.svg`
- **Formato:** SVG
- **Dimensiones SVG:** `width="48" height="46"` viewBox `0 0 48 46`
- **Contenido:** Ícono de rayo/lightning de Vite (ícono por defecto de Vite — NO es el logo de Cars Morales). [VERIFICADO — revisión del SVG]

### Icons SVG
- **Archivo:** `cars-morales-front/public/icons.svg`
- Presente en public/ pero no analizado. [SUPUESTO: sprite de iconos SVG]

### Config de Icon Generation
- **NO existe** archivo de icon-generation (no hay `vite-pwa`, no hay `manifest.json`, no hay `site.webmanifest`). [VERIFICADO]

---

## 9. Reuse Map — Portabilidad a React Native

### PORTABLE AS-IS
*Lógica JS pura usable sin cambios en React Native*

| Recurso | Descripción |
|---|---|
| `src/context/AuthContext.jsx` | Lógica de estado: `useState`, `useContext`. **Solo requiere reemplazar `localStorage` por `AsyncStorage`** de React Native. La interfaz del contexto (`login`, `logout`, `user`, `loading`, `isAdmin`, `isClient`) es idéntica. |
| `src/data/services.js` | Datos estáticos de servicios (17 items con tags). Sin dependencias de DOM. 100% portable. |
| `src/data/testimonials.js` | Datos estáticos de testimonios. 100% portable. |
| Lógica de Fuse.js (`ElasticSearch.jsx` líneas 46–57) | La función `createFuseForServices()` y la lógica de búsqueda son JS puro. Solo el renderizado de JSX no es portable. |
| Función `levenshtein()` (`ElasticSearch.jsx` líneas 13–26) | Algoritmo puro JS, 100% portable. |
| Función `fuzzyMatch()` (`ElasticSearch.jsx` líneas 28–44) | Puro JS, 100% portable. |
| Función `getSuggestions()` (`ElasticSearch.jsx` líneas 68–77) | Puro JS, 100% portable. |
| Lógica de validación del formulario de vehículo (`AdminDashboardPage.jsx` líneas 484–496) | Validaciones JS puras (regex, trim, duplicate check). Portable. |
| Constante `API_BASE_URL` y todas las llamadas `fetch` | La URL y la estructura de las llamadas son portables. Solo reemplazar `fetch` por `axios` o el cliente HTTP de RN. |
| Lógica de sort de appointments (líneas 449–457) | JS puro. |

---

### NEEDS ADAPTATION
*Usa APIs de DOM, CSS classes, React Router web*

| Recurso | Qué cambiar |
|---|---|
| `src/App.jsx` — Routing con `react-router-dom` v7 | Reemplazar por `@react-navigation/native` o Expo Router. `Routes`, `Route`, `Navigate`, `useLocation`, `useNavigate` no existen en RN. |
| `src/components/Navbar.jsx` | Reemplazar con un Tab Navigator o Stack Header de React Navigation. `Link`, `useLocation` → no existen en RN. |
| `src/components/Footer.jsx` | Rediseñar como componente nativo (`View`, `Text`). No tiene lógica de negocio relevante. |
| `src/components/AppointmentModal.jsx` | Reemplazar `<div>`, `<form>`, `<input>`, `<select>` con `Modal`, `TextInput`, `Picker` de RN. La lógica de `handleSubmit` y el `fetch` son portables. |
| `src/components/ElasticSearch.jsx` | El `<input>`, `<div>`, `className`, `document.addEventListener` → reemplazar con `TextInput`, `View`, `FlatList` y `useEffect` para cierre. La lógica de Fuse.js es portable. |
| `src/pages/LoginPage.jsx` | Reemplazar markup HTML con RN. La lógica `handleSubmit`, `fetch`, `useAuth().login` son portables. `useNavigate` → `useNavigation`. |
| `src/pages/RegisterPage.jsx` | Ídem Login. Reemplazar markup, `Link` → `Pressable`, modal inline → `Modal` de RN. |
| `src/pages/AdminDashboardPage.jsx` | Todo el JSX/CSS inline → componentes RN. La lógica de negocio (CRUD, Fuse.js, fetch) es portable. `window.confirm` → `Alert.alert`. |
| `src/pages/ClientDashboardPage.jsx` | Ídem. `<table>` → `FlatList`. `onMouseEnter/Leave` → `Pressable` con estados. |
| `src/components/AnimatedSection.jsx` | Usa `IntersectionObserver` (API de browser). Reemplazar con `Animated` API o `react-native-reanimated`. |
| `src/components/CounterStats.jsx` | Animaciones probablemente usan `requestAnimationFrame` o `setInterval`. Adaptar a `Animated.timing` o `reanimated`. |
| `src/components/TestimonialCarousel.jsx` | Usar `FlatList` horizontal o `react-native-snap-carousel`. |
| `src/components/ScrollToTop.jsx` | `window.scrollTo` no existe en RN. Reemplazar con `scrollRef.current.scrollTo` sobre `ScrollView`. |
| `src/index.css` | CSS no es compatible con RN. Traducir design tokens a un archivo `theme.js` con StyleSheet de RN. |

---

### NOT APPLICABLE
*Browser-only, servidor, o build-tool específico*

| Recurso | Razón |
|---|---|
| `@tailwindcss/vite` (devDependency) | Build tool de Vite. No aplica en RN / Expo. |
| `vite` / `vite.config.js` | Bundler web. RN usa Metro. |
| Tailwind CSS clases (en `AppointmentModal.jsx`) | CSS utility classes no existen en RN. |
| `BrowserRouter` (`main.jsx`) | API de browser. RN no usa el DOM router. |
| `window.scrollY`, `window.addEventListener('scroll', ...)` (`Navbar.jsx`) | APIs de browser exclusivamente. |
| `window.confirm(...)` (`AdminDashboardPage.jsx` L570) | API de browser. En RN → `Alert.alert`. |
| `document.addEventListener('mousedown', ...)` (`ElasticSearch.jsx` L105–111) | DOM API. |
| `localStorage` (`AuthContext.jsx`) | Web API. En RN → `@react-native-async-storage/async-storage`. |
| `src/firebase.js` — `initializeApp` | Se puede reutilizar parcialmente si se usa `firebase` en RN, pero la config de `authDomain` puede necesitar ajustes. |
| `IntersectionObserver` (en `AnimatedSection.jsx`) | Web API exclusivamente. |
| `src/assets/react.svg`, `src/assets/vite.svg` | Assets de demo de Vite. No relevantes. |

---

## Apéndice — Dependencias Clave (`package.json`)

| Paquete | Versión | Rol |
|---|---|---|
| `react` | `^19.2.6` | UI framework |
| `react-dom` | `^19.2.6` | Renderer web |
| `react-router-dom` | `^7.18.1` | Routing web |
| `fuse.js` | `^6.6.2` | Fuzzy search |
| `firebase` | `^12.17.1` | Firebase SDK (solo `initializeApp`, sin FCM en frontend web) |
| `lucide-react` | `^1.30.0` | Iconos SVG (LogOut, LayoutDashboard, Key, ClipboardList) |
| `tailwindcss` | `^4.3.0` | Utility CSS (devDependency) |
| `vite` | `^8.0.12` | Build tool |

Archivo: `cars-morales-front/package.json` [VERIFICADO]

---

## Apéndice — Firebase Config

```js
const firebaseConfig = {
  apiKey: "AIzaSyBMxyTiu17pf5q6rdesb9oP_K_OP8GHjuE",
  authDomain: "carsmorales-d60f3.firebaseapp.com",
  projectId: "carsmorales-d60f3",
  storageBucket: "carsmorales-d60f3.firebasestorage.app",
  messagingSenderId: "90139466429",
  appId: "1:90139466429:web:bb79df4e2f5d93553c75d4"
};
```
Archivo: `src/firebase.js` líneas 3–10 [VERIFICADO]

> **NOTA:** El frontend web solo inicializa la app Firebase. **No usa Firebase Auth, Firestore, ni FCM directamente**. El token FCM es manejado por el backend (campo `fcmToken` en la entidad Vehicle).

---

*Fin del documento. Generado por frontend-auditor swarm agent.*
