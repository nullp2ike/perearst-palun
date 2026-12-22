// @vitest-environment happy-dom
// Heli käivitub alles sündmusest, mida iOS loeb kasutaja tegevuseks (sõrme tõstmine, klõps, klahv), mitte puudutuse algusest.
import { describe, expect, it, vi } from 'vitest';

class FakeParam {
  value = 0;
  setTargetAtTime() {}
  setValueAtTime() {}
}
class FakeNode {
  gain = new FakeParam();
  threshold = new FakeParam();
  ratio = new FakeParam();
  buffer: unknown = null;
  connect() {}
  start() {}
}
class FakeContext {
  static created = 0;
  state = 'suspended';
  currentTime = 0;
  sampleRate = 8000;
  destination = new FakeNode();
  constructor() {
    FakeContext.created++;
  }
  createGain = () => new FakeNode();
  createDynamicsCompressor = () => new FakeNode();
  createConvolver = () => new FakeNode();
  createBufferSource = () => new FakeNode();
  createBuffer = (_c: number, len: number) => ({ getChannelData: () => new Float32Array(len) });
  resume() {
    this.state = 'running';
    return Promise.resolve();
  }
  suspend() {
    return Promise.resolve();
  }
}

describe('heli lubamine', () => {
  it('puudutuse algus ei käivita heli, sõrme tõstmine käivitab ja laseb iOS-is teiste rakenduste helil edasi mängida', async () => {
    (window as unknown as { AudioContext: unknown }).AudioContext = FakeContext;
    const session = { type: 'auto' };
    Object.defineProperty(navigator, 'audioSession', { value: session, configurable: true });
    const { initAudio, whenReady } = await import('../../src/audio/engine');
    initAudio();
    const ready = vi.fn();
    whenReady(ready);
    window.dispatchEvent(new Event('pointerdown'));
    expect(FakeContext.created).toBe(0);
    window.dispatchEvent(new Event('touchend'));
    await Promise.resolve();
    await Promise.resolve();
    expect(FakeContext.created).toBe(1);
    expect(ready).toHaveBeenCalled();
    expect(session.type).toBe('ambient');
  });
});
