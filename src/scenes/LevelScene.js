import Phaser from 'phaser';
import { HEX, ITEM_COLORS, LAYOUT, PALETTE, starsFor, textStyle } from '../config.js';
import { LEVELS } from '../levels/index.js';
import { itemKey } from '../art/loadArt.js';
import { ITEM_NAMES } from '../art/items.js';
import { bubble, roundedRect } from '../ui.js';
import { save } from '../systems/save.js';
import { sfx, music } from '../systems/audio.js';
import { haptics } from '../systems/haptics.js';

const ROOM_Y = LAYOUT.room.y;
const TRAY_CY = 1610;
const ITEM_PX = 165;
const SIZE_SCALE = { small: 0.72, medium: 1, large: 1.36 };

// Material per item art, used for the drop sound.
const MATERIAL = {
  cloth: ['teddy', 'tshirt', 'shirt', 'sock', 'sockpair', 'cap', 'scarf', 'sweater', 'hoodie', 'slipper', 'towel', 'cushion', 'napkin', 'gloves', 'doll'],
  wood: ['blocks', 'boardgame', 'jigsaw', 'puzzlebox', 'stamp', 'board', 'trowel', 'skateboard', 'hammer', 'saw'],
  glass: ['glass', 'jar', 'spice', 'teacup', 'lantern', 'mug', 'jug', 'plate'],
  paper: ['storybook', 'comic', 'notebook', 'atlas', 'magazine', 'album', 'novel', 'cookbook', 'cards', 'stickynotes', 'binder', 'pasta', 'snack', 'kite'],
  metal: ['fork', 'spoon', 'knife', 'whisk', 'ladle', 'pot', 'can', 'wrench', 'screwdriver', 'drill', 'keys', 'paperclip', 'stapler', 'wateringcan'],
};
const materialOf = (art) => Object.keys(MATERIAL).find((m) => MATERIAL[m].includes(art)) || 'plastic';

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export default class LevelScene extends Phaser.Scene {
  constructor() {
    super('Level');
  }

  init({ index = 0 }) {
    this.index = index;
    this.lvl = LEVELS[index];
    this.areas = this.lvl.areas || [this.lvl];
    this.areaIdx = 0;
    this.wrong = 0;
    this.usedHint = false;
    this.combo = 0;
    this.selected = null;
    this.finished = false;
    this.rubbing = null;
    this.firstDragDone = false;
  }

  create() {
    this.rm = save.settings.reducedMotion;
    music.start(false);
    this.input.dragDistanceThreshold = 14;
    this.add.rectangle(540, 960, 1080, 1920, PALETTE.cream);
    const tray = this.add.graphics();
    tray.fillStyle(0xf3e1c8, 1).fillRoundedRect(20, LAYOUT.tray.y + 20, 1040, 540, 48);
    tray.lineStyle(6, PALETTE.ink, 0.15).strokeRoundedRect(20, LAYOUT.tray.y + 20, 1040, 540, 48);
    this.buildTopBar();
    this.setupInput();
    this.buildArea(true);
  }

  // ---------------------------------------------------------------- top bar
  buildTopBar() {
    const pause = this.add.container(90, 78);
    pause.add(roundedRect(this, 0, 0, 110, 110, 34, 0xffffff));
    pause.add(this.add.rectangle(-14, 0, 14, 44, PALETTE.ink));
    pause.add(this.add.rectangle(14, 0, 14, 44, PALETTE.ink));
    pause.setSize(110, 110).setInteractive({ useHandCursor: true }).setDepth(3000);
    pause.on('pointerup', () => this.openPause());

    this.titleText = this.add.text(540, 50, '', textStyle(44)).setOrigin(0.5).setDepth(3000);
    this.starIcons = [0, 1, 2].map((i) => this.add.image(480 + i * 60, 112, 'ui_star').setDisplaySize(52, 52).setDepth(3000));

    const hint = this.add.container(990, 78);
    hint.add(roundedRect(this, 0, 0, 110, 110, 34, PALETTE.sunny));
    hint.add(this.add.text(0, -4, '?', textStyle(70)).setOrigin(0.5));
    hint.setSize(110, 110).setInteractive({ useHandCursor: true }).setDepth(3000);
    hint.on('pointerup', () => this.showHint());
    this.hintBtn = hint;
    this.updateStarIndicator();
  }

  updateStarIndicator() {
    const s = starsFor(this.wrong, this.usedHint);
    this.starIcons.forEach((img, i) => {
      const want = i < s ? 'ui_star' : 'ui_starEmpty';
      if (img.texture.key !== want) {
        img.setTexture(want).setDisplaySize(52, 52);
        if (!this.rm) this.tweens.add({ targets: img, scale: img.scale * 1.3, yoyo: true, duration: 140 });
      }
    });
  }

  openPause() {
    if (this.finished) return;
    sfx.tap();
    this.scene.pause();
    this.scene.launch('Settings', {
      from: 'Level',
      inLevel: true,
      onRestart: () => this.scene.start('Level', { index: this.index }),
      onMap: () => {
        music.start(true);
        this.scene.start('Map');
      },
    });
  }

  // ---------------------------------------------------------------- area setup
  buildArea(first) {
    const area = this.areas[this.areaIdx];
    this.area = area;
    const label = this.lvl.areas ? `${this.index + 1}. ${area.name} (${this.areaIdx + 1}/${this.areas.length})` : `${this.index + 1}. ${this.lvl.name}`;
    this.titleText.setText(label);

    this.areaObjs = [];
    const room = this.add.image(540, ROOM_Y + LAYOUT.room.h / 2, `room_${area.theme}`).setDisplaySize(1080, LAYOUT.room.h);
    this.track(room);
    this.mess = this.track(this.add.rectangle(540, ROOM_Y + LAYOUT.room.h / 2, 1080, LAYOUT.room.h, 0x7c6f63, 0.16).setDepth(2));
    // Room background tap clears the current selection.
    room.setInteractive();
    room.on('pointerup', () => this.select(null));

    this.items = [];
    this.covers = [];
    this.spots = [];
    this.boxes = [];
    this.buildSpotsAndCovers(area);
    this.placeItems(area);
    this.buildBoxes(area);
    this.updateHiddenBadge();

    if (first) this.playIntro(area);
    else bubble(this, 540, ROOM_Y + 110, area.tip, { duration: 3200 });
  }

  // Objects that belong to the current room, destroyed when the next area loads.
  track(obj) {
    this.areaObjs.push(obj);
    return obj;
  }

  rng() {
    if (!this._rng) this._rng = new Phaser.Math.RandomDataGenerator([`${this.lvl.id}-${this.areaIdx}`]);
    return this._rng;
  }

  freeSpot(area, taken, minD = 150, near = null) {
    const rng = this.rng();
    const zones = area.zones.map(([x, y, w, h]) => ({ x, y, w, h, a: w * h }));
    const total = zones.reduce((s, z) => s + z.a, 0);
    let best = null;
    let bestD = -1;
    for (let attempt = 0; attempt < 120; attempt++) {
      let r = rng.frac() * total;
      let z = zones[0];
      for (const zz of zones) {
        r -= zz.a;
        if (r <= 0) { z = zz; break; }
      }
      const p = { x: z.x + rng.frac() * z.w, y: ROOM_Y + z.y + rng.frac() * z.h };
      if (near && dist(p, near) > 420) continue;
      const d = taken.length ? Math.min(...taken.map((t) => dist(t, p) - (t.r || 0))) : 999;
      if (d >= minD) return p;
      if (d > bestD) { bestD = d; best = p; }
    }
    return best || { x: 540, y: ROOM_Y + 900 };
  }

  buildSpotsAndCovers(area) {
    for (const s of area.spots || []) {
      const sp = this.add.image(s.x, ROOM_Y + s.y, `spot_${s.art}`).setDisplaySize(240, 120).setDepth(5);
      sp.setInteractive({ useHandCursor: true });
      const spot = { meta: s, sprite: sp, opened: false };
      sp.on('pointerup', () => this.openSpot(spot));
      if (!this.rm) {
        this.tweens.add({ targets: sp, angle: { from: -2, to: 2 }, yoyo: true, repeat: -1, duration: 900 + Math.random() * 400, ease: 'Sine.InOut' });
      }
      this.track(sp);
      this.spots.push(spot);
    }
    for (const c of area.covers || []) {
      const sp = this.add.image(c.x, ROOM_Y + c.y, itemKey(c.art, c.color)).setDisplaySize(190, 190).setDepth(40);
      sp.setInteractive({ useHandCursor: true });
      const cover = { meta: c, sprite: sp, lifted: false };
      sp.on('pointerup', () => this.liftCover(cover));
      this.track(sp);
      this.covers.push(cover);
    }
  }

  placeItems(area) {
    const taken = [];
    this.spots.forEach((s) => taken.push({ x: s.sprite.x, y: s.sprite.y, r: 60 }));
    this.covers.forEach((c) => taken.push({ x: c.sprite.x, y: c.sprite.y, r: 40 }));
    area.items.forEach((meta, i) => {
      let pos;
      let state = 'free';
      if (meta.under) {
        const cover = this.covers.find((c) => c.meta.id === meta.under);
        const n = area.items.filter((m, j) => m.under === meta.under && j < i).length;
        pos = { x: cover.sprite.x + (n % 2 ? 34 : -30), y: cover.sprite.y + (n % 2 ? 18 : -10) };
        state = 'covered';
      } else if (meta.hidden) {
        const spot = this.spots.find((s) => s.meta.id === meta.hidden);
        pos = { x: spot.sprite.x, y: spot.sprite.y };
        state = 'hidden';
      } else if (meta.x != null) {
        pos = { x: meta.x, y: ROOM_Y + meta.y };
      } else {
        pos = this.freeSpot(area, taken, 150);
        taken.push(pos);
      }
      this.createItem(meta, pos, state);
    });
  }

  createItem(meta, pos, state = 'free') {
    const key = itemKey(meta.art, meta.color);
    const sprite = this.add.image(pos.x, pos.y, key);
    const size = ITEM_PX * (SIZE_SCALE[meta.size] || 1) * (meta.scale || 1);
    sprite.setDisplaySize(size, size);
    const baseScale = sprite.scale;
    if (meta.size !== 'large' && !meta.noTilt) sprite.setAngle(Phaser.Math.Between(-14, 14));
    const it = { meta, sprite, state, home: { x: pos.x, y: pos.y }, baseScale, dust: 0, paired: !!meta.paired };
    sprite.setData('item', it);
    this.track(sprite);
    this.items.push(it);
    if (state === 'hidden') sprite.setVisible(false);
    if (state === 'covered') sprite.setDepth(30);
    else this.depthFor(it);
    if (state === 'free') this.activate(it);
    if (meta.dusty && !it.cleaned) {
      it.dust = 1;
      it.dustSprite = this.add.image(pos.x, pos.y, 'ui_dust').setDisplaySize(size * 1.05, size * 1.05).setDepth(sprite.depth + 0.5);
      if (state === 'hidden') it.dustSprite.setVisible(false);
      this.track(it.dustSprite);
    }
    return it;
  }

  depthFor(it) {
    it.sprite.setDepth(10 + it.sprite.y / 1000);
    if (it.dustSprite) it.dustSprite.setDepth(it.sprite.depth + 0.01);
  }

  activate(it) {
    it.state = 'free';
    it.sprite.setInteractive({ useHandCursor: true, draggable: !it.dust });
  }

  // ---------------------------------------------------------------- boxes
  expectedFor(area, kind) {
    const items = area.items.filter((m) => m.box === kind);
    const pairs = items.filter((m) => m.pair).length / 2;
    return items.filter((m) => !m.pair).length + pairs;
  }

  buildBoxes(area) {
    const slots = area.boxSlots || this.lvl.boxSlots || area.boxes.length;
    this.slotCount = Math.min(slots, area.boxes.length);
    this.boxQueue = area.boxes.slice(this.slotCount);
    area.boxes.slice(0, this.slotCount).forEach((b, i) => this.createBox(b, i, false));
    this.updateQueuePreview();
  }

  slotX(i) {
    const n = this.slotCount;
    const span = Math.min(1000, n * (this.boxWidth() + 50));
    return 540 - span / 2 + span / n * (i + 0.5);
  }

  boxWidth() {
    return Math.min(330, 980 / this.slotCount - 24);
  }

  createBox(meta, slot, slideIn) {
    const w = this.boxWidth();
    const h = w * (400 / 440);
    const x = this.slotX(slot);
    const c = this.add.container(slideIn ? 1300 : x, TRAY_CY).setDepth(100);
    const img = this.add.image(0, 0, 'box').setDisplaySize(w, h);
    c.add(img);
    const faceY = h * 0.165;
    const iconSize = w * 0.36;
    if (meta.icon) {
      c.add(this.add.image(0, faceY, itemKey(meta.icon, meta.iconColor)).setDisplaySize(iconSize, iconSize));
    } else if (meta.swatch) {
      c.add(this.add.circle(0, faceY, iconSize * 0.42, Phaser.Display.Color.HexStringToColor(ITEM_COLORS[meta.swatch]).color).setStrokeStyle(5, PALETTE.ink));
    } else if (meta.label) {
      const sq = { S: 0.42, M: 0.62, L: 0.86 }[meta.label] || 0.6;
      c.add(this.add.rectangle(0, faceY, iconSize * sq, iconSize * sq, 0xffffff, 0).setStrokeStyle(4, PALETTE.ink, 0.35));
      c.add(this.add.text(0, faceY, meta.label, textStyle(Math.round(iconSize * 0.62))).setOrigin(0.5));
    }
    const expected = this.expectedFor(this.area, meta.kind);
    const pill = this.add.container(0, h / 2 + 34);
    pill.add(roundedRect(this, 0, 0, 120, 56, 28, 0xffffff, PALETTE.ink, 4));
    const counter = this.add.text(0, 0, `0/${expected}`, textStyle(34)).setOrigin(0.5);
    pill.add(counter);
    c.add(pill);
    if (meta.capacity) {
      const slots = this.add.container(0, -h / 2 - 22);
      for (let i = 0; i < meta.capacity; i++) {
        slots.add(this.add.circle((i - (meta.capacity - 1) / 2) * 34, 0, 12, 0xffffff).setStrokeStyle(4, PALETTE.ink));
      }
      c.add(slots);
      c.slotDots = slots;
    }
    const outline = roundedRect(this, 0, h * 0.06, w + 16, h * 0.84, 26, 0xffffff, PALETTE.mint, 10);
    outline.setAlpha(0);
    c.add(outline);
    c.setSize(w, h).setInteractive({ useHandCursor: true });
    const box = { meta, cont: c, img, counter, outline, count: 0, expected, closed: false, slot, w, h };
    c.on('pointerup', () => {
      if (this.selected) this.attemptPlace(this.selected, box);
    });
    this.boxes.push(box);
    if (slideIn) {
      this.tweens.add({ targets: c, x, duration: 500, ease: 'Back.Out' });
    }
    return box;
  }

  updateQueuePreview() {
    if (this.queuePreview) this.queuePreview.destroy();
    this.queuePreview = null;
    if (!this.boxQueue || !this.boxQueue.length) return;
    const next = this.boxQueue[0];
    const c = this.add.container(960, LAYOUT.tray.y + 80).setDepth(120);
    c.add(roundedRect(this, 0, 0, 190, 90, 30, 0xffffff, PALETTE.ink, 4));
    c.add(this.add.text(-40, 0, 'Next', textStyle(30)).setOrigin(0.5));
    c.add(this.add.image(46, 0, itemKey(next.icon, next.iconColor)).setDisplaySize(64, 64));
    c.add(this.add.text(-80, 30, `+${this.boxQueue.length - 1}`, textStyle(22)).setOrigin(0.5).setVisible(this.boxQueue.length > 1));
    this.queuePreview = c;
  }

  boxAt(x, y) {
    for (const b of this.boxes) {
      if (b.removed) continue;
      const bx = b.cont.x, by = b.cont.y;
      const hw = (b.w / 2) * 1.2, hh = (b.h / 2) * 1.2 + 30;
      if (Math.abs(x - bx) <= hw && Math.abs(y - by) <= hh) return b;
    }
    return null;
  }

  highlightBox(target) {
    for (const b of this.boxes) b.outline.setAlpha(b === target ? 0.9 : 0);
  }

  // ---------------------------------------------------------------- input
  setupInput() {
    this.input.on('dragstart', (pointer, obj) => {
      const it = obj.getData('item');
      if (!it || it.state !== 'free' || this.finished) return;
      it.dragging = true;
      it.wasDragged = true;
      this.cancelLongPress();
      this.select(null);
      this.hideTutorial();
      obj.setDepth(1000);
      obj.setAngle(0);
      this.tweens.add({ targets: obj, scale: it.baseScale * 1.15, duration: 90 });
      sfx.pick();
      haptics.light();
      music.duck(true);
    });
    this.input.on('drag', (pointer, obj, dragX, dragY) => {
      const it = obj.getData('item');
      if (!it || !it.dragging) return;
      obj.x = dragX;
      obj.y = dragY;
      this.highlightBox(this.boxAt(pointer.worldX, pointer.worldY));
    });
    this.input.on('dragend', (pointer, obj) => {
      const it = obj.getData('item');
      if (!it || !it.dragging) return;
      it.dragging = false;
      music.duck(false);
      this.highlightBox(null);
      this.resolveDrop(it, pointer.worldX, pointer.worldY);
    });
    this.input.on('gameobjectdown', (pointer, obj) => {
      const it = obj.getData && obj.getData('item');
      if (!it) return;
      it.wasDragged = false;
      if (it.state === 'free' && it.dust > 0) {
        this.rubbing = it;
        this.lastRub = { x: pointer.worldX, y: pointer.worldY };
        this.rubbed = 0;
      }
      this.startLongPress(it);
    });
    this.input.on('gameobjectup', (pointer, obj) => {
      const it = obj.getData && obj.getData('item');
      if (!it) return;
      this.cancelLongPress();
      if (it.wasDragged || it.state !== 'free') return;
      if (it.dust > 0) {
        if ((this.rubbed || 0) < 20) bubble(this, it.sprite.x, it.sprite.y - 120, 'Rub me clean!', { size: 34, duration: 1200 });
        return;
      }
      this.select(this.selected === it ? null : it);
    });
    this.input.on('pointermove', (pointer) => {
      if (this.longPress && dist({ x: pointer.worldX, y: pointer.worldY }, this.longPress.at) > 20) this.cancelLongPress();
      if (!this.rubbing || !pointer.isDown) return;
      const it = this.rubbing;
      const p = { x: pointer.worldX, y: pointer.worldY };
      const d = dist(p, this.lastRub);
      this.lastRub = p;
      if (dist(p, it.sprite) > 130) return;
      this.rubbed = (this.rubbed || 0) + d;
      this.rubItem(it, d);
    });
    this.input.on('pointerup', () => {
      this.rubbing = null;
    });
  }

  startLongPress(it) {
    this.cancelLongPress();
    const at = { x: it.sprite.x, y: it.sprite.y };
    const timer = this.time.delayedCall(550, () => {
      if (it.dragging || it.state !== 'free') return;
      const name = ITEM_NAMES[it.meta.art] || it.meta.art;
      bubble(this, it.sprite.x, Math.max(ROOM_Y + 60, it.sprite.y - 120), name, { size: 34, duration: 1300 });
      this.longPress = null;
    });
    this.longPress = { timer, at };
  }

  cancelLongPress() {
    if (this.longPress) this.longPress.timer.remove(false);
    this.longPress = null;
  }

  select(it) {
    if (this.selected) {
      const prev = this.selected;
      this.tweens.killTweensOf(prev.sprite);
      if (prev.state === 'free') {
        prev.sprite.setScale(prev.baseScale).setPosition(prev.home.x, prev.home.y);
        this.depthFor(prev);
      }
      if (prev.glow) prev.glow.destroy();
      prev.glow = null;
    }
    this.selected = it;
    if (!it) return;
    sfx.pick();
    haptics.light();
    this.hideTutorial();
    it.sprite.setDepth(900);
    it.glow = this.add.circle(it.sprite.x, it.sprite.y, ITEM_PX * 0.62, PALETTE.sunny, 0.35).setDepth(899);
    this.track(it.glow);
    this.tweens.add({ targets: it.sprite, scale: it.baseScale * 1.12, y: it.sprite.y - 10, yoyo: true, repeat: -1, duration: 380, ease: 'Sine.InOut' });
  }

  // ---------------------------------------------------------------- dropping
  resolveDrop(it, x, y) {
    const box = this.boxAt(x, y);
    if (box) {
      this.attemptPlace(it, box);
      return;
    }
    if (it.meta.pair && !it.paired) {
      const partner = this.items.find((o) => o !== it && o.state === 'free' && o.meta.pair === it.meta.pair && !o.paired && dist(o.sprite, { x, y }) < 120);
      if (partner) {
        this.mergePair(it, partner);
        return;
      }
      const wrongPartner = this.items.find((o) => o !== it && o.state === 'free' && o.meta.pair && !o.paired && dist(o.sprite, { x, y }) < 100);
      if (wrongPartner) bubble(this, x, y - 120, "Those don't match!", { size: 34, duration: 1200 });
    }
    // Dropped on the floor: keep it where the player put it if it is inside the room, else float home.
    const inRoom = y > ROOM_Y + 60 && y < ROOM_Y + LAYOUT.room.h - 40 && x > 50 && x < 1030;
    if (inRoom) {
      it.home = { x, y };
      this.tweens.add({ targets: it.sprite, scale: it.baseScale, duration: 120 });
      this.depthFor(it);
      if (it.dustSprite) it.dustSprite.setPosition(x, y);
    } else {
      this.returnHome(it);
    }
  }

  returnHome(it, bounce = false) {
    this.tweens.add({
      targets: it.sprite,
      x: it.home.x,
      y: it.home.y,
      scale: it.baseScale,
      duration: bounce ? 420 : 300,
      ease: bounce ? 'Back.Out' : 'Sine.Out',
      onComplete: () => this.depthFor(it),
    });
  }

  attemptPlace(it, box) {
    if (it.state !== 'free' || this.finished) return;
    this.select(null);
    if (it.dust > 0) {
      bubble(this, it.sprite.x, it.sprite.y - 120, 'Clean me first!', { size: 34, duration: 1200 });
      this.returnHome(it);
      return;
    }
    if (it.meta.pair && !it.paired) {
      bubble(this, box.cont.x, LAYOUT.tray.y + 60, 'Find its match first!', { size: 36, duration: 1400 });
      this.returnHome(it, true);
      return;
    }
    if (box.closed || it.meta.box !== box.meta.kind) {
      this.wrongDrop(it, box);
      return;
    }
    this.placeIn(it, box);
  }

  wrongDrop(it, box) {
    this.wrong++;
    this.combo = 0;
    this.updateStarIndicator();
    sfx.wrong();
    haptics.wrong();
    const flash = roundedRect(this, 0, box.h * 0.06, box.w + 16, box.h * 0.84, 26, 0xffffff, PALETTE.coral, 10);
    flash.setAlpha(0.95);
    box.cont.add(flash);
    this.tweens.add({ targets: flash, alpha: 0, delay: 250, duration: 350, onComplete: () => flash.destroy() });
    this.tweens.add({ targets: box.cont, angle: { from: -5, to: 5 }, yoyo: true, repeat: 2, duration: 60, onComplete: () => box.cont.setAngle(0) });
    this.returnHome(it, true);
  }

  placeIn(it, box) {
    it.state = 'placed';
    it.sprite.disableInteractive();
    this.combo++;
    const target = { x: box.cont.x, y: box.cont.y - box.h * 0.1 };
    this.tweens.add({
      targets: it.sprite,
      x: target.x,
      y: target.y,
      scale: it.baseScale * 0.35,
      angle: 0,
      duration: 240,
      ease: 'Quad.In',
      onComplete: () => {
        it.sprite.destroy();
        this.sparkle(target.x, target.y, 6);
        if (!this.rm) this.tweens.add({ targets: box.cont, scaleY: 0.9, scaleX: 1.06, yoyo: true, duration: 90 });
      },
    });
    box.count++;
    box.counter.setText(`${box.count}/${box.expected}`);
    if (box.cont.slotDots) {
      const dot = box.cont.slotDots.list[box.count - 1];
      if (dot) dot.setFillStyle(PALETTE.mint);
    }
    sfx.drop(materialOf(it.meta.art), this.combo);
    haptics.medium();
    if (this.combo > 0 && this.combo % 5 === 0) this.comboCheer();
    if (box.count >= box.expected) this.time.delayedCall(260, () => this.closeBox(box));
    this.time.delayedCall(300, () => this.checkAreaDone());
  }

  comboCheer() {
    const t = this.add.text(540, LAYOUT.tray.y + 70, `${this.combo} in a row!`, textStyle(48, HEX.coral, { stroke: '#FFFFFF', strokeThickness: 8 })).setOrigin(0.5).setDepth(4000);
    this.tweens.add({ targets: t, y: t.y - 60, alpha: 0, delay: 600, duration: 500, onComplete: () => t.destroy() });
    const cat = this.add.image(1020, ROOM_Y + LAYOUT.room.h - 40, 'kitten_happy').setDisplaySize(140, 140).setDepth(60).setAlpha(0);
    this.tweens.add({ targets: cat, alpha: 1, y: cat.y - 40, duration: 250, yoyo: true, hold: 600, onComplete: () => cat.destroy() });
  }

  closeBox(box) {
    box.closed = true;
    const lid = this.add.image(0, -box.h / 2 + box.h * 0.15, 'box_lid').setDisplaySize(box.w * 1.02, box.w * 0.37);
    lid.setAlpha(0).y -= 80;
    box.cont.add(lid);
    this.tweens.add({ targets: lid, alpha: 1, y: lid.y + 80, duration: 220, ease: 'Bounce.Out' });
    sfx.lid();
    haptics.medium();
    this.confetti(box.cont.x, box.cont.y - box.h / 2);
    box.counter.setColor(HEX.ink);
    if (this.boxQueue && this.boxQueue.length) {
      const next = this.boxQueue.shift();
      this.time.delayedCall(700, () => {
        box.removed = true;
        sfx.whoosh();
        this.tweens.add({
          targets: box.cont,
          y: box.cont.y - 260,
          alpha: 0,
          duration: 420,
          ease: 'Quad.In',
          onComplete: () => box.cont.destroy(),
        });
        this.createBox(next, box.slot, true);
        this.updateQueuePreview();
      });
    }
  }

  // ---------------------------------------------------------------- twists
  mergePair(a, b) {
    a.state = 'merged';
    b.state = 'merged';
    a.sprite.disableInteractive();
    b.sprite.disableInteractive();
    const mid = { x: (a.sprite.x + b.sprite.x) / 2, y: (a.sprite.y + b.sprite.y) / 2 };
    this.tweens.add({
      targets: [a.sprite, b.sprite],
      x: mid.x,
      y: mid.y,
      duration: 160,
      onComplete: () => {
        a.sprite.destroy();
        b.sprite.destroy();
        const meta = { ...a.meta, art: a.meta.pairArt || 'sockpair', pair: a.meta.pair, paired: true };
        const it = this.createItem(meta, mid, 'free');
        it.paired = true;
        it.sprite.setScale(0);
        this.tweens.add({ targets: it.sprite, scale: it.baseScale, duration: 260, ease: 'Back.Out' });
        this.sparkle(mid.x, mid.y, 5);
        sfx.pop();
        haptics.light();
      },
    });
  }

  liftCover(cover) {
    if (cover.lifted || this.finished) return;
    cover.lifted = true;
    cover.sprite.disableInteractive();
    this.tweens.killTweensOf(cover.sprite);
    sfx.whoosh();
    haptics.light();
    const toX = cover.sprite.x < 540 ? -160 : 1240;
    this.tweens.add({
      targets: cover.sprite,
      x: toX,
      y: cover.sprite.y - 160,
      angle: toX < 0 ? -40 : 40,
      alpha: 0,
      duration: 520,
      ease: 'Quad.In',
      onComplete: () => cover.sprite.destroy(),
    });
    for (const it of this.items.filter((i) => i.meta.under === cover.meta.id && i.state === 'covered')) {
      this.activate(it);
      this.depthFor(it);
      this.tweens.add({ targets: it.sprite, y: it.sprite.y - 16, yoyo: true, duration: 160 });
    }
  }

  openSpot(spot) {
    if (spot.opened || this.finished) return;
    spot.opened = true;
    this.tweens.killTweensOf(spot.sprite);
    spot.sprite.disableInteractive();
    this.tweens.add({ targets: spot.sprite, angle: { from: -8, to: 8 }, yoyo: true, repeat: 1, duration: 80, onComplete: () => spot.sprite.setAngle(0).setAlpha(0.75) });
    const found = this.items.filter((i) => i.meta.hidden === spot.meta.id && i.state === 'hidden');
    const taken = this.items.filter((i) => i.state !== 'hidden' && i.state !== 'placed' && i.state !== 'merged').map((i) => i.sprite);
    found.forEach((it, n) => {
      const to = this.freeSpot(this.area, taken, 130, spot.sprite);
      taken.push(to);
      it.home = to;
      it.sprite.setVisible(true).setScale(0).setPosition(spot.sprite.x, spot.sprite.y);
      this.time.delayedCall(120 + n * 120, () => {
        sfx.pop();
        this.tweens.add({ targets: it.sprite, x: to.x, y: to.y, scale: it.baseScale, duration: 420, ease: 'Back.Out', onComplete: () => this.depthFor(it) });
        if (it.dustSprite) this.tweens.add({ targets: it.dustSprite.setVisible(true), x: to.x, y: to.y, duration: 420 });
        this.activate(it);
      });
    });
    haptics.light();
    this.time.delayedCall(200, () => this.updateHiddenBadge());
  }

  updateHiddenBadge() {
    const left = this.items.filter((i) => i.state === 'hidden').length;
    if (this.hiddenBadge) this.hiddenBadge.destroy();
    this.hiddenBadge = null;
    if (!left) return;
    const c = this.add.container(170, ROOM_Y + 50).setDepth(2500);
    c.add(roundedRect(this, 0, 0, 260, 70, 35, 0xffffff, PALETTE.ink, 4));
    c.add(this.add.text(0, 0, `${left} hidden`, textStyle(36)).setOrigin(0.5));
    this.hiddenBadge = c;
  }

  rubItem(it, d) {
    it.dust = Math.max(0, it.dust - d / 650);
    it.dustSprite.setAlpha(Math.max(0.05, it.dust));
    this.rubAcc = (this.rubAcc || 0) + d;
    if (this.rubAcc > 70) {
      this.rubAcc = 0;
      sfx.squeak();
      if (!this.rm) {
        const puff = this.add.image(it.sprite.x + Phaser.Math.Between(-50, 50), it.sprite.y + Phaser.Math.Between(-50, 50), 'ui_puff').setDepth(950).setScale(0.6);
        this.tweens.add({ targets: puff, scale: 1.3, alpha: 0, y: puff.y - 40, duration: 450, onComplete: () => puff.destroy() });
      }
    }
    if (it.dust <= 0) this.cleanItem(it);
  }

  cleanItem(it) {
    this.rubbing = null;
    it.dust = 0;
    it.cleaned = true;
    if (it.dustSprite) it.dustSprite.destroy();
    it.dustSprite = null;
    this.input.setDraggable(it.sprite, true);
    this.sparkle(it.sprite.x, it.sprite.y, 8);
    sfx.pop();
    haptics.light();
  }

  // ---------------------------------------------------------------- hints & tutorial
  showHint() {
    if (this.finished) return;
    sfx.tap();
    const free = this.items.filter((i) => i.state === 'free');
    const visibleKinds = new Map(this.boxes.filter((b) => !b.removed && !b.closed).map((b) => [b.meta.kind, b]));
    let targets = [];
    let message = null;
    const ready = free.find((i) => !i.dust && (!i.meta.pair || i.paired) && visibleKinds.has(i.meta.box));
    const pairable = free.find((i) => i.meta.pair && !i.paired && free.some((o) => o !== i && o.meta.pair === i.meta.pair && !o.paired));
    const dusty = free.find((i) => i.dust > 0);
    const cover = this.covers.find((c) => !c.lifted);
    const spot = this.spots.find((s) => !s.opened);
    if (ready) targets = [ready.sprite, visibleKinds.get(ready.meta.box).cont];
    else if (pairable) {
      const partner = free.find((o) => o !== pairable && o.meta.pair === pairable.meta.pair && !o.paired);
      targets = [pairable.sprite, partner.sprite];
      message = 'Put these two together!';
    } else if (dusty) {
      targets = [dusty.sprite];
      message = 'Rub this one clean!';
    } else if (cover) {
      targets = [cover.sprite];
      message = 'Tap to look underneath!';
    } else if (spot) {
      targets = [spot.sprite];
      message = 'Something is hiding here!';
    }
    if (!targets.length) return;
    if (!this.usedHint) {
      this.usedHint = true;
      this.updateStarIndicator();
    }
    for (const t of targets) {
      const ring = this.add.circle(t.x, t.y, 110, PALETTE.sunny, 0.0).setStrokeStyle(10, PALETTE.sunny).setDepth(2900);
      this.tweens.add({ targets: ring, scale: { from: 0.7, to: 1.15 }, alpha: { from: 1, to: 0 }, repeat: 2, duration: 600, onComplete: () => ring.destroy() });
    }
    if (message) bubble(this, 540, ROOM_Y + 110, message, { duration: 2000 });
  }

  playIntro(area) {
    const cat = this.add.image(1180, ROOM_Y + LAYOUT.room.h - 120, 'kitten_guilty').setDisplaySize(240, 240).setDepth(70);
    this.tweens.add({
      targets: cat,
      x: 940,
      duration: 500,
      ease: 'Back.Out',
      onComplete: () => {
        sfx.meow();
        this.tweens.add({
          targets: cat,
          y: cat.y - 80,
          x: 1240,
          delay: 1100,
          duration: 500,
          ease: 'Quad.In',
          onComplete: () => cat.destroy(),
        });
      },
    });
    this.time.delayedCall(450, () => bubble(this, 540, ROOM_Y + 110, area.tip, { duration: 3800 }));
    if (this.lvl.tutorial) this.time.delayedCall(1800, () => this.showTutorial());
  }

  showTutorial() {
    if (this.firstDragDone) return;
    const it = this.items.find((i) => i.state === 'free');
    const box = it && this.boxes.find((b) => b.meta.kind === it.meta.box);
    if (!it || !box) return;
    const hand = this.add.image(it.sprite.x + 30, it.sprite.y + 50, 'ui_hand').setDisplaySize(110, 138).setDepth(3500).setOrigin(0.3, 0.05);
    this.tutorialHand = hand;
    this.tweens.add({
      targets: hand,
      x: { from: it.sprite.x + 20, to: box.cont.x + 20 },
      y: { from: it.sprite.y + 20, to: box.cont.y - 20 },
      duration: 1300,
      hold: 300,
      repeatDelay: 400,
      repeat: -1,
      ease: 'Sine.InOut',
    });
  }

  hideTutorial() {
    this.firstDragDone = true;
    if (this.tutorialHand) {
      this.tutorialHand.destroy();
      this.tutorialHand = null;
    }
  }

  // ---------------------------------------------------------------- effects
  sparkle(x, y, n = 6) {
    if (this.rm) n = Math.min(n, 2);
    for (let i = 0; i < n; i++) {
      const s = this.add.image(x, y, 'ui_sparkle').setDepth(3200).setScale(0.4);
      const a = (Math.PI * 2 * i) / n + Math.random() * 0.5;
      const r = 70 + Math.random() * 50;
      this.tweens.add({ targets: s, x: x + Math.cos(a) * r, y: y + Math.sin(a) * r, scale: 0.9, alpha: 0, angle: 90, duration: 480, ease: 'Quad.Out', onComplete: () => s.destroy() });
    }
  }

  confetti(x, y) {
    if (this.rm) return;
    const colors = [PALETTE.coral, PALETTE.sunny, PALETTE.mint, PALETTE.lavender, PALETTE.sky];
    for (let i = 0; i < 16; i++) {
      const c = this.add.image(x, y, 'ui_confetti').setTint(colors[i % colors.length]).setDepth(3100).setScale(0.8);
      this.tweens.add({
        targets: c,
        x: x + Phaser.Math.Between(-180, 180),
        y: y - Phaser.Math.Between(80, 260),
        angle: Phaser.Math.Between(-360, 360),
        duration: 500,
        ease: 'Quad.Out',
        onComplete: () => this.tweens.add({ targets: c, y: c.y + 200, alpha: 0, duration: 500, onComplete: () => c.destroy() }),
      });
    }
  }

  // ---------------------------------------------------------------- completion
  checkAreaDone() {
    if (this.finished || this.areaDoneFired) return;
    const left = this.items.some((i) => i.state !== 'placed' && i.state !== 'merged');
    if (left) return;
    this.areaDoneFired = true;
    this.time.delayedCall(500, () => this.areaDone());
  }

  areaDone() {
    this.tweens.add({ targets: this.mess, alpha: 0, duration: 900 });
    if (this.areaIdx < this.areas.length - 1) {
      sfx.jingle();
      haptics.success();
      bubble(this, 540, ROOM_Y + 500, `${this.area.name} is tidy!`, { size: 56, duration: 1300 });
      this.time.delayedCall(1500, () => {
        this.cameras.main.fadeOut(300, 255, 244, 230);
        this.cameras.main.once('camerafadeoutcomplete', () => {
          this.areaObjs.forEach((o) => o.active && o.destroy());
          this.boxes.forEach((b) => b.cont.destroy());
          if (this.queuePreview) this.queuePreview.destroy();
          if (this.hiddenBadge) this.hiddenBadge.destroy();
          this.hiddenBadge = null;
          this.areaIdx++;
          this._rng = null;
          this.areaDoneFired = false;
          this.buildArea(false);
          this.cameras.main.fadeIn(300, 255, 244, 230);
        });
      });
      return;
    }
    this.finished = true;
    sfx.jingle();
    haptics.success();
    const cat = this.add.image(540, ROOM_Y + LAYOUT.room.h + 40, 'kitten_happy').setDisplaySize(300, 300).setDepth(80);
    this.tweens.add({ targets: cat, y: ROOM_Y + LAYOUT.room.h - 170, duration: 600, ease: 'Back.Out' });
    if (!this.rm) this.time.delayedCall(300, () => this.confetti(540, ROOM_Y + 500));
    const stars = starsFor(this.wrong, this.usedHint);
    this.time.delayedCall(1500, () => {
      this.scene.launch('Complete', { index: this.index, stars, wrong: this.wrong, usedHint: this.usedHint });
    });
  }
}
