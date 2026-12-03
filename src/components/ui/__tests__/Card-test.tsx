import { render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import { colors } from '@/theme/tokens';

import { Card } from '../Card';
import { ListRow, ListSection } from '../List';
import { Text } from '../Text';

const panelColor = () =>
  StyleSheet.flatten(screen.getByTestId('panel', { includeHiddenElements: true }).props.style)
    .backgroundColor;

// Cards and lists hold content, so the mountains must never show through them (D7).
describe('content boxes are solid', () => {
  it('Card', async () => {
    await render(
      <Card>
        <Text>Inside</Text>
      </Card>,
    );
    expect(screen.getByText('Inside')).toBeTruthy();
    expect(panelColor()).toBe(colors.light.surface);
  });

  it('ListSection', async () => {
    await render(
      <ListSection>
        <ListRow label="Home gym" />
      </ListSection>,
    );
    expect(panelColor()).toBe(colors.light.surface);
  });
});
