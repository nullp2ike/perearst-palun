import { BASE } from '../src/rules/doctors';
import { describe, expect, it } from 'vitest';
import { allEvidencePreset, buildDebugState, DEBUG_DEFAULTS, DEFAULT_STRATEGY, knownFlags, previewDebug, strategyNames } from '../src/debug/build';
import { EVIDENCE, WITNESSES } from '../src/content/hearing/evidence';
import type { DebugStart } from '../src/debug/types';
import { needsAudit } from '../src/rules/audit';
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
    expect(state.auditRisk).toBeGreaterThanOrEqual(BASE.auditAt);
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

describe('testija eelseaded ja hoiatus', () => {
  it('„Kõik tõendid ja tunnistajad" annab kuulamisel kõik tõendid ja kõik tunnistajad', () => {
    const o = allEvidencePreset();
    expect(o.mode).toBe('hearing');
    expect(o.strategy).toBe(DEFAULT_STRATEGY);
    expect(o.addFlags.length).toBeGreaterThan(0);
    const p = previewDebug(o);
    expect(p.ended).toBeUndefined();
    expect(p.hearing).toMatchObject({ evidence: EVIDENCE.length, witnesses: WITNESSES.length });
  });

  it('vaikimisi: päev 1, vaikimisi mängustiil, muutusteta', () => {
    expect(DEBUG_DEFAULTS).toMatchObject({ mode: 'day', day: 1, strategy: DEFAULT_STRATEGY, seed: 1, audit: false, save: false, set: {}, addFlags: [], removeFlags: [] });
  });

  it('hoiatus: mängustiil, mis läheb enne kuulamist pankrotti, annab lõpu päeva ja nime', () => {
    const p = previewDebug(opts({ mode: 'hearing', seed: 2, strategy: '80% right, follows the AI blindly' }));
    expect(p.ended).toMatchObject({ ending: 'pankrot' });
    expect(p.ended!.day).toBeLessThan(30);
    expect(previewDebug(opts({ mode: 'hearing' })).ended).toBeUndefined();
  });
});
