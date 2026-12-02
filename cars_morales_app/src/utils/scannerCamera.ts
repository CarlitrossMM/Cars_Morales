import TextRecognition from '@react-native-ml-kit/text-recognition';
import { CameraView } from 'expo-camera';
import { extraerPlacaDeTextoOCR, PlacaResultado } from './validarPlaca';

/**
 * Selecciona una resolución compacta (>= 640px de ancho, ideal ~720p/480p)
 * para acelerar takePictureAsync + ML Kit OCR hasta 5-10x respecto a fotos de 12-48MP.
 */
export async function selectOptimalCameraPictureSize(
  camera: CameraView | null
): Promise<string | undefined> {
  if (!camera || typeof (camera as any).getAvailablePictureSizesAsync !== 'function') {
    return undefined;
  }

  try {
    const sizes: string[] = await (camera as any).getAvailablePictureSizesAsync();
    if (!sizes || sizes.length === 0) return undefined;

    const parsed = sizes
      .map((raw) => {
        const [w, h] = raw.split('x').map(Number);
        return { raw, w: w || 0, h: h || 0, pixels: (w || 0) * (h || 0) };
      })
      .filter((s) => s.w > 0 && s.h > 0)
      .sort((a, b) => a.pixels - b.pixels);

    // Preferir entre 640px y 1280px de ancho para equilibrio óptimo velocidad/nitidez OCR
    const ideal = parsed.find((s) => s.w >= 640 && s.w <= 1280);
    if (ideal) return ideal.raw;

    const fallback = parsed.find((s) => s.w >= 480) || parsed[0];
    return fallback?.raw;
  } catch {
    return undefined;
  }
}

export interface OcrScanPassResult {
  rawText: string;
  extracted: PlacaResultado | null;
  nativeUnavailable?: boolean;
}

export async function recognizePlateFromImageUri(
  imageUri: string,
  knownPlatesByKey?: Map<string, string>
): Promise<OcrScanPassResult> {
  try {
    const ocrResult = await TextRecognition.recognize(imageUri);
    const rawText = ocrResult?.text || '';
    const textBlocks = ocrResult?.blocks?.map((b) => b.text) || [];

    if (!textBlocks.length && !rawText.trim()) {
      return { rawText: '', extracted: null };
    }

    const blocksToInspect = textBlocks.length > 0 ? textBlocks : [rawText];
    const extracted = extraerPlacaDeTextoOCR(blocksToInspect, knownPlatesByKey);
    return { rawText, extracted };
  } catch (err: any) {
    const errMsg = String(err?.message || err);
    if (
      errMsg.includes('not seem to be linked') ||
      errMsg.includes('null') ||
      errMsg.includes('TextRecognition')
    ) {
      return { rawText: '', extracted: null, nativeUnavailable: true };
    }
    throw err;
  }
}
