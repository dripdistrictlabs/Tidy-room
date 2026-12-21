// Flat vector item art. Every item is drawn in a 100 x 100 box with a soft ink outline.
// Each entry is (color) => SVG markup; `color` is the item's main color (levels may override it).
import { HEX } from '../config.js';

const INK = HEX.ink;
const O = `stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
const T = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" fill="none"`;
const eye = (x, y, r = 3) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}"/>`;

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v) => Math.max(0, Math.min(255, Math.round(v + 255 * amt)));
  const r = f((n >> 16) & 255), g = f((n >> 8) & 255), b = f(n & 255);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}
const lt = (c) => shade(c, 0.18);
const dk = (c) => shade(c, -0.15);

function book(c, decoration = '') {
  return `<rect x="22" y="12" width="58" height="76" rx="6" fill="${c}" ${O}/>
  <rect x="22" y="12" width="12" height="76" rx="4" fill="${dk(c)}" ${O}/>
  <path d="M80 20 v62" stroke="#FFF" stroke-width="4" stroke-linecap="round"/>${decoration}`;
}

export const ITEMS = {
  // ---- Bedroom / kids ----
  teddy: (c = '#C98B5A') => `
    <circle cx="28" cy="22" r="11" fill="${c}" ${O}/><circle cx="72" cy="22" r="11" fill="${c}" ${O}/>
    <ellipse cx="50" cy="72" rx="27" ry="22" fill="${c}" ${O}/>
    <circle cx="50" cy="38" r="23" fill="${c}" ${O}/>
    <ellipse cx="50" cy="46" rx="10" ry="7" fill="#F6E3C8" ${O}/>
    ${eye(41, 33)}${eye(59, 33)}${eye(50, 44, 3.5)}
    <ellipse cx="50" cy="74" rx="12" ry="10" fill="${lt(c)}"/>`,
  ball: (c = '#F07C6C') => `
    <circle cx="50" cy="50" r="36" fill="${c}" ${O}/>
    <path d="M18 40 Q50 58 82 40" ${T}/><path d="M22 66 Q50 80 78 66" fill="none" stroke="#FFF" stroke-width="6" stroke-linecap="round"/>
    <circle cx="38" cy="30" r="6" fill="#FFF" opacity=".55"/>`,
  toycar: (c = '#6FA8DC') => `
    <path d="M14 62 v-14 q0-6 6-6 h12 l10-14 h26 l12 14 h4 q6 0 6 6 v14 z" fill="${c}" ${O}/>
    <path d="M44 32 h20 l8 10 h-34 z" fill="#CFEFFF" ${O}/>
    <circle cx="32" cy="66" r="10" fill="#5B5B6B" ${O}/><circle cx="72" cy="66" r="10" fill="#5B5B6B" ${O}/>
    <circle cx="32" cy="66" r="3" fill="#FFF"/><circle cx="72" cy="66" r="3" fill="#FFF"/>`,
  duck: (c = '#FFD166') => `
    <path d="M14 58 q0 26 36 26 q34 0 34-24 q0-10-10-12 q-8 8-24 4 z" fill="${c}" ${O}/>
    <circle cx="40" cy="38" r="18" fill="${c}" ${O}/>
    <path d="M22 40 l-12 4 l12 6 z" fill="#F6A55B" ${O}/>${eye(36, 34)}
    <path d="M52 64 q10 6 20-2" ${T}/>`,
  tshirt: (c = '#8FD9A8') => `
    <path d="M34 14 q16 10 32 0 l22 14 -10 18 -10 -6 v48 h-40 v-48 l-10 6 -10-18 z" fill="${c}" ${O}/>
    <path d="M38 15 q12 10 24 0" ${T}/>`,
  shirt: (c = '#A8D8F0') => `
    <path d="M34 14 l16 10 16-10 22 14 -10 18 -10 -6 v48 h-36 v-48 l-10 6 -10-18 z" fill="${c}" ${O}/>
    <path d="M34 14 l16 14 -8 6 z M66 14 l-16 14 8 6 z" fill="#FFF" ${O}/>
    <path d="M50 30 v54" ${T}/>${eye(50, 46, 2)}${eye(50, 60, 2)}${eye(50, 74, 2)}`,
  sock: (c = '#B79CED') => `
    <path d="M36 10 h28 v46 q0 6 4 10 l10 10 q8 10-2 16 q-8 4-16-2 l-24-22 q-4-4-4-10 z" fill="${c}" ${O}/>
    <rect x="34" y="10" width="32" height="12" rx="3" fill="#FFF" ${O}/>
    <path d="M62 78 q6-6 14-2" ${T}/>`,
  sockpair: (c = '#B79CED') => `
    <g transform="translate(-10 0) rotate(-8 50 50)"><path d="M36 10 h28 v46 q0 6 4 10 l10 10 q8 10-2 16 q-8 4-16-2 l-24-22 q-4-4-4-10 z" fill="${dk(c)}" ${O}/></g>
    <g transform="translate(8 2) rotate(6 50 50)"><path d="M36 10 h28 v46 q0 6 4 10 l10 10 q8 10-2 16 q-8 4-16-2 l-24-22 q-4-4-4-10 z" fill="${c}" ${O}/>
    <rect x="34" y="10" width="32" height="12" rx="3" fill="#FFF" ${O}/></g>`,
  cap: (c = '#F07C6C') => `
    <path d="M20 62 q0-36 32-36 q30 0 30 36 z" fill="${c}" ${O}/>
    <path d="M14 62 h76 q4 10-8 12 h-60 q-12-2-8-12 z" fill="${dk(c)}" ${O}/>
    <circle cx="52" cy="24" r="5" fill="${lt(c)}" ${O}/><path d="M52 30 v30" ${T}/>`,
  scarf: (c = '#F6A55B') => `
    <path d="M12 34 q20-14 40 0 t40 0 v18 q-20 14-40 0 t-40 0 z" fill="${c}" ${O}/>
    <path d="M30 34 v18 M52 36 v16 M74 34 v18" stroke="#FFF" stroke-width="5" stroke-linecap="round" opacity=".7"/>
    <path d="M70 52 l-4 30 h16 l4-30" fill="${c}" ${O}/><path d="M68 82 v8 M74 82 v8 M80 82 v8" ${T}/>`,
  storybook: (c = '#F07C6C') => book(c, `<path d="M56 34 l4 9 10 1 -8 6 3 10 -9-6 -9 6 3-10 -8-6 10-1 z" fill="#FFD166" ${O}/>`),
  comic: (c = '#FFD166') => book(c, `<path d="M42 34 l8 6 6-10 4 10 12-4 -6 10 10 6 -12 2 2 12 -10-8 -8 10 -2-12 -10 0 8-8 z" fill="#F07C6C" ${O}/>`),
  notebook: (c = '#8FD9A8') => `<rect x="24" y="12" width="58" height="76" rx="6" fill="${c}" ${O}/>
    ${[22, 34, 46, 58, 70, 80].map((y) => `<circle cx="24" cy="${y}" r="4" fill="#FFF" ${O}/>`).join('')}
    <rect x="40" y="28" width="30" height="14" rx="3" fill="#FFF" ${O}/>`,
  atlas: (c = '#6FA8DC') => book(c, `<circle cx="57" cy="48" r="14" fill="#A8D8F0" ${O}/><path d="M50 40 q6 4 2 10 q8 2 10 8" ${T}/>`),
  magazine: (c = '#F4A6C0') => `<rect x="20" y="12" width="60" height="78" rx="4" fill="${c}" ${O}/>
    <rect x="28" y="20" width="44" height="10" rx="2" fill="#FFF"/><circle cx="50" cy="56" r="16" fill="${lt(c)}" ${O}/>`,
  album: (c = '#B07A4F') => book(c, `<rect x="44" y="34" width="26" height="22" rx="3" fill="#FFF" ${O}/><path d="M46 52 l8-8 6 6 4-4 6 6" ${T}/>`),
  novel: (c = '#5CC6C0') => book(c, `<path d="M44 30 h28 M44 40 h20" stroke="#FFF" stroke-width="4" stroke-linecap="round"/>`),
  cookbook: (c = '#FFD166') => book(c, `<path d="M44 54 q0-14 13-14 q13 0 13 14 z" fill="#FFF" ${O}/><rect x="44" y="54" width="26" height="8" rx="2" fill="#FFF" ${O}/>`),
  yoyo: (c = '#F07C6C') => `<circle cx="44" cy="58" r="28" fill="${c}" ${O}/><circle cx="44" cy="58" r="12" fill="${lt(c)}" ${O}/>
    <path d="M44 58 q20-30 40-46" ${T}/><circle cx="84" cy="12" r="5" fill="#FFF" ${O}/>`,
  kite: (c = '#8FD9A8') => `<path d="M50 6 l28 30 -28 40 -28-40 z" fill="${c}" ${O}/><path d="M50 6 v70 M22 36 h56" ${T}/>
    <path d="M50 76 q-10 6 0 12 q10 6 0 10" ${T}/><path d="M44 84 l6 2 -6 3 z" fill="#F07C6C" ${O}/>`,
  puzzlebox: (c = '#B79CED') => `<rect x="16" y="22" width="68" height="60" rx="6" fill="${c}" ${O}/>
    <path d="M38 40 h10 q0-8 6-8 q6 0 6 8 h10 v10 q-8 0-8 6 q0 6 8 6 v10 h-32 z" fill="#FFD166" ${O}/>`,
  robot: (c = '#B8B8C8') => `<path d="M50 8 v10" ${T}/><circle cx="50" cy="8" r="5" fill="#F07C6C" ${O}/>
    <rect x="26" y="18" width="48" height="34" rx="8" fill="${c}" ${O}/><circle cx="40" cy="34" r="6" fill="#A8D8F0" ${O}/><circle cx="60" cy="34" r="6" fill="#A8D8F0" ${O}/>
    <rect x="30" y="56" width="40" height="32" rx="6" fill="${dk(c)}" ${O}/><rect x="42" y="64" width="16" height="10" rx="2" fill="#FFD166" ${O}/>`,
  sweater: (c = '#F4A6C0') => `<path d="M34 14 q16 10 32 0 l24 16 -4 44 h-12 l-2-30 v42 h-44 v-42 l-2 30 h-12 l-4-44 z" fill="${c}" ${O}/>
    <path d="M30 80 h40 M38 15 q12 10 24 0" ${T}/><path d="M36 46 l6 6 6-6 6 6 6-6 6 6" ${T}/>`,
  hoodie: (c = '#6FA8DC') => `<path d="M34 18 q16-16 32 0 l24 12 -4 44 h-12 l-2-30 v42 h-44 v-42 l-2 30 h-12 l-4-44 z" fill="${c}" ${O}/>
    <path d="M36 18 q14 18 28 0" fill="${dk(c)}" ${O}/><rect x="36" y="62" width="28" height="14" rx="4" fill="${dk(c)}" ${O}/>
    <path d="M44 30 v12 M56 30 v12" ${T}/>`,
  slipper: (c = '#F4A6C0') => `<ellipse cx="50" cy="58" rx="22" ry="36" transform="rotate(-30 50 58)" fill="#FFF4E6" ${O}/>
    <path d="M32 50 q12-24 38-14 q4 14-8 26 q-18 2-30-12 z" fill="${c}" ${O}/><circle cx="52" cy="42" r="6" fill="#FFF" ${O}/>`,

  // ---- Kitchen ----
  fork: (c = '#B8B8C8') => `<g transform="rotate(20 50 50)"><path d="M40 8 v22 q0 10 10 10 q10 0 10-10 v-22" ${T}/>
    <path d="M46 8 v20 M54 8 v20" ${T}/><rect x="45" y="38" width="10" height="52" rx="5" fill="${c}" ${O}/></g>`,
  spoon: (c = '#B8B8C8') => `<g transform="rotate(-20 50 50)"><ellipse cx="50" cy="24" rx="14" ry="18" fill="${c}" ${O}/>
    <rect x="45" y="40" width="10" height="50" rx="5" fill="${c}" ${O}/><ellipse cx="46" cy="20" rx="4" ry="7" fill="#FFF" opacity=".6"/></g>`,
  knife: (c = '#B8B8C8') => `<g transform="rotate(25 50 50)"><path d="M44 8 q16 6 14 46 h-14 z" fill="${lt(c)}" ${O}/>
    <rect x="43" y="54" width="16" height="38" rx="6" fill="#B07A4F" ${O}/></g>`,
  whisk: (c = '#B8B8C8') => `<g transform="rotate(-15 50 50)"><path d="M50 56 q-22-20-8-44 q8-10 16 0 q14 24-8 44 z" fill="none" ${O}/>
    <path d="M50 56 q-8-24 0-48 M50 56 q8-24 0-48" ${T}/><rect x="44" y="56" width="12" height="36" rx="6" fill="#F07C6C" ${O}/></g>`,
  ladle: (c = '#B8B8C8') => `<g transform="rotate(15 50 50)"><path d="M56 8 v54" stroke="${INK}" stroke-width="12" stroke-linecap="round"/>
    <path d="M56 8 v54" stroke="${c}" stroke-width="5" stroke-linecap="round"/><path d="M30 62 h40 q0 26-20 26 q-20 0-20-26 z" fill="${c}" ${O}/></g>`,
  apple: (c = '#F07C6C') => `<path d="M50 30 q-34-14-34 22 q2 34 24 34 q6 0 10-3 q4 3 10 3 q22 0 24-34 q0-36-34-22 z" fill="${c}" ${O}/>
    <path d="M50 30 q0-12 6-18" ${T}/><path d="M54 20 q12-12 22-4 q-10 12-22 4 z" fill="#8FD9A8" ${O}/><ellipse cx="32" cy="46" rx="5" ry="9" fill="#FFF" opacity=".5"/>`,
  banana: (c = '#FFD166') => `<path d="M18 30 q6 50 62 46 q8-2 4-8 q-44 0-56-42 q-4-6-10 4 z" fill="${c}" ${O}/>
    <path d="M18 30 l-6-6 6-4 4 6" fill="#B07A4F" ${O}/>`,
  lemon: (c = '#FFE36E') => `<ellipse cx="50" cy="54" rx="34" ry="26" fill="${c}" ${O}/><path d="M16 54 l-6 0 M84 54 l6 0" ${T}/>
    <ellipse cx="38" cy="46" rx="8" ry="5" fill="#FFF" opacity=".55"/>`,
  pear: (c = '#B5D86A') => `<path d="M50 20 q-14 0-14 22 q-18 10-14 30 q4 18 28 18 q24 0 28-18 q4-20-14-30 q0-22-14-22 z" fill="${c}" ${O}/>
    <path d="M50 20 q2-8 6-12" ${T}/><path d="M56 14 q10-6 16 2 q-10 6-16-2 z" fill="#8FD9A8" ${O}/>`,
  mug: (c = '#F4A6C0') => `<rect x="20" y="24" width="48" height="58" rx="8" fill="${c}" ${O}/>
    <path d="M68 38 q20 0 20 16 q0 16-20 16" fill="none" stroke="${INK}" stroke-width="12" stroke-linecap="round"/>
    <path d="M68 38 q20 0 20 16 q0 16-20 16" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/>
    <path d="M32 44 q12-8 22 0 q-10 12-22 0 z" fill="#FFF" opacity=".7"/>`,
  teacup: (c = '#A8D8F0') => `<ellipse cx="50" cy="80" rx="36" ry="8" fill="#FFF" ${O}/>
    <path d="M20 40 h56 q0 38-28 38 q-28 0-28-38 z" fill="${c}" ${O}/><path d="M76 46 q14 0 12 12 q-2 10-16 8" ${T}/>
    <path d="M30 52 h36" stroke="#FFF" stroke-width="4" stroke-linecap="round" opacity=".7"/>`,
  glass: (c = '#CFEFFF') => `<path d="M26 14 h48 l-6 74 h-36 z" fill="${c}" ${O}/><path d="M30 46 h40 l-3 40 h-34 z" fill="#A8D8F0" opacity=".7"/>
    <path d="M36 22 l2 30" stroke="#FFF" stroke-width="5" stroke-linecap="round"/>`,
  jug: (c = '#8FD9A8') => `<path d="M28 12 h40 l-6 10 q16 14 16 40 q0 26-24 26 h-12 q-24 0-24-26 q0-26 16-40 z" fill="${c}" ${O}/>
    <path d="M78 34 q12 2 10 16 q-2 12-12 14" ${T}/><path d="M28 12 l-8 8" ${T}/><path d="M32 52 h36" stroke="#FFF" stroke-width="4" opacity=".6"/>`,
  plate: (c = '#FFFDF8') => `<ellipse cx="50" cy="54" rx="44" ry="30" fill="${c}" ${O}/><ellipse cx="50" cy="54" rx="28" ry="18" fill="none" stroke="#A8D8F0" stroke-width="4"/>`,
  pot: (c = '#6FA8DC') => `<rect x="16" y="34" width="68" height="48" rx="10" fill="${c}" ${O}/><rect x="10" y="26" width="80" height="12" rx="6" fill="${dk(c)}" ${O}/>
    <rect x="42" y="16" width="16" height="10" rx="4" fill="${INK}"/><path d="M24 50 h52" stroke="#FFF" stroke-width="4" opacity=".5"/>`,
  napkin: (c = '#F4A6C0') => `<path d="M14 30 l36-16 36 16 -36 56 z" fill="${c}" ${O}/><path d="M14 30 l36 14 36-14 M50 44 v42" ${T}/>`,

  // ---- Bathroom ----
  towel: (c = '#6FA8DC') => `<rect x="16" y="24" width="68" height="56" rx="8" fill="${c}" ${O}/>
    <path d="M16 36 h68 M16 68 h68" stroke="#FFF" stroke-width="5" opacity=".75"/><path d="M16 46 h68" stroke="${INK}" stroke-width="3"/>`,
  toothbrush: (c = '#8FD9A8') => `<g transform="rotate(-35 50 50)"><rect x="44" y="30" width="12" height="62" rx="6" fill="${c}" ${O}/>
    <rect x="42" y="8" width="16" height="24" rx="4" fill="#FFF" ${O}/><path d="M46 12 v16 M50 12 v16 M54 12 v16" stroke="#A8D8F0" stroke-width="3"/></g>`,
  soap: (c = '#F4A6C0') => `<rect x="16" y="36" width="68" height="40" rx="16" fill="${c}" ${O}/>
    <ellipse cx="40" cy="48" rx="12" ry="5" fill="#FFF" opacity=".6"/>
    <circle cx="70" cy="24" r="8" fill="#FFF" opacity=".8" ${O}/><circle cx="56" cy="16" r="5" fill="#FFF" opacity=".8" ${O}/>`,
  boat: (c = '#FFD166') => `<path d="M10 56 h80 l-12 24 h-56 z" fill="${c}" ${O}/><path d="M50 56 v-44" ${T}/>
    <path d="M52 14 l26 34 h-26 z" fill="#FFF" ${O}/><circle cx="34" cy="66" r="4" fill="#FFF" ${O}/><circle cx="66" cy="66" r="4" fill="#FFF" ${O}/>`,

  // ---- Living room ----
  boardgame: (c = '#8FD9A8') => `<rect x="10" y="22" width="80" height="58" rx="6" fill="${c}" ${O}/>
    <rect x="22" y="32" width="56" height="38" rx="3" fill="#FFF" ${O}/><path d="M36 32 v38 M50 32 v38 M64 32 v38 M22 51 h56" ${T}/>`,
  cards: (c = '#F07C6C') => `<rect x="18" y="20" width="40" height="58" rx="6" transform="rotate(-12 38 49)" fill="#FFF" ${O}/>
    <rect x="42" y="20" width="40" height="58" rx="6" transform="rotate(10 62 49)" fill="#FFF" ${O}/>
    <path d="M62 40 q-8-10-14 0 q0 8 14 16 q14-8 14-16 q-6-10-14 0 z" transform="rotate(10 62 49)" fill="${c}"/>`,
  dice: (c = '#FFFDF8') => `<rect x="18" y="18" width="64" height="64" rx="14" fill="${c}" ${O}/>
    ${eye(34, 34, 6)}${eye(66, 34, 6)}${eye(50, 50, 6)}${eye(34, 66, 6)}${eye(66, 66, 6)}`,
  jigsaw: (c = '#B79CED') => `<path d="M18 28 h20 q0-14 12-14 q12 0 12 14 h20 v20 q14 0 14 12 q0 12-14 12 v18 h-64 z" fill="${c}" ${O}/>`,
  remote: (c = '#5B5B6B') => `<rect x="34" y="8" width="32" height="84" rx="12" fill="${c}" ${O}/>
    <circle cx="50" cy="24" r="6" fill="#F07C6C"/>${[42, 56, 70].map((y) => `<circle cx="43" cy="${y}" r="4" fill="#FFF"/><circle cx="57" cy="${y}" r="4" fill="#FFF"/>`).join('')}`,
  headphones: (c = '#F07C6C') => `<path d="M20 60 v-12 q0-32 30-32 q30 0 30 32 v12" fill="none" stroke="${INK}" stroke-width="12" stroke-linecap="round"/>
    <path d="M20 60 v-12 q0-32 30-32 q30 0 30 32 v12" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/>
    <rect x="12" y="52" width="20" height="34" rx="8" fill="${c}" ${O}/><rect x="68" y="52" width="20" height="34" rx="8" fill="${c}" ${O}/>`,
  charger: (c = '#FFFDF8') => `<rect x="32" y="12" width="36" height="40" rx="8" fill="${c}" ${O}/><path d="M42 12 v-6 M58 12 v-6" ${T}/>
    <path d="M50 52 q0 20-20 22 q-16 2-12 14 q4 8 22 6" ${T}/><path d="M46 28 l-4 10 h10 l-4 10" ${T}/>`,
  gamepad: (c = '#B79CED') => `<path d="M24 30 h52 q16 0 18 24 q2 26-14 26 q-10 0-16-12 h-28 q-6 12-16 12 q-16 0-14-26 q2-24 18-24 z" fill="${c}" ${O}/>
    <path d="M30 46 v14 M23 53 h14" stroke="#FFF" stroke-width="5" stroke-linecap="round"/><circle cx="66" cy="48" r="5" fill="#FFD166" ${O}/><circle cx="76" cy="58" r="5" fill="#F07C6C" ${O}/>`,
  cushion: (c = '#FFD166') => `<path d="M16 22 q34 8 68 0 q-6 28 0 56 q-34-8-68 0 q6-28 0-56 z" fill="${c}" ${O}/>
    <circle cx="50" cy="50" r="5" fill="${dk(c)}" ${O}/><path d="M30 34 l12 10 M70 34 l-12 10 M30 66 l12-10 M70 66 l-12-10" stroke="${dk(c)}" stroke-width="3"/>`,

  // ---- Study ----
  eraser: (c = '#F4A6C0') => `<g transform="rotate(-15 50 50)"><rect x="18" y="34" width="64" height="32" rx="6" fill="${c}" ${O}/><rect x="18" y="34" width="24" height="32" rx="6" fill="#6FA8DC" ${O}/></g>`,
  paperclip: (c = '#B8B8C8') => `<path d="M40 82 v-56 q0-14 12-14 q12 0 12 14 v48 q0 8-8 8 q-8 0-8-8 v-40" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>
    <path d="M40 82 v-56 q0-14 12-14 q12 0 12 14 v48 q0 8-8 8 q-8 0-8-8 v-40" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`,
  pencil: (c = '#FFD166') => `<g transform="rotate(40 50 50)"><rect x="42" y="16" width="16" height="58" fill="${c}" ${O}/><rect x="42" y="8" width="16" height="10" rx="3" fill="#F4A6C0" ${O}/>
    <path d="M42 74 l8 18 8-18 z" fill="#F6E3C8" ${O}/><path d="M48 86 l2 6 2-6 z" fill="${INK}"/></g>`,
  stamp: (c = '#F07C6C') => `<circle cx="50" cy="20" r="12" fill="${c}" ${O}/><rect x="44" y="30" width="12" height="22" fill="#B07A4F" ${O}/>
    <rect x="22" y="52" width="56" height="16" rx="4" fill="#B07A4F" ${O}/><rect x="26" y="68" width="48" height="10" rx="2" fill="${INK}"/>`,
  stickynotes: (c = '#FFE36E') => `<rect x="24" y="24" width="56" height="56" rx="3" fill="${dk(c)}" ${O}/><rect x="18" y="18" width="56" height="56" rx="3" fill="${c}" ${O}/>
    <path d="M28 34 h36 M28 46 h28 M28 58 h32" ${T}/>`,
  stapler: (c = '#F07C6C') => `<path d="M12 70 h76 v10 h-76 z" fill="#5B5B6B" ${O}/><path d="M14 66 q0-30 40-30 h30 q6 0 6 8 v22 z" fill="${c}" ${O}/>
    <path d="M28 52 h50" stroke="#FFF" stroke-width="4" opacity=".6" stroke-linecap="round"/>`,
  calculator: (c = '#B8B8C8') => `<rect x="24" y="10" width="52" height="80" rx="8" fill="${c}" ${O}/><rect x="32" y="18" width="36" height="16" rx="3" fill="#CFEFFF" ${O}/>
    ${[44, 58, 72].map((y) => [38, 50, 62].map((x) => `<rect x="${x - 4}" y="${y - 4}" width="8" height="8" rx="2" fill="#FFF" ${O.replace('4"', '2"')}/>`).join('')).join('')}`,
  tape: (c = '#A8D8F0') => `<circle cx="46" cy="52" r="32" fill="${c}" ${O}/><circle cx="46" cy="52" r="14" fill="#FFF4E6" ${O}/>
    <path d="M78 52 h12 v10 h-12" fill="#F07C6C" ${O}/>`,
  globe: (c = '#6FA8DC') => `<circle cx="50" cy="40" r="30" fill="${c}" ${O}/><path d="M36 22 q10 6 4 16 q10 4 6 14 M62 30 q8 8 4 20" fill="none" stroke="#8FD9A8" stroke-width="7" stroke-linecap="round"/>
    <path d="M18 40 q2 34 32 34" ${T}/><path d="M50 74 v10 M34 90 h32" ${T}/><rect x="34" y="84" width="32" height="8" rx="3" fill="#B07A4F" ${O}/>`,
  lamp: (c = '#FFD166') => `<path d="M30 12 h40 l12 34 h-64 z" fill="${c}" ${O}/><path d="M50 46 v32" ${T}/><rect x="30" y="78" width="40" height="10" rx="4" fill="#B07A4F" ${O}/>`,
  binder: (c = '#6FA8DC') => `<rect x="22" y="8" width="56" height="84" rx="6" fill="${c}" ${O}/><rect x="22" y="8" width="16" height="84" rx="5" fill="${dk(c)}" ${O}/>
    <circle cx="30" cy="70" r="5" fill="#FFF" ${O}/><rect x="46" y="22" width="24" height="14" rx="2" fill="#FFF" ${O}/>`,
  laptop: (c = '#B8B8C8') => `<rect x="20" y="16" width="60" height="44" rx="5" fill="${c}" ${O}/><rect x="26" y="22" width="48" height="32" rx="2" fill="#CFEFFF"/>
    <path d="M8 66 h84 l-6 14 h-72 z" fill="${dk(c)}" ${O}/>`,
  board: (c = '#FFFDF8') => `<rect x="10" y="14" width="80" height="58" rx="4" fill="${c}" ${O}/><path d="M22 34 q10-10 20 0 t20 0" ${T}/><path d="M22 52 h40" ${T}/>
    <path d="M30 72 l-10 20 M70 72 l10 20" ${T}/><rect x="10" y="14" width="80" height="8" fill="#B07A4F" ${O}/>`,

  // ---- Garage ----
  hammer: (c = '#B8B8C8') => `<g transform="rotate(-30 50 50)"><rect x="44" y="30" width="12" height="62" rx="5" fill="#B07A4F" ${O}/>
    <path d="M22 14 h50 q10 0 10 10 h-10 v8 h-50 z" fill="${c}" ${O}/></g>`,
  wrench: (c = '#B8B8C8') => `<g transform="rotate(35 50 50)"><path d="M44 30 h12 v54 q0 8-6 8 q-6 0-6-8 z" fill="${c}" ${O}/>
    <path d="M34 10 q0 20 16 20 q16 0 16-20 l-8 0 v10 h-16 v-10 z" fill="${c}" ${O}/></g>`,
  screwdriver: (c = '#F07C6C') => `<g transform="rotate(-40 50 50)"><rect x="40" y="8" width="20" height="38" rx="8" fill="${c}" ${O}/>
    <path d="M47 46 h6 v38 l-3 6 -3-6 z" fill="#B8B8C8" ${O}/></g>`,
  saw: (c = '#B8B8C8') => `<path d="M30 30 h58 l-6 34 h-52 z" fill="${c}" ${O}/><path d="M30 64 l4 6 4-6 4 6 4-6 4 6 4-6 4 6 4-6 4 6 4-6 4 6 4-6" ${T}/>
    <path d="M8 26 h24 v42 h-14 q-10 0-10-10 z" fill="#F6A55B" ${O}/><rect x="14" y="36" width="10" height="16" rx="4" fill="#FFF4E6" ${O}/>`,
  drill: (c = '#FFD166') => `<path d="M14 26 h56 q8 0 8 8 v10 q0 8-8 8 h-24 l-6 36 h-18 l4-36 h-12 q-6 0-6-6 v-14 q0-6 6-6 z" fill="${c}" ${O}/>
    <path d="M78 34 h8 v10 h-8 z" fill="#5B5B6B" ${O}/><path d="M86 39 h8" ${T}/>`,
  racket: (c = '#8FD9A8') => `<g transform="rotate(-25 50 50)"><ellipse cx="50" cy="32" rx="24" ry="28" fill="#FFF" ${O}/>
    <path d="M38 12 v40 M50 6 v52 M62 12 v40 M28 24 h44 M26 36 h48 M30 48 h40" stroke="${c}" stroke-width="2.5"/>
    <ellipse cx="50" cy="32" rx="24" ry="28" fill="none" stroke="${c}" stroke-width="7"/><ellipse cx="50" cy="32" rx="24" ry="28" fill="none" ${O}/>
    <rect x="45" y="60" width="10" height="32" rx="4" fill="${INK}"/></g>`,
  helmet: (c = '#F07C6C') => `<path d="M14 66 q0-48 40-48 q32 0 34 36 v12 z" fill="${c}" ${O}/><path d="M54 18 v48 M34 26 q-4 20 0 40" stroke="#FFF" stroke-width="5" opacity=".6"/>
    <path d="M10 66 h80 v8 h-80 z" fill="${dk(c)}" ${O}/>`,
  skateboard: (c = '#B79CED') => `<rect x="6" y="40" width="88" height="18" rx="9" fill="${c}" ${O}/><path d="M20 49 h60" stroke="#FFF" stroke-width="4" opacity=".6"/>
    <circle cx="26" cy="66" r="8" fill="#FFD166" ${O}/><circle cx="74" cy="66" r="8" fill="#FFD166" ${O}/>`,
  frisbee: (c = '#5CC6C0') => `<ellipse cx="50" cy="52" rx="40" ry="22" fill="${c}" ${O}/><ellipse cx="50" cy="48" rx="24" ry="11" fill="${lt(c)}" ${O}/>`,
  wateringcan: (c = '#8FD9A8') => `<path d="M24 34 h40 v46 q0 6-6 6 h-28 q-6 0-6-6 z" fill="${c}" ${O}/><path d="M64 48 l24-20 4 6 -24 24" fill="${c}" ${O}/>
    <path d="M24 44 q-14 0-14 14 q0 12 14 12" ${T}/><path d="M32 30 q12-14 24 0" ${T}/>`,
  trowel: (c = '#B8B8C8') => `<g transform="rotate(30 50 50)"><path d="M50 8 q22 20 14 46 h-28 q-8-26 14-46 z" fill="${c}" ${O}/>
    <rect x="46" y="54" width="8" height="10" fill="${INK}"/><rect x="42" y="64" width="16" height="28" rx="6" fill="#8FD9A8" ${O}/></g>`,
  gloves: (c = '#F6A55B') => `<path d="M24 88 v-34 q0-8 6-10 v-22 q0-6 5-6 q5 0 5 6 v18 v-24 q0-6 5-6 q5 0 5 6 v24 v-20 q0-6 5-6 q5 0 5 6 v26 l8-8 q6-4 9 1 q2 5-3 9 l-12 16 v24 z" fill="${c}" ${O}/>
    <rect x="22" y="80" width="40" height="10" rx="3" fill="#8FD9A8" ${O}/>`,
  flowerpot: (c = '#F6A55B') => `<path d="M26 52 h48 l-6 38 h-36 z" fill="${c}" ${O}/><rect x="22" y="46" width="56" height="10" rx="3" fill="${dk(c)}" ${O}/>
    <path d="M50 46 v-20" ${T}/><circle cx="50" cy="18" r="10" fill="#F4A6C0" ${O}/><circle cx="50" cy="18" r="4" fill="#FFD166"/>
    <path d="M50 36 q-14-8-16 4 q12 4 16-4 z" fill="#8FD9A8" ${O}/>`,
  hose: (c = '#8FD9A8') => `<circle cx="46" cy="52" r="30" fill="none" stroke="${INK}" stroke-width="16"/><circle cx="46" cy="52" r="30" fill="none" stroke="${c}" stroke-width="9"/>
    <circle cx="46" cy="52" r="18" fill="none" stroke="${INK}" stroke-width="14"/><circle cx="46" cy="52" r="18" fill="none" stroke="${c}" stroke-width="7"/>
    <path d="M74 60 l14 14" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><path d="M84 70 l8 8" stroke="#FFD166" stroke-width="8" stroke-linecap="round"/>`,

  // ---- Pantry ----
  can: (c = '#F07C6C') => `<rect x="26" y="14" width="48" height="74" rx="6" fill="#B8B8C8" ${O}/><rect x="26" y="30" width="48" height="40" fill="${c}" ${O}/>
    <circle cx="50" cy="50" r="10" fill="#FFF" ${O}/><path d="M26 20 h48 M26 82 h48" ${T}/>`,
  jar: (c = '#F4A6C0') => `<rect x="30" y="10" width="40" height="14" rx="4" fill="${c}" ${O}/><rect x="22" y="24" width="56" height="66" rx="14" fill="#E9F6FF" ${O}/>
    <rect x="26" y="44" width="48" height="42" rx="10" fill="${c}" opacity=".85"/><rect x="34" y="52" width="32" height="18" rx="3" fill="#FFF" ${O}/>`,
  pasta: (c = '#FFE36E') => `<path d="M30 10 h40 l6 80 h-52 z" fill="#E9F6FF" ${O}/>
    ${[26, 40, 54, 68].map((y) => `<path d="M38 ${y} l8 6 -8 6 M54 ${y} l8 6 -8 6" stroke="${c}" stroke-width="5" stroke-linecap="round" fill="none"/>`).join('')}
    <rect x="30" y="10" width="40" height="10" fill="#F07C6C" ${O}/>`,
  snack: (c = '#F6A55B') => `<path d="M20 10 h60 q-6 40 0 80 h-60 q6-40 0-80 z" fill="${c}" ${O}/><path d="M20 16 h60 M20 84 h60" stroke="#FFF" stroke-width="4" opacity=".7"/>
    <circle cx="50" cy="50" r="14" fill="#FFF" ${O}/><circle cx="46" cy="48" r="3" fill="${c}"/><circle cx="54" cy="54" r="3" fill="${c}"/>`,
  spice: (c = '#F07C6C') => `<rect x="34" y="8" width="32" height="16" rx="4" fill="${c}" ${O}/><rect x="30" y="24" width="40" height="66" rx="8" fill="#E9F6FF" ${O}/>
    <rect x="34" y="50" width="32" height="36" rx="6" fill="${c}" opacity=".85"/><path d="M42 14 h2 M50 14 h2 M58 14 h2" stroke="${INK}" stroke-width="3"/>`,

  // ---- Playroom ----
  blocks: (c = '#F07C6C') => `<rect x="12" y="50" width="36" height="36" rx="4" fill="${c}" ${O}/><rect x="52" y="50" width="36" height="36" rx="4" fill="#6FA8DC" ${O}/>
    <rect x="32" y="14" width="36" height="36" rx="4" fill="#FFD166" ${O}/><path d="M24 62 h12 v12 h-12z M44 28 l6 12 6-12" ${T}/>`,
  doll: (c = '#F4A6C0') => `<circle cx="50" cy="28" r="18" fill="#F6D7BC" ${O}/><path d="M32 26 q0-20 18-20 q18 0 18 20 q-8-10-18-8 q-10-2-18 8 z" fill="#B07A4F" ${O}/>
    ${eye(44, 30)}${eye(56, 30)}<path d="M30 92 l8-46 h24 l8 46 z" fill="${c}" ${O}/><path d="M44 38 q6 4 12 0" ${T}/>`,
  crayon: (c = '#6FA8DC') => `<g transform="rotate(35 50 50)"><rect x="40" y="22" width="20" height="66" rx="4" fill="${c}" ${O}/>
    <path d="M40 22 l10-16 10 16 z" fill="${c}" ${O}/><path d="M40 36 h20 M40 74 h20" stroke="${INK}" stroke-width="3"/>
    <rect x="40" y="42" width="20" height="26" fill="#FFF" opacity=".6"/></g>`,

  // ---- Finale ----
  shoe: (c = '#F07C6C') => `<path d="M10 72 v-24 q0-6 6-6 h10 q6 10 18 10 l6-14 q4-4 8 0 q10 16 30 22 q6 4 6 12 z" fill="${c}" ${O}/>
    <path d="M8 72 h86 v10 h-86 z" fill="#FFF" ${O}/><path d="M48 50 l6 4 M54 44 l6 4" ${T}/>`,
  shoepair: (c = '#F07C6C') => `<g transform="translate(-6 -12) scale(.92)"><path d="M10 72 v-24 q0-6 6-6 h10 q6 10 18 10 l6-14 q4-4 8 0 q10 16 30 22 q6 4 6 12 z" fill="${dk(c)}" ${O}/><path d="M8 72 h86 v10 h-86 z" fill="#FFF" ${O}/></g>
    <g transform="translate(4 10) scale(.92)"><path d="M10 72 v-24 q0-6 6-6 h10 q6 10 18 10 l6-14 q4-4 8 0 q10 16 30 22 q6 4 6 12 z" fill="${c}" ${O}/><path d="M8 72 h86 v10 h-86 z" fill="#FFF" ${O}/></g>`,
  umbrella: (c = '#B79CED') => `<path d="M8 46 q42-48 84 0 q-7-6-14 0 q-7-6-14 0 q-7-6-14 0 q-7-6-14 0 q-7-6-14 0 q-7-6-14 0 z" fill="${c}" ${O}/>
    <path d="M50 46 v36 q0 10-8 10 q-8 0-8-8" ${T}/><path d="M50 6 v4" ${T}/>`,
  keys: (c = '#FFD166') => `<circle cx="34" cy="34" r="18" fill="none" stroke="${INK}" stroke-width="12"/><circle cx="34" cy="34" r="18" fill="none" stroke="${c}" stroke-width="5"/>
    <path d="M46 48 l34 34 M66 68 l-8 8 M74 76 l-8 8" stroke="${INK}" stroke-width="12" stroke-linecap="round"/>
    <path d="M46 48 l34 34 M66 68 l-8 8 M74 76 l-8 8" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`,
  lantern: (c = '#FFD166') => `<path d="M40 10 h20 M50 10 v6" ${T}/><rect x="34" y="16" width="32" height="10" rx="3" fill="#5B5B6B" ${O}/>
    <rect x="28" y="26" width="44" height="54" rx="10" fill="${c}" ${O}/><path d="M28 40 h44 M28 66 h44" ${T}/><ellipse cx="50" cy="53" rx="8" ry="10" fill="#FFF" opacity=".8"/>
    <rect x="34" y="80" width="32" height="10" rx="3" fill="#5B5B6B" ${O}/>`,
  balloon: (c = '#F07C6C') => `<ellipse cx="50" cy="38" rx="26" ry="30" fill="${c}" ${O}/><path d="M46 68 h8 l-4 6 z" fill="${c}" ${O}/>
    <path d="M50 74 q-8 8 0 14 q8 6 0 10" ${T}/><ellipse cx="40" cy="26" rx="6" ry="10" fill="#FFF" opacity=".55"/>`,
};

