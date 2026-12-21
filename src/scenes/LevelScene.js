import Phaser from 'phaser';
import { HEX, ITEM_COLORS, PALETTE, starsFor, textStyle, TRAY_SLOTS } from '../config.js';
import { LEVELS } from '../levels/index.js';
import { itemKey } from '../art/loadArt.js';
import { ITEM_NAMES } from '../art/items.js';
import { bubble, button, dim, panel, roundedRect } from '../ui.js';
import { save } from '../systems/save.js';
import { sfx, music } from '../systems/audio.js';
import { haptics } from '../systems/haptics.js';

// Screen layout (1080 x 1920): top bar, box row, holding tray, then the messy room.
const BOX_CY = 318;
const TRAY_CY = 628;
const ROOM_Y = 718;
const ROOM_H = 1202;
const ITEM_PX = 150;
const TRAY_ITEM_PX = 104;
const SIZE_SCALE = { small: 0.74, medium: 1, large: 1.3 };

// Material per item art, used for the drop sound.
const MATERIAL = {
  cloth: ['teddy', 'tshirt', 'shirt', 'sock', 'cap', 'scarf', 'sweater', 'hoodie', 'slipper', 'towel', 'cushion', 'napkin', 'gloves', 'doll', 'shoe'],
  wood: ['blocks', 'boardgame', 'jigsaw', 'puzzlebox', 'stamp', 'board', 'trowel', 'skateboard', 'hammer', 'saw'],
  glass: ['glass', 'jar', 'spice', 'teacup', 'lantern', 'mug', 'jug', 'plate'],
  paper: ['storybook', 'comic', 'notebook', 'atlas', 'magazine', 'album', 'novel', 'cookbook', 'cards', 'stickynotes', 'binder', 'pasta', 'snack', 'kite'],
  metal: ['fork', 'spoon', 'knife', 'whisk', 'ladle', 'pot', 'can', 'wrench', 'screwdriver', 'drill', 'keys', 'paperclip', 'stapler', 'wateringcan'],
};
const materialOf = (art) => Object.keys(MATERIAL).find((m) => MATERIAL[m].includes(art)) || 'plastic';
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const roomY = (y) => ROOM_Y + (y * ROOM_H) / 1190;

export default class LevelScene extends Phaser.Scene {
  constructor() {
    super('Level');
  }

  init({ index = 0 }) {
    this.index = index;
    this.lvl = LEVELS[index];
    this.areas = this.lvl.areas || [this.lvl];
    this.areaIdx = 0;
    this.usedHint = false;
    this.usedUndo = false;
    this.peakTray = 0;
    this.trayUses = 0;
    this.combo = 0;
    this.finished = false;
    this.trayFullOpen = false;
    this.areaDoneFired = false;
    this.rubbing = null;
    this.tutorialDone = false;
    this.blockedTipShown = false;
  }

  create() {
    this.rm = save.settings.reducedMotion;
    music.start(false);
    this.add.rectangle(540, 360, 1080, 720, PALETTE.cream);
    this.buildTopBar();
    this.buildTrayFrame();
    this.setupInput();
    this.buildArea(true);
  }

  update(time) {
    if (!this.items) return;
    // Safety net: if the tray is full and nothing is moving, show the tray-full choice.
    if (!this.trayFullOpen && !this.finished && this.trayCount() >= TRAY_SLOTS && time - (this.lastFullCheck || 0) > 700) {
      this.lastFullCheck = time;
      this.trayFull();
    }
    for (const it of this.items) {
      const sh = it.shadow;
      if (!sh || !sh.active) continue;
      if (it.state !== 'room' && it.state !== 'hidden') {
        sh.destroy();
        continue;
      }
      sh.setVisible(it.sprite.visible);
      sh.setPosition(it.sprite.x + 4, it.sprite.y + it.size * 0.36);
    }
  }

