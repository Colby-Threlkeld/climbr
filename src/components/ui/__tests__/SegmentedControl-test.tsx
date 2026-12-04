import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ComponentProps } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { SegmentedControl } from '../SegmentedControl';

jest.mock('@/lib/haptics', () => ({ haptics: { tap: jest.fn(), selection: jest.fn() } }));

const options = [
  { value: 'photo', label: 'Route photo' },
  { value: 'video', label: 'Video' },
] as const;

// The liquid lens drags with a GestureDetector, which must sit inside a GestureHandlerRootView
// (the app's root layout provides one; a test has to add its own, as in Slider-test).
const renderControl = (props: Partial<ComponentProps<typeof SegmentedControl>> = {}) =>
  render(
    <GestureHandlerRootView>
      <SegmentedControl
        accessibilityLabel="Capture type"
        options={options}
        value="photo"
        onChange={() => {}}
        {...props}
      />
    </GestureHandlerRootView>,
  );

describe('<SegmentedControl />', () => {
  it('marks the selected segment', async () => {
    await renderControl();
    expect(screen.getByRole('radio', { name: 'Route photo' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Video' })).not.toBeChecked();
  });

  it('calls onChange with the new value, not for the current one', async () => {
    const onChange = jest.fn();
    await renderControl({ onChange });
    await fireEvent.press(screen.getByRole('radio', { name: 'Route photo' }));
    expect(onChange).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByRole('radio', { name: 'Video' }));
    expect(onChange).toHaveBeenCalledWith('video');
  });
});
