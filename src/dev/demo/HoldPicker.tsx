import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { GestureDetector, useTapGesture } from 'react-native-gesture-handler';
import { scheduleOnRN } from 'react-native-worklets';

import { haptics } from '@/lib/haptics';
import { isFocusVisible } from '@/lib/focusVisible';
import { spaceToPress } from '@/lib/spaceToPress';
import { borderWidth, overlay, radii, size } from '@/theme/tokens';

import type { Hold } from './data';
import { holdRect, nearestHold, type Box } from './nearestHold';

// Makes the holds on a WallPhoto tappable. It goes over the photo, not in it, because the photo
// is one image to screen readers. A tap picks the nearest hold. Keyboards and screen readers get
// a checkbox on each one.
export function HoldPicker({
  holds,
  selected,
  onToggle,
}: {
  holds: readonly Hold[];
  selected: ReadonlySet<string>;
  onToggle: (id: string) => void;
}) {
  const [box, setBox] = useState<Box | null>(null);
  const [focused, setFocused] = useState<string | null>(null);
  const toggle = (id: string) => {
    haptics.selection();
    onToggle(id);
  };
  const tapAt = (x: number, y: number) => {
    const hold = box && nearestHold(holds, { x, y }, box);
    if (hold) toggle(hold.id);
  };
  const tap = useTapGesture({
    onActivate: (e) => {
      'worklet';
      scheduleOnRN(tapAt, e.x, e.y);
    },
  });

  return (
    <GestureDetector gesture={tap} touchAction="pan-y">
      <View
        role="group"
        aria-label="Holds"
        onLayout={(e) => setBox(e.nativeEvent.layout)}
        style={StyleSheet.absoluteFill}
      >
        {box
          ? holds.map((hold, i) => (
              <Pressable
                key={hold.id}
                role="checkbox"
                aria-checked={selected.has(hold.id)}
                aria-label={`Hold ${i + 1}, ${hold.color}`}
                onPress={() => toggle(hold.id)}
                onKeyDown={(e) => spaceToPress(e, 'checkbox', () => toggle(hold.id))}
                onFocus={() => setFocused(isFocusVisible() ? hold.id : null)}
                onBlur={() => setFocused(null)}
                style={[styles.hold, holdRect(hold, box), focused === hold.id && styles.focused]}
              />
            ))
          : null}
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  // Fingers use the tap above. Without this, one tap would count twice.
  hold: { position: 'absolute', pointerEvents: 'none', borderRadius: radii.tag },
  // Ink with a white halo, because the photo can be any color.
  focused: {
    outlineColor: overlay.outline,
    outlineWidth: borderWidth.thick,
    outlineStyle: 'solid',
    outlineOffset: size.focusRingOffset,
    boxShadow: `0px 0px 0px ${borderWidth.thick * 3}px ${overlay.holdOutline.color}`,
  },
});
