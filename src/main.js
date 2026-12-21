import Phaser from 'phaser';
import { W, H, PALETTE } from './config.js';
import BootScene from './scenes/BootScene.js';
import TitleScene from './scenes/TitleScene.js';
import MapScene from './scenes/MapScene.js';
import LevelScene from './scenes/LevelScene.js';
import CompleteScene from './scenes/CompleteScene.js';
import SettingsScene from './scenes/SettingsScene.js';

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: W,
  height: H,
  backgroundColor: PALETTE.cream,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  input: { activePointers: 2 },
  render: { antialias: true, roundPixels: false },
  scene: [BootScene, TitleScene, MapScene, LevelScene, CompleteScene, SettingsScene],
});

// Handy for testing in the browser console.
window.__tidy = game;
