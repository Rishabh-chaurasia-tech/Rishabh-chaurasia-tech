import * as si from 'simple-icons';
import { PIXEL_ICONS } from './pixelfont.mjs';
import { contrast, hexToRgb, rgbToHex, r1 } from './util.mjs';

/** Pull a brand colour towards white (dark theme) or black (light theme) until it reads on the tile. */
function readable(hex, T) {
  let c = hex;
  let t = 0;
  while (contrast(c, T.tile) < 4 && t < 1) {
    t += 0.05;
    const target = T.name === 'dark' ? 255 : 0;
    c = rgbToHex(...hexToRgb(hex).map((v) => v + (target - v) * t));
  }
  return c;
}

function pixels(rows, x, y, cell, fill) {
  let out = '';
  rows.forEach((row, ry) => {
    for (const m of row.matchAll(/#+/g)) {
      out += `<rect x="${r1(x + m.index * cell)}" y="${r1(y + ry * cell)}" width="${r1(m[0].length * cell)}" height="${cell}" fill="${fill}"/>`;
    }
  });
  return out;
}

/** Draw an icon inside a size x size box at (x, y). `key` is a simple-icons export or `pixel:name`. */
export function icon(key, T, x, y, size) {
  if (key.startsWith('pixel:')) {
    const rows = PIXEL_ICONS[key.slice(6)];
    const w = rows[0].length, h = rows.length;
    const cell = Math.floor((size / Math.max(w, h)) * 10) / 10;
    const ox = x + (size - w * cell) / 2, oy = y + (size - h * cell) / 2;
    return pixels(rows, ox, oy, cell, T.name === 'dark' ? T.text : T.red);
  }
  const i = si[key];
  if (!i) throw new Error(`simple-icons has no export "${key}"`);
  const s = size / 24;
  return `<path transform="translate(${r1(x)} ${r1(y)}) scale(${r1(s * 1000) / 1000})" d="${i.path}" fill="${readable('#' + i.hex, T)}"/>`;
}

export { pixels };
