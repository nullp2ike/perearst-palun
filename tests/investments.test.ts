// Investeeringud praksisesse: igaühel on kasu ja hind (src/rules/investments.ts).
import { describe, expect, it } from 'vitest';
import { DAYS } from '../src/content/days';
import { needsAudit } from '../src/rules/audit';
import { perksOf } from '../src/rules/doctors';
import { dailyExpenses, NURSE, poachingLoss } from '../src/rules/economy';
import { settleEvening } from '../src/rules/evening';
import { canInvest, INVESTMENT_IDS, INVESTMENTS, investmentList, investmentOffers, LAST_INVEST_DAY, owns, refundRemoved, type InvestmentId } from '../src/rules/investments';
import { DAY_LENGTH, DaySession, type DayResult } from '../src/rules/session';
import { simulate, sometimesRight, STRATEGIES, type Strategy } from '../src/sim/simulate';
import { addTrust, newGame, type GameState } from '../src/state/gameState';

const pay = { kute: true, toit: true, rohud: true };
const result = (): DayResult => ({ serviceFees: 0, fines: 0, citations: [], unseen: 0, rebooked: 0, left: 0, seen: 5, log: [], leftAt: DAY_LENGTH });
const at = (n: number, over: Partial<GameState> = {}): GameState => ({ ...newGame(), day: n, money: 300, ...over });
const own = (...investments: InvestmentId[]) => at(10, { investments });
const line = (s: GameState, id: string) => dailyExpenses(s).find((l) => l.id === id)?.amount;

describe('investeeringud', () => {
  it('igaühel on kasu ja püsiv hind peale raha', () => {
    for (const id of INVESTMENT_IDS) {
      const i = INVESTMENTS[id];
      expect([i.tools, i.trustGain, i.auditAt, i.keep].filter(Boolean).length, `${id}: kasu`).toBeGreaterThan(0);
      expect([i.upkeep, i.coffee, i.smallTalk].filter(Boolean).length, `${id}: hind`).toBeGreaterThan(0);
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
    const kit = run('aparaat');
    expect(none.s.money - kit.s.money).toBe(INVESTMENTS.aparaat.price); // hooldus läheb maksma alles homsest
    expect(kit.notes.length).toBe(none.notes.length + 1);
    expect(owns(kit.s, 'aparaat')).toBe(true);
    expect(investmentOffers(kit.s)).not.toContain('aparaat');
    expect(investmentList(kit.s)).not.toContain('aparaat');
    expect(line(kit.s, 'ulalpidamine')).toBe(-INVESTMENTS.aparaat.upkeep!);
  });

  it('ei saa osta enne õiget päeva, viimastel õhtutel ega rahata', () => {
    expect(investmentOffers(at(1))).toEqual([]);
    expect(investmentOffers(at(2))).toEqual(['aparaat', 'kohvinurk', 'raamatupidaja']);
    expect(investmentOffers(at(LAST_INVEST_DAY))).toEqual([...INVESTMENT_IDS]);
    expect(investmentOffers(at(LAST_INVEST_DAY + 1))).toEqual([]);
    expect(canInvest('aparaat', INVESTMENTS.aparaat.price - 1, 4)).toBe('raha');
    expect(canInvest('ootesaal', 500, 2)).toBe('aeg');
    expect(canInvest('ootesaal', 500, 3)).toBeUndefined();
    const poor = at(5, { money: 0 });
    settleEvening(poor, DAYS[4], result(), pay, new Set(), 'aparaat');
    expect(poor.investments).toBeUndefined();
  });

  it('õhtul näeb kõiki puuduvaid oste, ka neid, milleks raha ei jätku või mis avanevad hiljem', () => {
    expect(investmentList(at(1))).toEqual([]);
    expect(investmentList(at(2, { money: 0 }))).toEqual([...INVESTMENT_IDS]);
    expect(investmentList(at(LAST_INVEST_DAY + 1))).toEqual([]);
  });

  it('vana salvestuse kodu ostud eemaldatakse ja raha tuleb tagasi', () => {
    const old = at(10, { investments: ['koer', 'aparaat', 'soojuspump'] as unknown as InvestmentId[] });
    const s = refundRemoved(old);
    expect([s.investments, s.money]).toEqual([['aparaat'], old.money + 50 + 120]);
    expect(refundRemoved(s)).toBe(s);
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

  it('eripärad liituvad arsti omadega; vana salvestus ilma väljata töötab', () => {
    expect(perksOf({ persona: 'kiire', investments: ['aparaat'] }).tools).toBe(0.25);
    expect(perksOf({})).toEqual(perksOf({ investments: [] }));
    expect(line(at(5), 'ode')).toBe(-NURSE.base);
  });

  it('tasakaal: üks läbimõeldud ost ei lõpeta mängu, kõike kohe ostja jõuab harvem lõpuni', () => {
    const st = STRATEGIES.find((x) => x.name.startsWith('perfect, activist'))!;
    for (const id of INVESTMENT_IDS) {
      const r = simulate({ ...st, invest: (o, _s, money) => (o.includes(id) && money >= INVESTMENTS[id].price + 20 ? id : undefined) }, 1);
      expect([r.ending, r.state.investments], id).toEqual(['jatkub', [id]]);
    }
    // Kõik neli kohe osta on risk: vigu tegev mängija jõuab siis harvem lõpuni.
    const wins = (invest?: Strategy['invest']) => Array.from({ length: 30 }, (_, i) => simulate({ ...sometimesRight(0.87), invest }, i + 1)).filter((r) => r.ending === 'jatkub').length;
    expect(wins((o, _s, money) => o.find((id) => money >= INVESTMENTS[id].price))).toBeLessThan(wins());
  }, 60_000);
});
