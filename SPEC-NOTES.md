# SPEC-NOTES

You did not send the project guide text, only the two reference screenshots and your requirements list. So every technical choice below is **my default**, inferred from those screenshots and your file list. Change any of it in `profile/config.json` or the files named here.

## What was built

| Section | File (dark + light) | Notes |
|---|---|---|
| 1 Header | `header-*.svg` | Pixel portrait of `avatar.jpg` in its own colours, red pixel wordmark "RISHABH", tagline, location |
| 2 About | `about-*.svg` | `git log --graph` style list of your four messages |
| 3 Stack | `stack-*.svg` | Nine icon tiles |
| 4 Stats | `stats-*.svg` | **Sample data**, badged until `fetch.mjs` has real data |
| 5 Languages | `languages-*.svg` | **Sample data**, same rule |
| 6 Streak | `streak-*.svg` | **Sample data**, red contribution heatmap, streaks computed from it |
| 7 Projects | `projects-*.svg` | Four cards; Team ARC is dashed with "repo link not set" |
| 8 Links | `links-*.svg` | GitHub and LinkedIn set; Instagram and Email show "not set" |
| 9 Footer | `footer-*.svg` | Your footer text between two pixel strips |

All 18 files are in `profile/cards/`. `README.md` and `profile/preview.html` are generated alongside them.

## File structure

```
package.json, package-lock.json, .gitignore
README.md                    generated; do not hand-edit
SPEC-NOTES.md
.github/workflows/profile-cards.yml
profile/
  config.json                all content and settings
  sample-data.json           labelled placeholder stats
  fetch.mjs                  GitHub GraphQL -> profile/data/stats.json (git-ignored)
  render.mjs                 builds cards, README, preview
  validate.mjs               checks the output (also runs in the workflow)
  serve.mjs                  `npm run preview` static server (optional; preview.html also opens from disk)
  preview.html               generated local preview
  assets/avatar.jpg
  cards/                     the 18 SVGs
  lib/                       theme, animation, font, icons, mosaic, one module per card
```

`lib/` is my addition to keep `render.mjs` small. It is not in your list.

## Design assumptions

- **Width:** 846 px for every card, taken from the README column in the screenshots. Heights follow the content.
- **Palette** (sampled by eye from the screenshots, not from a spec):
  - Dark: card `#160a0b`, border `#33161a`, unlit cell `#281215`, text `#f6ebe6`, red `#e5171d`.
  - Light: card `#fcf1ec` (cream/pale pink), border `#ebd0c7`, unlit cell `#f1dad2`, text `#2a1316`, red `#d6131a`.
  - Small text uses a slightly different red (`redText`) so it passes contrast. All text pairs are checked at 4.5:1 or better by `validate.mjs`.
- **Type:** JetBrains Mono, embedded in each SVG as a subset (only the glyphs that card uses). SVG-in-`<img>` cannot load web fonts, so embedding is required. Ligatures are off so `--graph` stays `--graph`.
- **Portrait:** your photo is cropped to face and shoulders, downsampled to a 40x40 grid, and drawn in its real colours (no tint). Only the outer edge fades out (fill-opacity) so the square melts into the grid. Crop and grid size are in `config.json` under `header.avatar`.
- **Wordmark:** 5x7 pixel letters on a grid, same construction as the reference "NEEV". Seven letters fit the same box by using smaller cells.

## Animation

- One shared system (`lib/anim.mjs`): each element **builds** (stepped fade or scale, in a wave), **holds** about 8 s, **clears**, and **repeats**.
- Cycle length is 14 s (`animation.cycleSeconds`). The wave is spread over about 3 s using delay buckets of 0.075 s.
- `prefers-reduced-motion: reduce` removes every animation and shows the finished frame. This is a CSS rule inside each SVG.
- Verified in Chrome by seeking each card's animations: starts blank, builds, holds with everything visible, starts clearing, and is fully visible again in the 2nd and 3rd loops.

## Data and honesty rules

- **Stats, Languages and Streak** use `profile/sample-data.json` plus a seeded placeholder calendar. Each of those three cards shows a **SAMPLE DATA** badge and says so in its screen-reader description. Nothing there is real.
- When `profile/data/stats.json` exists with `"source": "github-api"`, the badge disappears and real numbers are used. `fetch.mjs` writes that file.
- **About hashes** are the first 7 hex characters of SHA-1 of each message. They look like commit hashes but are not real ones.
- **About time labels** ("today", "this week", "last month", "2026") are display text from `config.json`, not claimed commit dates.
- **Team ARC** has `repo: null`. No URL is invented, and the README lists it as "in development" without a link. To change it, set `projects.items[3].repo`. Remove `status` when it is ready.
- **Instagram and Email** are `url: null`. Set `url` (and `display` for email) to fill them in; the README link row picks them up automatically.

## Icons

`simple-icons` v16 no longer ships **VS Code, Microsoft PowerPoint or LinkedIn**. I did not substitute look-alikes:
- VS Code is a generic `</>` pixel glyph, PowerPoint a generic slide-with-bars pixel glyph, LinkedIn an outlined "in" tile, Email a pixel envelope. The labels carry the meaning.
- Everything else (HTML, CSS, C++, MySQL, JavaScript, Git, GitHub, Instagram) is the real brand icon, recoloured only where the brand colour would be unreadable on the tile.

## README and links

- An image inside a README cannot hold per-item links, so under the **Projects** and **Links** cards the generated README adds a small row of real text links (set repos and set profiles only).
- Images use `https://raw.githubusercontent.com/Rishabh-chaurasia-tech/Rishabh-chaurasia-tech/main/profile/cards/...` inside `<picture>` tags that follow GitHub's theme. If your default branch is not `main`, change `repo.branch`.

## Workflow (`.github/workflows/profile-cards.yml`)

- Runs daily at 03:17 UTC, on manual dispatch, and when config, renderer or assets change on `main`.
- Steps: `npm ci`, `fetch.mjs`, `render.mjs`, `validate.mjs`, then commits `README.md`, `profile/cards` and `profile/preview.html` if they changed (`[skip ci]`).
- Needs `contents: write` (set in the file). The built-in `GITHUB_TOKEN` reads public data only. For private contributions add a `PROFILE_TOKEN` secret with `read:user`.
- A failed fetch fails the run on purpose, so sample data is never silently published over real data.

## What I could not verify

- **The live GitHub API.** This sandbox cannot reach api.github.com. `fetch.mjs` was tested end to end against a local mock that returns the GraphQL shape (pagination, language totals, calendar, streaks, badge removal), but not against GitHub itself. The first workflow run is the real test.
- **How github.com renders the SVGs.** I tested in Chrome as a standalone image, in a page, and with `prefers-color-scheme` and `prefers-reduced-motion`. GitHub proxies images through its own cache, which can delay updates by a few minutes.
- **The guide itself.** Anything the guide specified that is not in your message or the screenshots (exact sizes, schema names, timings) may differ from what I chose.

## Commands

```
npm install        # first time
npm run render     # rebuild cards, README, preview from config.json
npm run build      # fetch (needs GITHUB_TOKEN) + render
npm run validate   # about 60 checks on the output
npm run preview    # http://localhost:4173/profile/preview.html
```
