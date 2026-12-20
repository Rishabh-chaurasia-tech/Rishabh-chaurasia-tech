import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import subsetFont from 'subset-font';

const require = createRequire(import.meta.url);
const dir = require.resolve('jetbrains-mono/package.json').replace(/package\.json$/, 'fonts/webfonts/');
const files = { 400: 'JetBrainsMono-Regular.woff2', 700: 'JetBrainsMono-Bold.woff2' };
const cache = {};

/** Build @font-face rules containing only the glyphs this card uses (keeps each SVG small). */
export async function fontFaces(text) {
  const chars = [...new Set([...text, ' '])].join('');
  let css = '';
  for (const w of [400, 700]) {
    cache[w] ??= await readFile(dir + files[w]);
    const sub = await subsetFont(cache[w], chars, { targetFormat: 'woff2' });
    css += `@font-face{font-family:'JetBrains Mono';font-weight:${w};src:url(data:font/woff2;base64,${sub.toString('base64')}) format('woff2')}`;
  }
  return css;
}
