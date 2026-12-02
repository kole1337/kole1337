# Setting up your profile README

These files go in your profile repository: **github.com/kole1337/kole1337**, the repo named after your username.

## 1. Copy everything in

```
README.space.md / README.museum.md / README.tapestry.md
assets/                       ← the cards (refreshed by the Action)
scripts/                      ← the generator (no dependencies, Node 20+)
.github/workflows/profile-cards.yml
```

## 2. Pick a theme

Rename the one you want to `README.md`. You can keep the other two in the repo. The Action redraws all three every day, so you can switch whenever you like.

## 3. (Recommended) Count your private work

By default the Action uses GitHub's built-in token. That token only sees **public** activity, and a lot of your OCG and Stazh work is probably in private repos. To count it:

1. Create a **classic** personal access token (Settings → Developer settings → Personal access tokens → Tokens (classic)) with the `repo` and `read:user` scopes.
2. In the profile repo, open Settings → Secrets and variables → Actions → **New repository secret**. Name it `STATS_TOKEN` and paste the token.

Private repo names are never printed on the cards. If your top repo is private, it shows as "a private repo".

## 4. Run it once

Go to Actions → **Profile cards** → **Run workflow**. About 20 seconds later the cards are filled with your real numbers. After that it runs every day at 03:17 UTC, and again whenever you push a change to `scripts/`.

## Editing

- **Roles, tagline, location** → `scripts/profile.config.mjs` (one place, used by all three themes)
- **Text and books** → the README itself
- **Preview locally without a token** → `node scripts/generate.mjs --demo` (uses fake numbers, so don't commit the result)

## What the numbers mean

Every stat covers **1 January to today** of the current year. The exceptions are stars and followers, which are all-time totals.

| Card | Source |
| --- | --- |
| Contributions | Your contribution-graph total for the year |
| Commits / PRs opened / Reviews | GitHub's `contributionsCollection` for the year |
| PRs merged | Your PRs merged since 1 Jan (includes PRs opened last year) |
| Languages | Each repo's language mix, weighted by how many commits you pushed to it this year |
| Streaks, busiest day, best weekday | Calculated from the daily contribution calendar |
