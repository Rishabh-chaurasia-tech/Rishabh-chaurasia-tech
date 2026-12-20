import { esc, r1, textWidth, W } from './util.mjs';
import { animCss } from './anim.mjs';
import { fontFaces } from './font.mjs';

export const FONT = "'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,Consolas,monospace";

/** Section header: red square, bold title, dim command, optional right-aligned badge. */
export function header(T, title, cmd, badge) {
  const cx = 41 + textWidth(title, 12) + 9;
  let s = `<rect x="26" y="19" width="8" height="8" fill="${T.red}"/>` +
    `<text x="41" y="28" class="b" font-size="12">${esc(title)}</text>` +
    `<text x="${r1(cx)}" y="28" class="dim" font-size="10.5">${esc(cmd)}</text>`;
  if (badge) {
    const w = textWidth(badge, 9.5) + badge.length * 0.6 + 16;
    s += `<g><rect x="${r1(820 - w)}" y="15" width="${r1(w)}" height="18" rx="3" fill="none" stroke="${T.redText}" stroke-width="1"/>` +
      `<text x="${r1(820 - w / 2)}" y="27.5" class="b red" font-size="9.5" letter-spacing=".6" text-anchor="middle">${esc(badge)}</text></g>`;
  }
  return s;
}

/** Wrap card content in the shared shell and embed styles + a subset of JetBrains Mono. */
export async function finish({ id, h, title, desc, body, T, cfg }) {
  const text = [...body.matchAll(/>([^<]+)</g)].map((m) => m[1]).join('')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"');
  const fonts = await fontFaces(text);
  const css = `${fonts}
text{font-family:${FONT};fill:${T.text};text-rendering:geometricPrecision;font-variant-ligatures:none;font-feature-settings:"liga" 0,"calt" 0}
.b{font-weight:700}.dim{fill:${T.dim}}.red{fill:${T.redText}}
${animCss(cfg)}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${h}" viewBox="0 0 ${W} ${h}" role="img" aria-labelledby="t d">
<title id="t">${esc(title)}</title>
<desc id="d">${esc(desc)}</desc>
<style>${css}</style>
<rect x=".5" y=".5" width="${W - 1}" height="${h - 1}" rx="8" fill="${T.bg}" stroke="${T.border}"/>
${body}
</svg>
`;
}
