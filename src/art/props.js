// Rooms, boxes, the mascot Tumble and small UI art, all flat vector SVG.
import { HEX } from '../config.js';

const INK = HEX.ink;
const O = `stroke="${INK}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"`;
const o4 = `stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;

// ---------- Rooms (1080 x 1190) ----------
const RW = 1080, RH = 1190, FLOOR_Y = 760;

function windowAt(x, y, w = 240, h = 220) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16" fill="#CFEFFF" ${O}/>
  <path d="M${x + w / 2} ${y} v${h} M${x} ${y + h / 2} h${w}" ${O}/>
  <path d="M${x + 24} ${y + 30} l40 -0" stroke="#FFF" stroke-width="10" stroke-linecap="round" opacity=".7"/>
  <rect x="${x - 16}" y="${y + h}" width="${w + 32}" height="20" rx="8" fill="#FFF4E6" ${O}/>`;
}
function frame(x, y, w, h, c) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="#FFF4E6" ${o4}/><rect x="${x + 14}" y="${y + 14}" width="${w - 28}" height="${h - 28}" rx="4" fill="${c}"/>`;
}
function shelf(x, y, w) {
  return `<rect x="${x}" y="${y}" width="${w}" height="22" rx="6" fill="#E0B48A" ${O}/>`;
}
function rug(cx, cy, rx, ry, c) {
  return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${c}" ${O}/><ellipse cx="${cx}" cy="${cy}" rx="${rx - 30}" ry="${ry - 16}" fill="none" stroke="#FFF" stroke-width="6" stroke-dasharray="18 14" opacity=".7"/>`;
}

