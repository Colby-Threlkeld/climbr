import { View } from 'react-native';

import { Button, Sheet, Text } from '@/components/ui';
import { spacing } from '@/theme/tokens';

type ConfirmProps = {
  onClose: () => void;
  message: string;
  action: string;
  onConfirm: () => void;
};

// The inside of an "are you sure?" sheet, on its own so a sheet that's already open can switch
// to it. (iOS can fail to open a second modal while the first one is still closing.)
export function ConfirmBody({ onClose, message, action, onConfirm }: ConfirmProps) {
  return (
    <>
      <Text color="textSecondary">{message}</Text>
      <View style={{ gap: spacing.xs }}>
        <Button
          label={action}
          variant="destructive"
          onPress={() => {
            onClose();
            onConfirm();
          }}
        />
        <Button label="Cancel" variant="ghost" onPress={onClose} />
      </View>
    </>
  );
}

// Our own confirmation (never Alert.alert, rule 2).
export function ConfirmSheet({
  visible,
  title,
  ...body
}: ConfirmProps & { visible: boolean; title: string }) {
  return (
    <Sheet visible={visible} onClose={body.onClose} title={title}>
      <ConfirmBody {...body} />
    </Sheet>
  );
}
