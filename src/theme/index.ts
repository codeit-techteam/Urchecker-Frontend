import { colors } from './colors';
import { typography, fontFamilies, fontSizes, fontWeights, lineHeights } from './typography';
import { spacing, radius, shadows } from './spacing';
import { iconSizes, iconStroke, resolveIconSize, type IconSizeToken } from './icons';

export const theme = {
  colors,
  typography,
  fontSizes,
  fontWeights,
  lineHeights,
  spacing,
  radius,
  shadows,
  iconSizes,
  iconStroke,
} as const;

export type Theme = typeof theme;

export {
  colors,
  typography,
  fontFamilies,
  fontSizes,
  fontWeights,
  lineHeights,
  spacing,
  radius,
  shadows,
  iconSizes,
  iconStroke,
  resolveIconSize,
};

export type { IconSizeToken };
