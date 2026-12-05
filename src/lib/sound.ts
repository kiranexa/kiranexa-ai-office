export type SoundKind = 'done' | 'click' | 'meeting' | 'start';

let ctx: AudioContext | null = null;

const SEQUENCES: Record<SoundKind, Array<{ f: number; d: number; t: number }>> = {
  done: [
    { f: 523, d: 0.12, t: 0 },
    { f: 659, d: 0.12, t: 0.12 },
    { f: 784, d: 0.22, t: 0.24 },
  ],
  click: [{ f: 660, d: 0.05, t: 0 }],
  meeting: [
    { f: 440, d: 0.14, t: 0 },
    { f: 440, d: 0.14, t: 0.2 },
  ],
  start: [
    { f: 392, d: 0.1, t: 0 },
    { f: 494, d: 0.14, t: 0.1 },
  ],
};

/** Efek suara sintetis (WebAudio) - tidak memakai file audio sehingga bebas hak cipta. */
export function playSound(kind: SoundKind): void {
  try {
    if (typeof window === 'undefined') return;
    const AC =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    if (!ctx) ctx = new AC();
    if (ctx.state === 'suspended') void ctx.resume();
    const t0 = ctx.currentTime;
    for (const n of SEQUENCES[kind]) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.value = n.f;
      gain.gain.setValueAtTime(0.0001, t0 + n.t);
      gain.gain.exponentialRampToValueAtTime(0.05, t0 + n.t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + n.t + n.d);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0 + n.t);
      osc.stop(t0 + n.t + n.d + 0.02);
    }
  } catch {
    /* audio tidak tersedia - abaikan */
  }
}
