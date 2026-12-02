// TAPESTRY — an embroidered strip in the manner of the Bayeux Tapestry:
// linen ground, eight wool colours, laid-work fills, stem-stitch outlines,
// decorative borders and Latin captions ("HIC ..." = "Here ...").
import { esc, fmt, shortDate, monthName, roman, rng, svg, yearGrid } from '../lib/svg.mjs';
import { highlightRows } from './space.mjs';

const W8 = {
  linen: '#ece2c8', terracotta: '#a65a3a', rust: '#8c3b2a', ochre: '#c9a14a', buff: '#c7b08a',
  sage: '#7c8a55', green: '#3f5233', indigo: '#3f5a7a', ink: '#2b3242',
};
const CAPS = `'Trajan Pro','Cinzel','Optima','Iowan Old Style',Georgia,'Times New Roman',serif`;
const TEXT = `Georgia,'Iowan Old Style','Palatino Linotype',Palatino,serif`;

const STYLE = `
.c{font-family:${CAPS};font-weight:600}
.t{font-family:${TEXT}}
.st{stroke-dasharray:3.2 1.4;stroke-linecap:round;fill:none}
@keyframes crawl{to{stroke-dashoffset:-23}}
.crawl{animation:crawl 3s linear infinite}
@keyframes flutter{0%,100%{transform:skewY(0)}50%{transform:skewY(-6deg)}}
@keyframes spark{0%,100%{opacity:0}40%,60%{opacity:1}}
@keyframes shine{0%,100%{opacity:.75}50%{opacity:1}}
`;

const shade = (hex, f) => {
  const n = parseInt(hex.slice(1), 16);
  const ch = (v) => Math.max(0, Math.min(255, Math.round(v * f)));
  return '#' + [n >> 16, (n >> 8) & 255, n & 255].map((v) => ch(v).toString(16).padStart(2, '0')).join('');
};

// Laid-and-couched fills: a base colour crossed by darker couching threads.
const DEFS = `<defs>
<pattern id="weave" width="4" height="4" patternUnits="userSpaceOnUse">
  <rect width="4" height="4" fill="${W8.linen}"/><path d="M0,.5H4M.5,0V4" stroke="#d8cba8" stroke-width=".6"/>
</pattern>
${Object.entries(W8).filter(([k]) => k !== 'linen').map(([k, c], i) => `<pattern id="w-${k}" width="3.2" height="3.2" patternUnits="userSpaceOnUse" patternTransform="rotate(${[35, -30, 60, -55, 20, -40, 50, -25][i]})">
  <rect width="3.2" height="3.2" fill="${c}"/><line x1="0" y1="1.6" x2="3.2" y2="1.6" stroke="${shade(c, 0.78)}" stroke-width="1"/>
</pattern>`).join('\n')}
</defs>`;

const BAND_COLORS = ['terracotta', 'sage', 'indigo', 'ochre', 'green', 'rust'];

const bird = (x, y, c, flip = false) => `<g transform="translate(${x},${y}) scale(${flip ? -1 : 1},1)">
  <path d="M-9,2 Q-3,-6 5,-3 L9,-7 L10,-4 L7,-1 Q5,5 -3,5 L-10,8 Z" fill="url(#w-${c})" stroke="${W8.ink}" stroke-width=".8"/>
  <path d="M-1,5 L-2,9 M2,5 L3,9" stroke="${W8.ink}" stroke-width=".9"/></g>`;
const sprig = (x, y, c) => `<g transform="translate(${x},${y})" fill="url(#w-${c})" stroke="${W8.ink}" stroke-width=".7">
  <ellipse cx="0" cy="-3" rx="2.6" ry="5.5"/><ellipse cx="-4" cy="3" rx="2.4" ry="4.6" transform="rotate(-50 -4 3)"/><ellipse cx="4" cy="3" rx="2.4" ry="4.6" transform="rotate(50 4 3)"/></g>`;

