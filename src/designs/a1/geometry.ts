/**
 * Compass geometry for the A1 figures. Every figure is built from circles of one radius
 * on a triangular lattice, the way the drawings are made on paper.
 */
export type Pt = { x: number; y: number };
export type Circle = { cx: number; cy: number; r: number };

const f = (n: number) => +n.toFixed(2);
const rad = (deg: number) => (deg * Math.PI) / 180;

export const polar = (c: Pt, r: number, deg: number): Pt => ({
  x: f(c.x + r * Math.cos(rad(deg))),
  y: f(c.y + r * Math.sin(rad(deg))),
});

/** n points on a circle, starting at `start` degrees (0 = east, clockwise on screen). */
export const ring = (c: Pt, r: number, n = 6, start = 0): Pt[] =>
  Array.from({ length: n }, (_, i) => polar(c, r, start + (i * 360) / n));

/** The petal between two points: two arcs of radius r, one bulging each way. */
export const lens = (a: Pt, b: Pt, r: number) =>
  `M${a.x} ${a.y}A${f(r)} ${f(r)} 0 0 1 ${b.x} ${b.y}A${f(r)} ${f(r)} 0 0 1 ${a.x} ${a.y}Z`;

// Axial coordinates on the lattice whose neighbours are one radius apart.
type Hex = { q: number; s: number };
const DIRS: Hex[] = [
  { q: 1, s: 0 }, { q: 0, s: 1 }, { q: -1, s: 1 }, { q: -1, s: 0 }, { q: 0, s: -1 }, { q: 1, s: -1 },
];
const add = (a: Hex, b: Hex): Hex => ({ q: a.q + b.q, s: a.s + b.s });
const steps = (h: Hex) => Math.max(Math.abs(h.q), Math.abs(h.s), Math.abs(h.q + h.s));
const place = (c: Pt, r: number, h: Hex): Pt => ({
  x: f(c.x + r * (h.q + h.s / 2)),
  y: f(c.y + (r * h.s * Math.sqrt(3)) / 2),
});
const within = (rings: number): Hex[] => {
  const out: Hex[] = [];
  for (let q = -rings; q <= rings; q++) for (let s = -rings; s <= rings; s++) if (steps({ q, s }) <= rings) out.push({ q, s });
  return out;
};

/** Circle centres: the first circle plus `rings` rounds of same-radius circles (1 -> 7, 2 -> 19). */
export const centres = (c: Pt, r: number, rings: number): Pt[] => within(rings).map((h) => place(c, r, h));

export type Petal = { d: string; reach: number };

/**
 * Every complete petal in a figure of `rings` rounds: a petal exists between two lattice
 * points only where both circles that bound it have actually been drawn.
 * `reach` is the petal's distance from the centre in radii (0.5 = the inner six).
 */
export function petals(c: Pt, r: number, rings: number): Petal[] {
  const out: Petal[] = [];
  for (const a of within(rings + 1)) {
    for (let i = 0; i < 3; i++) {
      const b = add(a, DIRS[i]);
      const c1 = add(a, DIRS[(i + 5) % 6]);
      const c2 = add(a, DIRS[(i + 1) % 6]);
      if (steps(c1) > rings || steps(c2) > rings) continue;
      const pa = place({ x: 0, y: 0 }, 1, a);
      const pb = place({ x: 0, y: 0 }, 1, b);
      const reach = Math.hypot((pa.x + pb.x) / 2, (pa.y + pb.y) / 2);
      out.push({ d: lens(place(c, r, a), place(c, r, b), r), reach: +reach.toFixed(2) });
    }
  }
  return out.sort((x, y) => x.reach - y.reach);
}
