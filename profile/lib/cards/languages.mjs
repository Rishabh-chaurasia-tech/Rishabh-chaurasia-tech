import { esc, r1, textWidth } from '../util.mjs';
import { header } from '../svg.mjs';
import { isSample } from '../data.mjs';
import { langColor } from '../theme.mjs';

export const id = 'languages';

/** Largest-remainder allocation of `n` cells across shares. */
function allocate(shares, n) {
  const raw = shares.map((s) => s * n);
  const base = raw.map(Math.floor);
  let left = n - base.reduce((a, b) => a + b, 0);
  raw.map((v, i) => [v - base[i], i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (left-- > 0) base[i]++; });
  return base;
}

export function build({ T, cfg, data }) {
  const sample = isSample(data);
  const langs = [...data.languages].sort((a, b) => b.bytes - a.bytes).slice(0, 6);
  const total = langs.reduce((a, l) => a + l.bytes, 0) || 1;
  const shares = langs.map((l) => l.bytes / total);
  const N = 60, pitch = 796 / N, y = 52;
  const counts = allocate(shares, N);
  let body = header(T, 'languages', cfg.languages.command, sample ? 'SAMPLE DATA' : null);
  let idx = 0;
  langs.forEach((l, li) => {
    for (let k = 0; k < counts[li]; k++, idx++) {
      const b = Math.round((idx / (N - 1)) * 26);
      body += `<rect class="p d${b}" x="${r1(26 + idx * pitch)}" y="${y}" width="${r1(pitch * 0.82)}" height="22" fill="${langColor(T, l.name)}"/>`;
    }
  });
  // legend
  const per = 3, colW = 796 / per;
  langs.forEach((l, i) => {
    const x = 26 + (i % per) * colW, ly = y + 52 + Math.floor(i / per) * 24;
    const pct = (shares[i] * 100).toFixed(1) + '%';
    body += `<g class="p d${14 + i * 2}"><rect x="${r1(x)}" y="${ly - 9}" width="9" height="9" fill="${langColor(T, l.name)}"/>` +
      `<text x="${r1(x + 17)}" y="${ly}" font-size="11.5" class="b">${esc(l.name)}</text>` +
      `<text x="${r1(x + 17 + textWidth(l.name, 11.5) + 10)}" y="${ly}" class="dim" font-size="11">${pct}</text></g>`;
  });
  const rows = Math.ceil(langs.length / per);
  return {
    h: y + 52 + (rows - 1) * 24 + 32, body,
    title: 'Top languages' + (sample ? ' (sample data)' : ''),
    desc: (sample ? 'Sample placeholder values, not real statistics. ' : '') +
      langs.map((l, i) => `${l.name} ${(shares[i] * 100).toFixed(1)} percent`).join(', ') + '.',
  };
}
