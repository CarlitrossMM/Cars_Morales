# 06 — Design Tokens · Cars Morales App Móvil

> **FINAL — Revisión 4 (congelado)**
> Fuente de verdad: `cars-morales-front/src/index.css` `:root` [VERIFICADO].
> Paleta GitHub Dark descartada. Se usa ÚNICAMENTE la identidad visual del frontend web.

---

## 1. Colores

### 1.1 Variables CSS → Constantes React Native

Todos los valores extraídos literalmente de `index.css` `:root` [VERIFICADO].

```ts
// src/theme/colors.ts
export const Colors = {
  // — Dorado (acento primario) —
  gold:          '#D4A017',
  goldLight:     '#F0C850',
  goldDark:      '#B8860B',
  goldGlow:      'rgba(212, 160, 23, 0.25)',
  goldGlowStrong:'rgba(212, 160, 23, 0.5)',

  // — Acento secundario (azul) —
  accent:        '#2563EB',
  accentLight:   '#3B82F6',

  // — Fondos —
  bgBody:        '#060A13',   // fondo raíz de la app
  bgSection:     '#0A0E17',   // fondo de secciones/pantallas
  bgCard:        '#111827',   // tarjetas y modales
  bgElevated:    '#1A2332',   // elementos elevados
  bgInput:       '#0D1321',   // inputs
  bgGlass:       'rgba(10, 14, 23, 0.75)',

  // — Texto —
  textWhite:     '#F1F5F9',   // texto principal
  textLight:     '#CBD5E1',   // texto secundario
  textMuted:     '#64748B',   // texto deshabilitado / placeholders
  textDark:      '#334155',   // texto muy tenue

  // — Bordes —
  border:        'rgba(255, 255, 255, 0.06)',
  borderLight:   'rgba(255, 255, 255, 0.1)',
  borderGold:    'rgba(212, 160, 23, 0.3)',

  // — Semánticos / Estados de Vehículo —
  success:       '#10B981',
  danger:        '#EF4444',
  statusPaint:   '#A855F7',   // púrpura para estado "Pintura"

  // — Transparente —
  transparent:   'transparent',
} as const;

export type ColorKey = keyof typeof Colors;
```

### 1.2 Colores por componente (admin dashboard inline)

Extraídos de `AdminDashboardPage.jsx` estilos inline [VERIFICADO]:

| Componente | Propiedad | Valor |
|-----------|-----------|-------|
| Botón primario (bg) | `background` | `#f59e0b` ← amber/gold web (usar `Colors.gold`) |
| Botón primario (texto) | `color` | `#0f172a` ← mapear a `Colors.bgSection` aprox. |
| Botón secundario (bg) | `background` | `#0f172a` |
| Botón secundario (texto) | `color` | `#cbd5e1` = `Colors.textLight` |
| Botón secundario (borde) | `border` | `1px solid #334155` = `Colors.textDark` |
| Input texto | `color` | `#e2e8f0` ≈ `Colors.textWhite` |
| Fondo página | `background` | `#020617` ≈ `Colors.bgBody` |

> **Nota:** el dashboard usa `#f59e0b` (amber Tailwind) como acento de botón. En la app móvil usar `Colors.gold` (`#D4A017`). La diferencia es mínima; se acepta `Colors.gold` como canónico para mantener coherencia con `index.css`.

---

## 2. Tipografía

### 2.1 Familias — Implementación Base con Fuentes de Sistema [P0]

Fuente del sistema web [VERIFICADO `index.css` línea 2 e `index.css` body]:
```
font-family: 'Inter', 'Outfit', system-ui, -apple-system, sans-serif
```

> ⚡ **Regla de Cero Crashes [P0]:**
> En `src/theme/typography.ts`, para garantizar que la app NUNCA crashee por fuentes no cargadas o problemas en Metro/Expo Go, las constantes `Fonts.inter.*` y `Fonts.outfit.*` DEBEN apuntar por defecto a fuentes nativas del sistema usando `Platform.select`:
> - Android: `'sans-serif'` (regular) y `'sans-serif-medium'` (semibold / bold).
> - iOS: `'System'`.

```ts
// src/theme/typography.ts — Versión Canónica [P0] (Robusta, sin dependencias externas)
import { Platform } from 'react-native';

const sansRegular = Platform.select({ android: 'sans-serif', ios: 'System', default: 'sans-serif' });
const sansMedium  = Platform.select({ android: 'sans-serif-medium', ios: 'System', default: 'sans-serif' });

export const Fonts = {
  inter: {
    regular:   sansRegular,
    medium:    sansMedium,
    semiBold:  sansMedium,
    bold:      sansMedium,
  },
  outfit: {
    regular:   sansRegular,
    semiBold:  sansMedium,
    bold:      sansMedium,
    extraBold: sansMedium,
  },
} as const;

// Escala tipográfica (equivalencias rem → sp para React Native)
// Nota: 1rem = 16px. Usar dp/sp directamente.
export const FontSize = {
  xs:   10,  // 0.625rem
  sm:   12,  // 0.75rem
  base: 14,  // 0.875rem
  md:   16,  // 1rem
  lg:   18,  // 1.125rem
  xl:   20,  // 1.25rem
  '2xl': 24, // 1.5rem
  '3xl': 30, // 1.875rem
  '4xl': 36, // 2.25rem
} as const;

export const LineHeight = {
  tight:   1.25,
  normal:  1.6,   // valor del body web
  relaxed: 1.75,
} as const;
```

