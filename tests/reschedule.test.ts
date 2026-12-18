// Ooteajad, uued ajad ja Tervisekassa kvaliteeditasu.
import { describe, expect, it } from 'vitest';
import { DAYS } from '../src/content/days';
import type { PatientCase } from '../src/content/types';
import { BASE_FEE, qualityBonus, QUALITY } from '../src/rules/economy';
import { ledger } from '../src/rules/evening';
import { isAcute, MAX_WAIT_DAYS, POSTPONE_PENALTY, RESCHEDULE_FROM_DAY, WAITED_TOO_LONG } from '../src/rules/reschedule';
import { DaySession, UNSEEN_PENALTY } from '../src/rules/session';
import { newGame } from '../src/state/gameState';

const day = (n: number) => DAYS.find((d) => d.day === n)!;
const byId = (id: string) => DAYS.flatMap((d) => d.patients).find((p) => p.id === id)!;

describe('kas mure on äge', () => {
  it('haigusleht, palavik ja kiirabi on ägedad; retsepti pikendus ei ole', () => {
    expect(isAcute(day(1).patients[0], day(1).date)).toBe(true);
    expect(isAcute(byId('d8-ene'), day(8).date)).toBe(false);
    expect(isAcute(byId('d16-rando'), day(16).date)).toBe(true);
  });

  it('kuupäevast sõltuv juhtum (nt 30 päeva reegel) on äge: homme oleks õige otsus teine', () => {
    expect(isAcute(byId('d2-endel'), day(2).date)).toBe(true);
  });

  it('tõendi- ja andmetaotlus ning vaktsiinisoov võivad oodata; töövõimetusleht teise eest ei või', () => {
    for (const id of ['d7-heino', 'd10-helgi', 'd12-kaja', 'd18-arvo', 'd27-anneli']) expect(isAcute(byId(id), day(Number(id.slice(1, id.indexOf('-')))).date), id).toBe(false);
    expect(isAcute(byId('d30-vaike'), day(30).date)).toBe(true);
  });

  it('juhtum võib seda üle kirjutada', () => {
    expect(isAcute(byId('d9-salme'), day(9).date)).toBe(true);
    expect(isAcute({ ...byId('d8-ene'), acute: true }, day(8).date)).toBe(true);
  });

  it('ilma ajata tulija puhul otsustab õe hinnang', () => {
    for (const d of DAYS) for (const p of d.patients.filter((x) => x.walkIn)) expect(isAcute(p, d.date)).toBe(p.walkIn!.sameDay);
  });
});

describe('uus aeg', () => {
  const acuteIndex = (ses: DaySession) => ses.queue.findIndex((p) => ses.isAcute(p));
  const calmIndex = (ses: DaySession) => ses.queue.findIndex((p) => !ses.isAcute(p));

  it('enne päeva 8 ei saa mängija ise uut aega anda', () => {
    const ses = new DaySession(newGame(0), day(RESCHEDULE_FROM_DAY - 1));
    expect(ses.canReschedule).toBe(false);
    expect(ses.reschedule(0)).toBeUndefined();
  });

  it('mitteägedale uus aeg: tuleb järgmisel tööpäeval esimesena, sama murega', () => {
    const s = newGame(0);
    const ses = new DaySession(s, day(8));
    const i = calmIndex(ses);
    const p = ses.queue[i];
    const list = s.listSize;
    const r = ses.reschedule(i)!;
    expect(r.citation).toBeUndefined();
    expect(ses.queue).not.toContain(p);
    expect(s.listSize).toBe(list);
    ses.advance(10_000);
    ses.finish();
    const tomorrow = new DaySession(s, day(9));
    expect(tomorrow.queue[0].id).toBe(p.id);
    expect(tomorrow.waitedDays(tomorrow.queue[0])).toBe(1);
    expect(s.rebooked).toEqual([]);
  });

  it('ägeda murega patsiendi koju saatmine on rikkumine: trahvikviitung ja ta läheb mujale', () => {
    const s = newGame(0);
    const ses = new DaySession(s, day(8));
    const i = acuteIndex(ses);
    const list = s.listSize;
    const r = ses.reschedule(i)!;
    expect(r.citation?.name).toBe(r.patient.name);
    expect(s.listSize).toBe(list + UNSEEN_PENALTY);
    expect(s.month.violations).toBe(1);
    expect(ses.result.unseen).toBe(1);
    expect(s.rebooked).toEqual([]);
  });

  it('iga järgmine edasilükkamine ajab närvi; üle 5 tööpäeva ootaja lahkub ja kaebab', () => {
    const s = newGame(0);
    const p = byId('d8-ene');
    s.rebooked = [{ caseId: p.id, since: 8 }];
    const ses = new DaySession(s, day(9));
    const list = s.listSize;
    ses.reschedule(ses.queue.findIndex((x) => x.id === p.id));
    expect(s.listSize).toBe(list + POSTPONE_PENALTY);
    expect(s.rebooked).toEqual([{ caseId: p.id, since: 8 }]);

    const late = newGame(0);
    late.rebooked = [{ caseId: p.id, since: 9 - MAX_WAIT_DAYS }];
    const ses2 = new DaySession(late, day(9));
    const r = ses2.reschedule(ses2.queue.findIndex((x) => x.id === p.id))!;
    expect(r.left).toBe(true);
    expect(late.listSize).toBe(1400 + WAITED_TOO_LONG.listSize);
    expect(late.auditRisk).toBe(WAITED_TOO_LONG.auditRisk);
    expect(late.month.violations).toBe(1);
    expect(late.rebooked).toEqual([]);
  });

  it('ilma ajata tulija, kellele anti aeg, tuleb järgmisel päeval ajaga ja taotlus algab sellest päevast', () => {
    const d = DAYS.find((x) => x.patients.some((p) => p.walkIn && !p.walkIn.sameDay && p.documents.some((doc) => doc.kind === 'avaldus')))!;
    const p = d.patients.find((x) => x.walkIn && !x.walkIn.sameDay && x.documents.some((doc) => doc.kind === 'avaldus'))!;
    const next = DAYS.find((x) => x.day === d.day + 1)!;
    const s = newGame(0);
    s.rebooked = [{ caseId: p.id, since: d.day }];
    const ses = new DaySession(s, next);
    const back = ses.queue[0];
    expect(back.id).toBe(p.id);
    expect(back.walkIn).toBeUndefined();
    expect(ses.isAcute(back)).toBe(false);
    const start = back.documents.flatMap((doc) => doc.fields).find((f) => f.fact === 'avaldus.alates');
    expect(start?.value).toBe(next.date.split('-').reverse().join('.'));
  });
});

