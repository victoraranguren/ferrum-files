export type ThemePresetId =
  | 'obsidian'
  | 'paper'
  | 'tokyo-night'
  | 'catppuccin-mocha'
  | 'nord'
  | 'dracula'
  | 'cyber-warp'
  | 'solar-sand';

export interface ThemePreset {
  id: ThemePresetId;
  name: string;
  mode: 'dark' | 'light';
  swatch: {
    bg: string;
    panel: string;
    accent: string;
  };
  rgbCanvas: string;
  rgbBase: string;
  rgbPanel: string;
  rgbCard: string;
  rgbElevated: string;
  rgbHover: string;
  surfaceSelected: string;
  borderSubtle: string;
  borderStrong: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accent: string;
  accentText: string;
  danger: string;
  warning: string;
  success: string;
  scrollbarThumb: string;
}

export const THEME_PRESETS: ReadonlyArray<ThemePreset> = [
  {
    id: 'obsidian',
    name: 'Obsidian',
    mode: 'dark',
    swatch: { bg: '#0a0b0e', panel: '#14171e', accent: '#3b82f6' },
    rgbCanvas: '10, 11, 14',
    rgbBase: '16, 18, 23',
    rgbPanel: '20, 23, 30',
    rgbCard: '24, 28, 36',
    rgbElevated: '23, 27, 35',
    rgbHover: '29, 34, 45',
    surfaceSelected: 'rgba(59, 130, 246, 0.18)',
    borderSubtle: 'rgba(255, 255, 255, 0.08)',
    borderStrong: 'rgba(255, 255, 255, 0.16)',
    textPrimary: '#f3f5f8',
    textSecondary: '#b2bac9',
    textMuted: '#838da1',
    accent: '#3b82f6',
    accentText: '#60a5fa',
    danger: '#ef4444',
    warning: '#f97316',
    success: '#10b981',
    scrollbarThumb: 'rgba(148, 163, 184, 0.35)',
  },
  {
    id: 'paper',
    name: 'Paper Claro',
    mode: 'light',
    swatch: { bg: '#ffffff', panel: '#f1f5f9', accent: '#2563eb' },
    rgbCanvas: '255, 255, 255',
    rgbBase: '238, 241, 246',
    rgbPanel: '248, 249, 251',
    rgbCard: '248, 250, 252',
    rgbElevated: '255, 255, 255',
    rgbHover: '236, 241, 247',
    surfaceSelected: 'rgba(37, 99, 235, 0.13)',
    borderSubtle: 'rgba(15, 23, 42, 0.09)',
    borderStrong: 'rgba(15, 23, 42, 0.18)',
    textPrimary: '#0f172a',
    textSecondary: '#475569',
    textMuted: '#64748b',
    accent: '#2563eb',
    accentText: '#1d4ed8',
    danger: '#dc2626',
    warning: '#ea580c',
    success: '#059669',
    scrollbarThumb: 'rgba(100, 116, 139, 0.38)',
  },
  {
    id: 'tokyo-night',
    name: 'Tokyo Night',
    mode: 'dark',
    swatch: { bg: '#16161e', panel: '#1f2335', accent: '#7aa2f7' },
    rgbCanvas: '22, 22, 30',
    rgbBase: '26, 27, 38',
    rgbPanel: '31, 35, 53',
    rgbCard: '36, 40, 59',
    rgbElevated: '31, 35, 53',
    rgbHover: '47, 53, 73',
    surfaceSelected: 'rgba(122, 162, 247, 0.22)',
    borderSubtle: 'rgba(192, 202, 245, 0.09)',
    borderStrong: 'rgba(192, 202, 245, 0.18)',
    textPrimary: '#c0caf5',
    textSecondary: '#9aa5ce',
    textMuted: '#737aa2',
    accent: '#7aa2f7',
    accentText: '#9ec1ff',
    danger: '#f7768e',
    warning: '#ff9e64',
    success: '#9ece6a',
    scrollbarThumb: 'rgba(122, 162, 247, 0.3)',
  },
  {
    id: 'catppuccin-mocha',
    name: 'Mocha',
    mode: 'dark',
    swatch: { bg: '#11111b', panel: '#1e1e2e', accent: '#89b4fa' },
    rgbCanvas: '17, 17, 27',
    rgbBase: '24, 24, 37',
    rgbPanel: '30, 30, 46',
    rgbCard: '38, 38, 56',
    rgbElevated: '30, 30, 46',
    rgbHover: '49, 50, 68',
    surfaceSelected: 'rgba(137, 180, 250, 0.2)',
    borderSubtle: 'rgba(205, 214, 244, 0.08)',
    borderStrong: 'rgba(205, 214, 244, 0.17)',
    textPrimary: '#cdd6f4',
    textSecondary: '#a6adc8',
    textMuted: '#7f849c',
    accent: '#89b4fa',
    accentText: '#a5c7ff',
    danger: '#f38ba8',
    warning: '#fab387',
    success: '#a6e3a1',
    scrollbarThumb: 'rgba(166, 173, 200, 0.3)',
  },
  {
    id: 'nord',
    name: 'Nord',
    mode: 'dark',
    swatch: { bg: '#242933', panel: '#2e3440', accent: '#88c0d0' },
    rgbCanvas: '36, 41, 51',
    rgbBase: '41, 46, 57',
    rgbPanel: '46, 52, 64',
    rgbCard: '59, 66, 82',
    rgbElevated: '46, 52, 64',
    rgbHover: '67, 76, 94',
    surfaceSelected: 'rgba(136, 192, 208, 0.2)',
    borderSubtle: 'rgba(229, 233, 240, 0.09)',
    borderStrong: 'rgba(229, 233, 240, 0.18)',
    textPrimary: '#eceff4',
    textSecondary: '#c7cfdc',
    textMuted: '#8f9cb3',
    accent: '#5e81ac',
    accentText: '#88c0d0',
    danger: '#bf616a',
    warning: '#d08770',
    success: '#a3be8c',
    scrollbarThumb: 'rgba(136, 192, 208, 0.28)',
  },
  {
    id: 'dracula',
    name: 'Dracula',
    mode: 'dark',
    swatch: { bg: '#191a21', panel: '#282a36', accent: '#bd93f9' },
    rgbCanvas: '25, 26, 33',
    rgbBase: '33, 34, 44',
    rgbPanel: '40, 42, 54',
    rgbCard: '48, 50, 64',
    rgbElevated: '40, 42, 54',
    rgbHover: '68, 71, 90',
    surfaceSelected: 'rgba(189, 147, 249, 0.22)',
    borderSubtle: 'rgba(248, 248, 242, 0.09)',
    borderStrong: 'rgba(248, 248, 242, 0.17)',
    textPrimary: '#f8f8f2',
    textSecondary: '#c9cee0',
    textMuted: '#8b94b3',
    accent: '#8b5cf6',
    accentText: '#c4a7ff',
    danger: '#ff5555',
    warning: '#ffb86c',
    success: '#50fa7b',
    scrollbarThumb: 'rgba(189, 147, 249, 0.3)',
  },
  {
    id: 'cyber-warp',
    name: 'Warp Cyber',
    mode: 'dark',
    swatch: { bg: '#060c14', panel: '#0b1623', accent: '#06b6d4' },
    rgbCanvas: '6, 12, 20',
    rgbBase: '9, 18, 29',
    rgbPanel: '11, 22, 35',
    rgbCard: '15, 29, 46',
    rgbElevated: '12, 23, 36',
    rgbHover: '22, 41, 61',
    surfaceSelected: 'rgba(6, 182, 212, 0.2)',
    borderSubtle: 'rgba(103, 232, 249, 0.1)',
    borderStrong: 'rgba(103, 232, 249, 0.22)',
    textPrimary: '#e6f7fb',
    textSecondary: '#9ec5d1',
    textMuted: '#6a93a1',
    accent: '#0891b2',
    accentText: '#22d3ee',
    danger: '#fb7185',
    warning: '#fb923c',
    success: '#2dd4bf',
    scrollbarThumb: 'rgba(34, 211, 238, 0.28)',
  },
  {
    id: 'solar-sand',
    name: 'Solar Arena',
    mode: 'light',
    swatch: { bg: '#fbf6ec', panel: '#f3ead9', accent: '#b45309' },
    rgbCanvas: '251, 246, 236',
    rgbBase: '239, 229, 210',
    rgbPanel: '245, 237, 222',
    rgbCard: '248, 241, 229',
    rgbElevated: '253, 249, 241',
    rgbHover: '233, 222, 201',
    surfaceSelected: 'rgba(180, 83, 9, 0.13)',
    borderSubtle: 'rgba(71, 49, 28, 0.1)',
    borderStrong: 'rgba(71, 49, 28, 0.2)',
    textPrimary: '#2f2419',
    textSecondary: '#5c4b39',
    textMuted: '#7f6c56',
    accent: '#b45309',
    accentText: '#92400e',
    danger: '#b91c1c',
    warning: '#c2410c',
    success: '#047857',
    scrollbarThumb: 'rgba(146, 64, 14, 0.28)',
  },
];

export const THEME_PRESET_IDS: ReadonlyArray<ThemePresetId> = THEME_PRESETS.map((t) => t.id);

export function getThemePreset(id: ThemePresetId): ThemePreset {
  return THEME_PRESETS.find((t) => t.id === id) ?? THEME_PRESETS[0]!;
}
