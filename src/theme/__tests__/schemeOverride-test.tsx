import { act, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';

import { setSchemeOverride } from '../schemeOverride';
import { useTheme } from '../useTheme';

function Probe() {
  return <Text>{useTheme().scheme}</Text>;
}

// Jest has no device color scheme, so "follow the device" resolves to light here.
describe('scheme override', () => {
  afterEach(async () => {
    await act(async () => setSchemeOverride(null));
  });

  it('beats the device setting, updates live, and can be cleared', async () => {
    await render(<Probe />);
    expect(screen.getByText('light')).toBeTruthy();
    await act(async () => setSchemeOverride('dark'));
    expect(screen.getByText('dark')).toBeTruthy();
    await act(async () => setSchemeOverride(null));
    expect(screen.getByText('light')).toBeTruthy();
  });
});
