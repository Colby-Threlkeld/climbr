import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button, Chip, Material, Slider, Text } from '@/components/ui';
import {
  EmptyPanel,
  ErrorPanel,
  LoadingPanel,
  LowConfidencePanel,
  StatePicker,
  useAiState,
} from '@/dev/demo/AiStates';
import { holdColors, holds, type HoldColor } from '@/dev/demo/data';
import { DemoScreen } from '@/dev/demo/DemoScreen';
import { ChipRow, Group } from '@/dev/demo/Group';
import { HoldPicker } from '@/dev/demo/HoldPicker';
import { HoldOutlines, WallPhoto } from '@/dev/demo/Overlays';
import { radii, spacing } from '@/theme/tokens';

const stages = [
  { key: 'upload', label: 'Uploading photo' },
  { key: 'holds', label: 'Finding holds' },
] as const;

const MIN_HOLDS = 2; // a problem needs a start and a finish
const idsOf = (color: HoldColor) =>
  new Set(holds.filter((h) => h.color === color).map((h) => h.id));

// Screen 9: holds detected → pick the route by color → scale check (route-reader.md 2–4).
// Starts in Loading so the "results appear piece by piece" order is visible.
export default function Holds() {
  const [state, setState] = useAiState('loading');
  const [color, setColor] = useState<HoldColor>('yellow');
  const [wallM, setWallM] = useState(4.2);
  const [selected, setSelected] = useState(() => idsOf('yellow'));
  const toggle = (id: string) =>
    setSelected((before) => {
      const next = new Set(before);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  const retake = () => router.replace('/_dev/demo/capture');
  const ready = state === 'ready';

  return (
    <DemoScreen
      title="Pick your problem"
      subtitle="Route Reader"
      headerRight={<StatePicker value={state} onChange={setState} />}
      footer={
        ready ? (
          <Button
            label="Suggest beta"
            disabled={selected.size < MIN_HOLDS}
            onPress={() => router.push('/_dev/demo/route/beta')}
          />
        ) : undefined
      }
    >
      {state === 'loading' ? (
        <>
          <WallPhoto label="Your wall photo, holds still being found" />
          <LoadingPanel
            stages={stages}
            hint="Usually under 5 seconds."
            onDone={() => setState('ready')}
          />
        </>
      ) : null}

      {state === 'low' ? (
        <>
          <WallPhoto label="Your wall photo with a few holds outlined">
            <HoldOutlines holds={holds.slice(0, 6)} selected={new Set()} />
          </WallPhoto>
          <LowConfidencePanel
            message="We couldn't see the whole wall. Try stepping back so the floor and the top hold are both in frame?"
            primary={{ label: 'Retake photo', onPress: retake }}
            secondary={{ label: 'Use it anyway', onPress: () => setState('ready') }}
          />
        </>
      ) : null}

      {state === 'error' ? (
        <ErrorPanel
          message="The photo didn't upload. Check your connection; your photo is still on this phone."
          onRetry={() => setState('loading')}
        />
      ) : null}

      {state === 'empty' ? (
        <EmptyPanel
          icon="scan-outline"
          title="No holds found"
          message="We couldn't find climbing holds in this photo. Face the wall straight on and try again."
          action={{ label: 'Retake photo', onPress: retake }}
        />
      ) : null}

      {ready ? (
        <>
          <View>
            <WallPhoto
              label={`Wall photo with ${holds.length} holds outlined, ${selected.size} in your problem`}
            >
              <HoldOutlines holds={holds} selected={selected} />
              <Material variant="regular" style={styles.count}>
                <Text variant="footnote">
                  {selected.size} of {holds.length} holds
                </Text>
              </Material>
            </WallPhoto>
            <HoldPicker holds={holds} selected={selected} onToggle={toggle} />
          </View>

          <Group
            title="Which color is your problem?"
            note="Then tap any hold on the photo to add or remove it."
          >
            <ChipRow label="Hold color" single>
              {holdColors.map((c) => (
                <Chip
                  key={c.value}
                  label={c.label}
                  selected={color === c.value}
                  onToggle={() => {
                    setColor(c.value);
                    setSelected(idsOf(c.value));
                  }}
                  single
                />
              ))}
            </ChipRow>
          </Group>

          <Group
            title={`Wall height · ${wallM.toFixed(1)} m`}
            note="Tells us how big the holds are in real life. Is this about right?"
          >
            <Slider
              value={wallM}
              min={3}
              max={5.5}
              step={0.1}
              onChange={setWallM}
              accessibilityLabel="Wall height"
              formatValue={(v) => `${v.toFixed(1)} meters`}
            />
          </Group>
        </>
      ) : null}
    </DemoScreen>
  );
}

const styles = StyleSheet.create({
  count: {
    position: 'absolute',
    top: spacing.sm,
    left: spacing.sm,
    borderRadius: radii.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
  },
});