  // ---------------------------------------------------------------- top bar & tray
  buildTopBar() {
    const bar = this.add.graphics().setDepth(2990);
    bar.fillStyle(0xc98f5a, 1).fillRect(0, 0, 1080, 150);
    bar.fillStyle(0xffffff, 0.12).fillRect(0, 0, 1080, 40);
    bar.fillStyle(0x000000, 0.12).fillRect(0, 142, 1080, 8);

    const pause = this.add.container(86, 76).setDepth(3000);
    pause.add(roundedRect(this, 0, 0, 108, 108, 32, PALETTE.sunny));
    pause.add(this.add.rectangle(-14, 0, 14, 42, PALETTE.ink));
    pause.add(this.add.rectangle(14, 0, 14, 42, PALETTE.ink));
    pause.setSize(108, 108).setInteractive({ useHandCursor: true });
    pause.on('pointerup', () => this.openPause());

    roundedRect(this, 540, 56, 560, 76, 26, 0x8a5a33, null).setDepth(2995).setAlpha(0.85);
    this.titleText = this.add.text(540, 56, '', textStyle(40, '#FFF8EC')).setOrigin(0.5).setDepth(3000);
    this.starIcons = [0, 1, 2].map((i) => this.add.image(480 + i * 60, 118, 'ui_star').setDisplaySize(46, 46).setDepth(3000));

    const hint = this.add.container(994, 76).setDepth(3000);
    hint.add(roundedRect(this, 0, 0, 108, 108, 32, PALETTE.sunny));
    hint.add(this.add.text(0, -4, '?', textStyle(66)).setOrigin(0.5));
    hint.setSize(108, 108).setInteractive({ useHandCursor: true });
    hint.on('pointerup', () => this.showHint());
    this.updateStarIndicator();
  }

  buildTrayFrame() {
    const g = this.add.graphics().setDepth(400);
    const w = 1010, h = 150;
    g.fillStyle(0x000000, 0.12).fillRoundedRect(540 - w / 2, TRAY_CY - h / 2 + 8, w, h, 34);
    g.fillStyle(0xe8bf8f, 1).fillRoundedRect(540 - w / 2, TRAY_CY - h / 2, w, h, 34);
    g.lineStyle(5, PALETTE.ink, 0.35).strokeRoundedRect(540 - w / 2, TRAY_CY - h / 2, w, h, 34);
    this.traySlots = [];
    for (let i = 0; i < TRAY_SLOTS; i++) {
      const x = this.trayX(i);
      g.fillStyle(0xfff4e6, 1).fillRoundedRect(x - 64, TRAY_CY - 58, 128, 116, 22);
      g.lineStyle(3, PALETTE.ink, 0.18).strokeRoundedRect(x - 64, TRAY_CY - 58, 128, 116, 22);
      this.traySlots.push(null);
    }
  }

  trayX(i) {
    return 540 + (i - (TRAY_SLOTS - 1) / 2) * 138;
  }

  trayCount() {
    return this.traySlots.filter(Boolean).length;
  }

  projectedStars() {
    return starsFor(this.peakTray, this.usedHint || this.usedUndo);
  }

  updateStarIndicator() {
    const s = this.projectedStars();
    this.starIcons.forEach((img, i) => {
      const want = i < s ? 'ui_star' : 'ui_starEmpty';
      if (img.texture.key !== want) {
        img.setTexture(want).setDisplaySize(46, 46);
        if (!this.rm) this.tweens.add({ targets: img, scale: img.scale * 1.3, yoyo: true, duration: 140 });
      }
    });
  }

  openPause() {
    if (this.finished || this.trayFullOpen) return;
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
    this.titleText.setText(this.lvl.areas ? `${area.name} (${this.areaIdx + 1}/${this.areas.length})` : `${this.index + 1}. ${this.lvl.name}`);
    this.areaObjs = [];
    this._rng = new Phaser.Math.RandomDataGenerator([`${this.lvl.id}-${this.areaIdx}`]);

    this.track(this.add.image(540, ROOM_Y + ROOM_H / 2, `room_${area.theme}`).setDisplaySize(1080, ROOM_H).setDepth(0));
    this.mess = this.track(this.add.rectangle(540, ROOM_Y + ROOM_H / 2, 1080, ROOM_H, 0x7c6f63, 0.14).setDepth(2));
    this.track(this.add.rectangle(540, ROOM_Y + 6, 1080, 14, 0x000000, 0.12).setDepth(3));

    this.items = [];
    this.spots = [];
    this.boxes = [];
    this.maxZ = 0;
    this.queuePreview = null;
    this.hiddenBadge = null;
    this.buildSpots(area);
    this.placeItems(area);
    this.buildBoxes(area);
    this.refreshBlocked();
    this.updateHiddenBadge();

    if (first) this.playIntro(area);
    else bubble(this, 540, ROOM_Y + 90, area.tip, { duration: 3200 });
  }

  // Objects that belong to the current room, destroyed when the next area loads.
  track(obj) {
    this.areaObjs.push(obj);
    return obj;
  }

