import { fileURLToPath } from 'node:url';
import { circle, colors, createPreviewWriter, line, panel, path, rect, text } from './lib/preview-artwork.mjs';

const preview = createPreviewWriter(fileURLToPath(new URL('../src/assets/projects/', import.meta.url)));

// IntelliJ IDEA widget: a project tree, syntax-colored editor, and agent panel.
const ide = [panel(624, 166, 470, 394)];
ide.push(line(624, 204, 1094, 204, colors.border));
[colors.red, colors.amber, colors.green].forEach((fill, index) => ide.push(circle(644 + index * 17, 185, 4, fill, 'opacity=".7"')));
ide.push(text(774, 190, 'NotifyHub', 13, colors.muted));
ide.push('<path d="M1060 179L1070 185L1060 191Z" fill="#34d399"/>');
ide.push(rect(625, 205, 132, 354, '#14131e', 'rx="0"'), line(757, 204, 757, 560, colors.border));
const treeRows = [
  [641, 232, 73, '#7b6a9c'], [652, 256, 57, '#8b7baf'], [663, 280, 62, '#5c7d91'],
  [674, 304, 60, '#a78bfa'], [674, 328, 47, '#6d6482'], [674, 352, 54, '#6d6482'],
  [663, 391, 58, '#5c7d91'], [674, 415, 48, '#6d6482'], [652, 454, 72, '#8b7baf'],
];
treeRows.forEach(([x, y, width, fill]) => {
  ide.push(rect(x, y, 7, 7, fill, 'rx="1.5"'), rect(x + 13, y + 1, width - 13, 5, fill, 'rx="2" opacity=".55"'));
});
ide.push(rect(772, 215, 171, 27, '#262031', 'rx="5"'), text(785, 233, 'SecurityConfig.java', 11, '#c4b5fd'));
const codeRows = [
  [[43, '#a78bfa'], [72, '#38bdf8']], [[21, '#a78bfa'], [90, '#c4b5fd'], [32, '#a1a1b5']],
  [], [[35, '#a78bfa'], [62, '#fbbf24']], [[64, '#a1a1b5'], [69, '#34d399']],
  [[34, '#a1a1b5'], [92, '#34d399']], [[44, '#a78bfa'], [53, '#38bdf8']],
  [], [[60, '#a1a1b5'], [42, '#fb923c']], [[32, '#a78bfa']],
];
codeRows.forEach((segments, row) => {
  const y = 265 + row * 22;
  ide.push(text(780, y + 5, row + 1, 10, '#555067', 'text-anchor="end"'));
  let x = 796 + (row > 2 && row < 7 ? 16 : 0);
  segments.forEach(([width, fill]) => {
    ide.push(rect(x, y, width, 5, fill, 'rx="2" opacity=".7"'));
    x += width + 7;
  });
});
ide.push(circle(769, 356, 4, colors.red));
ide.push(panel(916, 365, 204, 173), line(916, 400, 1120, 400, colors.border));
ide.push(circle(934, 383, 4, colors.violet), text(947, 388, 'Agent', 13, '#d6c6fb'));
ide.push(rect(934, 419, 147, 6, '#51415f', 'rx="3"'), rect(934, 437, 162, 5, '#332d41', 'rx="2.5"'), rect(934, 454, 123, 5, '#332d41', 'rx="2.5"'));
ide.push(rect(934, 488, 168, 30, '#211c30', 'rx="6"'), text(946, 508, 'Review changes', 11, '#b9a6d8'));
preview('intellij-interactive-widget', ['IntelliJ IDEA', 'widget'], 'Interactive IDE in your browser', ide, { titleSize: 72 });

