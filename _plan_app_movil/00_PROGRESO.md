# 00 — Progreso de la Auditoría y Especificación · Cars Morales App Móvil

> **Última actualización:** 2026-11-14 (Cierre de Revisión 4)
> **Estado global:** ✅ REVISIÓN 4 (FINAL Y CONGELADO) COMPLETADA Y AUDITADA
> **Prioridad única:** Proyecto escolar con urgencia. La aplicación debe FUNCIONAR de punta a punta. Se elimina JWT y endurecimiento de seguridad (D9). Material diferido en `12_ANEXO_DIFERIDO.md`.

---

## 1. Historial de Fases Previas

- [x] **Fase 1** — `01_AUDITORIA_BACKEND.md` — ✅ COMPLETADO (con nota de vigencia R4)
- [x] **Fase 2** — `02_AUDITORIA_FRONTEND_Y_ESTILOS.md` — ✅ COMPLETADO (con nota de vigencia R4)
- [x] **Fase 3** — `03_AUDITORIA_APP_MOVIL.md` — ✅ REVISADO (con nota de vigencia R4)
- [x] **Fase 4** — `04_GAP_ANALYSIS.md` — ✅ FINAL — Revisión 4 (congelado)
- [x] **Fase 5a** — `05_CONTRATO_API.md` — ✅ FINAL — Revisión 4 (congelado; cascada en servicio R4-4)
- [x] **Fase 5b** — `06_DESIGN_TOKENS.md` — ✅ FINAL — Revisión 4 (congelado; statusPaint, tipografía nativa P0, barrel)
- [x] **Fase 5c** — `07_ARQUITECTURA_MOVIL.md` — ✅ FINAL — Revisión 4 (congelado; validador con pista de layout, OCR multi-token, push FCM nativo)
- [x] **Fase 6** — `08_TAREAS_IMPLEMENTACION.md` — ✅ FINAL — Revisión 4 (congelado; T-03.9 en Bloque 3, sin T-08.1, DAG libre de ciclos)
- [x] **Fase 7** — `10_PROMPT_PARA_IMPLEMENTADOR.md` — ✅ FINAL — Revisión 4 (congelado; rutas absolutas, checklist sincronizado)
- [x] **Anexo** — `12_ANEXO_DIFERIDO.md` — ✅ CONGELADO (material de seguridad diferido per D9)
- [x] **Changelog** — `11_CAMBIOS_REVISION.md` — ✅ ACTUALIZADO (sección Revisión 4 agregada)

---

## 2. Resumen de Decisiones del Dueño (D1 a D16)

- [x] **D1** — Identidad visual y logo: paleta web gold/dark de `index.css`, logo oficial `carslogo.jpg` (225×225 px).
- [x] **D2** — Validación estricta solo en app móvil (web intacta).
- [x] **D3** — Roles del sistema: únicamente `ADMIN` y `CLIENT`.
- [x] **D4** — Backend en Render (`/api`) y Wear OS fuera de alcance.
- [x] **D5 / D11** — Evidencia fotográfica persistente en base de datos PostgreSQL (`image_data BYTEA` en tabla `vehicle_evidence`, sin `@Lob`, sin Supabase Storage). Purga temporal inmediata en el teléfono.
- [x] **D6** — Escáner OCR obligatorio con `@react-native-ml-kit/text-recognition`.
- [x] **D7** — Valores canónicos de `repairStatus`: `"En diagnóstico"`, `"Hojalatería"`, `"Pintura"`, `"Listo"`.
- [x] **D8** — Target de compilación: Development Build (EAS) con APK Android.
- [x] **D9** — Seguridad fuera de alcance: eliminación de JWT, backend en `permitAll()`, sin Bearer, aislamiento en app llamando `GET /vehicles/user/{id}`.
- [x] **D10** — Destino push FCM: `vehicle.user.fcmToken`; fallback a `vehicle.fcmToken`; sin push si `vehicle.user == null`.
- [x] **D12** — Eliminación de Firebase JS SDK y registro de package Android `com.carsmorales.app` en Firebase Console.
- [x] **D13** — Vinculación posterior: endpoint `PUT /vehicles/{id}/link-user`.
- [x] **D14** — Validación estricta de placas: únicamente Formato A y B, sin patrones permisivos.
- [x] **D15** — Priorización estricta P0, P1, P2 en las 48 tareas.
- [x] **D16** — Refinamientos operativos de Revisión 4: algoritmo con pista de layout `[\s-]+`, reubicación a `T-03.9`, borrado en cascada en `VehicleService.deleteVehicle`, hook `useRegisterPushToken` (T-09.1), tipografía nativa robusta P0 y congelamiento.

---

## 3. Revisión 4 — Checklist de Correcciones Obligatorias (R4-1 a R4-7)

- [x] **R4-1 — Validador de Placas Canónico y T-03.9:**
  - Resuelta la pérdida de pista de layout: split previo por `[\s-]+` ([3,3,1] → "A", [2,4,1] → "B", otro → sin pista). Si hay pista, se evalúa exclusivamente ese formato sin fallback.
  - Búsqueda OCR multi-token con buffer de separación de máx. 3 caracteres.
  - Tarea movida a **`T-03.9`** en Bloque 3. Eliminadas todas las referencias a `T-08.1`.
