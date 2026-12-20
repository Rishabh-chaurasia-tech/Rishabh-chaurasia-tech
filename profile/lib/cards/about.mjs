import { esc, r1, sha7, textWidth } from '../util.mjs';
import { header } from '../svg.mjs';

export const id = 'about';

export function build({ T, cfg }) {
  const commits = cfg.about.commits;
  const y0 = 70, gap = 30, nx = 38;
  const h = y0 + (commits.length - 1) * gap + 40;
  let body = header(T, 'about', cfg.about.command);
  // vertical graph line behind the nodes
  body += `<rect class="grow d2" x="${nx - 1}" y="${y0}" width="2" height="${(commits.length - 1) * gap}" fill="${T.red}"/>`;
  commits.forEach((c, i) => {
    const y = y0 + i * gap;
    const b = 3 + i * 7;
    const hash = sha7(c.message);
    body += `<g class="p d${b}">`;
    body += i === 0
      ? `<circle cx="${nx}" cy="${y}" r="5" fill="${T.bg}" stroke="${T.red}" stroke-width="2"/>`
      : `<circle cx="${nx}" cy="${y}" r="5" fill="${T.red}"/>`;
    body += `<text x="61" y="${y + 4}" class="dim" font-size="11">${hash}</text>`;
    let mx = 115;
    if (i === 0) {
      const head = '(HEAD → main)';
      body += `<text x="${mx}" y="${y + 4}" class="b red" font-size="11">${esc(head)}</text>`;
      mx += textWidth(head, 11) + 8;
    }
    body += `<text x="${r1(mx)}" y="${y + 4}" font-size="11">${esc(c.message)}</text>`;
    body += `<text x="820" y="${y + 4}" class="dim" font-size="10" text-anchor="end">${esc(c.label)}</text></g>`;
  });
  return {
    h, body,
    title: 'About',
    desc: 'A git-log style list of what I am doing, newest first: ' + commits.map((c) => c.message).join(' ') ,
  };
}