// GeoQuest: a clipped globe with stylized continents, graticules, and map pins.
const globe = [
  '<defs><clipPath id="globe-clip"><circle cx="858" cy="344" r="166"/></clipPath></defs>',
  circle(858, 344, 191, 'none', 'stroke="#242938" stroke-dasharray="3 12"'),
  circle(858, 344, 166, '#10202b', 'stroke="#3c5965" stroke-width="2"'),
  '<g clip-path="url(#globe-clip)">',
];
const continents = [
  'M729 249L758 218L796 215L827 236L824 262L802 278L797 301L778 305L769 326L752 306L751 280L730 274Z',
  'M782 329L804 325L824 346L838 367L829 395L820 409L819 442L801 469L791 439L795 407L782 381L778 353Z',
  'M860 239L883 223L902 232L916 252L902 267L877 271L861 258Z',
  'M877 288L910 277L942 288L949 315L932 337L925 367L907 401L884 405L870 377L861 349L850 328L858 303Z',
  'M914 221L948 204L990 223L1022 249L1048 285L1016 305L985 291L962 314L944 284L916 276L927 251Z',
  'M985 392L1006 380L1031 397L1042 424L1026 439L996 431L979 412Z',
  'M924 408L933 425L927 448L920 433Z',
];
continents.forEach((d, index) => globe.push(`<path d="${d}" fill="${index < 2 ? '#4e9e9a' : '#6ab7a2'}" opacity=".8"/>`));
[68, 122].forEach(radius => globe.push(`<ellipse cx="858" cy="344" rx="${radius}" ry="166" stroke="#416171" opacity=".55"/>`));
[-92, 0, 92].forEach(offset => globe.push(`<ellipse cx="858" cy="${344 + offset}" rx="166" ry="${offset ? 27 : 45}" stroke="#416171" opacity=".5"/>`));
globe.push(line(692, 344, 1024, 344, '#416171', 'opacity=".5"'), '</g>');
globe.push('<path d="M945 245C931 245 921 255 921 269C921 289 945 309 945 309S969 289 969 269C969 255 959 245 945 245Z" fill="#fb923c"/>', circle(945, 269, 8, '#221c2a'));
globe.push(circle(784, 365, 13, colors.blue, 'opacity=".12"'), circle(784, 365, 5, colors.blue));
globe.push(rect(762, 550, 192, 34, '#192630', 'rx="17" stroke="#344b56"'), text(858, 573, '195 countries', 16, '#a6c6cf', 'text-anchor="middle"'));
preview('geoquest', 'GeoQuest', 'World geography quiz', globe);

// Airwaves: seeded particle ribbons keep the illustration reproducible.
const air = [];
let particleSeed = 26317;
const particleRandom = () => {
  particleSeed = (Math.imul(particleSeed, 1664525) + 1013904223) >>> 0;
  return particleSeed / 4294967296;
};
for (let strand = 0; strand < 5; strand++) {
  const points = Array.from({ length: 96 }, (_, index) => {
    const t = index / 95;
    return `${(632 + t * 466).toFixed(2)},${(479 - 192 * t - 91 * Math.sin(t * Math.PI * 1.35) + Math.sin(t * 9.5 + strand * .55) * 23).toFixed(2)}`;
  });
  air.push(`<polyline points="${points.join(' ')}" stroke="${strand < 2 ? '#fb923c' : '#a78bfa'}" stroke-width="1.3" opacity=".2" fill="none"/>`);
}
for (let index = 0; index < 780; index++) {
  const t = particleRandom();
  const scatter = particleRandom() + particleRandom() + particleRandom() - 1.5;
  const x = 632 + t * 466;
  const y = 479 - 192 * t - 91 * Math.sin(t * Math.PI * 1.35) + Math.sin(t * 9.5 + particleRandom() * 2.8) * 23 + scatter * (34 + Math.sin(t * Math.PI) * 32);
  const fill = t < .32 ? colors.orange : t < .65 ? colors.violet : colors.blue;
  const radius = .7 + particleRandom() ** 3 * 3.2;
  const opacity = .25 + particleRandom() * .65;
  if (radius > 2.8) air.push(circle(x.toFixed(2), y.toFixed(2), (radius * 3).toFixed(2), fill, 'opacity=".035"'));
  air.push(circle(x.toFixed(2), y.toFixed(2), radius.toFixed(2), fill, `opacity="${opacity.toFixed(2)}"`));
}
[[669, 570, '#fb923c', 35], [819, 570, '#a78bfa', 64], [969, 570, '#38bdf8', 47]].forEach(([x, y, fill, offset]) => {
  air.push(rect(x, y, 112, 3, '#34303f', 'rx="1.5"'), circle(x + offset, y + 1.5, 5, fill));
});
preview('airwaves', 'Airwaves', 'Procedural particle art', air);

