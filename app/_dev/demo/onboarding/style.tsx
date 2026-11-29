import { router } from 'expo-router';

import { Button, Chip, ProgressSteps, SegmentedControl, Text } from '@/components/ui';
import { useDemo, type DemoProfile } from '@/dev/demo/DemoContext';
import { goalOptions, styleOptions } from '@/dev/demo/data';
import { DemoScreen } from '@/dev/demo/DemoScreen';
import { ChipRow, Group } from '@/dev/demo/Group';

type ListKey = 'strengths' | 'weaknesses' | 'goals';

// Onboarding ③ (optional): two chip groups with the same options (G9), goals, dominant hand.
export default function Style() {
  const { profile, update } = useDemo();
  const toggle = (key: ListKey, item: string, on: boolean) =>
    update({
      [key]: on ? [...profile[key], item] : profile[key].filter((x) => x !== item),
    } as Partial<DemoProfile>);
  const next = () => router.push('/_dev/demo/onboarding/optional');

  return (
    <DemoScreen
      title="Your style"
      eyebrow="Step 3 of 4 · optional"
      footer={
        <>
          <Button label="Continue" onPress={next} />
          <Button label="Skip for now" variant="ghost" onPress={next} />
        </>
      }
    >
      <ProgressSteps variant="bar" total={4} current={3} accessibilityLabel="Onboarding" />
      <Text variant="body" color="textSecondary">
        Pick as many as you like. Coaching uses these, e.g. extra slab tips if slab is on your list.
      </Text>
      {(
        [
          ['strengths', "I'm good at", styleOptions],
          ['weaknesses', 'I want to improve', styleOptions],
          ['goals', 'Goals', goalOptions],
        ] as const
      ).map(([key, title, options]) => (
        <Group key={key} title={title}>
          <ChipRow label={title}>
            {options.map((o) => (
              <Chip
                key={o}
                label={o}
                selected={profile[key].includes(o)}
                onToggle={(on) => toggle(key, o, on)}
              />
            ))}
          </ChipRow>
        </Group>
      ))}
      <Group title="Dominant hand">
        <SegmentedControl
          accessibilityLabel="Dominant hand"
          options={[
            { value: 'left', label: 'Left' },
            { value: 'right', label: 'Right' },
            { value: 'unsure', label: 'Not sure' },
          ]}
          value={profile.hand}
          onChange={(hand) => update({ hand })}
        />
      </Group>
    </DemoScreen>
  );
}
