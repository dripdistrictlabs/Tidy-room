# Tidy Room DD

A cozy portrait puzzle game: drag messy items into the right boxes and help **Tumble** the kitten tidy every room of the house. Built with **Phaser 3** and wrapped for iOS and Android with **Capacitor**.

- 11 rooms with clutter that grows from 12 items to 60
- **Tap** an item on top of a pile: it flies into its box if that box is out, or waits in the **7-slot tray** if not
- Covered items are dimmed and locked until everything on top of them is gone
- Boxes show a name and a counter (e.g. `Toys 0/6`); a full box closes and the next one slides in
- Tray full: a gentle choice to **Undo 3** (free) or restart the room, no lives
- Stars come from the fullest the tray ever got (≤3 = 3 stars, 4–5 = 2, 6–7 = 1); a hint or undo caps at 2
- All art is flat SVG drawn in code with a lighting pass for a soft 3D look; all sounds are synthesized, so there are no asset files

## Rooms

| # | Room | Items | Twist |
|---|------|------:|-------|
| 1 | Tumble's bedroom | 12 | Tap to sort, with a hand tutorial |
| 2 | Reading nook | 18 | The holding tray (3 kinds, 2 boxes) |
| 3 | Kitchen | 24 | Deeper piles |
| 4 | Bathroom | 24 | Sort by color |
| 5 | Living room | 30 | Hidden spots: sofa, drawer, rug |
| 6 | Laundry room | 30 | Breather: 4 boxes open |
| 7 | Study | 30 | Sort by size, only 2 boxes open |
| 8 | Garage | 36 | Dusty items: rub clean first |
| 9 | Pantry | 42 | 7 kinds, tray planning (peak) |
| 10 | Playroom | 48 | 8 kinds plus hidden spots (peak) |
| 11 | Whole house: party prep | 60 | Three rooms in a row |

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
  "boxSlots": 3,                               // boxes out at once; the rest queue up
  "mix": 1.6,                                  // how much items of later boxes mix into the top layers
  "piles": [[x, y, radius], ...],              // where items heap up (room coords, 1080 x 1190)
  "boxes": [{ "kind": "fruit", "name": "Fruit", "icon": "apple" }],   // or "swatch": "blue", or "label": "S"
  "spots": [{ "id": "s1", "art": "drawer", "x": 910, "y": 690 }],
  "items": [
    { "art": "apple", "box": "fruit" },
    { "art": "remote", "box": "tech", "hidden": "s1" },
    { "art": "hammer", "box": "tools", "dusty": true },
    { "art": "globe", "box": "large", "size": "large" }
  ]
}
```

A level can also have `"areas": [ ... ]` (several rooms played in a row), as level 11 does.