// Neon Crystal Collector: faceted crystals hovering over a perspective grid.
const neon = [];
[[672, 209], [760, 153], [1004, 149], [1104, 289], [1078, 564], [715, 574], [946, 111], [1117, 405], [628, 342], [814, 207]].forEach(([x, y], index) => neon.push(circle(x, y, index % 3 ? 1 : 2, '#8f84b1', 'opacity=".4"')));
neon.push('<path d="M636 456L866 334L1106 456L866 580Z" fill="#101820" stroke="#355064" stroke-width="2"/>');
neon.push('<path d="M636 456L866 580L1106 456V477L866 601L636 477Z" fill="#10121e" stroke="#28304a" stroke-width="2"/>');
for (let index = 1; index < 8; index++) {
  const t = index / 8;
  neon.push(line(636 + t * 230, 456 - t * 122, 866 + t * 240, 580 - t * 124, '#253b50'));
  neon.push(line(866 + t * 240, 334 + t * 122, 636 + t * 230, 456 + t * 124, '#253b50'));
}
neon.push(path('M636 456L866 580L1106 456', '#38bdf8', 'stroke-width="2" opacity=".7"'), path('M636 477L866 601L1106 477', '#a78bfa', 'stroke-width="2" opacity=".45"'));
function crystal(x, y, scale) {
  return `<g transform="translate(${x} ${y}) scale(${scale})">
    <path d="M0-82L-38-26L0-12Z" fill="#a78bfa"/>
    <path d="M0-82L38-26L0-12Z" fill="#c4b5fd"/>
    <path d="M-38-26L0-12L0 66Z" fill="#6d5bd0"/>
    <path d="M0-12L38-26L0 66Z" fill="#38bdf8"/>
    <path d="M0-82L-38-26L0 66L38-26ZM-38-26L0-12L38-26M0-82V66" stroke="#d7ceff" stroke-opacity=".35"/>
  </g>`;
}
[[867, 451, 55, 14], [721, 438, 27, 7], [1015, 440, 32, 8]].forEach(([x, y, rx, ry]) => neon.push(`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#a78bfa" opacity=".13"/>`));
neon.push(crystal(721, 400, .45), crystal(1015, 386, .6), crystal(867, 327, 1.12));
neon.push(line(1017, 219, 1081, 219, '#514662', 'stroke-width="3"'), rect(1031, 209, 36, 20, '#302539', 'rx="6" stroke="#716184"'), circle(1049, 219, 4, colors.red));
neon.push(line(1049, 238, 988, 352, '#fb7185', 'stroke-dasharray="4 9" opacity=".2"'));
preview('neon-crystal-game', ['Neon Crystal', 'Collector'], 'First-person WebGL game', neon, { titleSize: 72 });

// 2048: the numbered tile board is the whole illustration.
const tiles = [0, 2, 0, 0, 4, 32, 8, 0, 4, 32, 8, 2, 2, 8, 16, 0];
const tileColors = { 0: '#20202e', 2: '#302a44', 4: '#514069', 8: colors.violet, 16: colors.amber, 32: colors.orange };
const tileBoard = [panel(654, 174, 378, 378)];
tiles.forEach((value, index) => {
  const x = 676 + index % 4 * 86;
  const y = 196 + Math.floor(index / 4) * 86;
  tileBoard.push(rect(x, y, 76, 76, tileColors[value], 'rx="8" stroke="#ffffff" stroke-opacity=".08"'));
  if (value) tileBoard.push(text(x + 38, y + 49, value, 34, value >= 8 ? '#171321' : '#f4f4f5', 'text-anchor="middle" font-weight="700"'));
});
preview('2048', '2048', 'Kotlin + Compose Multiplatform', tileBoard);