  buildSpots(area) {
    for (const s of area.spots || []) {
      const sp = this.track(this.add.image(s.x, roomY(s.y), `spot_${s.art}`).setDisplaySize(250, 125).setDepth(5));
      sp.setInteractive({ useHandCursor: true });
      const spot = { meta: s, sprite: sp, opened: false };
      sp.on('pointerup', () => this.openSpot(spot));
      if (!this.rm) this.tweens.add({ targets: sp, angle: { from: -2, to: 2 }, yoyo: true, repeat: -1, duration: 900 + Math.random() * 400, ease: 'Sine.InOut' });
      this.spots.push(spot);
    }
  }

  // Items are dealt into piles. Later items sit on top (higher z) and closer to the pile's middle.
  placeItems(area) {
    const rng = this._rng;
    const visible = area.items.filter((m) => !m.hidden);
    // Items for boxes that come out first end up nearer the top, with some mixing, so every
    // room can be cleared without overflowing the tray. Bottom of the piles is dealt first.
    const boxIndex = Object.fromEntries(area.boxes.map((b, i) => [b.kind, i]));
    const slots = Math.min(area.boxSlots || this.lvl.boxSlots || 3, area.boxes.length);
    const mix = area.mix != null ? area.mix : 1.4;
    const order = visible
      .map((m) => ({ m, k: Math.max(0, boxIndex[m.box] - (slots - 1)) + rng.frac() * mix }))
      .sort((a, b) => b.k - a.k)
      .map((e) => e.m);
    const piles = area.piles.map(([x, y, r]) => ({ x, y: roomY(y), r, items: [] }));
    order.forEach((meta, i) => piles[i % piles.length].items.push(meta));
    for (const p of piles) {
      const n = p.items.length;
      p.items.forEach((meta, k) => {
        const spread = p.r * (1 - (k / Math.max(1, n)) * 0.7);
        const a = rng.frac() * Math.PI * 2;
        const d = Math.sqrt(rng.frac()) * spread;
        const pos = {
          x: Phaser.Math.Clamp(p.x + Math.cos(a) * d, 70, 1010),
          y: Phaser.Math.Clamp(p.y + Math.sin(a) * d * 0.7 - k * 6, ROOM_Y + 70, ROOM_Y + ROOM_H - 60),
        };
        this.createItem(meta, pos, 'room');
      });
    }
    for (const meta of area.items.filter((m) => m.hidden)) {
      const spot = this.spots.find((s) => s.meta.id === meta.hidden);
      this.createItem(meta, { x: spot.sprite.x, y: spot.sprite.y }, 'hidden');
    }
  }

  createItem(meta, pos, state) {
    const sprite = this.track(this.add.image(pos.x, pos.y, itemKey(meta.art, meta.color)));
    const size = ITEM_PX * (SIZE_SCALE[meta.size] || 1);
    sprite.setDisplaySize(size, size);
    if (meta.size !== 'large') sprite.setAngle(Phaser.Math.Between(-22, 22));
    const it = { meta, sprite, state, size, baseScale: sprite.scale, home: { ...pos }, z: state === 'hidden' ? -1 : ++this.maxZ, dust: 0 };
    it.homeAngle = sprite.angle;
    sprite.setData('item', it);
    sprite.setInteractive({ useHandCursor: true });
    it.shadow = this.track(this.add.ellipse(pos.x, pos.y + size * 0.36, size * 0.7, size * 0.16, 0x2b1d14, 0.22).setDepth(9));
    if (meta.dusty) {
      it.dust = 1;
      it.dustSprite = this.track(this.add.image(pos.x, pos.y, 'ui_dust').setDisplaySize(size * 1.05, size * 1.05));
    }
    if (state === 'hidden') {
      sprite.setVisible(false);
      if (it.dustSprite) it.dustSprite.setVisible(false);
    }
    this.applyDepth(it);
    this.items.push(it);
    return it;
  }

  applyDepth(it) {
    it.sprite.setDepth(10 + it.z * 0.05);
    if (it.dustSprite) it.dustSprite.setDepth(it.sprite.depth + 0.01);
  }

  // An item is blocked while another room item with a higher z overlaps it.
  isBlocked(it) {
    if (it.state !== 'room') return false;
    for (const o of this.items) {
      if (o === it || o.state !== 'room' || o.z <= it.z) continue;
      if (dist(o.sprite, it.sprite) < ((o.size + it.size) / 2) * 0.6) return true;
    }
    return false;
  }

