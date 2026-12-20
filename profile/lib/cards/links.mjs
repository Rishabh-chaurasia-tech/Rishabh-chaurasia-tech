import { esc, r1, displayUrl } from '../util.mjs';
import { header } from '../svg.mjs';
import { icon } from '../icons.mjs';

export const id = 'links';
const ICONS = { github: 'siGithub', instagram: 'siInstagram', email: 'pixel:mail' };

export function build({ T, cfg }) {
  const items = cfg.links.items;
  const cw = 392, ch = 64, gx = 12, gy = 12, y0 = 48;
  let body = header(T, 'links', cfg.links.command);
  items.forEach((l, i) => {
    const x = 26 + (i % 2) * (cw + gx), y = y0 + Math.floor(i / 2) * (ch + gy);
    const set = !!(l.url || l.display);
    const shown = l.display || (l.url ? displayUrl(l.url) : null);
    let g = `<g class="pop d${3 + i * 5}">`;
    g += `<rect x="${x + .5}" y="${y + .5}" width="${cw - 1}" height="${ch - 1}" rx="6" fill="${T.tile}" stroke="${set ? T.tileBorder : T.dim}"${set ? '' : ' stroke-dasharray="4 3"'}/>`;
    const ix = x + 18, iy = y + (ch - 28) / 2;
    if (l.id === 'linkedin') {
      g += `<rect x="${ix + .5}" y="${iy + .5}" width="27" height="27" rx="5" fill="none" stroke="${T.text}" stroke-width="1.5"/>` +
        `<text x="${ix + 14}" y="${iy + 20}" class="b" font-size="15" text-anchor="middle">in</text>`;
    } else {
      g += icon(ICONS[l.id] || 'pixel:mail', T, ix, iy, 28);
    }
    g += `<text x="${x + 62}" y="${y + 28}" class="b" font-size="12.5">${esc(l.label)}</text>`;
    g += set
      ? `<text x="${x + 62}" y="${y + 47}" class="dim" font-size="10.5">${esc(shown)}</text>`
      : `<text x="${x + 62}" y="${y + 47}" class="dim" font-size="10.5">not set: add it in profile/config.json</text>`;
    body += g + '</g>';
  });
  const rows = Math.ceil(items.length / 2);
  return {
    h: y0 + rows * ch + (rows - 1) * gy + 24, body,
    title: 'Links',
    desc: 'Links: ' + items.map((l) => `${l.label}: ${l.display || (l.url ? displayUrl(l.url) : 'not set yet')}`).join('. ') + '.',
  };
}
