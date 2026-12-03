import { render, screen } from '@testing-library/react-native';

import { scenery } from '@/theme/tokens';
import { setSchemeOverride } from '@/theme/schemeOverride';

import { MountainBackdrop } from '../MountainBackdrop';
import { peakRoom, ridgeFade, RIDGES, ridgePath, sceneHeight } from '../ridges';

afterEach(() => setSchemeOverride(null));

describe('mountain ridges', () => {
  it('has one ridge per color layer in both modes', () => {
    expect(scenery.layers.light).toHaveLength(RIDGES.length);
    expect(scenery.layers.dark).toHaveLength(RIDGES.length);
  });

  it('runs past both page edges and closes below the page', () => {
    for (const ridge of RIDGES) {
      expect(ridge[0][0]).toBeLessThan(0);
      expect(ridge[ridge.length - 1][0]).toBeGreaterThan(1);
      const d = ridgePath(ridge, 390, 400);
      expect(d).not.toContain('NaN');
      expect(d.endsWith('Z')).toBe(true);
    }
  });

  it('keeps every peak inside the drawing, and fades every ridge out before the bottom', () => {
    for (const ridge of RIDGES) {
      const { from, to } = ridgeFade(ridge, 400, scenery.fade);
      expect(from).toBeGreaterThanOrEqual(0);
      expect(to).toBeGreaterThan(from);
      expect(to).toBeLessThanOrEqual(400 + peakRoom(400));
    }
  });

  it('is width-led on phones and capped by page height on desktop', () => {
    expect(sceneHeight(390, 844)).toBe(585);
    expect(sceneHeight(1440, 900)).toBe(648);
  });
});

describe('<MountainBackdrop />', () => {
  it.each(['light', 'dark'] as const)('renders in %s mode, hidden from readers', async (scheme) => {
    setSchemeOverride(scheme);
    await render(<MountainBackdrop />);
    const tree = screen.toJSON();
    expect(tree).toMatchObject({ props: { 'aria-hidden': true, pointerEvents: 'none' } });
  });
});
