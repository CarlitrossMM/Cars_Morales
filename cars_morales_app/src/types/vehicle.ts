import { RepairStatus } from '../constants/repairStatus';

export interface UserSummary {
  id: number;
  name: string;
  email: string;
  role: 'ADMIN' | 'MECHANIC' | 'CLIENT';
  wearablePin?: string;
}

export interface Vehicle {
  id: number;
  model: string;
  plate: string;
  repairStatus: RepairStatus | string;
  quoteDetails?: string | null;
  repairNotes?: string | null;
  pendingApprovalAt?: string | null;
  approvedAt?: string | null;
  approvedBy?: string | null;
  fcmToken?: string | null;
  ownerName?: string | null;
  user?: UserSummary | null;
}

export interface CreateVehicleDto {
  model: string;
  plate: string;
  repairStatus?: string;
  quoteDetails?: string;
  repairNotes?: string;
  ownerName?: string;
  userId?: number | null;
}

export interface VehicleEvidenceMetadata {
  id: number;
  vehicleId?: number;
  tipo: 'RECEPCION_DANOS' | 'REPARACION' | 'ENTREGA' | string;
  description?: string | null;
  uploadedBy?: string | null;
  contentType: string;
  sizeBytes: number;
  uploadedAt: string;
  createdAt?: string;
  imageUrl?: string;
}
