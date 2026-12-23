import { describe, expect, it } from 'vitest';
import { CLAIMS } from '../src/content/hearing';
import { EVIDENCE, WITNESSES } from '../src/content/hearing/evidence';
import { claimsFor, HearingSession, type HearingResult } from '../src/rules/hearing';
import { recordLines, tallyVote, voteEnding, VOTE, VOTE_FLAGS } from '../src/rules/vote';
import { newGame, type GameState } from '../src/state/gameState';

const withFlags = (...flags: string[]): GameState => ({ ...newGame(), flags });
const claim = (id: string) => CLAIMS.find((c) => c.id === id)!;
/** Seis, kus kõik tõendid ja tunnistajad on olemas. */
const loaded = () => withFlags(...EVIDENCE.map((e) => e.from), ...WITNESSES.flatMap((w) => w.steps));

describe('HearingSession', () => {
  it('õige tõend lükkab väite ümber ja kuulamine liigub edasi', () => {
    const ses = new HearingSession(loaded());
    const c = ses.current!;
    const ev = c.refutedBy[0];
    expect(ses.present({ kind: 'evidence', id: ev }).outcome).toBe('refuted');
    expect(ses.current).not.toBe(c);
  });

  it('vale tõend: väide jääb alles ja usaldusväärsus langeb', () => {
    const ses = new HearingSession(loaded());
    const c = ses.current!;
    const wrong = EVIDENCE.find((e) => !c.refutedBy.includes(e.id))!;
    expect(ses.present({ kind: 'evidence', id: wrong.id }).outcome).toBe('wrong');
    expect(ses.current).toBe(c);
    expect(ses.wrong).toBe(1);
  });

  it('vaikimine liigub edasi ilma ümberlükkamiseta', () => {
    const ses = new HearingSession(loaded());
    expect(ses.present({ kind: 'silent' }).outcome).toBe('silent');
    expect(ses.result().outcomes).toHaveLength(1);
  });

  it('tunnistaja räägib ainult ühe korra', () => {
    const ses = new HearingSession(loaded());
    const w = ses.availableWitnesses()[0];
    ses.present({ kind: 'witness', id: w.id });
    expect(ses.availableWitnesses().some((x) => x.id === w.id)).toBe(false);
  });

  it('tõendit, mida pole kogutud, ei saa esitada', () => {
    const ses = new HearingSession(newGame());
    expect(ses.evidence).toEqual([]);
    expect(() => ses.present({ kind: 'evidence', id: 'mrt' })).toThrow();
  });

  it('rünnakud tulevad ainult oma tingimusel', () => {
    const ids = (s: GameState) => claimsFor(s).map((c) => c.id);
    expect(ids(newGame())).not.toContain('angerjas');
    expect(ids(withFlags('jaanus_angerjas'))).toContain('angerjas');
    expect(ids(newGame())).not.toContain('audit');
    expect(ids({ ...newGame(), auditRisk: 50 })).toContain('audit');
    expect(ids(withFlags('loobumine_kaalumisel'))).toContain('kaalumine');
  });
});

