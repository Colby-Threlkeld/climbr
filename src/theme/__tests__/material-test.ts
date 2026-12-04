import { composite, contrastRatio, hexToRgb } from '../contrast';
import { colors, liquid, material, MIN_GLASS_ALPHA, withAlpha } from '../tokens';

// Worst-case backdrops: a gym wall can put any of these behind a glass pane. We ignore the
// blur entirely (blur only averages toward mid-tones, which helps), so this is a floor.
const BACKDROPS = {
  black: '#000000',
  white: '#FFFFFF',
  red: '#FF0000',
  green: '#00FF00',
  blue: '#0000FF',
  yellow: '#FFFF00',
  magenta: '#FF00FF',
  cyan: '#00FFFF',
};

const worstContrast = (scheme: 'light' | 'dark', alpha: number, textHex: string) => {
  const tint = hexToRgb(material[scheme].regular.tint);
  return Math.min(
    ...Object.values(BACKDROPS).map((bg) =>
      contrastRatio(hexToRgb(textHex), composite(tint, alpha, hexToRgb(bg))),
    ),
  );
};

describe('glass materials keep text readable (WCAG AA)', () => {
  for (const scheme of ['light', 'dark'] as const) {
    for (const variant of ['regular', 'thin'] as const) {
      it(`${scheme} ${variant}: textPrimary ≥ 4.5:1 over any backdrop`, () => {
        const { alpha } = material[scheme][variant];
        expect(alpha).toBeGreaterThanOrEqual(MIN_GLASS_ALPHA[scheme]);
        expect(worstContrast(scheme, alpha, colors[scheme].textPrimary)).toBeGreaterThanOrEqual(
          4.5,
        );
      });
    }

    it(`${scheme}: the alpha floor itself still passes`, () => {
      expect(
        worstContrast(scheme, MIN_GLASS_ALPHA[scheme], colors[scheme].textPrimary),
      ).toBeGreaterThanOrEqual(4.5);
    });

    // Documents the rule "no textSecondary on glass": it fails on a worst-case backdrop.
    it(`${scheme}: textSecondary is NOT safe on thin glass`, () => {
      expect(
        worstContrast(scheme, material[scheme].thin.alpha, colors[scheme].textSecondary),
      ).toBeLessThan(4.5);
    });
  }

  it('follows the mode: light glass in light mode, dark (never white) glass in dark mode', () => {
    expect(hexToRgb(material.light.thin.tint)[0]).toBeGreaterThan(200);
    expect(hexToRgb(material.dark.thin.tint)[0]).toBeLessThan(60);
  });

  it('withAlpha builds rgba strings', () => {
    expect(withAlpha('#F5F5F7', 0.72)).toBe('rgba(245, 245, 247, 0.72)');
  });
});

// Shades on top of glass (D1): each label must pass AA even with
// the glass over any worst-case backdrop and no blur at all.
describe('tinted glass controls keep labels readable (WCAG AA)', () => {
  for (const scheme of ['light', 'dark'] as const) {
    // Selected = glass with a blue wash; lens = glass with a neutral shade. Both keep textPrimary.
    it.each([
      ['selected', liquid.selected.wash[scheme]],
      ['lens', liquid.lens[scheme]],
    ])(`${scheme} %s glass: textPrimary label ≥ 4.5:1`, (_name, wash) => {
      const { tint, alpha } = material[scheme].thin;
      const worst = Math.min(
        ...Object.values(BACKDROPS).map((bg) => {
          const glass = composite(hexToRgb(tint), alpha, hexToRgb(bg));
          const washed = composite(hexToRgb(wash.color), wash.alpha, glass);
          return contrastRatio(hexToRgb(colors[scheme].textPrimary), washed);
        }),
      );
      expect(worst).toBeGreaterThanOrEqual(4.5);
    });

    // A sheet always sits over the scrim, so the worst backdrop is a scrim-dimmed one.
    it(`${scheme} sheet glass: textSecondary ≥ 4.5:1 over the scrim`, () => {
      const scrimmed = Object.values(BACKDROPS).map((bg) => scrimOver(scheme, hexToRgb(bg)));
      const { tint, alpha } = material[scheme].sheet;
      const worst = Math.min(
        ...scrimmed.map((bg) =>
          contrastRatio(
            hexToRgb(colors[scheme].textSecondary),
            composite(hexToRgb(tint), alpha, bg),
          ),
        ),
      );
      expect(worst).toBeGreaterThanOrEqual(4.5);
    });
  }
});

// Content boxes are solid (D7), so their small blue and red text can meet AA.
describe('text on solid content boxes (WCAG AA)', () => {
  for (const scheme of ['light', 'dark'] as const) {
    it(`${scheme}: every text color ≥ 4.5:1`, () => {
      const c = colors[scheme];
      for (const text of [c.textPrimary, c.textSecondary, c.tint, c.danger]) {
        expect(contrastRatio(hexToRgb(text), hexToRgb(c.surface))).toBeGreaterThanOrEqual(4.5);
      }
    });
  }
});

// colors.*.scrim is rgba(r, g, b, a): composite it over a backdrop.
function scrimOver(scheme: 'light' | 'dark', bg: ReturnType<typeof hexToRgb>) {
  const [r, g, b, a] = colors[scheme].scrim.match(/[\d.]+/g)!.map(Number);
  return composite([r, g, b], a, bg);
}

describe('contrast math sanity', () => {
  it('matches known WCAG values', () => {
    expect(contrastRatio(hexToRgb('#000000'), hexToRgb('#FFFFFF'))).toBeCloseTo(21, 0);
    // White on the brand blue ≈ 6:1 (decision B1). Ink on it fails AA, which is why labels
    // on blue are white. Apple's brighter #007AFF would fail with white text too.
    expect(contrastRatio(hexToRgb('#FFFFFF'), hexToRgb('#0A5CD8'))).toBeGreaterThan(5.5);
    expect(contrastRatio(hexToRgb('#141414'), hexToRgb('#0A5CD8'))).toBeLessThan(4.5);
    expect(contrastRatio(hexToRgb('#FFFFFF'), hexToRgb('#007AFF'))).toBeLessThan(4.5);
  });
});
