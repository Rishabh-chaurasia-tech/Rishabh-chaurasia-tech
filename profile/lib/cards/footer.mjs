import { esc, r1, textWidth } from '../util.mjs';

export const id = 'footer';

export function build({ T, cfg }) {
  const h = 64, text = cfg.footer.text, size = 12;
  const tw = textWidth(text, size);
  const x = 423 - tw / 2;
  // pixel strips either side: build outward from the text, hold, clear, repeat
  let strips = '';
  const n = 9, pitch = 14, cell = 8;
  for (let i = 0; i < n; i++) {
    const op = r1(1 - i * 0.1);
    const lx = x - 24 - i * pitch - cell, rx = x + tw + 24 + i * pitch;
    strips += `<g class="p d${i * 3}"><rect x="${r1(lx)}" y="${h / 2 - 4}" width="${cell}" height="${cell}" fill="${T.red}" fill-opacity="${op}"/>` +
      `<rect x="${r1(rx)}" y="${h / 2 - 4}" width="${cell}" height="${cell}" fill="${T.red}" fill-opacity="${op}"/></g>`;
  }
  const parts = text.split('•').map((s) => s.trim());
  const body = strips + `<text x="${r1(x)}" y="${h / 2 + 4.5}" font-size="${size}">` +
    parts.map((p, i) => (i ? `<tspan class="red" font-weight="700"> • </tspan>` : '') + `<tspan>${esc(p)}</tspan>`).join('') +
    `</text>`;
  return { h, body, title: 'Footer', desc: text };
}
