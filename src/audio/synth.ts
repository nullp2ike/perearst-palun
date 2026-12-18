// Sünteesitud pillid ja trummid (Web Audio). Iga funktsioon mängib ühe noodi aja `t` peal ja koristab enda järel.

export type Inst = 'piano' | 'marimba' | 'bell' | 'flute' | 'strings' | 'pad' | 'bass' | 'pluck' | 'kick' | 'hat' | 'snare' | 'shaker';

export const midiHz = (m: number) => 440 * 2 ** ((m - 69) / 12);

let noiseBuf: AudioBuffer | null = null;
function noise(ctx: BaseAudioContext): AudioBuffer {
  if (noiseBuf && noiseBuf.sampleRate === ctx.sampleRate) return noiseBuf;
  const len = ctx.sampleRate;
  noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  return noiseBuf;
}

/** Ümbrik: kiire tõus, siis eksponentsiaalne hääbumine `decay` sekundiga. */
function env(ctx: BaseAudioContext, dest: AudioNode, t: number, peak: number, attack: number, hold: number, decay: number): GainNode {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t + attack);
  g.gain.setValueAtTime(Math.max(peak, 0.0002), t + attack + hold);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + hold + decay);
  g.connect(dest);
  return g;
}

function osc(ctx: BaseAudioContext, type: OscillatorType, hz: number, dest: AudioNode, t: number, end: number, detune = 0): OscillatorNode {
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(hz, t);
  o.detune.value = detune;
  o.connect(dest);
  o.start(t);
  o.stop(end);
  return o;
}

function lowpass(ctx: BaseAudioContext, dest: AudioNode, hz: number, q = 0.7): BiquadFilterNode {
  const f = ctx.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.value = hz;
  f.Q.value = q;
  f.connect(dest);
  return f;
}

function noiseHit(ctx: BaseAudioContext, dest: AudioNode, t: number, type: BiquadFilterType, hz: number, peak: number, decay: number, q = 0.8): void {
  const src = ctx.createBufferSource();
  src.buffer = noise(ctx);
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.frequency.value = hz;
  f.Q.value = q;
  src.connect(f);
  f.connect(env(ctx, dest, t, peak, 0.002, 0, decay));
  src.start(t, Math.random() * 0.5);
  src.stop(t + decay + 0.05);
}

/**
 * Mängib ühe noodi. `dur` on noodi pikkus sekundites, `vel` 0…1. `send` on kaja sisend (muusikas), kuhu läheb osa helist.
 */
