import { THEME_KEYS, type Category, type SavedTheme, type Schedule, type Style, type StyleColors } from './types';

export interface Preset {
  id: string;
  name: string;
  colors: StyleColors;
  /**
   * Category colours by slot (`Category.themeColor`). Every preset has the same number of slots,
   * in the same order: workshops, competitions, awards, intensives, social, notes, closed, spare.
   */
  categories: string[];
  radius: number;
  gap: number;
}

/** The first preset is the default for new schedules. */
export const PRESETS: Preset[] = [
  {
    id: 'clean-light',
    name: 'Clean Light',
    radius: 8,
    gap: 4,
    colors: {
      background: '#ffffff',
      surface: '#f3f4f6',
      emptyCell: '#f7f7f8',
      text: '#16181d',
      mutedText: '#5d636e',
      border: '#e1e3e8',
      headerBg: '#16181d',
      headerText: '#ffffff',
      timeBg: '#eef0f3',
      timeText: '#16181d',
      dayTitle: '#16181d',
      accent: '#3b5bdb',
      accentText: '#ffffff',
      defaultEvent: '#e9ecf1',
    },
    categories: ['#cfe0ff', '#d9ccf7', '#c8ebcf', '#ffcfc9', '#ffc4e1', '#ffeaa3', '#d5d9e0', '#bfeaf0'],
  },
  {
    id: 'sunset-warm',
    name: 'Sunset Warm',
    radius: 12,
    gap: 6,
    colors: {
      background: '#fff8f0',
      surface: '#ffeedd',
      emptyCell: '#fdf1e4',
      text: '#3b2414',
      mutedText: '#8a6a52',
      border: '#f1d9c2',
      headerBg: '#e8590c',
      headerText: '#ffffff',
      timeBg: '#ffe0c2',
      timeText: '#5c3210',
      dayTitle: '#d9480f',
      accent: '#e8590c',
      accentText: '#ffffff',
      defaultEvent: '#ffe8d1',
    },
    categories: ['#ffd3a8', '#e3b7d2', '#cfd99a', '#f59f8b', '#ff8f6b', '#ffe08a', '#dccabb', '#a9d3cb'],
  },
  {
    id: 'catppuccin-latte',
    name: 'Catppuccin Latte',
    radius: 8,
    gap: 4,
    colors: {
      background: '#eff1f5',
      surface: '#e6e9ef',
      emptyCell: '#e6e9ef',
      text: '#4c4f69',
      mutedText: '#5c5f77',
      border: '#ccd0da',
      headerBg: '#8839ef',
      headerText: '#ffffff',
      timeBg: '#dce0e8',
      timeText: '#4c4f69',
      dayTitle: '#8839ef',
      accent: '#1e66f5',
      accentText: '#ffffff',
      defaultEvent: '#ccd0da',
    },
    categories: ['#7287fd', '#8839ef', '#40a02b', '#fe640b', '#ea76cb', '#df8e1d', '#bcc0cc', '#209fb5'],
  },
  {
    id: 'catppuccin-mocha',
    name: 'Catppuccin Mocha',
    radius: 8,
    gap: 4,
    colors: {
      background: '#1e1e2e',
      surface: '#181825',
      emptyCell: '#28283c',
      text: '#cdd6f4',
      mutedText: '#a6adc8',
      border: '#45475a',
      headerBg: '#cba6f7',
      headerText: '#11111b',
      timeBg: '#313244',
      timeText: '#cdd6f4',
      dayTitle: '#cba6f7',
      accent: '#89b4fa',
      accentText: '#11111b',
      defaultEvent: '#45475a',
    },
    categories: ['#89b4fa', '#cba6f7', '#a6e3a1', '#fab387', '#f5c2e7', '#f9e2af', '#585b70', '#94e2d5'],
  },
  {
    id: 'gruvbox',
    name: 'Gruvbox',
    radius: 4,
    gap: 4,
    colors: {
      background: '#282828',
      surface: '#1d2021',
      emptyCell: '#32302f',
      text: '#ebdbb2',
      mutedText: '#a89984',
      border: '#504945',
      headerBg: '#fabd2f',
      headerText: '#282828',
      timeBg: '#3c3836',
      timeText: '#ebdbb2',
      dayTitle: '#fabd2f',
      accent: '#fe8019',
      accentText: '#282828',
      defaultEvent: '#504945',
    },
    categories: ['#83a598', '#d3869b', '#b8bb26', '#fb4934', '#fe8019', '#fabd2f', '#665c54', '#8ec07c'],
  },
  {
    id: 'dracula',
    name: 'Dracula',
    radius: 8,
    gap: 4,
    colors: {
      background: '#282a36',
      surface: '#21222c',
      emptyCell: '#313341',
      text: '#f8f8f2',
      mutedText: '#a9b2d6',
      border: '#44475a',
      headerBg: '#bd93f9',
      headerText: '#282a36',
      timeBg: '#44475a',
      timeText: '#f8f8f2',
      dayTitle: '#ff79c6',
      accent: '#ff79c6',
      accentText: '#282a36',
      defaultEvent: '#44475a',
    },
    categories: ['#8be9fd', '#bd93f9', '#50fa7b', '#ffb86c', '#ff79c6', '#f1fa8c', '#6272a4', '#ff5555'],
  },
  {
    id: 'tokyo-night',
    name: 'Tokyo Night',
    radius: 8,
    gap: 4,
    colors: {
      background: '#1a1b26',
      surface: '#16161e',
      emptyCell: '#1f2335',
      text: '#c0caf5',
      mutedText: '#a9b1d6',
      border: '#292e42',
      headerBg: '#7aa2f7',
      headerText: '#16161e',
      timeBg: '#292e42',
      timeText: '#c0caf5',
      dayTitle: '#7dcfff',
      accent: '#bb9af7',
      accentText: '#16161e',
      defaultEvent: '#3b4261',
    },
    categories: ['#7aa2f7', '#bb9af7', '#9ece6a', '#ff9e64', '#f7768e', '#e0af68', '#545c7e', '#73daca'],
  },
  {
    id: 'pink-blossom',
    name: 'Pink Blossom',
    radius: 14,
    gap: 5,
    colors: {
      background: '#fff5f9',
      surface: '#ffe6f0',
      emptyCell: '#ffeff5',
      text: '#4a1230',
      mutedText: '#8f4768',
      border: '#f8cfe0',
      headerBg: '#d6246e',
      headerText: '#ffffff',
      timeBg: '#ffd6e6',
      timeText: '#7a1745',
      dayTitle: '#c2185b',
      accent: '#c2185b',
      accentText: '#ffffff',
      defaultEvent: '#ffdbe9',
    },
    categories: ['#ffb8d2', '#dcb8f0', '#bfe3c8', '#ff9a9e', '#f0509a', '#ffe0a3', '#e3cdd7', '#b5d4f4'],
  },
  {
    id: 'boho',
    name: 'Boho',
    radius: 12,
    gap: 5,
    colors: {
      background: '#f7f0e6',
      surface: '#ede1d1',
      emptyCell: '#f1e7d9',
      text: '#43302b',
      mutedText: '#75594b',
      border: '#dcc9b3',
      headerBg: '#9c4a2f',
      headerText: '#ffffff',
      timeBg: '#e3d0b9',
      timeText: '#5a3a2b',
      dayTitle: '#9c4a2f',
      accent: '#5f6b46',
      accentText: '#ffffff',
      defaultEvent: '#e6d6c2',
    },
    categories: ['#e0b08c', '#b98a94', '#a3ab82', '#c96f4e', '#9c4a5a', '#e3bd63', '#cdbfae', '#7f9e9c'],
  },
  {
    id: 'print-sheet',
    name: 'Print Sheet',
    radius: 0,
    gap: 1,
    colors: {
      background: '#ffffff',
      surface: '#f2f2f2',
      emptyCell: '#ffffff',
      text: '#111111',
      mutedText: '#555555',
      border: '#222222',
      headerBg: '#f2f2f2',
      headerText: '#111111',
      timeBg: '#ffffff',
      timeText: '#111111',
      dayTitle: '#111111',
      accent: '#4a7d87',
      accentText: '#ffffff',
      defaultEvent: '#ffffff',
    },
    categories: ['#fbe3d6', '#d9d2e9', '#d9ead3', '#f4cccc', '#fbd0ec', '#fff2cc', '#e4e4e7', '#d0e3f0'],
  },
];

