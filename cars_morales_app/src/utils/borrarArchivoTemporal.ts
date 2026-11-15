/**
 * Utilidad segura para purga de archivos temporales (imágenes, snapshots de cámara).
 * Soporta expo-file-system estándar y expo-file-system/legacy sin lanzar excepciones no controladas.
 */
import * as FileSystem from 'expo-file-system';

export async function borrarArchivoTemporal(uri?: string | null): Promise<void> {
  if (!uri) return;

  try {
    // 1. Intentar con nueva File API de SDK 57 si FileSystem.File está disponible
    if ((FileSystem as any).File && typeof (FileSystem as any).File === 'function') {
      try {
        const fileObj = new (FileSystem as any).File(uri);
        if (fileObj && typeof fileObj.delete === 'function') {
          await fileObj.delete();
          return;
        }
      } catch {
        // Fallback al método tradicional deleteAsync
      }
    }

    // 2. Intentar con deleteAsync estándar
    if (typeof (FileSystem as any).deleteAsync === 'function') {
      await (FileSystem as any).deleteAsync(uri, { idempotent: true });
      return;
    }

    // 3. Fallback dinámico a expo-file-system/legacy si existiera
    try {
      const legacyFs = require('expo-file-system/legacy');
      if (legacyFs && typeof legacyFs.deleteAsync === 'function') {
        await legacyFs.deleteAsync(uri, { idempotent: true });
        return;
      }
    } catch {
      // Ignorar si el subpath no existe
    }
  } catch (error) {
    // Silencioso por diseño para no interrumpir el flujo del usuario
    console.warn('[borrarArchivoTemporal] Error silenciado al intentar eliminar archivo:', uri, error);
  }
}
