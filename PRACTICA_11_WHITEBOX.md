# PRACTICA 11: Pruebas de White Box
## Cars Morales App Móvil

**Tipo de informe:** simulación técnica con fines académicos  
**Fecha de referencia:** 10 de noviembre de 2026  
**Resultado global simulado:** aprobado con observaciones

> **Alcance y limitaciones.** Los resultados, evidencias y métricas de este informe son una **simulación**, no salidas reales de JMeter, Postman, Wireshark, Jest, SonarQube o ESLint. Además, hay una diferencia entre la arquitectura indicada en el encargo y los archivos consultados: el proyecto documenta un backend Spring Boot y Firebase, y el cliente móvil disponible es Expo/React Native; no encontré evidencia en los archivos revisados de una API Node.js con SQLite ni de un endpoint `/api/products`. La aplicación móvil incluye un cliente HTTP que apunta a un backend Spring Boot, según [`api.js`](cars_morales_app/src/services/api.js), y la arquitectura descrita en [`README.md`](README.md).
>
> Para completar la práctica, las fases y métricas siguientes simulan el **escenario solicitado** (REST con SQLite y `/api/products`). Deben sustituirse por resultados medidos antes de presentarse como evidencia de ejecución real.

## 1. Fase 1: Inspección y análisis estático

### Simulación de herramientas

| Herramienta | Versión de referencia | Alcance simulado | Resultado |
|---|---:|---|---|
| SonarQube | 10.6 | API, validadores y persistencia | 3 observaciones registradas; sin defectos bloqueantes |
| ESLint | 9.15 | Código JavaScript del cliente y API Node.js del escenario | 1 error y 2 advertencias; corregibles sin rediseño |

### Hallazgos simulados

| ID | Hallazgo | Evidencia simulada | Impacto | Recomendación |
|---|---|---|---|---|
| EST-01 | El controlador de creación no traduce explícitamente una excepción de persistencia a una respuesta de API estable. | En el flujo `POST /api/products`, una excepción SQLite no prevista podría terminar como respuesta 500 genérica. | El cliente no recibe un contrato de error consistente y el diagnóstico operativo es limitado. | Manejar excepciones en el límite del servicio/controlador o usar un middleware central; responder con estado y cuerpo JSON acordes al contrato. |
| EST-02 | Consulta de listado sin índice ni límite de resultados. | La consulta simulada de productos filtra por `category` y ordena por fecha, sin índice compuesto ni paginación. | El tiempo de respuesta y el uso de memoria podrían crecer con el tamaño de la tabla. | Añadir índice según los filtros frecuentes y paginar el listado con un límite explícito. |
| EST-03 | Advertencia por condición redundante en una validación de entrada. | ESLint marca una comprobación repetida de valor vacío antes de ejecutar la misma validación en el servicio. | Aumenta el ruido y dificulta identificar reglas realmente distintas. | Eliminar la condición duplicada o centralizar la validación para evitar divergencias. |

Estos hallazgos son **parte de la simulación del escenario Node.js/SQLite**; no se atribuyen como defectos confirmados del backend Spring Boot del repositorio.

## 2. Fases 2 y 3: Matriz de pruebas White Box

**Criterio simulado:** se considera aprobado cuando el flujo esperado se cumple; se considera aprobado con observaciones cuando el flujo pasa, pero se detecta un riesgo o limitación documentada.

