// Vaba aega ootavad kõrvaltegelased (src/content/standby.ts): Maie kutsub nad sisse ainult siis, kui aega on.
import { describe, expect, it } from 'vitest';
import { DAYS } from '../src/content/days';
import { isStandby, MIN_BOOKED, STANDBY } from '../src/content/standby';
import { allCases } from '../src/rules/alternates';
import { DaySession } from '../src/rules/session';
import { newGame } from '../src/state/gameState';

const cases = DAYS.flatMap((day) => allCases(day).filter(isStandby).map((c) => ({ day, c })));

describe('vaba aega ootavad patsiendid', () => {
  it('iga id on olemas, päeval jääb piisavalt ajaga patsiente ja esimesel päeval tulevad kõik kindlasti', () => {
    const ids = new Set(DAYS.flatMap((d) => d.patients.map((p) => p.id)));
    for (const id of STANDBY) expect(ids.has(id), id).toBe(true);
    for (const d of DAYS) {
      const booked = d.patients.filter((p) => !p.remote && !p.walkIn && !p.ifFlag && !isStandby(p));
      expect(booked.length, `päev ${d.day}`).toBeGreaterThanOrEqual(MIN_BOOKED);
    }
    expect(cases.some(({ day }) => [1, 29, 30].includes(day.day))).toBe(false);
  });

  it('nende puudumisest ei sõltu lugu ega kellegi elu', () => {
    const sure = DAYS.flatMap((d) => d.patients).filter((p) => !isStandby(p) && !p.ifFlag);
    const booked = new Set(sure.flatMap((p) => p.documents.flatMap((d) => d.evidenceId ?? [])));
    for (const { c } of cases) {
      expect(c.correct, c.id).not.toContain('kiirabi');
      expect(c.diagnosis, c.id).not.toBe('kopsupoletik');
      // Kuulamisel vajalik tõend peab olema ka mõnel kindla ajaga patsiendil, et see jõuaks rahuliku mängijani.
      for (const id of c.documents.flatMap((d) => d.evidenceId ?? [])) expect(booked.has(id), `${c.id}: ${id}`).toBe(true);
      expect([c.ifFlag, c.ifNotFlag, c.walkIn, c.remote].filter(Boolean), c.id).toEqual([]);
      // Andrese lipp toob ainult tema enda analüüsi vastuse (d12-andres): kui ta ei jõudnud arstile, siis seda kirja pole.
      if (c.id !== 'd9-andres') expect(JSON.stringify([c.onCorrect, c.onWrong]), c.id).not.toMatch(/flag/i);
    }
  });

  it('varusse pandud patsiendid on alles, aga mängu ei tule', () => {
    const reserve = DAYS.flatMap((d) => d.reserve ?? []);
    const inGame = new Set(DAYS.flatMap((d) => allCases(d).map((c) => c.id)));
    expect(reserve.length).toBeGreaterThan(0);
    for (const c of reserve) {
      expect(inGame.has(c.id), c.id).toBe(false);
      expect(STANDBY.has(c.id), c.id).toBe(false);
    }
  });

  it('keda ei jõutud kutsuda, ei jää vastu võtmata ega tule karistusega tagasi', () => {
    const day = DAYS[5];
    const s = newGame(0);
    s.day = 6;
    const ses = new DaySession(s, { ...day, calls: [] });
    expect(ses.queue.some(isStandby)).toBe(false);
    const booked = ses.queue.length;
    ses.advance(360);
    const r = ses.finish();
    expect(r.unseen + s.rebooked.length).toBeLessThanOrEqual(booked + day.patients.filter((p) => p.remote).length);
    expect(s.rebooked.some((x) => STANDBY.has(x.caseId))).toBe(false);
  });
});
