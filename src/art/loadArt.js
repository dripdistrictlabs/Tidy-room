// Turns SVG strings into Phaser textures at boot (no image files to ship).
import { ITEMS } from './items.js';
import { roomSvg, SPOTS, boxSvg, boxLidSvg, KITTEN, BOWTIE, UI } from './props.js';
import { ITEM_COLORS } from '../config.js';
import { lightFilter, shade } from './shading.js';

const ITEM_PX = 220; // items are rasterized at 220 px for crisp scaling

function itemDoc(inner) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${ITEM_PX}" height="${ITEM_PX}" viewBox="-4 -4 108 108"><defs>${lightFilter('lit')}</defs>${shade(inner)}</svg>`;
}
function spotDoc(inner) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="200" viewBox="0 0 200 100"><defs>${lightFilter('lit', { blur: 3, scale: 4 })}</defs>${shade(inner, { thick: ['6'], thin: ['4'], outline: 2.6 })}</svg>`;
}
// Adds the lighting filter to a complete SVG document (rooms, boxes, kitten).
function shadeDoc(svg, opts = {}, filterOpts = {}) {
  return shade(svg.replace(/(<svg[^>]*>)/, `$1<defs>${lightFilter('lit', filterOpts)}</defs>`), opts);
}

// Texture key for an item art + optional named color.
export function itemKey(art, color) {
  return color ? `item_${art}_${color}` : `item_${art}`;
}

function addSvg(scene, key, svg) {
  if (scene.textures.exists(key)) return Promise.resolve();
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      if (!scene.textures.exists(key)) scene.textures.addImage(key, img);
      resolve();
    };
    img.onerror = () => {
      console.warn('[art] failed to build', key);
      resolve();
    };
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  });
}

export function itemSvg(art, color) {
  const fn = ITEMS[art];
  if (!fn) throw new Error(`Unknown item art: ${art}`);
  const c = color ? ITEM_COLORS[color] || color : undefined;
  return itemDoc(fn(c));
}

// Build every texture the levels need.
export async function buildArt(scene, levels) {
  const jobs = [];
  const seen = new Set();
  const addItem = (art, color) => {
    const k = itemKey(art, color);
    if (seen.has(k)) return;
    seen.add(k);
    jobs.push(addSvg(scene, k, itemSvg(art, color)));
  };
  for (const lvl of levels) {
    for (const area of lvl.areas || [lvl]) {
      jobs.push(addSvg(scene, `room_${area.theme}`, shadeDoc(roomSvg(area.theme, area.wall, area.floor), { thick: ['6'], thin: ['4', '5'], outline: 3 }, { blur: 5, scale: 6, spec: 0.35 })));
      for (const it of area.items) {
        addItem(it.art, it.color);
        if (it.pair) addItem(it.pairArt || 'sockpair', it.color);
      }
      for (const c of area.covers || []) addItem(c.art, c.color);
      for (const b of area.boxes) if (b.icon) addItem(b.icon, b.iconColor);
    }
  }
  for (const [k, svg] of Object.entries(SPOTS)) jobs.push(addSvg(scene, `spot_${k}`, spotDoc(svg)));
  for (const [k, svg] of Object.entries(KITTEN)) jobs.push(addSvg(scene, `kitten_${k}`, shadeDoc(svg, {}, { blur: 3, scale: 4, spec: 0.5 })));
  for (const [k, svg] of Object.entries(UI)) jobs.push(addSvg(scene, `ui_${k}`, svg));
  jobs.push(addSvg(scene, 'bowtie', BOWTIE));
  jobs.push(addSvg(scene, 'box', shadeDoc(boxSvg(), {}, { blur: 2.5, scale: 3, spec: 0.3 })));
  jobs.push(addSvg(scene, 'box_lid', shadeDoc(boxLidSvg(), {}, { blur: 2.5, scale: 3, spec: 0.3 })));
  await Promise.all(jobs);
}