// Solitaire: four foundations, the stock, and seven tableau columns.
const table = [rect(620, 170, 484, 398, '#0f201e', `rx="18" stroke="#29443d" stroke-width="2"`)];
const suits = {
  heart: 'M12 21C9 18 2 13 2 8C2 1 10 0 12 6C14 0 22 1 22 8C22 13 15 18 12 21Z',
  diamond: 'M12 1L22 12L12 23L2 12Z',
  spade: 'M12 1C9 6 2 9 2 15C2 21 9 22 12 17C15 22 22 21 22 15C22 9 15 6 12 1ZM10 18H14L17 24H7Z',
  club: 'M12 2C5 2 5 10 9 11C1 7-1 18 5 20C8 21 10 19 12 17C14 19 16 21 19 20C25 18 23 7 15 11C19 10 19 2 12 2ZM10 18H14L17 24H7Z',
};
const suit = (x, y, name, fill, scale = 1) => `<path d="${suits[name]}" fill="${fill}" transform="translate(${x} ${y}) scale(${scale})"/>`;
function playingCard(x, y, rank, name) {
  const ink = ['heart', 'diamond'].includes(name) ? '#df516c' : '#252237';
  return [
    rect(x, y, 52, 76, '#f4f3fa', 'rx="6"'),
    text(x + 7, y + 19, rank, 16, ink, 'font-weight="700"'),
    suit(x + 16, y + 31, name, ink, .85),
  ].join('\n');
}
table.push(rect(642, 198, 52, 76, '#6d5aa1', 'rx="6" stroke="#a78bfa" stroke-width="2"'));
table.push(rect(650, 206, 36, 60, 'none', 'rx="3" stroke="#c4b5fd" stroke-opacity=".45"'));
table.push(playingCard(704, 198, '2', 'diamond'));
['spade', 'heart', 'club', 'diamond'].forEach((name, index) => {
  const x = 828 + index * 62;
  table.push(rect(x, 198, 52, 76, 'none', 'rx="6" stroke="#3c5a51" stroke-width="2" stroke-dasharray="5 5"'));
  table.push(suit(x + 14, 224, name, '#36544c'));
});
[['5', 'club'], ['7', 'spade'], ['2', 'spade'], ['Q', 'heart'], ['8', 'club'], ['A', 'spade'], ['10', 'club']].forEach(([rank, name], index) => {
  const x = 642 + index * 62;
  for (let layer = 0; layer < index; layer++) {
    table.push(rect(x, 326 + layer * 17, 52, 76, '#55467c', 'rx="6" stroke="#8170ad"'));
  }
  table.push(playingCard(x, 326 + index * 17, rank, name));
});
preview('compose-solitaire', 'Solitaire', 'Kotlin + Compose Multiplatform', table);

// Minesweeper: numbers come from a fixed mine field rather than random cells.
const minePositions = new Set(['0,0', '0,4', '1,6', '1,8', '3,3', '4,0', '4,7', '5,6', '6,1', '7,5', '8,2', '8,8']);
const mineBoard = [panel(676, 126, 356, 426)];
mineBoard.push(path('M701 146V168M701 146L719 152L701 158', colors.red, 'stroke-width="3" stroke-linejoin="round"'));
mineBoard.push(text(729, 166, '14', 20, colors.text));
mineBoard.push(text(1012, 166, '00:11', 19, colors.muted, 'text-anchor="end"'));
for (let row = 0; row < 9; row++) {
  for (let column = 0; column < 9; column++) {
    const x = 694 + column * 36;
    const y = 194 + row * 36;
    const revealed = row >= 1 && row <= 7 && column >= 1 && column <= 5 && !minePositions.has(`${row},${column}`);
    mineBoard.push(rect(x, y, 32, 32, revealed ? '#15151f' : '#282735', `rx="4" stroke="${revealed ? '#222230' : '#3a374b'}"`));
    if (revealed) {
      let adjacent = 0;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (minePositions.has(`${row + dy},${column + dx}`)) adjacent++;
        }
      }
      if (adjacent) mineBoard.push(text(x + 16, y + 23, adjacent, 22, [null, colors.blue, colors.green, colors.red, colors.violet][adjacent] ?? colors.amber, 'text-anchor="middle"'));
    }
    if (row === 3 && column === 3) mineBoard.push(path(`M${x + 10} ${y + 7}V${y + 25}M${x + 10} ${y + 7}L${x + 24} ${y + 12}L${x + 10} ${y + 17}`, colors.red, 'stroke-width="2.5" stroke-linejoin="round"'));
  }
}
preview('minesweeper-with-compose', 'Minesweeper', 'Kotlin + Compose Multiplatform', mineBoard, { titleSize: 72 });