export const THEME_COLOR_COUNT = PRESETS[0].categories.length;

export const CUSTOM = 'custom';

/** The schedule's preset. For custom themes, the one it started from (older files: guessed from category colours). */
export function activePreset(s: Schedule): Preset {
  return (
    PRESETS.find((p) => p.id === s.style.preset) ??
    PRESETS.find((p) => p.id === s.style.customBase) ??
    PRESETS.find((p) => s.categories.some((c) => c.themeColor !== null && p.categories[c.themeColor] === c.color)) ??
    PRESETS[0]
  );
}

/** First theme colour no category uses yet; starts over once all are taken. */
export function nextThemeColor(categories: Pick<Category, 'themeColor'>[]): number {
  const used = new Set(categories.map((c) => c.themeColor));
  for (let i = 0; i < THEME_COLOR_COUNT; i++) if (!used.has(i)) return i;
  return categories.length % THEME_COLOR_COUNT;
}

/** Makes a category follow the theme's colours (again). */
export function followTheme(s: Schedule, c: Category): void {
  c.themeColor ??= nextThemeColor(s.categories);
  c.color = activePreset(s).categories[c.themeColor];
  c.textColor = '';
}

/** Picks the settings a custom theme consists of. */
export function themeLook(st: Style): SavedTheme['look'] {
  return structuredClone(Object.fromEntries(THEME_KEYS.map((k) => [k, st[k]]))) as SavedTheme['look'];
}

