import { fileURLToPath } from 'node:url';
import { circle, colors, createPreviewWriter, line, panel, path, rect, text } from './lib/preview-artwork.mjs';

// Warm paper, dark ink, and earthy accents give talks their own palette while
// preserving the geometry and typography shared with the project cards.
const colorMap = {
  '#181524': '#f4ede0',
  '#090d17': '#ece3d1',
  '#101019': '#fffdf7',
  '#373344': '#d7cdbf',
  '#f4f4f5': '#312c26',
  '#a1a1b5': '#746b5f',
  '#a78bfa': '#ae5d45',
  '#38bdf8': '#397b80',
  '#34d399': '#4b7c58',
  '#fbbf24': '#b08a28',
  '#fb923c': '#9c652e',
  '#fb7185': '#bf5c4c',
  '#574c70': '#b6a48a',
  '#ded5ed': '#5b4a36',
  '#17362f': '#e0e9d8',
  '#383044': '#cec0ae',
  '#282637': '#d9cdb9',
  '#5b46a3': '#945336',
  '#bd9bf3': '#c39b60',
  '#7dd3fc': '#a1c0b2',
  '#c4b5fd': '#8f5c3b',
  '#8b6cda': '#c89560',
  '#e3d5ff': '#fff7e7',
  '#191523': '#fffaf1',
  '#352e45': '#d1c2ad',
  '#292433': '#e1d5c2',
  '#17352d': '#e1eadc',
  '#73618d': '#a98c65',
  '#34b88b': '#5a916d',
  '#2b2140': '#efe3cc',
  '#625a73': '#a28b6b',
  '#11121d': '#fffaf1',
  '#343046': '#d9c8b0',
  '#4d4262': '#baa688',
  '#6a5391': '#9c7857',
  '#283d48': '#a6bbb0',
  '#241e32': '#eee4d3',
  '#30233f': '#ecddc4',
  '#d6c9e8': '#5a4b39',
  '#1d1929': '#fffaf1',
  '#514464': '#d0bfa5',
  '#353043': '#e4d7c2',
  '#736783': '#9c876b',
};
const preview = createPreviewWriter(fileURLToPath(new URL('../src/assets/talks/', import.meta.url)), { colorMap });

// Spec-driven development: requirements, a plan, and tasks leading to working code.
const workflow = [];
const documents = [
  { x: 642, y: 170, label: 'Requirements', color: colors.violet },
  { x: 776, y: 292, label: 'Plan', color: colors.blue },
  { x: 910, y: 414, label: 'Tasks', color: colors.green },
];
workflow.push(path('M844 239H879V282M978 361H1013V404', '#574c70', 'stroke-width="2" stroke-dasharray="5 7"'));
workflow.push(path('M873 275L879 282L885 275M1007 397L1013 404L1019 397', '#a78bfa', 'stroke-width="2" stroke-linecap="round" stroke-linejoin="round"'));
documents.forEach(({ x, y, label, color }, index) => {
  workflow.push(panel(x, y, 206, 154), rect(x + 18, y + 20, 6, 14, color, 'rx="3"'));
  workflow.push(text(x + 34, y + 32, label, 15, '#ded5ed'));
  for (let row = 0; row < 3; row++) {
    const rowY = y + 58 + row * 25;
    if (index === 2) {
      workflow.push(rect(x + 20, rowY - 5, 12, 12, '#17362f', 'rx="3"'));
      workflow.push(path(`M${x + 23} ${rowY}L${x + 26} ${rowY + 3}L${x + 30} ${rowY - 2}`, colors.green, 'stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"'));
    } else workflow.push(circle(x + 26, rowY + 1, 3, color, 'opacity=".6"'));
    workflow.push(rect(x + 42, rowY - 2, [132, 108, 120][row], 6, '#383044', 'rx="3"'));
  }
});
preview('spec-driven-development', ['Spec-driven', 'development'], 'Requirements to working software', workflow, { titleSize: 72 });

