// Renders all nine cards in dark + light into profile/cards/. Usage: node profile/render.mjs
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { THEMES } from './lib/theme.mjs';
import { finish } from './lib/svg.mjs';
import { buildMosaic } from './lib/mosaic.mjs';
import { loadData } from './lib/data.mjs';
import { CARDS } from './lib/cards/index.mjs';
import { buildReadme } from './lib/readme.mjs';
import { buildPreview } from './lib/preview.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const cfg = JSON.parse(await readFile(`${root}/profile/config.json`, 'utf8'));
const data = await loadData(root, cfg);
const mosaic = await buildMosaic(cfg.header.avatar, root);
const outDir = `${root}/${cfg.output.cardsDir}`;
await mkdir(outDir, { recursive: true });

const written = [];
const metas = [];
for (const T of Object.values(THEMES)) {
  for (const card of CARDS) {
    const { h, body, title, desc } = card.build({ T, cfg, data, mosaic });
    const svg = await finish({ id: card.id, h, title, desc, body, T, cfg });
    const file = `${outDir}/${card.id}-${T.name}.svg`;
    await writeFile(file, svg);
    written.push(`${card.id}-${T.name}.svg ${(svg.length / 1024).toFixed(1)} KB`);
    if (T.name === 'dark') metas.push({ id: card.id, title, desc, h });
  }
}
await writeFile(`${root}/${cfg.output.readme}`, buildReadme(cfg, metas));
await writeFile(`${root}/${cfg.output.preview}`, buildPreview(cfg, metas));
console.log(written.join('\n'));
console.log(`wrote ${cfg.output.readme} and ${cfg.output.preview}`);
