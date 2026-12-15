import React from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import { colors, iconStroke, resolveIconSize, type IconSizeToken } from '@/theme';
import { IconContainer, type IconContainerTone } from './IconContainer';
import { APP_ICONS, type AppIconName, type IconState } from './iconMappings';

type Props = {
  name: AppIconName;
  size?: IconSizeToken | number;
  color?: string;
  strokeWidth?: number;
  state?: IconState;
  active?: boolean;
  filled?: boolean;
  container?: boolean;
  containerSize?: number;
  containerTone?: IconContainerTone;
  style?: ViewStyle;
  accessibilityLabel?: string;
};

const STATE_COLOR: Record<IconState, string> = {
  default: colors.brand.navy,
  active: colors.icon.active,
  inactive: colors.icon.inactive,
  onBlue: colors.icon.onBlue,
  success: colors.icon.success,
  warning: colors.icon.warning,
  error: colors.icon.error,
};

export function AppIcon({
  name,
  size = 'md',
  color,
  strokeWidth,
  state,
  active,
  filled = false,
  container = false,
  containerSize,
  containerTone,
  style,
  accessibilityLabel,
}: Props) {
  const resolvedState: IconState = state ?? (active ? 'active' : 'default');
  const iconSize = resolveIconSize(size);
  const tint = color ?? STATE_COLOR[resolvedState];
  const stroke =
    strokeWidth ??
    (resolvedState === 'active' || active ? iconStroke.active : iconStroke.default);
  const Icon = APP_ICONS[name];

  const icon = (
    <Icon
      size={iconSize}
      color={tint}
      strokeWidth={stroke}
      fill={filled ? tint : 'transparent'}
      accessibilityLabel={accessibilityLabel}
    />
  );

  if (!container) {
    return <View style={[styles.wrap, style]}>{icon}</View>;
  }

  const box = containerSize ?? Math.max(iconSize + 16, 36);
  return (
    <IconContainer
      size={box}
      tone={containerTone ?? (resolvedState === 'active' || active ? 'active' : 'light')}
      style={style}
    >
      {icon}
    </IconContainer>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