- [x] **R4-2 — Temas y Tipografía Robusta:**
  - 8 archivos barrel documentados en `T-03.1`.
  - `typography.ts` [P0] utiliza fuentes del sistema vía `Platform.select({ android: 'sans-serif', ios: 'System' })`, evitando crashes. `@expo-google-fonts` queda opcional [P2] en `T-03.1-F`.
  - Token `Colors.statusPaint: '#A855F7'` incorporado; cero colores hexadecimales en pantallas.
- [x] **R4-3 — Push Notifications Completas:**
  - En `FirebaseService.java` (T-05.B10): eliminados `FLUTTER_NOTIFICATION_CLICK` y `READY`. Configurado `AndroidConfig` de alta prioridad con canal `cars_morales_status` y payload `data` estructurado `{type, status, vehicleId}`.
  - Hook centralizado `useRegisterPushToken` (T-09.1) reactivo a cambios en `AuthContext`.
  - Manejo foreground con `setNotificationHandler` y navegación con `navigationRef` en T-09.3.
- [x] **R4-4 — Evidencias y Borrado en Cascada:**
  - `VehicleService.deleteVehicle` (T-05.B8) inyecta `VehicleEvidenceRepository` y llama a `deleteByVehicleId(id)` antes de `deleteById(id)` bajo `@Transactional`.
  - Eliminado `ON DELETE CASCADE` de la tabla SQL en `05_CONTRATO_API.md`, documentando la cascada en servicio.
  - Método de `expo-file-system` especificado en T-07.5.
- [x] **R4-5 — Escáner y Expo Go:**
  - Regla estricta de importación: NUNCA importar `@react-native-ml-kit/text-recognition` antes de T-08.0 ni fuera de `ScannerScreen.tsx`.
  - `claveBusqueda` evalúa tanto la clave corregida como la cruda. Plan C como fallback de cámara solo si fallan A y B.
- [x] **R4-6 — Registro de Vehículos (T-07.3):**
  - Normalización en `onBlur` con `normalizarPlaca` y validación estricta con `validarPlaca`. Bloqueo de envío ante formatos inválidos.
- [x] **R4-7 — Congelamiento y Prompt Autosuficiente:**
  - Encabezado `> **FINAL — Revisión 4 (congelado)**` en documentos 04, 05, 06, 07, 08, 09 y 10.
  - Decisión D16 en 09. Rutas absolutas a los 3 proyectos y al plan en 10. Checklist sincronizado 1:1 con 08 (48 tareas). Instrucción de arranque inmediato: "Empieza ahora por T-00.0".

---

## 4. Matriz de Verificación Real (Comprobada con Test Suite `verify_rev4.py`)

| Criterio de Verificación | Estado Real | Evidencia Comprobada en Terminal |
|---|---|---|
| **a) Grafo de dependencias acíclico y sin forward deps** | ✅ PASÓ (48/48) | Test A: `Total tasks in table: 48`. `Missing deps: 0`. `Forward deps: 0`. Grafo completamente DAG y ordenado topológicamente. |
| **b) Correspondencia 1:1 de tareas (10 vs 08)** | ✅ PASÓ (48/48) | Test B: 48 tareas en checklist de `10_PROMPT_PARA_IMPLEMENTADOR.md`, 48 tareas en tabla de `08_TAREAS_IMPLEMENTACION.md`. Diferencia de conjuntos: `set()`. |
| **c) Cero referencias a T-08.1 en documentación activa** | ✅ PASÓ (0) | Test C: `References to T-08.1 outside changelog: []`. Eliminado por completo de 03, 04, 05, 06, 07, 08, 09 y 10. |
| **d) Cero colores hexadecimales hardcodeados en pantallas** | ✅ PASÓ (0) | Test D: `Hex colors found in screen blocks (6, 7, 8, 9): []`. Todas las pantallas usan constantes `Colors.*` (`Colors.statusPaint`, `Colors.gold`, etc.). |
| **e) Cero fugas de JWT, Bearer o 🔒 en contratos activos** | ✅ PASÓ (0) | Test E: `JWT / Bearer leaks in active docs: []`. Ninguna cabecera Bearer ni candado 🔒 en 04, 05, 06, 07, 08 o 10. Todo el material diferido reside en 12. |
| **f) Mapeo total de 17 endpoints** | ✅ PASÓ (17/17) | Todos los endpoints mapeados a tareas: 9 existentes en backend auditado y 8 creados por tareas explícitas `[BACK]` (T-05.B10, B7, B3, B4, B5, B8 x3, B-link). |
| **g) Validación algorítmica de placas** | ✅ PASÓ (15/15) | Test G: 15 casos de prueba ejecutados y validados idénticos a §8.6, incluyendo `"QR0-123-A"` → `"QRO-123-A"` (pista A), `"QR0123A"` → `"QR-0123-A"` (sin pista, exact match B) y `"UMX-2918"` → `"UMX-291-B"` (caso ambiguo). |