export function play(ctx: BaseAudioContext, dest: AudioNode, inst: Inst, t: number, midi: number, dur: number, vel: number, send?: AudioNode): void {
  const hz = midiHz(midi);
  const out = ctx.createGain();
  out.gain.value = vel;
  out.connect(dest);
  if (send) {
    const s = ctx.createGain();
    s.gain.value = inst === 'kick' || inst === 'hat' || inst === 'shaker' ? 0.1 : 0.6;
    out.connect(s);
    s.connect(send);
  }
  switch (inst) {
    case 'piano': {
      const d = Math.min(2.4, 0.5 + dur * 1.5);
      const f = lowpass(ctx, out, 2600);
      osc(ctx, 'triangle', hz, env(ctx, f, t, 0.5, 0.004, 0.02, d), t, t + d + 0.1);
      osc(ctx, 'sine', hz * 2, env(ctx, f, t, 0.12, 0.004, 0, d * 0.5), t, t + d);
      osc(ctx, 'sine', hz, env(ctx, f, t, 0.35, 0.004, 0.02, d), t, t + d + 0.1, 3);
      break;
    }
    case 'marimba': {
      osc(ctx, 'sine', hz, env(ctx, out, t, 0.6, 0.003, 0, 0.55), t, t + 0.7);
      osc(ctx, 'sine', hz * 3.93, env(ctx, out, t, 0.12, 0.002, 0, 0.12), t, t + 0.2);
      osc(ctx, 'triangle', hz * 2, env(ctx, out, t, 0.06, 0.003, 0, 0.25), t, t + 0.3);
      break;
    }
    case 'bell': {
      const parts: [number, number, number][] = [[1, 0.4, 1.8], [2.01, 0.18, 1.2], [3.0, 0.1, 0.8], [4.17, 0.08, 0.5], [5.43, 0.05, 0.35]];
      for (const [r, a, d] of parts) osc(ctx, 'sine', hz * r, env(ctx, out, t, a, 0.002, 0, d), t, t + d + 0.05);
      break;
    }
    case 'pluck': {
      const f = lowpass(ctx, out, 1800);
      f.frequency.setValueAtTime(3500, t);
      f.frequency.exponentialRampToValueAtTime(500, t + 0.3);
      osc(ctx, 'sawtooth', hz, env(ctx, f, t, 0.3, 0.003, 0, 0.35), t, t + 0.45);
      break;
    }
    case 'flute': {
      const g = env(ctx, out, t, 0.32, 0.07, Math.max(0, dur - 0.1), 0.18);
      const o = osc(ctx, 'sine', hz, g, t, t + dur + 0.3);
      osc(ctx, 'triangle', hz, env(ctx, out, t, 0.05, 0.08, Math.max(0, dur - 0.1), 0.15), t, t + dur + 0.3);
      const lfo = ctx.createOscillator();
      const depth = ctx.createGain();
      lfo.frequency.value = 5;
      depth.gain.value = hz * 0.006;
      lfo.connect(depth);
      depth.connect(o.frequency);
      lfo.start(t + 0.15);
      lfo.stop(t + dur + 0.3);
      break;
    }
    case 'strings': {
      const f = lowpass(ctx, out, 1300);
      const g = env(ctx, f, t, 0.13, Math.min(0.35, dur * 0.4), Math.max(0, dur - 0.35), 0.5);
      for (const det of [-8, 0, 7]) osc(ctx, 'sawtooth', hz, g, t, t + dur + 0.6, det);
      break;
    }
    case 'pad': {
      const f = lowpass(ctx, out, 900);
      const g = env(ctx, f, t, 0.16, Math.min(0.6, dur * 0.4), Math.max(0, dur - 0.6), 0.9);
      for (const det of [-6, 6]) osc(ctx, 'triangle', hz, g, t, t + dur + 1, det);
      osc(ctx, 'sine', hz / 2, g, t, t + dur + 1);
      break;
    }
    case 'bass': {
      const f = lowpass(ctx, out, 520);
      const d = Math.min(1.2, dur + 0.15);
      osc(ctx, 'triangle', hz, env(ctx, f, t, 0.75, 0.006, dur * 0.6, d * 0.7), t, t + d + 0.1);
      osc(ctx, 'sine', hz, env(ctx, out, t, 0.4, 0.006, dur * 0.6, d * 0.7), t, t + d + 0.1);
      break;
    }
    case 'kick': {
      const o = osc(ctx, 'sine', 130, env(ctx, out, t, 0.9, 0.002, 0, 0.32), t, t + 0.4);
      o.frequency.setValueAtTime(130, t);
      o.frequency.exponentialRampToValueAtTime(42, t + 0.14);
      break;
    }
    case 'snare':
      noiseHit(ctx, out, t, 'bandpass', 1900, 0.5, 0.16, 0.6);
      osc(ctx, 'triangle', 190, env(ctx, out, t, 0.3, 0.002, 0, 0.08), t, t + 0.12);
      break;
    case 'hat':
      noiseHit(ctx, out, t, 'highpass', 7500, 0.25, 0.045);
      break;
    case 'shaker':
      noiseHit(ctx, out, t, 'bandpass', 5500, 0.18, 0.07, 1.4);
      break;
  }
  // Väljund ise jääb ühendatuks, aga ostsillaatorid peatuvad: graafist kaovad nad iseenesest.
}

/** Lühike müra (paberi sahin, koputus jms). */
export function noiseSweep(ctx: BaseAudioContext, dest: AudioNode, t: number, from: number, to: number, dur: number, peak: number): void {
  const src = ctx.createBufferSource();
  src.buffer = noise(ctx);
  const f = ctx.createBiquadFilter();
  f.type = 'bandpass';
  f.Q.value = 1.1;
  f.frequency.setValueAtTime(from, t);
  f.frequency.exponentialRampToValueAtTime(to, t + dur);
  src.connect(f);
  f.connect(env(ctx, dest, t, peak, dur * 0.3, 0, dur * 0.7));
  src.start(t, Math.random() * 0.5);
  src.stop(t + dur + 0.05);
}

/** Puhas toon (telefoni kell, piiks), soovi korral sagedusliku libisemisega. */
export function tone(ctx: BaseAudioContext, dest: AudioNode, type: OscillatorType, t: number, hz: number, dur: number, peak: number, toHz?: number): void {
  const o = osc(ctx, type, hz, env(ctx, dest, t, peak, 0.005, Math.max(0, dur - 0.06), 0.06), t, t + dur + 0.1);
  if (toHz) o.frequency.exponentialRampToValueAtTime(toHz, t + dur);
}
