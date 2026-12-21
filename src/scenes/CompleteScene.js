import Phaser from 'phaser';
import { HEX, textStyle } from '../config.js';
import { LEVELS } from '../levels/index.js';
import { button, dim, panel } from '../ui.js';
import { save } from '../systems/save.js';
import { sfx, music } from '../systems/audio.js';
import { haptics } from '../systems/haptics.js';

// Overlay shown when a room is tidy: stars land one by one, then Replay / Continue.
export default class CompleteScene extends Phaser.Scene {
  constructor() {
    super('Complete');
  }

  create({ index, stars, peakTray = 0, usedHelp = false }) {
    const lvl = LEVELS[index];
    const finale = !!lvl.finale;
    const improved = save.recordStars(lvl.id, stars);
    dim(this, 0.35);
    const h = finale ? 1120 : 900;
    panel(this, 540, 1000, 900, h);
    const top = 1000 - h / 2;
    this.add.text(540, top + 90, finale ? 'Party time!' : 'Room tidy!', textStyle(80)).setOrigin(0.5);
    this.add.text(540, top + 170, lvl.name, textStyle(44, HEX.ink)).setOrigin(0.5).setAlpha(0.75);

    for (let i = 0; i < 3; i++) {
      const x = 540 + (i - 1) * 200;
      this.add.image(x, top + 340, 'ui_starEmpty').setDisplaySize(170, 170);
      if (i < stars) {
        const s = this.add.image(x, top + 340, 'ui_star').setDisplaySize(170, 170).setScale(0).setAngle(-30);
        this.tweens.add({
          targets: s, scale: 170 / 200, angle: 0, delay: 350 + i * 380, duration: 380, ease: 'Back.Out',
          onStart: () => { sfx.star(i); haptics.light(); },
        });
      }
    }
    const note = usedHelp ? 'Used a hint or undo (max 2 stars)' : peakTray === 0 ? 'Perfect: the tray stayed empty!' : `Tray peak: ${peakTray} of 7 slots`;
    this.add.text(540, top + 500, note, textStyle(40, HEX.ink)).setOrigin(0.5).setAlpha(0.8);
    void improved;

    if (finale) {
      const total = save.totalStars();
      this.add.text(540, top + 590, `Whole house: ${total} / ${LEVELS.length * 3} stars`, textStyle(46)).setOrigin(0.5);
      const cat = this.add.image(540, top + 760, 'kitten_happy').setDisplaySize(220, 220);
      if (total >= 25) {
        this.add.image(540, top + 830, 'bowtie').setDisplaySize(110, 64);
        this.add.text(540, top + 900, 'Tumble earned a party bow tie!', textStyle(40, HEX.coral)).setOrigin(0.5);
      } else {
        this.add.text(540, top + 900, `Get 25 stars to win Tumble a bow tie`, textStyle(36, HEX.ink)).setOrigin(0.5).setAlpha(0.8);
      }
      this.tweens.add({ targets: cat, angle: { from: -6, to: 6 }, yoyo: true, repeat: -1, duration: 400 });
    }

    const by = top + h - 120;
    button(this, 330, by, 'Replay', () => {
      this.scene.stop();
      this.scene.stop('Level');
      this.scene.start('Level', { index });
    }, { w: 340, fill: 0xffffff });
    const nextLabel = finale || index === LEVELS.length - 1 ? 'Map' : 'Continue';
    button(this, 750, by, nextLabel, () => {
      this.scene.stop();
      this.scene.stop('Level');
      music.start(true);
      this.scene.start('Map');
    }, { w: 380 });
  }
}
