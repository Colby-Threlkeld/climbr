import { StyleSheet, View } from 'react-native';
import { useDerivedValue } from 'react-native-reanimated';

import type { Figure as Kind } from '../DemoContext';

import { ClimberArt } from './Climber';
import { FIGURE_HEIGHT, SOLE, standPose } from './stand';

export const FIGURE_W = 72; // px wide at full size, arms down

// The climber standing still, at any small size. Decoration: whatever it stands on has the label.
export function Figure({ height, kind }: { height: number; kind?: Kind }) {
  const pose = useDerivedValue(() => standPose());
  const scale = height / FIGURE_HEIGHT;
  return (
    <View aria-hidden pointerEvents="none" style={{ width: FIGURE_W * scale, height }}>
      <View style={[styles.origin, { transform: [{ scale }] }]}>
        <ClimberArt pose={pose} anchor={FIGURE_HEIGHT - SOLE} reach kind={kind} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // A point, so scaling it grows the climber around the top middle.
  origin: { position: 'absolute', left: '50%', top: 0, width: 0, height: 0 },
});
