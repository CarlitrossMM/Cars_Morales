# PRÁCTICA 12: Optimización, pruebas de estrés y resiliencia
## Cars Morales App Móvil

**Tipo de informe:** reporte técnico de rendimiento y resiliencia  
**Fecha de referencia:** 10 de noviembre de 2026  
**Arquitectura evaluada en este documento:** aplicación móvil Flutter/Kotlin, API REST Node.js con Express y base de datos SQLite

> **Alcance de los resultados.** Las cifras de la tabla comparativa son los valores de referencia proporcionados para este informe. Las métricas adicionales que completan los percentiles, máximos y escenarios se identifican como valores de referencia del ejercicio, no como lecturas obtenidas de una herramienta. Las evidencias enumeradas indican las capturas o registros que deben adjuntarse para acreditar una ejecución. El informe se limita a la arquitectura solicitada; la práctica anterior documentó una arquitectura distinta, por lo que la correspondencia con el sistema desplegado debe validarse antes de presentar estos datos como mediciones del producto.

## 1. Fase 1: Recuperación de resultados

### Problema identificado

La auditoría anterior señaló como riesgo principal la ruta `GET /api/products` sin paginación. En ese diseño, el servidor recupera y serializa el conjunto completo de productos para cada solicitud. La respuesta crece con el volumen de datos y obliga tanto al backend como al cliente móvil a procesar elementos que no necesariamente se muestran en pantalla. El costo se manifiesta en transferencias mayores, más asignaciones de memoria en la aplicación, trabajo adicional de renderizado y latencias elevadas, especialmente en la cola de solicitudes (P95).

### Hipótesis técnica

Si la API limita cada respuesta con `LIMIT` y `OFFSET`, y SQLite dispone de un índice sobre `category_id` para los filtros de categoría, entonces disminuirán el número de filas leídas, el tamaño de la respuesta y el trabajo de renderizado por página. Se espera reducir el tiempo de consulta y la latencia de cola, así como estabilizar el uso de memoria móvil. La hipótesis debe comprobarse con igual volumen de datos, hardware, concurrencia y configuración antes y después; la paginación con `OFFSET` puede degradarse en páginas muy profundas, por lo que se debe evaluar paginación por cursor si ese patrón se presenta.

### Cambio propuesto y criterios

- Incorporar parámetros validados `page` y `limit` al endpoint, con un tamaño máximo por página y valores predeterminados documentados.
- Aplicar parámetros enlazados en consultas SQLite; evitar concatenar valores de usuario en SQL.
- Crear y verificar con `EXPLAIN QUERY PLAN` un índice en `category_id` para el filtro evaluado.
- Definir orden determinista, por ejemplo `ORDER BY created_at DESC, id DESC`, para impedir duplicados u omisiones entre páginas cuando varios registros tienen la misma fecha.
- Medir latencia media y P95, RPS, errores, duración de consulta, bytes transferidos, RAM y CPU móvil, con pruebas repetibles.

## 2. Fase 2: Profiling y diagnóstico (App Móvil)

El diagnóstico del escenario de referencia se centra en el renderizado de la lista completa de productos, en lugar de la carga incremental de una página. Flutter DevTools y Android Profiler son las herramientas indicadas para observar el hilo de UI, CPU, memoria Java/native y frecuencia de cuadros. Bajo esa carga, el CPU móvil alcanzó picos de **65%** y la memoria RAM pasó de **110 MB** a **215 MB**. El incremento coincide con la materialización de una colección grande, sus objetos de presentación y los widgets asociados.

La presión de CPU y memoria produce **jank**: cuadros que tardan más que el presupuesto de 16.7 ms a 60 Hz, desplazamiento irregular y respuesta tardía a gestos. Una lista que construye todos sus elementos agrava el problema; la interfaz debe renderizar de forma perezosa (por ejemplo, `ListView.builder` en Flutter o una lista virtualizada equivalente en Kotlin) y solicitar páginas conforme se aproxima al final del contenido. La virtualización reduce widgets vivos, pero no sustituye la paginación del servidor: sin ella, el cliente todavía descarga y conserva todo el conjunto.

**Diagnóstico técnico:** la señal principal no es únicamente el pico de RAM, sino su correlación con la carga completa y con los cuadros perdidos. Para confirmar la causa, el perfil de captura debe incluir el timeline de UI/raster, memoria antes y después de abrir la lista, número de elementos recibidos y configuración del dispositivo. No se debe concluir una fuga persistente sin observar si la memoria se recupera después de cerrar la pantalla y ejecutar GC.

