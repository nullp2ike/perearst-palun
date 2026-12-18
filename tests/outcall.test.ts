// Arsti enda kõned: telefon ei helise, arst helistab ise õele, koju või täna käinud patsiendile.
import { describe, expect, it } from 'vitest';
import { DAYS } from '../src/content/days';
import { DaySession, OUT_CALL } from '../src/rules/session';
import { newGame } from '../src/state/gameState';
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
});
