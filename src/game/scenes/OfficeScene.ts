import Phaser from 'phaser';
import {
  CORRIDOR_Y,
  FURNITURE,
  ROOMS,
  ROOM_BY_ID,
  WORKSTATIONS,
  WORLD_H,
  WORLD_W,
  furnitureDepth,
  furnitureKey,
} from '@/lib/office-layout';
import { EMPLOYEE_PROFILES } from '@/lib/employees';
import { playSound } from '@/lib/sound';
import { engine, useSimulationStore, type FocusRequest } from '@/store/simulation-store';
import { registerCharacterTextures } from '../characters/registerTextures';
import { CharacterView } from '../characters/CharacterView';
import { FONT_MONO, MAX_ZOOM } from '../config';
import { MONITOR_H, MONITOR_W, drawBackground, drawFurniture, drawMonitor, type MonitorMode } from './officeArt';

type DrawFn = (ctx: CanvasRenderingContext2D) => void;

export class OfficeScene extends Phaser.Scene {
  private zoomLevel = 1;
  private cx = WORLD_W / 2;
  private cy = WORLD_H / 2;
  private lastFit = 1;
  private views: CharacterView[] = [];
  private monitors: Array<{ img: Phaser.GameObjects.Image; empId: string; key: string }> = [];
  private meetingScreen: { img: Phaser.GameObjects.Image; on: string; off: string; isOn: boolean } | null = null;
  private dragging = false;
  private dragStart = { x: 0, y: 0 };
  private lastPan = { x: 0, y: 0 };
  private pinchDist = 0;
  private focusTween: Phaser.Tweens.Tween | null = null;

  constructor() {
    super({ key: 'OfficeScene' });
  }