// Metronome: a circular beat dial and two simple rhythm tracks.
const dial = [circle(850, 345, 168, 'none', `stroke="#292938" stroke-width="2"`), circle(850, 345, 148, 'none', 'stroke="#20232d"')];
for (let index = 0; index < 24; index++) {
  const angle = index * Math.PI / 12 - Math.PI / 2;
  const point = radius => [850 + Math.cos(angle) * radius, 345 + Math.sin(angle) * radius];
  dial.push(line(...point(157), ...point(164), '#4a465c', 'stroke-width="2"'));
}
dial.push(path('M850 177A168 168 0 0 1 995 429', '#48636b', 'stroke-width="3" stroke-linecap="round"'));
dial.push(circle(850, 177, 6, colors.orange));
dial.push(circle(995, 429, 19, colors.blue, 'opacity=".07"'), circle(995, 429, 12, colors.blue, 'opacity=".15"'), circle(995, 429, 6, colors.blue));
dial.push(text(850, 357, '107', 58, colors.text, 'text-anchor="middle"'), text(850, 389, 'BPM', 16, colors.muted, 'text-anchor="middle" letter-spacing="3"'));
[3, 2].forEach((beats, row) => {
  dial.push(text(724, 565 + row * 35, beats, 16));
  for (let beat = 0; beat < beats; beat++) {
    dial.push(rect(760 + beat * (168 / beats), 551 + row * 35, 168 / beats - 8, 12, row ? colors.blue : colors.orange, `rx="6" opacity="${beat ? '.3' : '1'}"`));
  }
});
preview('metronome', 'Metronome', 'SwiftUI + AVFoundation', dial);

// KaossEffect: a touch point, axes, and a small waveform.
const pad = [panel(692, 168, 330, 330)];
for (let index = 1; index < 8; index++) {
  const offset = index * 41.25;
  pad.push(line(692 + offset, 168, 692 + offset, 498, '#242432'));
  pad.push(line(692, 168 + offset, 1022, 168 + offset, '#242432'));
}
pad.push(line(857, 168, 857, 498, '#4b405e'), line(692, 333, 1022, 333, '#4b405e'));
pad.push(line(692, 270, 1022, 270, '#fb923c', 'stroke-dasharray="4 8" opacity=".4"'), line(900, 168, 900, 498, '#fb923c', 'stroke-dasharray="4 8" opacity=".4"'));
pad.push(path('M704 435C755 435 750 367 805 367S847 270 900 270', '#7b5267', 'stroke-width="3" stroke-linecap="round"'));
pad.push(circle(900, 270, 28, colors.orange, 'opacity=".06"'), circle(900, 270, 17, colors.orange, 'opacity=".12"'), circle(900, 270, 7, colors.orange));
pad.push(rect(692, 521, 153, 34, '#352840', 'rx="17"'), text(768, 544, 'FILTER', 15, '#d6c6fb', 'text-anchor="middle"'));
pad.push(rect(869, 521, 153, 34, 'none', `rx="17" stroke="${colors.border}"`), text(945, 544, 'CHORUS', 15, colors.muted, 'text-anchor="middle"'));
const wave = Array.from({ length: 60 }, (_, index) => `${692 + index * 5.6},${604 + Math.sin(index * .48) * Math.sin(index * .08) * 15}`).join(' ');
pad.push(`<polyline points="${wave}" stroke="#a78bfa" stroke-width="2" fill="none"/>`);
preview('kaoss-effect', 'KaossEffect', 'Android + real-time audio', pad, { titleSize: 76 });

