// SPACE — mission control, star maps and orbiting languages.
import { esc, fmt, shortDate, monthName, rng, svg, yearGrid } from '../lib/svg.mjs';

const C = {
  bg0: '#05060f', bg1: '#0d1236', line: '#232b63', text: '#eef1ff', dim: '#8d96c4',
  cyan: '#3ee8ff', magenta: '#ff5fd2', amber: '#ffb547', green: '#5dffa8', violet: '#8b6cff',
};
const MONO = `'JetBrains Mono','SFMono-Regular',Menlo,Consolas,'Liberation Mono',monospace`;
const SANS = `'Space Grotesk','Segoe UI','Helvetica Neue',Arial,sans-serif`;
const ACCENTS = [C.cyan, C.magenta, C.amber];

const STYLE = `
.mono{font-family:${MONO}}
.sans{font-family:${SANS}}
@keyframes twinkle{0%,100%{opacity:.25}50%{opacity:1}}
.tw1{animation:twinkle 3.2s ease-in-out infinite}
.tw2{animation:twinkle 4.6s ease-in-out infinite 1.1s}
.tw3{animation:twinkle 5.8s ease-in-out infinite 2.3s}
@keyframes blink{0%,60%{opacity:1}61%,100%{opacity:.15}}
.blink{animation:blink 1.6s steps(1) infinite}
`;

function starfield(w, h, n, seed, { bright = false } = {}) {
  const r = rng(seed);
  let out = '';
  for (let i = 0; i < n; i++) {
    const x = (r() * w).toFixed(1), y = (r() * h).toFixed(1);
    const rad = (bright ? 0.4 + r() * 1.3 : 0.3 + r() * 0.8).toFixed(2);
    const op = (0.25 + r() * 0.6).toFixed(2);
    const cls = r() < (bright ? 0.35 : 0.15) ? ` class="tw${1 + Math.floor(r() * 3)}"` : '';
    out += `<circle cx="${x}" cy="${y}" r="${rad}" fill="#fff" opacity="${op}"${cls}/>`;
  }
  return out;
}

function frame(w, h, id, inner, seed = 7) {
  const b = 14; // bracket length
  const corners = [[8, 8, 1, 1], [w - 8, 8, -1, 1], [8, h - 8, 1, -1], [w - 8, h - 8, -1, -1]]
    .map(([x, y, sx, sy]) => `<path d="M${x},${y + sy * b} V${y} H${x + sx * b}" fill="none" stroke="${C.cyan}" stroke-width="1.5" opacity=".8"/>`)
    .join('');
  return `<defs>
  <radialGradient id="${id}-bg" cx="78%" cy="18%" r="95%">
    <stop offset="0" stop-color="#1b1652"/><stop offset=".55" stop-color="${C.bg1}"/><stop offset="1" stop-color="${C.bg0}"/>
  </radialGradient>
  <clipPath id="${id}-clip"><rect width="${w}" height="${h}" rx="14"/></clipPath>
</defs>
<g clip-path="url(#${id}-clip)">
  <rect width="${w}" height="${h}" fill="url(#${id}-bg)"/>
  ${starfield(w, h, Math.round((w * h) / 2600), seed)}
  ${inner}
</g>
<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="14" fill="none" stroke="${C.line}"/>
${corners}`;
}

const title = (x, y, text, right = '') => `
<text x="${x}" y="${y}" class="mono" font-size="12" letter-spacing="3" fill="${C.cyan}">${esc(text)}</text>
${right ? `<text x="${right.x}" y="${y}" class="mono" font-size="10" letter-spacing="1.5" fill="${C.dim}" text-anchor="end">${esc(right.text)}</text>` : ''}`;

// ---------------------------------------------------------------------------

