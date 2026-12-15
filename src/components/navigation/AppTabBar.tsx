import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { AppIcon } from '@/components/icons';
import type { AppIconName } from '@/components/icons';
import { colors, fontFamilies, radius, spacing } from '@/theme';

export type AppTabKey = 'home' | 'requests' | 'ask' | 'university' | 'profile';

export const APP_TAB_ITEMS: {
  key: AppTabKey;
  label: string;
  icon: AppIconName;
}[] = [
  { key: 'home', label: 'Home', icon: 'home' },
  { key: 'requests', label: 'Requests', icon: 'requests' },
  { key: 'ask', label: 'Ask', icon: 'ask' },
  { key: 'university', label: 'University', icon: 'university' },
  { key: 'profile', label: 'Profile', icon: 'profile' },
];

type TabBarLikeProps = {
  state: {
    index: number;
    routes: { key: string; name: string }[];
  };
  descriptors: Record<
    string,
    {
      options: {
        title?: string;
        tabBarLabel?: unknown;
      };
    }
  >;
  emitter: {
    emit: (event: {
      type: 'tabPress';
      target: string;
      canPreventDefault: true;
    }) => { defaultPrevented?: boolean };
  };
  navigateToTab: (routeKey: string) => void;
};

function TabItem({
  label,
  icon,
  focused,
  onPress,
}: {
  label: string;
  icon: AppIconName;
  focused: boolean;
  onPress: () => void;
}) {
  const scale = useSharedValue(focused ? 1.06 : 1);

  useEffect(() => {
    scale.value = withTiming(focused ? 1.06 : 1, { duration: 180 });
  }, [focused, scale]);

  const animatedIcon = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: focused }}
      accessibilityLabel={label}
      onPress={onPress}
      style={styles.item}
    >
      <Animated.View style={[styles.iconWrap, focused && styles.iconWrapActive, animatedIcon]}>
        <AppIcon
          name={icon}
          size={23}
          state={focused ? 'active' : 'inactive'}
          strokeWidth={focused ? 2.4 : 2.2}
        />
      </Animated.View>
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.8}
        style={[styles.label, focused && styles.labelActive]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export function AppTabBar({ state, descriptors, emitter, navigateToTab }: TabBarLikeProps) {
  const insets = useSafeAreaInsets();
  const bottomPad = Math.max(insets.bottom, 8);

  return (
    <View style={[styles.bar, { paddingBottom: bottomPad }]}>
      {state.routes.map((route, index) => {
        const focused = state.index === index;
        const item = APP_TAB_ITEMS.find((tab) => tab.key === route.name);
        if (!item) return null;
        const options = descriptors[route.key]?.options;
        const label =
          typeof options?.tabBarLabel === 'string'
            ? options.tabBarLabel
            : options?.title ?? item.label;

        return (
          <TabItem
            key={route.key}
            label={label}
            icon={item.icon}
            focused={focused}
            onPress={() => {
              const event = emitter.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });
              if (!focused && !event.defaultPrevented) {
                navigateToTab(route.key);
              }
            }}
          />
        );
      })}
    </View>
  );
}

export function StandaloneTabBar({
  active,
  onPress,
}: {
  active: AppTabKey;
  onPress: (key: AppTabKey) => void;
}) {
  const insets = useSafeAreaInsets();
  const bottomPad = Math.max(insets.bottom, spacing.sm);

  return (
    <View style={[styles.bar, { paddingBottom: bottomPad }]}>
      {APP_TAB_ITEMS.map((tab) => (
        <TabItem
          key={tab.key}
          label={tab.label}
          icon={tab.icon}
          focused={tab.key === active}
          onPress={() => onPress(tab.key)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.tab.background,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 8,
    paddingHorizontal: 4,
    shadowColor: '#101A3A',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 12,
  },
  item: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: 2,
    gap: 3,
  },
  iconWrap: {
    width: 48,
    height: 34,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapActive: {
    backgroundColor: colors.tab.activeBg,
  },
  label: {
    fontFamily: fontFamilies.semibold,
    fontSize: 10,
    lineHeight: 13,
    color: colors.tab.inactive,
    textAlign: 'center',
    width: '100%',
    paddingHorizontal: 2,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  labelActive: {
    color: colors.tab.active,
  },
});
