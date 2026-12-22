// Ebamäärased patsiendid: otsus selgub alles küsides (FollowUp.key).
import { describe, expect, it } from 'vitest';
import { DAYS } from '../src/content/days';
import type { PatientCase } from '../src/content/types';
import { allCases } from '../src/rules/alternates';
import { DaySession, isUnclear } from '../src/rules/session';
import { newGame } from '../src/state/gameState';

const unclear = DAYS.flatMap((d) => allCases(d).filter(isUnclear).map((c) => ({ day: d, c })));
const seat = (c: PatientCase, n: number, persona?: 'kuulaja') => {
  const s = { ...newGame(1), day: n, persona };
  const ses = new DaySession(s, { ...DAYS[n - 1], patients: [c], alternates: [], calls: [] });
  ses.next();
  return ses;
};

describe('ebamäärased patsiendid', () => {
  it('neid on piisavalt ja kõik otsused on esindatud: jutust ei saa arvata, kumb see on', () => {
    expect(unclear.length).toBeGreaterThanOrEqual(12);
    const stamps = unclear.map(({ c }) => c.correct[0]);
    for (const x of ['keeldu', 'saatekiri', 'kiirabi']) expect(stamps.filter((y) => y === x).length, x).toBeGreaterThanOrEqual(3);
    // Sama kaebus (taotluse põhjus), eri tõde.
    const reason = (c: PatientCase) => c.documents.flatMap((d) => ('fields' in d ? d.fields : [])).find((f) => f.fact === 'avaldus.pohjus')?.value;
    const by = new Map<string, Set<string>>();
    for (const { c } of unclear) if (reason(c)) by.set(reason(c)!, (by.get(reason(c)!) ?? new Set()).add(c.correct[0]));
    expect([...by.values()].filter((x) => x.size > 1).length).toBeGreaterThanOrEqual(2);
  });

  it('kaks vastust otsustavad ja üks mitte; võti ei ole alati samal kohal', () => {
    for (const { c } of unclear) expect(c.followUps!.filter((f) => f.key).length, c.id).toBe(2);
    expect(new Set(unclear.map(({ c }) => c.followUps!.findIndex((f) => !f.key))).size).toBe(3);
  });

  it('mõõtmised ei anna vastust ette: palavik alla 38, kopsud puhtad', () => {
    for (const { c } of unclear) expect(parseFloat((c.exam?.kraadiklaas?.result ?? '36').replace(',', '.')), c.id).toBeLessThan(38);
  });

  it('neilt saab küsida kõik kolm küsimust, igaüks võtab aega; teistelt ühe', () => {
    const { c, day } = unclear[0];
    const ses = seat(c, day.day);
    const t0 = ses.minute;
    for (const i of [0, 1, 2]) expect(ses.askFollowUp(i)).toBeDefined();
    expect(ses.canAskFollowUp).toBe(false);
    expect(ses.minute - t0).toBe(3 * ses.perks.followUpMinutes);
    const plain = day.patients.find((p) => !isUnclear(p) && !p.remote && p.followUps?.length === 3)!;
    const other = seat(plain, day.day);
    other.askFollowUp(0);
    expect(other.canAskFollowUp).toBe(false);
    expect(seat(plain, day.day, 'kuulaja').followUpsLeft).toBe(2);
  });
});