// One of the tapestry's upper/lower borders: diagonal bars with little
// creatures and sprigs in the compartments between them.
function band(x0, y, w, h, seed, { motifs = true } = {}) {
  const r = rng(seed), step = h * 1.9;
  let out = `<rect x="${x0}" y="${y}" width="${w}" height="${h}" fill="url(#weave)"/>`;
  let i = 0;
  for (let x = x0 + step / 2; x < x0 + w - 4; x += step, i++) {
    const c = BAND_COLORS[i % BAND_COLORS.length];
    const s = h * 0.32;
    out += `<path d="M${x - s},${y + h - 2} L${x - s + 6},${y + h - 2} L${x + s + 6},${y + 2} L${x + s},${y + 2} Z" fill="url(#w-${c})"/>`;
    if (motifs && h >= 24) {
      const mx = x + step / 2 + 3, my = y + h / 2;
      if (mx < x0 + w - 12) out += r() < 0.5 ? bird(mx, my - 1, BAND_COLORS[(i + 2) % 6], r() < 0.5) : sprig(mx, my, BAND_COLORS[(i + 3) % 6]);
    }
  }
  return out + `<path d="M${x0},${y + 1}H${x0 + w}M${x0},${y + h - 1}H${x0 + w}" class="st" stroke="${W8.ink}" stroke-width="1.2"/>`;
}

function frame(w, h, inner, { bh = 22, seed = 3 } = {}) {
  return `${DEFS}
<clipPath id="fc"><rect width="${w}" height="${h}" rx="4"/></clipPath>
<g clip-path="url(#fc)">
  <rect width="${w}" height="${h}" fill="url(#weave)"/>
  ${band(0, 6, w, bh, seed)}
  ${band(0, h - 6 - bh, w, bh, seed + 9)}
  ${inner}
</g>
<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="4" fill="none" stroke="#bfae86"/>`;
}

// Bayeux uses stylised interlaced trees to divide one scene from the next.
const tree = (x, base, h, c = 'green') => `<g>
  <path d="M${x},${base} C${x - 4},${base - h * 0.4} ${x + 4},${base - h * 0.6} ${x},${base - h}" class="st" stroke="${W8.rust}" stroke-width="3"/>
  ${[0.35, 0.55, 0.75].map((f, i) => {
    const y = base - h * f, d = 20 - i * 4;
    return `<path d="M${x},${y} c${-d},-4 ${-d - 4},${-d} ${-d / 2},${-d * 0.9} c6,1 4,8 -2,7" class="st" stroke="${W8.rust}" stroke-width="2"/>
  <path d="M${x},${y - 3} c${d},-4 ${d + 4},${-d} ${d / 2},${-d * 0.9} c-6,1 -4,8 2,7" class="st" stroke="${W8.rust}" stroke-width="2"/>
  <ellipse cx="${x - d / 2 - 3}" cy="${y - d * 0.9}" rx="5" ry="7" fill="url(#w-${c})"/><ellipse cx="${x + d / 2 + 3}" cy="${y - d * 0.9 - 3}" rx="5" ry="7" fill="url(#w-${i % 2 ? 'sage' : c})"/>`;
  }).join('')}
  <ellipse cx="${x}" cy="${base - h - 4}" rx="6" ry="9" fill="url(#w-sage)"/>
</g>`;

