import { Colors } from '../theme';

export const REPAIR_STATUS = ['En diagnóstico', 'Hojalatería', 'Pintura', 'Listo'] as const;
export type RepairStatus = typeof REPAIR_STATUS[number];

export const REPAIR_STATUS_CONFIG: Record<RepairStatus, { label: string; color: string }> = {
  'En diagnóstico': { label: 'En diagnóstico', color: Colors.accentLight },
  'Hojalatería':    { label: 'Hojalatería',    color: Colors.goldLight },
  'Pintura':        { label: 'Pintura',         color: Colors.statusPaint },
  'Listo':          { label: '¡Listo! ✓',       color: Colors.success },
};
