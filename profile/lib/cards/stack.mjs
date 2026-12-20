import { esc, r1, textWidth } from '../util.mjs';
import { header } from '../svg.mjs';
import { icon } from '../icons.mjs';

export const id = 'stack';

export function build({ T, cfg }) {
  const items = cfg.stack.items;
  const tw = 80, th = 92, gap = 8;
  const total = items.length * tw + (items.length - 1) * gap;
  const x0 = (846 - total) / 2;
  const y = 48;
  let body = header(T, 'stack', `${cfg.stack.command}   ${items.length}`);
  items.forEach((it, i) => {
    const x = x0 + i * (tw + gap);
    body += `<g class="pop d${2 + i * 3}">` +
      `<rect x="${r1(x)}" y="${y}" width="${tw}" height="${th}" rx="6" fill="${T.tile}" stroke="${T.tileBorder}"/>` +
      icon(it.icon, T, x + (tw - 32) / 2, y + 14, 32) +
      `<text x="${r1(x + tw / 2)}" y="${y + 66}" class="b" font-size="10" text-anchor="middle">${esc(it.name)}</text>` +
      (it.note ? `<text x="${r1(x + tw / 2)}" y="${y + 80}" class="b red" font-size="8.5" text-anchor="middle">${esc(it.note)}</text>` : '') +
      `</g>`;
  });
  return {
    h: y + th + 24, body,
    title: 'Tech stack',
    desc: 'Tools and languages: ' + items.map((i) => i.name + (i.note ? ` (${i.note})` : '')).join(', ') + '.',
  };
}
