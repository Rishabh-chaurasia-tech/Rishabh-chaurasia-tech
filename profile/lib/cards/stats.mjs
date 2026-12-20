import { esc, r1 } from '../util.mjs';
import { header } from '../svg.mjs';
import { isSample } from '../data.mjs';

export const id = 'stats';
const TILES = [
  ['stars', 'Stars'],
  ['commits', 'Commits, last year'],
  ['prs', 'Pull requests'],
  ['issues', 'Issues'],
  ['repos', 'Repositories'],
];

export function build({ T, cfg, data }) {
  const sample = isSample(data);
  let body = header(T, 'stats', cfg.stats.command, sample ? 'SAMPLE DATA' : null);
  const tw = 148, gap = 14, y = 52, th = 84;
  TILES.forEach(([key, label], i) => {
    const x = 26 + i * (tw + gap);
    const v = data.stats?.[key];
    body += `<g class="pop d${2 + i * 4}">` +
      `<rect x="${x}" y="${y}" width="${tw}" height="${th}" rx="6" fill="${T.tile}" stroke="${T.tileBorder}"/>` +
      `<rect x="${x + tw - 22}" y="${y + 12}" width="6" height="6" fill="${T.red}"/>` +
      `<rect x="${x + tw - 14}" y="${y + 12}" width="6" height="6" fill="${T.red}" fill-opacity=".55"/>` +
      `<rect x="${x + tw - 14}" y="${y + 20}" width="6" height="6" fill="${T.red}" fill-opacity=".3"/>` +
      `<text x="${x + 16}" y="${y + 48}" class="b red" font-size="26">${v == null ? '–' : esc(v)}</text>` +
      `<text x="${x + 16}" y="${y + 68}" class="dim" font-size="10.5">${esc(label)}</text></g>`;
  });
  const note = sample
    ? 'Placeholder numbers, not real GitHub statistics. Run npm run build with a GITHUB_TOKEN to replace them.'
    : `Live from the GitHub API${data.generatedAt ? ' · ' + data.generatedAt.slice(0, 10) : ''}`;
  body += `<g class="p d24"><text x="26" y="${y + th + 24}" class="dim" font-size="10">${esc(note)}</text></g>`;
  return {
    h: y + th + 40, body,
    title: 'GitHub statistics' + (sample ? ' (sample data)' : ''),
    desc: (sample ? 'Sample placeholder values, not real statistics. ' : '') +
      TILES.map(([k, l]) => `${l}: ${data.stats?.[k] ?? 'n/a'}`).join('. ') + '.',
  };
}
