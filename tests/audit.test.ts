import { BASE } from '../src/rules/doctors';
import { describe, expect, it } from 'vitest';
import { DAYS } from '../src/content/days';
import type { PatientCase } from '../src/content/types';
import { applyAudit, AUDIT, AuditSession, bribePayback, bribeRisk, findingCount, findingsFor, needsAudit, supportOf } from '../src/rules/audit';
import { checkEnding } from '../src/rules/economy';
import { DaySession } from '../src/rules/session';
import { simulate, simulateAudit, sometimesRight, STRATEGIES } from '../src/sim/simulate';
import { newGame, type DecisionRecord, type GameState } from '../src/state/gameState';

const byName = (prefix: string) => STRATEGIES.find((s) => s.name.startsWith(prefix))!;
const allCases = DAYS.flatMap((d) => d.patients.map((p) => ({ day: d.day, p })));
const find = (pred: (p: PatientCase) => boolean) => allCases.find(({ p }) => pred(p))!;

function stateWith(records: Partial<DecisionRecord>[], risk = 95): GameState {
  const s = newGame();
  s.auditRisk = risk;
  s.history = records.map((r) => ({ day: 3, caseId: 'd3-tiit', stamp: 'kinnita', correct: true, overBudget: false, bribe: false, ...r }));
  return s;
}

