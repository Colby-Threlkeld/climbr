import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { GlassLayer, Icon, PressableScale, Text } from '@/components/ui';
import { brand, liquid, radii, tileColors, touch } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

import { useCrew } from './CrewContext';
import { findClimber } from './state';

// Your crew, follow requests and finding climbers, behind one header button (decision D25).
// It used to be a strip of avatars and a requests card at the top of the feed, which made
// Crew busy before you'd seen a single climb. A red count shows when someone is waiting.
export function CrewButton() {
  const { state } = useCrew();
  const { scheme } = useTheme();
  const waiting = state.requests.filter((id) => findClimber(state, id)).length;
  const label = waiting
    ? `Your crew. ${waiting} follow ${waiting === 1 ? 'request' : 'requests'}`
    : 'Your crew and find climbers';

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() =>
        router.push(waiting ? '/_dev/demo/crew/people?show=requests' : '/_dev/demo/crew/people')
      }
      glass
      style={[styles.button, { boxShadow: liquid.lift[scheme] }]}
    >
      <GlassLayer />
      <Icon name="people-outline" size="md" />
      {waiting ? (
        <View aria-hidden style={[styles.badge, { backgroundColor: tileColors.red }]}>
          <Text variant="caption" dense style={styles.count}>
            {waiting}
          </Text>
        </View>
      ) : null}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  button: {
    width: touch.min,
    height: touch.min,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.full,
  },
  badge: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.full,
  },
  count: { color: brand.white, fontWeight: '700' },
});
