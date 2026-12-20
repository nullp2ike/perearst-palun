// Veatu kuulamise tulemus antud seisu peal (lugude kaart) ja parima vastuse valik.
import { describe, expect, it } from 'vitest';
import { CLAIMS } from '../src/content/hearing';
import { EVIDENCE, WITNESSES } from '../src/content/hearing/evidence';
import { forecastVote } from '../src/rules/forecast';
import { VOTE } from '../src/rules/vote';
import { simulate, simulateHearing, STRATEGIES } from '../src/sim/simulate';
import { newGame } from '../src/state/gameState';

const claim = (id: string) => CLAIMS.find((c) => c.id === id)!;
const evidence = (id: string) => EVIDENCE.find((e) => e.id === id)!.from;
const witness = (id: string) => WITNESSES.find((w) => w.id === id)!.from;

describe('forecastVote', () => {
  it('uue mängu seis on lähteseis ja enamust pole', () => {
    const v = forecastVote(newGame());
    expect(v.against).toBe(VOTE.baseAgainst);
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
    expect(forecastVote(s).against).toBe(VOTE.baseAgainst + claim('apteek').swing);
  });

  it('mitmele väitele sobiv tunnistaja läheb sinna, kus kaalul on rohkem', () => {
    // Seltsi esindaja sobib mitme väite juurde, aga räägib ühe korra: angerjasüüdistus (5) kaalub üles tavalise väite (4).
    const s = newGame();
    s.flags.push(witness('selts'), claim('angerjas').ifFlag!);
    const v = forecastVote(s);
    expect(v.lines.some((l) => l.key === 'attack:angerjas')).toBe(false);
    expect(v.against).toBe(VOTE.baseAgainst);
  });

  it('ei muuda seisu ega loe pooleli kuulamise vastuseid', () => {
    const s = newGame();
    s.flags.push(evidence('apteek'));
    s.hearingAnswers = [{ kind: 'silent' }, { kind: 'silent' }];
    const before = structuredClone(s);
    expect(forecastVote(s).against).toBe(VOTE.baseAgainst + claim('apteek').swing);
    expect(s).toEqual(before);
  });
});