  create(): void {
    this.cameras.main.setBackgroundColor('#0b1020');
    this.buildTextures();
    this.buildWorld();
    this.buildCharacters();
    this.setupCamera();
    this.setupInput();
    this.scale.on('resize', this.onResize, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off('resize', this.onResize, this);
      this.focusTween?.stop();
    });
  }

  /* ----------------------------- Build ------------------------------ */

  private makeCanvas(key: string, w: number, h: number, draw: DrawFn): void {
    if (this.textures.exists(key)) return;
    const tex = this.textures.createCanvas(key, w, h);
    if (!tex) return;
    draw(tex.getContext());
    tex.refresh();
    tex.setFilter(Phaser.Textures.FilterMode.NEAREST);
  }

  private buildTextures(): void {
    this.makeCanvas('bg', WORLD_W, WORLD_H, (ctx) => drawBackground(ctx));
    for (const f of FURNITURE) {
      this.makeCanvas(furnitureKey(f), f.w, f.h, (ctx) => drawFurniture(ctx, f.type, f.w, f.h));
      if (f.tag === 'meeting_screen') {
        this.makeCanvas(`screen_off_${f.w}x${f.h}`, f.w, f.h, (ctx) => drawFurniture(ctx, 'screen_off', f.w, f.h));
      }
    }
    const modes: MonitorMode[] = ['off', 'idle', 'a', 'b'];
    for (const m of modes) this.makeCanvas(`pc_${m}`, MONITOR_W, MONITOR_H, (ctx) => drawMonitor(ctx, m));
    for (const p of EMPLOYEE_PROFILES) registerCharacterTextures(this, p.id, p.sprite);
  }

  private buildWorld(): void {
    this.add.image(0, 0, 'bg').setOrigin(0, 0).setDepth(-10);

    for (const f of FURNITURE) {
      const key = furnitureKey(f);
      const img = this.add.image(f.x, f.y, key).setOrigin(0, 0).setDepth(furnitureDepth(f));
      if (f.tag === 'meeting_screen') {
        const off = `screen_off_${f.w}x${f.h}`;
        img.setTexture(off);
        this.meetingScreen = { img, on: key, off, isOn: false };
      }
    }

    for (const ws of WORKSTATIONS) {
      const img = this.add.image(ws.monitor.x, ws.monitor.y, 'pc_off').setOrigin(0, 0).setDepth(ws.seat.y - 21);
      this.monitors.push({ img, empId: ws.employeeId, key: 'pc_off' });
    }

    const labelStyle = {
      fontFamily: FONT_MONO,
      fontSize: '11px',
      color: '#e2e8f0',
      fontStyle: 'bold',
      resolution: 3,
    };
    for (const r of ROOMS) {
      const t = this.add.text(r.x + r.w / 2, r.y + 9, r.name.toUpperCase(), labelStyle).setOrigin(0.5).setDepth(-3);
      const g = this.add.graphics().setDepth(-3.5);
      g.fillStyle(0x0f172a, 0.85);
      g.fillRoundedRect(t.x - t.width / 2 - 8, t.y - 8, t.width + 16, 16, 6);
    }
    this.add
      .text(WORLD_W / 2, CORRIDOR_Y, 'KIRANEXA AI OFFICE', {
        fontFamily: FONT_MONO,
        fontSize: '30px',
        color: '#ffffff',
        fontStyle: 'bold',
        resolution: 2,
      })
      .setOrigin(0.5)
      .setAlpha(0.1)
      .setDepth(-9);
  }

  private buildCharacters(): void {
    EMPLOYEE_PROFILES.forEach((p, i) => {
      const key = `char_${p.id}`;
      this.views.push(new CharacterView(this, p, key, i * 0.37, (id) => this.onCharacterClick(id)));
    });
  }

  private onCharacterClick(id: string): void {
    if (this.dragging) return;
    const st = useSimulationStore.getState();
    st.selectEmployee(id);
    if (st.settings.soundEnabled) playSound('click');
  }

  /* ----------------------------- Camera ------------------------------ */

  private fitZoom(): number {
    const cam = this.cameras.main;
    return Math.max(0.05, Math.min(cam.width / WORLD_W, cam.height / WORLD_H));
  }

  private setupCamera(): void {
    this.lastFit = this.fitZoom();
    this.zoomLevel = this.lastFit;
    this.cx = WORLD_W / 2;
    this.cy = WORLD_H / 2;
    this.applyCamera();
  }

  private applyCamera(): void {
    const cam = this.cameras.main;
    this.zoomLevel = Phaser.Math.Clamp(this.zoomLevel, this.fitZoom(), MAX_ZOOM);
    const vw = cam.width / this.zoomLevel;
    const vh = cam.height / this.zoomLevel;
    this.cx = vw >= WORLD_W ? WORLD_W / 2 : Phaser.Math.Clamp(this.cx, vw / 2, WORLD_W - vw / 2);
    this.cy = vh >= WORLD_H ? WORLD_H / 2 : Phaser.Math.Clamp(this.cy, vh / 2, WORLD_H - vh / 2);
    cam.setZoom(this.zoomLevel);
    cam.centerOn(this.cx, this.cy);
  }

  private onResize(): void {
    const fit = this.fitZoom();
    if (this.zoomLevel <= this.lastFit * 1.001) this.zoomLevel = fit;
    this.lastFit = fit;
    this.applyCamera();
  }

  private zoomAt(sx: number, sy: number, factor: number): void {
    const cam = this.cameras.main;
    const wx = this.cx + (sx - cam.width / 2) / this.zoomLevel;
    const wy = this.cy + (sy - cam.height / 2) / this.zoomLevel;
    const nz = Phaser.Math.Clamp(this.zoomLevel * factor, this.fitZoom(), MAX_ZOOM);
    this.zoomLevel = nz;
    this.cx = wx - (sx - cam.width / 2) / nz;
    this.cy = wy - (sy - cam.height / 2) / nz;
    this.applyCamera();
  }

  private focusOn(tx: number, ty: number, tz: number): void {
    this.focusTween?.stop();
    const from = { z: this.zoomLevel, x: this.cx, y: this.cy };
    const toZ = Phaser.Math.Clamp(tz, this.fitZoom(), MAX_ZOOM);
    this.focusTween = this.tweens.addCounter({
      from: 0,
      to: 1,
      duration: 650,
      ease: 'Sine.easeInOut',
      onUpdate: (tw) => {
        const t = Number(tw.getValue());
        this.zoomLevel = from.z + (toZ - from.z) * t;
        this.cx = from.x + (tx - from.x) * t;
        this.cy = from.y + (ty - from.y) * t;
        this.applyCamera();
      },
    });
  }

  private handleFocus(req: FocusRequest): void {
    const cam = this.cameras.main;
    if (req.kind === 'zoom') {
      if (req.id === 'in') this.zoomAt(cam.width / 2, cam.height / 2, 1.3);
      else if (req.id === 'out') this.zoomAt(cam.width / 2, cam.height / 2, 1 / 1.3);
      else this.focusOn(WORLD_W / 2, WORLD_H / 2, this.fitZoom());
    } else if (req.kind === 'room') {
      const r = ROOM_BY_ID[req.id as keyof typeof ROOM_BY_ID];
      if (!r) return;
      const z = Math.min(cam.width / (r.w + 80), cam.height / (r.h + 80));
      this.focusOn(r.x + r.w / 2, r.y + r.h / 2, z);
    } else {
      const rt = engine.getRuntime(req.id);
      if (!rt) return;
      useSimulationStore.getState().selectEmployee(req.id);
      this.focusOn(rt.x, rt.y - 20, Math.max(this.zoomLevel, 1.7));
    }
  }

  /* ------------------------------ Input ------------------------------ */

  private setupInput(): void {
    this.input.addPointer(1);
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      this.focusTween?.stop();
      this.focusTween = null;
      this.dragging = false;
      this.dragStart = { x: p.x, y: p.y };
      this.lastPan = { x: p.x, y: p.y };
    });
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => this.onPointerMove(p));
    this.input.on('pointerup', (_p: Phaser.Input.Pointer, over: Phaser.GameObjects.GameObject[]) => {
      if (!this.dragging && over.length === 0) useSimulationStore.getState().selectEmployee(null);
      this.pinchDist = 0;
    });
    this.input.on(
      'wheel',
      (pointer: Phaser.Input.Pointer, _over: unknown, _dx: number, dy: number) => {
        this.focusTween?.stop();
        this.zoomAt(pointer.x, pointer.y, dy > 0 ? 0.9 : 1.1);
      },
    );
  }

  private onPointerMove(p: Phaser.Input.Pointer): void {
    const p1 = this.input.pointer1;
    const p2 = this.input.pointer2;
    if (p1 && p2 && p1.isDown && p2.isDown) {
      const dist = Phaser.Math.Distance.Between(p1.x, p1.y, p2.x, p2.y);
      if (this.pinchDist > 0) this.zoomAt((p1.x + p2.x) / 2, (p1.y + p2.y) / 2, dist / this.pinchDist);
      this.pinchDist = dist;
      this.dragging = true;
      return;
    }
    this.pinchDist = 0;
    if (!p.isDown) return;
    if (!this.dragging && Phaser.Math.Distance.Between(p.x, p.y, this.dragStart.x, this.dragStart.y) > 6) {
      this.dragging = true;
    }
    if (this.dragging) {
      this.cx -= (p.x - this.lastPan.x) / this.zoomLevel;
      this.cy -= (p.y - this.lastPan.y) / this.zoomLevel;
      this.applyCamera();
    }
    this.lastPan = { x: p.x, y: p.y };
  }

  /* ------------------------------ Loop ------------------------------- */

  update(): void {
    const st = useSimulationStore.getState();
    if (st.focusRequest) {
      const req = st.focusRequest;
      st.consumeFocus();
      this.handleFocus(req);
    }
    const t = engine.simTime;
    for (const v of this.views) {
      const rt = engine.getRuntime(v.id);
      if (rt) v.update(rt, t, st.selectedEmployeeId === v.id);
    }
    for (const m of this.monitors) {
      const rt = engine.getRuntime(m.empId);
      let mode: MonitorMode = 'off';
      if (rt && rt.seated && rt.path.length === 0 && (rt.goal === 'desk' || rt.goal === 'task')) {
        mode = rt.status === 'working' ? (Math.floor(t / 350) % 2 === 0 ? 'a' : 'b') : 'idle';
      }
      const key = `pc_${mode}`;
      if (key !== m.key) {
        m.img.setTexture(key);
        m.key = key;
      }
    }
    if (this.meetingScreen) {
      const on = engine.meeting !== null;
      if (on !== this.meetingScreen.isOn) {
        this.meetingScreen.img.setTexture(on ? this.meetingScreen.on : this.meetingScreen.off);
        this.meetingScreen.isOn = on;
      }
    }
  }
}
