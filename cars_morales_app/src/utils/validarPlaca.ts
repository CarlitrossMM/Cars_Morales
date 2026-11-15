export interface PlacaResultado {
  placa: string;          // Formato normalizado con guiones (ej. 'QRO-123-A')
  clave: string;          // Solo caracteres alfanuméricos sin guiones (ej. 'QRO123A')
  sustituciones: number;  // 0, 1 o 2
  formato: 'A' | 'B';
}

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

  // 1. Pista de layout por delimitadores [\s-]+
  const tokens = raw.split(/[\s-]+/).filter(Boolean);
  const lengths = tokens.map((t) => t.length);

  let hint: 'A' | 'B' | null = null;
  if (lengths.length === 3 && lengths[0] === 3 && lengths[1] === 3 && lengths[2] === 1) {
    hint = 'A';
  } else if (lengths.length === 3 && lengths[0] === 2 && lengths[1] === 4 && lengths[2] === 1) {
    hint = 'B';
  }

  // 2. Limpieza
  const clean = raw.replace(/[^A-Z0-9]/g, '');
  if (clean.length !== 7) {
    return null;
  }

  // 3. Formatos a evaluar
  const formats: ('A' | 'B')[] = hint ? [hint] : ['A', 'B'];

  const results: { [key in 'A' | 'B']?: { sustituciones: number; formatted: string } } = {};

  for (const fmt of formats) {
    // Clases: A = L L L D D D L; B = L L D D D D L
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
        // exp === 'D'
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

  // Ambos válidos (solo cuando no hubo pista)
  const sustA = results['A']!.sustituciones;
  const sustB = results['B']!.sustituciones;

  if (sustA < sustB) return results['A']!.formatted;
  if (sustB < sustA) return results['B']!.formatted;

  // Empate en sustituciones -> ambiguo
  return null;
}

export function validarPlaca(texto: string): boolean {
  return normalizarPlaca(texto) !== null;
}

export function extraerPlacaDeTextoOCR(bloques: string[]): PlacaResultado | null {
  if (!bloques || !bloques.length) return null;

  const validResults: PlacaResultado[] = [];

  for (const bloque of bloques) {
    if (!bloque) continue;
    const lineas = bloque.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

    for (const linea of lineas) {
      // Candidato 1: La línea completa cruda (para aprovechar pista de layout)
      const resLinea = normalizarPlaca(linea);
      if (resLinea) {
        const clave = claveBusqueda(resLinea);
        const fmt: 'A' | 'B' = resLinea.length === 9 && resLinea[3] === '-' && resLinea[7] === '-' ? 'A' : 'B';
        // Calcular sustituciones comparando clave limpia con clave de línea
        const cleanRaw = claveBusqueda(linea);
        let sust = 0;
        for (let i = 0; i < 7; i++) {
          if (cleanRaw[i] !== clave[i]) sust++;
        }
        validResults.push({ placa: resLinea, clave, sustituciones: sust, formato: fmt });
      }

      // Candidato 2: Ventana deslizante multi-token sobre la línea (2 a 3 tokens separados por espacio o guion)
      const rawTokens = linea.split(/[\s-]+/).filter(Boolean);
      for (let size = 1; size <= 3; size++) {
        for (let i = 0; i <= rawTokens.length - size; i++) {
          const slice = rawTokens.slice(i, i + size);
          const rawCandidate = slice.join('-');
          const res = normalizarPlaca(rawCandidate);
          if (res) {
            const clave = claveBusqueda(res);
            const fmt: 'A' | 'B' = res.length === 9 && res[3] === '-' && res[7] === '-' ? 'A' : 'B';
            const cleanRaw = claveBusqueda(rawCandidate);
            let sust = 0;
            for (let k = 0; k < 7; k++) {
              if (cleanRaw[k] !== clave[k]) sust++;
            }
            validResults.push({ placa: res, clave, sustituciones: sust, formato: fmt });
          }
        }
      }
    }
  }

  if (validResults.length === 0) return null;

  // Entre varios candidatos válidos, elegir el de menos sustituciones; empate -> null si difieren
  validResults.sort((a, b) => a.sustituciones - b.sustituciones);
  const best = validResults[0];

  const tieBest = validResults.filter(
    (r) => r.sustituciones === best.sustituciones && r.placa !== best.placa
  );
  if (tieBest.length > 0) {
    return null;
  }

  return best;
}
