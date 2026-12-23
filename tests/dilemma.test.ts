import { describe, expect, it } from 'vitest';
import { DAYS } from '../src/content/days';
import { DILEMMA_LATER, dilemmaFlag, DILEMMAS } from '../src/content/dilemmas';
import { BACK_IDS, BACK_WRONG, RESIDENT, residentLevel, residentSays, TAUGHT_FLAG, type Taught } from '../src/content/resident';
import { takeEveningNotes } from '../src/rules/evening';
import { DaySession } from '../src/rules/session';
import { TWIST } from '../src/rules/twist';
import { allCases } from '../src/rules/alternates';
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

describe('resident Ats tuleb tagasi', () => {
  const first = DAYS.find((d) => d.twist === 'resident')!;
  const back = DAYS.find((d) => d.twist === 'resident_tagasi')!;
  const levels: Taught[] = ['oppis', 'poolik', 'pimesi'];
  const visitors = allCases(back).filter((p) => !p.remote);

  it('tal on iga patsiendi kohta õige ja (peale ühe) vale arvamus', () => {
    expect([...BACK_IDS].sort()).toEqual(visitors.map((p) => p.id).sort());
    for (const lv of levels)
      for (const p of visitors) {
        const right = p.correct.includes(residentSays(p, 1, lv).stamp);
        expect(right, `${lv} ${p.id}`).toBe(!BACK_WRONG[lv].includes(p.id));
      }
    const n = levels.map((lv) => BACK_WRONG[lv].length);
    expect(n).toEqual([...n].sort((a, b) => a - b));
    expect(n[0]).toBeGreaterThan(0); // ka hea õpilase tööd tuleb kontrollida
  });

  it('päeva 11 õpetus otsustab, kui hea ta on', () => {
    const teach = (pick: (his: Stamp, right: Stamp) => Stamp) => {
      const s = { ...newGame(), day: first.day };
      const ses = new DaySession(s, { ...first, calls: [], patients: first.patients.filter((p) => RESIDENT[p.id]) });
      while (ses.next()) {
        if (!RESIDENT[ses.current!.id]) break;
        ses.decide(pick(ses.resident!.stamp, ses.current!.correct[0]), ses.current!.diagnosis);
      }
      ses.finish();
      return residentLevel(s.flags);
    };
    expect(teach((_, right) => right)).toBe('oppis');
    expect(teach((his) => his)).toBe('pimesi');
    expect(residentLevel([])).toBe('poolik'); // testija mäng ilma 11. päevata
  });

  it('õppinud Ats mõõdab patsiendid ette ära: uuringud on poole kiiremad', () => {
    const at = (lv: Taught) => {
      const s = { ...newGame(), day: back.day };
      s.flags.push(TAUGHT_FLAG[lv]);
      return new DaySession(s, { ...back, calls: [] }).toolMinutes('kiirtest');
    };
    expect(at('oppis')).toBe(Math.ceil(at('poolik') / 2));
    expect(at('pimesi')).toBe(at('poolik'));
  });
});
