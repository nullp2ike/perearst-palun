import { describe, expect, it } from 'vitest';
import { DAYS } from '../src/content/days';
import type { PatientCase } from '../src/content/types';
import { COST, DaySession, UNSEEN_PENALTY, WALK_IN_FROM_DAY } from '../src/rules/session';
import { NURSE_SHIFT } from '../src/rules/nurse';
import { newGame } from '../src/state/gameState';

const walkIns = DAYS.flatMap((d) => d.patients.filter((p) => p.walkIn).map((p) => ({ day: d, p })));
const find = (sameDay: boolean) => walkIns.find((w) => w.p.walkIn!.sameDay === sameDay)!;

function session(day = find(true).day) {
  const s = newGame(0); // seeme 0: keegi ei jää tulemata
  s.day = day.day;
  return { s, ses: new DaySession(s, day) };
}

/** Kell jõuab ilma ajata tulija saabumiseni. */
function arrive(ses: DaySession, p: PatientCase) {
  const events = ses.advance(p.walkIn!.atMinute - ses.minute);
  expect(events).toContainEqual({ kind: 'walkin', patient: p });
}

describe('ilma ajata tulijad: sisu', () => {
  it('tulevad alates reegli päevast, nii ägedad kui muud mured', () => {
    expect(walkIns.length).toBeGreaterThanOrEqual(5);
    for (const { day } of walkIns) expect(day.day).toBeGreaterThanOrEqual(WALK_IN_FROM_DAY);
    expect(walkIns.filter((w) => w.p.walkIn!.sameDay).length).toBeGreaterThanOrEqual(2);
    expect(walkIns.filter((w) => !w.p.walkIn!.sameDay).length).toBeGreaterThanOrEqual(2);
  });

  it('jõuavad kohale tööajal; ägedal on trahvi põhjus ja vahele võetuna on vaja tegutseda', () => {
    for (const { day, p } of walkIns) {
      const w = p.walkIn!;
      expect(w.atMinute, p.id).toBeGreaterThan(0);
      expect(w.atMinute, p.id).toBeLessThan((day.dayLength ?? 480) - 120);
      expect(w.triage.length, p.id).toBeGreaterThan(40);
      expect(w.bookedReply.length, p.id).toBeGreaterThan(0);
      if (w.sameDay) {
        expect(w.wrongReason, p.id).toBeTruthy();
        expect(p.correct, `${p.id}: ägeda haigestumisega ei saadeta lihtsalt ära`).not.toContain('keeldu');
      }
    }
  });
});

describe('ilma ajata tulijad: reeglid', () => {
  it('pole hommikuses järjekorras ja jõuvad ootesaali oma kellaajal', () => {
    const { p, day } = find(true);
    const { ses } = session(day);
    expect(ses.queue).not.toContain(p);
    expect(ses.nextWalkInAt).toBe(p.walkIn!.atMinute);
    ses.advance(p.walkIn!.atMinute - 1);
    expect(ses.walkInWaiting).toBeUndefined();
    arrive(ses, p);
    expect(ses.walkInWaiting).toBe(p);
    expect(ses.nextWalkInAt).not.toBe(p.walkIn!.atMinute);
  });

  it('laua taga istuja ajal ootab ta; otsus tuleb siis, kui laud vabaneb', () => {
    const { p, day } = find(true);
    const { ses } = session(day);
    ses.next();
    arrive(ses, p);
    expect(ses.walkInWaiting).toBeUndefined();
    ses.decide(ses.current!.correct[0], ses.current!.diagnosis);
    expect(ses.walkInWaiting).toBe(p);
  });

  it('vahele võetud tulija kutsutakse järgmisena ja otsus võtab aega', () => {
    const { p, day } = find(false);
    const { ses } = session(day);
    arrive(ses, p);
    const before = ses.minute;
    expect(ses.triage('vastu')).toEqual({ patient: p });
    expect(ses.minute).toBe(before + COST.triage);
    expect(ses.next()!.patient).toBe(p);
    expect(ses.decide(p.correct[0], p.diagnosis).verdict.correct).toBe(true);
  });

  it('muu murega tulijale aja andmine on õige: trahvi pole', () => {
    const { p, day } = find(false);
    const { ses, s } = session(day);
    arrive(ses, p);
    const list = s.listSize;
    expect(ses.triage('aeg')!.citation).toBeUndefined();
    expect(ses.queue).not.toContain(p);
    expect(s.listSize).toBe(list);
    // Aeg järgmiseks tööpäevaks: ta tuleb hommikul esimesena tagasi.
    expect(s.rebooked).toContainEqual({ caseId: p.id, since: day.day });
  });

  it('ägeda haigestumisega tulijale aja andmine on rikkumine', () => {
    const { p, day } = find(true);
    const { ses, s } = session(day);
    arrive(ses, p);
    const list = s.listSize;
    const r = ses.triage('aeg')!;
    expect(r.citation?.name).toBe(p.name);
    expect(r.citation?.reason).toBe(p.walkIn!.wrongReason);
    expect(ses.result.citations).toHaveLength(1);
    expect(s.listSize).toBe(list + (p.walkIn!.onBooked?.listSize ?? 0));
  });

  it('kelle kohta päeva lõpuks ei otsustatud, jääb vastu võtmata', () => {
    const { p, day } = find(true);
    const { ses, s } = session(day);
    while (ses.queue.length) ses.queue.pop();
    arrive(ses, p);
    ses.inbox.length = 0; // vastamata kirjad on omaette karistus (tests/inbox.test.ts)
    const list = s.listSize;
    expect(ses.finish().unseen).toBe(1);
    expect(s.listSize).toBe(list + UNSEEN_PENALTY + NURSE_SHIFT.list);
  });

  it('pärast uste sulgemist enam keegi ilma ajata ei tule', () => {
    const { p, day } = find(true);
    const { ses } = session(day);
    const events = ses.advance(10_000);
    expect(events.some((e) => e.kind === 'walkin')).toBe(false);
    expect(ses.walkInWaiting).toBeUndefined();
    expect(ses.nextWalkInAt).toBeUndefined();
    expect(ses.queue).not.toContain(p);
  });
});
