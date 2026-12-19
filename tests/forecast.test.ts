// Häältelugeja: hääletuse seis hommikulehes, kui kuulamine oleks täna.
import { describe, expect, it } from 'vitest';
import { CLAIMS } from '../src/content/hearing';
import { EVIDENCE, WITNESSES } from '../src/content/hearing/evidence';
import { forecastVote, readPoll } from '../src/rules/forecast';
import { VOTE } from '../src/rules/vote';
import { simulate, simulateHearing, STRATEGIES } from '../src/sim/simulate';
import { newGame, type GameState } from '../src/state/gameState';

const claim = (id: string) => CLAIMS.find((c) => c.id === id)!;
const evidence = (id: string) => EVIDENCE.find((e) => e.id === id)!.from;
const witness = (id: string) => WITNESSES.find((w) => w.id === id)!.from;
const day = (s: GameState, n: number, change: (s: GameState) => void = () => {}) => {
  s.day = n;
  change(s);
  return readPoll(s);
};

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

describe('readPoll', () => {
  it('esimesel hommikul muutust ei ole; arvud tulevad hääletuse kaaludest', () => {
    const p = day(newGame(), 1);
    expect(p).toMatchObject({ against: VOTE.baseAgainst, for: VOTE.seats - VOTE.baseAgainst, need: VOTE.majority, seats: VOTE.seats, why: [] });
    expect(p.delta).toBeUndefined();
  });

  it('järgmisel hommikul näitab muutust ja põhjuseid, suurim ees', () => {
    const s = newGame();
    day(s, 1);
    const p = day(s, 2, (st) => {
      st.flags.push(evidence('apteek'));
      st.allies = 2;
    });
    expect(p.delta).toBe(claim('apteek').swing + 2);
    expect(p.why.map((w) => w.votes)).toEqual([claim('apteek').swing, 2]);
    expect(p.why[0].reason).toContain(claim('apteek').label);
    expect(p.against).toBe(VOTE.baseAgainst + p.delta!);
  });

  it('sama hommiku uuesti avamine näitab sama muutust', () => {
    const s = newGame();
    day(s, 1);
    const first = day(s, 2, (st) => st.flags.push(evidence('apteek')));
    // Leht laaditi uuesti: salvestatud seis on sama, mis hommikul.
    expect(readPoll(structuredClone(s))).toEqual(first);
    expect(readPoll(s)).toEqual(first);
  });

  it('muutuseta päeval on muutus 0 ja põhjuseid pole', () => {
    const s = newGame();
    day(s, 1);
    expect(day(s, 2)).toMatchObject({ delta: 0, why: [] });
  });

  it('nimistu, auditirisk ja liitlased liiguvad mõlemas suunas', () => {
    const s = newGame();
    day(s, 1, (st) => (st.allies = 3));
    const down = day(s, 2, (st) => {
      st.listSize -= VOTE.listStep * 2;
      st.auditRisk = VOTE.auditStep;
      st.allies = 1;
    });
    expect(down.delta).toBe(-5);
    expect(down.why.every((w) => w.votes < 0 && w.reason.length > 5)).toBe(true);
    const up = day(s, 3, (st) => {
      st.listSize += VOTE.listStep * 3;
      st.auditRisk = 0;
      st.allies = 2;
    });
    expect(up.delta).toBe(5);
    expect(new Set([...down.why, ...up.why].map((w) => w.reason)).size).toBe(6);
  });

  it('uus süüdistus võtab hääli; tunnistaja toob need tagasi', () => {
    const attack = CLAIMS.find((c) => c.attack && c.ifFlag && c.witnesses.length)!;
    const s = newGame();
    day(s, 1);
    const hit = day(s, 2, (st) => st.flags.push(attack.ifFlag!));
    expect(hit.delta).toBe(-attack.swing);
    expect(hit.why[0].reason).toContain(attack.label);
    const back = day(s, 3, (st) => st.flags.push(witness(attack.witnesses[0])));
    expect(back.why.some((w) => w.votes === attack.swing && w.reason.includes(attack.label))).toBe(true);
  });

  it('varasema päeva seisust jätkates võrdleb selle päeva eelmise hommikuga', () => {
    const s = newGame();
    day(s, 1);
    day(s, 2, (st) => st.flags.push(evidence('apteek')));
    const snapshot = structuredClone(s); // tehakse enne 3. päeva hommikut
    const third = day(s, 3, (st) => st.flags.push(evidence('kuusk')));
    day(s, 4);
    snapshot.flags.push(evidence('kuusk'));
    expect(day(snapshot, 3)).toEqual(third);
  });

  it('igal muutuse real on oma sõnastus (ka kõne, kaust ja ajakirjandus)', () => {
    const s = newGame();
    day(s, 1);
    const p = day(s, 2, (st) => st.flags.push('toendid_ajakirjanikule', 'artikkel_teine', 'kone_valmis', 'kaust_korras'));
    expect(p.delta).toBe(VOTE.media + VOTE.media2 + VOTE.speech + VOTE.folder);
    expect(new Set(p.why.map((w) => w.reason)).size).toBe(4);
  });
});
