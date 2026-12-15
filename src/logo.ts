// The site's logo: the DevOps loop that is also my initials. Its two loops
// touch, the left one is the O, the right one opens into a G, and one white
// line runs through both, with a soft glow. Drawn on a 64 x 64 grid, at
// build time.
//
// The same line also exists as the infinity sign, with the same number of
// points in the same order, so that the header can turn one into the other
// (LogoMark.astro), and as the G without its bar, which the infinity sign
// becomes first, so that the bar grows into the G last instead of curling
// out of the loop. Each shape is four pieces laid end to end: the bar of
// the G, the lower half of the G, the whole O, the upper half of the G.

type Point = [number, number];

const POINTS = 40; // per piece: enough for a smooth curve at 512 px

const rad = (deg: number) => (deg * Math.PI) / 180;

function arc(c: Point, r: number, from: number, to: number): Point[] {
  const steps = Math.ceil(Math.abs(to - from));
  return Array.from({ length: steps + 1 }, (_, i) => {
    const a = rad(from + ((to - from) * i) / steps);
    return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
  });
}

/** `n` points, evenly spaced along the line through `pts`. */
function resample(pts: Point[], n: number): Point[] {
  const at = [0];
  for (let i = 1; i < pts.length; i++) at.push(at[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const total = at[at.length - 1];
  const out: Point[] = [];
  let j = 0;
  for (let i = 0; i < n; i++) {
    const d = (total * i) / (n - 1);
    while (j < at.length - 2 && at[j + 1] < d) j++;
    const u = (d - at[j]) / (at[j + 1] - at[j] || 1);
    out.push([pts[j][0] + (pts[j + 1][0] - pts[j][0]) * u, pts[j][1] + (pts[j + 1][1] - pts[j][1]) * u]);
  }
  return out;
}

/** One path through the pieces, each resampled to its number of points. */
const path = (pieces: [Point[], number][]) =>
  'M' + pieces.map(([piece, n]) => resample(piece, n).map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join(' L')).join(' L');

const BAR_POINTS = 8;
/** The same point, as many times as the bar has points: a bar not grown yet. */
const still = (p: Point): [Point[], number] => [[p, p], BAR_POINTS];

// The initials: two circles that touch at the middle of the grid.
const R = 12.2;
const O_CENTRE: Point = [19.8, 32];
const G_CENTRE: Point = [44.2, 32];
const BAR: Point = [47, 32];
const TIP: Point = [G_CENTRE[0] + R, 32]; // where the bar meets the G
const OPENS = 318; // where the G opens, in degrees, clockwise from 3 o'clock
const loops: [Point[], number][] = [
  [arc(G_CENTRE, R, 0, 180), POINTS],
  [arc(O_CENTRE, R, 0, -360), POINTS],
  [arc(G_CENTRE, R, 180, OPENS), POINTS],
];

/** The logo, as the initials. */
export const initials = path([[[BAR, TIP], BAR_POINTS], ...loops]);

/** The initials before the G's bar has grown. */
export const bare = path([still(TIP), ...loops]);

/** The same line as the infinity sign of DevOps (a lemniscate), closed. */
const lemniscate = (t: number): Point => {
  const a = 31;
  const d = 1 + Math.sin(t) ** 2;
  return [32 + (a * Math.cos(t)) / d, 32 + (1.25 * a * Math.sin(t) * Math.cos(t)) / d];
};
const sweep = (from: number, to: number): [Point[], number] => [Array.from({ length: 121 }, (_, i) => lemniscate(from + ((to - from) * i) / 120)), POINTS];
export const infinity = path([still(lemniscate(0)), sweep(0, Math.PI / 2), sweep(Math.PI / 2, (3 * Math.PI) / 2), sweep((3 * Math.PI) / 2, 2 * Math.PI)]);
