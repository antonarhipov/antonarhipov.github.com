/**
 * Cover themes, one per design. Colours are each design's own tokens (see its styles.css);
 * the remapping rules live in ./covers.ts.
 */
import type { CoverTheme } from './covers';

const grotesk = "'Space Grotesk Variable', 'Helvetica Neue', Arial, sans-serif";
const inter = "'Inter Variable', 'Helvetica Neue', Arial, sans-serif";
const jbMono = "'JetBrains Mono Variable', 'JetBrains Mono', Menlo, Consolas, monospace";
const sysMono = "ui-monospace, 'SF Mono', Menlo, Consolas, monospace";

/** D1 and A1 share a skin: white, near-black ink, one yellow highlight. */
const inkAndYellow: CoverTheme = {
  palette: {
    bg: ['#f4f4f5', '#ececee'],
    low: '#ffffff',
    high: '#0b0b0c',
    gamma: 0.8,
    accents: {
      violet: '#0b0b0c',
      blue: '#5e5e62',
      green: '#8e8e93',
      amber: '#ffe14a',
      orange: '#ffd21f',
      red: '#b4b4b9',
    },
    // 2048: numerals stay dark, so the tiles under them are yellow or light grey, never ink.
    overrides: { '#171321': '#0b0b0c' },
    coverOverrides: { '2048': { '#a78bfa': '#d6d6da' } },
  },
  titleFont: grotesk,
  monoFont: sysMono,
  titleWeight: 600,
  titleTracking: -0.04,
};

export const coverThemes = {
  d1: inkAndYellow,
  a1: inkAndYellow,

  /** A3: ink tiles carrying the three primaries, like the black disc on the home page. */
  a3: {
    palette: {
      bg: ['#161616', '#0c0c0c'],
      low: '#101010',
      high: '#f4f3ef',
      accents: {
        violet: '#5d78ff',
        blue: '#8fa2ff',
        green: '#f4f3ef',
        amber: '#ffc61a',
        orange: '#ff4a24',
        red: '#ff6a4a',
      },
    },
    // The display face is a variable in A3 (the review chip switches it), so the covers follow it.
    titleFont: `var(--a3-display, ${grotesk})`,
    monoFont: sysMono,
    titleWeight: 600,
    titleTracking: -0.04,
  },

  /** B4: paper and ink, breakpoint red as the only colour, mono type throughout. */
  b4: {
    palette: {
      bg: ['#ebe8df', '#e4e0d4'],
      low: '#f7f5ef',
      high: '#17171a',
      gamma: 0.8,
      accents: {
        violet: '#17171a',
        blue: '#4a4a4f',
        green: '#77756f',
        amber: '#8b877c',
        orange: '#c62d22',
        red: '#c62d22',
      },
    },
    titleFont: jbMono,
    monoFont: jbMono,
    titleWeight: 700,
    titleScale: 0.8,
    titleTracking: -0.02,
  },

  /** IDE: follows the theme switch. Accents are the editor's syntax colours. */
  ide: {
    palette: {
      bg: ['#f7f8fa', '#ebecf0'],
      low: '#ffffff',
      high: '#1e1f22',
      gamma: 0.8,
      accents: {
        violet: '#834df0',
        blue: '#3574f0',
        green: '#1f8a3d',
        amber: '#c99a00',
        orange: '#d4731a',
        red: '#db3b4b',
      },
      overrides: { '#171321': '#ffffff' },
    },
    dark: {
      bg: ['#2b2d30', '#1e1f22'],
      low: '#191a1c',
      high: '#dfe1e5',
      accents: {
        violet: '#a571e6',
        blue: '#56a8f5',
        green: '#6aab73',
        amber: '#e0bb65',
        orange: '#cf8e6d',
        red: '#f75464',
      },
    },
    titleFont: inter,
    monoFont: jbMono,
    titleWeight: 700,
    titleTracking: -0.03,
  },
} satisfies Record<string, CoverTheme>;

export type CoverThemeName = keyof typeof coverThemes;
