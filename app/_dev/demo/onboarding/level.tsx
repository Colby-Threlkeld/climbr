import { router } from 'expo-router';
import { Button, Chip, GRADES, ProgressSteps, SegmentedControl } from '@/components/ui';
import { useDemo } from '@/dev/demo/DemoContext';
import { gyms } from '@/dev/demo/data';
import { DemoScreen } from '@/dev/demo/DemoScreen';
import { ChipRow, Group } from '@/dev/demo/Group';

// Onboarding ②: experience (G10a), hardest recent send V0–V11+ (G10b), home gym (G6).
export default function Level() {
  const { profile, update } = useDemo();
  return (
    <DemoScreen
      title="Your climbing"
      eyebrow="Step 2 of 4"
      footer={
        <Button
          label="Continue"
          disabled={!profile.grade || !profile.gym}
          onPress={() => router.push('/_dev/demo/onboarding/style')}
        />
      }
    >
      <ProgressSteps variant="bar" total={4} current={2} accessibilityLabel="Onboarding" />

      <Group title="How long have you been bouldering?">
        <SegmentedControl
          accessibilityLabel="Experience"
          options={[
            { value: 'new', label: 'Under 1 yr' },
            { value: '1-3y', label: '1–3 yrs' },
            { value: '3y+', label: '3+ yrs' },
          ]}
          value={profile.experience}
          onChange={(experience) => update({ experience })}
        />
      </Group>

      <Group title="Hardest problem you've sent lately" note="So advice fits your level.">
        <ChipRow label="Hardest grade">
          {GRADES.map((g) => (
            <Chip
              key={g}
              label={g}
              selected={profile.grade === g}
              onToggle={() => update({ grade: g })}
            />
          ))}
        </ChipRow>
      </Group>

      <Group title="Home gym" note="Sets the wall height for your scans. Change it any time.">
        <ChipRow label="Home gym">
          {gyms.map((g) => (
            <Chip
              key={g}
              label={g}
              selected={profile.gym === g}
              onToggle={() => update({ gym: g })}
            />
          ))}
        </ChipRow>
      </Group>
    </DemoScreen>
  );
}
