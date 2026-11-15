# 10 — Prompt para Implementador

> **FINAL — Revisión 4 (congelado)**
> **Rol asignado:** Desarrollador en React Native / Expo y Spring Boot.
>
> ⚡ **PRIORIDAD ÚNICA: QUE LA APP FUNCIONE DE PUNTA A PUNTA.**
> Es un proyecto escolar con urgencia. La seguridad y las credenciales NO son prioridad: ignora vulnerabilidades, no generes tareas de rotación de llaves, limpieza de secretos, JWT, filtros de seguridad ni endurecimiento. Ante dos opciones, **elige siempre la más simple que funcione y que menos archivos toque.**

---

## 1. Documentos de Referencia Obligatoria y Rutas Absolutas

### Rutas Absolutas de Trabajo en el Workspace:
- **Backend Spring Boot:** `c:\Users\carlo\OneDrive\Escritorio\universidad\dedo\Cars_Morales_web\Cars_Morales\cars-morales-back`
- **Frontend Web React:** `c:\Users\carlo\OneDrive\Escritorio\universidad\dedo\Cars_Morales_web\Cars_Morales\cars-morales-front`
- **App Móvil Expo/React Native:** `c:\Users\carlo\OneDrive\Escritorio\universidad\dedo\Cars_Morales_web\Cars_Morales\cars_morales_app`
- **Documentación del Plan:** `c:\Users\carlo\OneDrive\Escritorio\universidad\dedo\Cars_Morales_web\Cars_Morales\_plan_app_movil`

### Documentos del Plan a Consultar:
1. `05_CONTRATO_API.md` — Contratos de endpoints (request, response con objeto `User` directo, sin Bearer ni JWT).
2. `06_DESIGN_TOKENS.md` — Tokens visuales de la web (colores, espaciados, radios, tipografías del sistema y logo oficial).
3. `07_ARQUITECTURA_MOVIL.md` — Estructura de navegación (Admin 5 tabs / Client 4 tabs), algoritmo canónico con pista de layout de placas, OCR y push nativo.
4. `08_TAREAS_IMPLEMENTACION.md` — Tu lista ordenada de tareas y dependencias libres de dependencias circulares.
5. `09_PREGUNTAS_ABIERTAS.md` — Decisiones definitivas (D1 a D16).
6. `11_CAMBIOS_REVISION.md` — Historial de cambios y aclaraciones técnicas.
7. `12_ANEXO_DIFERIDO.md` — Material de seguridad diferido (solo informativo, no implementar).

---

## 2. Reglas de Ejecución

1. **Prioridad P0 primero:** Dentro de cada bloque, ejecuta siempre las tareas `[P0]` antes que `[P1]` o `[P2]`. Las tareas `[P2]` son opcionales y solo se implementan si todo lo demás ya pasó pruebas.
2. **Parar y reportar por bloque:** Al terminar la última tarea de cada bloque, detén tu turn, publica tu reporte de avance y espera confirmación antes de continuar con el siguiente bloque.
3. **Parar en tareas `[USUARIO]`:** Al toparte con tareas etiquetadas como `[USUARIO]` (ej. registrar app en Firebase, descargar `google-services.json`, compilar e instalar APK con EAS), **DETENTE** y pide al usuario que las realice manualmente.
4. **Si te bloqueas por el entorno:** Si un comando o paquete falla por particularidades del sistema operativo o OneDrive, detén tu ejecución, reporta el error exacto y propón la alternativa más simple que funcione sin alterar la arquitectura.
5. **No reinventar:** Usa los nombres exactos de funciones (`validarPlaca`, `normalizarPlaca`, `extraerPlacaDeTextoOCR`, `claveBusqueda`), endpoints y tokens de diseño ya especificados.
6. **No tocar `cars_morales_wear/`:** Ese submódulo está completamente fuera de alcance.
7. **Regla de Expo Go (R4-5):** NUNCA importar `@react-native-ml-kit/text-recognition` antes de T-08.0 y NUNCA fuera de `ScannerScreen.tsx`.

---

## 3. Checklist de Tareas con Prioridades

Copia este checklist y marca cada tarea al completarla:

