// Veatu kuulamise tulemus antud seisu peal (lugude kaart) ja parima vastuse valik.
import { describe, expect, it } from 'vitest';
import { CLAIMS } from '../src/content/hearing';
import { EVIDENCE, WITNESSES } from '../src/content/hearing/evidence';
import { CAMPAIGN_FLAG, forecastVote, hearingIdle } from '../src/rules/forecast';
import { DaySession } from '../src/rules/session';
import { DAYS } from '../src/content/days';
import { recordLines, VOTE } from '../src/rules/vote';
import { simulate, simulateHearing, STRATEGIES } from '../src/sim/simulate';
import { newGame, type GameState } from '../src/state/gameState';

const claim = (id: string) => CLAIMS.find((c) => c.id === id)!;
/** Uue mängu seis: lähteseis miinus lobitöö miinus vastamata vastukäigud (tõendeid ega tunnistajaid veel pole) pluss praksise andmed (alguse nimistu ületab MegaKliiniku prognoosi). */
const START = VOTE.baseAgainst - VOTE.lobby - CLAIMS.filter((c) => c.counter).reduce((n, c) => n + c.swing, 0) + recordLines(newGame()).reduce((n, l) => n + l.votes, 0);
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

describe('Kertu meeldetuletus (päev 10)', () => {
  const day10 = DAYS[9];
  const nudge = day10.calls.find((c) => c.ifIdle)!;

  it('helistab arstile, kellel pole kuulamiseks midagi, ja mitte sellele, kellel on', () => {
    const idle = newGame();
    idle.day = 10;
    expect(hearingIdle(idle)).toBe(true);
    expect(new DaySession(idle, day10).calls).toContain(nudge);
    for (const change of [(s: GameState) => s.flags.push(CAMPAIGN_FLAG), (s: GameState) => s.flags.push('toendid_ajakirjanikule')]) {
      const busy = newGame();
      busy.day = 10;
      change(busy);
      expect(hearingIdle(busy)).toBe(false);
      expect(new DaySession(busy, day10).calls).not.toContain(nudge);
    }
  });

  it('liitlane või tunnistaja telefonikõnest ei loe õhtuseks tööks', () => {
    const s = newGame();
    s.allies = 1;
    s.flags.push('leida_liitlane');
    expect(hearingIdle(s)).toBe(true);
  });

  it('õhtuseid tegevusi mittevaliv mängija saab kõne, aktivist mitte', () => {
    const before = (name: string) => simulate(STRATEGIES.find((x) => x.name.startsWith(name))!, 1, { days: 9 }).state;
    expect(hearingIdle(before('perfect, fast'))).toBe(true);
    expect(hearingIdle(before('perfect, activist'))).toBe(false);
  });
});
