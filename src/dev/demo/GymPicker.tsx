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
}: {
  visible: boolean;
  onClose: () => void;
  title?: string;
}) {
  const { profile, update } = useDemo();
  return (
    <Sheet visible={visible} onClose={onClose} title={title}>
      <View role="radiogroup" aria-label="Gym">
        <ListSection>
          {firstGyms(gymDirectory, profile.gym).map(({ name, area }) => (
            <ListRow
              key={name}
              label={name}
              detail={area}
              leading={<GymLogo gym={name} size={touch.min} />}
              choice={{ role: 'radio', on: profile.gym === name }}
              onPress={() => {
                update({ gym: name });
                onClose();
              }}
            />
          ))}
        </ListSection>
      </View>
    </Sheet>
  );
}
