// Investeeringud praksisesse ja koju: igaühel on kasu ja hind (src/rules/investments.ts).
import { describe, expect, it } from 'vitest';
import { DAYS } from '../src/content/days';
import { needsAudit } from '../src/rules/audit';
import { perksOf } from '../src/rules/doctors';
import { dailyExpenses, NURSE, poachingLoss } from '../src/rules/economy';
import { eveningHours, settleEvening } from '../src/rules/evening';
import { canInvest, INVESTMENT_IDS, INVESTMENTS, investmentOffers, LAST_INVEST_DAY, owns, type InvestmentId } from '../src/rules/investments';
import { DAY_LENGTH, DaySession, type DayResult } from '../src/rules/session';
import { simulate, STRATEGIES } from '../src/sim/simulate';
import { addTrust, newGame, type GameState } from '../src/state/gameState';

const pay = { kute: true, toit: true, rohud: true };
const result = (): DayResult => ({ serviceFees: 0, fines: 0, citations: [], unseen: 0, rebooked: 0, left: 0, seen: 5, log: [], leftAt: DAY_LENGTH });
const at = (n: number, over: Partial<GameState> = {}): GameState => ({ ...newGame(), day: n, money: 300, ...over });
const own = (...investments: InvestmentId[]) => at(10, { investments });
const line = (s: GameState, id: string) => dailyExpenses(s).find((l) => l.id === id)?.amount;

describe('investeeringud', () => {
  it('praksisele ja koju on neid võrdselt; igaühel on kasu ja püsiv või ühekordne hind peale raha', () => {
    const place = (p: string) => INVESTMENT_IDS.filter((id) => INVESTMENTS[id].place === p).length;
    expect(place('praksis')).toBe(place('kodu'));
    for (const id of INVESTMENT_IDS) {
      const i = INVESTMENTS[id];
      const pro = [i.tools, i.trustGain, i.auditAt, i.keep, i.heating, (i.dailyBurnout ?? 0) < 0, (i.evening ?? 0) > 0].filter(Boolean);
      const con = [i.upkeep, i.coffee, i.smallTalk, i.lateStart, i.burnout, (i.evening ?? 0) < 0].filter(Boolean);
      expect(pro.length, `${id}: kasu`).toBeGreaterThan(0);
      expect(con.length, `${id}: hind`).toBeGreaterThan(0);
    }
  });

  it('ost võtab raha ja aega, hakkab mõjuma homsest ja sama asja teist korda osta ei saa', () => {
    const day = DAYS[4];
    const run = (buy?: InvestmentId) => {
      const s = at(5);
      const notes = settleEvening(s, day, result(), pay, new Set(), buy);
      return { s, notes };
    };
    const none = run();
    const pump = run('soojuspump');
    expect(none.s.money - pump.s.money).toBe(INVESTMENTS.soojuspump.price); // täna on küte veel vana hinnaga
    expect(pump.s.burnout).toBeGreaterThan(none.s.burnout);
    expect(pump.notes.length).toBe(none.notes.length + 1);
    expect(owns(pump.s, 'soojuspump')).toBe(true);
    expect(investmentOffers(pump.s)).not.toContain('soojuspump');
    expect(line(pump.s, 'kute')).toBe(-INVESTMENTS.soojuspump.heating!);
  });

  it('ei saa osta enne õiget päeva, viimastel õhtutel ega rahata', () => {
    expect(investmentOffers(at(1))).toEqual([]);
    expect(investmentOffers(at(2))).toEqual(['aparaat', 'koer']);
    expect(investmentOffers(at(LAST_INVEST_DAY))).toEqual([...INVESTMENT_IDS]);
    expect(investmentOffers(at(LAST_INVEST_DAY + 1))).toEqual([]);
    expect(canInvest('koer', 49, 4)).toBe('raha');
    expect(canInvest('ootesaal', 500, 2)).toBe('aeg');
    expect(canInvest('ootesaal', 500, 3)).toBeUndefined();
    const poor = at(5, { money: 0 });
    settleEvening(poor, DAYS[4], result(), pay, new Set(), 'soojuspump');
    expect(poor.investments).toBeUndefined();
  });

  it('praksis: kiiremad uuringud, kauem kohvi, hilisem audit, vähem lahkujaid ja pikem jutt', () => {
    expect(perksOf(own('aparaat')).tools).toBe(0.5);
    expect(line(own('aparaat'), 'ulalpidamine')).toBe(-INVESTMENTS.aparaat.upkeep!);
    const [a, b] = [own(), own('kohvinurk')];
    addTrust(a, 10);
    addTrust(b, 10);
    expect(b.trust - a.trust).toBe(5);
    expect(new DaySession(own('kohvinurk'), DAYS[9]).coffeeMinutes).toBe(new DaySession(own(), DAYS[9]).coffeeMinutes + 5);
    expect([needsAudit({ ...own(), auditRisk: 55 }), needsAudit({ ...own('raamatupidaja'), auditRisk: 55 })]).toEqual([true, false]);
    expect(poachingLoss(own(), 20, 0) - poachingLoss(own('ootesaal'), 20, 0)).toBe(INVESTMENTS.ootesaal.keep);
    expect(poachingLoss(own('ootesaal'), 3, 0)).toBe(0);
    expect(perksOf(own('ootesaal')).smallTalk).toBe(1);
  });

  it('kodu: koer ja madrats väsitavad vähem, aga võtavad aega; koduabi annab tunni', () => {
    const base = perksOf(own());
    expect(perksOf(own('koer', 'madrats')).dailyBurnout).toBe(base.dailyBurnout - 3);
    const hours = (...ids: InvestmentId[]) => eveningHours(DAYS[9], own(...ids), result()).total;
    expect([hours(), hours('koer'), hours('koduabi'), hours('koer', 'koduabi')]).toEqual([4, 3, 5, 4]);
    expect(new DaySession(own(), DAYS[9]).minute).toBe(0);
    expect(new DaySession(own('madrats'), DAYS[9]).minute).toBe(10);
  });

  it('eripärad liituvad arsti omadega; vana salvestus ilma väljata töötab', () => {
    expect(perksOf({ persona: 'kiire', investments: ['aparaat'] }).tools).toBe(0.25);
    expect(perksOf({ persona: 'valve', investments: ['koer', 'madrats'] }).dailyBurnout).toBe(0);
    expect(perksOf({})).toEqual(perksOf({ investments: [] }));
    expect(line(at(5), 'ode')).toBe(-NURSE.base);
  });

  it('tasakaal: üks läbimõeldud ost ei lõpeta mängu, kõike kohe ostja läheb pankrotti', () => {
    const st = STRATEGIES.find((x) => x.name.startsWith('perfect, activist'))!;
    for (const id of INVESTMENT_IDS) {
      const r = simulate({ ...st, invest: (o, _s, money) => (o.includes(id) && money >= INVESTMENTS[id].price + 20 ? id : undefined) }, 1);
      expect([r.ending, r.state.investments], id).toEqual(['jatkub', [id]]);
    }
    const all = [1, 2, 3].map((seed) => simulate({ ...st, invest: (o, _s, money) => o.find((id) => money >= INVESTMENTS[id].price) }, seed).ending);
    expect(all).toContain('pankrot');
  }, 60_000);
});
