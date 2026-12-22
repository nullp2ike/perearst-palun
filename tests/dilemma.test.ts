import { describe, expect, it } from 'vitest';
import { DAYS } from '../src/content/days';
import { DILEMMA_LATER, dilemmaFlag, DILEMMAS } from '../src/content/dilemmas';
import { RESIDENT, residentSays } from '../src/content/resident';
import { takeEveningNotes } from '../src/rules/evening';
import { DaySession } from '../src/rules/session';
import { TWIST } from '../src/rules/twist';
import { newGame } from '../src/state/gameState';
import type { Stamp } from '../src/content/types';

describe('nädala raske valik', () => {
  it('igal nädalal on täpselt üks', () => {
    const week = (day: number) => Math.floor((Date.parse(DAYS[day - 1].date) - Date.parse(DAYS[0].date)) / 6048e5);
    const weeks = DILEMMAS.map((d) => week(d.day));
    expect(weeks).toEqual([...new Set(DAYS.map((d) => week(d.day)))]);
  });

  it('kõik vastused maksavad midagi ja ükski ei lõpeta mängu ega päeva', () => {
    for (const d of DILEMMAS) {
      const call = DAYS[d.day - 1].calls.find((c) => c.dilemma)!;
      expect(call.options.length, d.key).toBe(3);
      for (const o of call.options) {
        expect(o.ending ?? o.endsDay, o.label).toBeFalsy();
        const e = o.effects!;
        const price = (e.burnout ?? 0) > 0 || (e.auditRisk ?? 0) > 0 || [e.money, e.trust, e.listSize].some((x) => (x ?? 0) < 0);
        const free = d.key === 'nimistukoht' && o === call.options[1]; // hind on väiksem nimistu kui esimesel valikul
        expect(price || free, `${d.key}: ${o.label}`).toBe(true);
      }
    }
  });

  it('tagajärg selgub õhtul mõne päeva pärast ja ainult ühe korra', () => {
    const d = DILEMMAS[0];
    const s = { ...newGame(), day: d.day };
    s.flags.push(dilemmaFlag(d.key, 0));
    expect(takeEveningNotes(s)).toEqual([]);
    s.day = d.day + DILEMMA_LATER;
    expect(takeEveningNotes(s)).toHaveLength(1);
    expect(takeEveningNotes(s)).toEqual([]);
  });
});

describe('resident Ats', () => {
  const day = DAYS.find((d) => d.twist === 'resident')!;
  const booked = day.patients.filter((p) => !p.remote && !p.walkIn);
  const wrong = booked.filter((p) => RESIDENT[p.id] && !p.correct.includes(RESIDENT[p.id]));
  const run = (pick: (his: Stamp, right: Stamp) => Stamp) => {
    const s = { ...newGame(), day: day.day };
    const ses = new DaySession(s, { ...day, calls: [], patients: booked });
    const said: string[] = [];
    while (ses.next()) {
      const c = ses.current!;
      if (!RESIDENT[c.id]) break;
      said.push(ses.decide(pick(ses.resident!.stamp, c.correct[0]), c.diagnosis).resident!);
    }
    return { s, ses, said };
  };

  it('tal on iga kutsutud patsiendi kohta arvamus: osa õigeid, osa valesid', () => {
    for (const p of booked) expect(RESIDENT, p.id).toHaveProperty(p.id);
    expect(wrong.length).toBeGreaterThanOrEqual(3);
    expect(wrong.length).toBeLessThan(booked.length);
  });

  it('sama patsiendi kohta ütleb ta alati sama (salvestus taastub)', () => {
    const c = booked[0];
    expect(residentSays(c, 7)).toEqual(residentSays(c, 7));
    expect(residentSays({ ...c, id: 'voor' }, 7)).toEqual(residentSays({ ...c, id: 'voor' }, 7));
  });

  it('vigade parandamine loeb, pime kinnitamine tõstab auditiriski', () => {
    const good = run((_, right) => right);
    expect(good.said).toContain('caught');
    expect(good.said).not.toContain('followed');
    expect(good.ses.result.resident!.caught).toBeGreaterThan(0);

    const blind = run((his) => his);
    const n = blind.ses.result.resident!.followed;
    expect(n).toBeGreaterThan(0);
    const before = blind.s.auditRisk;
    blind.ses.finish();
    expect(blind.s.auditRisk - before).toBeGreaterThanOrEqual(n * TWIST.residentRisk);
  });

  it('teistel päevadel teda ei ole', () => {
    const s = { ...newGame(), day: 1 };
    const ses = new DaySession(s, { ...DAYS[0], calls: [] });
    ses.next();
    expect(ses.resident).toBeUndefined();
  });
});