const figure = (x, by, tunic, hose, pointing = true) => `<g>
  <path d="M${x - 4},${by - 16} L${x - 6},${by}" class="st" stroke="${W8[hose]}" stroke-width="3"/>
  <path d="M${x + 4},${by - 16} L${x + 7},${by}" class="st" stroke="${W8[hose]}" stroke-width="3"/>
  <path d="M${x - 7},${by - 38} L${x + 7},${by - 38} L${x + 11},${by - 15} L${x - 11},${by - 15} Z" fill="url(#w-${tunic})" stroke="${W8.ink}" stroke-width=".8"/>
  <path d="M${x + 6},${by - 35} L${pointing ? `${x + 15},${by - 52}` : `${x + 12},${by - 22}`}" class="st" stroke="${W8[tunic]}" stroke-width="3"/>
  <path d="M${x - 6},${by - 35} L${x - 11},${by - 22}" class="st" stroke="${W8[tunic]}" stroke-width="3"/>
  <circle cx="${x}" cy="${by - 44}" r="5.5" fill="${W8.buff}" stroke="${W8.ink}" stroke-width=".8"/>
  <path d="M${x - 5.5},${by - 46} Q${x},${by - 54} ${x + 5.5},${by - 46}" fill="${W8.ink}"/>
</g>`;

function inscription(x, y, words, size, anchor = 'middle', spacing = 2.5) {
  const spans = words.split(' ').map((wd, i) => `<tspan fill="${i % 2 ? W8.rust : W8.ink}">${esc(wd)}</tspan>`).join(' ');
  return `<text x="${x}" y="${y}" class="c" font-size="${size}" letter-spacing="${spacing}" text-anchor="${anchor}">${spans}</text>`;
}

// ---------------------------------------------------------------------------

