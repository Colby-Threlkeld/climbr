import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Button, ProgressSteps, SegmentedControl, Slider, Text } from '@/components/ui';
import { useDemo } from '@/dev/demo/DemoContext';
import { DemoScreen } from '@/dev/demo/DemoScreen';
import { formatLength } from '@/dev/demo/format';
import { ReachFigure } from '@/dev/demo/ReachFigure';
import { spacing } from '@/theme/tokens';

// Onboarding ①: height (required) + wingspan (type it in / skip) with a live reach preview.
// Sliders instead of free text: quicker one-handed, and they can't produce an invalid number.
// Stored in cm whatever the units (rule 14); the photo estimate lives in Profile (C11).
export default function Body() {
  const { profile, update } = useDemo();
  const skipped = profile.wingspanCm === null;
  const wingspan = profile.wingspanCm ?? profile.heightCm;
  const fmt = (cm: number) => formatLength(cm, profile.units);

  return (
    <DemoScreen
      title="Your reach"
      eyebrow="Step 1 of 4"
      footer={
        <Button label="Continue" onPress={() => router.push('/_dev/demo/onboarding/level')} />
      }
    >
      <ProgressSteps variant="bar" total={4} current={1} accessibilityLabel="Onboarding" />
      <Text variant="body" color="textSecondary">
        Beta depends on reach. We use these to size your avatar and pick moves you can make.
      </Text>

      <ReachFigure heightCm={profile.heightCm} wingspanCm={wingspan} units={profile.units} />

      <SegmentedControl
        accessibilityLabel="Units"
        options={[
          { value: 'metric', label: 'cm' },
          { value: 'imperial', label: 'ft / in' },
        ]}
        value={profile.units}
        onChange={(units) => update({ units })}
      />

      <View style={styles.field}>
        <Text variant="headline">Height · {fmt(profile.heightCm)}</Text>
        <Slider
          value={profile.heightCm}
          min={130}
          max={210}
          onChange={(heightCm) => update({ heightCm })}
          accessibilityLabel="Height"
          formatValue={fmt}
        />
      </View>

      <View style={styles.field}>
        <Text variant="headline">Wingspan</Text>
        <SegmentedControl
          accessibilityLabel="Wingspan"
          options={[
            { value: 'type', label: 'Type it in' },
            { value: 'skip', label: 'Skip' },
          ]}
          value={skipped ? 'skip' : 'type'}
          onChange={(v) => update({ wingspanCm: v === 'skip' ? null : profile.heightCm })}
        />
        {skipped ? (
          <Text variant="subhead" color="textSecondary">
            We&apos;ll assume your wingspan equals your height. You can add it later in Profile, or
            estimate it from a photo.
          </Text>
        ) : (
          <>
            <Text variant="numeric">{fmt(wingspan)}</Text>
            <Slider
              value={wingspan}
              min={120}
              max={230}
              onChange={(wingspanCm) => update({ wingspanCm })}
              accessibilityLabel="Wingspan"
              formatValue={fmt}
            />
            <Text variant="footnote" color="textSecondary">
              Fingertip to fingertip with your arms straight out. A tape measure and a wall take 10
              seconds.
            </Text>
          </>
        )}
      </View>
    </DemoScreen>
  );
}

const styles = StyleSheet.create({ field: { gap: spacing.sm } });
