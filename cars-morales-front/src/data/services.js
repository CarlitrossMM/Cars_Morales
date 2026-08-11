/* ═══════════════════════════════════════════════════════════
   DATOS DE SERVICIOS — CARS MORALES QRO
   Todos los datos son hardcodeados para demostración.
   ═══════════════════════════════════════════════════════════ */

export const categories = [
  { id: 'all', label: 'Todos', icon: 'grid' },
  { id: 'pintura', label: 'Pintura & Acabados', icon: 'paint' },
  { id: 'hojalateria', label: 'Hojalatería', icon: 'hammer' },
  { id: 'mecanica', label: 'Mecánica', icon: 'wrench' },
  { id: 'diagnostico', label: 'Diagnóstico', icon: 'cpu' },
  { id: 'mantenimiento', label: 'Mantenimiento', icon: 'shield' },
];

export const services = [
  /* ── PINTURA & ACABADOS ── */
  {
    id: 1,
    nombre: 'Pintura Automotriz Completa',
    categoria: 'pintura',
    descripcion:
      'Acabado de fábrica con cabina de horneado premium de flujo laminar. Utilizamos pintura poliuretánica de alta resistencia con acabado espejo, garantizando uniformidad de color y protección UV de larga duración.',
    tags: ['pintura', 'color', 'horneado', 'acabado', 'cabina', 'poliuretano', 'uv', 'completa', 'barniz'],
    precio: 'Desde $8,500',
    duracion: '3-5 días',
    icon: 'paint',
    destacado: true,
  },
  {
    id: 2,
    nombre: 'Pintura Parcial / Retoque',
    categoria: 'pintura',
    descripcion:
      'Reparación precisa de rayones, desportilladuras y zonas dañadas con igualación de color computarizada. Ideal para impactos menores sin necesidad de repintar toda la pieza.',
    tags: ['pintura', 'retoque', 'rayón', 'rayones', 'parcial', 'reparación', 'desportilladura', 'color'],
    precio: 'Desde $1,200',
    duracion: '1-2 días',
    icon: 'brush',
    destacado: false,
  },
  {
    id: 3,
    nombre: 'Pulido y Encerado Premium',
    categoria: 'pintura',
    descripcion:
      'Restauración del brillo original con pulido en 3 pasos y aplicación de cera carnauba de grado profesional. Elimina micro-rayones, oxidación superficial y devuelve la profundidad del color.',
    tags: ['pulido', 'encerado', 'brillo', 'cera', 'carnauba', 'detailing', 'micro-rayones', 'oxidación'],
    precio: 'Desde $1,800',
    duracion: '1 día',
    icon: 'sparkle',
    destacado: false,
  },

  /* ── HOJALATERÍA & CARROCERÍA ── */
  {
    id: 4,
    nombre: 'Hojalatería Estructural',
    categoria: 'hojalateria',
    descripcion:
      'Restauración estructural completa con técnicas de enderezado asistido por hidráulica. Reparamos chasis, salpicaderas, puertas y paneles con precisión milimétrica para devolver la geometría original del vehículo.',
    tags: ['hojalatería', 'estructura', 'chasis', 'enderezado', 'hidráulica', 'panel', 'salpicadera', 'carrocería', 'golpe'],
    precio: 'Desde $3,500',
    duracion: '2-5 días',
    icon: 'hammer',
    destacado: true,
  },
  {
    id: 5,
    nombre: 'Reparación de Abolladuras (PDR)',
    categoria: 'hojalateria',
    descripcion:
      'Técnica sin pintura (Paintless Dent Repair) para eliminar abolladuras menores preservando la pintura original. Proceso rápido, económico y ecológico con resultados invisibles.',
    tags: ['abolladura', 'abolladuras', 'pdr', 'sin pintura', 'dent', 'golpe', 'reparación', 'rápido'],
    precio: 'Desde $800',
    duracion: '2-4 horas',
    icon: 'dent',
    destacado: false,
  },
  {
    id: 6,
    nombre: 'Cambio de Paneles y Salpicaderas',
    categoria: 'hojalateria',
    descripcion:
      'Sustitución de paneles, puertas, cofres, cajuelas y salpicaderas dañadas con piezas OEM o de alta calidad. Incluye ajuste, soldadura y preparación para pintura.',
    tags: ['panel', 'salpicadera', 'puerta', 'cofre', 'cajuela', 'cambio', 'sustitución', 'oem', 'soldadura'],
    precio: 'Desde $2,500',
    duracion: '1-3 días',
    icon: 'car-door',
    destacado: false,
  },

  /* ── MECÁNICA GENERAL ── */
  {
    id: 7,
    nombre: 'Afinación Mayor',
    categoria: 'mecanica',
    descripcion:
      'Servicio integral con insumos 100% sintéticos de grado premium. Incluye cambio de aceite sintético, filtros de aire y combustible, bujías de iridio, revisión de inyectores y calibración electrónica del motor.',
    tags: ['afinación', 'mayor', 'aceite', 'filtro', 'bujía', 'inyector', 'motor', 'sintético', 'calibración'],
    precio: 'Desde $3,200',
    duracion: '3-5 horas',
    icon: 'engine',
    destacado: true,
  },
  {
    id: 8,
    nombre: 'Afinación Menor',
    categoria: 'mecanica',
    descripcion:
      'Mantenimiento básico esencial: cambio de aceite y filtro, revisión de niveles de líquidos, inspección de bandas y mangueras, y verificación de presión de llantas. Ideal cada 5,000 km.',
    tags: ['afinación', 'menor', 'aceite', 'filtro', 'básica', 'mantenimiento', 'líquidos', 'bandas', 'llantas'],
    precio: 'Desde $1,500',
    duracion: '1-2 horas',
    icon: 'oil',
    destacado: false,
  },
  {
    id: 9,
    nombre: 'Cambio de Aceite y Filtros',
    categoria: 'mecanica',
    descripcion:
      'Cambio de aceite mineral, semi-sintético o 100% sintético con filtro de aceite nuevo. Utilizamos las mejores marcas: Mobil, Castrol, Pennzoil. Incluye revisión de 21 puntos.',
    tags: ['aceite', 'filtro', 'cambio', 'sintético', 'mineral', 'mobil', 'castrol', 'lubricante'],
    precio: 'Desde $650',
    duracion: '30-45 min',
    icon: 'oil',
    destacado: false,
  },
  {
    id: 10,
    nombre: 'Sistema de Frenos',
    categoria: 'mecanica',
    descripcion:
      'Revisión y reparación completa del sistema de frenado: cambio de balatas, discos, tambores, líquido de frenos, mangueras y calibración. Garantizamos tu seguridad con componentes certificados.',
    tags: ['frenos', 'balatas', 'discos', 'tambor', 'líquido', 'frenado', 'seguridad', 'pastillas', 'brake'],
    precio: 'Desde $1,200',
    duracion: '2-4 horas',
    icon: 'brake',
    destacado: false,
  },
  {
    id: 11,
    nombre: 'Sistema de Suspensión',
    categoria: 'mecanica',
    descripcion:
      'Diagnóstico y reparación de amortiguadores, resortes, rótulas, terminales, bujes y barras estabilizadoras. Recupera la comodidad de manejo y la estabilidad de tu vehículo.',
    tags: ['suspensión', 'amortiguador', 'resorte', 'rótula', 'terminal', 'buje', 'estabilidad', 'manejo'],
    precio: 'Desde $1,800',
    duracion: '3-6 horas',
    icon: 'suspension',
    destacado: false,
  },
  {
    id: 12,
    nombre: 'Cambio de Clutch / Embrague',
    categoria: 'mecanica',
    descripcion:
      'Reemplazo completo del kit de embrague: disco, plato de presión y collarín. Incluye rectificación de volante si es necesario. Servicio para transmisión manual y automatizada.',
    tags: ['clutch', 'embrague', 'disco', 'plato', 'collarín', 'volante', 'transmisión', 'manual'],
    precio: 'Desde $4,500',
    duracion: '1-2 días',
    icon: 'gear',
    destacado: false,
  },

  /* ── DIAGNÓSTICO & ELECTRÓNICA ── */
  {
    id: 13,
    nombre: 'Diagnóstico por Escáner OBD-II',
    categoria: 'diagnostico',
    descripcion:
      'Lectura avanzada de fallas con escáner automotriz multimarca OBD-II de última generación. Detectamos códigos de error en ECU, transmisión, ABS, airbags y sistemas electrónicos con reportes detallados.',
    tags: ['diagnóstico', 'escáner', 'obd', 'falla', 'código', 'ecu', 'abs', 'airbag', 'electrónico', 'computadora'],
    precio: 'Desde $350',
    duracion: '30-60 min',
    icon: 'cpu',
    destacado: true,
  },
  {
    id: 14,
    nombre: 'Sistema Eléctrico Automotriz',
    categoria: 'diagnostico',
    descripcion:
      'Diagnóstico y reparación del sistema eléctrico: alternador, marcha, batería, fusibles, arneses y cableado. Solucionamos cortos, fallas intermitentes y problemas de encendido.',
    tags: ['eléctrico', 'alternador', 'marcha', 'batería', 'fusible', 'cableado', 'encendido', 'corto', 'arnés'],
    precio: 'Desde $500',
    duracion: '1-4 horas',
    icon: 'bolt',
    destacado: false,
  },
  {
    id: 15,
    nombre: 'Recarga de Aire Acondicionado',
    categoria: 'diagnostico',
    descripcion:
      'Recarga de gas refrigerante R-134a o R-1234yf, detección de fugas con lámpara UV, limpieza de evaporador y revisión completa del sistema de climatización.',
    tags: ['aire', 'acondicionado', 'clima', 'gas', 'refrigerante', 'recarga', 'frío', 'evaporador', 'ac'],
    precio: 'Desde $900',
    duracion: '1-2 horas',
    icon: 'snowflake',
    destacado: false,
  },

  /* ── MANTENIMIENTO PREVENTIVO ── */
  {
    id: 16,
    nombre: 'Servicio de Transmisión',
    categoria: 'mantenimiento',
    descripcion:
      'Cambio de aceite de transmisión automática o manual, revisión de bandas, filtro y nivel. Previene desgaste prematuro y asegura cambios suaves entre velocidades.',
    tags: ['transmisión', 'aceite', 'automática', 'manual', 'velocidades', 'cambio', 'banda', 'filtro'],
    precio: 'Desde $1,600',
    duracion: '2-3 horas',
    icon: 'gear',
    destacado: false,
  },
  {
    id: 17,
    nombre: 'Alineación y Balanceo',
    categoria: 'mantenimiento',
    descripcion:
      'Alineación computarizada de 4 ruedas con equipo de última generación y balanceo dinámico. Corrige el desgaste irregular de llantas, mejora la estabilidad y reduce el consumo de combustible.',
    tags: ['alineación', 'balanceo', 'llanta', 'rueda', 'desgaste', 'estabilidad', 'computarizada', 'dirección'],
    precio: 'Desde $600',
    duracion: '1 hora',
    icon: 'wheel',
    destacado: true,
  },
];
