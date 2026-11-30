import { StyleSheet, View } from 'react-native';

import { liquid, radii, withAlpha } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

import { Material } from './Material';

// The glass behind a control's label. Put it first inside a PressableScale (with `glass`) so
// the label sits on top. Tones:
//   clear    - see-through control glass (secondary buttons, chips, answer rows, nav buttons)
//   selected - clear glass with a blue wash and blue edge: a chosen chip or answer
//   lens     - the see-through oval that marks a choice ON glass (segment, active tab). Only a
//              shade: a second pane of glass here would stack up and look opaque.
export type GlassTone = 'clear' | 'selected' | 'lens';

export function GlassLayer({
  tone = 'clear',
  radius = radii.full,
}: {
  tone?: GlassTone;
  radius?: number;
}) {
  const { scheme } = useTheme();
  const shape = [StyleSheet.absoluteFill, { borderRadius: radius }];
  const shade = tone === 'lens' ? liquid.lens[scheme] : liquid.selected.wash[scheme];
  return (
    <>
      {tone === 'lens' ? null : (
        // Material needs the radius itself, not just the parent, or web blur corners square off.
        <Material pointerEvents="none" variant="thin" style={shape} />
      )}
      {tone === 'clear' ? null : (
        <View
          pointerEvents="none"
          style={[
            shape,
            { backgroundColor: withAlpha(shade.color, shade.alpha) },
            tone === 'selected' && { boxShadow: liquid.selected.ring[scheme] },
          ]}
        />
      )}
    </>
  );
}