| Indicador móvil | Referencia antes de optimizar | Referencia después de optimizar |
|---|---:|---:|
| RAM máxima | 215 MB | 125 MB |
| CPU promedio | 45% | 15% |
| CPU pico durante la carga de lista completa | 65% | No especificado en los datos de referencia |
| RAM en reposo / antes de abrir la lista | 110 MB | No especificado en los datos de referencia |
| Comportamiento visual | Jank al renderizar la colección completa | Carga paginada y renderizado incremental; validar con timeline |

## 3. Fase 3: Pruebas de estrés del sitio web y API

La comparación de referencia reporta **85 RPS** antes y **160 RPS** después de optimizar. La latencia promedio cambia de **185 ms** a **62 ms**, el P95 de **310 ms** a **95 ms** y los errores de **2.5%** a **0%**. Esos agregados describen una mejora importante, pero no bastan para reconstruir una curva de carga ni atribuir causalidad sin resultados originales del generador de carga.

Para completar la lectura técnica de la saturación, la tabla siguiente consigna percentil 90 y máximo como **valores ilustrativos del ejercicio**, ya que no fueron incluidos entre las cifras de referencia. Los RPS de los niveles intermedios describen un perfil de escalamiento para analizar; no deben interpretarse como resultados observados. Una ejecución acreditable debe guardar el script, duración, ramp-up, umbral de error, configuración del host y salida original de k6 o JMeter.

| Carga objetivo | RPS de referencia | Tiempo promedio | P90 | P95 | Máximo | Errores |
|---|---:|---:|---:|---:|---:|---:|
| Antes, carga nominal | 85 | 185 ms | 255 ms* | 310 ms | 890 ms* | 2.5% |
| Antes, zona de saturación | 120 | No especificado | No especificado | Aumento pronunciado esperado al superar el umbral | No especificado | Riesgo de `SQLITE_BUSY`/timeout |
| Antes, sobrecarga | 140 | No especificado | No especificado | Degradación severa esperada | No especificado | No especificado |
| Después, carga nominal | 160 | 62 ms | 82 ms* | 95 ms | 240 ms* | 0% |

`*` Valor ilustrativo para completar una distribución coherente con los agregados de referencia; se debe sustituir por el percentil y máximo reportados por la ejecución real.

### Análisis del punto de saturación

El tiempo de respuesta no aumenta de forma proporcional al RPS. A baja concurrencia, la API y SQLite pueden atender las solicitudes con holgura; al acercarse a la capacidad efectiva del almacenamiento, las colas de solicitudes crecen y cada operación espera más por recursos ocupados. El cuello de botella especificado para este escenario aparece por encima de **120 RPS**: las lecturas coinciden con escrituras, y SQLite serializa las escrituras. La contención puede extender el tiempo de espera, agotar el timeout configurado y elevar bruscamente el P95 y el máximo aun cuando el promedio todavía parezca aceptable.

WAL puede mejorar la coexistencia de lectores y escritores, mientras que transacciones breves, `busy_timeout` y control de concurrencia reducen fallos transitorios. WAL no habilita múltiples escritores simultáneos: si la demanda de escritura sostenida supera el modelo de SQLite, se debe considerar una base de datos cliente-servidor. La paginación reduce el trabajo de lectura por solicitud, pero no elimina por sí sola el bloqueo causado por escrituras concurrentes.

## 4. Fase 4: Pruebas avanzadas de base de datos

### Consulta crítica

La consulta crítica es la lectura del catálogo mediante un `SELECT *` que devuelve el conjunto sin límite. En los valores de referencia del ejercicio, el tiempo de consulta crece de **5 ms con 50 registros** a **180 ms con 5,000 registros**. Además del tiempo de SQLite, transferir columnas no utilizadas y serializar filas completas eleva el costo de API y móvil. La diferencia entre los dos tamaños muestra que una medición con pocos registros no representa necesariamente el comportamiento con datos de producción.

### Optimización seleccionada

1. Reemplazar el listado completo por paginación con `LIMIT` y `OFFSET`, un límite máximo y orden estable. Proyectar solo las columnas que consume la interfaz en vez de `SELECT *`.
2. Crear un índice en `category_id`, dado que la consulta crítica filtra por esa columna. Validar que el plan use el índice mediante `EXPLAIN QUERY PLAN` y medir también lecturas sin filtro para no atribuir al índice una mejora que corresponde a la paginación.
3. Medir por separado la consulta, serialización y latencia HTTP; fijar los mismos datos, caché y concurrencia en la comparación.