export function header(cfg) {
  const W = 840, H = 300, sea = 236;
  const waves = [0, 1, 2].map((i) => `<path d="M30,${sea + i * 7} ${Array.from({ length: 22 }, (_, k) => `q9,${i % 2 ? 5 : -5} 18,0`).join(' ')}" class="st crawl" stroke="${[W8.indigo, W8.green, W8.ink][i]}" stroke-width="2"/>`).join('');
  const ship = `<g>
  <path d="M70,${sea - 6} Q200,${sea + 26} 330,${sea - 6} L318,${sea - 22} L82,${sea - 22} Z" fill="url(#w-terracotta)" stroke="${W8.ink}" stroke-width="1"/>
  <path d="M70,${sea - 6} Q52,${sea - 30} 66,${sea - 48} q12,-6 14,6 q-8,-2 -8,6" class="st" stroke="${W8.ink}" stroke-width="2.4"/>
  <path d="M330,${sea - 6} Q348,${sea - 30} 334,${sea - 46} q-10,-4 -12,6" class="st" stroke="${W8.ink}" stroke-width="2.4"/>
  ${Array.from({ length: 9 }, (_, i) => `<circle cx="${100 + i * 25}" cy="${sea - 20}" r="7.5" fill="url(#w-${['ochre', 'indigo', 'sage'][i % 3]})" stroke="${W8.ink}" stroke-width=".8"/><circle cx="${100 + i * 25}" cy="${sea - 20}" r="1.6" fill="${W8.ink}"/>`).join('')}
  <path d="M200,${sea - 26} V${sea - 132}" class="st" stroke="${W8.rust}" stroke-width="3"/>
  <path d="M146,${sea - 124} Q200,${sea - 132} 254,${sea - 124} Q262,${sea - 86} 248,${sea - 38} L152,${sea - 38} Q138,${sea - 86} 146,${sea - 124} Z" fill="url(#w-ochre)" stroke="${W8.ink}" stroke-width="1"/>
  ${[0, 1, 2].map((i) => `<path d="M${168 + i * 32},${sea - 127} Q${164 + i * 32},${sea - 88} ${172 + i * 32},${sea - 38}" class="st" stroke="${W8.terracotta}" stroke-width="6"/>`).join('')}
  <text x="200" y="${sea - 72}" class="c" font-size="26" fill="${W8.ink}" text-anchor="middle">&lt;/&gt;</text>
  <path d="M200,${sea - 132} L178,${sea - 26} M200,${sea - 132} L232,${sea - 26}" class="st" stroke="${W8.ink}" stroke-width=".9" opacity=".6"/>
</g>`;
  const castle = `<g>
  <path d="M470,250 Q560,170 650,250 Z" fill="url(#w-sage)" stroke="${W8.ink}" stroke-width="1"/>
  <rect x="520" y="134" width="80" height="80" fill="url(#w-buff)" stroke="${W8.ink}" stroke-width="1"/>
  <path d="M520,134 v-10 h12 v10 m10,0 v-10 h14 v10 m10,0 v-10 h14 v10 m10,0 v-10 h10 v10" fill="url(#w-buff)" stroke="${W8.ink}" stroke-width="1"/>
  <path d="M548,214 v-24 a12,12 0 0 1 24,0 v24 Z" fill="url(#w-ink)"/>
  <rect x="530" y="146" width="16" height="22" fill="url(#w-terracotta)"/><rect x="574" y="146" width="16" height="22" fill="url(#w-indigo)"/>
  <path d="M560,124 V92" class="st" stroke="${W8.ink}" stroke-width="2"/>
  <path d="M561,93 h28 l-7,8 l7,8 h-28 Z" fill="url(#w-rust)" style="transform-origin:561px 100px;animation:flutter 2.6s ease-in-out infinite"/>
</g>`;
  const comet = `<g style="animation:shine 3s ease-in-out infinite">
  ${[-14, -6, 2, 10].map((dy, i) => `<path d="M716,${118 + dy / 3} Q760,${110 + dy} 808,${104 + dy * 1.6}" class="st" stroke="${[W8.ochre, W8.terracotta, W8.ochre, W8.rust][i]}" stroke-width="2.4"/>`).join('')}
  <circle cx="712" cy="118" r="9" fill="url(#w-ochre)" stroke="${W8.rust}" stroke-width="1.2"/>
  ${Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4; return `<line x1="${712 + 11 * Math.cos(a)}" y1="${118 + 11 * Math.sin(a)}" x2="${712 + 17 * Math.cos(a)}" y2="${118 + 17 * Math.sin(a)}" stroke="${W8.rust}" stroke-width="2"/>`; }).join('')}
</g>
<text x="760" y="150" class="c" font-size="10.5" letter-spacing="1.5" fill="${W8.ink}" text-anchor="middle">ISTI MIRANT STELLA</text>`;
  const body = `
${inscription(420, 76, `HIC ${cfg.name.toUpperCase()} CODICEM SCRIBIT`, 23)}
<text x="420" y="96" class="t" font-size="11.5" font-style="italic" fill="#6b5a3e" text-anchor="middle">Here ${esc(cfg.name.split(' ')[0])} writes code</text>
${waves}${ship}
${tree(440, 250, 118)}
${castle}
${figure(690, 250, 'indigo', 'rust')}${figure(728, 250, 'terracotta', 'green')}${figure(766, 250, 'sage', 'indigo', false)}
${comet}`;
  return svg(W, H, frame(W, H, body, { bh: 34, seed: 11 }), { title: `${cfg.name} — ${cfg.tagline}`, style: STYLE });
}

