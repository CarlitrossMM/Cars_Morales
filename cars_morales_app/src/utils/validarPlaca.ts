export interface PlacaResultado {
  placa: string;          // Formato normalizado (ej. 'QRO-123-A', 'AB-1234-C', 'H3A44S')
  clave: string;          // Solo caracteres alfanuméricos sin guiones (ej. 'QRO123A', 'H3A44S')
  sustituciones: number;  // 0, 1 o 2
  formato: 'A' | 'B' | 'MOTO' | 'KNOWN';
}

export const REGEX_PLACA_AUTO_A = /^[A-Z]{3}-\d{3}-[A-Z]$/;
export const REGEX_PLACA_AUTO_B = /^[A-Z]{2}-\d{4}-[A-Z]$/;
export const REGEX_PLACA_MOTO = /^(?=.*[A-Z])(?=.*\d)[A-Z0-9]{6}$/;

const MAP_TO_LETTER: Record<string, string> = {
  '0': 'O',
  '1': 'I',
  '2': 'Z',
  '5': 'S',
  '8': 'B',
};

const MAP_TO_DIGIT: Record<string, string> = {
  'O': '0',
  'I': '1',
  'Z': '2',
  'S': '5',
  'B': '8',
};

function isLetter(ch: string): boolean {
  return /^[A-Z]$/.test(ch);
}

function isDigit(ch: string): boolean {
  return /^[0-9]$/.test(ch);
}

