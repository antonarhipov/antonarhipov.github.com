import { mkdirSync, writeFileSync } from 'node:fs';

// Shared by project and talk previews to keep the original Ketris style.
export const colors = {
  panel: '#101019',
  border: '#373344',
  text: '#f4f4f5',
  muted: '#a1a1b5',
  violet: '#a78bfa',
  blue: '#38bdf8',
  green: '#34d399',
  amber: '#fbbf24',
  orange: '#fb923c',
  red: '#fb7185',
};

const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
export const rect = (x, y, width, height, fill, extra = '') =>
  `<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${fill}" ${extra}/>`;
export const circle = (cx, cy, r, fill, extra = '') =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" ${extra}/>`;
export const line = (x1, y1, x2, y2, stroke, extra = '') =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" ${extra}/>`;
export const path = (d, stroke, extra = '') => `<path d="${d}" stroke="${stroke}" fill="none" ${extra}/>`;
export const text = (x, y, label, size = 20, fill = colors.muted, extra = '') =>
  `<text x="${x}" y="${y}" fill="${fill}" font-family="monospace" font-size="${size}" ${extra}>${escape(label)}</text>`;
export const panel = (x, y, width, height, extra = '') =>
  rect(x, y, width, height, colors.panel, `rx="14" stroke="${colors.border}" stroke-width="2" ${extra}`);

export function createPreviewWriter(outputDirectory, { colorMap = {} } = {}) {
  mkdirSync(outputDirectory, { recursive: true });

  return function preview(filename, title, subtitle, artwork, { titleSize = 82 } = {}) {
    const lines = Array.isArray(title) ? title : [title];
    const titleY = lines.length > 1 ? 290 : 332;
    const titles = lines.map((label, index) =>
      `<text x="108" y="${titleY + index * 90}" fill="${colors.text}" font-family="Arial, Helvetica, sans-serif" font-size="${titleSize}" font-weight="700" letter-spacing="-3">${escape(label)}</text>`);
    const svg = [
      '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="750" viewBox="0 0 1200 750" fill="none">',
      '<defs><linearGradient id="background" x2="1200" y2="750" gradientUnits="userSpaceOnUse"><stop stop-color="#181524"/><stop offset="1" stop-color="#090d17"/></linearGradient></defs>',
      '<rect width="1200" height="750" fill="url(#background)"/>',
      ...titles,
      text(112, lines.length > 1 ? 435 : 382, subtitle),
      ...artwork,
      '</svg>',
    ].join('\n');
    const themedSvg = svg.replace(/#[0-9a-f]{6}/gi, color => colorMap[color.toLowerCase()] ?? color);
    writeFileSync(`${outputDirectory}${filename}.svg`, `${themedSvg}\n`);
    console.log(`Generated ${filename}.svg`);
  };
}
