// MUSEUM — gallery walls, gilded frames, wall labels and an annual report.
import { esc, fmt, shortDate, monthName, roman, svg, yearGrid } from '../lib/svg.mjs';
import { highlightRows } from './space.mjs';

const C = {
  wall: '#f3eee5', paper: '#fbf8f2', ink: '#1f1c18', muted: '#6f675c', rule: '#d8cfbf',
  gold: '#b08d57', goldDark: '#7d5f30', goldLight: '#e6cf98',
  oxblood: '#7a2e2a', green: '#2e4636', navy: '#24324a', ochre: '#c08a2e',
};
const DISPLAY = `'Didot','Bodoni 72','Bodoni MT','Playfair Display',Georgia,'Times New Roman',serif`;
const TEXT = `Georgia,'Iowan Old Style','Palatino Linotype',Palatino,'Times New Roman',serif`;

const STYLE = `
.d{font-family:${DISPLAY}}
.t{font-family:${TEXT}}
.sc{font-family:${TEXT};letter-spacing:2.6px}
@keyframes glow{0%,100%{opacity:.55}50%{opacity:.8}}
.spot{animation:glow 6s ease-in-out infinite}
`;

function frame(w, h, inner, { bg = C.paper } = {}) {
  return `<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="3" fill="${bg}" stroke="${C.rule}"/>
<rect x="6.5" y="6.5" width="${w - 13}" height="${h - 13}" rx="1" fill="none" stroke="${C.gold}" stroke-width=".8"/>
${inner}`;
}

const heading = (x, y, big, small, anchor = 'start') => `
<text x="${x}" y="${y}" class="d" font-size="21" fill="${C.ink}" text-anchor="${anchor}">${esc(big)}</text>
<text x="${x}" y="${y + 18}" class="sc" font-size="9.5" fill="${C.goldDark}" text-anchor="${anchor}">${esc(small.toUpperCase())}</text>`;

