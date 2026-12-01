import Phaser from 'phaser';
import type { EmpRuntime } from '@/lib/simulation-engine';
import type { EmployeeProfile } from '@/lib/employees';
import { STATUS_META } from '@/lib/status';
import { FONT_MONO, OVERLAY_DEPTH, SPRITE_SCALE } from '../config';
import { pickFrame } from '../animations/spriteFrames';

/** Representasi visual satu karyawan di scene Phaser. Hanya membaca runtime engine. */
export class CharacterView {
  readonly id: string;
  private scene: Phaser.Scene;
  private container: Phaser.GameObjects.Container;
  private sprite: Phaser.GameObjects.Sprite;
  private ring: Phaser.GameObjects.Ellipse;
  private nameText: Phaser.GameObjects.Text;
  private badgeG: Phaser.GameObjects.Graphics;
  private badgeT: Phaser.GameObjects.Text;
  private bubbleG: Phaser.GameObjects.Graphics;
  private bubbleT: Phaser.GameObjects.Text;
  private seed: number;
  private lastFrame = '';
  private lastBadge = '';
  private lastBubble = '';

  constructor(scene: Phaser.Scene, profile: EmployeeProfile, textureKey: string, seed: number, onClick: (id: string) => void) {
    this.scene = scene;
    this.id = profile.id;
    this.seed = seed;
    const accent = Phaser.Display.Color.HexStringToColor(profile.accent).color;

    const shadow = scene.add.ellipse(0, -2, 26, 9, 0x000000, 0.28);
    this.ring = scene.add.ellipse(0, -2, 40, 14).setStrokeStyle(2, accent, 1).setVisible(false);
    this.sprite = scene.add.sprite(0, 0, textureKey, 'walk_down_0').setOrigin(0.5, 1).setScale(SPRITE_SCALE);
    this.sprite.setInteractive({ useHandCursor: true });
    this.sprite.on('pointerup', () => onClick(this.id));
    this.container = scene.add.container(0, 0, [this.ring, shadow, this.sprite]);

    const textStyle = { fontFamily: FONT_MONO, resolution: 3 };
    this.nameText = scene.add
      .text(0, 0, profile.nickname, { ...textStyle, fontSize: '10px', color: '#f8fafc', stroke: '#0b1020', strokeThickness: 3 })
      .setOrigin(0.5, 0)
      .setDepth(OVERLAY_DEPTH - 1);
    this.badgeG = scene.add.graphics().setDepth(OVERLAY_DEPTH);
    this.badgeT = scene.add
      .text(0, 0, '', { ...textStyle, fontSize: '9px', color: '#f8fafc', fontStyle: 'bold' })
      .setOrigin(0.5)
      .setDepth(OVERLAY_DEPTH + 1);
    this.bubbleG = scene.add.graphics().setDepth(OVERLAY_DEPTH + 2);
    this.bubbleT = scene.add
      .text(0, 0, '', { ...textStyle, fontSize: '10px', color: '#111827', align: 'center', wordWrap: { width: 140 } })
      .setOrigin(0.5, 1)
      .setDepth(OVERLAY_DEPTH + 3);
  }

  update(rt: EmpRuntime, t: number, selected: boolean): void {
    const { frame, hop } = pickFrame(rt, t, this.seed);
    if (frame !== this.lastFrame) {
      this.sprite.setFrame(frame);
      this.lastFrame = frame;
    }
    const x = Math.round(rt.x);
    const y = Math.round(rt.y);
    this.container.setPosition(x, y);
    this.container.setDepth(y);
    this.sprite.y = Math.round(hop);
    this.ring.setVisible(selected);
    this.nameText.setPosition(x, y + 3);

    // Badge status
    const meta = STATUS_META[rt.status];
    let label = meta.label;
    if (rt.status === 'working' && rt.taskDuration > 0) {
      label += ` ${Math.min(99, Math.floor((rt.taskElapsed / rt.taskDuration) * 100))}%`;
    }
    if (label !== this.lastBadge) {
      this.lastBadge = label;
      this.badgeT.setText(label);
      const w = this.badgeT.width + 18;
      this.badgeG.clear();
      this.badgeG.fillStyle(0x0b1020, 0.88);
      this.badgeG.fillRoundedRect(-w / 2, -8, w, 16, 6);
      this.badgeG.fillStyle(meta.hex, 1);
      this.badgeG.fillCircle(-w / 2 + 8, 0, 3);
      this.badgeT.setX(0);
    }
    const by = y - 62;
    this.badgeG.setPosition(x, by);
    this.badgeT.setPosition(x + 6, by);

    // Speech bubble
    const text = rt.bubble ? rt.bubble.text : '';
    if (text !== this.lastBubble) {
      this.lastBubble = text;
      this.bubbleG.clear();
      this.bubbleT.setText(text);
      if (text) {
        const w = this.bubbleT.width + 14;
        const h = this.bubbleT.height + 10;
        this.bubbleG.fillStyle(0xf8fafc, 0.97);
        this.bubbleG.fillRoundedRect(-w / 2, -h, w, h, 6);
        this.bubbleG.fillTriangle(-5, 0, 5, 0, 0, 7);
      }
    }
    this.bubbleG.setVisible(!!text);
    this.bubbleT.setVisible(!!text);
    if (text) {
      this.bubbleG.setPosition(x, y - 80);
      this.bubbleT.setPosition(x, y - 85);
    }
  }

  destroy(): void {
    this.container.destroy();
    this.nameText.destroy();
    this.badgeG.destroy();
    this.badgeT.destroy();
    this.bubbleG.destroy();
    this.bubbleT.destroy();
    void this.scene;
  }
}