describe('Tervisekassa audit', () => {
  it('tuleb ainult siis, kui risk ületab piiri', () => {
    expect(needsAudit({ ...newGame(), auditRisk: BASE.auditAt - 1 })).toBe(false);
    expect(needsAudit({ ...newGame(), auditRisk: BASE.auditAt })).toBe(true);
  });

  it('vaatab üle ainult kulutusi: vale keeldumine pole leid, vale kinnitus on', () => {
    const f = findingsFor(stateWith([{ stamp: 'keeldu', correct: false }, { stamp: 'kinnita', correct: false }, { stamp: 'kinnita', correct: true }]));
    expect(f.map((x) => x.record.stamp)).toEqual(['kinnita']);
  });

  it('leidude arv sõltub riskist ja altkäemaks tuleb esimesena', () => {
    expect([findingCount(50), findingCount(75), findingCount(95)]).toEqual([2, 3, 4]);
    const recs = Array.from({ length: 6 }, () => ({ correct: false }));
    expect(findingsFor(stateWith(recs, 60))).toHaveLength(2);
    const f = findingsFor(stateWith([...recs, { bribe: true }], 95));
    expect(f).toHaveLength(4);
    expect(f[0].kind).toBe('altkaemaks');
  });

  it('õige otsus õige tõendiga kaob; vale põhjendus on tõsine; tunnistamine on trahv', () => {
    const tiit = find((p) => p.id === 'd3-tiit');
    const ses = new AuditSession(stateWith([{ stamp: 'kiirabi', correct: true }, { correct: false, stamp: 'saatekiri' }], 95));
    const [a, b] = ses.findings;
    expect(a.options[a.real]).toBe(supportOf(tiit.p));
    expect(ses.answer(a.real)).toBe('dropped');
    expect(ses.answer((b.real + 1) % b.options.length)).toBe('false');
    const r = ses.result();
    expect(r.fines).toBe(AUDIT.fineFalse);
    expect(r.points).toBe(AUDIT.points.false);
  });

  it('pooleli audit jätkub salvestatud vastustest; sobimatu salvestus alustab puhtalt', () => {
    const recs = [{ stamp: 'kiirabi' as const, correct: true }, { correct: false }];
    const s = stateWith(recs);
    s.auditAnswers = ['admit'];
    const ses = new AuditSession(s);
    expect(ses.current).toBe(ses.findings[1]);
    expect(ses.result().outcomes.map((o) => o.outcome)).toEqual(['admitted']);

    const bad = stateWith(recs);
    bad.auditAnswers = ['admit', 'admit', 'admit'];
    const fresh = new AuditSession(bad);
    expect(fresh.current).toBe(fresh.findings[0]);
    expect(bad.auditAnswers).toBeUndefined();
  });

  it('tulemuse rakendamine kustutab pooleli vastused', () => {
    const s = stateWith([{ correct: false }]);
    s.auditAnswers = ['admit'];
    applyAudit(s, new AuditSession(s).result());
    expect(s.auditAnswers).toBeUndefined();
    expect(s.audits).toBe(1);
  });

  it('vale otsust ei saa põhjendada ka õige tõendiga', () => {
    const ses = new AuditSession(stateWith([{ correct: false, stamp: 'saatekiri' }]));
    expect(ses.answer(ses.current!.real)).toBe('false');
  });

  it('altkäemaksu ei saa põhjendada, ainult tunnistada', () => {
    const ses = new AuditSession(stateWith([{ bribe: true }]));
    expect(ses.current!.options).toEqual([]);
    expect(() => ses.answer(0)).toThrow();
    expect(ses.answer('admit')).toBe('admitted');
    expect(ses.result().points).toBe(AUDIT.points.bribeFirst);
  });

  it('esimene leitud altkäemaks on hoiatus; pärast hoiatust on iga kink raske rikkumine', () => {
    const s = stateWith([{ bribe: true }, { bribe: true }], 60);
    const r = simulateAudit(s, 'admit');
    expect(r).toMatchObject({ points: 2 * AUDIT.points.bribeFirst, warning: true, revoked: false });
    expect(s.bribeWarned).toBe(true);
    s.history.push({ day: 9, caseId: 'd3-tiit', stamp: 'kinnita', correct: true, overBudget: false, bribe: true });
    s.auditRisk = 60;
    const again = simulateAudit(s, 'admit');
    expect(again.points).toBe(AUDIT.points.bribe);
    expect(again.warning).toBe(false);
  });

  it('altkäemaksuna saadud raha makstakse trahvile lisaks tagasi', () => {
    const raivo = find((p) => p.id === 'd6-raivo');
    const money = raivo.p.bribe!.accept.money!;
    expect(money).toBeGreaterThan(0);
    const r = simulateAudit(stateWith([{ day: 6, caseId: 'd6-raivo', stamp: 'kinnita', bribe: true }], 60), 'admit');
    expect(r.fines).toBe(AUDIT.fineBribe + money);
  });

  it('altkäemaksud, milleni audiitor ei jõudnud, jäävad järgmiseks auditiks lahtiseks; muud otsused suletakse', () => {
    const s = stateWith([{ bribe: true }, { bribe: true }, { bribe: true }, { correct: false }], 60);
    expect(findingCount(60)).toBe(2);
    simulateAudit(s, 'admit');
    expect(s.history.filter((r) => !r.audited)).toEqual([expect.objectContaining({ bribe: true })]);
    expect(findingsFor({ ...s, auditRisk: 60 }).map((f) => f.kind)).toEqual(['altkaemaks']);
  });

  it('harjumus: iga varasem altkäemaks teeb järgmise kingi auditiriski suuremaks', () => {
    const s = stateWith([]);
    expect(bribeRisk(s, 12)).toEqual({ risk: 12, habit: 0 });
    s.history = stateWith([{ bribe: true }, { bribe: false }, { bribe: true }]).history;
    expect(bribeRisk(s, 12)).toEqual({ risk: 12 + 2 * AUDIT.bribeHabit, habit: 2 * AUDIT.bribeHabit });
  });

  it('pärast auditit: trahv, risk langeb, ajalugu on üle vaadatud, lipud', () => {
    const s = stateWith([{ correct: false }], 80);
    const money = s.money;
    const r = simulateAudit(s, 'admit');
    expect(s.money).toBe(money - r.fines);
    expect(s.auditRisk).toBe(AUDIT.resetTo);
    expect(s.audits).toBe(1);
    expect(findingsFor({ ...s, auditRisk: 95 })).toEqual([]);
    expect(s.flags).toEqual(expect.arrayContaining(['auditeeritud', 'audit_leiti']));
    expect(checkEnding(s)).toBeUndefined();
  });

  it('liiga palju rikkumispunkte peatab tegevusloa; korduval auditil on piir madalam', () => {
    const four = Array.from({ length: 4 }, () => ({ correct: false }));
    const s = stateWith(four, 95);
    expect(simulateAudit(s, 'admit').revoked).toBe(true);
    expect(checkEnding(s)).toBe('litsents');
    const again = stateWith(four.slice(0, 3), 80);
    again.audits = 1;
    const r = new AuditSession(again);
    while (!r.done) r.answer('admit');
    expect(r.result()).toMatchObject({ limit: AUDIT.revokeAtRepeat, revoked: true });
    const first = stateWith(four.slice(0, 3), 80);
    applyAudit(first, (() => { const x = new AuditSession(first); while (!x.done) x.answer('admit'); return x.result(); })());
    expect(first.pendingEnding).toBeUndefined();
  });

  it('valikud: kolm erinevat, üks neist on selle patsiendi oma', () => {
    for (const { day, p } of allCases.filter(({ p }) => p.correct.some((c) => c !== 'keeldu'))) {
      const [f] = findingsFor(stateWith([{ day, caseId: p.id, stamp: p.correct.find((c) => c !== 'keeldu')!, correct: false }]));
      expect(new Set(f.options).size, p.id).toBe(f.options.length);
      expect(f.options.length, p.id).toBeGreaterThanOrEqual(2);
      expect(f.options[f.real], p.id).toBe(supportOf(p));
    }
  });
});

