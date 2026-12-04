import { View } from 'react-native';

import { ListRow, ListSection, Sheet } from '@/components/ui';
import { touch } from '@/theme/tokens';

import { firstGyms } from './climb/answers/Choices';
import { gymDirectory } from './data';
import { useDemo } from './DemoContext';
import { GymLogo } from './GymLogo';

// A quick switch between a few gyms, each with its logo. Full search is in onboarding.
export function GymPicker({
  visible,
  onClose,
  title = 'Where are you climbing?',
  value,
  onPick,
}: {
  visible: boolean;
  onClose: () => void;
  title?: string;
  // Optional: pick for something else (a post) instead of changing the home gym.
  value?: string | null;
  onPick?: (gym: string) => void;
}) {
  const { profile, update } = useDemo();
  const current = value === undefined ? profile.gym : value;
  return (
    <Sheet visible={visible} onClose={onClose} title={title}>
      <View role="radiogroup" aria-label="Gym">
        <ListSection>
          {firstGyms(gymDirectory, current).map(({ name, area }) => (
            <ListRow
              key={name}
              label={name}
              detail={area}
              leading={<GymLogo gym={name} size={touch.min} />}
              choice={{ role: 'radio', on: current === name }}
              onPress={() => {
                if (onPick) onPick(name);
                else update({ gym: name });
                onClose();
              }}
            />
          ))}
        </ListSection>
      </View>
    </Sheet>
  );
}