  refreshBlocked() {
    for (const it of this.items) {
      if (it.state !== 'room') continue;
      const b = this.isBlocked(it);
      if (b === it.blocked) continue;
      it.blocked = b;
      if (b) {
        it.sprite.setTint(0x9c9189);
        if (it.dustSprite) it.dustSprite.setTint(0x9c9189);
      } else {
        it.sprite.clearTint();
        if (it.dustSprite) it.dustSprite.clearTint();
        if (it.wasBlocked && !this.rm) this.tweens.add({ targets: it.sprite, scale: it.baseScale * 1.08, yoyo: true, duration: 120 });
      }
      it.wasBlocked = it.wasBlocked || b;
    }
  }

  // ---------------------------------------------------------------- boxes
  expectedFor(kind) {
    return this.area.items.filter((m) => m.box === kind).length;
  }

  buildBoxes(area) {
    this.slotCount = Math.min(area.boxSlots || this.lvl.boxSlots || 3, area.boxes.length);
    this.boxQueue = area.boxes.slice(this.slotCount);
    area.boxes.slice(0, this.slotCount).forEach((b, i) => this.createBox(b, i, false));
    this.updateQueuePreview();
  }

  boxWidth() {
    const room = this.boxQueue && this.boxQueue.length ? 840 : 960;
    return Math.min(290, room / this.slotCount - 30);
  }

  slotX(i) {
    const w = this.boxWidth() + 36;
    const shift = this.boxQueue && this.boxQueue.length ? -66 : 0;
    return 540 + shift + (i - (this.slotCount - 1) / 2) * w;
  }

  createBox(meta, slot, slideIn) {
    const w = this.boxWidth();
    const h = w * (400 / 440);
    const x = this.slotX(slot);
    const c = this.track(this.add.container(slideIn ? 1300 : x, BOX_CY - 24).setDepth(100));
    c.add(this.add.ellipse(0, h / 2 - 6, w * 0.9, 26, 0x000000, 0.12));
    c.add(this.add.image(0, 0, 'box').setDisplaySize(w, h));
    const faceY = h * 0.165;
    const iconSize = w * 0.36;
    if (meta.icon) c.add(this.add.image(0, faceY, itemKey(meta.icon, meta.iconColor)).setDisplaySize(iconSize, iconSize));
    else if (meta.swatch) c.add(this.add.circle(0, faceY, iconSize * 0.42, Phaser.Display.Color.HexStringToColor(ITEM_COLORS[meta.swatch]).color).setStrokeStyle(4, PALETTE.ink, 0.6));
    else if (meta.label) c.add(this.add.text(0, faceY, meta.label, textStyle(Math.round(iconSize * 0.62))).setOrigin(0.5));
    const expected = this.expectedFor(meta.kind);
    const ribbon = this.add.container(0, h / 2 + 30);
    const rw = Math.max(w * 0.98, 180);
    ribbon.add(roundedRect(this, 0, 0, rw, 64, 22, 0x5b9bd5, PALETTE.ink, 4));
    const counter = this.add.text(0, 0, `${meta.name || meta.kind} 0/${expected}`, textStyle(w < 220 ? 26 : 32, '#FFFFFF', { stroke: HEX.ink, strokeThickness: 5 })).setOrigin(0.5);
    ribbon.add(counter);
    c.add(ribbon);
    const box = { meta, cont: c, counter, count: 0, incoming: 0, expected, closed: false, slot, w, h, arriving: !!slideIn };
    this.boxes.push(box);
    if (slideIn) {
      this.tweens.add({
        targets: c,
        x,
        duration: 480,
        ease: 'Back.Out',
        onComplete: () => {
          box.arriving = false;
          this.pullFromTray(box);
        },
      });
    }
    return box;
  }