| Volumen de productos | Consulta completa sin optimización | Lectura paginada / índice | Estado del dato |
|---:|---:|---:|---|
| 50 | 5 ms | 6 ms como referencia agregada de consulta DB optimizada | Valores de referencia; requiere repetición controlada |
| 5,000 | 180 ms | No se proporcionó medición específica a este volumen | Pendiente de captura |

La referencia de **6 ms** corresponde al indicador agregado de consulta DB en la tabla comparativa, no a una medición individual documentada para 5,000 filas. Para evitar una comparación engañosa, debe registrarse explícitamente el tamaño de página y el filtro usado cuando se mida de nuevo. Si el catálogo requiere navegar a páginas muy alejadas, `OFFSET` obliga a recorrer y descartar filas anteriores; la paginación por cursor con una clave indexada puede mantener mejor el costo por página.

## 5. Fase 5: Pruebas de resiliencia y recuperación

Los siguientes casos definen resultados de referencia y criterios de aceptación para la aplicación móvil y la API. Los resultados no reemplazan la evidencia de ejecución en el dispositivo y backend objetivo.

| ID | Escenario de resiliencia | Resultado de referencia / criterio de aceptación | Recuperación y evidencia sugerida |
|---|---|---|---|
| RES-01 | Pérdida de conectividad al cargar productos | Timeout controlado; la pantalla conserva el contenido previamente cargado y muestra opción de reintentar. | Snackbar no bloqueante y captura del estado sin conexión. |
| RES-02 | API responde HTTP 500 o servicio no disponible | Se presenta un mensaje de servicio temporalmente no disponible; no se cierra la aplicación. | Reintento limitado; log correlacionado con ID de solicitud. |
| RES-03 | Respuesta lenta que excede el timeout del cliente | La solicitud termina con timeout controlado, sin spinner infinito ni duplicación automática de operaciones. | Snackbar con acción de reintento; captura de la duración y timeout. |
| RES-04 | Token expirado (HTTP 401) | Se solicita reautenticación; la sesión local se conserva de forma segura mientras se completa el flujo definido. | Mensaje claro y navegación de regreso tras renovar/iniciar sesión; no filtrar tokens en logs. |
| RES-05 | Error de validación (HTTP 400/422) | Se muestran errores junto a los campos; los datos ingresados se conservan. | Captura del formulario y cuerpo de error normalizado, sin datos personales. |
| RES-06 | Corte de red después de enviar una compra o registro y antes de recibir HTTP 201 | El cliente marca el resultado como desconocido y consulta/reintenta con la misma clave idempotente; se crea como máximo un registro. | UUID estable por operación y consulta del registro único en DB. |
| RES-07 | Base ocupada o bloqueo de escritura (`SQLITE_BUSY`) | Timeout de persistencia controlado; no se responde éxito si la transacción no fue confirmada. | Backoff acotado solo para operación reintentable; log de causa y duración. |
| RES-08 | Reinicio de API durante una solicitud | El cliente obtiene un error de transporte recuperable; al restablecerse el servicio, conserva sesión y estado recuperable de pantalla. | Reintento manual o automático acotado; comprobar estado final de la operación. |

### Estrategia de reintentos e idempotencia

Para operaciones transitorias, aplicar **exponential backoff con jitter**: por ejemplo, esperas base de 250 ms, 500 ms y 1 s, con variación aleatoria, un máximo de tres reintentos y un límite total de tiempo. Respetar `Retry-After` cuando exista. No reintentar automáticamente errores permanentes de validación o autorización, ni repetir una operación no idempotente sin una clave idempotente.

Antes del primer envío, el móvil genera un **UUID** por operación de compra o registro y lo envía en el encabezado `Idempotency-Key` (o en el campo acordado del contrato). El cliente conserva ese mismo UUID en todos los reintentos de esa operación; no genera uno nuevo tras un timeout. El servidor guarda la clave con una restricción `UNIQUE`, el estado y el resultado de la operación dentro de una transacción. Si recibe de nuevo la misma clave, devuelve el resultado original en vez de insertar otra compra o usuario. Deben definirse expiración y alcance de claves, así como el comportamiento ante la misma clave con un payload diferente. El UUID reduce duplicados por reintento, pero no sustituye la autorización ni la validación del servidor.

