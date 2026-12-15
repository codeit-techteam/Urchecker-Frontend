/**
 * Bottom navigation is provided by Expo Router tabs in `app/(tabs)/_layout.tsx`.
 * This module documents the five destinations required by the Section 2 wireframe
 * and re-exports the shared tab metadata used by the custom tab bar.
 */
export { APP_TAB_ITEMS as BOTTOM_NAV_ITEMS } from './AppTabBar';
export type { AppTabKey as BottomNavKey } from './AppTabBar';