export const ITEM_NAMES = {
  teddy: 'Teddy bear', ball: 'Ball', toycar: 'Toy car', duck: 'Rubber duck', tshirt: 'T-shirt', shirt: 'Shirt', sock: 'Sock',
  sockpair: 'Sock pair', cap: 'Cap', scarf: 'Scarf', storybook: 'Storybook', comic: 'Comic', notebook: 'Notebook', atlas: 'Atlas',
  magazine: 'Magazine', album: 'Photo album', novel: 'Novel', cookbook: 'Cookbook', yoyo: 'Yo-yo', kite: 'Kite', puzzlebox: 'Puzzle box',
  robot: 'Robot', sweater: 'Sweater', hoodie: 'Hoodie', slipper: 'Slipper', fork: 'Fork', spoon: 'Spoon', knife: 'Butter knife',
  whisk: 'Whisk', ladle: 'Ladle', apple: 'Apple', banana: 'Banana', lemon: 'Lemon', pear: 'Pear', mug: 'Mug', teacup: 'Teacup',
  glass: 'Glass', jug: 'Jug', plate: 'Plate', pot: 'Pot', napkin: 'Napkin', towel: 'Towel', toothbrush: 'Toothbrush', soap: 'Soap',
  boat: 'Bath boat', boardgame: 'Board game', cards: 'Cards', dice: 'Dice', jigsaw: 'Jigsaw puzzle', remote: 'Remote', headphones: 'Headphones',
  charger: 'Charger', gamepad: 'Game pad', cushion: 'Cushion', eraser: 'Eraser', paperclip: 'Paper clip', pencil: 'Pencil', stamp: 'Stamp',
  stickynotes: 'Sticky notes', stapler: 'Stapler', calculator: 'Calculator', tape: 'Tape', globe: 'Globe', lamp: 'Lamp', binder: 'Binder',
  laptop: 'Laptop', board: 'Whiteboard', hammer: 'Hammer', wrench: 'Wrench', screwdriver: 'Screwdriver', saw: 'Saw', drill: 'Drill',
  racket: 'Tennis racket', helmet: 'Helmet', skateboard: 'Skateboard', frisbee: 'Frisbee', wateringcan: 'Watering can', trowel: 'Trowel',
  gloves: 'Garden gloves', flowerpot: 'Flower pot', hose: 'Hose', can: 'Can', jar: 'Jar', pasta: 'Pasta', snack: 'Snack bag', spice: 'Spice jar',
  blocks: 'Blocks', doll: 'Doll', crayon: 'Crayon', shoe: 'Shoe', shoepair: 'Pair of shoes', umbrella: 'Umbrella', keys: 'Keys',
  lantern: 'Lantern', balloon: 'Balloon',
};
