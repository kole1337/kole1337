// Fetches this year's activity from the GitHub GraphQL API and turns it into
// the numbers the cards display. No dependencies: uses Node's built-in fetch.

const API = 'https://api.github.com/graphql';

const QUERY = `
query ($login: String!, $from: DateTime!, $to: DateTime!, $merged: String!) {
  user(login: $login) {
    login
    name
    followers { totalCount }
    repositories(ownerAffiliations: OWNER, isFork: false, first: 100,
                 orderBy: { field: STARGAZERS, direction: DESC }) {
      totalCount
      nodes { stargazerCount }
    }
    contributionsCollection(from: $from, to: $to) {
      totalCommitContributions
      totalPullRequestContributions
      totalPullRequestReviewContributions
      totalIssueContributions
      totalRepositoriesWithContributedCommits
      restrictedContributionsCount
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount } }
      }
      commitContributionsByRepository(maxRepositories: 100) {
        contributions { totalCount }
        repository {
          nameWithOwner
          isPrivate
          languages(first: 10, orderBy: { field: SIZE, direction: DESC }) {
            edges { size node { name color } }
          }
        }
      }
    }
  }
  merged: search(query: $merged, type: ISSUE, first: 1) { issueCount }
}`;

export async function fetchActivity({ login, token, now = new Date() }) {
  const year = now.getUTCFullYear();
  const from = new Date(Date.UTC(year, 0, 1)).toISOString();
  const to = now.toISOString();
  const merged = `author:${login} type:pr is:merged merged:>=${year}-01-01`;

  const res = await fetch(API, {
    method: 'POST',
    headers: {
      Authorization: `bearer ${token}`,
      'Content-Type': 'application/json',
      'User-Agent': 'profile-cards',
    },
    body: JSON.stringify({ query: QUERY, variables: { login, from, to, merged } }),
  });
  if (!res.ok) throw new Error(`GitHub API ${res.status}: ${await res.text()}`);
  const json = await res.json();
  if (json.errors) throw new Error(`GitHub API: ${JSON.stringify(json.errors)}`);
  return { raw: json.data, now };
}

// ---------------------------------------------------------------------------

const DAY = 86_400_000;
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function computeMetrics({ raw, now }) {
  const user = raw.user;
  const cc = user.contributionsCollection;
  const year = now.getUTCFullYear();
  const todayKey = now.toISOString().slice(0, 10);

  // Daily counts, only up to today.
  const days = cc.contributionCalendar.weeks
    .flatMap((w) => w.contributionDays)
    .filter((d) => d.date.startsWith(String(year)) && d.date <= todayKey)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((d) => ({ date: d.date, count: d.contributionCount }));

  // Streaks
  let longest = { len: 0, start: null, end: null };
  let run = { len: 0, start: null };
  for (const d of days) {
    if (d.count > 0) {
      if (run.len === 0) run.start = d.date;
      run.len += 1;
      if (run.len > longest.len) longest = { len: run.len, start: run.start, end: d.date };
    } else run = { len: 0, start: null };
  }
  let current = 0;
  let currentStart = null;
  {
    let i = days.length - 1;
    if (i >= 0 && days[i].count === 0) i -= 1; // today not over yet
    while (i >= 0 && days[i].count > 0) { current += 1; currentStart = days[i].date; i -= 1; }
  }

  const busiest = days.reduce((best, d) => (d.count > (best?.count ?? -1) ? d : best), null);
  const byWeekday = Array(7).fill(0);
  for (const d of days) byWeekday[new Date(d.date + 'T00:00:00Z').getUTCDay()] += d.count;
  const wdMax = Math.max(...byWeekday);
  const wdSum = byWeekday.reduce((a, b) => a + b, 0) || 1;
  const bestWeekday = WEEKDAYS[byWeekday.indexOf(wdMax)];
  const bestWeekdayPct = Math.round((100 * wdMax) / wdSum);
  const activeDays = days.filter((d) => d.count > 0).length;

  // Languages, weighted by how many commits landed in each repo this year.
  const langTotals = new Map();
  let topRepo = null;
  for (const r of cc.commitContributionsByRepository) {
    const commits = r.contributions.totalCount;
    const repo = r.repository;
    if (!topRepo || commits > topRepo.commits) {
      topRepo = { name: repo.isPrivate ? 'a private repo' : repo.nameWithOwner, commits };
    }
    const edges = repo.languages.edges;
    const size = edges.reduce((s, e) => s + e.size, 0);
    if (!size) continue;
    for (const e of edges) {
      const prev = langTotals.get(e.node.name) ?? { name: e.node.name, color: e.node.color || '#888888', weight: 0 };
      prev.weight += commits * (e.size / size);
      langTotals.set(e.node.name, prev);
    }
  }
  const langSum = [...langTotals.values()].reduce((s, l) => s + l.weight, 0) || 1;
  let languages = [...langTotals.values()]
    .sort((a, b) => b.weight - a.weight)
    .map((l) => ({ ...l, pct: (l.weight / langSum) * 100 }));
  if (languages.length > 6) {
    const rest = languages.slice(5).reduce((s, l) => s + l.pct, 0);
    languages = [...languages.slice(0, 5), { name: 'Other', color: '#9aa0a6', pct: rest }];
  }

  const stars = user.repositories.nodes.reduce((s, r) => s + r.stargazerCount, 0);
  const elapsed = Math.floor((Date.parse(todayKey) - Date.UTC(year, 0, 1)) / DAY) + 1;

  return {
    login: user.login,
    year,
    today: todayKey,
    updated: now.toISOString().slice(0, 10),
    contributions: cc.contributionCalendar.totalContributions,
    commits: cc.totalCommitContributions,
    prs: cc.totalPullRequestContributions,
    prsMerged: raw.merged.issueCount,
    reviews: cc.totalPullRequestReviewContributions,
    issues: cc.totalIssueContributions,
    repos: cc.totalRepositoriesWithContributedCommits,
    privateContributions: cc.restrictedContributionsCount,
    stars,
    followers: user.followers.totalCount,
    days,
    streak: { current, currentStart, longest },
    busiest,
    bestWeekday,
    bestWeekdayPct,
    activeDays,
    elapsedDays: elapsed,
    topRepo,
    languages,
  };
}

