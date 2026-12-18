import { describe, expect, it } from 'vitest';
import type { DayContent, PatientCase, PhoneCall } from '../src/content/types';
import { COST, DAY_LENGTH, DaySession, FOLLOWUP_LIMIT, OVER_FUND_SHARE, RING_MINUTES, UNSEEN_PENALTY } from '../src/rules/session';
import { newGame } from '../src/state/gameState';

const LOOK = { sex: 'N', age: 'kesk', skin: '#fff', hair: '#000', hairStyle: 'nutt', shirt: '#000' } as const;
function patient(over: Partial<PatientCase> = {}): PatientCase {
  return { id: 'x', name: 'Mari Maasikas', look: LOOK, lines: [], wants: 'leht', documents: [], correct: ['kinnita'], wrongReason: 'vale', ...over };
}
function call(over: Partial<PhoneCall> = {}): PhoneCall {
  return { atMinute: 60, caller: 'Kai', topic: 'Kai helistas.', text: '…', options: [{ label: 'Jah', reply: 'Hea', effects: { allies: 1 } }], ignore: { effects: { burnout: 5 }, note: 'vastamata' }, ...over };
}
function day(over: Partial<DayContent> = {}): DayContent {
  return {
    day: 1, date: '2026-12-14', weekday: 'E', memoTitle: '', memo: [], rules: [], stamps: ['kinnita', 'keeldu', 'saatekiri'], tools: ['kraadiklaas'],
    digilugu: false, diagnosis: false, budget: true, patients: [], calls: [],
    newspaper: { masthead: '', headline: '', sub: '', side: [] }, ...over,
  };
}

