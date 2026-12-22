// Arsti enda kõned: telefon ei helise, arst helistab ise õele, koju või täna käinud patsiendile.
import { describe, expect, it } from 'vitest';
import { DAYS } from '../src/content/days';
import { DaySession, OUT_CALL } from '../src/rules/session';
import { newGame } from '../src/state/gameState';
import { EXTRA_CALL_IDS, EXTRA_CALLS, homeContacts, HOME_LINES, kaiLine, miaLine, todaysExtraCall, type ExtraOption } from '../src/content/outcalls';
import { promiseRule } from '../src/content/promises';
import { INBOX_FROM_DAY } from '../src/rules/inbox';

const fresh = () => {
  const s = newGame(0);
  const ses = new DaySession(s, { ...DAYS[0], calls: [] });
  return { s, ses };
};

describe('arsti enda kõned', () => {
  it('Maie ütleb, mis ootesaalis toimub, ja see võtab natuke aega', () => {
    const { ses } = fresh();
    const before = ses.minute;
    expect(ses.callOut('maie')).toContain(`Ootesaalis on ${ses.queue.length}`);
    expect(ses.minute - before).toBe(OUT_CALL.nurseCost);
  });

  it('enne PADI-t ei räägi Maie kirjadest, hiljem räägib', () => {
    expect(fresh().ses.callOut('maie')).not.toContain('PADI');
    const late = DAYS.find((d) => d.day >= INBOX_FROM_DAY)!;
    expect(new DaySession(newGame(0), { ...late, calls: [] }).callOut('maie')).toContain('PADI');
  });

  it('igaühele saab helistada üks kord päevas', () => {
    const { ses } = fresh();
    expect(ses.callOut('kai')).toBeDefined();
    expect(ses.callable('kai')).toBe(false);
    expect(ses.callOut('kai')).toBeUndefined();
  });

  it('kodune kõne toob rahu, aga kodune mure teeb rohkem muret', () => {
    const { s, ses } = fresh();
    s.burnout = 20;
    ses.callOut('kai');
    expect(s.burnout).toBe(20 + OUT_CALL.homeRelief);
    s.family.childSick = true;
    ses.callOut('mia');
    expect(s.burnout).toBe(20 + OUT_CALL.homeRelief + OUT_CALL.homeWorry);
  });

  it('patsiendile saab helistada alles siis, kui keegi täna käis; see kasvatab nimistut', () => {
    const { s, ses } = fresh();
    expect(ses.callable('patsient')).toBe(false);
    const c = ses.next()!.patient;
    ses.decide(c.correct[0], c.diagnosis);
    expect(ses.seenToday).toContain(c);
    const list = s.listSize;
    expect(ses.callOut('patsient', c)).toContain(c.name.split(' ')[0]);
    expect(s.listSize).toBe(list + OUT_CALL.patientList);
    expect(ses.callable('patsient')).toBe(false);
  });

  it('keeldutud või valesti otsustatud patsiendile tagasi helistada ei saa', () => {
    const { ses } = fresh();
    const c = ses.next()!.patient;
    const wrong = (['kinnita', 'keeldu'] as const).find((x) => !c.correct.includes(x))!;
    ses.decide(wrong, c.diagnosis);
    expect(ses.seenToday).not.toContain(c);
    expect(ses.callable('patsient')).toBe(false);
  });

  it('heliseva telefoniga ega pärast tööpäeva ei saa ise helistada', () => {
    const { ses } = fresh();
    ses.minute = ses.dayLength;
    ses.advance(1);
    expect(ses.canCallOut).toBe(false);
  });

  it('valik on iga päev teine: Kai ja Mia vahetuvad, paarispäeval saab helistada veel kellelegi', () => {
    const on = (n: number) => new DaySession(newGame(7), { ...DAYS[n - 1], calls: [] }).contacts;
    expect(on(3)).toEqual(['maie', 'kai']);
    expect(on(4)).toEqual(['maie', 'mia', 'eri']);
    // Kodune mure: näha on ka see, kelle mure on.
    expect(homeContacts(4, { hungry: 0, cold: 1, childSick: false })).toEqual(['kai', 'mia']);
    expect(homeContacts(3, { hungry: 0, cold: 0, childSick: true })).toEqual(['kai', 'mia']);
  });

  it('30 päeva jooksul ei kordu ükski kodune jutt ega lisakõne', () => {
    const days = DAYS.map((d) => d.day);
    expect(new Set(days.filter((d) => d % 2).map(kaiLine)).size).toBe(HOME_LINES);
    expect(new Set(days.filter((d) => d % 2 === 0).map(miaLine)).size).toBe(HOME_LINES);
    for (const seed of [1, 2, 3]) {
      const ids = days.flatMap((d) => todaysExtraCall(d, seed)?.id ?? []);
      expect(ids.length).toBe(15);
      expect(new Set(ids).size).toBe(15);
    }
    expect(todaysExtraCall(2, 1)!.id === todaysExtraCall(2, 2)!.id && todaysExtraCall(4, 1)!.id === todaysExtraCall(4, 2)!.id).toBe(false);
  });

  it('lisakõnes valid vastuse: see võtab oma aja, mõjub ja teist korda helistada ei saa', () => {
    const s = newGame(1);
    s.burnout = 30;
    const ses = new DaySession(s, { ...DAYS[3], calls: [] });
    const { options } = ses.extraCall!;
    const before = ses.minute;
    expect(ses.callOut('eri')).toBeUndefined(); // vastus valimata
    expect(ses.callable('eri')).toBe(true);
    const [money, list, burnout] = [s.money, s.listSize, s.burnout];
    const e = options[1].effects;
    expect(ses.callOut('eri', 1)).toBe(options[1].reply);
    expect(ses.minute - before).toBe(options[1].min);
    expect([s.money - money, s.listSize - list, s.burnout - burnout]).toEqual([e.money ?? 0, e.listSize ?? 0, e.burnout ?? 0]);
    expect(ses.callOut('eri', 0)).toBeUndefined();
  });

  it('iga lisakõne kaks vastust on päriselt erinevad ja kumbki ei ole teisest igas mõttes parem', () => {
    // Suurem on parem (raha, nimistu, fond, usaldus) või halvem (aeg, läbipõlemine, auditirisk).
    const score = (o: { min: number; effects: { money?: number; listSize?: number; budget?: number; trust?: number; burnout?: number; auditRisk?: number } }) => [
      o.effects.money ?? 0, o.effects.listSize ?? 0, o.effects.budget ?? 0, o.effects.trust ?? 0, -(o.effects.burnout ?? 0), -(o.effects.auditRisk ?? 0), -o.min,
    ];
    // Lubaduse mõju tuleb õhtul, kui seda peetakse.
    const whole = (o: ExtraOption) => ({ ...o, effects: { ...o.effects, ...(o.promise ? promiseRule(o.promise).kept : {}) } });
    for (const id of EXTRA_CALL_IDS) {
      const [a, b] = (EXTRA_CALLS[id] as readonly ExtraOption[]).map(whole).map(score);
      expect(a.some((x, i) => x > b[i]), `${id}: esimene`).toBe(true);
      expect(b.some((x, i) => x > a[i]), `${id}: teine`).toBe(true);
    }
  });
});