### 2.2 Carga Opcional con Google Fonts [P2 / T-03.1-F]

Únicamente si se ejecuta la tarea opcional T-03.1-F y se instalan `@expo-google-fonts/inter` y `@expo-google-fonts/outfit`, se pueden sustituir las familias nativas por las de Google Fonts:

```ts
// src/theme/typography.ts — Alternativa Opcional [P2]
import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold } from '@expo-google-fonts/inter';
import { Outfit_400Regular, Outfit_600SemiBold, Outfit_700Bold, Outfit_800ExtraBold } from '@expo-google-fonts/outfit';

export const Fonts = {
  inter: {
    regular:   'Inter_400Regular',
    medium:    'Inter_500Medium',
    semiBold:  'Inter_600SemiBold',
    bold:      'Inter_700Bold',
  },
  outfit: {
    regular:   'Outfit_400Regular',
    semiBold:  'Outfit_600SemiBold',
    bold:      'Outfit_700Bold',
    extraBold: 'Outfit_800ExtraBold',
  },
} as const;
```

```ts
// En App.tsx / _layout.tsx (solo si aplica T-03.1-F [P2]):
const [fontsLoaded] = useFonts({
  Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold,
  Outfit_400Regular, Outfit_600SemiBold, Outfit_700Bold, Outfit_800ExtraBold,
});
if (!fontsLoaded) return null;
```

---

## 3. Espaciado

```ts
// src/theme/spacing.ts
export const Spacing = {
  xs:   4,
  sm:   8,
  md:   12,
  lg:   16,
  xl:   24,
  '2xl': 32,
  '3xl': 48,
  '4xl': 64,
  // Equivalentes a las variables CSS de sección:
  sectionV: 48,  // --section-py: 6rem ÷ 2 (pantalla móvil)
  sectionH: 16,  // --section-px: 1.5rem ≈ 24px; en móvil usar 16
  container: 320, // ancho máximo de contenido (no --container de 1280px)
} as const;
```

---

## 4. Radios de borde

Extraídos de `index.css` `:root` [VERIFICADO]. Convertidos de rem a px (1rem = 16px):

```ts
// src/theme/radius.ts
export const Radius = {
  sm:   8,    // --radius-sm: 0.5rem
  md:   12,   // --radius-md: 0.75rem
  lg:   16,   // --radius-lg: 1rem
  xl:   24,   // --radius-xl: 1.5rem
  '2xl': 32,  // --radius-2xl: 2rem
  full: 9999, // --radius-full: 9999px
} as const;
```

---

## 5. Sombras

```ts
// src/theme/shadows.ts
// React Native no soporta box-shadow CSS directamente.
// Usar `elevation` (Android) + `shadow*` (iOS).
export const Shadows = {
  card: {
    // --shadow-card: 0 4px 30px rgba(0,0,0,0.3)
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
  },
  gold: {
    // --shadow-gold: 0 0 30px rgba(212,160,23,0.2)
    elevation: 6,
    shadowColor: '#D4A017',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 15,
  },
  elevated: {
    // --shadow-elevated: 0 20px 60px rgba(0,0,0,0.5)
    elevation: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
  },
} as const;
```

---

## 6. Transiciones / Animaciones

```ts
// src/theme/animation.ts
export const Animation = {
  duration:     300,  // --duration: 300ms
  durationSlow: 500,  // --duration-slow: 500ms
  // Easing: cubic-bezier(0.4, 0, 0.2, 1) → Easing.out(Easing.cubic) aprox.
  // Spring: cubic-bezier(0.34, 1.56, 0.64, 1) → Animated.spring con tension/friction
  springConfig: { tension: 50, friction: 7 },
} as const;
```

---

## 7. Logo — `carslogo.jpg`

| Propiedad | Valor |
|----------|-------|
| Archivo fuente | `cars-morales-front/public/carslogo.jpg` |
| Dimensiones originales | **225 × 225 px** [VERIFICADO `System.Drawing`] |
| Formato | JPEG |

### 7.1 Uso en la app

