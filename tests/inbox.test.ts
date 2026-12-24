import { describe, expect, it } from 'vitest';
import { DAYS } from '../src/content/days';
import type { DayContent, PatientCase } from '../src/content/types';
import { dayChips } from '../src/rules/dayLog';
import { INBOX_FROM_DAY, ANSWERED_REWARD, canInvite, EKONSULT_COST, INBOX_CLOCK_SPEED, LATE_BURNOUT, UNANSWERED_PENALTY, VISITS_END } from '../src/rules/inbox';
import { rebookedCases } from '../src/rules/reschedule';
import { DaySession, UNSEEN_PENALTY } from '../src/rules/session';
import { NURSE_SHIFT } from '../src/rules/nurse';
import { newGame } from '../src/state/gameState';
import { t } from '../src/i18n';

const LOOK = { sex: 'N', age: 'kesk', skin: '#fff', hair: '#000', hairStyle: 'nutt', shirt: '#000' } as const;
function patient(over: Partial<PatientCase> = {}): PatientCase {
  return { id: 'x', name: 'Mari Maasikas', look: LOOK, lines: [], wants: 'leht', documents: [], correct: ['kinnita'], wrongReason: 'vale', ...over };
}
function message(id: string, over: Partial<PatientCase> = {}, remote: Partial<NonNullable<PatientCase['remote']>> = {}): PatientCase {
  return patient({ id, name: `Kiri ${id}`, remote: { text: `kiri ${id}`, ...remote }, ...over });
}
function day(over: Partial<DayContent> = {}): DayContent {
  return {
    day: 11, date: '2027-01-04', weekday: 'E', memoTitle: '', memo: [], rules: [], stamps: ['kinnita', 'keeldu', 'saatekiri', 'kiirabi', 'ekonsult'], tools: ['kraadiklaas'],
    digilugu: false, diagnosis: false, budget: true, patients: [], calls: [],
    newspaper: { masthead: '', headline: '', sub: '', side: [] }, ...over,
  };
}

