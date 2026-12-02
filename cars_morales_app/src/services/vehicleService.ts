import api from './api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Vehicle, CreateVehicleDto, VehicleEvidenceMetadata } from '../types/vehicle';
import {
  enqueueOfflineAction,
  isNetworkConnected,
  isOfflineNetworkError,
  updateCachedVehicleLocally,
} from './offlineSyncService';

export const VEHICLES_STORAGE_KEY = '@cars_morales_vehicles_cache';

export function getApiBaseUrl(): string {
  return (api.defaults.baseURL || 'https://cars-morales-backend.onrender.com/api').replace(/\/$/, '');
}

export function getEvidenceImageUrl(evidenceId: number | string): string {
  return `${getApiBaseUrl()}/evidence/${evidenceId}/image`;
}

export async function getCachedVehicles(): Promise<Vehicle[] | null> {
  try {
    const raw = await AsyncStorage.getItem(VEHICLES_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
    return null;
  } catch (error) {
    console.warn('[Cache] Error al leer caché de vehículos:', error);
    return null;
  }
}

export async function saveCachedVehicles(vehicles: Vehicle[]): Promise<void> {
  try {
    await AsyncStorage.setItem(VEHICLES_STORAGE_KEY, JSON.stringify(vehicles));
  } catch (error) {
    console.error('[Cache] Error al guardar vehículos en AsyncStorage:', error);
  }
}

export async function fetchVehiclesFromApi(): Promise<Vehicle[]> {
  const response = await api.get('/vehicles');
  if (response.data && Array.isArray(response.data)) {
    await saveCachedVehicles(response.data);
    return response.data;
  }
  return [];
}

export async function fetchVehicleById(vehicleId: number | string): Promise<Vehicle | null> {
  try {
    const response = await api.get(`/vehicles/${vehicleId}`);
    return response.data;
  } catch (err) {
    const cached = await getCachedVehicles();
    return cached?.find((v) => String(v.id) === String(vehicleId)) || null;
  }
}

export async function fetchVehiclesByUserId(userId: number): Promise<Vehicle[]> {
  const response = await api.get(`/vehicles/user/${userId}`);
  return response.data || [];
}

export async function createVehicle(data: CreateVehicleDto): Promise<Vehicle> {
  const response = await api.post('/vehicles', data);
  return response.data;
}

export interface OfflineAwareResult<T> {
  data: T | null;
  queuedOffline: boolean;
}

export async function updateVehicleStatus(
  vehicleId: number | string,
  repairStatus: string,
  actor?: { role?: string; name?: string }
): Promise<Vehicle> {
  const effectiveStatus =
    actor?.role === 'MECHANIC' &&
    (repairStatus === 'Listo' || repairStatus === 'Listo para entrega' || repairStatus === 'READY')
      ? 'PENDING_ADMIN_APPROVAL'
      : repairStatus;

  const online = await isNetworkConnected();
  if (!online) {
    await enqueueOfflineAction('UPDATE_STATUS', vehicleId, {
      repairStatus: effectiveStatus,
      actorRole: actor?.role,
      actorName: actor?.name,
    });
    await updateCachedVehicleLocally(vehicleId, { repairStatus: effectiveStatus });
    const err: any = new Error('OFFLINE_QUEUED');
    err.queuedOffline = true;
    err.optimisticStatus = effectiveStatus;
    throw err;
  }

  try {
    const response = await api.put(`/vehicles/${vehicleId}/status`, {
      repairStatus: effectiveStatus,
      actorRole: actor?.role,
      actorName: actor?.name,
    });
    await updateCachedVehicleLocally(vehicleId, response.data);
    return response.data;
  } catch (error: any) {
    if (isOfflineNetworkError(error)) {
      await enqueueOfflineAction('UPDATE_STATUS', vehicleId, {
        repairStatus: effectiveStatus,
        actorRole: actor?.role,
        actorName: actor?.name,
      });
      await updateCachedVehicleLocally(vehicleId, { repairStatus: effectiveStatus });
      const err: any = new Error('OFFLINE_QUEUED');
      err.queuedOffline = true;
      err.optimisticStatus = effectiveStatus;
      throw err;
    }
    throw error;
  }
}

export async function approveVehicleReady(
  vehicleId: number | string,
  admin?: { id?: number; name?: string }
): Promise<Vehicle> {
  const response = await api.put(`/vehicles/${vehicleId}/approve-ready`, {
    adminId: admin?.id,
    adminName: admin?.name,
  });
  await updateCachedVehicleLocally(vehicleId, response.data);
  return response.data;
}

export async function rejectVehicleApproval(
  vehicleId: number | string,
  returnStatus: string,
  notes?: string
): Promise<Vehicle> {
  const response = await api.put(`/vehicles/${vehicleId}/reject-approval`, {
    returnStatus,
    notes,
  });
  await updateCachedVehicleLocally(vehicleId, response.data);
  return response.data;
}

export async function updateVehicleQuote(
  vehicleId: number | string,
  quoteDetails: string
): Promise<Vehicle> {
  const online = await isNetworkConnected();
  if (!online) {
    await enqueueOfflineAction('UPDATE_QUOTE', vehicleId, { quoteDetails });
    await updateCachedVehicleLocally(vehicleId, { quoteDetails });
    const err: any = new Error('OFFLINE_QUEUED');
    err.queuedOffline = true;
    throw err;
  }

  try {
    const response = await api.put(`/vehicles/${vehicleId}/quote`, { quoteDetails });
    await updateCachedVehicleLocally(vehicleId, response.data);
    return response.data;
  } catch (error: any) {
    if (isOfflineNetworkError(error)) {
      await enqueueOfflineAction('UPDATE_QUOTE', vehicleId, { quoteDetails });
      await updateCachedVehicleLocally(vehicleId, { quoteDetails });
      const err: any = new Error('OFFLINE_QUEUED');
      err.queuedOffline = true;
      throw err;
    }
    throw error;
  }
}

export async function updateVehicleNotes(
  vehicleId: number | string,
  repairNotes: string
): Promise<Vehicle> {
  const online = await isNetworkConnected();
  if (!online) {
    await enqueueOfflineAction('UPDATE_NOTES', vehicleId, { repairNotes });
    await updateCachedVehicleLocally(vehicleId, { repairNotes });
    const err: any = new Error('OFFLINE_QUEUED');
    err.queuedOffline = true;
    throw err;
  }

  try {
    const response = await api.put(`/vehicles/${vehicleId}/notes`, { repairNotes });
    await updateCachedVehicleLocally(vehicleId, response.data);
    return response.data;
  } catch (error: any) {
    if (isOfflineNetworkError(error)) {
      await enqueueOfflineAction('UPDATE_NOTES', vehicleId, { repairNotes });
      await updateCachedVehicleLocally(vehicleId, { repairNotes });
      const err: any = new Error('OFFLINE_QUEUED');
      err.queuedOffline = true;
      throw err;
    }
    throw error;
  }
}

export async function linkVehicleToUser(
  vehicleId: number | string,
  userId: number
): Promise<Vehicle> {
  const response = await api.put(`/vehicles/${vehicleId}/link-user`, { userId });
  return response.data;
}

export async function getVehicleEvidence(
  vehicleId: number | string
): Promise<VehicleEvidenceMetadata[]> {
  const response = await api.get(`/vehicles/${vehicleId}/evidences`);
  return response.data || [];
}

export async function uploadVehicleEvidence(
  vehicleId: number | string,
  localUri: string,
  options?: { tipo?: string; description?: string; uploadedBy?: string }
): Promise<VehicleEvidenceMetadata> {
  const tipo = options?.tipo || 'REPARACION';
  const description = options?.description;
  const uploadedBy = options?.uploadedBy;

  const online = await isNetworkConnected();
  if (!online) {
    await enqueueOfflineAction('UPLOAD_EVIDENCE', vehicleId, {
      localUri,
      tipo,
      description,
      uploadedBy,
    });
    const err: any = new Error('OFFLINE_QUEUED');
    err.queuedOffline = true;
    throw err;
  }

  const formData = new FormData();
  const filename = localUri.split('/').pop() || 'evidence.jpg';
  formData.append('file', {
    uri: localUri,
    name: filename,
    type: 'image/jpeg',
  } as any);
  formData.append('tipo', tipo);
  if (description) formData.append('description', description);
  if (uploadedBy) formData.append('uploadedBy', uploadedBy);

  try {
    const response = await api.post(`/vehicles/${vehicleId}/evidences`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  } catch (error: any) {
    if (isOfflineNetworkError(error)) {
      await enqueueOfflineAction('UPLOAD_EVIDENCE', vehicleId, {
        localUri,
        tipo,
        description,
        uploadedBy,
      });
      const err: any = new Error('OFFLINE_QUEUED');
      err.queuedOffline = true;
      throw err;
    }
    throw error;
  }
}

export async function deleteVehicleEvidence(
  vehicleId: number | string,
  evidenceId: number | string
): Promise<void> {
  await api.delete(`/vehicles/${vehicleId}/evidences/${evidenceId}`);
}

export async function deleteVehicle(vehicleId: number | string): Promise<void> {
  await api.delete(`/vehicles/${vehicleId}`);
}
