// Web + fallback. Browsers show a focus ring only after keyboard input (CSS :focus-visible),
// but react-native-web reports every focus the same way, including mouse clicks and taps.
// This tracks which kind of input came last so our controls can match :focus-visible.
// Native builds use focusVisible.native.ts (focus there only comes from a keyboard / switch).

let lastInputWasKeyboard = false;
let installed = false;

function install() {
  if (installed || typeof window === 'undefined') return;
  installed = true;
  // Capture phase so we see the event before any control handles it.
  window.addEventListener('keydown', () => (lastInputWasKeyboard = true), true);
  window.addEventListener('pointerdown', () => (lastInputWasKeyboard = false), true);
}

// Call from a control's onFocus: true when this focus should show a ring.
export function isFocusVisible(): boolean {
  install();
  return lastInputWasKeyboard;
}

// Install on import too, so the very first Tab press is seen.
install();