export function header(cfg) {
  const W = 840, H = 260, px = 680, py = 128;
  const ring = (rx, ry, upper) => `M${px - rx},${py} A${rx},${ry} 0 0 ${upper ? 1 : 0} ${px + rx},${py}`;
  const body = `
<defs>
  <radialGradient id="planet" cx="35%" cy="30%" r="80%">
    <stop offset="0" stop-color="#b9a6ff"/><stop offset=".45" stop-color="#6a4be0"/><stop offset="1" stop-color="#1a0f4d"/>
  </radialGradient>
  <linearGradient id="ringg" x1="0" x2="1"><stop offset="0" stop-color="${C.cyan}" stop-opacity=".1"/><stop offset=".5" stop-color="${C.cyan}" stop-opacity=".9"/><stop offset="1" stop-color="${C.magenta}" stop-opacity=".15"/></linearGradient>
  <linearGradient id="trail" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient>
  <filter id="blur40" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="38"/></filter>
  <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
</defs>
<ellipse cx="560" cy="70" rx="210" ry="80" fill="${C.magenta}" opacity=".18" filter="url(#blur40)"/>
<ellipse cx="760" cy="210" rx="180" ry="70" fill="${C.cyan}" opacity=".14" filter="url(#blur40)"/>
<ellipse cx="160" cy="250" rx="220" ry="60" fill="${C.violet}" opacity=".16" filter="url(#blur40)"/>
${starfield(W, H, 150, 1337, { bright: true })}

<g style="animation:shoot 9s linear infinite 2s;opacity:0">
  <line x1="0" y1="0" x2="90" y2="0" stroke="url(#trail)" stroke-width="1.6" transform="translate(200,40) rotate(18)"/>
</g>

<circle cx="${px}" cy="${py}" r="112" fill="none" stroke="${C.dim}" stroke-opacity=".35" stroke-dasharray="2 5"/>
<g transform="rotate(-16 ${px} ${py})">
  <path d="${ring(104, 24, true)}" fill="none" stroke="url(#ringg)" stroke-width="5" opacity=".75"/>
  <path d="${ring(88, 19, true)}" fill="none" stroke="url(#ringg)" stroke-width="2" opacity=".5"/>
</g>
<circle cx="${px}" cy="${py}" r="56" fill="url(#planet)" filter="url(#glow)"/>
<path d="M${px - 50},${py - 8} q50,-14 100,4" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="5"/>
<path d="M${px - 54},${py + 12} q54,-10 108,6" fill="none" stroke="#000" stroke-opacity=".15" stroke-width="7"/>
<g transform="rotate(-16 ${px} ${py})">
  <path d="${ring(104, 24, false)}" fill="none" stroke="url(#ringg)" stroke-width="5"/>
  <path d="${ring(88, 19, false)}" fill="none" stroke="url(#ringg)" stroke-width="2" opacity=".7"/>
</g>
<g style="transform-origin:${px}px ${py}px;animation:orbit 22s linear infinite">
  <circle cx="${px + 112}" cy="${py}" r="6" fill="#d8dcff"/>
  <circle cx="${px + 110}" cy="${py - 2}" r="6" fill="#000" opacity=".25"/>
</g>

<text x="44" y="64" class="mono" font-size="12" letter-spacing="3.5" fill="${C.cyan}">MISSION CONTROL  //  @${esc(cfg.login.toUpperCase())}</text>
<text x="42" y="124" class="sans" font-size="48" font-weight="700" fill="${C.text}" letter-spacing="-.5">${esc(cfg.name)}</text>
<text x="44" y="158" class="sans" font-size="17" fill="#b4bcec">${esc(cfg.tagline)}</text>
<text x="44" y="202" class="mono" font-size="11" letter-spacing="1.5" fill="${C.dim}">LAT ${esc(cfg.location.lat)}  ·  LON ${esc(cfg.location.lon)}  ·  ${esc(cfg.location.city.toUpperCase())}, UK</text>
<circle cx="49" cy="224" r="4" fill="${C.green}" class="blink"/>
<text x="61" y="228" class="mono" font-size="11" letter-spacing="1.5" fill="${C.green}">ALL SYSTEMS NOMINAL</text>`;
  return svg(W, H, frame(W, H, 'hdr', body, 99), {
    title: `${cfg.name} — ${cfg.tagline}`,
    style: STYLE + `
@keyframes orbit{to{transform:rotate(360deg)}}
@keyframes shoot{0%{opacity:0;transform:translate(0,0)}3%{opacity:1}12%{opacity:0;transform:translate(420px,136px)}100%{opacity:0}}`,
  });
}