const FURNITURE = {
  bedroom: () => `${windowAt(120, 140)}${frame(470, 180, 150, 120, '#FFC94A')}
    <rect x="600" y="520" width="420" height="230" rx="24" fill="#FFFDF8" ${O}/><rect x="600" y="470" width="80" height="300" rx="20" fill="#B07A4F" ${O}/>
    <rect x="690" y="540" width="140" height="70" rx="30" fill="#FFF" ${O}/><rect x="760" y="600" width="260" height="150" rx="20" fill="#A8D8F0" ${O}/>
    ${rug(420, 960, 300, 110, '#C7B8F5')}`,
  nook: () => `${windowAt(700, 130, 260, 240)}${shelf(80, 260, 380)}${shelf(80, 440, 380)}
    <rect x="110" y="200" width="40" height="60" fill="#F07C6C" ${o4}/><rect x="155" y="210" width="34" height="50" fill="#6FA8DC" ${o4}/><rect x="195" y="196" width="40" height="64" fill="#8FD9A8" ${o4}/>
    <path d="M620 760 v-150 q0-60 60-60 h200 q60 0 60 60 v150 z" fill="#F4A6C0" ${O}/><rect x="600" y="650" width="400" height="110" rx="30" fill="#F7BBD0" ${O}/>
    ${rug(360, 980, 280, 100, '#FFC94A')}`,
  kitchen: () => `<rect x="0" y="120" width="1080" height="240" fill="#FFFDF8" opacity=".5"/>${windowAt(420, 110, 240, 200)}
    <rect x="40" y="130" width="300" height="200" rx="14" fill="#B5CFA0" ${O}/><path d="M190 130 v200" ${O}/><rect x="740" y="130" width="300" height="200" rx="14" fill="#B5CFA0" ${O}/><path d="M890 130 v200" ${O}/>
    <rect x="0" y="520" width="1080" height="40" fill="#E0B48A" ${O}/><rect x="20" y="560" width="1040" height="200" fill="#B5CFA0" ${O}/>
    ${[120, 380, 640, 900].map((x) => `<rect x="${x - 90}" y="580" width="180" height="160" rx="10" fill="none" ${o4}/><rect x="${x - 20}" y="600" width="40" height="10" rx="5" fill="${INK}"/>`).join('')}`,
  bathroom: () => `<pattern id="tiles" width="90" height="90" patternUnits="userSpaceOnUse"><rect width="90" height="90" fill="#E3F4FB"/><path d="M0 0 h90 v90" fill="none" stroke="#BFE3F2" stroke-width="4"/></pattern>
    <rect x="0" y="0" width="1080" height="${FLOOR_Y}" fill="url(#tiles)"/>
    <rect x="120" y="140" width="220" height="280" rx="110" fill="#CFEFFF" ${O}/>
    <path d="M560 560 h480 v140 q0 60-60 60 h-360 q-60 0-60-60 z" fill="#FFFDF8" ${O}/><path d="M960 560 v-160 q0-40 40-40" fill="none" ${O}/>
    <rect x="140" y="560" width="200" height="200" rx="16" fill="#C7B8F5" ${O}/><ellipse cx="240" cy="560" rx="110" ry="24" fill="#FFF" ${O}/>`,
  living: () => `${windowAt(400, 120, 280, 220)}${frame(120, 170, 180, 140, '#A8D8F0')}${frame(800, 150, 160, 200, '#FFC94A')}
    <rect x="80" y="520" width="600" height="220" rx="40" fill="#8FD9B6" ${O}/><rect x="60" y="480" width="100" height="270" rx="40" fill="#7FCCA8" ${O}/><rect x="600" y="480" width="100" height="270" rx="40" fill="#7FCCA8" ${O}/>
    <rect x="160" y="450" width="440" height="140" rx="40" fill="#9FE3C4" ${O}/>
    <rect x="780" y="560" width="260" height="200" rx="16" fill="#B07A4F" ${O}/><rect x="800" y="420" width="220" height="140" rx="12" fill="#5B5B6B" ${O}/>
    ${rug(520, 990, 380, 120, '#FF8A7A')}`,
  laundry: () => `${windowAt(420, 140, 220, 200)}
    <rect x="60" y="420" width="300" height="340" rx="24" fill="#FFFDF8" ${O}/><circle cx="210" cy="610" r="100" fill="#A8D8F0" ${O}/><circle cx="210" cy="610" r="70" fill="#CFEFFF" ${O}/><rect x="80" y="440" width="120" height="30" rx="8" fill="#C7B8F5" ${o4}/>
    <rect x="720" y="420" width="300" height="340" rx="24" fill="#FFFDF8" ${O}/><circle cx="870" cy="610" r="100" fill="#A8D8F0" ${O}/><circle cx="870" cy="610" r="70" fill="#CFEFFF" ${O}/>
    <path d="M60 200 q480 120 960 0" fill="none" stroke="${INK}" stroke-width="5"/>`,
  study: () => `${windowAt(120, 130, 240, 220)}${shelf(560, 220, 440)}${shelf(560, 400, 440)}
    <rect x="600" y="160" width="40" height="60" fill="#6FA8DC" ${o4}/><circle cx="720" cy="190" r="30" fill="#8FD9A8" ${o4}/><rect x="600" y="330" width="60" height="70" fill="#F07C6C" ${o4}/>
    <rect x="80" y="520" width="680" height="40" rx="10" fill="#B07A4F" ${O}/><rect x="110" y="560" width="40" height="200" fill="#B07A4F" ${O}/><rect x="560" y="560" width="180" height="200" rx="8" fill="#C99366" ${O}/>
    ${rug(700, 980, 300, 100, '#A8D8F0')}`,
  garage: () => `<rect x="0" y="0" width="1080" height="${FLOOR_Y}" fill="#D7D2CB"/>
    <rect x="80" y="120" width="460" height="300" rx="12" fill="#E0B48A" ${O}/>
    ${[0, 1, 2, 3, 4, 5].map((i) => [0, 1, 2, 3].map((j) => `<circle cx="${120 + i * 76}" cy="${160 + j * 70}" r="6" fill="${INK}" opacity=".5"/>`).join('')).join('')}
    <rect x="620" y="140" width="380" height="440" rx="10" fill="#B5B0A8" ${O}/>${[0, 1, 2, 3, 4, 5, 6].map((i) => `<path d="M620 ${200 + i * 56} h380" stroke="${INK}" stroke-width="4"/>`).join('')}
    <rect x="40" y="540" width="560" height="40" rx="8" fill="#B07A4F" ${O}/><rect x="70" y="580" width="40" height="180" fill="#B07A4F" ${O}/><rect x="530" y="580" width="40" height="180" fill="#B07A4F" ${O}/>`,
  pantry: () => `${[220, 420, 620].map((y) => shelf(60, y, 960)).join('')}
    <rect x="60" y="120" width="20" height="640" fill="#E0B48A" ${O}/><rect x="1000" y="120" width="20" height="640" fill="#E0B48A" ${O}/>
    <rect x="120" y="160" width="60" height="60" rx="10" fill="#F6A55B" ${o4}/><rect x="840" y="560" width="80" height="60" rx="10" fill="#8FD9A8" ${o4}/>`,
  playroom: () => `${windowAt(380, 120, 300, 220)}
    <path d="M0 360 h1080" stroke="#FFF" stroke-width="30" opacity=".5"/>
    <rect x="60" y="460" width="300" height="300" rx="18" fill="#FFC94A" ${O}/>${[0, 1].map((i) => `<path d="M60 ${560 + i * 100} h300" ${O}/>`).join('')}
    <path d="M720 760 v-200 l130-110 130 110 v200 z" fill="#C7B8F5" ${O}/><rect x="810" y="640" width="80" height="120" rx="30" fill="#FFF4E6" ${O}/>
    ${rug(540, 980, 420, 130, '#8FD9B6')}`,
  hallway: () => `<rect x="420" y="160" width="240" height="600" rx="16" fill="#B07A4F" ${O}/><circle cx="620" cy="470" r="12" fill="#FFC94A" ${o4}/>
    <rect x="120" y="200" width="160" height="200" rx="80" fill="#CFEFFF" ${O}/><rect x="780" y="380" width="220" height="30" rx="8" fill="#E0B48A" ${O}/>
    ${[820, 900, 980].map((x) => `<circle cx="${x}" cy="380" r="10" fill="${INK}"/>`).join('')}${rug(540, 980, 300, 100, '#FF8A7A')}`,
  dining: () => `${windowAt(400, 120, 280, 220)}<rect x="160" y="520" width="760" height="40" rx="12" fill="#B07A4F" ${O}/>
    <rect x="200" y="560" width="30" height="200" fill="#B07A4F" ${O}/><rect x="850" y="560" width="30" height="200" fill="#B07A4F" ${O}/>
    <path d="M200 520 q340-40 680 0" fill="#FFFDF8" ${O}/>${frame(120, 160, 160, 120, '#8FD9B6')}${frame(800, 160, 160, 120, '#C7B8F5')}`,
  porch: () => `<rect x="0" y="0" width="1080" height="420" fill="#BDE6F7"/><circle cx="880" cy="130" r="60" fill="#FFE36E" ${o4}/>
    <path d="M0 420 q200-60 400 0 t400 0 t400 0 v40 h-1200 z" fill="#B5CFA0" ${O}/>
    ${[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => `<rect x="${20 + i * 125}" y="460" width="34" height="300" rx="8" fill="#FFFDF8" ${o4}/>`).join('')}
    <rect x="0" y="500" width="1080" height="24" fill="#FFFDF8" ${o4}/><rect x="0" y="660" width="1080" height="24" fill="#FFFDF8" ${o4}/>`,
};

