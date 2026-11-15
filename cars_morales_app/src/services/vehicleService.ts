import api from './api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Vehicle, CreateVehicleDto, VehicleEvidenceMetadata } from '../types/vehicle';

export const VEHICLES_STORAGE_KEY = '@cars_morales_vehicles_cache';

/**
 * Obtiene la lista de vehículos desde la caché local instantáneamente
 */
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

/**
 * Guarda los vehículos en la caché local
 */
export async function saveCachedVehicles(vehicles: Vehicle[]): Promise<void> {
  try {
    await AsyncStorage.setItem(VEHICLES_STORAGE_KEY, JSON.stringify(vehicles));
  } catch (error) {
    console.error('[Cache] Error al guardar vehículos en AsyncStorage:', error);
  }
}

/**
 * Consulta la API GET /vehicles y actualiza caché
 */
export async function fetchVehiclesFromApi(): Promise<Vehicle[]> {
  const response = await api.get('/vehicles');
  if (response.data && Array.isArray(response.data)) {
    await saveCachedVehicles(response.data);
    return response.data;
  }
  return [];
}

/**
 * Consulta vehículos de un usuario específico GET /vehicles/user/{userId}
 */
export async function fetchVehiclesByUserId(userId: number): Promise<Vehicle[]> {
  const response = await api.get(`/vehicles/user/${userId}`);
  return response.data || [];
}

/**
 * Crea un nuevo vehículo POST /vehicles
 */
export async function createVehicle(data: CreateVehicleDto): Promise<Vehicle> {
  const response = await api.post('/vehicles', data);
  return response.data;
}

/**
 * Actualiza el estado canónico de un vehículo PUT /vehicles/{id}/status
 */
export async function updateVehicleStatus(
  vehicleId: number | string,
  repairStatus: string
): Promise<Vehicle> {
  const response = await api.put(`/vehicles/${vehicleId}/status`, { repairStatus });
  return response.data;
}

/**
 * Actualiza cotización de un vehículo PUT /vehicles/{id}/quote
 */
export async function updateVehicleQuote(
  vehicleId: number | string,
  quoteDetails: string
): Promise<Vehicle> {
  const response = await api.put(`/vehicles/${vehicleId}/quote`, { quoteDetails });
  return response.data;
}

/**
 * Vincula vehículo a un usuario web/móvil PUT /vehicles/{id}/link-user
 */
export async function linkVehicleToUser(
  vehicleId: number | string,
  userId: number
): Promise<Vehicle> {
  const response = await api.put(`/vehicles/${vehicleId}/link-user`, { userId });
  return response.data;
}

/**
 * Obtiene metadatos de evidencia fotográfica GET /vehicles/{id}/evidence
 */
export async function getVehicleEvidence(
  vehicleId: number | string
): Promise<VehicleEvidenceMetadata[]> {
  const response = await api.get(`/vehicles/${vehicleId}/evidence`);
  return response.data || [];
}

/**
 * Elimina un vehículo DELETE /vehicles/{id}
 */
export async function deleteVehicle(vehicleId: number | string): Promise<void> {
  await api.delete(`/vehicles/${vehicleId}`);
}