const ICONS = {
  shield: (c) => `<path d="M0,-19 L15,-13 L15,1 C15,11 7,17 0,21 C-7,17 -15,11 -15,1 L-15,-13 Z" fill="none" stroke="${c}" stroke-width="2.2"/>
    <circle cx="0" cy="-2" r="4.2" fill="${c}"/><rect x="-1.8" y="0" width="3.6" height="9" rx="1" fill="${c}"/>`,
  code: (c) => `<g fill="none" stroke="${c}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
    <polyline points="-8,-11 -18,0 -8,11"/><polyline points="8,-11 18,0 8,11"/><line x1="4" y1="-15" x2="-4" y2="15"/></g>`,
  rocket: (c) => `<path d="M-4,11 L0,22 L4,11 Z" fill="${C.amber}" style="animation:flick .25s ease-in-out infinite alternate;transform-origin:0 11px"/>
    <path d="M0,-21 C9,-12 10,0 7,11 L-7,11 C-10,0 -9,-12 0,-21 Z" fill="none" stroke="${c}" stroke-width="2.2"/>
    <circle cx="0" cy="-5" r="3.6" fill="${c}"/>
    <path d="M-7,3 L-14,14 L-7,11 Z M7,3 L14,14 L7,11 Z" fill="${c}"/>`,
};

export function positions(cfg) {
  const W = 840, H = 260;
  const cols = [140, 420, 700];
  const patches = cfg.positions.map((p, i) => {
    const x = cols[i], y = 112, c = ACCENTS[i], r = 50;
    const code = `MSN-0${i + 1}  ·  ${p.short.toUpperCase()}  ·  `;
    return `
<g>
  <path id="arc${i}" d="M${x - 40},${y} a40,40 0 1,1 80,0 a40,40 0 1,1 -80,0" fill="none"/>
  <circle cx="${x}" cy="${y}" r="${r + 8}" fill="${c}" opacity=".08"/>
  <circle cx="${x}" cy="${y}" r="${r}" fill="#0a0e2a" stroke="${c}" stroke-width="2"/>
  <circle cx="${x}" cy="${y}" r="${r - 18}" fill="none" stroke="${c}" stroke-opacity=".35"/>
  <text class="mono" font-size="7.6" letter-spacing="1.6" fill="${c}"><textPath href="#arc${i}">${esc(code + code).slice(0, 64)}</textPath></text>
  <g transform="translate(${x},${y})">${ICONS[p.icon](c)}</g>
  <text x="${x}" y="196" class="sans" font-size="16" font-weight="700" fill="${C.text}" text-anchor="middle">${esc(p.role)}</text>
  <text x="${x}" y="216" class="mono" font-size="11.5" fill="${C.dim}" text-anchor="middle">${esc(p.org)}</text>
  <circle cx="${x - 40}" cy="235" r="3" fill="${c}" class="blink"/>
  <text x="${x - 30}" y="239" class="mono" font-size="9.5" letter-spacing="1.8" fill="${c}">${esc(p.status.toUpperCase())}</text>
</g>`;
  }).join('');
  const links = `<path d="M198,112 H362 M478,112 H642" stroke="${C.line}" stroke-dasharray="3 6"/>`;
  return svg(W, H, frame(W, H, 'pos', title(28, 36, 'ACTIVE MISSIONS', { x: W - 28, text: `${cfg.positions.length} IN FLIGHT` }) + links + patches, 21), {
    title: 'Current positions: ' + cfg.positions.map((p) => `${p.role} at ${p.org}`).join('; '),
    style: STYLE + '@keyframes flick{from{transform:scaleY(.7)}to{transform:scaleY(1.15)}}',
  });
}