describe('auditi tasakaal', () => {
  it('veatu mängija, kes kingitusi ei võta, ei näe auditit', () => {
    for (const st of STRATEGIES.filter((x) => x.name.startsWith('perfect') && x.name !== 'perfect, takes bribes')) expect(simulate(st).audits, st.name).toEqual([]);
  });

  it('veatu, aga altkäemaksu võttev mängija satub auditisse', () => {
    expect(simulate(byName('perfect, takes bribes')).audits.length).toBeGreaterThan(0);
  });

  it('üks kink võib märkamata jääda, kolm toovad hoiatuse, harjumus lõpetab tegevusloa teisel auditil', () => {
    const careful = byName('perfect, careful (30');
    const bribeIds = DAYS.flatMap((d) => d.patients.filter((p) => p.bribe && !p.bribe.small).map((p) => p.id));
    for (const id of bribeIds.filter((x) => x !== 'd19-rannar')) expect(simulate({ ...careful, bribes: [id] }).audits, id).toEqual([]);
    const three = simulate({ ...careful, bribes: ['d4-jaanus-a', 'd6-ulo', 'd6-raivo'] });
    expect(three.audits).toEqual([expect.objectContaining({ warning: true, revoked: false })]);
    expect(three.ending).not.toBe('litsents');
    const all = simulate(byName('perfect, takes bribes'));
    expect(all.audits.map((a) => a.revoked)).toEqual([false, true]);
    expect(all.audits[0].warning).toBe(true);
    expect(all.ending).toBe('litsents');
  });

  it('kohvritäis raha toob auditi järgmisel hommikul ka ainsa altkäemaksuna ja raha tuleb tagasi maksta', () => {
    const careful = byName('perfect, careful (30');
    const s = newGame(0);
    s.day = 19;
    const ses = new DaySession(s, { ...DAYS[18], patients: [DAYS[18].patients.find((p) => p.id === 'd19-rannar')!], calls: [] });
    ses.next();
    const before = s.money;
    expect(ses.takeBribe()).toMatchObject({ cash: true, icon: 'kohver' });
    ses.decide('keeldu', undefined, 'paberid');
    expect(s.money - before).toBe(2000);
    // Kõige kõrgem piir (audiitori taustaga arst raamatupidajaga) on 80.
    expect(s.auditRisk).toBe(100);
    const [f] = findingsFor(s);
    expect(bribePayback(f)).toBe(2000);
    const r = simulate({ ...careful, bribes: ['d19-rannar'] });
    expect(r.audits).toEqual([expect.objectContaining({ warning: true, revoked: false })]);
    expect(r.state.auditDays).toEqual([20]);
  });

  // Tavalises tempos (30 s patsiendi kohta). Kiire kinnitaja saab vabale ajale lisapatsiente ja trahvid viivad ta enne auditit pankrotti (tests/balance.test.ts).
  it('kõike kinnitav mängija kaotab auditil tegevusloa', () => {
    const r = simulate(byName('approves everything'), 1, { difficulty: 'rahulik' }); // tavalises tempos jõuavad trahvid enne auditit ta pankrotti viia
    expect(r.audits.at(-1)?.revoked).toBe(true);
    expect(r.ending).toBe('litsents');
  });

  // Mida pikem mäng, seda rohkem auditeid (ja korduvaudit on rangem): piir kasvab koos mänguga.
  // 1500 mängu peal ~0,3% (enne uuringufondi muutust ~5,6%: fondi ületamine oli auditi leid).
  // 300 mängu kolmes osas, et aeglane masin jõuaks iga osa ajapiiri sisse; piir kehtib kõigi kohta kokku.
  describe('80% täpsusega aus mängija kaotab tegevusloa harva (alla 5% mängudest)', () => {
    const lost: number[] = [];
    it.each([0, 100, 200])('100 mängu alates seemnest %i', (from) => {
      let n = 0;
      for (let seed = from + 1; seed <= from + 100; seed++) if (simulate(sometimesRight(0.8), seed).ending === 'litsents') n++;
      lost.push(n);
      expect(lost.reduce((x, y) => x + y, 0)).toBeLessThanOrEqual(15);
    });
  });
});