describe('arvutitöö (PADI postkast)', () => {
  it('päevast 6 lõpeb vastuvõtt kell 14, enne seda kell 16 ja epideemia ajal kell 15', () => {
    expect([INBOX_FROM_DAY, VISITS_END]).toEqual([6, 360]);
    const s = newGame();
    expect(new DaySession(s, day({ day: 5 })).visitsEnd).toBe(480);
    expect(new DaySession(s, day()).visitsEnd).toBe(VISITS_END);
    expect(new DaySession(s, day({ visitsEnd: 480 })).visitsEnd).toBe(480);
    expect(DAYS.flatMap((d) => d.patients.filter((p) => p.remote).map(() => d.day)).every((d) => d >= INBOX_FROM_DAY)).toBe(true);
    for (const d of DAYS.filter((x) => x.day >= 21 && x.day <= 25)) expect(d.visitsEnd).toBe(420);
  });

  it('kiri ei istu ootesaalis; hommikune on kohe postkastis, hilisem saabub oma kellaajal', () => {
    const s = newGame();
    const ses = new DaySession(s, day({ patients: [patient({ id: 'p' }), message('a'), message('b', {}, { atMinute: 100 })] }));
    expect(ses.queue.map((p) => p.id)).toEqual(['p']);
    expect(ses.inbox.map((p) => p.id)).toEqual(['a']);
    expect(ses.nextMessageAt).toBe(100);
    const events = ses.advance(100);
    expect(events.some((e) => e.kind === 'message')).toBe(true);
    expect(ses.inbox.map((p) => p.id)).toEqual(['a', 'b']);
  });

  it('kell 14 suletakse uksed: uusi patsiente ei kutsuta, kirju saab avada', () => {
    const s = newGame();
    const ses = new DaySession(s, day({ patients: [patient({ id: 'p' }), message('a')] }));
    const events = ses.advance(VISITS_END);
    expect(events.map((e) => e.kind)).toContain('visitsClosed');
    expect(ses.canCallNext).toBe(false);
    expect(ses.canOpenMessage).toBe(true);
    expect(ses.atComputer).toBe(true); // pärast vastuvõttu on arst arvuti taga: kell liigub aeglasemalt
    ses.openMessage();
    expect(ses.isMessage).toBe(true);
    expect(ses.clockSpeed).toBe(INBOX_CLOCK_SPEED);
    expect(ses.useTool('kraadiklaas')).toBeUndefined();
  });

  it('kirjale kehtivad kirja õiged vastused; vastus loetakse', () => {
    const s = newGame();
    const ses = new DaySession(s, day({ patients: [message('a', { correct: ['kinnita'] }, { correct: ['vastuvott'], wrongReason: 'kutsu' })] }));
    expect(ses.openMessage()!.patient.correct).toEqual(['vastuvott']);
    const r = ses.decide('kinnita');
    expect(r.verdict.correct).toBe(false);
    expect(r.verdict.reason).toBe('kutsu');
    expect(r.citation!.fine).toBe(0); // kirja vale vastus ei too trahvi
    expect(ses.result.answered).toBe(1);
  });

  it('vastuvõtule kutsumine: kutsutu tuleb homme tavalise visiidina (Kaspar, kurguvalu)', () => {
    const s = newGame();
    const today = DAYS.find((d) => d.patients.some((p) => p.id === 'd19-kaspar'))!;
    const kaspar = today.patients.find((p) => p.id === 'd19-kaspar')!;
    const ses = new DaySession(s, { ...today, calls: [], patients: [kaspar] });
    expect(ses.openMessage()!.patient.correct).toEqual(['vastuvott']);
    const r = ses.decide('vastuvott');
    expect(r.invited).toBe(true);
    expect(r.verdict.correct).toBe(true);
    expect(ses.result.invited).toBe(1);
    expect(s.rebooked).toEqual([{ caseId: 'd19-kaspar', since: today.day, invited: true }]);
    const tomorrow = DAYS[DAYS.indexOf(today) + 1];
    const [back] = rebookedCases(s, tomorrow);
    expect(back.patient.remote).toBeUndefined();
    expect(back.patient.correct).toEqual(['kinnita']);
    expect(back.patient.exam?.streptotest).toBeDefined();
    expect(tomorrow.tools).toContain('streptotest');
  });

  it('ägedat kirja ei saa homseks lükata; teadmata e-kirja ka mitte', () => {
    expect(canInvite(message('a', { correct: ['kiirabi'] }))).toBe(false);
    expect(canInvite(message('a', { correct: ['keeldu'] }, { noInvite: true }))).toBe(false);
    expect(canInvite(message('a', { correct: ['kinnita'] }))).toBe(true);
    const s = newGame();
    const ses = new DaySession(s, day({ patients: [message('a', { correct: ['kiirabi'] })] }));
    ses.openMessage();
    const r = ses.decide('vastuvott');
    expect(r.invited).toBeUndefined();
    expect(r.verdict.correct).toBe(false);
    expect(s.rebooked).toEqual([]);
  });

  it('vastamata kiri: tavaline tuleb homme kohale, äge jääb abita (rikkumine)', () => {
    const s = newGame();
    const list = s.listSize;
    const ses = new DaySession(s, day({ patients: [message('a'), message('b', { correct: ['kiirabi'] })] }));
    const r = ses.finish();
    expect(r.unanswered).toBe(2);
    expect(r.unseen).toBe(1);
    expect(r.citations.map((c) => c.name)).toEqual(['Kiri b']);
    expect(s.rebooked).toEqual([{ caseId: 'a', since: 11 }]);
    expect(s.listSize).toBe(list + UNANSWERED_PENALTY + UNSEEN_PENALTY + NURSE_SHIFT.list);
  });

  it('õigesti lahendatud kiri kasvatab nimistut (mitte raha), vale ja kutse mitte', () => {
    const s = newGame();
    const list = s.listSize;
    const money = s.money;
    const ses = new DaySession(s, day({ patients: [message('a', { correct: ['kinnita'] }), message('b', { correct: ['kinnita'] }), message('c', { correct: ['vastuvott'] })] }));
    ses.advance(VISITS_END);
    ses.openMessage();
    expect(ses.decide('kinnita').verdict.correct).toBe(true);
    ses.openMessage();
    expect(ses.decide('keeldu').verdict.correct).toBe(false);
    ses.openMessage();
    expect(ses.decide('vastuvott').invited).toBe(true);
    const r = ses.finish();
    expect(r.answeredRight).toBe(1);
    expect(s.listSize).toBe(list + ANSWERED_REWARD + NURSE_SHIFT.list);
    expect(s.money).toBe(money);
    expect(dayChips(r).find((c) => c.id === 'answered')!.text).toBe(t('chip.answered', { n: 1, list: ANSWERED_REWARD }));
  });

  it('vastamata kiri maksab rohkem kui õige vastus annab', () => {
    expect(-UNANSWERED_PENALTY).toBeGreaterThan(ANSWERED_REWARD);
  });

  it('pärast kella nelja avatud kiri väsitab', () => {
    const s = newGame();
    const ses = new DaySession(s, day({ patients: [message('a')] }));
    ses.advance(480);
    expect(ses.closed).toBe(true);
    const b = s.burnout;
    expect(ses.openMessage()!.late).toBe(true);
    expect(s.burnout).toBe(b + LATE_BURNOUT);
    expect(ses.result.late).toBe(1);
  });

  it('e-konsultatsioon maksab uuringufondist, tagasi lükatud mitte', () => {
    const s = newGame();
    const budget = s.budget;
    const ses = new DaySession(s, day({ patients: [message('a', { correct: ['ekonsult'] }), message('b', { correct: ['saatekiri'], referral: 'eriarst' })] }));
    ses.openMessage();
    expect(ses.decide('ekonsult').verdict.correct).toBe(true);
    expect(s.budget).toBe(budget - EKONSULT_COST);
    ses.openMessage();
    expect(ses.decide('ekonsult').verdict.correct).toBe(false);
    expect(s.budget).toBe(budget - EKONSULT_COST);
  });

  it('kõne peale lahkudes jääb postkast kinni ja avatud kiri tagasi postkasti', () => {
    const s = newGame();
    const leave = { atMinute: 10, caller: 'Kai', topic: 'Kai helistas.', text: '…', options: [{ label: 'Lähen', reply: 'Hea', endsDay: true }], ignore: { note: 'vastamata' } };
    const ses = new DaySession(s, day({ patients: [message('a')], calls: [leave] }));
    ses.openMessage();
    ses.advance(20);
    ses.answer(ses.pickUp()!, 0);
    expect(ses.current).toBeNull();
    expect(ses.inbox.map((p) => p.id)).toEqual(['a']);
    expect(ses.canOpenMessage).toBe(false);
  });
});
