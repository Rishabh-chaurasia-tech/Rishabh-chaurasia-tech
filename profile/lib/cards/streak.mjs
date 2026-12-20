import { esc, r1, textWidth } from '../util.mjs';
import { header } from '../svg.mjs';
import { isSample, levelFor, streaks } from '../data.mjs';
import { PIXEL_ICONS } from '../pixelfont.mjs';
import { pixels } from '../icons.mjs';

export const id = 'streak';

export function build({ T, cfg, data }) {
  const sample = isSample(data);
  const weeks = cfg.streak.weeks;
  const cal = data.calendar;
  const shown = cal.slice(-weeks);
  const st = streaks(cal);
  const shownTotal = shown.flat().reduce((a, b) => a + b, 0);
  const max = Math.max(...shown.flat(), 1);
  let body = header(T, 'streak', cfg.streak.command, sample ? 'SAMPLE DATA' : null);

  // heatmap (right): unlit cells are static, lit cells build column by column
  const cs = 11, cg = 3, hx = 820 - (shown.length * (cs + cg) - cg), hy = 52;
  let off = '', groups = '';
  shown.forEach((week, c) => {
    let lit = '';
    week.forEach((n, d) => {
      const lv = levelFor(n, max);
      const rect = `<rect x="${hx + c * (cs + cg)}" y="${hy + d * (cs + cg)}" width="${cs}" height="${cs}" fill="${lv ? T.scale[lv] : T.scale[0]}"/>`;
      if (lv) lit += rect; else off += rect;
    });
    if (lit) groups += `<g class="p d${Math.round((c / (shown.length - 1)) * 28)}">${lit}</g>`;
  });
  body += off + groups;
  const ly = hy + 7 * (cs + cg) + 14;
  body += `<text x="${hx}" y="${ly + 9}" class="dim" font-size="10">less</text>`;
  T.scale.forEach((c, i) => { body += `<rect x="${hx + 34 + i * 14}" y="${ly}" width="${cs}" height="${cs}" fill="${c}"/>`; });
  body += `<text x="${hx + 34 + 5 * 14 + 4}" y="${ly + 9}" class="dim" font-size="10">more</text>`;

  // stat blocks (left)
  const blocks = [
    [st.current, 'days', 'current streak'],
    [st.longest, 'days', 'longest streak'],
    [shownTotal, '', `contributions, ${shown.length} weeks`],
  ];
  blocks.forEach(([n, unit, label], i) => {
    const x = 26 + i * 132;
    body += `<g class="pop d${3 + i * 5}"><text x="${x}" y="104" class="b red" font-size="30">${n}</text>` +
      (unit ? `<text x="${r1(x + textWidth(String(n), 30) + 6)}" y="104" class="dim" font-size="11">${unit}</text>` : '') +
      `<text x="${x}" y="126" class="dim" font-size="10.5">${esc(label)}</text></g>`;
  });
  body += `<g class="p d6">${pixels(PIXEL_ICONS.flame, 26, 50, 3, T.red)}</g>`;

  return {
    h: ly + 28, body,
    title: 'Contribution streak' + (sample ? ' (sample data)' : ''),
    desc: (sample ? 'Sample placeholder values, not real statistics. ' : '') +
      `Current streak ${st.current} days. Longest streak ${st.longest} days. ${shownTotal} contributions in the last ${shown.length} weeks, shown as a red heatmap.`,
  };
}
