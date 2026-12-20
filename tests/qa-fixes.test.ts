// @vitest-environment happy-dom
// Testimisel leitud vead (detsember 2026): simulaatori lõputu tsükkel, sama inimene kaks korda järjekorras,
// vigane salvestus, kuu graafiku auditipäevad.
import { beforeEach, describe, expect, it } from 'vitest';
import { DAYS } from '../src/content/days';
import { applyAudit } from '../src/rules/audit';
import { monthLastDay, monthMarkers } from '../src/rules/month';
import { DaySession } from '../src/rules/session';
import { WAITED_TOO_LONG } from '../src/rules/reschedule';
import { remainingCalls, simulate, STRATEGIES } from '../src/sim/simulate';
import { clearSave, clearSnapshots, load, newGame, SAVE_KEY, saveSnapshot, SNAP_KEY, snapshotDays, restoreSnapshot } from '../src/state/gameState';

describe('simulaator: päeva lõpu kõned', () => {
  it('helisev kõne ei jäta kella seisma, kui järgmine kõne on juba käes', () => {
    const s = { ...newGame(1), day: 16 };
    const ses = new DaySession(s, DAYS[15]);
    ses.advance(170);
    expect(ses.ringing).not.toBeNull();
    expect(ses.nextPendingCall()).toBeDefined();
    remainingCalls(ses, () => {});
    expect(ses.nextPendingCall()).toBeUndefined();
    expect(ses.minute).toBeGreaterThan(170);
  });

  it('telefonile mitte vastav mängija mängib kuu lõpuni', () => {
    const st = STRATEGIES.find((x) => x.name === 'perfect, never answers the phone')!;
    for (const seed of [1, 2, 3]) expect(simulate(st, seed).days.length).toBeGreaterThan(0);
  });
});

describe('sama inimene ühel päeval ainult üks kord', () => {
  it('ootama jäetud vana visiit lõpeb, kui sama inimese uus visiit on täna', () => {
    const day = DAYS[23];
    const s = { ...newGame(0), day: 24, rebooked: [{ caseId: 'd19-elmar', since: 20 }] };
    const list = s.listSize;
    const ses = new DaySession(s, day);
    const ids = (ses as unknown as { queue: { id: string }[] }).queue.map((p) => p.id);
    expect(ids.filter((id) => id.endsWith('-elmar'))).toEqual(['d24-elmar']);
    expect(ses.result.left).toBe(1);
    expect(s.listSize).toBe(list + WAITED_TOO_LONG.listSize);
  });

  it('teise inimese vana visiit tuleb ikka hommikul esimesena', () => {
    const s = { ...newGame(0), day: 13, rebooked: [{ caseId: 'd8-asta', since: 9 }] };
    const ses = new DaySession(s, DAYS[12]);
    const ids = (ses as unknown as { queue: { id: string }[] }).queue.map((p) => p.id);
    expect(ids[0]).toBe('d8-asta');
    expect(ses.result.left).toBe(0);
  });
});

describe('vigane salvestus', () => {
  beforeEach(() => {
    clearSave();
    clearSnapshots();
  });

  it.each([['[]'], ['"str"'], ['42'], ['null'], ['{"day":0}'], ['{"day":"x"}'], ['{}']])('%s ei ole jätkatav mäng', (raw) => {
    localStorage.setItem(SAVE_KEY, raw);
    expect(load()).toBeNull();
  });

  it('vigased väljad saavad vaikeväärtuse, õiged jäävad', () => {
    localStorage.setItem(SAVE_KEY, JSON.stringify({ day: 5, money: 77, family: null, rebooked: null, flags: null, burnout: 'x', history: {} }));
    const s = load()!;
    expect(s.day).toBe(5);
    expect(s.money).toBe(77);
    expect(s.family).toEqual(newGame().family);
    expect(s.rebooked).toEqual([]);
    expect(s.flags).toEqual([]);
    expect(s.burnout).toBe(newGame().burnout);
    expect(s.history).toEqual([]);
    expect(() => new DaySession(s, DAYS[4])).not.toThrow();
  });

  it('vigane hommikuste seisude hoidla ei murra päeva algust', () => {
    for (const raw of ['null', '[]', '"x"', '{"3":null,"4":5}']) {
      localStorage.setItem(SNAP_KEY, raw);
      expect(snapshotDays()).toEqual([]);
      expect(restoreSnapshot(3)).toBeNull();
      expect(() => saveSnapshot({ ...newGame(1), day: 2 })).not.toThrow();
      expect(snapshotDays()).toEqual([2]);
    }
  });
});

describe('kuu graafiku auditipäevad', () => {
  it('mängu lõpetanud hommikune audit on graafiku viimane päev', () => {
    const r = simulate(STRATEGIES.find((x) => x.name === 'perfect, takes bribes')!, 1);
    expect(r.ending).toBe('litsents');
    const last = r.state.log!.at(-1)!.day;
    expect(r.state.auditDays).toContain(last + 1);
    expect(monthLastDay(r.state)).toBe(last + 1);
    expect(monthMarkers(r.state).some((m) => m.kind === 'audit' && m.day === last + 1)).toBe(true);
  });

  it('auditipäev tuleb applyAudit-ist', () => {
    const s = { ...newGame(1), day: 7 };
    applyAudit(s, { outcomes: [], fines: 0, points: 0, limit: 10, revoked: false });
    expect(s.auditDays).toEqual([7]);
  });

  it('vanal salvestusel ilma auditipäevadeta ei märgita esimest logitud päeva', () => {
    const entry = (day: number, audits: number) => ({ day, money: 0, burnout: 0, list: 1400, fines: 0, audits });
    const marks = monthMarkers({ log: [entry(7, 1), entry(8, 1), entry(9, 2)] });
    expect(marks.filter((m) => m.kind === 'audit').map((m) => m.day)).toEqual([9]);
  });
});