export function claveBusqueda(texto: string): string {
  if (!texto) return '';
  return texto.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

export function normalizarPlaca(texto: string): string | null {
  if (!texto) return null;
  const raw = texto.toUpperCase().trim();

  // 1. Pista de layout por delimitadores
  const tokens = raw.split(/[^A-Z0-9]+/).filter(Boolean);
  const lengths = tokens.map((t) => t.length);

  let hint: 'A' | 'B' | null = null;
  if (lengths.length === 3 && lengths[0] === 3 && lengths[1] === 3 && lengths[2] === 1) {
    hint = 'A';
  } else if (lengths.length === 3 && lengths[0] === 2 && lengths[1] === 4 && lengths[2] === 1) {
    hint = 'B';
  }

  // 2. Limpieza de espacios/guiones/símbolos
  const clean = raw.replace(/[^A-Z0-9]/g, '');

  // 2b. Placas de motocicleta (6 caracteres alfanuméricos combinando letras y dígitos)
  if (clean.length === 6) {
    return REGEX_PLACA_MOTO.test(clean) ? clean : null;
  }

  // 3. Placas de automóvil (7 caracteres)
  if (clean.length !== 7) {
    return null;
  }

  const formats: ('A' | 'B')[] = hint ? [hint] : ['A', 'B'];
  const results: { [key in 'A' | 'B']?: { sustituciones: number; formatted: string } } = {};

  for (const fmt of formats) {
    const expectedClasses =
      fmt === 'A'
        ? ['L', 'L', 'L', 'D', 'D', 'D', 'L']
        : ['L', 'L', 'D', 'D', 'D', 'D', 'L'];

    let valid = true;
    let sust = 0;
    const correctedChars: string[] = [];

    for (let i = 0; i < 7; i++) {
      const char = clean[i];
      const exp = expectedClasses[i];

      if (exp === 'L') {
        if (isLetter(char)) {
          correctedChars.push(char);
        } else if (MAP_TO_LETTER[char]) {
          correctedChars.push(MAP_TO_LETTER[char]);
          sust++;
        } else {
          valid = false;
          break;
        }
      } else {
        if (isDigit(char)) {
          correctedChars.push(char);
        } else if (MAP_TO_DIGIT[char]) {
          correctedChars.push(MAP_TO_DIGIT[char]);
          sust++;
        } else {
          valid = false;
          break;
        }
      }
    }

    if (valid && sust <= 2) {
      const corrected = correctedChars.join('');
      const formatted =
        fmt === 'A'
          ? `${corrected.slice(0, 3)}-${corrected.slice(3, 6)}-${corrected.slice(6, 7)}`
          : `${corrected.slice(0, 2)}-${corrected.slice(2, 6)}-${corrected.slice(6, 7)}`;
      results[fmt] = { sustituciones: sust, formatted };
    }
  }

  const validFormats = Object.keys(results) as ('A' | 'B')[];
  if (validFormats.length === 0) {
    return null;
  }

  if (validFormats.length === 1) {
    return results[validFormats[0]]!.formatted;
  }

  const sustA = results['A']!.sustituciones;
  const sustB = results['B']!.sustituciones;

  if (sustA < sustB) return results['A']!.formatted;
  if (sustB < sustA) return results['B']!.formatted;

  return null;
}

export function validarPlaca(texto: string): boolean {
  if (!texto) return false;
  const trimmed = texto.trim().toUpperCase();
  if (REGEX_PLACA_AUTO_A.test(trimmed) || REGEX_PLACA_AUTO_B.test(trimmed)) {
    return true;
  }
  const clean = trimmed.replace(/[^A-Z0-9]/g, '');
  if (clean.length === 6) {
    return REGEX_PLACA_MOTO.test(clean);
  }
  return normalizarPlaca(trimmed) !== null;
}

function detectFormat(normalized: string): 'A' | 'B' | 'MOTO' {
  if (normalized.length === 6) return 'MOTO';
  if (normalized.length === 9 && normalized[3] === '-' && normalized[7] === '-') return 'A';
  return 'B';
}

function countSubstitutions(rawCandidate: string, clave: string): number {
  const cleanRaw = claveBusqueda(rawCandidate);
  if (cleanRaw.length !== clave.length) return 99;
  let sust = 0;
  for (let i = 0; i < clave.length; i++) {
    if (cleanRaw[i] !== clave[i]) sust++;
  }
  return sust;
}

/**
 * Extrae el mejor candidato de placa a partir de bloques OCR.
 * Soporta:
 * - Placas de auto (XXX-111-X, XX-1111-X) con o sin delimitadores
 * - Placas de moto de 6 caracteres (H3A44S, 15TUC9) incluso partidas en 2 líneas apiladas
 * - Coincidencia directa contra placas registradas en el taller (knownPlatesByKey)
 */
export function extraerPlacaDeTextoOCR(
  bloques: string[],
  knownPlatesByKey?: Map<string, string>
): PlacaResultado | null {
  if (!bloques || !bloques.length) return null;

  const validResults: PlacaResultado[] = [];
  const seenPlacas = new Set<string>();

  const pushCandidate = (candidateText: string) => {
    const cleanKey = claveBusqueda(candidateText);
    if (!cleanKey) return;

    // 1. Coincidencia exacta contra vehículos reales del taller (soporta placas especiales ej. UML-1213, MCD-123)
    if (knownPlatesByKey && knownPlatesByKey.has(cleanKey)) {
      const realPlate = knownPlatesByKey.get(cleanKey)!;
      if (!seenPlacas.has(realPlate)) {
        seenPlacas.add(realPlate);
        validResults.push({
          placa: realPlate,
          clave: cleanKey,
          sustituciones: 0,
          formato: 'KNOWN',
        });
      }
    }

    // 2. Normalización estándar (Auto A/B y Moto 6 chars)
    const res = normalizarPlaca(candidateText);
    if (res) {
      const clave = claveBusqueda(res);
      const sust = countSubstitutions(candidateText, clave);
      const fmt = knownPlatesByKey?.has(clave) ? 'KNOWN' : detectFormat(res);
      const finalPlate = knownPlatesByKey?.get(clave) || res;

      if (!seenPlacas.has(finalPlate)) {
        seenPlacas.add(finalPlate);
        validResults.push({
          placa: finalPlate,
          clave,
          sustituciones: sust,
          formato: fmt,
        });
      }
    }
  };

  for (const bloque of bloques) {
    if (!bloque) continue;
    const lineas = bloque
      .toUpperCase()
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    for (let idx = 0; idx < lineas.length; idx++) {
      const linea = lineas[idx];
      pushCandidate(linea);

      // Combinar líneas adyacentes cortas (típico en placas de motocicleta en 2 filas: H3A / 44S)
      if (idx + 1 < lineas.length) {
        const combined = `${linea}-${lineas[idx + 1]}`;
        if (claveBusqueda(combined).length <= 8) {
          pushCandidate(combined);
        }
      }

      // Ventana deslizante de 1 a 3 tokens alfanuméricos dentro de la línea
      const rawTokens = linea.split(/[^A-Z0-9]+/).filter(Boolean);
      for (let size = 1; size <= 3; size++) {
        for (let i = 0; i <= rawTokens.length - size; i++) {
          const rawCandidate = rawTokens.slice(i, i + size).join('-');
          pushCandidate(rawCandidate);
        }
      }
    }
  }

  if (validResults.length === 0) return null;

  // Prioridad: 1) Coincidencia exacta en taller (KNOWN), 2) Menos sustituciones OCR, 3) Auto 7-char antes que moto 6-char
  validResults.sort((a, b) => {
    const aKnown = a.formato === 'KNOWN' ? 0 : 1;
    const bKnown = b.formato === 'KNOWN' ? 0 : 1;
    if (aKnown !== bKnown) return aKnown - bKnown;

    if (a.sustituciones !== b.sustituciones) return a.sustituciones - b.sustituciones;

    const aLen = a.clave.length === 7 ? 0 : 1;
    const bLen = b.clave.length === 7 ? 0 : 1;
    return aLen - bLen;
  });

  return validResults[0];
}
