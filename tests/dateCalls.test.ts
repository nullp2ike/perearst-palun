// Kuupäevakõned: õigel päeval helistades juhtub midagi, vihje tuleb varem õhtul ja telefon ise kuupäeva ei ütle.
import { describe, expect, it } from 'vitest';
import { DATE_CALL_COST, DATE_CALL_IDS, DATE_CALL_LATE, dateCall, dateCallNotes, dateCallTalk, dateCallWho } from '../src/content/dateCalls';
import { DAYS } from '../src/content/days';
import { ARCS } from '../src/content/arcs';
import { t } from '../src/i18n';
import { takeEveningNotes } from '../src/rules/evening';
import { DaySession } from '../src/rules/session';
import { newGame } from '../src/state/gameState';

const at = (day: number, flags: string[] = []) => {
  const s = newGame(0);
  s.day = day;
  s.burnout = 50;
  s.flags = [...flags];
  return { s, ses: new DaySession(s, { ...DAYS[day - 1], calls: [] }) };
};
const flagsOf = (id: (typeof DATE_CALL_IDS)[number]) => (dateCall(id).ifFlag ? [dateCall(id).ifFlag!] : []);

describe('kuupäevakõned', () => {
  it.each(DATE_CALL_IDS)('%s: vihje õhtul, siis number telefonis kuni hilinemise lõpuni', (id) => {
    const c = dateCall(id);
    expect(c.hint).toBeLessThan(c.day);
    expect(c.day + DATE_CALL_LATE).toBeLessThanOrEqual(DAYS.length);
    expect(takeEveningNotes(at(c.hint, flagsOf(id)).s)).toContain(t(`kp.${id}.hint`));
    for (const [day, seen] of [[c.hint, false], [c.hint + 1, true], [c.day + DATE_CALL_LATE, true], [c.day + DATE_CALL_LATE + 1, false]] as const) {
      if (day <= DAYS.length) expect(at(day, flagsOf(id)).ses.contacts.includes(`kp:${id}`), `päev ${day}`).toBe(seen);
    }
  });

  it.each(DATE_CALL_IDS)('%s: õigel päeval suurem mõju kui hiljem, vara ei juhtu midagi', (id) => {
    const day = dateCall(id).day;
    const run = (d: number) => {
      const { s, ses } = at(d, flagsOf(id));
      const before = { list: s.listSize, burnout: s.burnout, minute: ses.minute };
      const reply = ses.callOut(`kp:${id}`);
      expect(reply).toBe(dateCallTalk(id, d).reply);
      return { good: s.listSize - before.list + before.burnout - s.burnout, min: ses.minute - before.minute, s, ses };
    };
    const [early, right, late] = [run(day - 1), run(day), run(day + 1)];
    expect(early.good).toBe(0);
    expect(early.min).toBe(DATE_CALL_COST.early);
    expect(right.min).toBe(DATE_CALL_COST.talk);
    expect(late.good).toBeGreaterThan(0);
    expect(right.good).toBeGreaterThan(late.good);
    // Räägitud: täna on number veel nimekirjas (enam helistada ei saa), homme mitte.
    expect(right.ses.contacts).toContain(`kp:${id}`);
    expect(right.ses.callable(`kp:${id}`)).toBe(false);
    expect(new DaySession(right.s, { ...DAYS[day], calls: [] }).contacts).not.toContain(`kp:${id}`);
    // Vara helistades saab õigel päeval uuesti.
    expect(new DaySession(early.s, { ...DAYS[day - 1], calls: [] }).callable(`kp:${id}`)).toBe(true);
  });

  it.each(DATE_CALL_IDS)('%s: ununenud kõne jõuab õhtusse, räägitud kõne mitte', (id) => {
    const last = dateCall(id).day + DATE_CALL_LATE;
    const missed = t(`kp.${id}.missed`);
    expect(dateCallNotes({ day: last, flags: flagsOf(id) })).toContain(missed);
    expect(dateCallNotes({ day: last, flags: [...flagsOf(id), `helistatud:${id}`] })).not.toContain(missed);
  });

  it('kelle lugu nii ei läinud, sellest ei räägita', () => {
    const known = ARCS.flatMap((a) => a.visits.flatMap((v) => Object.values(v.onStamp ?? {}).concat(v.onCorrect ?? []).map((e) => e?.flag)));
    for (const id of DATE_CALL_IDS.filter((x) => dateCall(x).ifFlag)) {
      expect(known).toContain(dateCall(id).ifFlag);
      expect(at(dateCall(id).day).ses.contacts).not.toContain(`kp:${id}`);
      expect(dateCallNotes({ day: dateCall(id).hint, flags: [] })).not.toContain(t(`kp.${id}.hint`));
      expect(dateCallNotes({ day: dateCall(id).day + DATE_CALL_LATE, flags: [] })).not.toContain(t(`kp.${id}.missed`));
    }
  });

  it('vihjes nimetatud päev klapib kalendriga', () => {
    const dow = (id: 'merle' | 'virve' | 'hermiine' | 'urmas' | 'endel') => new Date(`${DAYS[dateCall(id).day - 1].date}T12:00:00`).getDay();
    expect([dow('merle'), dow('virve'), dow('hermiine'), dow('urmas'), dow('endel')]).toEqual([1, 2, 4, 1, 3]);
    expect(DAYS[dateCall('virve').day - 1].date).toBe('2027-01-05');
    expect(DAYS[dateCall('urmas').day - 1].date).toBe('2027-01-11');
    expect(DAYS[dateCall('arvo').day - 1].date).toBe('2027-01-26');
    // Endeli sünnipäev on ka ta isikutunnistusel.
    expect(DAYS[dateCall('endel').day - 1].date.slice(5)).toBe('01-20');
  });

  it('varane vastus ei ütle kuupäeva ette', () => {
    for (const id of DATE_CALL_IDS) {
      expect(t(`kp.${id}.early`)).not.toMatch(/\d|esmaspäev|teisipäev|kolmapäev|neljapäev|reede/i);
      expect(dateCallWho(id)).not.toMatch(/\d|sünnipäev/i);
    }
  });
});
