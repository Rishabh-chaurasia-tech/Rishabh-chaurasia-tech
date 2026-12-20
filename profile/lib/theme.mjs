// Palettes lifted from the reference screenshots: near-black burgundy + red cells (dark),
// cream + pale pink + the same red (light).
export const THEMES = {
  dark: {
    name: 'dark',
    bg: '#160a0b',
    border: '#33161a',
    tile: '#1f0d10',
    tileBorder: '#3a1a1e',
    off: '#281215',      // unlit pixel cell
    text: '#f6ebe6',
    dim: '#b39a95',
    red: '#e5171d',
    redText: '#ff5a5f',  // red used for small text (higher contrast on dark)
    scale: ['#2c1316', '#6e1018', '#a51219', '#d6141b', '#ff3b40'], // contribution levels
    langs: ['#e5171d', '#a51219', '#ff6b70', '#6e1018', '#d9a7a3'],
    iconDark: '#f6ebe6',  // used when a brand colour is too dark to read
  },
  light: {
    name: 'light',
    bg: '#fcf1ec',
    border: '#ebd0c7',
    tile: '#f8e6df',
    tileBorder: '#e8cbc1',
    off: '#f1dad2',
    text: '#2a1316',
    dim: '#775a55',
    red: '#d6131a',
    redText: '#b80f16',
    scale: ['#f1dad2', '#f0a7a3', '#e46467', '#d6131a', '#8e0b12'],
    langs: ['#d6131a', '#8e0b12', '#e46467', '#f0a7a3', '#775a55'],
    iconDark: '#2a1316',
  },
};

const LANG_SLOT = { HTML: 0, CSS: 1, JavaScript: 2, 'C++': 3 };
/** One red/burgundy shade per language so every card agrees. Unknown languages share the last slot. */
export const langColor = (T, name) => T.langs[LANG_SLOT[name] ?? 4];