describe('tallyVote', () => {
  const none: HearingResult = { outcomes: [], wrong: 0 };
  const base = tallyVote(newGame(), none).against;

  it('algseisus kaotatakse omandipiirang', () => {
    // Alguse nimistu (1400) on MegaKliiniku prognoosist kõrgem: see on ainus praksise andmete rida.
    expect(recordLines(newGame()).map((l) => [l.key, l.votes])).toEqual([['list', VOTE.listMax]]);
    expect(base).toBe(VOTE.baseAgainst - VOTE.lobby + VOTE.listMax);
    expect(tallyVote(newGame(), none).kept).toBe(false);
  });

  it('iga tegur liigutab hääli õiges suunas', () => {
    const refuted: HearingResult = { outcomes: [{ claim: claim('jarjekord'), answer: { kind: 'evidence', id: 'mrt' }, outcome: 'refuted' }], wrong: 0 };
    expect(tallyVote(newGame(), refuted).against).toBe(base + claim('jarjekord').swing);
    expect(tallyVote(newGame(), { outcomes: [], wrong: 2 }).against).toBe(base - 2 * VOTE.perWrong);
    expect(tallyVote(withFlags('toendid_ajakirjanikule'), none).against).toBe(base + VOTE.media);
    // Nimistu MegaKliiniku prognoosi vastu, kokku kõige rohkem VOTE.listMax mõlemas suunas.
    const atForecast = tallyVote({ ...newGame(), listSize: VOTE.listBase }, none).against;
    expect(atForecast).toBe(base - VOTE.listMax);
    expect(tallyVote({ ...newGame(), listSize: VOTE.listBase + 2 * VOTE.listStep }, none).against).toBe(atForecast + 2);
    expect(tallyVote({ ...newGame(), listSize: VOTE.listBase - 2 * VOTE.listStep }, none).against).toBe(atForecast - 2);
    expect(tallyVote({ ...newGame(), listSize: 3000 }, none).against).toBe(atForecast + VOTE.listMax);
    expect(tallyVote({ ...newGame(), listSize: 100 }, none).against).toBe(atForecast - VOTE.listMax);
    expect(tallyVote({ ...newGame(), auditRisk: 60 }, none).against).toBe(base - 2);
    const attackLost: HearingResult = { outcomes: [{ claim: claim('angerjas'), answer: { kind: 'silent' }, outcome: 'silent' }], wrong: 0 };
    expect(tallyVote(newGame(), attackLost).against).toBe(base - claim('angerjas').swing);
  });

  it('praksise andmed: õiged otsused, õigel ajal kiirabi ja ennetus toovad hääli', () => {
    const s = (over: Partial<GameState>) => ({ ...newGame(), listSize: VOTE.listBase, ...over });
    const votes = (st: GameState) => Object.fromEntries(recordLines(st).map((l) => [l.key, l.votes]));
    expect(votes(s({ stats: { seen: 100, correct: 96, wrong: 4 } }))).toEqual({ accuracy: 3 });
    expect(votes(s({ stats: { seen: 100, correct: 91, wrong: 9 } }))).toEqual({ accuracy: 2 });
    expect(votes(s({ stats: { seen: 100, correct: 79, wrong: 21 } }))).toEqual({});
    const caught = (n: number) => Array.from({ length: n }, (_, i) => ({ day: 1, caseId: `k${i}`, stamp: 'kiirabi' as const, correct: true, overBudget: false, bribe: false }));
    expect(votes(s({ history: caught(9) }))).toEqual({ emergencies: 1 });
    expect(votes(s({ history: caught(40) }))).toEqual({ emergencies: VOTE.emergencyMax });
    expect(votes(s({ history: [...caught(5)].map((h) => ({ ...h, remote: true as const })) }))).toEqual({});
    expect(votes(s({ stats: { seen: 0, correct: 0, wrong: 0, prevention: 12 } }))).toEqual({ prevention: 2 });
  });

  it('read liituvad kokku ja lõpp sõltub tulemusest ning läbipõlemisest', () => {
    const s = { ...newGame(), flags: [...VOTE_FLAGS] };
    const all: HearingResult = { outcomes: CLAIMS.filter((c) => !c.attack && !c.counter).map((c) => ({ claim: c, answer: { kind: 'silent' as const }, outcome: 'refuted' as const })), wrong: 0 };
    const v = tallyVote(s, all);
    expect(v.lines.reduce((sum, l) => sum + l.votes, 0)).toBe(v.against);
    expect(v.against + v.for).toBe(VOTE.seats);
    expect(voteEnding(s, v)).toBe('piirang_jaab');
    expect(voteEnding({ ...s, burnout: 85 }, v)).toBe('piirang_jaab_labipolenud');
    expect(voteEnding(newGame(), tallyVote(newGame(), none))).toBe('piirang_kaob');
  });
});

describe('Oligarhi rahastatud erakond', () => {
  it('nende kohti ei võida ka siis, kui kõik muu on parim', () => {
    const all: HearingResult = { outcomes: [...CLAIMS, ...CLAIMS, ...CLAIMS].filter((c) => !c.attack && !c.counter).map((c) => ({ claim: c, answer: { kind: 'silent' as const }, outcome: 'refuted' as const })), wrong: 0 };
    const v = tallyVote({ ...newGame(), flags: [...VOTE_FLAGS], listSize: 3000 }, all);
    expect(v.against).toBe(VOTE.seats - VOTE.donorSeats);
    expect(v.for).toBe(8);
  });
});

describe('pooleli kuulamine', () => {
  it('jätab meelde, milline tõend praeguse väite juures juba eksis', () => {
    const s = loaded();
    const c = new HearingSession(s).current!;
    const wrong = EVIDENCE.find((e) => !c.refutedBy.includes(e.id))!;
    s.hearingAnswers = [{ kind: 'evidence', id: wrong.id }];
    const again = new HearingSession(s);
    expect([...again.triedNow]).toEqual([wrong.id]);
    again.present({ kind: 'silent' });
    expect(again.triedNow.size).toBe(0);
  });
});
