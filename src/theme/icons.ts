export const iconSizes = {
  sm: 16,
  md: 22,
  lg: 28,
  feature: 40,
} as const;

export const iconStroke = {
  default: 2,
  active: 2.25,
  emphasis: 2.4,
} as const;

export type IconSizeToken = keyof typeof iconSizes;

export function resolveIconSize(size: IconSizeToken | number = 'md'): number {
  return typeof size === 'number' ? size : iconSizes[size];
}
