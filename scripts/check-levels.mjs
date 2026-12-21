// Validates every level JSON: boxes, covers, hidden spots, pairs and art names.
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
    const covers = new Set((area.covers || []).map((c) => c.id));
    const spots = new Set((area.spots || []).map((s) => s.id));
    for (const b of area.boxes) if (b.icon && !ITEMS[b.icon]) fail(where, `box icon "${b.icon}" has no art`);
    for (const c of area.covers || []) if (!ITEMS[c.art]) fail(where, `cover art "${c.art}" missing`);
    const pairs = {};
    for (const it of area.items) {
      if (!ITEMS[it.art]) fail(where, `item art "${it.art}" missing`);
      if (!kinds.has(it.box)) fail(where, `item ${it.art} wants box "${it.box}" which does not exist`);
      if (it.under && !covers.has(it.under)) fail(where, `item ${it.art} under unknown cover ${it.under}`);
      if (it.hidden && !spots.has(it.hidden)) fail(where, `item ${it.art} hidden in unknown spot ${it.hidden}`);
      if (it.pair) pairs[it.pair] = (pairs[it.pair] || 0) + 1;
    }
    for (const [p, n] of Object.entries(pairs)) if (n !== 2) fail(where, `pair "${p}" has ${n} items, needs 2`);
    for (const b of area.boxes) {
      const n = area.items.filter((i) => i.box === b.kind).length;
      if (!n) fail(where, `box "${b.kind}" has no items`);
      if (b.capacity && n > b.capacity) fail(where, `box "${b.kind}" holds ${b.capacity} but gets ${n}`);
    }
    total += area.items.length;
  }
  console.log(`✓ ${f.padEnd(13)} ${String(total).padStart(2)} items  ${lvl.name}`);
}
if (errors) {
  console.error(`\n${errors} problem(s) found`);
  process.exit(1);
}
