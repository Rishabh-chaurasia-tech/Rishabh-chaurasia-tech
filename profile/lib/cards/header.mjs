import { esc, r1, textWidth } from '../util.mjs';
import { textBitmap } from '../pixelfont.mjs';

export const id = 'header';
const H = 277;

export function build({ T, cfg, mosaic }) {
  // ---- pixel portrait (left) ----
  const px = 31, py = 17, size = 243;
  const pitch = size / mosaic.cols, cell = pitch * 0.87;
  const buckets = new Map();
  for (const c of mosaic.cells) {
    const b = Math.round(((c.r + c.c) / (mosaic.cols + mosaic.rows - 2)) * 28);
    const rect = `<rect x="${r1(px + c.c * pitch)}" y="${r1(py + c.r * pitch)}" width="${r1(cell)}" height="${r1(cell)}" fill="${c.hex}"${c.fo < 1 ? ` fill-opacity="${c.fo}"` : ''}/>`;
    buckets.set(b, (buckets.get(b) || '') + rect);
  }
  let body = `<defs>
<pattern id="gp" x="${px}" y="${py}" width="${r1(pitch)}" height="${r1(pitch)}" patternUnits="userSpaceOnUse"><rect width="${r1(cell)}" height="${r1(cell)}" fill="${T.off}"/></pattern>`;

  // ---- pixel wordmark (right) ----
  const bmp = textBitmap(cfg.user.name);
  const gx = 313, gw = 498, margin = 2;
  const gcols = bmp.cols + margin * 2, grows = 11;
  const wp = gw / gcols, wc = wp * 0.87;
  const gy = 44;
  body += `
<pattern id="gw" x="${gx}" y="${gy}" width="${r1(wp)}" height="${r1(wp)}" patternUnits="userSpaceOnUse"><rect width="${r1(wc)}" height="${r1(wc)}" fill="${T.off}"/></pattern>
</defs>`;
  body += `<rect x="${px}" y="${py}" width="${size}" height="${size}" fill="url(#gp)"/>`;
  for (const k of [...buckets.keys()].sort((a, b) => a - b)) body += `<g class="p d${k}">${buckets.get(k)}</g>`;

  body += `<rect x="${gx}" y="${gy}" width="${gw}" height="${r1(wp * grows)}" fill="url(#gw)"/>`;
  const wb = new Map();
  bmp.grid.forEach((row, y) => row.forEach((on, x) => {
    if (!on) return;
    const b = Math.round((x / (bmp.cols - 1)) * 26);
    const rect = `<rect x="${r1(gx + (x + margin) * wp)}" y="${r1(gy + (y + 2) * wp)}" width="${r1(wc)}" height="${r1(wc)}" fill="${T.red}"/>`;
    wb.set(b, (wb.get(b) || '') + rect);
  }));
  for (const k of [...wb.keys()].sort((a, b) => a - b)) body += `<g class="p d${k}">${wb.get(k)}</g>`;

  // ---- tagline + location ----
  const ty = gy + wp * grows + 26;
  const tag = cfg.header.tagline;
  body += `<g class="p d24"><text x="${gx}" y="${r1(ty)}" class="b" font-size="13">${esc(tag)}</text>` +
    `<rect class="cur" x="${r1(gx + textWidth(tag, 13) + 6)}" y="${r1(ty - 11)}" width="8" height="13" fill="${T.red}"/></g>`;
  body += `<g class="p d27"><rect x="${gx}" y="${r1(ty + 14)}" width="7" height="7" fill="${T.red}"/>` +
    `<text x="${gx + 14}" y="${r1(ty + 21.5)}" class="dim" font-size="11">${esc(cfg.user.location)}</text></g>`;

  return {
    h: H, body,
    title: `${cfg.user.name} header`,
    desc: `Pixel-art portrait of ${cfg.user.name} and the name ${cfg.user.name} spelled in red pixels. ${tag}. ${cfg.user.location}.`,
  };
}
