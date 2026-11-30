import { fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import { haptics } from '@/lib/haptics';
import { contrastRatio, hexToRgb } from '@/theme/contrast';
import { brand, colors, prominent, touch } from '@/theme/tokens';

import { Button } from '../Button';

jest.mock('@/lib/haptics', () => ({ haptics: { tap: jest.fn(), selection: jest.fn() } }));
// Glass path (not the Reduce Transparency fallback), so the tint layers are inspectable.
jest.mock('@/lib/useReduceTransparency', () => ({ useReduceTransparency: () => false }));
// …and the frosted-blur path (an iPhone without Liquid Glass), which draws its own tint layer.
jest.mock('expo-glass-effect', () => ({
  GlassView: () => null,
  isGlassEffectAPIAvailable: () => false,
  isLiquidGlassAvailable: () => false,
}));

describe('<Button />', () => {
  beforeEach(() => jest.clearAllMocks());

  it('never drops under the 48 pt touch minimum (C5); primary is the 56 pt lit capsule', async () => {
    await render(
      <>
        <Button label="Save" onPress={() => {}} />
        <Button label="Back" variant="secondary" onPress={() => {}} />
      </>,
    );
    const height = (name: string) =>
      StyleSheet.flatten(screen.getByRole('button', { name }).props.style).minHeight;
    expect(height('Save')).toBe(prominent.height);
    expect(height('Back')).toBe(touch.min);
    expect(prominent.height).toBeGreaterThanOrEqual(touch.min);
  });

  it('calls onPress and fires a haptic', async () => {
    const onPress = jest.fn();
    await render(<Button label="Save" onPress={onPress} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Save' }));
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(haptics.tap).toHaveBeenCalledTimes(1);
  });

  it('ignores presses when disabled', async () => {
    const onPress = jest.fn();
    await render(<Button label="Save" disabled onPress={onPress} />);
    const button = screen.getByRole('button', { name: 'Save' });
    await fireEvent.press(button);
    expect(onPress).not.toHaveBeenCalled();
    expect(button).toBeDisabled();
  });

  it('ignores presses and reports busy while loading', async () => {
    const onPress = jest.fn();
    await render(<Button label="Save" loading onPress={onPress} />);
    const button = screen.getByRole('button', { name: 'Save' });
    await fireEvent.press(button);
    expect(onPress).not.toHaveBeenCalled();
    expect(button).toBeBusy();
  });

  it('uses white text on blue for primary (ink on this blue fails contrast)', async () => {
    await render(<Button label="Go" onPress={() => {}} />);
    const textColor = StyleSheet.flatten(screen.getByText('Go').props.style).color;
    expect(textColor).toBe(colors.light.onAccent);
    expect(textColor).toBe(brand.white);
    expect(textColor).not.toBe(brand.ink);
  });

  it('disabled is clear glass with a quiet label, never faded blue', async () => {
    await render(<Button label="Go" disabled onPress={() => {}} />);
    expect(
      StyleSheet.flatten(screen.getByRole('button').props.style).backgroundColor,
    ).toBeUndefined();
    expect(StyleSheet.flatten(screen.getByText('Go').props.style).color).toBe(
      colors.light.textSecondary,
    );
    // Glass is never dimmed with opacity (D1).
    expect(StyleSheet.flatten(screen.getByRole('button').props.style).opacity).toBeUndefined();
  });

  it('icon-only keeps its name and a 48 pt square target', async () => {
    await render(<Button label="Next move" icon="chevron-forward" iconOnly onPress={() => {}} />);
    const button = screen.getByRole('button', { name: 'Next move' });
    expect(screen.queryByText('Next move')).toBeNull();
    expect(StyleSheet.flatten(button.props.style).width).toBe(touch.min);
  });

  it('destructive: red on gray passes AA for its large (20 pt bold) label', async () => {
    await render(<Button label="Delete" variant="destructive" onPress={() => {}} />);
    const label = StyleSheet.flatten(screen.getByText('Delete').props.style);
    expect(label.fontSize).toBeGreaterThanOrEqual(20);
    expect(label.fontWeight).toBe('700');
    for (const c of [colors.light, colors.dark]) {
      expect(contrastRatio(hexToRgb(c.danger), hexToRgb(c.surfaceAlt))).toBeGreaterThanOrEqual(3);
    }
  });

  it('uses a custom accessibility label when given', async () => {
    await render(<Button label="Edit" accessibilityLabel="Edit height" onPress={() => {}} />);
    expect(screen.getByRole('button', { name: 'Edit height' })).toBeTruthy();
  });
});
