import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { Button, ListRow, ListSection, Material, Slider, Text } from '@/components/ui';
import { DemoScreen } from '@/dev/demo/DemoScreen';
import { formatTimestamp } from '@/dev/demo/format';
import { Group } from '@/dev/demo/Group';
import { WallPhoto } from '@/dev/demo/Overlays';
import { radii, spacing } from '@/theme/tokens';

const CLIP_S = 34; // length of the sample attempt
const MAX_TRIM_S = 60; // decision G7: analyzed range ≤ 60 s

// Screen 12: trim to the climb (metadata, not re-encoding) and optionally link the route scan.
export default function Trim() {
  const [start, setStart] = useState(3);
  const [end, setEnd] = useState(29);
  const [linked, setLinked] = useState(true);
  const length = end - start;

  return (
    <DemoScreen
      title="Trim your climb"
      subtitle="Technique Review"
      footer={
        <Button
          label="Analyze climb"
          disabled={length <= 0 || length > MAX_TRIM_S}
          onPress={() => router.push('/_dev/demo/review/processing')}
        />
      }
    >
      <WallPhoto label="Your video, paused at the trim start">
        <Material variant="regular" style={styles.time}>
          <Text variant="numeric">
            {formatTimestamp(start)} – {formatTimestamp(end)}
          </Text>
        </Material>
      </WallPhoto>
      <Text variant="body" color="textSecondary">
        Cut it to just your attempt: from leaving the ground to the top or your fall. The selection
        is {formatTimestamp(Math.max(length, 0))} long.
      </Text>
      <Group title={`Start · ${formatTimestamp(start)}`}>
        <Slider
          value={start}
          min={0}
          max={CLIP_S}
          onChange={(v) => setStart(Math.min(v, end - 1))}
          accessibilityLabel="Trim start"
          formatValue={(v) => `${v} seconds`}
        />
      </Group>
      <Group title={`End · ${formatTimestamp(end)}`}>
        <Slider
          value={end}
          min={0}
          max={CLIP_S}
          onChange={(v) => setEnd(Math.max(v, start + 1))}
          accessibilityLabel="Trim end"
          formatValue={(v) => `${v} seconds`}
        />
      </Group>
      <Group
        title="Compare with suggested beta"
        note="Link this video to the route you scanned, and feedback can point at specific moves."
      >
        <ListSection>
          <ListRow
            label="Yellow problem"
            detail="V4 · yesterday"
            choice={{ role: 'checkbox', on: linked }}
            accessibilityLabel="Link to yellow problem, V4, yesterday"
            onPress={() => setLinked(!linked)}
          />
        </ListSection>
      </Group>
    </DemoScreen>
  );
}

const styles = StyleSheet.create({
  time: {
    position: 'absolute',
    bottom: spacing.sm,
    left: spacing.sm,
    borderRadius: radii.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
  },
});
