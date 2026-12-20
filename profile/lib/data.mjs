import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { rng } from './util.mjs';

const DAYS = 7;

/** Deterministic placeholder calendar (weeks x 7 daily counts). Only ever used with source:"sample". */
export function sampleCalendar(weeks, seed) {
  const rand = rng(seed);
  const levels = [[0, 0], [1, 2], [3, 5], [6, 9], [10, 15]];
  const out = [];
  for (let w = 0; w < weeks; w++) {
    const week = [];
    for (let d = 0; d < DAYS; d++) {
      const active = (d === 0 || d === 6 ? 0.35 : 0.65) + (w / weeks) * 0.15;
      let lvl = 0;
      if (rand() < active) lvl = 1 + Math.floor(rand() ** 1.6 * 4);
      const [lo, hi] = levels[lvl];
      week.push(lo + Math.floor(rand() * (hi - lo + 1)));
    }
    out.push(week);
  }
  return out;
}

/** Live data (written by fetch.mjs) wins; otherwise clearly-labelled sample data is used. */
export async function loadData(root, cfg) {
  const live = `${root}/profile/data/stats.json`;
  if (existsSync(live)) {
    const d = JSON.parse(await readFile(live, 'utf8'));
    if (d.source === 'github-api') return d;
  }
  const s = JSON.parse(await readFile(`${root}/profile/sample-data.json`, 'utf8'));
  return { ...s, calendar: sampleCalendar(cfg.streak.weeks, s.calendarSeed ?? 1) };
}

export const isSample = (data) => data.source !== 'github-api';

/** Level 0-4 for a daily count (live data is bucketed relative to its own max, like GitHub). */
export function levelFor(count, max) {
  if (count <= 0) return 0;
  const q = count / Math.max(max, 1);
  return q > 0.75 ? 4 : q > 0.5 ? 3 : q > 0.25 ? 2 : 1;
}

export function streaks(calendar) {
  const days = calendar.flat();
  let longest = 0, run = 0;
  for (const c of days) { run = c > 0 ? run + 1 : 0; longest = Math.max(longest, run); }
  // current streak: walk back from the latest day; a zero on the very last day (today) is not a break
  let i = days.length - 1, current = 0;
  if (days[i] === 0) i--;
  while (i >= 0 && days[i] > 0) { current++; i--; }
  return { current, longest, total: days.reduce((a, b) => a + b, 0) };
}
