import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  Easing,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

import { motion, radii, withAlpha } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

import { Climber } from './Climber';
import { ChalkBurst, RouteHold, TopTag } from './ClimbWall';
import { holdY } from './pose';

const TOP = 3; // the finish jug; two route holds show under it
const HOLDS = [TOP - 2, TOP - 1, TOP];
const HEADROOM = 46; // px of wall above the jug
const WALL_W = 210; // px: a slice of wall, narrower than the screen, so the sky shows round it

// Sign-in's picture (D39, replaces the holo grade cards, which were shinier than the pastel
// page around them): a slice of white wall on the sky and your climber matched on the finish
// jug, the moment the whole app is about. The same pen art as Welcome. One chalk puff when it
// appears, then it's still.
export function TopOutScene({ height = 236 }: { height?: number }) {
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  const progress = useSharedValue(TOP);
  const match = useSharedValue(1);
  const breath = useSharedValue(0);
  const burst = useSharedValue(0);

  useEffect(() => {
    if (reduced) return;
    burst.set(
      withDelay(
        motion.screen,
        withTiming(1, { duration: motion.avatarMove, easing: Easing.bezier(0.23, 1, 0.32, 1) }),
      ),
    );
  }, [reduced, burst]);

  return (
    <View aria-hidden style={[styles.scene, { height }]}>
      <View
        style={[
          styles.wall,
          {
            width: WALL_W,
            // A solid panel, so it may fade (only glass can't): the wall melts into the sky
            // instead of ending in a hard cut.
            backgroundImage: `linear-gradient(180deg, ${colors.surface} 62%, ${withAlpha(colors.surface, 0)})`,
          },
        ]}
      />
      {/* Wall space: y up from hold 0, flipped by drawing at -y. */}
      <View style={[styles.camera, { top: holdY(TOP) + HEADROOM }]}>
        {HOLDS.map((k) => (
          <RouteHold key={k} k={k} jug={k === TOP} next={false} chalked anchor={0} />
        ))}
        <TopTag anchor={0} top={TOP} />
        <ChalkBurst burst={burst} anchor={0} top={TOP} />
        <Climber progress={progress} match={match} breath={breath} top={TOP} anchor={0} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  scene: { alignSelf: 'stretch', alignItems: 'center', overflow: 'hidden' },
  wall: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    borderTopLeftRadius: radii.card,
    borderTopRightRadius: radii.card,
    borderCurve: 'continuous',
  },
  camera: { position: 'absolute', left: '50%', width: 0, height: 0 },
});