// Kotlin standard library gems: a faceted jewel and a few small API examples.
const gems = [];
gems.push(circle(860, 355, 167, 'none', 'stroke="#282637" stroke-dasharray="3 13"'));
gems.push('<path d="M769 259H951L1001 326L860 484L719 326Z" fill="#5b46a3" stroke="#bd9bf3" stroke-width="2"/>');
gems.push('<path d="M769 259L793 326H719ZM769 259H860L793 326Z" fill="#a78bfa"/>');
gems.push('<path d="M860 259H951L927 326Z" fill="#38bdf8"/><path d="M951 259L1001 326H927Z" fill="#7dd3fc"/>');
gems.push('<path d="M860 259L793 326H927Z" fill="#c4b5fd"/><path d="M793 326L860 484L927 326Z" fill="#8b6cda"/>');
gems.push(path('M719 326H1001M769 259L793 326L860 484L927 326L951 259M793 326L860 259L927 326', '#e3d5ff', 'stroke-opacity=".35" stroke-width="2"'));
[
  { x: 673, y: 170, width: 168, label: 'windowed()', color: colors.violet },
  { x: 931, y: 205, width: 157, label: 'groupBy()', color: colors.blue },
  { x: 789, y: 544, width: 190, label: 'buildList {}', color: colors.orange },
].forEach(({ x, y, width, label, color }) => {
  gems.push(rect(x, y, width, 42, '#191523', `rx="10" stroke="${colors.border}"`));
  gems.push(text(x + width / 2, y + 27, label, 18, color, 'text-anchor="middle"'));
});
preview('kotlin-stdlib', ['Kotlin stdlib', 'gems'], 'Collections, scopes + builders', gems, { titleSize: 72 });

// AI live coding: the terminal prompt becomes a sandwich.
const sandwich = [panel(650, 164, 418, 156)];
sandwich.push(line(650, 201, 1068, 201, colors.border));
[colors.red, colors.amber, colors.green].forEach((fill, index) => sandwich.push(circle(671 + index * 17, 183, 4, fill, 'opacity=".7"')));
sandwich.push(text(674, 248, '$ sudo make sandwich', 19, '#c4b5fd'));
sandwich.push(rect(674, 273, 182, 5, '#352e45', 'rx="2.5"'), rect(674, 289, 132, 5, '#292433', 'rx="2.5"'));
sandwich.push(circle(1032, 281, 12, '#17352d'), path('M1026 281L1030 285L1038 276', colors.green, 'stroke-width="2" stroke-linecap="round" stroke-linejoin="round"'));
sandwich.push(path('M858 332V365M851 357L858 365L865 357', '#73618d', 'stroke-width="2" stroke-dasharray="4 6" stroke-linecap="round" stroke-linejoin="round"'));
sandwich.push('<path d="M720 435C722 352 997 352 1000 435Z" fill="#d99a56" stroke="#fbbf77" stroke-width="2"/>');
[[782, 399], [824, 382], [861, 402], [900, 384], [941, 402]].forEach(([x, y]) => sandwich.push(line(x, y, x + 7, y - 3, '#ffe1a0', 'stroke-width="3" stroke-linecap="round"')));
sandwich.push('<path d="M712 450Q732 434 752 447T792 447T832 447T872 447T912 447T952 447T1008 447L1001 460H719Z" fill="#34b88b"/>');
sandwich.push(rect(721, 465, 280, 14, '#e17680', 'rx="7"'));
sandwich.push('<path d="M726 486H996L944 507L918 493L850 511L804 493L766 505Z" fill="#fbbf24"/>');
sandwich.push(rect(726, 515, 270, 14, '#714e49', 'rx="7"'));
sandwich.push('<path d="M720 538H1000C996 577 724 577 720 538Z" fill="#c6874d" stroke="#e9af6b" stroke-width="2"/>');
preview('ai-live-coding', ['Sudo, make me', 'a sandwich!'], 'AI tools + live coding', sandwich, { titleSize: 68 });

