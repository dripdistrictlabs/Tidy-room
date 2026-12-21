# Tidy Room DD

A cozy portrait puzzle game: drag messy items into the right boxes and help **Tumble** the kitten tidy every room of the house. Built with **Phaser 3** and wrapped for iOS and Android with **Capacitor**.

- 11 handmade rooms, one new twist per room (see [design doc](https://claude.ai/artifact/4mTqYs3TfxgKRRvWGgXHQy))
- No timers and no game over: wrong drops only cost stars (0–1 wrong = 3 stars, 2–3 = 2, 4+ = 1; using a hint caps at 2)
- Drag and drop, or tap an item then tap a box; long-press an item to see its name
- All art is flat SVG drawn in code, all sounds are synthesized with Web Audio, so there are no asset files to manage

## Rooms and twists

| # | Room | Twist |
|---|------|-------|
| 1 | Tumble's bedroom | Drag and drop, with a hand tutorial |
| 2 | Reading nook | Tap-then-tap control, box counters |
| 3 | Kitchen | Items stacked under plates and a pot |
| 4 | Bathroom | Sort by color instead of kind |
| 5 | Living room | Hidden spots: sofa, drawer, rug |
| 6 | Laundry room | Pair the socks before boxing |
| 7 | Study | Sort by size, boxes hold 5 |
| 8 | Garage | Dusty items: rub clean first |
| 9 | Pantry | Box queue: 3 slots for 5 kinds |
| 10 | Playroom | Recap: stacks and hidden spots together |
| 11 | Whole house: party prep | Three areas in one level, every twist once |

## Run it

```bash
npm install
npm run dev            # open the printed URL; best viewed in a phone-sized window
npm run check:levels   # validate all level JSON files
npm run build          # production build in dist/
```

Jump straight to a level while testing: `http://localhost:5173/?level=7`.

## Mobile builds (Capacitor)

```bash
npx cap add android    # once
npx cap add ios        # once, on a Mac with Xcode
npm run cap:android    # build, sync and open Android Studio
npm run cap:ios        # build, sync and open Xcode
```

App id: `com.dripdistrict.tidyroomdd` (change it in `capacitor.config.json` before publishing).

## Project layout

```
src/
  main.js              Phaser game config (1080 x 1920, FIT scaling)
  config.js            palette, layout, star rules
  art/items.js         ~90 item drawings (SVG)
  art/props.js         rooms, boxes, Tumble, UI art
  art/loadArt.js       turns SVG into textures at boot
  levels/levelNN.json  one file per room
  scenes/              Boot, Title, Map, Level, Complete, Settings
  systems/             save (Capacitor Preferences), audio (Web Audio), haptics
scripts/check-levels.mjs
```

## Level format

```jsonc
{
  "id": "l03", "name": "Kitchen", "theme": "kitchen", "wall": "#CDEAF7", "floor": "#E0B48A",
  "tip": "Shown when the room opens",
  "zones": [[x, y, w, h], ...],            // where items get scattered (room coords, 1080 x 1190)
  "boxes": [{ "kind": "fruit", "icon": "apple" }],   // or "swatch": "blue", or "label": "S" + "capacity": 5
  "boxSlots": 3,                            // optional: box queue
  "covers": [{ "id": "c1", "art": "plate", "x": 260, "y": 930 }],
  "spots":  [{ "id": "s1", "art": "drawer", "x": 910, "y": 690 }],
  "items": [
    { "art": "apple", "box": "fruit" },
    { "art": "lemon", "box": "fruit", "under": "c1" },
    { "art": "remote", "box": "tech", "hidden": "s1" },
    { "art": "sock", "box": "socks", "color": "pink", "pair": "pink" },
    { "art": "hammer", "box": "tools", "dusty": true },
    { "art": "globe", "box": "large", "size": "large" }
  ]
}
```

A level can also have `"areas": [ ... ]` (several rooms played in a row), as level 11 does.
