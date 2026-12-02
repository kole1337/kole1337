#!/usr/bin/env node
// Renders every card for every theme into assets/<theme>/.
//
//   GH_TOKEN=... node scripts/generate.mjs           live data for this year
//   node scripts/generate.mjs --demo                 sample data, no token needed
//   node scripts/generate.mjs --theme space          one theme only

import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import cfg from './profile.config.mjs';
import { fetchActivity, computeMetrics, demoActivity } from './lib/data.mjs';
import * as space from './themes/space.mjs';
import * as museum from './themes/museum.mjs';
import * as tapestry from './themes/tapestry.mjs';

const THEMES = { space, museum, tapestry };
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const demo = args.includes('--demo');
const only = args.includes('--theme') ? args[args.indexOf('--theme') + 1] : null;
const outDir = args.includes('--out') ? args[args.indexOf('--out') + 1] : join(root, 'assets');

const login = process.env.GH_LOGIN || cfg.login;
const token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN;
if (!demo && !token) {
  console.error('Set GH_TOKEN (or run with --demo).');
  process.exit(1);
}

const activity = demo ? demoActivity() : await fetchActivity({ login, token });
const m = computeMetrics(activity);
const profile = { ...cfg, login };

for (const [name, theme] of Object.entries(THEMES)) {
  if (only && only !== name) continue;
  const dir = join(outDir, name);
  await mkdir(dir, { recursive: true });
  const cards = {
    header: theme.header(profile),
    positions: theme.positions(profile),
    overview: theme.overview(m),
    languages: theme.languages(m),
    highlights: theme.highlights(m),
    activity: theme.activity(m),
    footer: theme.footer(profile),
  };
  for (const [card, content] of Object.entries(cards)) await writeFile(join(dir, `${card}.svg`), content);
  console.log(`✓ ${name}: ${Object.keys(cards).length} cards`);
}
console.log(`${m.year}: ${m.contributions} contributions · ${m.commits} commits · ${m.prs} PRs (${m.prsMerged} merged) · ${m.languages.length} languages`);
