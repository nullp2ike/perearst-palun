// Heliefektid: kõik sünteesitud. Lühikesed ja vaiksed, et kordudes ei tüütaks.
import { getBuses } from './engine';
import { noiseSweep, play, tone } from './synth';

export type Sfx = 'click' | 'stamp' | 'paper' | 'door' | 'knock' | 'message' | 'good' | 'bad' | 'gift' | 'closing' | 'tool' | 'sleep' | 'gavel' | 'whoosh' | 'power';

export function sfx(name: Sfx): void {
  const b = getBuses();
  if (!b) return;
  const { ctx } = b;
  const out = b.sfx;
  const t = ctx.currentTime + 0.01;
  switch (name) {
    case 'click':
      tone(ctx, out, 'sine', t, 1100, 0.03, 0.08, 700);
      break;
    case 'stamp':
      // Kummitempel puulaual: tuhm põrge ja paberi plaks.
      play(ctx, out, 'kick', t, 0, 0.2, 0.9);
      noiseSweep(ctx, out, t, 900, 300, 0.09, 0.5);
      tone(ctx, out, 'triangle', t + 0.005, 220, 0.05, 0.2, 120);
      break;
    case 'paper':
      noiseSweep(ctx, out, t, 1600, 4200, 0.22, 0.22);
      noiseSweep(ctx, out, t + 0.12, 3800, 2000, 0.16, 0.12);
      break;
    case 'whoosh':
      noiseSweep(ctx, out, t, 400, 2400, 0.45, 0.15);
      break;
    case 'door':
      // Uks avaneb: pehme kahe noodi kell.
      play(ctx, out, 'marimba', t, 76, 0.3, 0.45);
      play(ctx, out, 'marimba', t + 0.16, 72, 0.5, 0.4);
      break;
    case 'knock':
      for (const dt of [0, 0.14]) {
        play(ctx, out, 'kick', t + dt, 0, 0.1, 0.35);
        noiseSweep(ctx, out, t + dt, 700, 400, 0.05, 0.25);
      }
      break;
    case 'message':
      play(ctx, out, 'bell', t, 81, 0.2, 0.35);
      play(ctx, out, 'bell', t + 0.1, 88, 0.3, 0.3);
      break;
    case 'good':
      [72, 76, 79].forEach((m, i) => play(ctx, out, 'marimba', t + i * 0.07, m, 0.2, 0.45));
      break;
    case 'bad':
      tone(ctx, out, 'triangle', t, 220, 0.16, 0.25, 196);
      tone(ctx, out, 'triangle', t + 0.17, 185, 0.28, 0.25, 160);
      break;
    case 'gift':
      [84, 88, 91, 96].forEach((m, i) => play(ctx, out, 'bell', t + i * 0.06, m, 0.2, 0.2));
      break;
    case 'closing':
      // Kell neli: kaks kellalööki.
      play(ctx, out, 'bell', t, 67, 1, 0.5);
      play(ctx, out, 'bell', t + 0.7, 60, 1.4, 0.5);
      break;
    case 'tool':
      tone(ctx, out, 'sine', t, 660, 0.05, 0.12);
      tone(ctx, out, 'sine', t + 0.06, 990, 0.06, 0.1);
      break;
    case 'sleep':
      [79, 76, 72, 67].forEach((m, i) => play(ctx, out, 'bell', t + i * 0.22, m, 0.4, 0.22));
      break;
    case 'power':
      // Elekter tagasi: releeklõpsud tulede vilkumise taktis (style.css power-flicker), siis vaikne 100 Hz sumin.
      for (const dt of [0.05, 0.23, 0.44]) noiseSweep(ctx, out, t + dt, 2400, 900, 0.03, 0.35);
      tone(ctx, out, 'sawtooth', t + 0.45, 100, 1.1, 0.035, 100);
      tone(ctx, out, 'sine', t + 0.45, 200, 1.1, 0.05, 200);
      break;
    case 'gavel':
      play(ctx, out, 'kick', t, 0, 0.2, 1);
      noiseSweep(ctx, out, t, 1200, 500, 0.08, 0.6);
      play(ctx, out, 'kick', t + 0.28, 0, 0.2, 0.8);
      noiseSweep(ctx, out, t + 0.28, 1200, 500, 0.08, 0.5);
      break;
  }
}

/** Laua telefon heliseb: kaks lühikest kellahelinat, siis paus; kordub, kuni `stopRing()`. */
let ringTimer: ReturnType<typeof setInterval> | null = null;
function ringOnce(): void {
  const b = getBuses();
  if (!b) return;
  const { ctx } = b;
  const t = ctx.currentTime + 0.01;
  for (const dt of [0, 0.45]) {
    // Kell: kõrge toon kiire värinaga (vana lauatelefon).
    const g = ctx.createGain();
    g.gain.value = 0.1;
    g.connect(b.sfx);
    const trem = ctx.createOscillator();
    const depth = ctx.createGain();
    trem.frequency.value = 22;
    depth.gain.value = 0.1;
    trem.connect(depth);
    depth.connect(g.gain);
    trem.start(t + dt);
    trem.stop(t + dt + 0.36);
    tone(ctx, g, 'triangle', t + dt, 1250, 0.35, 1);
    tone(ctx, g, 'sine', t + dt, 1650, 0.35, 0.6);
  }
}

export function setRinging(on: boolean): void {
  if (on === !!ringTimer) return;
  if (on) {
    ringOnce();
    ringTimer = setInterval(ringOnce, 2200);
  } else {
    clearInterval(ringTimer!);
    ringTimer = null;
  }
}
