/**
 * Themed project covers.
 *
 * The site's illustrated project covers (src/assets/projects/*.svg) are generated in one dark
 * palette by scripts/generate-project-previews.mjs. The talk covers reuse that artwork with a
 * hand-written colour map. This module does the same remapping at build time, by rule instead of
 * by table, so every design under /v/* can show the same covers in its own colours and type:
 *
 *  - neutrals (backgrounds, panels, borders, text) are placed on the theme's own ramp by lightness;
 *  - accents are matched to the nearest of the six source accents and swapped for the theme's
 *    colour of that family, keeping how much lighter, darker or duller the source shade was;
 *  - the title and the monospace labels take the theme's fonts (the SVG is inlined, so page fonts apply).
 */
const sources = import.meta.glob<string>('/src/assets/projects/*.svg', {
  query: '?raw',
  import: 'default',
  eager: true,
});

type Family = 'violet' | 'blue' | 'green' | 'amber' | 'orange' | 'red';

export type CoverPalette = {
  /** Cover background, top-left to bottom-right. */
  bg: [string, string];
  /** Where the darkest source neutrals land (panel fills). */
  low: string;
  /** Where the lightest source neutrals land (title text). */
  high: string;
  accents: Record<Family, string>;
  /** Curve for the neutral ramp: below 1 lifts faint panel detail, above 1 quietens it. */
  gamma?: number;
  /** Exact replacements, applied first. Keys are lower-case six-digit source colours. */
  overrides?: Record<string, string>;
  /** The same, for one cover only. Outer keys are cover file names without the extension. */
  coverOverrides?: Record<string, Record<string, string>>;
};

export type CoverTheme = {
  palette: CoverPalette;
  /** A second palette makes the cover follow `color-scheme` through light-dark(palette, dark). */
  dark?: CoverPalette;
  /** CSS font-family values (they may use the design's own custom properties). No double quotes. */
  titleFont: string;
  monoFont: string;
  titleWeight?: number;
  /** Multiplies the title size, for wider faces. */
  titleScale?: number;
  /** Title letter-spacing in em. */
  titleTracking?: number;
};

// The source palette (scripts/lib/preview-artwork.mjs).
const SOURCE_BG: [string, string] = ['#181524', '#090d17'];
/** Flat backgrounds of the hand-made covers (minispec.svg). */
const SOURCE_FLAT_BG = ['#09090b'];
const SOURCE_ACCENTS: Record<Family, string> = {
  violet: '#a78bfa',
  blue: '#38bdf8',
  green: '#34d399',
  amber: '#fbbf24',
  orange: '#fb923c',
  red: '#fb7185',
};

/* ---- colour maths (OKLab) ------------------------------------------------------------------ */

type Lab = { L: number; a: number; b: number };
const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const expand = (hex: string) => {
  const h = hex.replace('#', '').toLowerCase();
  return '#' + (h.length === 3 ? [...h].map((c) => c + c).join('') : h.slice(0, 6));
};
const toLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toGamma = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