describe('raha: pearaha, baasraha ja kvaliteeditasu', () => {
  const result = { serviceFees: 0, fines: 0, citations: [], unseen: 0, rebooked: 0, left: 0, seen: 0, log: [] };

  it('visiidi eest tasu pole: tulu on pearaha ja baasraha', () => {
    const s = newGame();
    const ids = ledger(s, result, day(3)).income.map((l) => l.id);
    expect(ids).toEqual(['pearaha', 'baasraha']);
    expect(ledger(s, result, day(3)).income[1].amount).toBe(BASE_FEE);
  });

  it('kvaliteeditasu tuleb kuu viimasel tööpäeval', () => {
    const s = newGame();
    s.month = { seen: 60, correct: 60, prevention: 1, violations: 0 };
    const months = DAYS.filter((d) => ledger(s, result, d).income.some((l) => l.id === 'kvaliteet')).map((d) => d.day);
    expect(months).toEqual([10, 30]);
  });

  it('õigete otsuste osakaal, ennetus ja ooteaja rikkumised', () => {
    expect(qualityBonus({ seen: 50, correct: 50, prevention: 0, violations: 0 })).toBe(QUALITY.max);
    expect(qualityBonus({ seen: 50, correct: 50, prevention: 2, violations: 0 })).toBe(QUALITY.max + 2 * QUALITY.perPrevention);
    expect(qualityBonus({ seen: 50, correct: 50, prevention: 0, violations: 1 })).toBe(QUALITY.max + QUALITY.perViolation);
    expect(qualityBonus({ seen: 10, correct: 8, prevention: 0, violations: 0 })).toBeLessThan(QUALITY.max / 2);
    expect(qualityBonus({ seen: 10, correct: 5, prevention: 0, violations: 3 })).toBe(0);
  });

  it('otsused ja ennetus lähevad kuu arvestusse', () => {
    const s = newGame(0);
    const ses = new DaySession(s, day(3));
    const c = ses.next()!.patient as PatientCase;
    ses.decide(c.correct[0], c.diagnosis);
    expect(s.month).toMatchObject({ seen: 1, correct: 1 });
  });
});

describe('sisu: kes võib oodata, peab sobima ka järgmisse päeva', () => {
  it('järgmisel päeval on tema õige tempel ja diagnoos olemas', () => {
    const bad: string[] = [];
    DAYS.forEach((d, i) => {
      const next = DAYS[i + 1];
      if (!next) return;
      for (const c of d.patients) {
        if (isAcute(c, d.date)) continue;
        if (!c.correct.some((st) => next.stamps.includes(st))) bad.push(`${c.id}: tempel`);
        const needDx = next.diagnosis && c.diagnosis && !c.correct.every((st) => st === 'keeldu');
        if (needDx && next.diagnoses && !next.diagnoses.includes(c.diagnosis!)) bad.push(`${c.id}: diagnoos ${c.diagnosis}`);
      }
    });
    expect(bad).toEqual([]);
  });
});