export function overview(m) {
  const W = 840, H = 200;
  const tiles = [
    ['CONTRIBUTIONS', m.contributions, 'all activity'],
    ['COMMITS', m.commits, `${m.repos} repos touched`],
    ['PRS OPENED', m.prs, 'pull requests'],
    ['PRS MERGED', m.prsMerged, 'landed this year'],
    ['REVIEWS', m.reviews, 'PRs reviewed'],
    ['STARS', m.stars, 'across my repos'],
  ];
  const tw = 122, gap = 12, x0 = 24;
  const body = tiles.map(([label, val, sub], i) => {
    const x = x0 + i * (tw + gap), c = [C.cyan, C.text, C.magenta, C.green, C.amber, C.violet][i];
    return `<rect x="${x}" y="62" width="${tw}" height="112" rx="8" fill="#0a0f30" fill-opacity=".75" stroke="${C.line}"/>
<line x1="${x + 14}" y1="62" x2="${x + 44}" y2="62" stroke="${c}" stroke-width="2"/>
<text x="${x + tw / 2}" y="88" class="mono" font-size="9.5" letter-spacing="1.6" fill="${C.dim}" text-anchor="middle">${label}</text>
<text x="${x + tw / 2}" y="132" class="sans" font-size="31" font-weight="700" fill="${c}" text-anchor="middle">${fmt(val)}</text>
<text x="${x + tw / 2}" y="156" class="sans" font-size="11" fill="${C.dim}" text-anchor="middle">${esc(sub)}</text>`;
  }).join('');
  return svg(W, H, frame(W, H, 'ovr', title(28, 36, `FLIGHT LOG  ·  ${m.year}`, { x: W - 28, text: `JAN 1 → ${shortDate(m.today).toUpperCase()}  ·  UPDATED DAILY` }) + body, 3), {
    title: `${m.year}: ${m.contributions} contributions, ${m.commits} commits, ${m.prs} PRs opened, ${m.prsMerged} merged, ${m.reviews} reviews`,
    style: STYLE,
  });
}

