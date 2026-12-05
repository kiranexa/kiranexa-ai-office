import Phaser from 'phaser';
import { OfficeScene } from './scenes/OfficeScene';

/** Membuat instance Phaser yang terisolasi dari lifecycle React. Panggil game.destroy(true) saat unmount. */
export function createOfficeGame(parent: HTMLElement): Phaser.Game {
  return new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    backgroundColor: '#0b1020',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: Math.max(parent.clientWidth, 320),
      height: Math.max(parent.clientHeight, 240),
    },
    scene: [OfficeScene],
    render: { antialias: true, roundPixels: false },
    fps: { target: 60 },
    audio: { noAudio: true },
    disableContextMenu: true,
    input: { mouse: { preventDefaultWheel: true } },
  });
}
