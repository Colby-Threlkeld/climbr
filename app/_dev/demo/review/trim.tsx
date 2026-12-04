import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { Button, GlassBackdrop, ListRow, ListSection, Material, Text } from '@/components/ui';
import { MAX_RECORD_S } from '@/dev/demo/camera';
import { DemoScreen } from '@/dev/demo/DemoScreen';
import { FilmTrim, frameAt, type Side } from '@/dev/demo/FilmTrim';
import { formatTimestamp } from '@/dev/demo/format';
import { Group } from '@/dev/demo/Group';
import { PhotoCrop } from '@/dev/demo/PhotoCrop';
import { clipLength, MAX_TRIM_S } from '@/dev/demo/trim';
import { radii, spacing } from '@/theme/tokens';

const SAMPLE_S = 34; // how long the sample clip is
const LEAD = { in: 3, out: 5 }; // the sample starts with this much already cut from each end
const PREVIEW_ZOOM = 1.7;
const PREVIEW_SHARE = 0.36; // of the screen's height, so the filmstrip fits under it

// Screen 12: trim to the climb (metadata, not re-encoding) and optionally link the route scan.
export default function Trim() {
  const params = useLocalSearchParams<{ length?: string }>();
  const clip = clipLength(params.length, SAMPLE_S, MAX_RECORD_S);
  const isSample = clip === SAMPLE_S;
  const [start, setStart] = useState(isSample ? LEAD.in : 0);
  const [end, setEnd] = useState(isSample ? SAMPLE_S - LEAD.out : Math.min(clip, MAX_TRIM_S));
  // The picture shows the end you moved last, so you can see exactly where the cut is.
  const [side, setSide] = useState<Side>('start');
  const [linked, setLinked] = useState(true);
  const [box, setBox] = useState({ width: 0, height: 0 });
  const at = side === 'start' ? start : end;
  const previewHeight = useWindowDimensions().height * PREVIEW_SHARE;

  return (
    <DemoScreen
      title="Trim your climb"
      footer={
        <Button label="Analyze climb" onPress={() => router.push('/_dev/demo/review/processing')} />
      }
    >
      <View style={styles.editor}>
        <GlassBackdrop
          accessible
          role="img"
          aria-label={`Sample video at ${formatTimestamp(at)}`}
          onLayout={(e) => setBox(e.nativeEvent.layout)}
          style={[styles.preview, { height: previewHeight }]}
        >
          <PhotoCrop crop={frameAt(at, clip, PREVIEW_ZOOM)} width={box.width} height={box.height} />
          <Material variant="regular" style={styles.time}>
            <Text variant="numeric">{formatTimestamp(at)}</Text>
          </Material>
        </GlassBackdrop>
        <FilmTrim
          start={start}
          end={end}
          length={clip}
          onChange={(which, seconds) => {
            setSide(which);
            if (which === 'start') setStart(seconds);
            else setEnd(seconds);
          }}
        />
        <View>
          <Text variant="title2" aria-live="polite" style={styles.numbers}>
            {formatTimestamp(end - start)} selected
          </Text>
          <Text variant="subhead" color="textSecondary">
            From your first move to the top, or your fall. Up to 1 minute.
          </Text>
        </View>
      </View>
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
  editor: { gap: spacing.sm },
  preview: { borderRadius: radii.hero, overflow: 'hidden' },
  numbers: { fontVariant: ['tabular-nums'] },
  time: {
    position: 'absolute',
    bottom: spacing.sm,
    left: spacing.sm,
    borderRadius: radii.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
  },
});
