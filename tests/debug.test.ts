import { describe, expect, it } from 'vitest';
import { buildDebugState, DEFAULT_STRATEGY, knownFlags, strategyNames } from '../src/debug/build';
import type { DebugStart } from '../src/debug/types';
import { AUDIT, needsAudit } from '../src/rules/audit';
import { HearingSession } from '../src/rules/hearing';

const opts = (o: Partial<DebugStart> = {}): DebugStart => ({
  kind: 'debug',
  mode: 'day',
  day: 1,
  strategy: DEFAULT_STRATEGY,
  seed: 1,
  audit: false,
  save: false,
  set: {},
  addFlags: [],
  removeFlags: [],
  ...o,
});

describe('testija valikud', () => {
  it('vaikimisi mängustiil on olemas', () => {
    expect(strategyNames()).toContain(DEFAULT_STRATEGY);
  });

  it('lipuloend sisaldab sisu lippe', () => {
    const f = knownFlags();
    expect(f.length).toBeGreaterThan(30);
    expect(f).toContain('keeldus_loobumast');
  });

  it('päev 1 on uus mäng', () => {
    const { state } = buildDebugState(opts());
    expect(state.day).toBe(1);
    expect(state.money).toBe(120);
  });

  it('päev N: eelnevad päevad on simuleeritud, seis algab päevast N', () => {
    const { state } = buildDebugState(opts({ day: 15 }));
    expect(state.day).toBe(15);
    expect(state.pendingEnding).toBeUndefined();
    expect(state.flags.length).toBeGreaterThan(0);
  });

  it('näitajad ja lipud kirjutatakse üle', () => {
    const { state } = buildDebugState(
      opts({ day: 10, set: { money: -50, burnout: 88 }, addFlags: ['testlipp'], removeFlags: ['keeldus_loobumast'] }),
    );
    expect(state.money).toBe(-50);
    expect(state.burnout).toBe(88);
    expect(state.flags).toContain('testlipp');
    expect(state.flags).not.toContain('keeldus_loobumast');
  });

  it('audit hommikul tõstab riski piirini', () => {
    const { state } = buildDebugState(opts({ day: 5, audit: true }));
    expect(state.auditRisk).toBeGreaterThanOrEqual(AUDIT.threshold);
    expect(needsAudit(state)).toBe(true);
  });

  it('kuulamine: kogu kampaania on simuleeritud ja kuulamine saab alata', () => {
    const { state } = buildDebugState(opts({ mode: 'hearing' }));
    expect(state.day).toBe(30);
    expect(state.hearingEnding).toBeUndefined();
    expect(() => new HearingSession(state)).not.toThrow();
  });

  it('lõpuni jõudnud simulatsioon ei lõpeta testimängu', () => {
    const coin = strategyNames().find((n) => n.startsWith('coin-flipper'))!;
    const { state, ended } = buildDebugState(opts({ day: 30, strategy: coin }));
    expect(state.day).toBe(30);
    expect(state.pendingEnding).toBeUndefined();
    if (ended) expect(ended.day).toBeLessThan(29);
  });
});
