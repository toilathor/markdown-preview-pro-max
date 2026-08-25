/**
 * Dynamic Theme Engine
 * Generates a complete color palette from a single seed color using HSL color model.
 * Supports light/dark modes with consistent hue across all elements.
 */

interface HSL {
  h: number;
  s: number;
  l: number;
}

interface ThemePalette {
  // Backgrounds
  '--md-bg': string;
  '--md-bg-secondary': string;
  '--md-surface': string;
  '--md-surface-hover': string;

  // Text
  '--md-text': string;
  '--md-text-secondary': string;
  '--md-text-muted': string;

  // Primary (links, headings accent)
  '--md-primary': string;
  '--md-primary-light': string;
  '--md-primary-dark': string;

  // Borders
  '--md-border': string;
  '--md-border-heavy': string;

  // Code
  '--md-code-bg': string;
  '--md-code-text': string;
  '--md-code-border': string;
  '--md-code-inline-bg': string;
  '--md-code-inline-text': string;

  // Table
  '--md-table-header-bg': string;
  '--md-table-row-alt-bg': string;
  '--md-table-border': string;

  // Alerts
  '--md-alert-note-bg': string;
  '--md-alert-note-border': string;
  '--md-alert-note-text': string;
  '--md-alert-tip-bg': string;
  '--md-alert-tip-border': string;
  '--md-alert-tip-text': string;
  '--md-alert-important-bg': string;
  '--md-alert-important-border': string;
  '--md-alert-important-text': string;
  '--md-alert-warning-bg': string;
  '--md-alert-warning-border': string;
  '--md-alert-warning-text': string;
  '--md-alert-caution-bg': string;
  '--md-alert-caution-border': string;
  '--md-alert-caution-text': string;

  // Blockquote
  '--md-blockquote-bg': string;
  '--md-blockquote-border': string;
  '--md-blockquote-text': string;

  // Scrollbar
  '--md-scrollbar-track': string;
  '--md-scrollbar-thumb': string;
  '--md-scrollbar-thumb-hover': string;

  // Shadows
  '--md-shadow': string;
  '--md-shadow-lg': string;

  // Toolbar
  '--md-toolbar-bg': string;
  '--md-toolbar-border': string;
  '--md-toolbar-btn-hover': string;

  // Task list
  '--md-checkbox-bg': string;
  '--md-checkbox-checked-bg': string;
  '--md-checkbox-border': string;

  // Mermaid
  '--md-mermaid-bg': string;

  // Mode flag
  '--md-mode': string;
}