### Preguntas de análisis

**1. ¿Por qué una solicitud con timeout no demuestra que la operación haya fallado?**  
El timeout solo indica que el cliente no obtuvo una respuesta dentro del plazo. La API puede haber confirmado la transacción y perderse la respuesta al interrumpirse la red. Por ello, el cliente debe tratar el resultado como desconocido hasta consultar el estado o repetir idempotentemente la operación.

**2. ¿Cómo evita la idempotencia compras o usuarios duplicados?**  
La clave UUID identifica una intención única del cliente. El servidor impone unicidad sobre esa clave y registra la operación de manera transaccional. Las solicitudes repetidas con la misma clave recuperan la respuesta guardada; una clave nueva representa una operación distinta.

**3. ¿Qué errores deben reintentarse y cuáles no?**  
Los errores temporales de transporte, 429 y algunos 5xx pueden reintentarse con límites y backoff, siempre que la operación sea idempotente. Los errores 400/422 requieren corregir datos; un 401 requiere renovar credenciales o autenticarse; repetirlos sin cambio no resuelve la causa.

**4. ¿Qué función cumple el exponential backoff con jitter?**  
Incrementa progresivamente el intervalo entre reintentos y aleatoriza las pausas para que muchos clientes no vuelvan a golpear simultáneamente un servicio que se recupera. Debe tener un máximo de intentos y un presupuesto temporal para evitar esperas indefinidas.

**5. ¿Cómo debe responder la interfaz durante una interrupción?**  
Debe dar feedback no bloqueante, por ejemplo un Snackbar con acción de reintento, conservar los datos no enviados y evitar perder la sesión o dejar indicadores de carga eternos. La pantalla debe distinguir entre contenido almacenado y contenido recién actualizado.

**6. ¿Qué significa recuperación correcta ante un bloqueo SQLite o reinicio de API?**  
La aplicación recibe un error explícito y recuperable, no un falso HTTP 201. El servidor confirma el éxito únicamente después del commit; ante un resultado ambiguo, el cliente consulta o repite con la misma clave idempotente. Los logs deben permitir correlacionar el intento, el UUID y el resultado sin registrar secretos.

## 6. Fase 6: Optimización y comparación (Tablas de Rendimiento)

### Resultados PER-01 a PER-11

Los valores de antes y después en esta tabla se basan en las referencias entregadas para el informe. Las evidencias son capturas o archivos que se deben adjuntar desde las herramientas; el nombre de una evidencia sugerida no acredita por sí solo que se haya tomado.

| ID | Indicador | Antes | Después | Resultado técnico | Evidencia que debe adjuntarse |
|---|---|---:|---:|---|---|
| PER-01 | Latencia promedio API | 185 ms | 62 ms | Reducción de 123 ms (66.5%) | Captura del resumen de k6/JMeter antes y después |
| PER-02 | Latencia P95 API | 310 ms | 95 ms | Reducción de 215 ms (69.4%) | Gráfico de percentiles P90/P95 del generador de carga |
| PER-03 | Throughput API | 85 RPS | 160 RPS | Aumento de 75 RPS (88.2%) | Gráfico de throughput y configuración del escenario |
| PER-04 | Porcentaje de errores | 2.5% | 0% | Reducción de 2.5 puntos porcentuales | Resumen de checks HTTP, errores y códigos de respuesta |
| PER-05 | Tiempo de consulta DB | 45 ms | 6 ms | Reducción de 39 ms (86.7%) | Log de duración o export de benchmark SQL con volumen |
| PER-06 | RAM máxima móvil | 215 MB | 125 MB | Reducción de 90 MB (41.9%) | Captura del gráfico de memoria en Android Studio Profiler |
| PER-07 | CPU promedio móvil | 45% | 15% | Reducción de 30 puntos porcentuales (66.7%) | Captura de CPU en Android Profiler durante la misma secuencia |
| PER-08 | Tiempo de operación crítica | 1,200 ms | 350 ms | Reducción de 850 ms (70.8%) | Timeline de la operación móvil y traza correlacionada de API |
| PER-09 | RAM base antes de abrir el catálogo | 110 MB | No proporcionado | No calcular variación sin medición posterior comparable | Captura de memoria antes de abrir la lista y después de cerrarla |
| PER-10 | Consulta sin paginar: 50 frente a 5,000 filas | 5 ms / 180 ms | No proporcionado para 5,000 filas | El costo crece con el volumen; falta lectura posterior al cambio | Salida del benchmark SQL y `EXPLAIN QUERY PLAN` |
| PER-11 | Saturación y punto de contención SQLite | Aumento de latencia >120 RPS | No proporcionado como curva completa | El límite requiere prueba escalonada; 160 RPS agregado no documenta por sí solo el perfil | Gráfico RPS vs. latencia, errores y concurrencia de lectura/escritura |

