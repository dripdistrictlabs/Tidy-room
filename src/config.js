// Shared layout and palette constants (see the design doc, "Visual style and color palette").
export const W = 1080;
export const H = 1920;

export const LAYOUT = {
  topBar: { y: 0, h: 150 },
  room: { y: 150, h: 1190 },
  tray: { y: 1340, h: 580 },
};

export const PALETTE = {
  cream: 0xfff4e6,
  peach: 0xffd9c2,
  oak: 0xe0b48a,
  kraft: 0xd9a66b,
  sunny: 0xffc94a,
  mint: 0x8fd9b6,
  coral: 0xff8a7a,
  lavender: 0xc7b8f5,
  sky: 0xa8d8f0,
  sage: 0xb5cfa0,
  ink: 0x4a3b35,
};

export const HEX = {
  cream: '#FFF4E6',
  peach: '#FFD9C2',
  oak: '#E0B48A',
  kraft: '#D9A66B',
  kraftDark: '#B9844C',
  sunny: '#FFC94A',
  mint: '#8FD9B6',
  coral: '#FF8A7A',
  lavender: '#C7B8F5',
  sky: '#A8D8F0',
  sage: '#B5CFA0',
  ink: '#4A3B35',
};

// Named item colors used by levels (towels, socks, crayons, ...).
export const ITEM_COLORS = {
  blue: '#6FA8DC',
  pink: '#F4A6C0',
  yellow: '#FFD166',
  green: '#8FD9A8',
  red: '#F07C6C',
  purple: '#B79CED',
  orange: '#F6A55B',
  teal: '#5CC6C0',
  white: '#FFFDF8',
  brown: '#B07A4F',
  grey: '#B8B8C8',
};

export const FONT = '"Nunito", "Trebuchet MS", "Segoe UI", "Helvetica Neue", Arial, sans-serif';

export function textStyle(size, color = HEX.ink, extra = {}) {
  return { fontFamily: FONT, fontSize: `${size}px`, color, fontStyle: 'bold', ...extra };
}

// The holding tray: items wait here when their box is not out yet. Full tray = stuck.
export const TRAY_SLOTS = 7;

// Stars from the fullest the tray ever got: up to 3 items => 3 stars, 4-5 => 2, 6-7 => 1.
// Using a hint or an undo caps the result at 2.
export function starsFor(peakTray, usedHelp) {
  let s = peakTray <= 3 ? 3 : peakTray <= 5 ? 2 : 1;
  if (usedHelp) s = Math.min(s, 2);
  return s;
}