// Debugging: a breakpoint, a highlighted line, variables, and a magnifying glass.
const debuggerArt = [panel(636, 172, 470, 392)];
debuggerArt.push(line(636, 212, 1106, 212, colors.border));
[colors.red, colors.amber, colors.green].forEach((fill, index) => debuggerArt.push(circle(656 + index * 17, 192, 4, fill, 'opacity=".7"')));
debuggerArt.push(text(825, 197, 'Debug', 13));
debuggerArt.push('<path d="M1043 184L1054 191L1043 198Z" fill="#34d399"/>');
debuggerArt.push(rect(1073, 184, 4, 14, '#a78bfa', 'rx="1"'), rect(1081, 184, 4, 14, '#a78bfa', 'rx="1"'));
debuggerArt.push(rect(676, 294, 402, 30, '#2b2140', 'rx="5"'), circle(656, 309, 7, colors.red));
[
  { y: 243, indent: 0, segments: [[40, '#a78bfa'], [122, '#38bdf8']] },
  { y: 271, indent: 18, segments: [[90, '#c4b5fd'], [56, '#fbbf24']] },
  { y: 307, indent: 36, segments: [[80, '#a78bfa'], [112, '#34d399']] },
  { y: 343, indent: 36, segments: [[92, '#a1a1b5'], [60, '#38bdf8']] },
  { y: 371, indent: 18, segments: [[104, '#c4b5fd']] },
].forEach(({ y, indent, segments }, index) => {
  debuggerArt.push(text(669, y + 5, index + 1, 10, '#625a73', 'text-anchor="end"'));
  let x = 690 + indent;
  segments.forEach(([width, fill]) => {
    debuggerArt.push(rect(x, y, width, 6, fill, 'rx="3" opacity=".8"'));
    x += width + 10;
  });
});
debuggerArt.push(line(636, 410, 1106, 410, colors.border));
debuggerArt.push(text(657, 438, 'Variables', 14), text(672, 476, 'count', 17, '#c4b5fd'), text(787, 476, '= 3', 17, colors.orange));
debuggerArt.push(text(672, 510, 'active', 17, '#c4b5fd'), text(787, 510, '= true', 17, colors.green));
debuggerArt.push(circle(1017, 469, 59, '#11121d', 'stroke="#a78bfa" stroke-width="3"'), circle(1017, 469, 45, 'none', 'stroke="#343046"'));
debuggerArt.push(line(1059, 511, 1113, 565, '#a78bfa', 'stroke-width="15" stroke-linecap="round"'));
debuggerArt.push(circle(1017, 469, 10, colors.red), circle(1017, 469, 22, 'none', 'stroke="#fb7185" opacity=".25"'));
preview('debugging-intellij-idea', 'Debugging', 'IntelliJ IDEA debugger', debuggerArt, { titleSize: 78 });

// IDE productivity: an action search over an editor, with shortcut keycaps.
const tips = [panel(634, 167, 460, 344)];
tips.push(line(634, 205, 1094, 205, colors.border));
[colors.red, colors.amber, colors.green].forEach((fill, index) => tips.push(circle(654 + index * 17, 186, 4, fill, 'opacity=".7"')));
for (let row = 0; row < 8; row++) {
  tips.push(rect(658, 231 + row * 29, [80, 119, 68, 96, 123, 80, 62, 107][row], 6, row % 3 ? '#4d4262' : '#6a5391', 'rx="3"'));
  tips.push(rect(794, 231 + row * 29, 86, 6, '#283d48', 'rx="3"'));
}
tips.push(panel(752, 266, 358, 188), rect(767, 282, 328, 32, '#241e32', 'rx="6"'));
tips.push(circle(783, 297, 5, 'none', 'stroke="#a78bfa" stroke-width="1.5"'), line(787, 301, 791, 305, '#a78bfa', 'stroke-width="1.5"'));
tips.push(text(803, 303, 'Find action...', 13));
['Rename', 'Extract method', 'Go to declaration'].forEach((label, index) => {
  const y = 340 + index * 40;
  if (!index) tips.push(rect(767, y - 13, 328, 30, '#30233f', 'rx="5"'));
  tips.push(circle(783, y + 2, 4, [colors.violet, colors.blue, colors.orange][index]));
  tips.push(text(801, y + 7, label, 14, '#d6c9e8'));
});
[[696, 90, 'Ctrl'], [822, 106, 'Shift'], [964, 64, 'A']].forEach(([x, width, label]) => {
  tips.push(rect(x, 548, width, 48, '#1d1929', 'rx="9" stroke="#514464" stroke-width="2"'));
  tips.push(line(x + 8, 587, x + width - 8, 587, '#353043', 'stroke-width="2"'));
  tips.push(text(x + width / 2, 578, label, 19, '#c4b5fd', 'text-anchor="middle"'));
});
tips.push(text(804, 579, '+', 18, '#736783', 'text-anchor="middle"'), text(946, 579, '+', 18, '#736783', 'text-anchor="middle"'));
preview('intellij-idea-tips', ['IntelliJ IDEA', 'tips & tricks'], 'Shortcuts, refactorings + flow', tips, { titleSize: 68 });
