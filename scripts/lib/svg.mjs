// Small helpers shared by every theme.

export const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const fmt = (n) => Number(n).toLocaleString('en-US');

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const shortDate = (iso) => {
  if (!iso) return '—';
  const d = new Date(iso + 'T00:00:00Z');
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}`;
};
export const monthName = (i) => MONTHS[i];

export const roman = (n) => {
  const map = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'],
    [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  let out = '';
  for (const [v, s] of map) while (n >= v) { out += s; n -= v; }
  return out;
};

// Seeded PRNG so decorative scatter (stars, stitches) is stable between runs
// and the committed SVGs only change when the numbers do.
export function rng(seed = 42) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

export const svg = (w, h, body, { title = '', style = '' } = {}) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}">
<title>${esc(title)}</title>
${style ? `<style>${style}
@media (prefers-reduced-motion: reduce) { * { animation: none !important; } }</style>` : ''}
${body}
</svg>
`;

// Builds the full-year grid: one column per week, Sunday on top.
// Days after today are marked future so themes can draw them faintly.
export function yearGrid(m) {
  const counts = new Map(m.days.map((d) => [d.date, d.count]));
  const nonzero = m.days.map((d) => d.count).filter((c) => c > 0).sort((a, b) => a - b);
  const q = (p) => nonzero[Math.min(nonzero.length - 1, Math.floor(p * nonzero.length))] ?? 1;
  const cuts = [q(0.25), q(0.5), q(0.75)];
  const level = (c) => (c <= 0 ? 0 : c <= cuts[0] ? 1 : c <= cuts[1] ? 2 : c <= cuts[2] ? 3 : 4);

  const jan1 = Date.UTC(m.year, 0, 1);
  const start = jan1 - new Date(jan1).getUTCDay() * 86_400_000;
  const end = Date.UTC(m.year, 11, 31);
  const cells = [];
  const monthCols = [];
  for (let t = start, i = 0; t <= end; t += 86_400_000, i++) {
    const iso = new Date(t).toISOString().slice(0, 10);
    const col = Math.floor(i / 7);
    const row = i % 7;
    const inYear = iso.startsWith(String(m.year));
    if (!inYear) continue;
    const d = new Date(t);
    if (d.getUTCDate() === 1) monthCols.push({ month: d.getUTCMonth(), col });
    const count = counts.get(iso) ?? 0;
    cells.push({ iso, col, row, count, level: level(count), future: iso > m.today });
  }
  const cols = cells.reduce((mx, c) => Math.max(mx, c.col), 0) + 1;
  return { cells, cols, monthCols };
}
