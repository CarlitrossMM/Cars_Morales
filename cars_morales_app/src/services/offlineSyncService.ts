import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import * as FileSystem from 'expo-file-system';
import api from './api';
import { borrarArchivoTemporal } from '../utils/borrarArchivoTemporal';

export const OFFLINE_SYNC_QUEUE_KEY = 'offline_sync_queue';
export const VEHICLES_CACHE_KEY = '@cars_morales_vehicles_cache';

export type OfflineActionType =
  | 'UPDATE_STATUS'
  | 'UPDATE_QUOTE'
  | 'UPDATE_NOTES'
  | 'UPLOAD_EVIDENCE';

export interface OfflineSyncItem {
  id: string;
  type: OfflineActionType;
  vehicleId: number | string;
  payload: {
    repairStatus?: string;
    actorRole?: string;
    actorName?: string;
    quoteDetails?: string;
    repairNotes?: string;
    localUri?: string;
    tipo?: string;
    description?: string;
    uploadedBy?: string;
  };
  createdAt: number;
}

type SyncListener = (state: {
  isOnline: boolean;
  queue: OfflineSyncItem[];
  isSyncing: boolean;
}) => void;

const listeners = new Set<SyncListener>();
let isSyncingFlag = false;
let currentOnlineState = true;
let netInfoUnsubscribe: (() => void) | null = null;

function notifyListeners(queue: OfflineSyncItem[]) {
  const snapshot = {
    isOnline: currentOnlineState,
    queue,
    isSyncing: isSyncingFlag,
  };
  listeners.forEach((cb) => {
    try {
      cb(snapshot);
    } catch {
      // ignore listener errors
    }
  });
}

export function isOfflineNetworkError(error: any): boolean {
  if (!error) return false;
  if (!error.response) return true;
  if (error.code === 'ECONNABORTED' || error.code === 'ERR_NETWORK') return true;
  return false;
}

export async function isNetworkConnected(): Promise<boolean> {
  try {
    const state = await NetInfo.fetch();
    const online = Boolean(state.isConnected && state.isInternetReachable !== false);
    currentOnlineState = online;
    return online;
  } catch {
    return true;
  }
}