describe('tööpäev (DaySession)', () => {
  it('jätab välja patsiendid ja kõned, mille tingimus ei kehti', () => {
    const s = newGame();
    s.flags.push('a');
    const ses = new DaySession(s, day({ patients: [patient({ id: '1', ifFlag: 'a' }), patient({ id: '2', ifFlag: 'b' }), patient({ id: '3', ifNotFlag: 'a' })], calls: [call({ ifFlag: 'b' })] }));
    expect(ses.queue.map((p) => p.id)).toEqual(['1']);
    expect(ses.calls).toHaveLength(0);
  });

  it('korduv tegelane on teisel korral tuttav', () => {
    const s = newGame();
    const p = patient({ recurring: true });
    expect(new DaySession(s, day({ patients: [p] })).next()!.returning).toBe(false);
    expect(new DaySession(s, day({ patients: [p] })).next()!.returning).toBe(true);
  });

  it('lisaküsimus: piiratud arv, võtab aega ja rakendab mõju', () => {
    const s = newGame();
    const fus = [
      { question: 'a', answer: 'a', value: 'halb' as const, effects: { listSize: -5 } },
      { question: 'b', answer: 'b', value: 'tühi' as const },
      { question: 'c', answer: 'c', value: 'abi' as const },
    ];
    const ses = new DaySession(s, day({ patients: [patient({ followUps: fus })] }));
    ses.next();
    expect(ses.askFollowUp(0)).toBe(fus[0]);
    expect(s.listSize).toBe(1395);
    expect(ses.minute).toBe(COST.followUp);
    if (FOLLOWUP_LIMIT === 1) expect(ses.askFollowUp(2)).toBeUndefined();
  });

  it('vahend loeb ainult esimesel korral', () => {
    const s = newGame();
    const ses = new DaySession(s, day({ patients: [patient({ exam: { kraadiklaas: { result: '39' } } })] }));
    ses.next();
    expect(ses.useTool('kraadiklaas')?.result?.result).toBe('39');
    expect(ses.useTool('kraadiklaas')).toBeUndefined();
    expect(ses.minute).toBe(COST.tool);
  });

  it('tunnistus: õige otsuse järel, ainult nähtud faktidega; mõju rakendub', () => {
    const lie = { facts: ['jutt', 'exam.temp'] as [string, string], question: '?', answer: '!', onFound: { flag: 'tunnistas' } };
    const p = patient({ correct: ['keeldu'], lines: [{ text: 'Olen terve', fact: 'jutt' }], exam: { kraadiklaas: { result: '39', fact: 'exam.temp' } }, discrepancies: [lie] });
    // Kraadiklaasi ei kasutatud: arst ei teadnud palavikust.
    const s1 = newGame();
    const a = new DaySession(s1, day({ patients: [p] }));
    a.next();
    expect(a.decide('keeldu').confessions).toBeUndefined();
    expect(s1.flags).not.toContain('tunnistas');
    // Kasutas, aga otsustas valesti: tunnistust ei tule.
    const s2 = newGame();
    const b = new DaySession(s2, day({ patients: [p] }));
    b.next();
    b.useTool('kraadiklaas');
    expect(b.decide('kinnita').confessions).toBeUndefined();
    expect(s2.flags).not.toContain('tunnistas');
    // Kasutas ja keeldus: patsient tunnistab, lipp tuleb, aega ei kulu.
    const s3 = newGame();
    const c = new DaySession(s3, day({ patients: [p] }));
    c.next();
    c.useTool('kraadiklaas');
    const before = c.minute;
    expect(c.decide('keeldu').confessions).toEqual([lie]);
    expect(s3.flags).toContain('tunnistas');
    expect(c.minute).toBe(before);
  });

  it('tunnistus: lisaküsimuse vastus on fakt ainult siis, kui küsimus esitati', () => {
    const lie = { facts: ['jutt', 'vastus'] as [string, string], question: '?', answer: '!' };
    const p = patient({ correct: ['keeldu'], lines: [{ text: 'x', fact: 'jutt' }], followUps: [{ question: 'q', answer: 'a', fact: 'vastus', value: 'abi' }], discrepancies: [lie] });
    const a = new DaySession(newGame(), day({ patients: [p] }));
    a.next();
    expect(a.decide('keeldu').confessions).toBeUndefined();
    const b = new DaySession(newGame(), day({ patients: [p] }));
    b.next();
    b.askFollowUp(0);
    expect(b.decide('keeldu').confessions).toEqual([lie]);
  });

  it('vale otsus: kaks hoiatust, siis trahv', () => {
    const s = newGame();
    const ses = new DaySession(s, day({ patients: [patient(), patient(), patient()] }));
    const fines = [0, 1, 2].map(() => {
      ses.next();
      return ses.decide('keeldu').citation?.fine;
    });
    expect(fines).toEqual([0, 0, 20]);
    expect(ses.result.fines).toBe(20);
    expect(s.stats.wrong).toBe(3);
  });

  it('uuring üle uuringufondi: praksis maksab ületatud osast poole ise, auditiriski ei tule', async () => {
    const s = newGame();
    s.budget = 30;
    const ses = new DaySession(s, day({ patients: [patient({ correct: ['saatekiri'] }), patient({ correct: ['saatekiri'] }), patient({ correct: ['saatekiri'], referral: 'eriarst' })] }));
    ses.next();
    const first = ses.decide('saatekiri');
    expect(first.overBudget).toBe(true);
    expect(first.ownCost).toBe(Math.round(30 * OVER_FUND_SHARE)); // fondis oli 30 €, puudu jäi 30 €
    ses.next();
    expect(ses.decide('saatekiri').ownCost).toBe(Math.round(60 * OVER_FUND_SHARE));
    ses.next();
    expect(ses.decide('saatekiri')).toMatchObject({ overBudget: false, ownCost: 0 });
    expect(s.auditRisk).toBe(0);
    const own = Math.round(30 * OVER_FUND_SHARE) + Math.round(60 * OVER_FUND_SHARE);
    expect(ses.result.ownTests).toBe(own);
    const { ledger } = await import('../src/rules/evening');
    expect(ledger(s, ses.result, day()).expenses).toContainEqual(expect.objectContaining({ id: 'uuringud', amount: -own }));
  });

  it('telefon: heliseb, jääb vastamata või vastatakse', () => {
    const s = newGame();
    const burnout0 = s.burnout;
    const missed = new DaySession(s, day({ calls: [call()] }));
    expect(missed.advance(60).map((e) => e.kind)).toEqual(['ring']);
    expect(missed.advance(RING_MINUTES + 1).map((e) => e.kind)).toEqual(['missed']);
    expect(s.burnout).toBe(burnout0 + 5);
    const answered = new DaySession(s, day({ calls: [call({ cost: 7 })] }));
    answered.advance(60);
    answered.answer(answered.pickUp()!, 0);
    expect(s.allies).toBe(1);
    expect(answered.minute).toBe(67);
  });

  it('lahkumine kõne peale: uksed kinni, laua taga istuja ja ootajad jäävad vastu võtmata, ülejäänud kõned vastamata', () => {
    const s = newGame();
    const leave = call({ atMinute: 10, options: [{ label: 'Lähen', reply: 'Aitäh', endsDay: true, effects: { flag: 'laksin' } }] });
    const later = call({ atMinute: 300, ignore: { effects: { burnout: 2 }, note: 'hiljem vastamata' } });
    const ses = new DaySession(s, day({ patients: [patient({ id: '1', acute: true }), patient({ id: '2', acute: true }), patient({ id: '3', acute: true })], calls: [leave, later] }));
    ses.next();
    ses.decide('kinnita');
    ses.next(); // patsient 2 istub laua taga, kui telefon heliseb
    expect(ses.advance(10).map((e) => e.kind)).toEqual(['ring']);
    const burnout0 = s.burnout;
    ses.answer(ses.pickUp()!, 0);
    expect(ses.closed).toBe(true);
    expect(ses.current).toBeNull();
    expect(ses.canCallNext).toBe(false);
    expect(ses.nextPendingCall()).toBeUndefined();
    expect(s.burnout).toBe(burnout0 + 2);
    const r = ses.finish();
    expect(r.seen).toBe(1);
    expect(r.unseen).toBe(2);
    expect(s.listSize).toBe(1400 + 2 * UNSEEN_PENALTY);
    expect(s.flags).toContain('laksin');
  });

  it('päeva lõpp: uksed sulguvad, äge ootaja jääb abita (rikkumine), muu ootaja saab uue aja', () => {
    const s = newGame();
    const ses = new DaySession(s, day({ patients: [patient({ id: 'a', acute: true }), patient({ id: 'b', acute: false })] }));
    expect(ses.advance(DAY_LENGTH).map((e) => e.kind)).toEqual(['closed']);
    expect(ses.canCallNext).toBe(false);
    const r = ses.finish();
    expect(r).toMatchObject({ unseen: 1, rebooked: 1, left: 0 });
    expect(r.citations.map((c) => c.name)).toEqual(['Mari Maasikas']);
    expect(s.listSize).toBe(1400 + UNSEEN_PENALTY);
    expect(s.rebooked).toEqual([{ caseId: 'b', since: 1 }]);
    expect(s.month.violations).toBe(1);
  });
});

