import Phaser from 'phaser';
import { textStyle } from '../config.js';
import { button, dim, panel, toggle } from '../ui.js';
import { save } from '../systems/save.js';
import { music } from '../systems/audio.js';

// Overlay used from the map and from inside a level (pause menu).
export default class SettingsScene extends Phaser.Scene {
  constructor() {
    super('Settings');
  }

  create({ from, inLevel = false, onRestart = null, onMap = null }) {
    dim(this);
    const h = inLevel ? 1180 : 940;
    const p = panel(this, 540, 960, 860, h);
    const top = 960 - h / 2;
    this.add.text(540, top + 90, inLevel ? 'Paused' : 'Settings', textStyle(70)).setOrigin(0.5);
    const s = save.settings;
    toggle(this, 520, top + 230, 'Sound', s.sound, (v) => save.setSetting('sound', v));
    toggle(this, 520, top + 350, 'Music', s.music, (v) => {
      save.setSetting('music', v);
      if (v) music.start(!inLevel);
      else music.stop();
    });
    toggle(this, 520, top + 470, 'Haptics', s.haptics, (v) => save.setSetting('haptics', v));
    toggle(this, 520, top + 590, 'Less motion', s.reducedMotion, (v) => save.setSetting('reducedMotion', v));
    const close = () => {
      this.scene.stop();
      this.scene.resume(from);
    };
    if (inLevel) {
      button(this, 540, top + 750, 'Restart room', () => { this.scene.stop(); onRestart && onRestart(); }, { w: 560, fill: 0xffffff });
      button(this, 540, top + 900, 'Back to map', () => { this.scene.stop(); onMap && onMap(); }, { w: 560, fill: 0xffffff });
      button(this, 540, top + 1050, 'Resume', close, { w: 560 });
    } else {
      button(this, 540, top + 780, 'Done', close, { w: 460 });
    }
    void p;
  }
}
