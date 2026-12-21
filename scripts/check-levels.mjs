// Validates every level JSON: boxes, piles, hidden spots and art names.
import { readFileSync, readdirSync } from 'node:fs';
import { ITEMS } from '../src/art/items.js';

const dir = new URL('../src/levels/', import.meta.url);
const files = readdirSync(dir).filter((f) => f.endsWith('.json')).sort();
let errors = 0;
const fail = (where, msg) => { errors++; console.error(`✗ ${where}: ${msg}`); };

for (const f of files) {
  const lvl = JSON.parse(readFileSync(new URL(f, dir), 'utf8'));
  let total = 0;
  for (const [ai, area] of (lvl.areas || [lvl]).entries()) {
    const where = `${f}${lvl.areas ? ` area ${ai + 1}` : ''}`;
    const kinds = new Set(area.boxes.map((b) => b.kind));
    const spots = new Set((area.spots || []).map((s) => s.id));
    if (!area.piles || !area.piles.length) fail(where, 'needs at least one pile');
    if (!(area.boxSlots || lvl.boxSlots)) fail(where, 'needs boxSlots');
    for (const b of area.boxes) {
      if (b.icon && !ITEMS[b.icon]) fail(where, `box icon "${b.icon}" has no art`);
      if (!b.name) fail(where, `box "${b.kind}" needs a name`);
      if (!area.items.some((i) => i.box === b.kind)) fail(where, `box "${b.kind}" has no items`);
    }
    for (const it of area.items) {
      if (!ITEMS[it.art]) fail(where, `item art "${it.art}" missing`);
      if (!kinds.has(it.box)) fail(where, `item ${it.art} wants box "${it.box}" which does not exist`);
      if (it.hidden && !spots.has(it.hidden)) fail(where, `item ${it.art} hidden in unknown spot ${it.hidden}`);
    }
    total += area.items.length;
  }
  console.log(`✓ ${f.padEnd(13)} ${String(total).padStart(2)} items  ${lvl.name}`);
}
if (errors) {
  console.error(`\n${errors} problem(s) found`);
  process.exit(1);
}
