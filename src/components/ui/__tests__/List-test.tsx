import { fireEvent, render, screen } from '@testing-library/react-native';

import { ListRow, ListSection } from '../List';

describe('<ListRow />', () => {
  it('checkbox rows announce their state and toggle on press', async () => {
    const onPress = jest.fn();
    await render(
      <ListSection>
        <ListRow label="I agree" choice={{ role: 'checkbox', on: true }} onPress={onPress} />
      </ListSection>,
    );
    const row = screen.getByRole('checkbox', { name: 'I agree' });
    expect(row).toBeChecked();
    await fireEvent.press(row);
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('radio rows and links use their own roles; plain rows are buttons', async () => {
    await render(
      <ListSection>
        <ListRow label="Ready" choice={{ role: 'radio', on: false }} onPress={() => {}} />
        <ListRow label="Terms" link="external" onPress={() => {}} />
        <ListRow label="Feedback" onPress={() => {}} />
      </ListSection>,
    );
    expect(screen.getByRole('radio', { name: 'Ready' })).not.toBeChecked();
    expect(screen.getByRole('link', { name: 'Terms' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Feedback' })).toBeTruthy();
  });
});
