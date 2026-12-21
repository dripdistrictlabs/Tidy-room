// Small reusable UI pieces: rounded buttons, panels, toggles.
import Phaser from 'phaser';
import { HEX, PALETTE, textStyle } from './config.js';
import { sfx } from './systems/audio.js';
import { haptics } from './systems/haptics.js';

export function roundedRect(scene, x, y, w, h, r, fill, stroke = PALETTE.ink, lineW = 6) {
  const g = scene.add.graphics();
  g.fillStyle(fill, 1);
  g.fillRoundedRect(x - w / 2, y - h / 2, w, h, r);
  if (stroke !== null) {
    g.lineStyle(lineW, stroke, 1);
    g.strokeRoundedRect(x - w / 2, y - h / 2, w, h, r);
  }
  return g;
}

export function button(scene, x, y, label, onClick, { w = 360, h = 120, fill = PALETTE.sunny, size = 52, icon = null } = {}) {
  const c = scene.add.container(x, y);
  const shadow = roundedRect(scene, 0, 10, w, h, h / 2.4, 0x000000, null);
  shadow.setAlpha(0.12);
  const bg = roundedRect(scene, 0, 0, w, h, h / 2.4, fill);
  c.add([shadow, bg]);
  if (icon) {
    const img = scene.add.image(0, 0, icon).setDisplaySize(h * 0.62, h * 0.62);
    c.add(img);
  }
  if (label) c.add(scene.add.text(0, 0, label, textStyle(size)).setOrigin(0.5));
  c.setSize(w, h);
  c.setInteractive({ useHandCursor: true });
  c.on('pointerdown', () => scene.tweens.add({ targets: c, scale: 0.94, duration: 70 }));
  c.on('pointerout', () => scene.tweens.add({ targets: c, scale: 1, duration: 90 }));
  c.on('pointerup', () => {
    scene.tweens.add({ targets: c, scale: 1, duration: 90 });
    sfx.tap();
    haptics.light();
    onClick();
  });
  return c;
}

export function panel(scene, x, y, w, h) {
  const c = scene.add.container(x, y);
  const shadow = roundedRect(scene, 0, 14, w, h, 48, 0x000000, null).setAlpha(0.15);
  c.add([shadow, roundedRect(scene, 0, 0, w, h, 48, PALETTE.cream)]);
  return c;
}

export function dim(scene, alpha = 0.45) {
  const r = scene.add.rectangle(540, 960, 1080, 1920, PALETTE.ink, alpha).setInteractive();
  return r;
}

export function bubble(scene, x, y, text, { width = 760, size = 40, duration = 3200 } = {}) {
  const t = scene.add.text(0, 0, text, textStyle(size, HEX.ink, { align: 'center', wordWrap: { width: width - 60 } })).setOrigin(0.5);
  const w = Math.min(width, t.width + 70);
  const h = t.height + 50;
  const c = scene.add.container(x, y, [roundedRect(scene, 0, 0, w, h, 34, 0xffffff, PALETTE.ink, 5), t]);
  c.setDepth(5000).setScale(0.6).setAlpha(0);
  scene.tweens.add({ targets: c, scale: 1, alpha: 1, duration: 220, ease: 'Back.Out' });
  if (duration > 0) {
    scene.time.delayedCall(duration, () => scene.tweens.add({ targets: c, alpha: 0, y: y - 30, duration: 300, onComplete: () => c.destroy() }));
  }
  return c;
}

export function toggle(scene, x, y, label, value, onChange) {
  const c = scene.add.container(x, y);
  c.add(scene.add.text(-300, 0, label, textStyle(48)).setOrigin(0, 0.5));
  const track = scene.add.graphics();
  const knob = scene.add.circle(0, 0, 34, 0xffffff).setStrokeStyle(5, PALETTE.ink);
  let v = value;
  const draw = () => {
    track.clear();
    track.fillStyle(v ? PALETTE.mint : 0xe5d8c6, 1);
    track.fillRoundedRect(180, -42, 160, 84, 42);
    track.lineStyle(5, PALETTE.ink, 1);
    track.strokeRoundedRect(180, -42, 160, 84, 42);
    knob.x = v ? 298 : 222;
  };
  draw();
  c.add([track, knob]);
  const hit = scene.add.rectangle(260, 0, 180, 100, 0, 0).setInteractive({ useHandCursor: true });
  hit.on('pointerup', () => {
    v = !v;
    draw();
    sfx.tap();
    onChange(v);
  });
  c.add(hit);
  return c;
}

export function starRow(scene, x, y, count, { size = 70, gap = 80, of = 3 } = {}) {
  const c = scene.add.container(x, y);
  for (let i = 0; i < of; i++) {
    const s = scene.add.image((i - (of - 1) / 2) * gap, 0, i < count ? 'ui_star' : 'ui_starEmpty').setDisplaySize(size, size);
    c.add(s);
  }
  return c;
}

export const rand = Phaser.Math.Between;