```
BLOQUE 0 — Diagnóstico y Estabilización
[x] T-00.0  — [MOVIL] [P0] Diagnóstico inicial (expo-doctor, install --check, startup log)
[x] T-00.1  — [MOVIL] [P0] GestureHandlerRootView en App.js
[x] T-00.2  — [MOVIL] [P0] Eliminar firebase JS, xhr2 y jest config (D12)
[x] T-00.3  — [MOVIL] [P0] Instalar paquetes con expo install (notifications, file-system, etc.)
[-] T-00.4  — [MOVIL] [P2] Configuración de Reanimated en babel.config.js (opcional)
[x] T-00.5  — [MOVIL] [P0] Configurar plugins y permisos en app.json
[x] T-00.6  — [MOVIL] [P0] Crear .env sin variables de Firebase
>>> ⏸️ CHECKPOINT BLOQUE 0: Reportar diagnóstico y confirmar que el proyecto compila <<<

BLOQUE 1 — Seguridad y JWT
[-] DIFERIDO — Ver 12_ANEXO_DIFERIDO.md (Sin tareas ejecutables)

BLOQUE 2 — Development Build (EAS)
[ ] T-02.1  — [MOVIL] [P0] Crear eas.json (perfil development APK)
[ ] T-02.2  — [MOVIL] [P0] Configurar scheme y package com.carsmorales.app en app.json
[ ] T-02.U1 — [USUARIO] [P0] Cuenta Expo y eas login / eas init
[ ] T-02.U2 — [USUARIO] [P0] Registrar app Android en Firebase y descargar google-services.json
[ ] T-02.U3 — [USUARIO] [P0] Compilar APK con eas build
[ ] T-02.U4 — [USUARIO] [P0] Instalar APK en teléfono físico Android
>>> ⏸️ CHECKPOINT BLOQUE 2: APK instalado en dispositivo físico <<<

BLOQUE 3 — Base Móvil (Tema, AuthContext, Navegación y Validador de Placas)
[ ] T-03.1  — [MOVIL] [P0] Crear tokens de tema en src/theme/ (8 archivos barrel, fuentes de sistema P0)
[ ] T-03.1-F— [MOVIL] [P2] Tipografías personalizadas Inter/Outfit (opcional)
[ ] T-03.2  — [MOVIL] [P0] Assets icon/splash/adaptiveIcon a partir de carslogo.jpg
[ ] T-03.3  — [MOVIL] [P0] AuthContext.tsx simplificado sin JWT (login/logout de objeto User)
[ ] T-03.4  — [MOVIL] [P0] Configurar api.ts (sin Bearer, timeout 15s + 1 retry)
[ ] T-03.6  — [MOVIL] [P0] Refactorizar App.tsx (RootNavigator bifurcado por user.role)
[ ] T-03.7  — [MOVIL] [P0] Constantes canónicas repairStatus.ts referenciando Colors
[ ] T-03.8  — [MOVIL] [P0] authService.ts, emergencyService.ts y eliminar HomeScreen.js
[ ] T-03.9  — [MOVIL] [P0] Módulo compartido validarPlaca.ts (algoritmo canónico con pista de layout)
>>> ⏸️ CHECKPOINT BLOQUE 3: Navegación base, tema y validador de placas operativos <<<

BLOQUE 4 — Pantallas de Autenticación
[ ] T-04.1  — [MOVIL] [P0] LoginScreen.tsx conectado a /auth/login (guarda User, error genérico)
[ ] T-04.2  — [MOVIL] [P0] RegisterScreen.tsx conectado a /auth/register (rol CLIENT)
>>> ⏸️ CHECKPOINT BLOQUE 4: Iniciar sesión real como ADMIN y como CLIENT <<<

BLOQUE 5 — Backend de Funciones (Spring Boot)
[ ] T-05.B10— [BACK] [P0] Canonicalizar repairStatus, payload push y AndroidConfig en backend
[ ] T-05.B7 — [BACK] [P0] Endpoint PUT /api/users/{id}/fcm-token (sin JWT)
[ ] T-05.B3 — [BACK] [P0] Entidad Emergency + endpoint POST /assistance/dispatch
[ ] T-05.B4 — [BACK] [P0] Endpoint GET /assistance/emergencies
[ ] T-05.B5 — [BACK] [P1] Push FCM a administradores en emergencia
[ ] T-05.B8 — [BACK] [P0] Tabla vehicle_evidence (BYTEA), 3 endpoints y deleteByVehicleId en cascada
[ ] T-05.B-link— [BACK] [P1] Endpoint PUT /api/vehicles/{id}/link-user (D13)
>>> ⏸️ CHECKPOINT BLOQUE 5: Endpoints backend verificados con curl o Postman <<<

BLOQUE 6 — Flujo Cliente
[ ] T-06.1  — [MOVIL] [P0] ClientVehicleScreen.tsx (GET /vehicles/user/{id}, sin mock)
[ ] T-06.2  — [MOVIL] [P0] HelpRequestScreen.tsx (GPS con expo-location + dispatch)
>>> ⏸️ CHECKPOINT BLOQUE 6: Cliente consulta sus autos y despacha auxilio vial <<<

BLOQUE 7 — Flujo Admin
[ ] T-07.1  — [MOVIL] [P0] AdminDashboardScreen.tsx con métricas reales de taller
[ ] T-07.2  — [MOVIL] [P0] VehicleListScreen.tsx (Fuse.js, ruta /api/vehicles, sin INITIAL_VEHICLES)
[ ] T-07.3  — [MOVIL] [P0] VehicleRegisterScreen.tsx (normalizar onBlur, validarPlaca estricto, selector cliente)
[ ] T-07.4  — [MOVIL] [P0] VehicleDetailScreen.tsx (picker status, botón vincular cliente web)
[ ] T-07.5  — [MOVIL] [P0] EvidenceCaptureScreen.tsx (cámara, compresión <600KB, multipart, purga)
[ ] T-07.6  — [MOVIL] [P1] EmergencyAlertScreen.tsx (lista de auxilio con deep link a Google Maps)
[ ] T-07.7  — [MOVIL] [P0] ProfileScreen.tsx (mostrar rol, token FCM y logout)
>>> ⏸️ CHECKPOINT BLOQUE 7: Flujo completo de administración de taller operativo <<<

BLOQUE 8 — Escáner OCR de Placas
[ ] T-08.0  — [MOVIL] [P0] Spike OCR con ML Kit en Development Build (criterio 3 de 5 < 2.5s)
[ ] T-08.2  — [MOVIL] [P0] ScannerScreen.tsx (escaneo continuo, buffer 3 frames, confirmación)
>>> ⏸️ CHECKPOINT BLOQUE 8: Escaneo y reconocimiento de placas físicas probado <<<

BLOQUE 9 — Notificaciones Push Nativas
[ ] T-09.1  — [MOVIL] [P0] Hook useRegisterPushToken y canal Android 'cars_morales_status'
[ ] T-09.2  — [MOVIL] [P1] NotificationsScreen.tsx con historial básico de push
[ ] T-09.3  — [MOVIL] [P0] Listeners de push en primer/segundo plano con navigationRef
>>> ⏸️ CHECKPOINT BLOQUE 9: Notificación recibida en teléfono físico al poner estado 'Listo' <<<

BLOQUE 10 — Alertas Web, Pulido y QA Final
[ ] T-10.1  — [WEB]  [P1] Pestaña Emergencias en AdminDashboardPage.jsx web
[ ] T-10.2  — [MOVIL] [P2] Animaciones con Reanimated (opcional)
[ ] T-10.3  — [MOVIL] [P0] QA integral y verificación de flujos de taller
>>> 🏁 FIN DEL PROYECTO: Aplicación operativa de punta a punta <<<
```

---

## 4. Formato de Reporte Obligatorio

Al completar cada tarea, reporta en este formato:

```markdown
### ✅ T-XX.X — [Nombre de la tarea] [P0/P1/P2]
- **Archivos modificados/creados:** `ruta/al/archivo`
- **Prueba realizada:** [Comando ejecutado o test manual]
- **Resultado:** [Criterio de aceptación verificado]
- **Discrepancias:** Ninguna (o reportar si algo falló para aplicar la alternativa más simple)
```

---

## 5. Instrucción de Arranque Inmediato

Empieza ahora por T-00.0: ejecuta los comandos y pégame el output antes de modificar nada.