/** Call when a theme setting is edited: a preset turns into the custom theme, replacing any earlier one. */
export function markCustom(s: Schedule): void {
  if (s.style.preset === CUSTOM) return;
  s.style.customBase = s.style.preset;
  s.style.preset = CUSTOM;
  s.style.savedCustom = null;
}

/** Goes back to the custom theme as it was left. */
export function restoreCustom(s: Schedule): void {
  const saved = s.style.savedCustom;
  if (!saved || s.style.preset === CUSTOM) return;
  Object.assign(s.style, structuredClone(saved.look), { preset: CUSTOM, customBase: saved.base, savedCustom: null });
  for (const c of s.categories) {
    if (Object.hasOwn(saved.categories, c.id)) Object.assign(c, saved.categories[c.id]);
    else if (c.themeColor !== null) followTheme(s, c); // added since
  }
}

/** Switches theme, putting a custom one aside. Categories with a hand-picked colour (`themeColor: null`) keep it. */
export function applyPreset(s: Schedule, p: Preset): void {
  if (s.style.preset === CUSTOM) {
    s.style.savedCustom = {
      base: activePreset(s).id,
      look: themeLook(s.style),
      categories: Object.fromEntries(
        s.categories.map(({ id, color, textColor, themeColor }) => [id, { color, textColor, themeColor }]),
      ),
    };
  }
  s.style.preset = p.id;
  s.style.customBase = '';
  s.style.colors = { ...p.colors };
  s.style.radius = p.radius;
  s.style.gap = p.gap;
  for (const c of s.categories) if (c.themeColor !== null) followTheme(s, c);
}

export const FONT_OPTIONS: { label: string; value: string; google?: string }[] = [
  { label: 'Inherit from website', value: 'inherit' },
  { label: 'System sans', value: 'system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif' },
  { label: 'Serif', value: 'Georgia, "Times New Roman", serif' },
  { label: 'Monospace', value: 'ui-monospace, "SF Mono", Menlo, Consolas, monospace' },
  { label: 'Montserrat (Google)', value: '"Montserrat", system-ui, sans-serif', google: 'Montserrat:wght@400;600;700;800' },
  { label: 'Poppins (Google)', value: '"Poppins", system-ui, sans-serif', google: 'Poppins:wght@400;600;700;800' },
  { label: 'Inter (Google)', value: '"Inter", system-ui, sans-serif', google: 'Inter:wght@400;600;700;800' },
  { label: 'Oswald (Google)', value: '"Oswald", system-ui, sans-serif', google: 'Oswald:wght@400;600;700' },
  { label: 'Bebas Neue (Google)', value: '"Bebas Neue", system-ui, sans-serif', google: 'Bebas+Neue' },
  { label: 'Playfair Display (Google)', value: '"Playfair Display", Georgia, serif', google: 'Playfair+Display:wght@400;700;800' },
];