export async function getSyncQueue(): Promise<OfflineSyncItem[]> {
  try {
    const raw = await AsyncStorage.getItem(OFFLINE_SYNC_QUEUE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function saveSyncQueue(queue: OfflineSyncItem[]): Promise<void> {
  await AsyncStorage.setItem(OFFLINE_SYNC_QUEUE_KEY, JSON.stringify(queue));
  notifyListeners(queue);
}

/**
 * Copia una fotografía temporal a un directorio persistente local hasta que sea sincronizada.
 */
export async function persistOfflineImageFile(tempUri: string): Promise<string> {
  const fileName = `offline_ev_${Date.now()}_${Math.floor(Math.random() * 10000)}.jpg`;

  try {
    const { Directory, File, Paths } = FileSystem as any;
    if (Directory && File && Paths?.document) {
      const targetDir = new Directory(Paths.document, 'offline_evidences');
      if (!targetDir.exists) {
        targetDir.create({ intermediates: true, idempotent: true });
      }
      const sourceFile = new File(tempUri);
      const destFile = new File(targetDir, fileName);
      sourceFile.copy(destFile);
      return destFile.uri;
    }
  } catch {
    // Fallback a expo-file-system/legacy
  }

  try {
    const legacyFs = require('expo-file-system/legacy');
    if (legacyFs?.documentDirectory && legacyFs?.copyAsync) {
      const dirUri = `${legacyFs.documentDirectory}offline_evidences/`;
      await legacyFs.makeDirectoryAsync(dirUri, { intermediates: true }).catch(() => {});
      const destUri = `${dirUri}${fileName}`;
      await legacyFs.copyAsync({ from: tempUri, to: destUri });
      return destUri;
    }
  } catch {
    // Si falla copia, conservar URI original
  }

  return tempUri;
}

/**
 * Actualiza optimistamente el vehículo en la caché local de AsyncStorage.
 */
export async function updateCachedVehicleLocally(
  vehicleId: number | string,
  patch: Record<string, any>
): Promise<void> {
  try {
    const raw = await AsyncStorage.getItem(VEHICLES_CACHE_KEY);
    if (!raw) return;
    const list = JSON.parse(raw);
    if (!Array.isArray(list)) return;

    const updated = list.map((v: any) =>
      String(v.id) === String(vehicleId) ? { ...v, ...patch } : v
    );
    await AsyncStorage.setItem(VEHICLES_CACHE_KEY, JSON.stringify(updated));
  } catch {
    // ignore cache update errors
  }
}

export async function enqueueOfflineAction(
  type: OfflineActionType,
  vehicleId: number | string,
  payload: OfflineSyncItem['payload']
): Promise<OfflineSyncItem> {
  const queue = await getSyncQueue();
  let preparedPayload = { ...payload };

  if (type === 'UPLOAD_EVIDENCE' && payload.localUri) {
    preparedPayload.localUri = await persistOfflineImageFile(payload.localUri);
  }

  const item: OfflineSyncItem = {
    id: `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    type,
    vehicleId,
    payload: preparedPayload,
    createdAt: Date.now(),
  };

  const nextQueue = [...queue, item];
  await saveSyncQueue(nextQueue);
  return item;
}

async function executeSyncItem(item: OfflineSyncItem): Promise<void> {
  const { type, vehicleId, payload } = item;

  if (type === 'UPDATE_STATUS') {
    await api.put(`/vehicles/${vehicleId}/status`, {
      repairStatus: payload.repairStatus,
      actorRole: payload.actorRole,
      actorName: payload.actorName,
    });
    return;
  }

  if (type === 'UPDATE_QUOTE') {
    await api.put(`/vehicles/${vehicleId}/quote`, {
      quoteDetails: payload.quoteDetails ?? '',
    });
    return;
  }

  if (type === 'UPDATE_NOTES') {
    await api.put(`/vehicles/${vehicleId}/notes`, {
      repairNotes: payload.repairNotes ?? '',
    });
    return;
  }

  if (type === 'UPLOAD_EVIDENCE') {
    if (!payload.localUri) return;
    const formData = new FormData();
    const filename = payload.localUri.split('/').pop() || 'evidence.jpg';
    formData.append('file', {
      uri: payload.localUri,
      name: filename,
      type: 'image/jpeg',
    } as any);
    formData.append('tipo', payload.tipo || 'REPARACION');
    if (payload.description) formData.append('description', payload.description);
    if (payload.uploadedBy) formData.append('uploadedBy', payload.uploadedBy);

    await api.post(`/vehicles/${vehicleId}/evidences`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    await borrarArchivoTemporal(payload.localUri);
  }
}

/**
 * Procesa la cola offline en orden estricto FIFO (primero en entrar, primero en salir).
 * Se detiene si ocurre otro error de red para preservar el orden exacto de cambios.
 */
export async function processSyncQueue(): Promise<{ synced: number; remaining: number }> {
  if (isSyncingFlag) {
    const q = await getSyncQueue();
    return { synced: 0, remaining: q.length };
  }

  const queue = await getSyncQueue();
  if (queue.length === 0) {
    notifyListeners([]);
    return { synced: 0, remaining: 0 };
  }

  const online = await isNetworkConnected();
  if (!online) {
    notifyListeners(queue);
    return { synced: 0, remaining: queue.length };
  }

  isSyncingFlag = true;
  notifyListeners(queue);

  let syncedCount = 0;
  const remainingQueue = [...queue];

  try {
    while (remainingQueue.length > 0) {
      const head = remainingQueue[0];
      try {
        await executeSyncItem(head);
        remainingQueue.shift();
        syncedCount += 1;
        await saveSyncQueue(remainingQueue);
      } catch (err: any) {
        if (isOfflineNetworkError(err)) {
          currentOnlineState = false;
          break;
        }
        // Si el servidor devolvió 4xx permanente, descartar el item corrupto para no bloquear la cola FIFO
        if (err?.response && err.response.status >= 400 && err.response.status < 500) {
          if (head.type === 'UPLOAD_EVIDENCE' && head.payload.localUri) {
            await borrarArchivoTemporal(head.payload.localUri);
          }
          remainingQueue.shift();
          await saveSyncQueue(remainingQueue);
        } else {
          break;
        }
      }
    }
  } finally {
    isSyncingFlag = false;
    notifyListeners(remainingQueue);
  }

  return { synced: syncedCount, remaining: remainingQueue.length };
}

export function startOfflineSyncWatcher(): () => void {
  if (netInfoUnsubscribe) return netInfoUnsubscribe;

  netInfoUnsubscribe = NetInfo.addEventListener((state) => {
    const online = Boolean(state.isConnected && state.isInternetReachable !== false);
    currentOnlineState = online;
    getSyncQueue().then((queue) => notifyListeners(queue));
    if (online) {
      processSyncQueue().catch(() => {});
    }
  });

  // Intentar sincronizar al iniciar
  processSyncQueue().catch(() => {});

  return () => {
    if (netInfoUnsubscribe) {
      netInfoUnsubscribe();
      netInfoUnsubscribe = null;
    }
  };
}

export function subscribeOfflineSync(listener: SyncListener): () => void {
  listeners.add(listener);
  Promise.all([isNetworkConnected(), getSyncQueue()]).then(([online, queue]) => {
    currentOnlineState = online;
    listener({ isOnline: online, queue, isSyncing: isSyncingFlag });
  });
  return () => {
    listeners.delete(listener);
  };
}
