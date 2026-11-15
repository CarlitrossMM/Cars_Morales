export const Colors = {
  // — Dorado (acento primario) —
  gold:          '#D4A017',
  goldLight:     '#F0C850',
  goldDark:      '#B8860B',
  goldGlow:      'rgba(212, 160, 23, 0.25)',
  goldGlowStrong:'rgba(212, 160, 23, 0.5)',

  // — Acento secundario (azul) —
  accent:        '#2563EB',
  accentLight:   '#3B82F6',

  // — Fondos —
  bgBody:        '#060A13',   // fondo raíz de la app
  bgSection:     '#0A0E17',   // fondo de secciones/pantallas
  bgCard:        '#111827',   // tarjetas y modales
  bgElevated:    '#1A2332',   // elementos elevados
  bgInput:       '#0D1321',   // inputs
  bgGlass:       'rgba(10, 14, 23, 0.75)',

  // — Texto —
  textWhite:     '#F1F5F9',   // texto principal
  textLight:     '#CBD5E1',   // texto secundario
  textMuted:     '#64748B',   // texto deshabilitado / placeholders
  textDark:      '#334155',   // texto muy tenue

  // — Bordes —
  border:        'rgba(255, 255, 255, 0.06)',
  borderLight:   'rgba(255, 255, 255, 0.1)',
  borderGold:    'rgba(212, 160, 23, 0.3)',

  // — Semánticos / Estados de Vehículo —
  success:       '#10B981',
  danger:        '#EF4444',
  statusPaint:   '#A855F7',   // púrpura para estado "Pintura"

  // — Aliases de compatibilidad —
  bgSurface:     '#0A0E17',   // alias a bgSection
  textPrimary:   '#F1F5F9',   // alias a textWhite
  textSecondary: '#CBD5E1',   // alias a textLight

  // — Transparente —
  transparent:   'transparent',
} as const;

export type ColorKey = keyof typeof Colors;
