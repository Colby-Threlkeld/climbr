import { useSyncExternalStore } from 'react';

import type { ColorScheme } from './tokens';

// A manual light/dark choice that beats the device setting; null = follow the device.
// Why not React Native's Appearance.setColorScheme: react-native-web doesn't have it.
// Why a small store and not a context: the root layout (status bar, toasts) sits above any
// provider a screen could add, and it has to change too. In memory only, never saved.
let override: ColorScheme | null = null;
const listeners = new Set<() => void>();

export function setSchemeOverride(next: ColorScheme | null) {
  if (next === override) return;
  override = next;
  listeners.forEach((notify) => notify());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const getOverride = () => override;

export function useSchemeOverride(): ColorScheme | null {
  // Third argument: what static web rendering uses, where there is no choice yet.
  return useSyncExternalStore(subscribe, getOverride, () => null);
}