  updateQueuePreview() {
    if (this.queuePreview) this.queuePreview.destroy();
    this.queuePreview = null;
    if (!this.boxQueue.length) return;
    const next = this.boxQueue[0];
    const c = this.track(this.add.container(1000, BOX_CY - 10).setDepth(120));
    c.add(roundedRect(this, 0, 0, 120, 210, 26, 0x8a6a4a, PALETTE.ink, 4).setAlpha(0.92));
    c.add(this.add.text(0, -70, 'Next', textStyle(28, '#FFF8EC')).setOrigin(0.5));
    if (next.icon) c.add(this.add.image(0, 2, itemKey(next.icon, next.iconColor)).setDisplaySize(76, 76));
    else if (next.swatch) c.add(this.add.circle(0, 2, 30, Phaser.Display.Color.HexStringToColor(ITEM_COLORS[next.swatch]).color).setStrokeStyle(4, PALETTE.ink, 0.6));
    else c.add(this.add.text(0, 2, next.label || '?', textStyle(48, '#FFF8EC')).setOrigin(0.5));
    c.add(this.add.text(0, 72, `${this.boxQueue.length} more`, textStyle(24, '#FFF8EC')).setOrigin(0.5));
    this.queuePreview = c;
  }

  openBoxFor(kind) {
    return this.boxes.find((b) => !b.closed && !b.removed && b.meta.kind === kind && b.count + b.incoming < b.expected);
  }

