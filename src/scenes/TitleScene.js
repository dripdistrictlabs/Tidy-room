import Phaser from 'phaser';
import { HEX, PALETTE, textStyle } from '../config.js';
import { button } from '../ui.js';
import { music, sfx } from '../systems/audio.js';
import { save } from '../systems/save.js';

export default class TitleScene extends Phaser.Scene {
  constructor() {
    super('Title');
  }

  create() {
    this.add.rectangle(540, 960, 1080, 1920, PALETTE.peach);
    this.add.circle(540, 1500, 700, PALETTE.cream);
    const title = this.add.text(540, 380, 'Tidy Room', textStyle(150, HEX.ink)).setOrigin(0.5);
    const dd = this.add.text(540, 520, 'DD', textStyle(110, HEX.coral, { stroke: HEX.ink, strokeThickness: 10 })).setOrigin(0.5);
    this.tweens.add({ targets: [title, dd], y: '+=12', yoyo: true, repeat: -1, duration: 1600, ease: 'Sine.InOut' });

    // Tumble asleep in a box.
    const box = this.add.image(540, 1060, 'box').setDisplaySize(440, 400);
    const cat = this.add.image(540, 880, 'kitten_sleep').setDisplaySize(330, 220);
    if (save.totalStars() >= 25) this.add.image(500, 930, 'bowtie').setDisplaySize(90, 52);
    this.tweens.add({ targets: cat, scaleY: cat.scaleY * 1.03, yoyo: true, repeat: -1, duration: 1400, ease: 'Sine.InOut' });
    box.setDepth(1);
    cat.setDepth(0);

    this.add.text(540, 1290, 'Help Tumble tidy up the house', textStyle(46, HEX.ink)).setOrigin(0.5);

    button(this, 540, 1520, 'Play', () => {
      sfx.unlock();
      music.start(true);
      this.scene.start('Map');
    }, { w: 460, h: 150, size: 72 });
  }
}