export function hexToHSL(hex: string): HSL {
  let r = 0, g = 0, b = 0;
  hex = hex.replace('#', '');

  if (hex.length === 3) {
    r = parseInt(hex[0] + hex[0], 16) / 255;
    g = parseInt(hex[1] + hex[1], 16) / 255;
    b = parseInt(hex[2] + hex[2], 16) / 255;
  } else {
    r = parseInt(hex.substring(0, 2), 16) / 255;
    g = parseInt(hex.substring(2, 4), 16) / 255;
    b = parseInt(hex.substring(4, 6), 16) / 255;
  }

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

export function hslToHex(h: number, s: number, l: number): string {
  s /= 100;
  l /= 100;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

function hsl(h: number, s: number, l: number): string {
  return `hsl(${h}, ${s}%, ${l}%)`;
}

function hsla(h: number, s: number, l: number, a: number): string {
  return `hsla(${h}, ${s}%, ${l}%, ${a})`;
}

/**
 * Generate a complete theme palette from a seed color and mode.
 */
export function generatePalette(seedColor: string, mode: 'light' | 'dark'): ThemePalette {
  const seed = hexToHSL(seedColor);
  const H = seed.h;
  const S = Math.min(seed.s, 85); // Cap saturation to avoid garish colors

  if (mode === 'light') {
    return {
      '--md-bg': hsl(H, 15, 98),
      '--md-bg-secondary': hsl(H, 12, 95),
      '--md-surface': hsl(H, 10, 93),
      '--md-surface-hover': hsl(H, 12, 90),

      '--md-text': hsl(H, 20, 15),
      '--md-text-secondary': hsl(H, 15, 30),
      '--md-text-muted': hsl(H, 8, 50),

      '--md-primary': hsl(H, S, 42),
      '--md-primary-light': hsl(H, S, 55),
      '--md-primary-dark': hsl(H, S, 32),

      '--md-border': hsl(H, 10, 87),
      '--md-border-heavy': hsl(H, 12, 78),

      '--md-code-bg': hsl(H, 8, 94),
      '--md-code-text': hsl(H, 20, 25),
      '--md-code-border': hsl(H, 8, 88),
      '--md-code-inline-bg': hsl(H, 12, 92),
      '--md-code-inline-text': hsl(H, 40, 40),

      '--md-table-header-bg': hsl(H, 12, 92),
      '--md-table-row-alt-bg': hsl(H, 8, 96),
      '--md-table-border': hsl(H, 8, 87),

      '--md-alert-note-bg': hsl(210, 30, 95),
      '--md-alert-note-border': hsl(210, 60, 55),
      '--md-alert-note-text': hsl(210, 60, 35),
      '--md-alert-tip-bg': hsl(140, 25, 94),
      '--md-alert-tip-border': hsl(140, 55, 42),
      '--md-alert-tip-text': hsl(140, 55, 28),
      '--md-alert-important-bg': hsl(270, 30, 95),
      '--md-alert-important-border': hsl(270, 60, 55),
      '--md-alert-important-text': hsl(270, 60, 35),
      '--md-alert-warning-bg': hsl(40, 40, 94),
      '--md-alert-warning-border': hsl(40, 75, 45),
      '--md-alert-warning-text': hsl(40, 70, 30),
      '--md-alert-caution-bg': hsl(0, 30, 95),
      '--md-alert-caution-border': hsl(0, 65, 50),
      '--md-alert-caution-text': hsl(0, 65, 35),

      '--md-blockquote-bg': hsl(H, 8, 95),
      '--md-blockquote-border': hsl(H, 15, 75),
      '--md-blockquote-text': hsl(H, 10, 40),

      '--md-scrollbar-track': hsl(H, 5, 93),
      '--md-scrollbar-thumb': hsl(H, 8, 80),
      '--md-scrollbar-thumb-hover': hsl(H, 10, 70),

      '--md-shadow': hsla(H, 15, 10, 0.06),
      '--md-shadow-lg': hsla(H, 15, 10, 0.1),

      '--md-toolbar-bg': hsl(H, 12, 96),
      '--md-toolbar-border': hsl(H, 10, 88),
      '--md-toolbar-btn-hover': hsl(H, 10, 90),

      '--md-checkbox-bg': hsl(H, 10, 97),
      '--md-checkbox-checked-bg': hsl(H, S, 45),
      '--md-checkbox-border': hsl(H, 10, 75),

      '--md-mermaid-bg': hsl(H, 8, 97),

      '--md-mode': 'light',
    };
  } else {
    // Dark mode
    return {
      '--md-bg': hsl(H, 15, 10),
      '--md-bg-secondary': hsl(H, 12, 13),
      '--md-surface': hsl(H, 10, 16),
      '--md-surface-hover': hsl(H, 12, 20),

      '--md-text': hsl(H, 12, 90),
      '--md-text-secondary': hsl(H, 10, 72),
      '--md-text-muted': hsl(H, 6, 52),

      '--md-primary': hsl(H, S, 65),
      '--md-primary-light': hsl(H, S, 75),
      '--md-primary-dark': hsl(H, S, 50),

      '--md-border': hsl(H, 8, 22),
      '--md-border-heavy': hsl(H, 10, 30),

      '--md-code-bg': hsl(H, 10, 14),
      '--md-code-text': hsl(H, 12, 82),
      '--md-code-border': hsl(H, 8, 22),
      '--md-code-inline-bg': hsl(H, 12, 18),
      '--md-code-inline-text': hsl(H, 30, 72),

      '--md-table-header-bg': hsl(H, 10, 18),
      '--md-table-row-alt-bg': hsl(H, 8, 12),
      '--md-table-border': hsl(H, 6, 22),

      '--md-alert-note-bg': hsl(210, 25, 16),
      '--md-alert-note-border': hsl(210, 50, 50),
      '--md-alert-note-text': hsl(210, 45, 72),
      '--md-alert-tip-bg': hsl(140, 20, 14),
      '--md-alert-tip-border': hsl(140, 45, 45),
      '--md-alert-tip-text': hsl(140, 40, 68),
      '--md-alert-important-bg': hsl(270, 22, 16),
      '--md-alert-important-border': hsl(270, 50, 55),
      '--md-alert-important-text': hsl(270, 45, 72),
      '--md-alert-warning-bg': hsl(40, 25, 15),
      '--md-alert-warning-border': hsl(40, 60, 50),
      '--md-alert-warning-text': hsl(40, 55, 72),
      '--md-alert-caution-bg': hsl(0, 22, 15),
      '--md-alert-caution-border': hsl(0, 55, 50),
      '--md-alert-caution-text': hsl(0, 50, 72),

      '--md-blockquote-bg': hsl(H, 8, 14),
      '--md-blockquote-border': hsl(H, 12, 35),
      '--md-blockquote-text': hsl(H, 8, 62),

      '--md-scrollbar-track': hsl(H, 5, 12),
      '--md-scrollbar-thumb': hsl(H, 8, 28),
      '--md-scrollbar-thumb-hover': hsl(H, 10, 38),

      '--md-shadow': hsla(H, 15, 0, 0.25),
      '--md-shadow-lg': hsla(H, 15, 0, 0.4),

      '--md-toolbar-bg': hsl(H, 12, 12),
      '--md-toolbar-border': hsl(H, 8, 20),
      '--md-toolbar-btn-hover': hsl(H, 10, 22),

      '--md-checkbox-bg': hsl(H, 8, 18),
      '--md-checkbox-checked-bg': hsl(H, S, 55),
      '--md-checkbox-border': hsl(H, 8, 35),

      '--md-mermaid-bg': hsl(H, 8, 13),

      '--md-mode': 'dark',
    };
  }
}

/**
 * Apply a theme palette to the document root as CSS custom properties.
 */
export function applyPalette(palette: ThemePalette): void {
  const root = document.documentElement;
  for (const [key, value] of Object.entries(palette)) {
    root.style.setProperty(key, value);
  }
}

/**
 * Detect if VSCode is in dark mode based on body classes.
 */
export function detectVSCodeTheme(): 'light' | 'dark' {
  const body = document.body;
  if (body.classList.contains('vscode-dark') || body.classList.contains('vscode-high-contrast')) {
    return 'dark';
  }
  return 'light';
}

/**
 * Resolve the effective mode: if "auto", detect from VSCode; otherwise use the specified mode.
 */
export function resolveMode(mode: string): 'light' | 'dark' {
  if (mode === 'auto') {
    return detectVSCodeTheme();
  }
  return mode === 'dark' ? 'dark' : 'light';
}

/**
 * Preset colors for quick selection.
 */
export const PRESET_COLORS = [
  { name: 'Blue', color: '#4A90D9', emoji: '🔵' },
  { name: 'Green', color: '#4CAF50', emoji: '🟢' },
  { name: 'Purple', color: '#7C4DFF', emoji: '🟣' },
  { name: 'Orange', color: '#FF9800', emoji: '🟠' },
  { name: 'Rose', color: '#E91E63', emoji: '🌹' },
];