function toLab(hex: string): Lab {
  const h = expand(hex);
  const [r, g, b] = [1, 3, 5].map((i) => toLinear(parseInt(h.slice(i, i + 2), 16) / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return {
    L: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    a: 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    b: 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  };
}

function toHex({ L, a, b }: Lab): string {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const rgb = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  return '#' + rgb.map((c) => Math.round(clamp(toGamma(clamp(c))) * 255).toString(16).padStart(2, '0')).join('');
}

const chroma = (c: Lab) => Math.hypot(c.a, c.b);
const hue = (c: Lab) => (Math.atan2(c.b, c.a) * 180) / Math.PI;
const hueGap = (h1: number, h2: number) => Math.abs(((h1 - h2 + 540) % 360) - 180);
const mix = (from: Lab, to: Lab, t: number): Lab => ({
  L: from.L + (to.L - from.L) * t,
  a: from.a + (to.a - from.a) * t,
  b: from.b + (to.b - from.b) * t,
});

const sourceAccents = Object.entries(SOURCE_ACCENTS).map(([family, hex]) => ({ family: family as Family, lab: toLab(hex) }));
const L_MIN = toLab(SOURCE_BG[1]).L;
const L_MAX = 1;
/** Below this chroma a source colour is a tinted neutral (the dark violet panels sit around 0.03-0.06). */
const NEUTRAL_CHROMA = 0.078;

function mapColour(source: string, p: CoverPalette, cover: string): string {
  const key = expand(source);
  const exact = p.coverOverrides?.[cover]?.[key] ?? p.overrides?.[key];
  if (exact) return exact;
  if (key === SOURCE_BG[0] || SOURCE_FLAT_BG.includes(key)) return p.bg[0];
  if (key === SOURCE_BG[1]) return p.bg[1];

  const c = toLab(key);
  const low = toLab(p.low);
  const high = toLab(p.high);
  const lightTheme = low.L > high.L;
  const t = clamp((c.L - L_MIN) / (L_MAX - L_MIN));
  const onRamp = mix(low, high, t ** (p.gamma ?? 1));
  const C = chroma(c);
  if (C < NEUTRAL_CHROMA) return toHex(onRamp);

  const nearest = sourceAccents.reduce((best, s) => (hueGap(hue(c), hue(s.lab)) < hueGap(hue(c), hue(best.lab)) ? s : best));
  const target = toLab(p.accents[nearest.family]);
  // How this shade sits against its family's base accent: lighter or darker, and how much duller.
  const lift = c.L - nearest.lab.L;
  const strength = clamp(C / chroma(nearest.lab), 0, 1.1);
  const shifted: Lab = {
    // A darker shade on a dark cover is a quieter one; on a light cover quieter means lighter.
    L: clamp(target.L + (lightTheme ? -1 : 1) * lift * 0.85, 0.04, 0.985),
    a: target.a * Math.min(1, strength + 0.15),
    b: target.b * Math.min(1, strength + 0.15),
  };
  // Dull shades (strength well under 1) drift back to the neutral ramp, as they do in the source.
  const pull = clamp((0.62 - strength) / 0.62) * 0.75;
  return toHex(mix(shifted, onRamp, pull));
}

/* ---- SVG rewriting -------------------------------------------------------------------------- */

const HEX = /#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g;
const TITLE_FONT = 'font-family="Arial, Helvetica, sans-serif"';
const MONO_FONT = 'font-family="monospace"';
let serial = 0;

/**
 * Frames for the `art` variant, as viewBoxes. The generator draws every artwork in the right half
 * of the canvas around (858, 365); the hand-drawn Ketris board is taller and needs its own frame.
 */
const ART_FRAME = { wide: '442 105 832 520', square: '578 85 560 560' };
const ART_FRAME_FOR: Record<string, typeof ART_FRAME> = {
  ketris: { wide: '310 62 1024 640', square: '502 62 640 640' },
  // Centred on the timetable grid, so a round crop leaves the corner mark out instead of clipping it.
  plasma: { wide: ART_FRAME.wide, square: '611 131 520 520' },
};
/** Covers without the generator's layout keep their own composition; a square frame takes the middle. */
const PLAIN_FRAME = { wide: '0 0 1200 750', square: '225 0 750 750' };

export type CoverOptions = {
  /** `full` is the whole 16:10 cover with its title. `art` drops the title and frames the artwork. */
  variant?: 'full' | 'art';
  /** Shape of the `art` frame. */
  frame?: 'wide' | 'square';
  /** Accessible name. Empty means decorative. */
  alt?: string;
  class?: string;
};

/** File name (without extension) of the illustrated cover for a project entry, if it has one. */
export function coverName(project: { data: { preview: { src: string }; cardPreview?: { image: { src: string } } } }): string | undefined {
  const candidates = [project.data.cardPreview?.image.src, project.data.preview.src];
  for (const src of candidates) {
    const file = src?.split('?')[0].split('/').pop() ?? '';
    if (!/\.svg$/i.test(file)) continue;
    const name = file.split('.')[0];
    if (sources[`/src/assets/projects/${name}.svg`]) return name;
  }
  return undefined;
}

export function hasCover(project: Parameters<typeof coverName>[0]): boolean {
  return coverName(project) !== undefined;
}

/** True when the project's main preview is itself an illustrated cover (it has no screenshot). */
export function previewIsCover(project: Parameters<typeof coverName>[0]): boolean {
  return /\.svg(?:$|\?)/i.test(project.data.preview.src) && hasCover(project);
}

/** The cover as inline SVG markup in the given theme, or undefined when the project has no illustrated cover. */
export function renderCover(project: Parameters<typeof coverName>[0], theme: CoverTheme, options: CoverOptions = {}): string | undefined {
  const name = coverName(project);
  if (!name) return undefined;
  let svg = sources[`/src/assets/projects/${name}.svg`].trim();
  const generated = svg.includes('id="background"');
  const variant = options.variant === 'art' && generated ? 'art' : 'full';

  // Unique ids: several covers share one page, and all of them call their gradient "background".
  const scope = `cv${(serial++).toString(36)}`;
  svg = svg.replace(/\bid="([^"]+)"/g, `id="${scope}-$1"`).replace(/url\(#([^)]+)\)/g, `url(#${scope}-$1)`);

  if (variant === 'art') {
    // The title and subtitle are the two text runs anchored at the left margin.
    svg = svg.replace(/<text x="1(?:08|12)"[^>]*>[^<]*<\/text>\n?/g, '');
    // Let the background reach past the canvas so the artwork can be re-centred.
    svg = svg.replace('<rect width="1200" height="750"', '<rect x="-600" y="-400" width="2400" height="1550"');
  }

  // Colours.
  const { palette, dark } = theme;
  const vars: string[] = [];
  const seen = new Map<string, string>();
  svg = svg.replace(HEX, (match) => {
    const key = expand(match);
    if (!seen.has(key)) {
      const light = mapColour(key, palette, name);
      if (dark) {
        const prop = `--${scope}-${seen.size.toString(36)}`;
        vars.push(`${prop}:light-dark(${light},${mapColour(key, dark, name)})`);
        seen.set(key, `var(${prop})`);
      } else {
        seen.set(key, light);
      }
    }
    return seen.get(key)!;
  });

  // Type.
  const scale = theme.titleScale ?? 1;
  svg = svg.replace(/<text\b[^>]*>/g, (tag) => {
    if (tag.includes(TITLE_FONT)) {
      return tag
        .replace(TITLE_FONT, `style="font-family:${theme.titleFont}"`)
        .replace(/font-weight="700"/, `font-weight="${theme.titleWeight ?? 700}"`)
        .replace(/font-size="(\d+(?:\.\d+)?)"/, (_m, size) => `font-size="${Math.round(Number(size) * scale)}"`)
        .replace(/letter-spacing="-?\d+(?:\.\d+)?"/, `letter-spacing="${theme.titleTracking ?? -0.035}em"`);
    }
    return tag.replace(MONO_FONT, `style="font-family:${theme.monoFont}"`);
  });

  // Root element: framed for the variant, named for assistive tech. It fills its container unless
  // the page's CSS sizes it (the width attribute loses to any CSS rule).
  const frame = options.frame === 'square' ? 'square' : 'wide';
  const viewBox =
    variant === 'art' ? (ART_FRAME_FOR[name] ?? ART_FRAME)[frame] : options.variant === 'art' ? PLAIN_FRAME[frame] : '0 0 1200 750';
  const label = options.alt ? `role="img" aria-label="${options.alt.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}"` : 'aria-hidden="true"';
  const cls = ['cover', `cover--${variant}`, options.class].filter(Boolean).join(' ');
  const style = ['display:block', ...vars].join(';');
  svg = svg.replace(/<svg\b[^>]*>/, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="100%" fill="none" class="${cls}" data-cover="${name}" ${label} style="${style}">`);
  return svg;
}
