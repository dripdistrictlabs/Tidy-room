import Phaser from 'phaser';
import { HEX, PALETTE, textStyle } from '../config.js';
import { LEVELS } from '../levels/index.js';
import { save } from '../systems/save.js';
import { roundedRect, starRow } from '../ui.js';
import { sfx } from '../systems/audio.js';

// A cutaway house: one tile per room. Finishing a room unlocks the next one.
export default class MapScene extends Phaser.Scene {
  constructor() {
    super('Map');
  }

  create() {
    this.add.rectangle(540, 960, 1080, 1920, PALETTE.sky);
    // Ground and house body.
    this.add.rectangle(540, 1850, 1080, 200, PALETTE.sage);
    const roof = this.add.graphics();
    roof.fillStyle(PALETTE.coral, 1).lineStyle(8, PALETTE.ink, 1);
    roof.fillTriangle(540, 170, 40, 440, 1040, 440).strokeTriangle(540, 170, 40, 440, 1040, 440);
    roundedRect(this, 540, 1110, 980, 1340, 30, PALETTE.cream);

    const total = save.totalStars();
    this.add.image(400, 330, 'ui_star').setDisplaySize(84, 84);
    this.add.text(450, 330, `${total} / ${LEVELS.length * 3}`, textStyle(56)).setOrigin(0, 0.5);

    const gear = this.add.image(980, 90, 'ui_gear').setDisplaySize(100, 100).setInteractive({ useHandCursor: true });
    gear.on('pointerup', () => {
      sfx.tap();
      this.scene.pause();
      this.scene.launch('Settings', { from: 'Map' });
    });
    const home = this.add.text(70, 90, '‹ Title', textStyle(46)).setOrigin(0, 0.5).setInteractive({ useHandCursor: true });
    home.on('pointerup', () => this.scene.start('Title'));

    const cols = 3, tw = 300, th = 290, gx = 320, gy = 315;
    const startY = 620;
    let current = LEVELS.findIndex((l) => !save.starsFor(l.id));
    if (current < 0) current = LEVELS.length - 1;

    LEVELS.forEach((lvl, i) => {
      const row = Math.floor(i / cols);
      const inRow = Math.min(cols, LEVELS.length - row * cols);
      const col = i % cols;
      const x = 540 + (col - (inRow - 1) / 2) * gx;
      const y = startY + row * gy;
      const unlocked = save.isUnlocked(LEVELS, i);
      const wall = (lvl.areas ? lvl.areas[0] : lvl).wall;
      const c = this.add.container(x, y);
      const fill = unlocked ? Phaser.Display.Color.HexStringToColor(wall).color : 0xe8ddd0;
      c.add(roundedRect(this, 0, 0, tw, th, 28, fill));
      // Mini floor strip
      c.add(this.add.rectangle(0, th / 2 - 40, tw - 12, 60, unlocked ? PALETTE.oak : 0xd8ccbd).setAlpha(0.9));
      c.add(this.add.text(-tw / 2 + 22, -th / 2 + 16, String(i + 1), textStyle(52)).setOrigin(0, 0));
      c.add(this.add.text(0, -10, lvl.short || lvl.name, textStyle(34, HEX.ink, { align: 'center', wordWrap: { width: tw - 30 } })).setOrigin(0.5));
      if (unlocked) {
        c.add(starRow(this, 0, th / 2 - 42, save.starsFor(lvl.id), { size: 56, gap: 66 }));
        c.setSize(tw, th).setInteractive({ useHandCursor: true });
        c.on('pointerdown', () => this.tweens.add({ targets: c, scale: 0.95, duration: 70 }));
        c.on('pointerout', () => this.tweens.add({ targets: c, scale: 1, duration: 80 }));
        c.on('pointerup', () => {
          sfx.tap();
          this.scene.start('Level', { index: i });
        });
      } else {
        c.add(this.add.image(0, th / 2 - 50, 'ui_lock').setDisplaySize(60, 70));
      }
      if (i === current) {
        const cat = this.add.image(x + tw / 2 - 40, y - th / 2 + 10, 'kitten_happy').setDisplaySize(130, 130).setDepth(10);
        this.tweens.add({ targets: cat, y: cat.y - 14, yoyo: true, repeat: -1, duration: 700, ease: 'Sine.InOut' });
      }
    });
  }
}
