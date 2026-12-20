// Veatu kuulamise tulemus antud seisu peal (lugude kaart) ja parima vastuse valik.
import { describe, expect, it } from 'vitest';
import { CLAIMS } from '../src/content/hearing';
import { EVIDENCE, WITNESSES } from '../src/content/hearing/evidence';
import { forecastVote } from '../src/rules/forecast';
import { VOTE } from '../src/rules/vote';
import { simulate, simulateHearing, STRATEGIES } from '../src/sim/simulate';
import { newGame } from '../src/state/gameState';

const claim = (id: string) => CLAIMS.find((c) => c.id === id)!;
/** Uue mängu seis: lähteseis miinus lobitöö miinus vastamata vastukäigud (tõendeid ega tunnistajaid veel pole). */
const START = VOTE.baseAgainst - VOTE.lobby - CLAIMS.filter((c) => c.counter).reduce((n, c) => n + c.swing, 0);
const evidence = (id: string) => EVIDENCE.find((e) => e.id === id)!.from;
const witness = (id: string) => WITNESSES.find((w) => w.id === id)!.from;

describe('forecastVote', () => {
  it('uue mängu seis on lähteseis ja enamust pole', () => {
    const v = forecastVote(newGame());
    expect(v.against).toBe(START);
    expect(v.kept).toBe(false);
  });

  it('on sama, mis veatu kuulamine sama seisu peal', () => {
    for (const name of ['perfect, activist', 'perfect, careful (30', 'perfect, takes bribes']) {
      const s = simulate(STRATEGIES.find((x) => x.name.startsWith(name))!).hearingState;
      expect(forecastVote(s).against, name).toBe(simulateHearing(s, 'best').vote.against);
    }
  });

  it('kogutud tõend toob selle väite hääled', () => {
    const s = newGame();
    s.flags.push(evidence('apteek'));
    expect(forecastVote(s).against).toBe(START + claim('apteek').swing);
  });

  it('mitmele väitele sobiv tunnistaja läheb sinna, kus kaalul on rohkem', () => {
    // Seltsi esindaja sobib mitme väite juurde, aga räägib ühe korra: vastukäik (5) kaalub üles tavalise väite (2).
    const s = newGame();
    s.flags.push(witness('selts'));
    const v = forecastVote(s);
    expect(claim('garantii').swing).toBeGreaterThan(claim('raha').swing);
    expect(v.lines.some((l) => l.key === 'counter:garantii')).toBe(false);
    expect(v.lines.some((l) => l.key === 'claim:raha')).toBe(false);
    expect(v.against).toBe(START + claim('garantii').swing);
  });

  it('ei muuda seisu ega loe pooleli kuulamise vastuseid', () => {
    const s = newGame();
    s.flags.push(evidence('apteek'));
    s.hearingAnswers = [{ kind: 'silent' }, { kind: 'silent' }];
    const before = structuredClone(s);
    expect(forecastVote(s).against).toBe(START + claim('apteek').swing);
    expect(s).toEqual(before);
  });
});
