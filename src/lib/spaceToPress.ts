import type { KeyDownEvent } from 'react-native';

// Web + fallback. Space should work on checkboxes, radios, switches and tabs, not only on
// buttons, but react-native-web only lets it press buttons. Phones do this themselves
// (spaceToPress.native.ts).
const roles = ['checkbox', 'radio', 'switch', 'tab'];

export function spaceToPress(e: KeyDownEvent, role: string | undefined, press: () => void): void {
  const { key, repeat } = e.nativeEvent as { key?: string; repeat?: boolean };
  if (key !== ' ' || !role || !roles.includes(role)) return;
  e.preventDefault(); // or the page scrolls too
  if (!repeat) press(); // holding it down counts once
}
