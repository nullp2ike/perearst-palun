// Usaldus õde Maiega: kohvipausid, tema abi ja MegaKliiniku pakkumine (src/rules/maie.ts).
import { describe, expect, it } from 'vitest';
import { COFFEE_TALKS } from '../src/content/maie';
import { DAYS } from '../src/content/days';
import type { DayContent, PatientCase } from '../src/content/types';
import { dailyExpenses, NURSE } from '../src/rules/economy';
import { allCases } from '../src/rules/alternates';
import { COFFEE, maieLevel, NURSE_TOOLS, secondLook, THINK_MINUTES, TRUST, TRUST_EARLY, TRUST_LOW } from '../src/rules/maie';
import { DayRecorder, replay } from '../src/rules/midday';
import { DaySession } from '../src/rules/session';
import { simulate, STRATEGIES } from '../src/sim/simulate';
import { newGame, TRUST_START, type GameState } from '../src/state/gameState';
import { fmtClock } from '../src/ui';

const start = (day: number, patch: Partial<GameState> = {}, extra: Partial<DayContent> = {}) => {
  const s = Object.assign(newGame(1), { day }, patch);
  return { s, ses: new DaySession(s, { ...DAYS[day - 1], calls: [], ...extra }) };
};
const find = (id: string): { day: DayContent; c: PatientCase } => {
  const day = DAYS.find((d) => allCases(d).some((c) => c.id === id))!;
  return { day, c: allCases(day).find((c) => c.id === id)! };
};
const withCase = (id: string, trust: number, patch: Partial<PatientCase> = {}) => {
  const { day, c } = find(id);
  const x = start(day.day, { trust }, { patients: [{ ...c, ...patch }], alternates: [], twist: undefined });
  x.ses.next();
  return { ...x, c };
};
const pick = (ses: DaySession, result: string) => ses.coffee!.part.options.findIndex((o) => o.result === result);

/** Sama päev kell 11, kui Maie juba kohvi pakub. */
const atEleven = (ses: DaySession) => Object.assign(ses, { minute: COFFEE.from });

describe('kohvipausid', () => {
  it('enne kella 11 kohvi ei pakuta', () => {
    const { ses } = start(2);
    expect(fmtClock(COFFEE.from)).toBe('11:00');
    expect(ses.coffee).toBeUndefined();
    expect(ses.drinkCoffee(0)).toBeUndefined();
    ses.minute = COFFEE.from - 1;
    expect(ses.coffee).toBeUndefined();
    expect(atEleven(ses).coffee).toBeDefined();
  });

  it('igal jutul on kolm eri tulemusega vastust ja õige vastus ei ole alati samas kohas', () => {
    for (const x of COFFEE_TALKS)
      for (const p of [x.tell, x.recall]) expect(p.options.map((o) => o.result).sort(), x.id).toEqual(['halb', 'hea', 'neutraalne']);
    for (const part of ['tell', 'recall'] as const) expect(new Set(COFFEE_TALKS.map((x) => x[part].options.findIndex((o) => o.result === 'hea'))).size).toBe(3);
  });

  it('paus võtab kümme minutit, on kord päevas ja ainult vaba laua ajal', () => {
    const { s, ses } = start(2);
    atEleven(ses);
    const at = ses.minute;
    expect(ses.drinkCoffee(pick(ses, 'hea'))).toBeTruthy();
    expect(ses.minute - at).toBe(COFFEE.minutes);
    expect(s.trust).toBe(TRUST_START + TRUST.tell.hea);
    expect(ses.coffee).toBeUndefined();
    expect(ses.drinkCoffee(0)).toBeUndefined();
    const busy = atEleven(start(2).ses);
    busy.next();
    expect(busy.coffee).toBeUndefined();
  });

  it('mõni päev hiljem saab näidata, et kuulasid; see loeb kõige rohkem', () => {
    const { s, ses } = start(2);
    atEleven(ses);
    ses.drinkCoffee(pick(ses, 'hea'));
    const before = s.trust;
    expect(atEleven(new DaySession(s, DAYS[2])).coffee).toBeUndefined();
    const later = atEleven(new DaySession(s, DAYS[4]));
    expect(later.coffee).toMatchObject({ recall: true, talk: { id: COFFEE_TALKS[0].id } });
    later.drinkCoffee(pick(later, 'hea'));
    expect(s.trust - before).toBe(TRUST.recall.hea);
    expect(TRUST.recall.hea).toBeGreaterThan(TRUST.tell.hea);
    expect(atEleven(new DaySession(s, DAYS[4])).coffee).toMatchObject({ recall: false, talk: { id: COFFEE_TALKS[1].id } });
  });

  it('kui Maiet pole tööl, pole ka kohvi ega abi', () => {
    for (const { ses } of [start(14, { trust: 100 }), start(18, { trust: 100, flags: ['maie_lahkus'] })]) {
      expect(atEleven(ses).coffee).toBeUndefined();
      expect(ses.maie).toBe(0);
    }
  });

  it('kes iga jutu ära kuulab, jõuab kõik kaheksa ka meenutada', () => {
    const s = newGame(1);
    for (const day of DAYS.slice(0, 29)) {
      const ses = atEleven(new DaySession(s, { ...day, twist: undefined }));
      if (ses.coffee) ses.drinkCoffee(pick(ses, 'hea'));
    }
    expect(Object.values(s.coffee).filter((x) => x.recalled)).toHaveLength(COFFEE_TALKS.length);
  });
});