describe('vabad päevad', () => {
  it('nädalavahetus ja pühad võtavad läbipõlemist maha', async () => {
    const { applyRest, daysOffBetween, REST_PER_DAY_OFF } = await import('../src/rules/economy');
    const { newGame } = await import('../src/state/gameState');
    expect(daysOffBetween('2026-12-14', '2026-12-15')).toBe(0);
    expect(daysOffBetween('2026-12-18', '2026-12-21')).toBe(2);
    expect(daysOffBetween('2026-12-23', '2026-12-28')).toBe(4);
    expect(daysOffBetween('2026-12-29', undefined)).toBe(0);
    const s = newGame();
    s.burnout = 50;
    expect(applyRest(s, '2026-12-15', '2026-12-16')).toBeUndefined();
    expect(applyRest(s, '2026-12-18', '2026-12-21')).toBeTruthy();
    expect(s.burnout).toBe(50 - 2 * REST_PER_DAY_OFF);
    applyRest(s, '2026-12-23', '2026-12-28');
    expect(s.burnout).toBe(50 - 6 * REST_PER_DAY_OFF);
  });
});

describe('MegaKliiniku filiaal ja uus kuu', () => {
  it('ülemeelitamine kasvab vastuvõtmata patsientidega ja kahaneb õhtuse vastuvõtu ning liitlastega', async () => {
    const { applyPoaching, poachingLoss, ALLY_SAVE_MAX, EVENING_HOURS_BURNOUT, EVENING_HOURS_SAVE, POACH_PER_UNSEEN } = await import('../src/rules/economy');
    const s = newGame();
    expect(poachingLoss(s, undefined, 3)).toBe(0);
    expect(poachingLoss(s, 20, 0)).toBe(20);
    expect(poachingLoss(s, 20, 2)).toBe(20 + 2 * POACH_PER_UNSEEN);
    s.allies = 50;
    expect(poachingLoss(s, 20, 0)).toBe(20 - ALLY_SAVE_MAX);
    s.flags.push('ohtune_vastuvott');
    expect(poachingLoss(s, 20, 0)).toBe(20 - ALLY_SAVE_MAX - EVENING_HOURS_SAVE);
    const before = { list: s.listSize, burnout: s.burnout };
    expect(applyPoaching(s, 20, 0)).toBeTruthy();
    expect(s.listSize).toBe(before.list - (20 - ALLY_SAVE_MAX - EVENING_HOURS_SAVE));
    expect(s.burnout).toBe(before.burnout + EVENING_HOURS_BURNOUT);
  });

  it('uue kuu esimesel tööpäeval tuleb uus uuringufond, nimistu suuruse järgi', async () => {
    const { applyNewMonth, FUND, monthlyFund } = await import('../src/rules/economy');
    expect(monthlyFund(FUND.perList)).toBe(FUND.base);
    expect(monthlyFund(1000)).toBeLessThan(FUND.base);
    const s = newGame();
    s.budget = 0;
    expect(applyNewMonth(s, '2026-12-28', '2026-12-29')).toBeUndefined();
    expect(s.budget).toBe(0);
    expect(applyNewMonth(s, '2026-12-29', '2027-01-04')).toBeTruthy();
    expect(s.budget).toBe(monthlyFund(s.listSize));
  });
});