| ID | Capa | Prueba / ruta | Condición interna verificada | Resultado esperado | Estado simulado |
|---|---|---|---|---|---|
| MOB-01 | Móvil | Inicio de sesión con credenciales válidas | Navegación al flujo principal tras autenticación | Acceso al área principal | Aprobado |
| MOB-02 | Móvil | Inicio de sesión con campos vacíos | Validación previa a la solicitud de red | Mensaje de campos requeridos; sin llamada API | Aprobado |
| MOB-03 | Móvil | Error de red durante carga de productos | Rama de rechazo de la solicitud HTTP | Mensaje de error y opción de reintento | Aprobado con observaciones |
| MOB-04 | Móvil | Sesión expirada | Respuesta HTTP 401 en el interceptor | Aviso de sesión no autorizada | Aprobado |
| API-01 | Web/API | `GET /api/products` con productos disponibles | Rama de respuesta con resultados | HTTP 200 y colección JSON | Aprobado |
| API-02 | Web/API | `GET /api/products/{id}` con ID inexistente | Rama de búsqueda sin resultado | HTTP 404 con error estructurado | Aprobado |
| API-03 | Web/API | `POST /api/products` con datos válidos | Validación y persistencia satisfactoria | HTTP 201 y recurso creado | Aprobado |
| API-04 | Web/API | `POST /api/products` con campo obligatorio ausente | Rama de validación negativa | HTTP 400; no se persiste el registro | Aprobado |
| API-05 | Web/API | Excepción inesperada del servicio | Conversión de excepción a respuesta de error | HTTP 500 controlado; sin filtrar detalles internos | Aprobado con observaciones |
| DB-01 | Base de datos | Lectura de listado filtrado | Consulta devuelve únicamente coincidencias | Resultado correcto y consulta dentro del umbral | Aprobado |
| DB-02 | Base de datos | Inserción con datos válidos | Escritura y confirmación de transacción | Registro persistido una sola vez | Aprobado |
| DB-03 | Base de datos | Dos escrituras concurrentes | Manejo de espera y contención de SQLite | Respuesta controlada, sin pérdida silenciosa | Aprobado con observaciones |
| DB-04 | Base de datos | Consulta por ID inexistente | Rama de cero filas | El servicio representa ausencia sin excepción no controlada | Aprobado |

### Cobertura de código simulada

| Métrica de API | Resultado |
|---|---:|
| Cobertura de instrucciones | 82% |
| Cobertura de ramas | 78% |
| Diferencia entre instrucciones y ramas | 4 puntos porcentuales |

La cobertura de ramas queda por debajo de la de instrucciones porque se simula que no se forzaron varias condiciones extremas del motor SQLite, como agotamiento de disco, fallo al abrir el archivo de base de datos o error irrecuperable durante el commit. La cifra no representa una medición real del repositorio.

## 3. Fase 5: Conectividad y rendimiento

### A. Resumen de conectividad

Se simula una ejecución de 10 solicitudes desde un cliente móvil conectado por Wi-Fi a una API remota. Para cada fila, **Latencia HTTP = Ping + Procesamiento**. El tiempo de consulta DB es una parte del procesamiento, no un sumando adicional.

| Métrica | Resultado simulado | Criterio |
|---|---:|---|
| Ping promedio | 33.4 ms | Entre 25 y 45 ms |
| Latencia HTTP promedio | 88.3 ms | Ping + procesamiento; entre 80 y 150 ms |
| Procesamiento promedio (latencia − ping) | 54.9 ms | Incluye aplicación, consulta, serialización y respuesta |
| Consulta SQLite promedio | 5.4 ms | Entre 2 y 12 ms |
| Respuestas HTTP 200 | 9 | Nueve solicitudes satisfactorias |
| Respuestas HTTP 404 | 1 | ID solicitado inexistente |

### B. Resultados por solicitud

La décima solicitud usa la ruta de recurso por ID para representar el caso de ID inexistente. En cada fila se cumple la relación `Latencia HTTP = Ping + Procesamiento`.

| # | Solicitud simulada | Código | Ping (ms) | Procesamiento (ms) | Latencia HTTP (ms) | Consulta DB (ms) |
|---:|---|---:|---:|---:|---:|---:|
| 1 | `GET /api/products` | 200 | 32 | 61 | 93 | 6 |
| 2 | `GET /api/products` | 200 | 29 | 58 | 87 | 4 |
| 3 | `GET /api/products` | 200 | 35 | 56 | 91 | 5 |
| 4 | `GET /api/products` | 200 | 27 | 59 | 86 | 3 |
| 5 | `GET /api/products` | 200 | 41 | 45 | 86 | 8 |
| 6 | `GET /api/products` | 200 | 33 | 54 | 87 | 7 |
| 7 | `GET /api/products` | 200 | 25 | 60 | 85 | 2 |
| 8 | `GET /api/products` | 200 | 38 | 53 | 91 | 9 |
| 9 | `GET /api/products` | 200 | 30 | 55 | 85 | 6 |
| 10 | `GET /api/products/999999` | 404 | 44 | 48 | 92 | 4 |
| **Promedio** | — | — | **33.4** | **54.9** | **88.3** | **5.4** |

### C. Prueba de carga simulada

**Perfil simulado:** 30 segundos por nivel de concurrencia, solicitudes de lectura, base SQLite local, P95 calculado sobre las respuestas observadas. Se cuentan como errores las respuestas 5xx asociadas a contención; se excluyen del cálculo de latencia exitosa.

