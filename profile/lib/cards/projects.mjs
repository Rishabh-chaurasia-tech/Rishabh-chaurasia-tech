import { esc, r1, wrap } from '../util.mjs';
import { header } from '../svg.mjs';
import { langColor } from '../theme.mjs';

export const id = 'projects';

export function build({ T, cfg }) {
  const items = cfg.projects.items;
  const cw = 392, ch = 104, gx = 12, gy = 12, y0 = 48;
  let body = header(T, 'projects', `${cfg.projects.command}   ${items.length}`);
  items.forEach((p, i) => {
    const x = 26 + (i % 2) * (cw + gx), y = y0 + Math.floor(i / 2) * (ch + gy);
    const repoName = p.repo ? p.repo.replace(/\/$/, '').split('/').pop() : null;
    const open = !!p.repo;
    let g = `<g class="pop d${3 + i * 5}">`;
    g += `<rect x="${x + .5}" y="${y + .5}" width="${cw - 1}" height="${ch - 1}" rx="6" fill="${T.tile}" stroke="${open ? T.tileBorder : T.redText}"${open ? '' : ' stroke-dasharray="4 3"'}/>`;
    g += `<rect x="${x + 16}" y="${y + 16}" width="7" height="7" fill="${T.red}"/>`;
    g += `<text x="${x + 30}" y="${y + 24}" class="b" font-size="12.5">${esc(p.name)}</text>`;
    wrap(p.description, 52).slice(0, 2).forEach((line, li) => {
      g += `<text x="${x + 16}" y="${y + 48 + li * 16}" class="dim" font-size="11">${esc(line)}</text>`;
    });
    const by = y + ch - 16;
    if (p.language) {
      g += `<rect x="${x + 16}" y="${by - 8}" width="8" height="8" fill="${langColor(T, p.language)}"/>` +
        `<text x="${x + 30}" y="${by}" font-size="10.5">${esc(p.language)}</text>`;
    }
    if (p.status) {
      const tag = p.status.toUpperCase();
      const tw = tag.length * 6.3 + 14;
      g += `<rect x="${r1(x + 16)}" y="${by - 12}" width="${r1(tw)}" height="16" rx="3" fill="none" stroke="${T.redText}"/>` +
        `<text x="${r1(x + 16 + tw / 2)}" y="${by - 1}" class="b red" font-size="9" letter-spacing=".5" text-anchor="middle">${esc(tag)}</text>`;
    }
    g += `<text x="${x + cw - 16}" y="${by}" class="dim" font-size="10" text-anchor="end">${open ? esc(repoName) : 'repo link not set'}</text>`;
    body += g + '</g>';
  });
  const rows = Math.ceil(items.length / 2);
  return {
    h: y0 + rows * ch + (rows - 1) * gy + 24, body,
    title: 'Projects',
    desc: 'Projects: ' + items.map((p) => `${p.name}${p.language ? ' (' + p.language + ')' : ''}${p.repo ? '' : ', ' + (p.status || 'in development') + ', no repository link yet'}`).join('; ') + '.',
  };
}