export function languages(m) {
  const W = 412, H = 320, cx = 112, cy = 190;
  const langs = m.languages;
  const rings = langs.map((l, i) => {
    const r = 98 - i * 14, circ = 2 * Math.PI * r, len = Math.max(4, (l.pct / 100) * circ);
    return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${C.line}" stroke-width="1"/>
<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${l.color}" stroke-width="6" stroke-linecap="round"
  stroke-dasharray="${len.toFixed(1)} ${circ.toFixed(1)}" transform="rotate(${-90 + i * 38} ${cx} ${cy})"
  style="animation:draw 1.6s ease-out both ${(i * 0.15).toFixed(2)}s;--l:${len.toFixed(1)}"/>`;
  }).join('');
  const legend = langs.map((l, i) => {
    const y = 92 + i * 36, name = l.name.length > 14 ? l.name.slice(0, 13) + '…' : l.name;
    return `<circle cx="236" cy="${y - 4}" r="5" fill="${l.color}"/>
<text x="250" y="${y}" class="sans" font-size="13" fill="${C.text}">${esc(name)}</text>
<text x="388" y="${y}" class="mono" font-size="11.5" fill="${C.dim}" text-anchor="end">${l.pct.toFixed(1)}%</text>
<rect x="250" y="${y + 7}" width="138" height="2" rx="1" fill="${C.line}"/>
<rect x="250" y="${y + 7}" width="${Math.max(2, (138 * l.pct) / 100).toFixed(1)}" height="2" rx="1" fill="${l.color}"/>`;
  }).join('');
  const sun = `<circle cx="${cx}" cy="${cy}" r="12" fill="${C.amber}" opacity=".25"/><circle cx="${cx}" cy="${cy}" r="6" fill="${C.amber}"/>`;
  const empty = !langs.length ? `<text x="${W / 2}" y="190" class="mono" font-size="11" fill="${C.dim}" text-anchor="middle">NO SIGNAL YET</text>` : '';
  return svg(W, H, frame(W, H, 'lng', title(24, 36, 'LANGUAGES IN ORBIT') +
    `<text x="24" y="56" class="mono" font-size="9.5" letter-spacing="1" fill="${C.dim}">WEIGHTED BY ${m.year} COMMITS</text>` + rings + sun + legend + empty, 11), {
    title: `Languages pushed in ${m.year}: ` + langs.map((l) => `${l.name} ${l.pct.toFixed(1)}%`).join(', '),
    style: STYLE + '@keyframes draw{from{stroke-dasharray:0 1000}}',
  });
}

export function highlights(m) {
  const W = 412, H = 320;
  const rows = highlightRows(m);
  const body = rows.map(([label, value, detail], i) => {
    const y = 84 + i * 38;
    return `<text x="24" y="${y}" class="mono" font-size="9.5" letter-spacing="1.6" fill="${C.dim}">${label}</text>
<text x="24" y="${y + 17}" class="sans" font-size="12" fill="#c3c9ee">${esc(detail)}</text>
<text x="388" y="${y + 10}" class="sans" font-size="18" font-weight="700" fill="${[C.amber, C.magenta, C.cyan, C.green, C.text, C.violet][i]}" text-anchor="end">${esc(value)}</text>
${i < rows.length - 1 ? `<line x1="24" y1="${y + 26}" x2="388" y2="${y + 26}" stroke="${C.line}" stroke-dasharray="2 4"/>` : ''}`;
  }).join('');
  return svg(W, H, frame(W, H, 'hil', title(24, 36, 'TELEMETRY') +
    `<text x="24" y="56" class="mono" font-size="9.5" letter-spacing="1" fill="${C.dim}">FUN FACTS FROM ${m.year}</text>` + body, 17), {
    title: `Highlights of ${m.year}: ` + rows.map((r) => `${r[0].toLowerCase()} ${r[1]}`).join(', '),
    style: STYLE,
  });
}

export function highlightRows(m) {
  const s = m.streak;
  return [
    ['CURRENT STREAK', `${s.current} day${s.current === 1 ? '' : 's'}`, s.current ? `since ${shortDate(s.currentStart)}` : 'ready for liftoff'],
    ['LONGEST STREAK', `${s.longest.len} days`, s.longest.len ? `${shortDate(s.longest.start)} – ${shortDate(s.longest.end)}` : '—'],
    ['BUSIEST DAY', fmt(m.busiest?.count ?? 0), `contributions on ${shortDate(m.busiest?.date)}`],
    ['FAVOURITE WEEKDAY', m.bestWeekday, `${m.bestWeekdayPct}% of all contributions`],
    ['ACTIVE DAYS', `${m.activeDays} / ${m.elapsedDays}`, `${Math.round((100 * m.activeDays) / Math.max(1, m.elapsedDays))}% of the year so far`],
    ['TOP REPO', `${fmt(m.topRepo?.commits ?? 0)} commits`, truncate(m.topRepo?.name ?? '—', 30)],
  ];
}
const truncate = (s, n) => (s.length > n ? s.slice(0, n - 1) + '…' : s);

export function activity(m) {
  const W = 840, H = 220, x0 = 52, y0 = 70, p = 14.4;
  const g = yearGrid(m);
  const fills = ['#3a4377', '#6fa8ff', '#8fd3ff', '#c7f0ff', '#ffffff'];
  const radii = [0.9, 1.6, 2.3, 3.0, 3.8];
  const stars = g.cells.map((c) => {
    const x = (x0 + c.col * p).toFixed(1), y = (y0 + c.row * p).toFixed(1);
    if (c.future) return `<circle cx="${x}" cy="${y}" r=".6" fill="#3a4377" opacity=".35"/>`;
    const tw = c.level === 4 ? ` class="tw${1 + (c.col % 3)}" filter="url(#sg)"` : '';
    return `<circle cx="${x}" cy="${y}" r="${radii[c.level]}" fill="${fills[c.level]}"${tw}><title>${c.iso}: ${c.count}</title></circle>`;
  }).join('');
  const top = [...g.cells].filter((c) => !c.future && c.count > 0).sort((a, b) => b.count - a.count).slice(0, 9)
    .sort((a, b) => a.iso.localeCompare(b.iso));
  const constellation = top.length > 1
    ? `<polyline points="${top.map((c) => `${(x0 + c.col * p).toFixed(1)},${(y0 + c.row * p).toFixed(1)}`).join(' ')}" fill="none" stroke="${C.cyan}" stroke-opacity=".4" stroke-width=".9" stroke-dasharray="3 3"/>`
    : '';
  const months = g.monthCols.map((mc) => `<text x="${(x0 + mc.col * p - 3).toFixed(1)}" y="${y0 - 14}" class="mono" font-size="9" fill="${C.dim}">${monthName(mc.month).toUpperCase()}</text>`).join('');
  const wd = [['MON', 1], ['WED', 3], ['FRI', 5]].map(([t, r]) => `<text x="${x0 - 12}" y="${y0 + r * p + 3}" class="mono" font-size="8" fill="${C.dim}" text-anchor="end">${t}</text>`).join('');
  const legend = radii.map((r, i) => `<circle cx="${W - 112 + i * 14}" cy="196" r="${r}" fill="${fills[i]}"/>`).join('');
  const body = `<defs><filter id="sg" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
${title(28, 30, `STAR MAP  ·  ${m.year}`, { x: W - 28, text: 'ONE STAR PER DAY · BRIGHTER = BUSIER' })}
${months}${wd}${constellation}${stars}
<text x="28" y="200" class="mono" font-size="10.5" fill="${C.dim}" letter-spacing="1"><tspan fill="${C.text}">${fmt(m.contributions)}</tspan> CONTRIBUTIONS  ·  <tspan fill="${C.text}">${m.activeDays}</tspan> ACTIVE DAYS  ·  DOTTED LINE = TOP 9 DAYS</text>
<text x="${W - 124}" y="200" class="mono" font-size="9" fill="${C.dim}" text-anchor="end">DIM</text>${legend}
<text x="${W - 44}" y="200" class="mono" font-size="9" fill="${C.dim}">BRIGHT</text>`;
  return svg(W, H, frame(W, H, 'act', body, 5), { title: `Contribution star map for ${m.year}`, style: STYLE });
}

export function footer() {
  const W = 840, H = 110;
  const body = `<defs>
  <radialGradient id="atmo" cx="50%" cy="100%" r="70%"><stop offset=".86" stop-color="${C.cyan}" stop-opacity="0"/><stop offset=".93" stop-color="${C.cyan}" stop-opacity=".45"/><stop offset="1" stop-color="${C.cyan}" stop-opacity="0"/></radialGradient>
  <linearGradient id="ground" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1f7a"/><stop offset="1" stop-color="#05060f"/></linearGradient>
</defs>
<ellipse cx="420" cy="760" rx="760" ry="700" fill="url(#atmo)"/>
<ellipse cx="420" cy="770" rx="700" ry="690" fill="url(#ground)"/>
<text x="420" y="50" class="mono" font-size="11" letter-spacing="4" fill="${C.dim}" text-anchor="middle">END OF TRANSMISSION  ·  THANKS FOR VISITING</text>`;
  return svg(W, H, frame(W, H, 'ftr', body, 404), { title: 'End of transmission', style: STYLE });
}