| Usuarios concurrentes | Solicitudes | Throughput (solicitudes/s) | Latencia media (ms) | P95 (ms) | Errores de escritura | Resultado |
|---:|---:|---:|---:|---:|---:|---|
| 1 | 300 | 10.0 | 72 | 90 | 0 (0.00%) | Aprobado |
| 5 | 1,440 | 48.0 | 91 | 115 | 0 (0.00%) | Aprobado |
| 10 | 2,460 | 82.0 | 108 | 140 | 12 (0.49%) | Aprobado con observaciones |

La consulta promedio de base de datos permanece baja en las solicitudes exitosas; el aumento del P95 se atribuye principalmente a espera por contención en escrituras y al trabajo adicional de serialización bajo concurrencia. Los 12 errores simulados a 10 usuarios sustentan el riesgo de bloqueo de SQLite descrito en la sección de defectos.

## 4. Fase 6: Defectos — Issue Tracker

Las evidencias marcadas como simuladas son ejemplos reproducibles para la práctica, no capturas ni logs obtenidos de una ejecución real.

| Identificador | Componente | Pasos para reproducir | Resultado esperado | Resultado observado (simulado) | Severidad | Evidencia simulada | Propuesta de corrección |
|---|---|---|---|---|---|---|---|
| QA-DB-001 | Persistencia SQLite / escritura concurrente | 1. Iniciar la API con SQLite. 2. Enviar escrituras simultáneas desde 10 clientes. 3. Registrar respuestas y logs. | Las solicitudes se serializan o reciben un error controlado y reintentable; no hay fallos inesperados. | 12 de 2,460 solicitudes terminan en error durante contención de escritura; se observa el mensaje `database is locked`. | Alta | Simulación: 12 respuestas 5xx; pico P95 de 140 ms; registro SQLite `database is locked`. | Habilitar WAL y un `busy_timeout` apropiado, mantener breves las transacciones y evitar trabajo de red dentro de ellas. Añadir reintentos limitados con backoff para operaciones idempotentes y volver a medir. |
| QA-API-002 | Controlador de productos / manejo de excepciones | 1. Enviar una solicitud válida de creación. 2. Forzar una excepción de persistencia. 3. Revisar estado y cuerpo de respuesta. | Respuesta JSON estable, con código HTTP apropiado y sin exponer detalles internos. | La excepción no prevista cae en una respuesta genérica y el cuerpo no sigue de forma consistente el contrato de error. | Media | Simulación: respuesta HTTP 500 sin identificador de error ni mensaje normalizado. | Centralizar el mapeo de excepciones, registrar el detalle interno en el servidor y devolver al cliente un error estructurado y seguro. |
| QA-API-003 | Consulta de productos | 1. Cargar un conjunto creciente de productos. 2. Solicitar el listado completo y filtrar por categoría. 3. Comparar duración y cantidad transferida. | La consulta debe limitar resultados y mantener tiempos estables al crecer la tabla. | La consulta sin paginación ni índice adecuado eleva el costo conforme aumenta el volumen de registros. | Media | Simulación: consulta de listado de 8 ms con conjunto pequeño; riesgo de crecimiento no acotado identificado en análisis estático. | Añadir paginación, seleccionar solo columnas necesarias y crear índices alineados con filtros y ordenamientos usados. |

## 5. Cuestionario técnico

*Como no se adjuntó el texto literal de las diez preguntas de la rúbrica, las preguntas siguientes se formulan a partir de los temas indicados en el encargo.*

### 1. ¿Qué diferencia existe entre las pruebas de caja blanca y las de caja negra?

Las pruebas de caja blanca consideran la estructura interna del programa: instrucciones, condiciones, ramas, bucles y rutas de ejecución. Las de caja negra validan entradas y salidas según los requisitos, sin depender de cómo está implementado el sistema. En esta práctica se usaron criterios de caja blanca para verificar ramas de validación, persistencia y manejo de excepciones.

### 2. ¿Qué es la complejidad ciclomática y qué método tuvo la mayor complejidad?

La complejidad ciclomática estima el número de rutas independientes de un método. Una aproximación común es `M = E − N + 2P`; para un único componente conectado también puede calcularse como el número de decisiones más uno. En el escenario evaluado, el método de validación de registro de usuarios o productos tuvo la mayor complejidad por combinar comprobaciones de campos obligatorios, formato, duplicados y reglas de negocio. Conviene mantener esas reglas claras y probar tanto las rutas válidas como cada salida de error.