// LoFi: chord pads, a waveform, and three rows of drum steps.
const sequencer = [panel(634, 182, 460, 386)];
['Dm7', 'G7', 'Cmaj7', 'Am7'].forEach((chord, index) => {
  sequencer.push(rect(658 + index * 104, 207, 94, 58, index ? '#262232' : '#4e3b67', `rx="8" stroke="${index ? '#373344' : '#a78bfa'}"`));
  sequencer.push(text(705 + index * 104, 243, chord, 19, '#e1d7f0', 'text-anchor="middle"'));
});
for (let index = 0; index < 43; index++) {
  const height = 12 + Math.abs(Math.sin(index * .62) * Math.cos(index * .13)) * 104;
  sequencer.push(rect(660 + index * 9.5, 355 - height / 2, 5, height, index < 20 ? colors.violet : colors.orange, 'rx="2.5" opacity=".8"'));
}
const patterns = [[0, 6, 8, 14], [4, 12], [0, 2, 4, 6, 8, 10, 12, 14]];
patterns.forEach((steps, row) => {
  for (let step = 0; step < 16; step++) {
    const active = steps.includes(step);
    sequencer.push(rect(658 + step * 25.5, 448 + row * 31, 19, 19, active ? (row === 1 ? colors.violet : colors.orange) : '#292634', `rx="4"${step === 6 ? ' stroke="#e9defe" stroke-width="2"' : ''}`));
  }
});
preview('lofi', 'LoFi', 'React + Tone.js', sequencer);

// Frex: Git-colored files, a tabbed viewer, and a terminal sharing one workspace.
const frex = [panel(632, 162, 482, 426)];
frex.push(line(632, 202, 1114, 202, colors.border));
[colors.red, colors.amber, colors.green].forEach((fill, index) => frex.push(circle(653 + index * 18, 182, 4, fill, 'opacity=".7"')));
frex.push(text(721, 187, 'Rex', 13, colors.muted), text(1093, 187, 'main', 12, colors.green, 'text-anchor="end"'));
frex.push(rect(633, 203, 154, 384, '#14131e'), line(787, 202, 787, 588, colors.border));
frex.push(text(650, 231, 'PROJECT', 11, '#777087'));
frex.push(line(658, 274, 658, 430, '#30293d'), line(670, 302, 670, 346, '#30293d'));
frex.push(rect(633, 355, 154, 28, '#292038'), line(633, 355, 633, 383, colors.violet, 'stroke-width="2"'));
const frexFiles = [
  [0, 'frex', colors.text, true], [1, 'src', colors.blue, true],
  [2, 'tree.py', colors.green, false], [2, 'viewer.py', colors.amber, false],
  [1, 'rules.md', '#c4b5fd', false], [1, 'README.md', colors.muted, false],
  [1, 'rex.lua', colors.muted, false],
];
frexFiles.forEach(([depth, label, fill, folder], index) => {
  const x = 647 + depth * 12;
  const y = 262 + index * 28;
  if (folder) {
    frex.push(path(`M${x} ${y - 7}L${x + 4} ${y - 3}L${x + 8} ${y - 7}`, fill, 'stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"'));
    frex.push(rect(x + 13, y - 10, 10, 8, fill, 'rx="1.5" opacity=".7"'));
  } else {
    frex.push(rect(x + 2, y - 10, 7, 9, fill, 'rx="1.5" opacity=".65"'));
  }
  frex.push(text(x + (folder ? 29 : 16), y, label, 12, fill));
  if (index === 2 || index === 3) frex.push(text(775, y, 'M', 10, fill, 'text-anchor="end"'));
});
frex.push(line(787, 244, 1114, 244, colors.border));
frex.push(rect(800, 211, 117, 26, '#292038', 'rx="5"'), text(814, 229, 'rules.md', 13, '#c4b5fd'));
frex.push(text(940, 229, 'tree.py', 13, '#777087'), circle(1006, 224, 3, colors.green));
frex.push(text(807, 278, '# Project notes', 17, colors.text));
frex.push(rect(807, 296, 232, 5, '#51415f', 'rx="2.5"'), rect(807, 310, 181, 5, '#332d41', 'rx="2.5"'));
[[338, 205, colors.violet], [366, 170, colors.green], [394, 219, colors.amber]].forEach(([y, width, fill]) => {
  frex.push(circle(811, y + 2, 2.5, fill), rect(824, y, width, 5, '#494157', 'rx="2.5"'));
});
frex.push(rect(807, 419, 286, 19, '#1b1926', 'rx="4"'), text(816, 432, 'Browse / inspect / edit', 11, '#9d8bbd'));
frex.push(line(787, 454, 1114, 454, colors.border), text(807, 478, 'TERMINAL', 10, '#777087'));
frex.push(text(807, 507, '$', 16, colors.violet), text(827, 507, 'git status', 14, colors.muted));
frex.push(text(827, 533, 'M src/tree.py', 12, colors.green), text(827, 555, 'M src/viewer.py', 12, colors.amber));
frex.push(rect(807, 569, 7, 2, colors.violet, 'rx="1"'));
preview('frex', 'Frex', 'Project tree + editor for Rex', frex);

