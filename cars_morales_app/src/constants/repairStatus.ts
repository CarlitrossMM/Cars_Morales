import { Colors } from '../theme';

export const REPAIR_STATUS = [
  'En diagnóstico',
  'Hojalatería',
  'Pintura',
  'Reparando',
  'PENDING_ADMIN_APPROVAL',
  'READY',
] as const;

export type RepairStatus = typeof REPAIR_STATUS[number] | 'Listo';

export const REPAIR_STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  'En diagnóstico':        { label: 'En diagnóstico',         color: Colors.accentLight },
  'En revisión':           { label: 'En revisión',            color: Colors.accentLight },
  'Hojalatería':           { label: 'Hojalatería',            color: Colors.goldLight },
  'Pintura':               { label: 'Pintura',                color: Colors.statusPaint },
  'Reparando':             { label: 'Reparando',              color: Colors.goldLight },
  'PENDING_ADMIN_APPROVAL':{ label: 'Listo - Por validar',    color: Colors.gold },
  'READY':                 { label: 'Listo para entrega ✓',   color: Colors.success },
  'Listo':                 { label: 'Listo para entrega ✓',   color: Colors.success },
};

export function getStatusDisplay(status?: string): { label: string; color: string } {
  if (!status) return { label: 'En diagnóstico', color: Colors.accentLight };
  return (
    REPAIR_STATUS_CONFIG[status] || {
      label: status,
      color: Colors.textMuted,
    }
  );
}

export function isReadyForDelivery(status?: string): boolean {
  return status === 'READY' || status === 'Listo';
}

export function isPendingAdminApproval(status?: string): boolean {
  return status === 'PENDING_ADMIN_APPROVAL';
}