describe('usaldus tööst', () => {
  it('altkäemaks maksab usaldust, väike tänukink mitte', () => {
    const { ses, s } = withCase('d5-mart', 50, { bribe: { item: 'Ümbrik', text: '', accept: { money: 40 } } as never });
    ses.takeBribe();
    expect(s.trust).toBe(50 + TRUST.bribe);
    const small = withCase('d5-mart', 50, { bribe: { item: 'Moos', text: '', small: true, accept: {} } as never });
    small.ses.takeBribe();
    expect(small.s.trust).toBe(50);
  });

  it('abita jäänud ägedad patsiendid maksavad usaldust, tühi ootesaal toob seda juurde', () => {
    const { c } = find('d22-gert');
    const { s, ses } = start(22, { trust: 50 }, { patients: [c], alternates: [] });
    const { unseen } = ses.finish();
    expect(unseen).toBeGreaterThan(0);
    expect(s.trust).toBe(50 + Math.max(TRUST.unseenMax, TRUST.unseen * unseen));
    const done = start(22, { trust: 50 }, { patients: [], alternates: [] });
    done.ses.finish();
    expect(done.s.trust).toBe(50 + TRUST.cleanDay);
  });

  it('usaldus jääb 0 ja 100 vahele', () => {
    const { s, ses } = start(2, { trust: 1 });
    atEleven(ses);
    ses.drinkCoffee(pick(ses, 'halb'));
    expect(s.trust).toBe(0);
  });
});

describe('abi', () => {
  it('kolleeg ütleb, mida ta ootesaalis märkas; võõras ei ütle', () => {
    expect(withCase('d5-mart', TRUST.levels[0]).ses.maieHint).toBeTruthy();
    expect(withCase('d5-mart', TRUST.levels[0] - 1).ses.maieHint).toBeUndefined();
  });

  it('partner mõõdab kord päevas ja arsti aega ei kulu; tulemus loeb nagu enda mõõdetu', () => {
    expect(withCase('d7-asko', TRUST.levels[1] - 1).ses.nurseTools).toEqual([]);
    const { ses, c } = withCase('d7-asko', TRUST.levels[1]);
    const at = ses.minute;
    expect(ses.nurseTools.every((x) => NURSE_TOOLS.includes(x))).toBe(true);
    expect(ses.nurseMeasure('vererohk')?.result).toEqual(c.exam!.vererohk);
    expect(ses.minute).toBe(at);
    expect(ses.hasUsedTool('vererohk')).toBe(true);
    expect(ses.nurseMeasure('kraadiklaas')).toBeUndefined();
    expect(ses.decide('keeldu').confessions).toHaveLength(1);
  });

  it('sõber näitab kord päevas, kuhu vaadata', () => {
    expect(withCase('d11-allan', TRUST.levels[2] - 1).ses.askMaie()).toBeUndefined();
    const { ses } = withCase('d11-allan', TRUST.levels[2]);
    const at = ses.minute;
    expect(ses.askMaie()).toBeTruthy();
    expect(ses.minute - at).toBe(THINK_MINUTES);
    expect(ses.askMaie()).toBeUndefined();
  });

  it('Maie arvamus ei ütle kunagi vastust: ei vastuolu küsimust, faktide sisu ega templit', () => {
    for (const day of DAYS)
      for (const c of allCases(day)) {
        const text = secondLook(c, day);
        expect(text, c.id).toBeTruthy();
        for (const d of c.discrepancies ?? []) expect(text.includes(d.question), c.id).toBe(false);
        expect(text, c.id).not.toMatch(/keeldu|kinnita|kiirabi|saatekirja? vaja/i);
      }
  });

  it('sõber ei saada mõõtma seda, mis on juba mõõdetud', () => {
    const { day, c } = find('d22-gert');
    expect(secondLook(c, day, new Set(['pulsoks']))).not.toBe(secondLook(c, day));
  });

  it('uut abi tutvustab Maie üks kord', () => {
    const { s, ses } = start(6, { trust: TRUST.levels[0] });
    expect(ses.newHelp).toBe(1);
    expect(new DaySession(s, DAYS[6]).newHelp).toBeUndefined();
  });
});