// Stemr: six separated audio waveforms and independent mixer controls.
const mixer = [panel(632, 156, 482, 426)];
mixer.push(line(632, 210, 1114, 210, colors.border));
mixer.push(circle(661, 183, 15, '#292139'), '<path d="M657 176L668 183L657 190Z" fill="#a78bfa"/>');
mixer.push(text(689, 189, 'song.wav', 14, '#c4b5fd'), text(1089, 189, '6 stems', 13, colors.muted, 'text-anchor="end"'));
const stems = [
  ['Vocals', colors.violet], ['Drums', colors.orange], ['Bass', colors.blue],
  ['Guitar', colors.green], ['Piano', colors.amber], ['Other', colors.red],
];
stems.forEach(([label, fill], row) => {
  const y = 225 + row * 51;
  mixer.push(rect(648, y, 450, 41, '#191622', 'rx="6"'));
  mixer.push(circle(662, y + 20, 3, fill), text(673, y + 25, label, 12, '#b8accb'));
  for (let step = 0; step < 43; step++) {
    const shape = row === 1
      ? (step % 7 === 0 ? 1 : .15 + Math.abs(Math.sin(step * .9)) * .2)
      : Math.abs(Math.sin(step * (.33 + row * .08) + row) * Math.cos(step * .17 + row * .4));
    const height = 4 + shape * 24;
    mixer.push(rect(746 + step * 5.6, y + 20 - height / 2, 3, height, fill, 'rx="1.5" opacity=".8"'));
  }
  mixer.push(rect(1004, y + 19, 76, 3, '#393044', 'rx="1.5"'));
  mixer.push(circle(1028 + (row * 13) % 46, y + 20, 4, fill));
});
mixer.push(rect(650, 556, 304, 3, '#30293d', 'rx="1.5"'), rect(650, 556, 130, 3, '#a78bfa', 'rx="1.5"'));
mixer.push(circle(780, 557.5, 4, colors.violet), text(1095, 562, '00:42 / 03:18', 11, colors.muted, 'text-anchor="end"'));
preview('stemr', 'Stemr', 'Split, play + mix stems', mixer);

