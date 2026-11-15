import { RepairStatus } from '../constants/repairStatus';

export interface UserSummary {
  id: number;
  name: string;
  email: string;
  role: 'ADMIN' | 'CLIENT';
  wearablePin?: string;
}

export interface Vehicle {
  id: number;
  model: string;
  plate: string;
  repairStatus: RepairStatus | string;
  quoteDetails?: string | null;
  fcmToken?: string | null;
  ownerName?: string | null;
  user?: UserSummary | null;
}

export interface CreateVehicleDto {
  model: string;
  plate: string;
  repairStatus?: string;
  quoteDetails?: string;
  ownerName?: string;
  userId?: number | null;
}

export interface VehicleEvidenceMetadata {
  id: number;
  tipo: 'RECEPCION_DANOS' | 'REPARACION' | 'ENTREGA' | string;
  contentType: string;
  sizeBytes: number;
  uploadedAt: string;
}
