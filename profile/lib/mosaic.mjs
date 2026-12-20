import sharp from 'sharp';
import { rgbToHex } from './util.mjs';

/**
 * Turns the avatar into a cols x rows grid of pixel cells in the photo's own colours.
 * Nothing is tinted. The only change is a soft edge fade (fill-opacity) so the square crop
 * melts into the grid instead of ending in a hard box.
 */
export async function buildMosaic(avatar, root) {
  const { file, cols, rows, crop } = avatar;
  const src = sharp(`${root}/${file}`).rotate();
  const { width, height } = await src.metadata();
  const side = Math.round(crop.size * height);
  const left = Math.max(0, Math.min(width - side, Math.round(crop.left * width)));
  const top = Math.max(0, Math.min(height - side, Math.round(crop.top * height)));
  const { data } = await src
    .extract({ left, top, width: side, height: side })
    .resize(cols, rows, { fit: 'fill', kernel: 'lanczos3' })
    .sharpen({ sigma: 0.6 })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const cells = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = (r * cols + c) * 3;
      // superellipse distance from the centre: 0 in the middle, 1 at the edge midpoints
      const nx = (c + 0.5) / cols * 2 - 1, ny = (r + 0.5) / rows * 2 - 1;
      const d = (Math.abs(nx) ** 4 + Math.abs(ny) ** 4) ** 0.25;
      const fade = Math.max(0, Math.min(1, 1 - (d - 0.8) / 0.2));
      if (fade <= 0.04) continue;
      cells.push({ c, r, hex: rgbToHex(data[i], data[i + 1], data[i + 2]), fo: Math.round(fade * 100) / 100 });
    }
  }
  return { cols, rows, cells };
}
