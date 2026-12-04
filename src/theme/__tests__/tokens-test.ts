import {
  brand,
  colors,
  motion,
  overlay,
  radii,
  scenery,
  spacing,
  spring,
  textScale,
  touch,
  type,
} from '../tokens';
import { contrastRatio, hexToRgb } from '../contrast';
import { themeFor } from '../useTheme';

// Expected values are copied from docs/design/design-system.md. If this test fails,
// either tokens.ts drifted or the doc changed; the doc wins.
describe('tokens match the design system', () => {
  it('brand colors', () => {
    expect(brand).toEqual({
      white: '#FFFFFF',
      ink: '#141414',
      blue: '#0A5CD8',
      blueDark: '#4C8DF6',
      mist: '#F5F5F7',
    });
  });

  it('light + dark semantic colors', () => {
    expect(colors.light).toEqual({
      bg: '#FFFFFF',
      surface: '#FFFFFF',
      surfaceAlt: '#E9E9EE',
      textPrimary: '#141414',
      textSecondary: '#4E4E53',
      tint: '#0A5CD8',
      accent: '#0A5CD8',
      onAccent: '#FFFFFF',
      success: '#1F9D55',
      warning: '#C98A00',
      danger: '#D92D20',
      scrim: 'rgba(20, 20, 20, 0.4)',
      hairline: 'rgba(20, 20, 20, 0.08)',
      controlEdge: 'rgba(20, 20, 20, 0.24)',
      focusRing: '#141414',
    });
    expect(colors.dark).toEqual({
      bg: '#141414',
      surface: '#1C1C1E',
      surfaceAlt: '#2C2C2E',
      textPrimary: '#F5F5F7',
      textSecondary: '#C8C8D0',
      tint: '#4C8DF6',
      accent: '#4C8DF6',
      onAccent: '#FFFFFF',
      success: '#34C26F',
      warning: '#F2B233',
      danger: '#F2574B',
      scrim: 'rgba(0, 0, 0, 0.6)',
      hairline: 'rgba(245, 245, 247, 0.1)',
      controlEdge: 'rgba(245, 245, 247, 0.28)',
      focusRing: '#F5F5F7',
    });
  });

  it('overlay palette', () => {
    // D3: one cool white for every limb.
    expect(overlay.limb).toEqual({ LH: '#EEF4FA', RH: '#EEF4FA', LF: '#EEF4FA', RF: '#EEF4FA' });
    expect(overlay.sequenceLine).toEqual({ color: '#FFFFFF', width: 3 });
    expect(overlay.holdOutline).toEqual({
      color: '#FFFFFF',
      width: 2,
      selectedWidth: 3,
      selectedFill: 'rgba(255, 255, 255, 0.28)',
      unselectedColor: 'rgba(255, 255, 255, 0.45)',
    });
    // The Review figure is one gradient, `color` to `shade` (D30).
    expect(overlay.skeleton).toEqual({ color: '#FFFFFF', shade: '#D9DFEA', opacity: 0.78 });
    expect(overlay.ghost).toEqual({ color: '#4C8DF6', shade: '#0A5CD8', opacity: 0.62 });
  });

  it('spacing, radii, touch, motion', () => {
    expect([
      spacing.xxs,
      spacing.xs,
      spacing.sm,
      spacing.md,
      spacing.lg,
      spacing.xl,
      spacing.xxl,
      spacing.xxxl,
    ]).toEqual([4, 8, 12, 16, 20, 24, 32, 40]);
    expect(spacing.screen).toBe(16);
    expect([radii.control, radii.card, radii.sheet, radii.hero]).toEqual([14, 26, 28, 28]);
    expect(touch).toEqual({ min: 48, capture: 76 });
    expect(motion).toEqual({
      screen: 250,
      sheet: 300,
      avatarMove: 800,
      toast: 4000,
      betaDotIn: 160,
      betaStagger: 50,
      sketchDraw: 420,
      finaleFade: 450,
      finaleSlip: 380,
      finaleFall: 1250,
      wallMove: 440,
      wallHold: 700,
      reportDraw: 900,
      pickBeat: 450,
    });
    // No overshoot unless a gesture carried momentum (design-system.md, Motion).
    expect(spring.press.dampingRatio).toBe(1);
    expect(spring.settle.dampingRatio).toBe(1);
    expect(spring.momentum.dampingRatio).toBeLessThan(1);
  });

  it('type scale (size / line height / weight)', () => {
    const scale = Object.fromEntries(
      Object.entries(type).map(([k, v]) => [
        k,
        [v.fontSize, v.lineHeight, v.fontWeight, v.letterSpacing],
      ]),
    );
    expect(scale).toEqual({
      display: [40, 46, '700', -0.8],
      largeTitle: [34, 41, '700', -0.6],
      title1: [28, 34, '700', -0.4],
      title2: [22, 28, '700', -0.3],
      title3: [20, 25, '600', -0.3],
      headline: [17, 22, '600', -0.2],
      body: [17, 22, '400', -0.2],
      subhead: [15, 20, '400', -0.1],
      callout: [16, 21, '400', -0.2],
      footnote: [13, 18, '400', 0],
      caption: [12, 16, '400', 0],
      bigNumber: [40, 46, '700', -0.8],
      hero: [64, 72, '700', -2],
      stat: [28, 34, '700', -0.4],
      numeric: [17, 22, '600', 0],
    });
    expect(type.numeric.fontVariant).toEqual(['tabular-nums']);
    expect(textScale.denseMax).toBe(1.4);
  });
});

