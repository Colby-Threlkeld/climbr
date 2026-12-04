// Web haptics (D35). Android Chrome has navigator.vibrate. iPhone Safari has no vibration API,
// but since iOS 18 toggling a native `<input type="checkbox" switch>` plays the system's switch
// tick, so on iPhones each "pulse" is one of those ticks (several in a row feel stronger).
// Desktop browsers have neither and stay silent. Every call is fire-and-forget.

type Pattern = number[]; // vibrate pattern: on, off, on, ... in ms

let label: HTMLLabelElement | null = null;
function iosTick() {
  if (typeof document === 'undefined') return;
  if (!label) {
    label = document.createElement('label');
    label.ariaHidden = 'true';
    label.style.display = 'none';
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.setAttribute('switch', '');
    label.appendChild(input);
    document.body.appendChild(label);
  }
  label.click();
}

const canVibrate = () =>
  typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';

function play(pattern: Pattern) {
  try {
    if (canVibrate()) {
      navigator.vibrate(pattern);
      return;
    }
    // iOS: one tick per "on" segment, at the time it would start.
    let at = 0;
    pattern.forEach((ms, i) => {
      if (i % 2 === 0) setTimeout(iosTick, at);
      at += ms;
    });
  } catch {
    // A missed buzz must never break a press.
  }
}

export const haptics = {
  tap(): void {
    play([12]);
  },
  selection(): void {
    play([6]);
  },
  success(): void {
    play([18, 60, 28]);
  },
  heavy(): void {
    play([40]);
  },
  summit(): void {
    play([40, 50, 70, 50, 120, 80, 40]);
  },
};