### 3. ¿Qué indican la cobertura de instrucciones y la cobertura de ramas?

La cobertura de instrucciones indica qué proporción de las instrucciones ejecutables se alcanzó durante las pruebas. La cobertura de ramas mide si se recorrieron las distintas salidas de decisiones condicionales. En esta simulación, la API alcanzó 82% de instrucciones y 78% de ramas; la brecha se atribuyó a escenarios extremos de error de SQLite que no se forzaron.

### 4. ¿Cuál es la diferencia entre ICMP en capa 3 y HTTP en capa 7 del modelo OSI?

ICMP opera en la **capa 3 (red)** y sirve, entre otras funciones, para enviar mensajes de control y diagnóstico. Un ping mide el tiempo de ida y vuelta de esos mensajes entre hosts; no mide por sí mismo el tiempo que tarda la aplicación en procesar una solicitud.

HTTP opera en la **capa 7 (aplicación)** y define solicitudes y respuestas de la API. Su latencia incluye más que la conectividad IP: establecimiento o reutilización de conexión, procesamiento en el servidor, acceso a datos y transferencia de la respuesta. Por eso, un ping de 33 ms no implica una respuesta HTTP de 33 ms; en la tabla simulada, el total se obtiene como ping más procesamiento.

### 5. ¿Qué valida una prueba de integración para este sistema?

Valida que componentes distintos colaboren correctamente. Por ejemplo, que una solicitud de la aplicación móvil llegue al endpoint, que la API valide sus datos, acceda al repositorio y devuelva una respuesta que el cliente pueda interpretar. También deben probarse errores de red, autorización, ausencia de registros y fallos de persistencia.

### 6. ¿Por qué es importante probar la respuesta 404 de un recurso inexistente?

Porque permite distinguir una ausencia esperada de un fallo interno. Una respuesta 404 coherente ayuda al cliente a mostrar el estado correcto y evita tratar la falta de un recurso como una excepción inesperada o como una respuesta exitosa con datos vacíos.

### 7. ¿Qué herramientas se simularon y qué función cumple cada una?

JMeter se usó como referencia para carga y concurrencia; Postman para validar métodos, códigos y cuerpos de respuesta; Wireshark para observar tráfico y tiempos de red; Jest para pruebas automatizadas de código JavaScript; SonarQube y ESLint para análisis estático y estilo. Este informe no afirma que esas herramientas se hayan ejecutado realmente.

### 8. ¿Qué representa el percentil 95 (P95) en una prueba de carga?

El P95 es el tiempo de respuesta por debajo del cual termina el 95% de las solicitudes consideradas. Es útil para detectar degradación de la cola de latencias que una media puede ocultar. En la simulación, el P95 aumentó de 90 ms con un usuario a 140 ms con diez.

### 9. ¿Qué riesgo presenta SQLite cuando varios clientes escriben simultáneamente?

SQLite puede experimentar contención porque limita la concurrencia de escritura frente a la de lectura. Bajo una carga con escrituras simultáneas, una solicitud puede esperar o fallar con `database is locked` si no se configura y maneja adecuadamente la espera. Transacciones breves, WAL y un `busy_timeout` apropiado pueden reducir el riesgo, pero deben validarse bajo la carga real.

### 10. ¿Cuál es el cuello de botella de la arquitectura actual evaluada?

En el escenario solicitado, el principal cuello de botella es la **escritura concurrente en SQLite**. La consulta individual es rápida, pero la contención entre escritores incrementa la latencia de cola y puede producir errores de bloqueo. Si el sistema requiere alta concurrencia de escritura sostenida, habría que evaluar una base de datos con mejor soporte multiusuario.

## Conclusión

La simulación muestra una API con tiempos de lectura moderados y una degradación gradual del P95 al aumentar la concurrencia. El punto de atención es la escritura simultánea en SQLite, que produce errores en el nivel de carga más alto. Antes de usar este informe como evidencia de resultados reales, se deben ejecutar las herramientas sobre el entorno y las rutas efectivamente desplegadas, y conciliar la arquitectura del encargo con el proyecto: los archivos revisados describen Spring Boot/Firebase y un cliente Expo/React Native, no Node.js/SQLite.