// ---------------------------------------------------------------------------
// Deterministic sample data so the cards can be previewed without a token.

export function demoActivity(now = new Date()) {
  const year = now.getUTCFullYear();
  let seed = 1337;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const weeks = [];
  let week = [];
  for (let t = Date.UTC(year, 0, 1); t <= now.getTime(); t += DAY) {
    const d = new Date(t);
    const wd = d.getUTCDay();
    const base = wd === 0 || wd === 6 ? 0.35 : 0.8;
    const burst = Math.sin(t / (DAY * 23)) > 0.6 ? 2.2 : 1;
    const count = rnd() < base ? Math.floor(rnd() * 9 * burst) : 0;
    week.push({ date: d.toISOString().slice(0, 10), contributionCount: count });
    if (wd === 6) { weeks.push({ contributionDays: week }); week = []; }
  }
  if (week.length) weeks.push({ contributionDays: week });
  const total = weeks.flatMap((w) => w.contributionDays).reduce((s, d) => s + d.contributionCount, 0);
  const repo = (name, commits, langs) => ({
    contributions: { totalCount: commits },
    repository: {
      nameWithOwner: name, isPrivate: false,
      languages: { edges: langs.map(([n, c, s]) => ({ size: s, node: { name: n, color: c } })) },
    },
  });
  return {
    now,
    raw: {
      user: {
        login: 'kole1337', name: 'Nikola Parushev', followers: { totalCount: 42 },
        repositories: { totalCount: 31, nodes: [{ stargazerCount: 48 }, { stargazerCount: 21 }, { stargazerCount: 9 }] },
        contributionsCollection: {
          totalCommitContributions: Math.round(total * 0.78),
          totalPullRequestContributions: 96,
          totalPullRequestReviewContributions: 141,
          totalIssueContributions: 27,
          totalRepositoriesWithContributedCommits: 14,
          restrictedContributionsCount: 0,
          contributionCalendar: { totalContributions: total, weeks },
          commitContributionsByRepository: [
            repo('kole1337/stazh-platform', 412, [['TypeScript', '#3178c6', 900], ['CSS', '#663399', 120], ['JavaScript', '#f1e05a', 60]]),
            repo('kole1337/ocg-tools', 233, [['TypeScript', '#3178c6', 400], ['Java', '#b07219', 300]]),
            repo('kole1337/msc-security-labs', 141, [['Python', '#3572A5', 500], ['Shell', '#89e051', 120], ['C', '#555555', 90]]),
            repo('kole1337/dotfiles', 30, [['Shell', '#89e051', 100]]),
            repo('kole1337/vue-playground', 25, [['Vue', '#41b883', 300], ['JavaScript', '#f1e05a', 80]]),
          ],
        },
      },
      merged: { issueCount: 81 },
    },
  };
}