  // ---------------------------------------------------------------- input
  setupInput() {
    this.input.on('gameobjectdown', (pointer, obj) => {
      const it = obj.getData && obj.getData('item');
      if (!it || it.state !== 'room') return;
      if (it.dust > 0 && !it.blocked) {
        this.rubbing = it;
        this.lastRub = { x: pointer.worldX, y: pointer.worldY };
        this.rubbed = 0;
      }
      this.pressAt = { x: pointer.worldX, y: pointer.worldY, t: this.time.now, it };
    });
    this.input.on('gameobjectup', (pointer, obj) => {
      const it = obj.getData && obj.getData('item');
      if (!it || !this.pressAt || this.pressAt.it !== it) return;
      const moved = dist({ x: pointer.worldX, y: pointer.worldY }, this.pressAt);
      const held = this.time.now - this.pressAt.t;
      this.pressAt = null;
      if (it.dust > 0) {
        if ((this.rubbed || 0) < 20) bubble(this, it.sprite.x, Math.max(ROOM_Y + 60, it.sprite.y - 120), it.blocked ? 'Clear the top first!' : 'Rub me clean!', { size: 34, duration: 1200 });
        return;
      }
      if (moved > 40) return;
      if (held > 550) {
        bubble(this, it.sprite.x, Math.max(ROOM_Y + 60, it.sprite.y - 120), ITEM_NAMES[it.meta.art] || it.meta.art, { size: 34, duration: 1200 });
        return;
      }
      this.tapItem(it);
    });
    this.input.on('pointermove', (pointer) => {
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

  tapItem(it) {
    if (this.finished || this.trayFullOpen || it.state !== 'room' || it.dust > 0) return;
    this.hideTutorial();
    if (it.blocked) {
      sfx.wrong();
      haptics.light();
      this.tweens.add({ targets: it.sprite, x: it.home.x + 8, yoyo: true, repeat: 2, duration: 50, onComplete: () => it.sprite.setX(it.home.x) });
      if (!this.blockedTipShown) {
        this.blockedTipShown = true;
        bubble(this, it.sprite.x, Math.max(ROOM_Y + 60, it.sprite.y - 120), 'Something is on top!', { size: 34, duration: 1300 });
      }
      return;
    }
    const box = this.openBoxFor(it.meta.box);
    if (box && !box.arriving) this.sendToBox(it, box);
    else if (this.trayCount() < TRAY_SLOTS) this.sendToTray(it);
    else return;
    this.refreshBlocked();
  }

  // ---------------------------------------------------------------- moving items
  liftFromRoom(it) {
    sfx.pick();
    haptics.light();
    if (it.shadow && it.shadow.active) it.shadow.destroy();
    it.sprite.disableInteractive();
    it.sprite.clearTint();
    it.sprite.setDepth(1500);
  }

  sendToBox(it, box, fromTray = false) {
    if (!fromTray) this.liftFromRoom(it);
    it.state = 'flying';
    box.incoming++;
    this.combo++;
    const target = { x: box.cont.x, y: box.cont.y - box.h * 0.12 };
    this.tweens.add({
      targets: it.sprite,
      x: target.x,
      y: target.y,
      scale: it.baseScale * 0.4,
      angle: 0,
      duration: fromTray ? 300 : 380,
      ease: 'Cubic.InOut',
      onComplete: () => {
        it.sprite.destroy();
        it.state = 'placed';
        box.incoming--;
        box.count++;
        box.counter.setText(`${box.meta.name || box.meta.kind} ${box.count}/${box.expected}`);
        this.sparkle(target.x, target.y, 5);
        if (!this.rm) this.tweens.add({ targets: box.cont, scaleY: 0.92, scaleX: 1.05, yoyo: true, duration: 90 });
        sfx.drop(materialOf(it.meta.art), this.combo);
        haptics.medium();
        if (this.combo > 0 && this.combo % 8 === 0) this.comboCheer();
        if (box.count >= box.expected) this.closeBox(box);
        this.checkAreaDone();
      },
    });
  }

  sendToTray(it) {
    const slot = this.traySlots.indexOf(null);
    if (slot < 0) return;
    this.liftFromRoom(it);
    this.traySlots[slot] = it;
    it.state = 'tray';
    it.trayOrder = ++this.trayUses;
    this.combo = 0;
    const scale = (TRAY_ITEM_PX / it.size) * it.baseScale;
    this.tweens.add({
      targets: it.sprite,
      x: this.trayX(slot),
      y: TRAY_CY,
      scale,
      angle: 0,
      duration: 320,
      ease: 'Cubic.Out',
      onComplete: () => it.sprite.setDepth(450),
    });
    sfx.drop('wood', 0);
    const n = this.trayCount();
    if (n > this.peakTray) {
      this.peakTray = n;
      this.updateStarIndicator();
    }
    if (n >= TRAY_SLOTS) this.time.delayedCall(420, () => this.trayFull());
    else if (n >= TRAY_SLOTS - 2) bubble(this, 540, TRAY_CY + 120, `Tray almost full: ${TRAY_SLOTS - n} left`, { size: 32, duration: 1200 });
  }

  pullFromTray(box) {
    let pulled = false;
    this.traySlots.forEach((it, i) => {
      if (!it || it.meta.box !== box.meta.kind || box.count + box.incoming >= box.expected) return;
      this.traySlots[i] = null;
      it.sprite.setDepth(1500);
      this.sendToBox(it, box, true);
      pulled = true;
    });
    if (pulled) this.time.delayedCall(320, () => this.compactTray());
  }

  compactTray() {
    const items = this.traySlots.filter(Boolean);
    this.traySlots = this.traySlots.map((_, i) => items[i] || null);
    items.forEach((it, i) => this.tweens.add({ targets: it.sprite, x: this.trayX(i), duration: 200, ease: 'Sine.Out' }));
  }

  comboCheer() {
    const t = this.add.text(540, TRAY_CY + 110, `${this.combo} in a row!`, textStyle(48, HEX.coral, { stroke: '#FFFFFF', strokeThickness: 8 })).setOrigin(0.5).setDepth(4000);
    this.tweens.add({ targets: t, y: t.y - 60, alpha: 0, delay: 600, duration: 500, onComplete: () => t.destroy() });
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
    const next = this.boxQueue.length ? this.boxQueue.shift() : null;
    this.time.delayedCall(650, () => {
      box.removed = true;
      sfx.whoosh();
      this.tweens.add({ targets: box.cont, y: box.cont.y - 300, alpha: 0, duration: 420, ease: 'Quad.In', onComplete: () => box.cont.destroy() });
      if (next) {
        this.createBox(next, box.slot, true);
        this.updateQueuePreview();
      }
    });
  }

  // ---------------------------------------------------------------- tray full
  trayFull() {
    if (this.finished || this.trayFullOpen || this.trayCount() < TRAY_SLOTS) return;
    // A box that is still arriving may clear the tray, so wait for it.
    if (this.boxes.some((b) => b.arriving && !b.removed) || this.items.some((i) => i.state === 'flying')) {
      this.time.delayedCall(500, () => this.trayFull());
      return;
    }
    this.trayFullOpen = true;
    sfx.wrong();
    haptics.wrong();
    const layer = [];
    layer.push(dim(this, 0.4).setDepth(6000));
    layer.push(panel(this, 540, 1010, 820, 720).setDepth(6001));
    layer.push(this.add.text(540, 780, 'Tray full!', textStyle(76)).setOrigin(0.5).setDepth(6002));
    layer.push(this.add.text(540, 870, 'No room left in the tray. Try the room again!', textStyle(38, HEX.ink, { align: 'center', wordWrap: { width: 680 } })).setOrigin(0.5).setDepth(6002));
    const cat = this.add.image(540, 975, 'kitten_guilty').setDisplaySize(130, 130).setDepth(6002);
    layer.push(cat);
    layer.push(button(this, 540, 1110, 'Try again', () => this.scene.start('Level', { index: this.index }), { w: 560 }).setDepth(6002));
    layer.push(button(this, 540, 1250, 'Back to map', () => { music.start(true); this.scene.start('Map'); }, { w: 560, fill: 0xffffff }).setDepth(6002));
  }

  undoTray(n) {
    this.usedUndo = true;
    this.updateStarIndicator();
    const back = this.traySlots.filter(Boolean).sort((a, b) => b.trayOrder - a.trayOrder).slice(0, n);
    for (const it of back) {
      this.traySlots[this.traySlots.indexOf(it)] = null;
      it.state = 'room';
      it.blocked = undefined;
      it.z = ++this.maxZ;
      this.applyDepth(it);
      this.tweens.add({
        targets: it.sprite,
        x: it.home.x,
        y: it.home.y,
        scale: it.baseScale,
        angle: it.homeAngle,
        duration: 380,
        ease: 'Back.Out',
        onComplete: () => {
          it.sprite.setInteractive({ useHandCursor: true });
          it.shadow = this.track(this.add.ellipse(it.home.x, it.home.y + it.size * 0.36, it.size * 0.7, it.size * 0.16, 0x2b1d14, 0.22).setDepth(9));
          this.refreshBlocked();
        },
      });
    }
    this.time.delayedCall(400, () => this.compactTray());
    sfx.whoosh();
  }

  // ---------------------------------------------------------------- twists
  openSpot(spot) {
    if (spot.opened || this.finished || this.trayFullOpen) return;
    spot.opened = true;
    this.hideTutorial();
    this.tweens.killTweensOf(spot.sprite);
    spot.sprite.disableInteractive();
    this.tweens.add({ targets: spot.sprite, angle: { from: -8, to: 8 }, yoyo: true, repeat: 1, duration: 80, onComplete: () => spot.sprite.setAngle(0).setAlpha(0.75) });
    const found = this.items.filter((i) => i.meta.hidden === spot.meta.id && i.state === 'hidden');
    found.forEach((it, n) => {
      const to = {
        x: Phaser.Math.Clamp(spot.sprite.x + (n - (found.length - 1) / 2) * 130, 80, 1000),
        y: Phaser.Math.Clamp(spot.sprite.y - 100, ROOM_Y + 80, ROOM_Y + ROOM_H - 80),
      };
      it.home = to;
      it.z = ++this.maxZ;
      it.sprite.setVisible(true).setScale(0).setPosition(spot.sprite.x, spot.sprite.y);
      this.applyDepth(it);
      this.time.delayedCall(120 + n * 120, () => {
        sfx.pop();
        this.tweens.add({
          targets: it.sprite,
          x: to.x,
          y: to.y,
          scale: it.baseScale,
          duration: 420,
          ease: 'Back.Out',
          onComplete: () => {
            it.state = 'room';
            this.refreshBlocked();
            this.updateHiddenBadge();
          },
        });
        if (it.dustSprite) this.tweens.add({ targets: it.dustSprite.setVisible(true), x: to.x, y: to.y, duration: 420 });
      });
    });
    haptics.light();
  }

  updateHiddenBadge() {
    const left = this.items.filter((i) => i.state === 'hidden' && !this.spots.find((s) => s.meta.id === i.meta.hidden && s.opened)).length;
    if (this.hiddenBadge) this.hiddenBadge.destroy();
    this.hiddenBadge = null;
    if (!left) return;
    const c = this.track(this.add.container(150, ROOM_Y + 50).setDepth(2500));
    c.add(roundedRect(this, 0, 0, 240, 64, 32, 0xffffff, PALETTE.ink, 4));
    c.add(this.add.text(0, 0, `${left} hidden`, textStyle(34)).setOrigin(0.5));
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
        const puff = this.add.image(it.sprite.x + Phaser.Math.Between(-50, 50), it.sprite.y + Phaser.Math.Between(-50, 50), 'ui_puff').setDepth(1600).setScale(0.6);
        this.tweens.add({ targets: puff, scale: 1.3, alpha: 0, y: puff.y - 40, duration: 450, onComplete: () => puff.destroy() });
      }
    }
    if (it.dust <= 0) this.cleanItem(it);
  }

  cleanItem(it) {
    this.rubbing = null;
    it.dust = 0;
    if (it.dustSprite) it.dustSprite.destroy();
    it.dustSprite = null;
    this.sparkle(it.sprite.x, it.sprite.y, 8);
    sfx.pop();
    haptics.light();
  }

  // ---------------------------------------------------------------- hints & tutorial
  showHint() {
    if (this.finished || this.trayFullOpen) return;
    sfx.tap();
    const free = this.items.filter((i) => i.state === 'room' && !i.blocked);
    let target = free.find((i) => !i.dust && this.openBoxFor(i.meta.box));
    let message = null;
    if (!target) {
      const spot = this.spots.find((s) => !s.opened);
      const dusty = free.find((i) => i.dust > 0 && this.openBoxFor(i.meta.box));
      if (dusty) {
        target = dusty;
        message = 'Rub this one clean, then tap it!';
      } else if (spot) {
        target = spot;
        message = 'Something is hiding here!';
      } else {
        target = free.find((i) => !i.dust && this.boxQueue.some((b) => b.kind === i.meta.box)) || free.find((i) => !i.dust);
        if (target) message = 'No box for this yet. It can wait in the tray.';
      }
    }
    if (!target) return;
    if (!this.usedHint) {
      this.usedHint = true;
      this.updateStarIndicator();
    }
    const t = target.sprite;
    const ring = this.add.circle(t.x, t.y, 100, PALETTE.sunny, 0).setStrokeStyle(10, PALETTE.sunny).setDepth(2900);
    this.tweens.add({ targets: ring, scale: { from: 0.7, to: 1.15 }, alpha: { from: 1, to: 0 }, repeat: 2, duration: 600, onComplete: () => ring.destroy() });
    if (message) bubble(this, 540, ROOM_Y + 90, message, { duration: 2200 });
  }

  playIntro(area) {
    const cat = this.add.image(1180, ROOM_Y + ROOM_H - 130, 'kitten_guilty').setDisplaySize(240, 240).setDepth(2000);
    this.tweens.add({
      targets: cat,
      x: 950,
      duration: 500,
      ease: 'Back.Out',
      onComplete: () => {
        sfx.meow();
        this.tweens.add({ targets: cat, y: cat.y - 80, x: 1240, delay: 1100, duration: 500, ease: 'Quad.In', onComplete: () => cat.destroy() });
      },
    });
    this.time.delayedCall(450, () => bubble(this, 540, ROOM_Y + 90, area.tip, { duration: 3800 }));
    if (this.lvl.tutorial) this.time.delayedCall(1800, () => this.showTutorial());
  }

  showTutorial() {
    if (this.tutorialDone) return;
    const it = this.items.filter((i) => i.state === 'room' && !i.blocked).sort((a, b) => b.z - a.z)[0];
    if (!it) return;
    const hand = this.add.image(it.sprite.x + 20, it.sprite.y + 30, 'ui_hand').setDisplaySize(110, 138).setDepth(3500).setOrigin(0.3, 0.05);
    this.tutorialHand = hand;
    this.tweens.add({ targets: hand, y: hand.y - 24, scale: hand.scale * 0.9, yoyo: true, repeat: -1, duration: 420, ease: 'Sine.InOut' });
  }

  hideTutorial() {
    this.tutorialDone = true;
    if (this.tutorialHand) this.tutorialHand.destroy();
    this.tutorialHand = null;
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
        y: y + Phaser.Math.Between(60, 240),
        angle: Phaser.Math.Between(-360, 360),
        duration: 600,
        ease: 'Quad.Out',
        onComplete: () => this.tweens.add({ targets: c, alpha: 0, duration: 400, onComplete: () => c.destroy() }),
      });
    }
  }

  // ---------------------------------------------------------------- completion
  checkAreaDone() {
    if (this.finished || this.areaDoneFired) return;
    if (this.items.some((i) => i.state !== 'placed')) return;
    this.areaDoneFired = true;
    this.time.delayedCall(700, () => this.areaDone());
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
          this.traySlots = this.traySlots.map(() => null);
          this.areaIdx++;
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
    const cat = this.add.image(540, ROOM_Y + ROOM_H + 40, 'kitten_happy').setDisplaySize(300, 300).setDepth(2000);
    this.tweens.add({ targets: cat, y: ROOM_Y + ROOM_H - 200, duration: 600, ease: 'Back.Out' });
    this.time.delayedCall(300, () => this.confetti(540, ROOM_Y + 300));
    this.time.delayedCall(1500, () => {
      this.scene.launch('Complete', { index: this.index, stars: this.projectedStars(), peakTray: this.peakTray, usedHelp: this.usedHint || this.usedUndo });
    });
  }
}
