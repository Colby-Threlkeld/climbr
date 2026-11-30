import { render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import { brand, colors } from '@/theme/tokens';

import { GradeBadge, GRADES } from '../GradeBadge';

describe('<GradeBadge />', () => {
  it('covers V0–V10 plus V11+ (decision G10b)', () => {
    expect(GRADES).toHaveLength(12);
    expect(GRADES[0]).toBe('V0');
    expect(GRADES[GRADES.length - 1]).toBe('V11+');
  });

  it('reads the grade to screen readers', async () => {
    await render(<GradeBadge grade="V4" />);
    expect(screen.getByLabelText('Grade V4')).toBeTruthy();
    expect(screen.getByText('V4')).toBeTruthy();
  });

  it('has a designed empty state when no grade is set', async () => {
    await render(<GradeBadge grade={null} />);
    expect(screen.getByLabelText('Grade not set')).toBeTruthy();
    expect(screen.getByText('V?')).toBeTruthy();
  });

  it('never uses orange text', async () => {
    await render(<GradeBadge grade="V10" size="lg" />);
    const color = StyleSheet.flatten(screen.getByText('V10').props.style).color;
    expect(color).toBe(colors.light.textPrimary);
    expect(color).not.toBe(brand.orange);
  });

  it('uses only textPrimary on glass, even when empty (decision D1)', async () => {
    await render(<GradeBadge grade={null} material="glass" />);
    const color = StyleSheet.flatten(screen.getByText('V?').props.style).color;
    expect(color).toBe(colors.light.textPrimary);
  });
});