export function roomSvg(theme, wall, floor) {
  const f = FURNITURE[theme] ? FURNITURE[theme]() : '';
  // Floor planks converge toward a vanishing point above the room for a sense of depth.
  const vx = 540, vy = -900;
  const planks = [];
  for (let i = -8; i <= 8; i++) {
    const bx = 540 + i * 150;
    const t = (FLOOR_Y - vy) / (RH - vy);
    const tx = vx + (bx - vx) * t;
    planks.push(`<path d="M${tx.toFixed(1)} ${FLOOR_Y} L${bx} ${RH}" stroke="#000" stroke-opacity=".07" stroke-width="3"/>`);
  }
  const rows = [0, 1, 2, 3, 4, 5].map((i) => {
    const y = FLOOR_Y + 40 + Math.pow(i / 5, 1.35) * (RH - FLOOR_Y - 40);
    return `<path d="M0 ${y.toFixed(1)} h${RW}" stroke="#000" stroke-opacity=".06" stroke-width="3"/>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${RW}" height="${RH}" viewBox="0 0 ${RW} ${RH}">
    <defs>
      <linearGradient id="wallG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".75" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".10"/></linearGradient>
      <linearGradient id="floorG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".22"/><stop offset=".35" stop-color="#000" stop-opacity=".05"/><stop offset="1" stop-color="#fff" stop-opacity=".12"/></linearGradient>
      <radialGradient id="vig" cx=".5" cy=".55" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#2b1d14" stop-opacity=".28"/></radialGradient>
      <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF6D8" stop-opacity=".55"/><stop offset="1" stop-color="#FFF6D8" stop-opacity="0"/></linearGradient>
      <linearGradient id="aoTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".18"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>
    </defs>
    <rect width="${RW}" height="${RH}" fill="${wall}"/>
    <rect width="${RW}" height="${FLOOR_Y}" fill="url(#wallG)"/>
    <rect width="${RW}" height="70" fill="url(#aoTop)"/>
    <rect x="0" y="${FLOOR_Y}" width="${RW}" height="${RH - FLOOR_Y}" fill="${floor}"/>
    ${planks.join('')}${rows}
    <rect x="0" y="${FLOOR_Y}" width="${RW}" height="${RH - FLOOR_Y}" fill="url(#floorG)"/>
    <rect x="0" y="${FLOOR_Y + 12}" width="${RW}" height="46" fill="url(#aoTop)"/>
    <rect x="0" y="${FLOOR_Y - 14}" width="${RW}" height="28" fill="#FFF4E6" stroke="${INK}" stroke-width="5"/>
    ${f}
    <path d="M140 0 L420 0 L760 ${RH} L-60 ${RH} Z" fill="url(#beam)" opacity=".35"/>
    <rect width="${RW}" height="${RH}" fill="url(#vig)"/>
  </svg>`;
}

// ---------- Hidden spots (tap to reveal) ----------
export const SPOTS = {
  sofacushion: `<path d="M10 70 q0-50 90-50 q90 0 90 50 q0 20-20 20 h-140 q-20 0-20-20 z" fill="#9FE3C4" ${O}/><path d="M40 52 q60-20 120 0" fill="none" stroke="#FFF" stroke-width="6" opacity=".6"/>`,
  drawer: `<rect x="10" y="10" width="180" height="80" rx="10" fill="#C99366" ${O}/><rect x="70" y="40" width="60" height="14" rx="7" fill="${INK}"/>`,
  rugcorner: `<path d="M10 90 q20-80 90-80 q70 0 90 80 z" fill="#FF8A7A" ${O}/><path d="M40 70 q60-50 120 0" fill="none" stroke="#FFF" stroke-width="6" stroke-dasharray="14 10" opacity=".7"/>`,
  toychest: `<rect x="14" y="30" width="172" height="62" rx="10" fill="#F6A55B" ${O}/><path d="M14 40 q86-50 172 0" fill="#F9BC7E" ${O}/><rect x="88" y="44" width="24" height="18" rx="4" fill="#FFC94A" ${o4}/>`,
  laundrypile: `<path d="M10 90 q0-50 40-56 q10-30 50-24 q40-6 50 24 q40 6 40 56 z" fill="#C7B8F5" ${O}/><path d="M50 50 q30 10 50-4 M100 40 q20 20 50 10" fill="none" stroke="#FFF" stroke-width="6" opacity=".6"/>`,
};

// ---------- Boxes ----------
export function boxSvg(flap = '#B9844C') {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="440" height="400" viewBox="0 0 220 200">
    <path d="M14 62 l-12 -34 h64 l14 34 z" fill="${flap}" ${o4}/><path d="M206 62 l12 -34 h-64 l-14 34 z" fill="${flap}" ${o4}/>
    <rect x="14" y="56" width="192" height="136" rx="12" fill="${HEX.kraft}" ${o4}/>
    <path d="M14 76 h192" stroke="${INK}" stroke-width="3" opacity=".35"/>
    <rect x="60" y="88" width="100" height="90" rx="14" fill="#FFF4E6" ${o4}/>
  </svg>`;
}
export function boxLidSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="440" height="160" viewBox="0 0 220 80">
    <rect x="6" y="20" width="208" height="50" rx="10" fill="#C99366" ${o4}/><path d="M110 20 v50" stroke="${INK}" stroke-width="4"/>
    <rect x="96" y="20" width="28" height="50" fill="#E9D3B0" ${o4}/></svg>`;
}

// ---------- Tumble the kitten ----------
const CREAM = '#FFF1DC', GINGER = '#F6A55B';
function kittenBase(face, extra = '') {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="360" viewBox="0 0 180 180">
    <path d="M150 140 q30-10 20-50" fill="none" stroke="${INK}" stroke-width="16" stroke-linecap="round"/><path d="M150 140 q30-10 20-50" fill="none" stroke="${GINGER}" stroke-width="8" stroke-linecap="round"/>
    <ellipse cx="90" cy="135" rx="58" ry="40" fill="${CREAM}" ${o4}/>
    <path d="M44 62 l-6 -42 l36 22 z" fill="${GINGER}" ${o4}/><path d="M136 62 l6 -42 l-36 22 z" fill="${GINGER}" ${o4}/>
    <circle cx="90" cy="78" r="50" fill="${CREAM}" ${o4}/>
    <path d="M70 32 q20-8 40 0 q-6 14-20 14 q-14 0-20-14 z" fill="${GINGER}"/>
    <ellipse cx="56" cy="92" rx="10" ry="6" fill="#F4A6C0" opacity=".7"/><ellipse cx="124" cy="92" rx="10" ry="6" fill="#F4A6C0" opacity=".7"/>
    ${face}
    <ellipse cx="66" cy="168" rx="16" ry="9" fill="${CREAM}" ${o4}/><ellipse cx="114" cy="168" rx="16" ry="9" fill="${CREAM}" ${o4}/>
    ${extra}</svg>`;
}
export const KITTEN = {
  guilty: kittenBase(`<circle cx="72" cy="76" r="7" fill="${INK}"/><circle cx="108" cy="76" r="7" fill="${INK}"/><circle cx="74" cy="73" r="2.5" fill="#FFF"/><circle cx="110" cy="73" r="2.5" fill="#FFF"/>
    <path d="M84 92 l6 5 6-5" fill="#F4A6C0" ${o4}/><path d="M80 104 q10-6 20 0" fill="none" ${o4}/><path d="M60 62 l18 6 M120 62 l-18 6" fill="none" ${o4}/>`),
  happy: kittenBase(`<path d="M62 78 q10-12 20 0 M98 78 q10-12 20 0" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    <path d="M84 90 l6 5 6-5" fill="#F4A6C0" ${o4}/><path d="M76 100 q14 16 28 0" fill="#F07C6C" ${o4}/>`),
  sleep: `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="240" viewBox="0 0 180 120">
    <ellipse cx="96" cy="80" rx="74" ry="36" fill="${CREAM}" ${o4}/><path d="M30 92 q-10 20 30 22 q50 2 80-6" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round"/><path d="M30 92 q-10 20 30 22 q50 2 80-6" fill="none" stroke="${GINGER}" stroke-width="7" stroke-linecap="round"/>
    <path d="M36 52 l-2 -30 l26 14 z" fill="${GINGER}" ${o4}/><path d="M86 46 l10 -26 l12 26 z" fill="${GINGER}" ${o4}/>
    <circle cx="66" cy="68" r="36" fill="${CREAM}" ${o4}/><path d="M50 68 q8 6 16 0 M74 68 q8 6 16 0" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
    <path d="M64 78 l4 3 4-3" fill="#F4A6C0" ${o4}/><text x="130" y="34" font-family="Arial" font-weight="bold" font-size="22" fill="${INK}">z</text><text x="148" y="18" font-family="Arial" font-weight="bold" font-size="16" fill="${INK}">z</text></svg>`,
};
export const BOWTIE = `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="70" viewBox="0 0 60 35"><path d="M30 17 l-26 -14 v28 z M30 17 l26 -14 v28 z" fill="#F07C6C" ${o4}/><circle cx="30" cy="17" r="7" fill="#FFC94A" ${o4}/></svg>`;

// ---------- UI ----------
export const UI = {
  star: `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 100 100"><path d="M50 6 l13 28 30 3 -23 20 7 30 -27-16 -27 16 7-30 -23-20 30-3 z" fill="${HEX.sunny}" ${o4}/><path d="M38 34 l8-2" stroke="#FFF" stroke-width="6" stroke-linecap="round" opacity=".8"/></svg>`,
  starEmpty: `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 100 100"><path d="M50 6 l13 28 30 3 -23 20 7 30 -27-16 -27 16 7-30 -23-20 30-3 z" fill="#EADBC8" ${o4}/></svg>`,
  sparkle: `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 32 32"><path d="M16 2 q2 12 14 14 q-12 2-14 14 q-2-12-14-14 q12-2 14-14 z" fill="#FFF8D6" stroke="${HEX.sunny}" stroke-width="2"/></svg>`,
  dust: `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 100 100">
    ${[[30, 34, 18], [62, 30, 16], [50, 56, 22], [28, 70, 14], [72, 68, 16], [44, 20, 10]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#9C8B78" opacity=".78"/>`).join('')}
    ${[[20, 50], [80, 46], [56, 84], [38, 40]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#6E5F50"/>`).join('')}</svg>`,
  hand: `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="200" viewBox="0 0 80 100"><path d="M30 92 q-20-10-24-34 q-2-8 6-8 q6 0 10 10 v-48 q0-8 7-8 q7 0 7 8 v30 q0-8 7-8 q7 0 7 8 v4 q0-8 7-8 q7 0 7 8 v6 q0-6 6-6 q6 0 6 8 v22 q0 20-16 28 z" fill="#FFF" ${o4}/></svg>`,
  lock: `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="140" viewBox="0 0 60 70"><path d="M16 30 v-10 q0-14 14-14 q14 0 14 14 v10" fill="none" stroke="${INK}" stroke-width="6"/><rect x="8" y="30" width="44" height="34" rx="8" fill="${HEX.sunny}" ${o4}/><circle cx="30" cy="46" r="5" fill="${INK}"/></svg>`,
  puff: `<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 40 40"><circle cx="20" cy="20" r="14" fill="#E8DCCB" opacity=".9"/></svg>`,
  confetti: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="36" viewBox="0 0 12 18"><rect width="12" height="18" rx="3" fill="#FFFFFF"/></svg>`,
  gear: `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 60 60"><path d="M26 4 h8 l2 8 6 3 7-4 6 6 -4 7 3 6 8 2 v8 l-8 2 -3 6 4 7 -6 6 -7-4 -6 3 -2 8 h-8 l-2-8 -6-3 -7 4 -6-6 4-7 -3-6 -8-2 v-8 l8-2 3-6 -4-7 6-6 7 4 6-3 z" fill="#FFF4E6" ${o4}/><circle cx="30" cy="30" r="9" fill="${HEX.sunny}" ${o4}/></svg>`,
};