```ts
// src/theme/images.ts
export const Images = {
  logo: require('../../assets/carslogo.jpg'),
} as const;

// Tamaño recomendado en pantallas (no escalar más de 2×):
// Header/NavBar: 36×36 dp
// Splash center:  120×120 dp (sobre fondo #060A13)
// Login screen:   100×100 dp
```

### 7.2 Assets de Expo (instrucción para el implementador)

> ⚠️ El logo de 225×225 px NO es suficiente para app-icon (1024×1024) ni splash. El implementador debe crear manualmente los siguientes assets antes de `eas build`:

| Asset | Tamaño requerido | Procedimiento |
|-------|-----------------|--------------|
| `assets/icon.png` | 1024×1024 px | Centrar `carslogo.jpg` sobre fondo `#060A13` con cualquier editor de imágenes. Dejar padding mínimo del 15% en cada lado. |
| `assets/splash.png` | 1284×2778 px (o 1080×1920 mínimo) | Mismo fondo `#060A13`; logo centrado al 25% del ancho. |
| `assets/adaptive-icon.png` | 1024×1024 px | Logo centrado con padding del 20% (Android adaptive icon foreground). |

**Configuración en `app.json`:**
```json
{
  "expo": {
    "icon": "./assets/icon.png",
    "splash": {
      "image": "./assets/splash.png",
      "backgroundColor": "#060A13",
      "resizeMode": "contain"
    },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/adaptive-icon.png",
        "backgroundColor": "#060A13"
      }
    }
  }
}
```

---

## 8. Componentes base — referencia de estilos

### 8.1 Botón primario

```ts
const btnPrimary = {
  backgroundColor: Colors.gold,       // #D4A017
  borderRadius:    Radius.md,          // 12
  paddingVertical: Spacing.md,         // 12
  paddingHorizontal: Spacing.xl,       // 24
  alignItems:      'center' as const,
};
const btnPrimaryText = {
  color:      Colors.bgSection,        // #0A0E17 (texto oscuro sobre dorado)
  fontFamily: Fonts.outfit.bold,
  fontSize:   FontSize.base,           // 14
  fontWeight: '700' as const,
};
```

### 8.2 Botón secundario

```ts
const btnSecondary = {
  backgroundColor: Colors.bgSection,  // #0A0E17
  borderRadius:    Radius.md,
  paddingVertical: Spacing.md,
  paddingHorizontal: Spacing.xl,
  borderWidth:     1,
  borderColor:     Colors.textDark,   // #334155
  alignItems:      'center' as const,
};
const btnSecondaryText = {
  color:      Colors.textLight,        // #CBD5E1
  fontFamily: Fonts.inter.semiBold,
  fontSize:   FontSize.base,
};
```

### 8.3 Input

```ts
const input = {
  backgroundColor: Colors.bgInput,    // #0D1321
  borderRadius:    Radius.md,
  borderWidth:     1,
  borderColor:     Colors.border,     // rgba(255,255,255,0.06)
  paddingVertical: Spacing.md,
  paddingHorizontal: Spacing.lg,
  color:           Colors.textWhite,
  fontFamily:      Fonts.inter.regular,
  fontSize:        FontSize.base,
};
// Estado focused: cambiar borderColor a Colors.borderGold
```

### 8.4 Tarjeta (Card)

```ts
const card = {
  backgroundColor: Colors.bgCard,     // #111827
  borderRadius:    Radius.lg,          // 16
  borderWidth:     1,
  borderColor:     Colors.border,
  padding:         Spacing.lg,
  ...Shadows.card,
};
```

### 8.5 Badge de placa

```ts
const plateBadge = {
  backgroundColor: 'rgba(212, 160, 23, 0.1)',
  borderRadius:    Radius.sm,          // 8
  paddingVertical: 2,
  paddingHorizontal: Spacing.sm,
  borderWidth:     1,
  borderColor:     Colors.borderGold,
};
const plateBadgeText = {
  color:      Colors.gold,
  fontFamily: Fonts.inter.bold,
  fontSize:   FontSize.sm,            // 12
  letterSpacing: 1,
};
```

---

## 9. Barrel export y Estructura de Archivos (T-03.1)

En la tarea **T-03.1 [P0]** se deben crear los siguientes **8 archivos** dentro de `src/theme/`:
1. `src/theme/colors.ts`
2. `src/theme/typography.ts`
3. `src/theme/spacing.ts`
4. `src/theme/radius.ts`
5. `src/theme/shadows.ts`
6. `src/theme/animation.ts`
7. `src/theme/images.ts`
8. `src/theme/index.ts`

```ts
// src/theme/index.ts
export * from './colors';
export * from './typography';
export * from './spacing';
export * from './radius';
export * from './shadows';
export * from './animation';
export * from './images';
```

**Uso en componentes:**
```ts
import { Colors, FontSize, Radius, Spacing, Shadows, Fonts } from '../theme';
```