const EMBLEMS = {
  shield: () => `<path d="M0,-36 C18,-32 25,-22 23,-8 C21,10 11,24 0,38 C-11,24 -21,10 -23,-8 C-25,-22 -18,-32 0,-36 Z" fill="url(#w-indigo)" stroke="${W8.ink}" stroke-width="1.2"/>
    <path d="M0,-36 V38 M-23,-8 H23" class="st" stroke="${W8.ochre}" stroke-width="3"/>
    <circle cx="0" cy="-8" r="8" fill="url(#w-ochre)" stroke="${W8.ink}"/><path d="M-2,-9 h4 l1.5,9 h-7 Z" fill="${W8.ink}"/><circle cx="0" cy="-10" r="3" fill="${W8.ink}"/>`,
  code: () => `<g style="animation:spark 1.4s ease-in-out infinite">${[[-30, -30], [-18, -40], [-40, -18]].map(([x, y]) => `<path d="M${x},${y} l-6,-6" class="st" stroke="${W8.ochre}" stroke-width="2.4"/>`).join('')}</g>
    <g transform="rotate(-35 -8 -14)"><rect x="-10" y="-40" width="5" height="40" fill="url(#w-rust)" stroke="${W8.ink}" stroke-width=".8"/><rect x="-22" y="-46" width="30" height="12" fill="url(#w-ink)"/></g>
    <path d="M-34,0 H18 Q32,0 36,-8 Q32,8 18,10 H10 L14,22 H22 V30 H-22 V22 H-14 L-10,10 H-34 Z" fill="url(#w-ink)" stroke="${W8.ink}"/>
    <text x="-6" y="9" class="c" font-size="10" fill="${W8.ochre}" text-anchor="middle">&lt;/&gt;</text>`,
  rocket: () => `<path d="M-44,36 Q0,-4 44,36 Z" fill="url(#w-sage)" stroke="${W8.ink}"/>
    <rect x="-16" y="-24" width="32" height="40" fill="url(#w-buff)" stroke="${W8.ink}"/>
    <path d="M-16,-24 v-8 h8 v8 m8,0 v-8 h8 v8 m8,0 v-8 h8 v8" fill="url(#w-buff)" stroke="${W8.ink}"/>
    <path d="M-5,16 v-10 a5,5 0 0 1 10,0 v10 Z" fill="${W8.ink}"/>
    <path d="M0,-32 V-50" class="st" stroke="${W8.ink}" stroke-width="2"/>
    <path d="M1,-50 h20 l-5,6 l5,6 h-20 Z" fill="url(#w-terracotta)" style="transform-origin:1px -44px;animation:flutter 2.2s ease-in-out infinite"/>`,
};
const SCENES = [
  ['HIC NIKOLA STUDET', 'IN SOUTHAMPTONIA'],
  ['HIC DUCIT FABROS', 'APUD OCG'],
  ['ET HIC CONDIDIT', 'STAZH'],
];

export function positions(cfg) {
  const W = 840, H = 290, centers = [146, 420, 694];
  const scenes = cfg.positions.map((p, i) => {
    const x = centers[i], [l1, l2] = p.latin ?? SCENES[i] ?? [p.role.toUpperCase(), ''];
    return `${inscription(x, 62, l1, 14.5, 'middle', 1.8)}${inscription(x, 81, l2, 14.5, 'middle', 1.8)}
<g transform="translate(${x},${140})">${EMBLEMS[p.icon]()}</g>
<text x="${x}" y="202" class="c" font-size="14.5" fill="${W8.ink}" text-anchor="middle" letter-spacing=".6">${esc(p.role)}</text>
<text x="${x}" y="221" class="t" font-size="12.5" font-style="italic" fill="${W8.rust}" text-anchor="middle">${esc(p.org)}</text>
<text x="${x}" y="240" class="c" font-size="9" letter-spacing="2" fill="#6b5a3e" text-anchor="middle">· ${esc(p.status.toUpperCase())} ·</text>`;
  }).join('');
  return svg(W, H, frame(W, H, scenes + tree(283, 248, 150) + tree(557, 248, 150, 'sage'), { bh: 24, seed: 5 }), {
    title: 'Current positions: ' + cfg.positions.map((p) => `${p.role} at ${p.org}`).join('; '), style: STYLE,
  });
}

