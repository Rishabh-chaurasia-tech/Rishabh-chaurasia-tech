// Fetches real GitHub numbers into profile/data/stats.json (git-ignored). Usage: GITHUB_TOKEN=... node profile/fetch.mjs
// Without a token it does nothing and render.mjs keeps using the clearly labelled SAMPLE data.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const QUERY = `query($login:String!,$after:String){
  user(login:$login){
    pullRequests{totalCount}
    issues{totalCount}
    contributionsCollection{
      totalCommitContributions
      contributionCalendar{weeks{contributionDays{contributionCount}}}
    }
    repositories(ownerAffiliations:OWNER,isFork:false,privacy:PUBLIC,first:100,after:$after){
      totalCount
      pageInfo{hasNextPage endCursor}
      nodes{stargazerCount languages(first:10,orderBy:{field:SIZE,direction:DESC}){edges{size node{name}}}}
    }
  }
}`;

/** Pure transform from the GraphQL pages to the shape render.mjs reads. Exported for testing. */
export function transform(pages, generatedAt = new Date().toISOString()) {
  const first = pages[0].data.user;
  const repos = pages.flatMap((p) => p.data.user.repositories.nodes);
  const bytes = new Map();
  for (const r of repos) for (const e of r.languages.edges) bytes.set(e.node.name, (bytes.get(e.node.name) || 0) + e.size);
  const weeks = first.contributionsCollection.contributionCalendar.weeks.map((w) => w.contributionDays.map((d) => d.contributionCount));
  if (weeks[0] && weeks[0].length < 7) weeks[0] = [...Array(7 - weeks[0].length).fill(0), ...weeks[0]]; // pad the first partial week
  return {
    source: 'github-api',
    generatedAt,
    stats: {
      stars: repos.reduce((a, r) => a + r.stargazerCount, 0),
      commits: first.contributionsCollection.totalCommitContributions,
      prs: first.pullRequests.totalCount,
      issues: first.issues.totalCount,
      repos: first.repositories.totalCount,
    },
    languages: [...bytes].map(([name, b]) => ({ name, bytes: b })).sort((a, b) => b.bytes - a.bytes),
    calendar: weeks,
  };
}

async function gql(url, token, variables) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', 'User-Agent': 'profile-cards' },
    body: JSON.stringify({ query: QUERY, variables }),
  });
  if (!res.ok) throw new Error(`GitHub API ${res.status} ${res.statusText}`);
  const json = await res.json();
  if (json.errors) throw new Error('GitHub API errors: ' + JSON.stringify(json.errors));
  return json;
}

async function main() {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  const cfg = JSON.parse(await readFile(`${root}/profile/config.json`, 'utf8'));
  const token = process.env.GITHUB_TOKEN;
  if (!token) {
    console.log('fetch: no GITHUB_TOKEN set, keeping sample data (cards will be labelled SAMPLE DATA).');
    return;
  }
  const url = process.env.GITHUB_GRAPHQL_URL || 'https://api.github.com/graphql';
  const pages = [];
  let after = null;
  do {
    const page = await gql(url, token, { login: cfg.user.login, after });
    pages.push(page);
    const info = page.data.user.repositories.pageInfo;
    after = info.hasNextPage ? info.endCursor : null;
  } while (after);
  const out = transform(pages);
  await mkdir(`${root}/profile/data`, { recursive: true });
  await writeFile(`${root}/profile/data/stats.json`, JSON.stringify(out, null, 2) + '\n');
  console.log(`fetch: wrote profile/data/stats.json (${out.stats.repos} repos, ${out.calendar.length} weeks)`);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((e) => { console.error('fetch failed:', e.message); process.exit(1); });
}