const longDate = (iso) => new Date(iso + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

function wrap(text, max) {
  const lines = [''];
  for (const w of text.split(' ')) {
    const cur = lines[lines.length - 1];
    if (cur && (cur + ' ' + w).length > max) lines.push(w);
    else lines[lines.length - 1] = cur ? cur + ' ' + w : w;
  }
  return lines;
}

// ---------------------------------------------------------------------------

export function header(cfg) {
  const W = 840, H = 300;
  const fx = 540, fy = 28, fw = 232, fh = 178; // gilded frame
  const ix = fx + 16, iy = fy + 16, iw = fw - 32, ih = fh - 32; // canvas
  const painting = `
<clipPath id="canvas"><rect x="${ix}" y="${iy}" width="${iw}" height="${ih}"/></clipPath>
<g clip-path="url(#canvas)">
  <rect x="${ix}" y="${iy}" width="${iw}" height="${ih}" fill="#efe3c8"/>
  <rect x="${ix}" y="${iy + ih * 0.62}" width="${iw}" height="${ih * 0.38}" fill="#e2d2ae"/>
  <circle cx="${ix + iw * 0.66}" cy="${iy + ih * 0.38}" r="${ih * 0.27}" fill="${C.oxblood}"/>
  <rect x="${ix + iw * 0.12}" y="${iy + ih * 0.2}" width="${iw * 0.3}" height="${ih * 0.62}" fill="${C.navy}"/>
  <path d="M${ix + iw * 0.42},${iy + ih * 0.82} a${iw * 0.2},${iw * 0.2} 0 0 1 ${iw * 0.4},0 Z" fill="${C.ochre}"/>
  <rect x="${ix + iw * 0.12}" y="${iy + ih * 0.82}" width="${iw * 0.78}" height="3" fill="${C.ink}"/>
  <line x1="${ix + iw * 0.42}" y1="${iy + ih * 0.12}" x2="${ix + iw * 0.42}" y2="${iy + ih * 0.82}" stroke="${C.ink}" stroke-width="1.5"/>
  <text x="${ix + iw * 0.27}" y="${iy + ih * 0.56}" class="d" font-size="38" fill="#efe3c8" text-anchor="middle">{ }</text>
  <circle cx="${ix + iw * 0.86}" cy="${iy + ih * 0.16}" r="5" fill="${C.ink}"/>
</g>
<rect x="${ix}" y="${iy}" width="${iw}" height="${ih}" fill="url(#varnish)"/>`;
  const body = `
<defs>
  <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7f3ec"/><stop offset="1" stop-color="#e9e2d5"/></linearGradient>
  <linearGradient id="gilt" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="${C.goldLight}"/><stop offset=".3" stop-color="${C.gold}"/><stop offset=".55" stop-color="#f0dca6"/><stop offset=".8" stop-color="${C.goldDark}"/><stop offset="1" stop-color="${C.gold}"/>
  </linearGradient>
  <linearGradient id="varnish" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#5a3c10" stop-opacity=".12"/></linearGradient>
  <radialGradient id="spot" cx="50%" cy="0%" r="100%"><stop offset="0" stop-color="#fff7df" stop-opacity=".95"/><stop offset="1" stop-color="#fff7df" stop-opacity="0"/></radialGradient>
  <filter id="shadow" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#3b2a12" flood-opacity=".28"/></filter>
  <clipPath id="hc"><rect width="${W}" height="${H}" rx="3"/></clipPath>
</defs>
<g clip-path="url(#hc)">
  <rect width="${W}" height="${H}" fill="url(#wall)"/>
  <polygon points="${fx + fw / 2 - 20},0 ${fx + fw / 2 + 20},0 ${fx + fw + 70},${H - 40} ${fx - 70},${H - 40}" fill="url(#spot)" class="spot"/>
  <rect y="${H - 40}" width="${W}" height="40" fill="${C.green}"/>
  <rect y="${H - 42}" width="${W}" height="3" fill="${C.gold}"/>
  ${Array.from({ length: 14 }, (_, i) => `<rect x="${12 + i * 60}" y="${H - 32}" width="48" height="24" fill="none" stroke="#ffffff" stroke-opacity=".12"/>`).join('')}

  <g filter="url(#shadow)">
    <rect x="${fx}" y="${fy}" width="${fw}" height="${fh}" fill="url(#gilt)"/>
    <rect x="${fx + 5}" y="${fy + 5}" width="${fw - 10}" height="${fh - 10}" fill="none" stroke="${C.goldDark}" stroke-width="1.2"/>
    <rect x="${fx + 10}" y="${fy + 10}" width="${fw - 20}" height="${fh - 20}" fill="none" stroke="#f6e6b8" stroke-width="1"/>
    <rect x="${ix - 2}" y="${iy - 2}" width="${iw + 4}" height="${ih + 4}" fill="${C.goldDark}"/>
  </g>
  ${painting}

  <g filter="url(#shadow)"><rect x="${fx + fw / 2 - 62}" y="${fy + fh + 14}" width="124" height="34" fill="${C.paper}"/></g>
  <text x="${fx + fw / 2}" y="${fy + fh + 28}" class="t" font-size="9.5" font-style="italic" fill="${C.ink}" text-anchor="middle">Untitled (Ship It), ${new Date().getUTCFullYear()}</text>
  <text x="${fx + fw / 2}" y="${fy + fh + 41}" class="t" font-size="8" fill="${C.muted}" text-anchor="middle">TypeScript on silicon</text>

  <g stroke="${C.goldDark}" stroke-width="3">
    <line x1="${fx - 30}" y1="${H - 52}" x2="${fx - 30}" y2="${H - 6}"/><line x1="${fx + fw + 30}" y1="${H - 52}" x2="${fx + fw + 30}" y2="${H - 6}"/>
  </g>
  <circle cx="${fx - 30}" cy="${H - 54}" r="5" fill="${C.gold}"/><circle cx="${fx + fw + 30}" cy="${H - 54}" r="5" fill="${C.gold}"/>
  <path d="M${fx - 30},${H - 50} Q${fx + fw / 2},${H - 8} ${fx + fw + 30},${H - 50}" fill="none" stroke="#9b1d27" stroke-width="5" stroke-linecap="round"/>

  <text x="48" y="70" class="sc" font-size="11.5" letter-spacing="5" fill="${C.goldDark}">THE PARUSHEV COLLECTION</text>
  <text x="46" y="134" class="d" font-size="52" fill="${C.ink}">${esc(cfg.name)}</text>
  <rect x="48" y="154" width="64" height="2" fill="${C.gold}"/>
  <text x="48" y="186" class="t" font-size="16" font-style="italic" fill="#3d372f">${esc(cfg.tagline.replace(/ · /g, ', '))}</text>
  <text x="48" y="216" class="sc" font-size="10" fill="${C.muted}">PERMANENT EXHIBITION  ·  ${esc(cfg.location.city.toUpperCase())}  ·  OPEN DAILY</text>
</g>`;
  return svg(W, H, body + `<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="3" fill="none" stroke="${C.rule}"/>`, {
    title: `${cfg.name} — ${cfg.tagline}`, style: STYLE,
  });
}

export function positions(cfg) {
  const W = 840, H = 270, pw = 248, gap = 20, x0 = 28, y0 = 76;
  const cards = cfg.positions.map((p, i) => {
    const x = x0 + i * (pw + gap);
    const lines = wrap(p.role, 20);
    const ry = y0 + 54;
    const role = lines.map((l, j) => `<text x="${x + 20}" y="${ry + j * 22}" class="d" font-size="19.5" fill="${C.ink}">${esc(l)}</text>`).join('');
    const after = ry + (lines.length - 1) * 22;
    return `<rect x="${x + 3}" y="${y0 + 4}" width="${pw}" height="166" fill="#d9cfbd" opacity=".55"/>
<rect x="${x}" y="${y0}" width="${pw}" height="166" fill="#fffdf8" stroke="${C.rule}"/>
<text x="${x + 20}" y="${y0 + 26}" class="sc" font-size="9.5" fill="${C.goldDark}">GALLERY ${roman(i + 1)}</text>
${role}
<text x="${x + 20}" y="${after + 22}" class="t" font-size="13.5" font-style="italic" fill="#3d372f">${esc(p.org)}, ongoing</text>
<text x="${x + 20}" y="${after + 42}" class="t" font-size="11.5" fill="${C.muted}">${esc(p.note)}</text>
<line x1="${x + 20}" y1="${y0 + 136}" x2="${x + pw - 20}" y2="${y0 + 136}" stroke="${C.rule}"/>
<text x="${x + 20}" y="${y0 + 153}" class="t" font-size="9.5" fill="${C.muted}">Acc. no. ${new Date().getUTCFullYear()}.${String(i + 1).padStart(2, '0')}</text>
<circle cx="${x + pw - 20 - p.status.length * 8.6 - 10}" cy="${y0 + 150}" r="3" fill="${[C.navy, C.oxblood, C.ochre][i]}"/>
<text x="${x + pw - 20}" y="${y0 + 153}" class="sc" font-size="9" letter-spacing="1.6" fill="${C.ink}" text-anchor="end">${esc(p.status.toUpperCase())}</text>`;
  }).join('');
  return svg(W, H, frame(W, H, heading(28, 40, 'Now on View', 'Current appointments') +
    `<text x="${W - 28}" y="40" class="t" font-size="12" font-style="italic" fill="${C.muted}" text-anchor="end">Three galleries · free admission</text>` + cards), {
    title: 'Current positions: ' + cfg.positions.map((p) => `${p.role} at ${p.org}`).join('; '), style: STYLE,
  });
}

export function overview(m) {
  const W = 840, H = 200;
  const cols = [
    ['Contributions', m.contributions, 'all activity'],
    ['Commits', m.commits, `in ${m.repos} repositories`],
    ['Pull requests', m.prs, 'opened'],
    ['Merged', m.prsMerged, 'pull requests'],
    ['Reviews', m.reviews, 'given to others'],
    ['Stars', m.stars, 'all time'],
  ];
  const cw = (W - 56) / cols.length;
  const body = cols.map(([label, val, sub], i) => {
    const cx = 28 + cw * i + cw / 2;
    return `${i ? `<line x1="${28 + cw * i}" y1="86" x2="${28 + cw * i}" y2="168" stroke="${C.rule}"/>` : ''}
<text x="${cx}" y="98" class="sc" font-size="9.5" fill="${C.goldDark}" text-anchor="middle">${label.toUpperCase()}</text>
<text x="${cx}" y="144" class="d" font-size="38" fill="${i === 0 ? C.oxblood : C.ink}" text-anchor="middle">${fmt(val)}</text>
<text x="${cx}" y="164" class="t" font-size="11.5" font-style="italic" fill="${C.muted}" text-anchor="middle">${esc(sub)}</text>`;
  }).join('');
  return svg(W, H, frame(W, H, heading(28, 40, `Annual Report · ${roman(m.year)}`, 'The year in numbers') +
    `<text x="${W - 28}" y="40" class="t" font-size="12" font-style="italic" fill="${C.muted}" text-anchor="end">1 January – ${longDate(m.today)}</text>
<text x="${W - 28}" y="58" class="t" font-size="10" fill="${C.muted}" text-anchor="end">Catalogue updated daily</text>
<line x1="28" y1="72" x2="${W - 28}" y2="72" stroke="${C.ink}" stroke-width="1.2"/>` + body), {
    title: `${m.year}: ${m.contributions} contributions, ${m.commits} commits, ${m.prs} PRs opened, ${m.prsMerged} merged, ${m.reviews} reviews`,
    style: STYLE,
  });
}

export function languages(m) {
  const W = 412, H = 320, cw = 112, ch = 104, gx = 14, gy = 12, x0 = 24, y0 = 74;
  const chips = m.languages.map((l, i) => {
    const x = x0 + (i % 3) * (cw + gx), y = y0 + Math.floor(i / 3) * (ch + gy);
    const name = l.name.length > 13 ? l.name.slice(0, 12) + '…' : l.name;
    return `<rect x="${x + 2}" y="${y + 3}" width="${cw}" height="${ch}" fill="#d9cfbd" opacity=".5"/>
<rect x="${x}" y="${y}" width="${cw}" height="${ch}" fill="#fffdf8" stroke="${C.rule}"/>
<rect x="${x + 6}" y="${y + 6}" width="${cw - 12}" height="${ch - 46}" fill="${l.color}"/>
<text x="${x + 8}" y="${y + ch - 22}" class="t" font-size="12.5" font-weight="bold" fill="${C.ink}">${esc(name)}</text>
<text x="${x + 8}" y="${y + ch - 8}" class="t" font-size="11" font-style="italic" fill="${C.muted}">${l.pct.toFixed(1)}% of the canvas</text>`;
  }).join('');
  return svg(W, H, frame(W, H, heading(24, 38, 'The Palette', `Languages, by ${m.year} commits`) + chips), {
    title: `Languages pushed in ${m.year}: ` + m.languages.map((l) => `${l.name} ${l.pct.toFixed(1)}%`).join(', '), style: STYLE,
  });
}

export function highlights(m) {
  const W = 412, H = 320;
  const rows = highlightRows(m);
  const body = rows.map(([label, value, detail], i) => {
    const y = 84 + i * 38;
    return `<text x="24" y="${y + 9}" class="d" font-size="13" fill="${C.gold}">${roman(i + 1)}.</text>
<text x="54" y="${y}" class="sc" font-size="9" fill="${C.goldDark}">${label}</text>
<text x="54" y="${y + 17}" class="t" font-size="12" font-style="italic" fill="#3d372f">${esc(detail.includes('/') ? detail : detail.charAt(0).toUpperCase() + detail.slice(1))}</text>
<text x="388" y="${y + 12}" class="d" font-size="20" fill="${C.ink}" text-anchor="end">${esc(value)}</text>
${i < rows.length - 1 ? `<line x1="54" y1="${y + 27}" x2="388" y2="${y + 27}" stroke="${C.rule}" stroke-width=".8"/>` : ''}`;
  }).join('');
  return svg(W, H, frame(W, H, heading(24, 38, "Curator's Notes", `Remarks on ${m.year}`) + body), {
    title: `Highlights of ${m.year}: ` + rows.map((r) => `${r[0].toLowerCase()} ${r[1]}`).join(', '), style: STYLE,
  });
}

export function activity(m) {
  const W = 840, H = 230, x0 = 66, y0 = 74, p = 14, s = 11.2;
  const g = yearGrid(m);
  const fills = ['#e7dfcf', '#e6c890', '#c99a4f', '#a5552f', '#6e2420'];
  const tiles = g.cells.map((c) => `<rect x="${(x0 + c.col * p).toFixed(1)}" y="${(y0 + c.row * p).toFixed(1)}" width="${s}" height="${s}" fill="${c.future ? '#f3eee4' : fills[c.level]}"><title>${c.iso}: ${c.count}</title></rect>`).join('');
  const gw = g.cols * p - (p - s), gh = 7 * p - (p - s);
  const fr = `<rect x="${x0 - 12}" y="${y0 - 12}" width="${gw + 24}" height="${gh + 24}" fill="none" stroke="url(#gilt2)" stroke-width="6"/>
<rect x="${x0 - 7}" y="${y0 - 7}" width="${gw + 14}" height="${gh + 14}" fill="#d6cbb5"/>`;
  const months = g.monthCols.map((mc) => `<text x="${(x0 + mc.col * p).toFixed(1)}" y="${y0 - 20}" class="t" font-size="9.5" font-style="italic" fill="${C.muted}">${monthName(mc.month)}</text>`).join('');
  const wd = [['Mon', 1], ['Wed', 3], ['Fri', 5]].map(([t, r]) => `<text x="${x0 - 18}" y="${y0 + r * p + 9}" class="t" font-size="9" font-style="italic" fill="${C.muted}" text-anchor="end">${t}</text>`).join('');
  const legend = fills.map((f, i) => `<rect x="${W - 118 + i * 14}" y="${H - 34}" width="${s}" height="${s}" fill="${f}"/>`).join('');
  const body = `<defs><linearGradient id="gilt2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.goldLight}"/><stop offset=".5" stop-color="${C.gold}"/><stop offset="1" stop-color="${C.goldDark}"/></linearGradient></defs>
${fr}${months}${wd}${tiles}
<text x="28" y="${H - 34}" class="t" font-size="12.5" font-style="italic" fill="${C.ink}">Mosaic of Days, ${m.year}</text>
<text x="28" y="${H - 18}" class="t" font-size="10.5" fill="${C.muted}">${fmt(m.contributions)} contributions set as tesserae · ${m.activeDays} active days · one tile per day</text>
<text x="${W - 124}" y="${H - 25}" class="t" font-size="9.5" font-style="italic" fill="${C.muted}" text-anchor="end">Fewer</text>${legend}
<text x="${W - 44}" y="${H - 25}" class="t" font-size="9.5" font-style="italic" fill="${C.muted}">More</text>`;
  return svg(W, H, frame(W, H, body), { title: `Contribution mosaic for ${m.year}`, style: STYLE });
}

export function footer() {
  const W = 840, H = 100;
  const body = `<line x1="250" y1="40" x2="405" y2="40" stroke="${C.gold}"/><line x1="435" y1="40" x2="590" y2="40" stroke="${C.gold}"/>
<rect x="414" y="34" width="12" height="12" transform="rotate(45 420 40)" fill="${C.gold}"/>
<text x="420" y="70" class="t" font-size="14" font-style="italic" fill="${C.ink}" text-anchor="middle">Thank you for visiting. Please exit through the gift shop.</text>`;
  return svg(W, H, frame(W, H, body), { title: 'Thank you for visiting', style: STYLE });
}
