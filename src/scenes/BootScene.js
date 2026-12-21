import Phaser from 'phaser';
import { textStyle } from '../config.js';
import { buildArt } from '../art/loadArt.js';
import { loadSave } from '../systems/save.js';
import { LEVELS } from '../levels/index.js';

export default class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  create() {
    const label = this.add.text(540, 960, 'Tidying up...', textStyle(56)).setOrigin(0.5);
    this.tweens.add({ targets: label, alpha: 0.4, yoyo: true, repeat: -1, duration: 600 });
    Promise.all([loadSave(), buildArt(this, LEVELS)]).then(() => {
      const params = new URLSearchParams(window.location.search);
      const lvl = params.get('level');
      if (lvl) this.scene.start('Level', { index: Math.max(0, Math.min(LEVELS.length - 1, Number(lvl) - 1)) });
      else this.scene.start('Title');
    });
  }
}
