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

export const Typography = {
  fonts: Fonts,
  fontSizes: FontSize,
  fontWeights: {
    normal: '400',
    medium: '500',
    semiBold: '600',
    bold: '700',
    extraBold: '800',
  },
  lineHeights: LineHeight,
} as const;