describe('pooleli päev', () => {
  it('kohv, mõõtmine ja arvamus on pärast jätkamist alles', () => {
    const s = Object.assign(newGame(1), { day: 7, trust: 80 });
    const begin = structuredClone(s);
    const day = { ...DAYS[6], calls: [] };
    const ses = new DaySession(s, day);
    const rec = new DayRecorder(ses);
    ses.drinkCoffee(0);
    ses.next();
    ses.nurseMeasure('vererohk');
    ses.askMaie();
    const again = new DaySession(begin, day);
    replay(again, JSON.parse(JSON.stringify(rec.save().actions)));
    expect(begin).toEqual(s);
    expect([again.minute, again.canAskMaie, again.nurseTools, again.hasUsedTool('vererohk')]).toEqual([ses.minute, false, [], true]);
  });
});

describe('MegaKliiniku pakkumine', () => {
  const maieCalls = (day: number, s: Partial<GameState>) => start(day, s, { calls: DAYS[day - 1].calls }).ses.calls.filter((c) => c.caller.includes('Maie'));
  const wage = (s: GameState) => -dailyExpenses(s).find((l) => l.id === 'ode')!.amount;

  it('igal usaldusel tuleb päeval 17 täpselt üks jutt, kui seda päeval 16 ei lahendatud', () => {
    for (const trust of [0, TRUST_LOW - 1, TRUST_LOW, TRUST_EARLY, 100]) expect(maieCalls(17, { trust })).toHaveLength(1);
    expect(maieCalls(17, { trust: 100, flags: ['maie_palk'] })).toHaveLength(0);
    expect(maieCalls(16, { trust: TRUST_EARLY - 1 })).toHaveLength(0);
    expect(maieCalls(16, { trust: TRUST_EARLY })).toHaveLength(1);
  });

  it('mida suurem usaldus, seda väiksem palgatõus', () => {
    const cost = (day: number, trust: number) => {
      const { s, ses } = start(day, { trust }, { calls: maieCalls(day, { trust }) });
      ses.advance(ses.calls[0].atMinute + 1);
      ses.answer(ses.pickUp()!, 0);
      expect(s.flags).toContain('maie_palk');
      return wage(s);
    };
    expect([cost(16, TRUST_EARLY), cost(17, TRUST_LOW), cost(17, 0)]).toEqual([NURSE.raisedFriend, NURSE.raised, NURSE.raisedStranger]);
  });
});

describe('terve mäng', () => {
  const play = (name: string, seed: number) => simulate(STRATEGIES.find((x) => x.name === name)!, seed);
  it('sõbrast arst jõuab viimasele tasemele ja maksab vähem, külm arst jääb võõraks', () => {
    for (const seed of [1, 2, 3]) {
      const friend = play('perfect, friends with Maie', seed);
      const cold = play('perfect, cold to Maie', seed);
      expect(maieLevel(friend.state)).toBe(3);
      expect(friend.state.nurseWage).toBe(NURSE.raisedFriend);
      expect(maieLevel(cold.state)).toBe(0);
      expect(cold.state.nurseWage).toBe(NURSE.raisedStranger);
      // Kes lihtsalt teeb head tööd, aga kohvi ei joo, ei ole Maiele võõras.
      expect(play('perfect, careful (30 s)', seed).state).toMatchObject({ flags: expect.arrayContaining(['maie_palk']) });
      expect(play('perfect, careful (30 s)', seed).state.nurseWage).toBeUndefined();
      expect(friend.ending).toBe('jatkub');
    }
  });
});
