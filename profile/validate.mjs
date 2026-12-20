// Checks the generated output. Usage: node profile/validate.mjs  (exit code 1 on any failure)
import { readFile, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { THEMES } from './lib/theme.mjs';
import { CARDS } from './lib/cards/index.mjs';
import { contrast } from './lib/util.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const cfg = JSON.parse(await readFile(`${root}/profile/config.json`, 'utf8'));
const dir = `${root}/${cfg.output.cardsDir}`;
let fails = 0;
const ok = (m) => console.log('  ok   ' + m);
const bad = (m) => { fails++; console.log('  FAIL ' + m); };
const check = (c, m) => (c ? ok(m) : bad(m));

let xmllint = true;
try { execFileSync('xmllint', ['--version'], { stdio: 'ignore' }); } catch { xmllint = false; }

console.log('Cards');
for (const theme of Object.keys(THEMES)) {
  for (const card of CARDS) {
    const name = `${card.id}-${theme}.svg`;
    const file = `${dir}/${name}`;
    if (!existsSync(file)) { bad(`${name} missing`); continue; }
    const svg = await readFile(file, 'utf8');
    const problems = [];
    if (xmllint) { try { execFileSync('xmllint', ['--noout', file], { stdio: 'pipe' }); } catch (e) { problems.push('not well-formed XML: ' + String(e.stderr).split('\n')[0]); } }
    if (/<script|<image|<foreignObject|@import|\bhref=|url\(\s*['"]?https?:/i.test(svg)) problems.push('contains script/image/href/external reference');
    if ((svg.match(/https?:\/\/[^\s"')]+/g) || []).some((u) => u !== 'http://www.w3.org/2000/svg')) problems.push('external URL found');
    if (!/prefers-reduced-motion:reduce/.test(svg)) problems.push('no prefers-reduced-motion rule');
    if (!/@font-face\{font-family:'JetBrains Mono'/.test(svg)) problems.push('JetBrains Mono not embedded');
    if (!/role="img"/.test(svg) || !/<title id="t">/.test(svg) || !/<desc id="d">/.test(svg)) problems.push('missing role/title/desc');
    if (!/class="(p|pop|grow)( |")/.test(svg)) problems.push('no animated elements');
    for (const m of svg.matchAll(/class="(?:p|pop|grow) d(\d+)"/g)) if (+m[1] > 40) { problems.push('delay bucket out of range'); break; }
    const kb = Buffer.byteLength(svg) / 1024;
    if (kb > 400) problems.push(`too large (${kb.toFixed(0)} KB)`);
    try { const meta = await sharp(Buffer.from(svg)).metadata(); if (meta.width !== 846) problems.push('width is not 846'); } catch (e) { problems.push('does not rasterise: ' + e.message); }
    check(!problems.length, `${name} (${kb.toFixed(0)} KB)${problems.length ? ': ' + problems.join('; ') : ''}`);
  }
}

console.log('Sample-data labelling');
for (const id of ['stats', 'languages', 'streak']) {
  const svg = await readFile(`${dir}/${id}-dark.svg`, 'utf8');
  const stats = existsSync(`${root}/profile/data/stats.json`);
  check(stats || svg.includes('SAMPLE DATA'), `${id}: ${stats ? 'live data present' : 'SAMPLE DATA badge present'}`);
}

console.log('Contrast (WCAG AA)');
for (const T of Object.values(THEMES)) {
  const pairs = [['text', 'bg', 4.5], ['dim', 'bg', 4.5], ['dim', 'tile', 4.5], ['text', 'tile', 4.5], ['redText', 'bg', 4.5], ['redText', 'tile', 4.5], ['red', 'bg', 3]];
  for (const [f, b, min] of pairs) {
    const c = contrast(T[f], T[b]);
    check(c >= min, `${T.name}: ${f} on ${b} = ${c.toFixed(2)}:1 (min ${min})`);
  }
}

console.log('README and preview');
const readme = await readFile(`${root}/${cfg.output.readme}`, 'utf8');
for (const card of CARDS) for (const theme of Object.keys(THEMES)) {
  check(readme.includes(`${cfg.output.cardsDir}/${card.id}-${theme}.svg`), `README references ${card.id}-${theme}`);
}
for (const p of cfg.projects.items) if (p.repo) check(readme.includes(p.repo), `README links ${p.repo}`); else check(!/github\.com\/[^"]*team-?arc/i.test(readme), `README has no invented ${p.name} URL`);
check(existsSync(`${root}/${cfg.output.preview}`), 'preview page exists');

const files = (await readdir(dir)).filter((f) => f.endsWith('.svg'));
check(files.length === CARDS.length * 2, `${files.length} SVG files (expected ${CARDS.length * 2})`);
console.log(fails ? `\n${fails} check(s) failed` : '\nAll checks passed');
process.exit(fails ? 1 : 0);