export function overview(m) {
  const W = 840, H = 220;
  const cols = [
    ['OPERA', m.contributions, 'contributions'],
    ['COMMISSA', m.commits, 'commits'],
    ['PETITIONES', m.prs, 'pull requests opened'],
    ['ACCEPTAE', m.prsMerged, 'pull requests merged'],
    ['RECENSIONES', m.reviews, 'reviews given'],
    ['STELLAE', m.stars, 'stars, all time'],
  ];
  const cw = (W - 56) / cols.length;
  const body = `${inscription(28, 62, `ANNO DOMINI ${roman(m.year)}`, 17, 'start', 2.5)}
<text x="${W - 28}" y="62" class="t" font-size="11.5" font-style="italic" fill="#6b5a3e" text-anchor="end">Here the year's works are counted · 1 Jan – ${shortDate(m.today)}</text>
${cols.map(([lat, val, en], i) => {
    const cx = 28 + cw * i + cw / 2;
    return `${i ? `<path d="M${28 + cw * i},86 V172" class="st" stroke="${W8.buff}" stroke-width="1.6"/>` : ''}
<text x="${cx}" y="100" class="c" font-size="10.5" letter-spacing="1.6" fill="${W8.rust}" text-anchor="middle">${lat}</text>
<text x="${cx}" y="144" class="c" font-size="34" fill="${i === 0 ? W8.terracotta : W8.ink}" text-anchor="middle">${fmt(val)}</text>
<text x="${cx}" y="166" class="t" font-size="11" font-style="italic" fill="#6b5a3e" text-anchor="middle">${en}</text>`;
  }).join('')}`;
  return svg(W, H, frame(W, H, body, { bh: 22, seed: 8 }), {
    title: `${m.year}: ${m.contributions} contributions, ${m.commits} commits, ${m.prs} PRs opened, ${m.prsMerged} merged, ${m.reviews} reviews`,
    style: STYLE,
  });
}

const WOOL_ORDER = ['terracotta', 'indigo', 'ochre', 'sage', 'rust', 'green'];

export function languages(m) {
  const W = 412, H = 320, max = Math.max(1, ...m.languages.map((l) => l.pct));
  const rows = m.languages.map((l, i) => {
    const y = 104 + i * 31, w = Math.max(8, (290 * l.pct) / max), c = WOOL_ORDER[i % WOOL_ORDER.length];
    const name = l.name.length > 16 ? l.name.slice(0, 15) + '…' : l.name;
    return `<text x="24" y="${y}" class="c" font-size="10.5" letter-spacing="1.4" fill="${W8.ink}">${esc(name.toUpperCase())}</text>
<text x="388" y="${y}" class="t" font-size="11.5" font-style="italic" fill="#6b5a3e" text-anchor="end">${l.pct.toFixed(1)}%</text>
<rect x="24" y="${y + 6}" width="${w.toFixed(1)}" height="11" rx="2" fill="url(#w-${c})"/>
<path d="M24,${y + 6.5} h${w.toFixed(1)} M24,${y + 16.5} h${w.toFixed(1)}" class="st" stroke="${shade(W8[c], 0.6)}" stroke-width="1"/>`;
  }).join('');
  return svg(W, H, frame(W, H, inscription(24, 58, 'LINGUAE', 17, 'start') +
    `<text x="24" y="76" class="t" font-size="11.5" font-style="italic" fill="#6b5a3e">The wools of ${m.year}: languages, by commits</text>` + rows, { bh: 18, seed: 2 }), {
    title: `Languages pushed in ${m.year}: ` + m.languages.map((l) => `${l.name} ${l.pct.toFixed(1)}%`).join(', '), style: STYLE,
  });
}

export function highlights(m) {
  const W = 412, H = 320;
  const rows = highlightRows(m);
  const body = rows.map(([label, value, detail], i) => {
    const y = 104 + i * 32;
    return `<text x="24" y="${y}" class="c" font-size="9.5" letter-spacing="1.6" fill="${W8.rust}">${label}</text>
<text x="24" y="${y + 15}" class="t" font-size="11.5" font-style="italic" fill="#4a3f2c">${esc(detail)}</text>
<text x="388" y="${y + 10}" class="c" font-size="17" fill="${W8.ink}" text-anchor="end">${esc(value)}</text>`;
  }).join('');
  return svg(W, H, frame(W, H, inscription(24, 58, 'GESTA', 17, 'start') +
    `<text x="24" y="76" class="t" font-size="11.5" font-style="italic" fill="#6b5a3e">Deeds worth recording from ${m.year}</text>` + body, { bh: 18, seed: 4 }), {
    title: `Highlights of ${m.year}: ` + rows.map((r) => `${r[0].toLowerCase()} ${r[1]}`).join(', '), style: STYLE,
  });
}