describe('auditi parandused (4. ülevaatus)', () => {
  it('õige kiirabi koos vale diagnoosiga on õige tõendiga põhjendatud', () => {
    const s = stateWith([{ day: 5, caseId: 'd5-ants', stamp: 'kiirabi', diagnosis: 'viirus', correct: false }]);
    const ses = new AuditSession(s);
    expect(ses.answer(ses.current!.real)).toBe('dropped');
  });

  it('katkenud visiidi kingi kirjet ei saa põhjendada', () => {
    const s = stateWith([{ day: 5, caseId: 'd5-ants', stamp: 'keeldu', correct: true, bribe: true, interrupted: true }]);
    expect(findingsFor(s)[0].kind).toBe('altkaemaks');
  });

  it('hommikune auditi trahv jõuab õhtusesse arveraamatusse', () => {
    const s = stateWith([{ correct: false }]);
    const ses = new AuditSession(s);
    while (!ses.done) ses.answer('admit');
    applyAudit(s, ses.result());
    expect(s.auditFine).toBe(ses.result().fines);
  });
});

describe('tühi vaktsiinikapp auditis', () => {
  it('tühja kapi ajal antud kinnitust ei saa sisus kirjas olevaga põhjendada', () => {
    const rec = { day: 12, caseId: 'd12-kaja', stamp: 'kinnita' as const, diagnosis: 'ennetus' as const, correct: false };
    const wrong = new AuditSession(stateWith([{ ...rec, emptyCabinet: true }]));
    expect(wrong.answer(wrong.current!.real)).toBe('false');
    const ok = new AuditSession(stateWith([rec]));
    expect(ok.answer(ok.current!.real)).toBe('dropped');
  });

  it('laua taga märgitakse, kui riskirühma vaktsiinisoov tuli tühja kapi ajal', () => {
    const s = newGame(0);
    s.day = 12;
    s.vaccines = 0;
    const day = DAYS.find((d) => d.day === 12)!;
    const ses = new DaySession(s, { ...day, calls: [], vaccineDelivery: undefined, patients: day.patients.filter((p) => p.id === 'd12-kaja') });
    const c = ses.next()!.patient;
    ses.decide('kinnita', c.diagnosis);
    expect(s.history.at(-1)).toMatchObject({ caseId: 'd12-kaja', correct: false, emptyCabinet: true });
  });
});

describe('testimata otsus auditis', () => {
  it('vahele jäetud kiirtesti ei saa hiljem põhjenduseks tuua', () => {
    const s = stateWith([{ day: 21, caseId: 'd21-ilse', stamp: 'kinnita', diagnosis: 'gripp', correct: false, untested: true }]);
    const ses = new AuditSession(s);
    expect(ses.answer(ses.current!.real)).toBe('false');
  });
});
