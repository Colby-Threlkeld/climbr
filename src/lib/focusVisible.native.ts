// Native: touch never moves focus, so any focus comes from a hardware keyboard or switch
// control, and it should always show a ring.
export function isFocusVisible(): boolean {
  return true;
}