### Tabla comparativa antes y después

| Métrica | Antes | Después | Variación |
|---|---:|---:|---:|
| Latencia promedio API | 185 ms | 62 ms | -66.5% |
| P95 API | 310 ms | 95 ms | -69.4% |
| Solicitudes por segundo | 85 RPS | 160 RPS | +88.2% |
| Errores | 2.5% | 0% | -2.5 puntos porcentuales |
| Tiempo de consulta DB | 45 ms | 6 ms | -86.7% |
| RAM máxima móvil | 215 MB | 125 MB | -41.9% |
| CPU promedio móvil | 45% | 15% | -66.7% |
| Tiempo de operación crítica | 1,200 ms | 350 ms | -70.8% |

## 7. Conclusiones técnicas

El problema de `GET /api/products` sin paginación no era únicamente una consulta lenta: trasladaba un costo creciente a toda la cadena. SQLite debía localizar y entregar más filas; Express debía convertirlas en una respuesta mayor; la red debía transferirlas; y la aplicación móvil debía mantenerlas en memoria y construir su representación visual. La hipótesis de paginar y alinear el índice con el filtro `category_id` aborda las causas desde el origen, limita el trabajo por solicitud y permite que la interfaz solicite solo los elementos que necesita. El índice es útil cuando el predicado y el plan de consulta lo aprovechan, mientras que el límite controla el tamaño incluso en consultas que no filtran. Ambas decisiones deben validarse con un plan de ejecución y mediciones equivalentes, pues un índice mal elegido agrega costo de escritura y no garantiza por sí solo una mejora.

Las referencias de rendimiento muestran una transformación cuantificable: la latencia media baja de 185 ms a 62 ms y el P95 de 310 ms a 95 ms, mientras el throughput sube de 85 a 160 RPS. La reducción del P95 es especialmente relevante porque representa mejor la experiencia de las solicitudes lentas que la media puede ocultar. La consulta de base de datos pasa de 45 ms a 6 ms, consistente con menos filas procesadas y un acceso más selectivo; sin embargo, el salto observado entre 50 y 5,000 registros recuerda que una prueba con una tabla pequeña no permite extrapolar linealmente a producción. Para que la comparación sea defendible, se deben conservar el tamaño de página, el volumen, la distribución de categorías, el estado de caché, la concurrencia y el entorno de ejecución junto con las capturas y resultados originales.

La mejora del cliente también es parte de la solución, no una optimización cosmética. Reducir la RAM máxima de 215 MB a 125 MB y el CPU promedio de 45% a 15% disminuye la presión sobre dispositivos móviles y hace más fluido el desplazamiento; la construcción perezosa de elementos complementa, pero no reemplaza, la reducción de datos transferidos por paginación. De forma análoga, Snackbar, preservación de estado, timeouts explícitos y recuperación de sesión convierten una interrupción de red en un estado comprensible en lugar de un bloqueo o una pérdida silenciosa. El backoff con jitter evita reintentos sincronizados, mientras que la clave idempotente UUID resuelve el caso más delicado: que el servidor haya confirmado una compra o registro y el cliente no haya recibido el HTTP 201.

Finalmente, el aumento hasta 160 RPS no elimina el límite arquitectónico de SQLite. Por encima del umbral de contención descrito, el bloqueo de escritores puede disparar la cola de latencia, por lo que WAL, transacciones breves y `busy_timeout` son medidas de mitigación y no equivalen a escritura concurrente ilimitada. La arquitectura resultante es más predecible y escalable para lecturas paginadas y una carga de escritura moderada; su siguiente decisión debe depender de una prueba de saturación reproducible y del perfil real de escrituras. Antes de declarar estos resultados como evidencia de ejecución, deben adjuntarse reportes de k6/JMeter, trazas de Android Profiler, logs SQL y datos de configuración, y conciliarse el alcance con la arquitectura efectivamente desplegada. La combinación de medición verificable, consultas acotadas y manejo resiliente de fallos es lo que transforma una solución frágil en una base técnica sostenible.