// Window Resizer: a smaller window, a target frame, and dimension arrows.
const windows = [panel(640, 262, 286, 258)];
windows.push(line(640, 298, 926, 298, colors.border));
windows.push(rect(666, 325, 128, 9, '#2b2839', 'rx="4"'), rect(666, 351, 190, 9, '#242232', 'rx="4"'));
windows.push(panel(702, 184, 364, 350));
windows.push(rect(702, 184, 364, 350, 'none', 'rx="14" stroke="#a78bfa" stroke-width="2"'));
windows.push(line(702, 224, 1066, 224, colors.border));
[colors.red, colors.amber, colors.green].forEach((fill, index) => windows.push(circle(724 + index * 20, 204, 5, fill, 'opacity=".7"')));
windows.push(rect(730, 259, 186, 11, '#393045', 'rx="5"'), rect(730, 287, 274, 9, '#262332', 'rx="4"'), rect(730, 313, 238, 9, '#262332', 'rx="4"'));
windows.push(rect(730, 358, 306, 136, '#191622', 'rx="9" stroke="#30283e"'));
windows.push(line(702, 148, 1066, 148, '#73618c', 'stroke-width="2"'), path('M713 142L702 148L713 154M1055 142L1066 148L1055 154', '#a78bfa', 'stroke-width="2" stroke-linecap="round" stroke-linejoin="round"'));
windows.push(text(884, 129, '1280', 18, colors.muted, 'text-anchor="middle"'));
windows.push(line(1102, 184, 1102, 534, '#73618c', 'stroke-width="2"'), path('M1096 195L1102 184L1108 195M1096 523L1102 534L1108 523', '#a78bfa', 'stroke-width="2" stroke-linecap="round" stroke-linejoin="round"'));
windows.push(text(1135, 365, '720', 18, colors.muted, 'text-anchor="middle" transform="rotate(90 1135 365)"'));
windows.push(rect(1060, 528, 12, 12, colors.violet, 'rx="2"'));
windows.push(path('M1036 515L1058 493M1036 499V515H1052M1042 493H1058V509', '#c4b5fd', 'stroke-width="3" stroke-linecap="round" stroke-linejoin="round"'));
preview('window-resizer', ['Window', 'Resizer'], 'Swift + macOS', windows);

// Plasma: a solved school timetable with its score, and the ringed mark from the project's logo.
const plan = [panel(636, 168, 468, 392)];
plan.push(line(636, 212, 1104, 212, colors.border));
plan.push(text(716, 195, 'timetable', 13, colors.muted), text(1084, 195, '0hard/0soft', 13, colors.green, 'text-anchor="end"'));
const subjects = { Maths: colors.amber, Physics: colors.blue, Art: colors.red, English: colors.violet, Biology: colors.green };
const week = [
  ['Maths', 'Physics', 'Art', 'English'],
  ['English', 'Maths', 'Biology', 'Physics'],
  ['Biology', 'Art', 'Maths', null],
  ['Art', 'Biology', 'English', 'Maths'],
];
['Mon', 'Tue', 'Wed', 'Thu'].forEach((day, column) => plan.push(text(709 + column * 108, 238, day, 12, '#777087', 'text-anchor="middle"')));
week.forEach((lessons, row) => lessons.forEach((lesson, column) => {
  const x = 660 + column * 108;
  const y = 252 + row * 72;
  if (!lesson) {
    plan.push(rect(x, y, 98, 62, 'none', 'rx="9" stroke="#4a445c" stroke-width="2" stroke-dasharray="5 6"'), text(x + 49, y + 36, 'free', 15, '#777087', 'text-anchor="middle"'));
    return;
  }
  const accent = subjects[lesson];
  plan.push(rect(x, y, 98, 62, accent, 'rx="9" opacity=".14"'), rect(x, y, 98, 62, 'none', `rx="9" stroke="${accent}" stroke-width="2" opacity=".85"`));
  plan.push(text(x + 49, y + 36, lesson, 15, '#e1d7f0', 'text-anchor="middle"'));
}));
// The mark keeps the logo's own geometry (512-unit canvas, rings tilted 30 degrees), scaled onto the panel's corner.
const rings = (sweep) => `M106.9 138.2A149.1 44.7 0 0 ${sweep} 405.1 138.2M66 256A190 57 0 0 ${sweep} 446 256M106.9 373.8A149.1 44.7 0 0 ${sweep} 405.1 373.8`;
const ringStyle = 'stroke-width="22" stroke-linecap="round" transform="rotate(-30 256 256)"';
plan.push(
  '<g transform="translate(597.24 125.24) scale(.1983)">',
  circle(256, 256, 232, '#14131e', `stroke="${colors.violet}" stroke-width="22"`),
  path(rings(1), colors.violet, ringStyle),
  circle(256, 256, 82, '#14131e'),
  circle(256, 256, 58, colors.violet),
  path(rings(0), colors.violet, ringStyle),
  '</g>',
);
preview('plasma', 'Plasma', 'Constraint solver for Blood', plan);