export function activity(m) {
  const W = 840, H = 250, x0 = 62, y0 = 96, p = 14, a = 4.2;
  const g = yearGrid(m);
  const wool = ['#d6c9a6', '#b9bf8c', '#8f9a5e', '#5b6b3c', '#2f3d2a'];
  const stitches = g.cells.map((c) => {
    const x = x0 + c.col * p, y = y0 + c.row * p;
    if (c.future) return '';
    if (c.level === 0) return `<circle cx="${x}" cy="${y}" r="1.1" fill="${wool[0]}"/>`;
    return `<path d="M${x - a},${y - a} L${x + a},${y + a} M${x + a},${y - a} L${x - a},${y + a}" stroke="${wool[c.level]}" stroke-width="2.6" stroke-linecap="round"><title>${c.iso}: ${c.count}</title></path>`;
  }).join('');
  const months = g.monthCols.map((mc) => `<text x="${x0 + mc.col * p - 4}" y="${y0 - 16}" class="c" font-size="9" letter-spacing="1" fill="#6b5a3e">${monthName(mc.month).toUpperCase()}</text>`).join('');
  const wd = [['LUN', 1], ['MER', 3], ['VEN', 5]].map(([t, r]) => `<text x="${x0 - 14}" y="${y0 + r * p + 3}" class="c" font-size="8" fill="#6b5a3e" text-anchor="end">${t}</text>`).join('');
  const legend = wool.map((c, i) => i === 0
    ? `<circle cx="${W - 112}" cy="${H - 46}" r="1.6" fill="${c}"/>`
    : `<path d="M${W - 112 + i * 14 - a},${H - 46 - a} l${2 * a},${2 * a} m0,${-2 * a} l${-2 * a},${2 * a}" stroke="${c}" stroke-width="2.6" stroke-linecap="round"/>`).join('');
  const body = `${inscription(28, 58, `HIC SUNT DIES ANNI ${roman(m.year)}`, 15, 'start', 2.2)}
<text x="${W - 28}" y="58" class="t" font-size="11.5" font-style="italic" fill="#6b5a3e" text-anchor="end">Here are the days of the year, one cross-stitch each</text>
${months}${wd}${stitches}
<text x="28" y="${H - 42}" class="t" font-size="11.5" font-style="italic" fill="#4a3f2c">${fmt(m.contributions)} contributions stitched across ${m.activeDays} days</text>
<text x="${W - 124}" y="${H - 42}" class="t" font-size="10" font-style="italic" fill="#6b5a3e" text-anchor="end">fewer</text>${legend}
<text x="${W - 46}" y="${H - 42}" class="t" font-size="10" font-style="italic" fill="#6b5a3e">more</text>`;
  return svg(W, H, frame(W, H, body, { bh: 22, seed: 6 }), { title: `Contribution needlework for ${m.year}`, style: STYLE });
}

export function footer() {
  const W = 840, H = 120;
  const body = `${bird(330, 64, 'terracotta')}${sprig(360, 66, 'sage')}${sprig(480, 66, 'sage')}${bird(510, 64, 'indigo', true)}
${inscription(420, 72, 'FINIS', 22, 'middle', 6)}
<text x="420" y="90" class="t" font-size="11" font-style="italic" fill="#6b5a3e" text-anchor="middle">here the tapestry ends · thank you for reading</text>`;
  return svg(W, H, frame(W, H, body, { bh: 18, seed: 13 }), { title: 'Finis', style: STYLE });
}