describe('dark mode', () => {
  it('white sky and cards in light mode, ink sky in dark mode', () => {
    const light = themeFor('light').colors;
    const dark = themeFor('dark').colors;
    expect(light.bg).toBe(brand.white);
    expect(dark.bg).toBe(brand.ink);
    expect(light.surface).toBe(brand.white);
    expect(light.textPrimary).toBe(brand.ink);
    expect(dark.textPrimary).toBe(brand.mist);
  });

  // Secondary text and blue glyphs/links must read on every surface they sit on.
  for (const scheme of ['light', 'dark'] as const) {
    it(`${scheme}: textSecondary and tint pass AA on page, card and fill`, () => {
      const c = themeFor(scheme).colors;
      for (const bg of [c.bg, c.surface, c.surfaceAlt]) {
        expect(contrastRatio(hexToRgb(c.textSecondary), hexToRgb(bg))).toBeGreaterThanOrEqual(4.5);
      }
      for (const bg of [c.bg, c.surface]) {
        expect(contrastRatio(hexToRgb(c.tint), hexToRgb(bg))).toBeGreaterThanOrEqual(4.5);
      }
    });
  }

  // B3: page text scrolls over the mountains, so it has to read on every layer.
  it.each(['light', 'dark'] as const)('%s: page text passes AA on every mountain', (scheme) => {
    const c = themeFor(scheme).colors;
    for (const face of scenery.layers[scheme]) {
      for (const text of [c.textPrimary, c.textSecondary]) {
        expect(contrastRatio(hexToRgb(text), hexToRgb(face))).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  // D17, D33: the mountains stay soft (deeper since D33's alpine sky, but never a hard
  // graphic), and nearer ridges are always a bit stronger, so there's still depth.
  it.each(['light', 'dark'] as const)('%s: mountains stay as light as clouds', (scheme) => {
    const sky = hexToRgb(themeFor(scheme).colors.bg);
    const steps = scenery.layers[scheme].map((crest) => contrastRatio(hexToRgb(crest), sky));
    expect(steps[0]).toBeGreaterThan(1.05);
    expect(steps[1]).toBeGreaterThan(steps[0]);
    expect(steps[2]).toBeGreaterThan(steps[1]);
    expect(steps[2]).toBeLessThan(1.6);
  });

  it('the main button is exactly the icon blue, and its 20 pt bold label passes AA large', () => {
    for (const scheme of ['light', 'dark'] as const) {
      const c = themeFor(scheme).colors;
      expect(c.accent).toBe(c.tint);
      expect(contrastRatio(hexToRgb(c.onAccent), hexToRgb(c.accent))).toBeGreaterThanOrEqual(3);
    }
    // WCAG "large text" = bold and at least 14 pt (18.66 px).
    expect(type.title3.fontSize).toBeGreaterThanOrEqual(18.66);
  });

  it('reports isDark', () => {
    expect(themeFor('dark').isDark).toBe(true);
    expect(themeFor('light').isDark).toBe(false);
  });
});

// "No hex colors outside tokens.ts" is enforced by ESLint (eslint.config.js), not here.
