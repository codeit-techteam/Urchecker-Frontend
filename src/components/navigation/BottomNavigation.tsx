/**
 * Bottom navigation is provided by Expo Router tabs in `app/(tabs)/_layout.tsx`.
 * This module documents the five destinations required by the Section 2 wireframe
 * and can be reused if a custom tab bar is needed outside the tabs navigator.
 */
export const BOTTOM_NAV_ITEMS = [
  { key: 'home', label: 'HOME', href: '/(tabs)/home' },
  { key: 'requests', label: 'REQUESTS', href: '/(tabs)/requests' },
  { key: 'ask', label: 'ASK', href: '/(tabs)/ask' },
  { key: 'university', label: 'UNIVERSITY', href: '/(tabs)/university' },
  { key: 'profile', label: 'PROFILE', href: '/(tabs)/profile' },
] as const;

export type BottomNavKey = (typeof BOTTOM_NAV_ITEMS)[number]['key'];
