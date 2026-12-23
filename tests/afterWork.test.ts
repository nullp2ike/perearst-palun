// Kaart „Pärast tööd": aeg, valikud ja vihjed ei tohi üksteisele ega päevale vastu rääkida (docs/CONTENT.md, „After work card").
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DAYS } from '../src/content/days';
import { isClinicWeekday } from '../src/content/helpers';
import { CLINIC_DAYS, todaysExtraCall } from '../src/content/outcalls';
import { FREE_PROMISES, PROMISES } from '../src/content/promises';
import { t } from '../src/i18n';
import { SATURDAY_FLAG } from '../src/rules/economy';
import { availableActions, EVENING, eveningHours, eveningPlan, realEffect, settleEvening } from '../src/rules/evening';
import { hearingOutlook } from '../src/rules/forecast';
import { INVESTMENT_IDS, investmentList, investmentOffers } from '../src/rules/investments';
import { freeHourPromises, makePromise, PROMISE_GRACE } from '../src/rules/promises';
import { DAY_LENGTH, DaySession, type DayResult } from '../src/rules/session';
import { simulate, STRATEGIES } from '../src/sim/simulate';
import { newGame } from '../src/state/gameState';

const dayOf = (n: number) => DAYS[n - 1];
const at = (day: number, ...flags: string[]) => {
  const s = { ...newGame(0), day };
  s.flags.push(...flags);
  return s;
};
const result = (leftAt = DAY_LENGTH): DayResult => ({ serviceFees: 0, fines: 0, citations: [], unseen: 0, rebooked: 0, left: 0, seen: 5, log: [], leftAt });
const pay = { kute: true, toit: true, rohud: true };

afterEach(() => vi.restoreAllMocks());

describe('kaart „Pärast tööd"', () => {
  it('kellaaeg ja tunnid klapivad: õhtuse vastuvõtu päeval ei jõua koju kell neli', () => {
    const normal = eveningHours(dayOf(12), at(12), result());
    expect(normal).toEqual({ leftAt: 480, late: 0, clinic: 0, total: 4 });
    const clinic = eveningHours(dayOf(12), at(12, 'ohtune_vastuvott'), result());
    expect(clinic).toEqual({ leftAt: 720, late: 0, clinic: 2, total: 2 });
    expect(eveningHours(dayOf(12), at(12, 'ohtune_vastuvott'), result(480 + 43))).toEqual({ leftAt: 763, late: 1, clinic: 2, total: 1 });
    // Mõni minut üle nelja on õigel ajal, nagu lubaduste juures.
    expect(eveningHours(dayOf(12), at(12), result(480 + PROMISE_GRACE)).total).toBe(EVENING.hours);
    expect(eveningHours(dayOf(12), at(12), result(480 + PROMISE_GRACE + 1)).total).toBe(EVENING.hours - 1);
    for (const flags of [[], ['ohtune_vastuvott']]) for (let left = 300; left < 900; left += 7) {
      const h = eveningHours(dayOf(12), at(12, ...flags), result(left));
      expect(EVENING.hours - h.late - h.clinic, `${left} ${flags}`).toBe(h.total);
    }
  });

  it('„kõike ei jõua" ainult siis, kui kõik ei mahu; „pole midagi ette võtta" ainult siis, kui valikuid ei ole', () => {
    const seen = new Set<string>();
    const finish = DaySession.prototype.finish;
    vi.spyOn(DaySession.prototype, 'finish').mockImplementation(function (this: DaySession) {
      const r = finish.call(this);
      const s = this.s;
      const actions = availableActions(this.day, s);
      const { total } = eveningHours(this.day, s, r);
      for (const canBuy of [true, false]) {
        const plan = eveningPlan(actions, total, canBuy, freeHourPromises(s.day, s).length > 0);
        const sum = actions.reduce((n, a) => n + a.hours, 0);
        const text = `päev ${s.day}: ${plan}, ${sum} h / ${total} h`;
        seen.add(plan);
        expect(plan === 'all' ? sum <= total : true, text).toBe(true);
        expect(plan === 'some' ? sum > total : true, text).toBe(true);
        expect(plan === 'none' ? !actions.length && !canBuy : true, text).toBe(true);
      }
      return r;
    });
    const activist = STRATEGIES.find((x) => x.name.startsWith('perfect, activist'))!;
    for (const thinkSec of [15, 45]) simulate({ ...activist, thinkSec }, 1);
    expect([...seen].sort()).toEqual(expect.arrayContaining(['all', 'invest', 'none', 'some']));
    const [a] = availableActions(dayOf(15), at(15));
    expect(eveningPlan([a], 1, true, false)).toBe('tooShort');
    expect(eveningPlan([], 4, true, true)).toBe('promised');
  });

  it('lubadus, mille jaoks on vaja vaba tundi, on kaardil näha ainult õigel õhtul', () => {
    expect(Object.entries(PROMISES).filter(([, p]) => p.check.kind === 'free').map(([id]) => id).sort()).toEqual([...FREE_PROMISES].sort());
    const s = at(13);
    expect(freeHourPromises(13, s)).toEqual([]);
    makePromise(s, 'mia_roosa');
    makePromise(s, 'ema');
    expect(freeHourPromises(12, s)).toEqual(['ema']);
    expect(freeHourPromises(13, s)).toEqual(['mia_roosa', 'ema']);
    settleEvening(s, dayOf(13), result(), pay, new Set());
    expect(freeHourPromises(13, s)).toEqual([]);
  });

  it('laupäevatöö: öine teade ei ütle, et nädalavahetus oli vaba', () => {
    const friday = 15;
    expect(settleEvening(at(friday), dayOf(friday), result(), pay, new Set())).toContain(t('family.rest', { n: 2 }));
    for (const day of [5, 12, 15, 21]) {
      const s = at(day, 'leida_liitlane');
      const [work] = availableActions(dayOf(day), s).filter((a) => a.saturday);
      expect(work.desc, work.id).toContain('Täna õhtul');
      let notes = settleEvening(s, dayOf(day), result(), pay, new Set([work.id]));
      while (new Date(`${dayOf(s.day).date}T12:00:00`).getDay() !== 5) {
        expect(s.flags).toContain(SATURDAY_FLAG);
        s.day++;
        notes = settleEvening(s, dayOf(s.day), result(), pay, new Set());
      }
      expect(notes, work.id).toContain(t('family.restWorked'));
      expect(s.flags).not.toContain(SATURDAY_FLAG);
    }
    // Teised tegevused toimuvad täna õhtul: kaart mõõdab ju tänase õhtu tunde.
    for (const d of DAYS) for (const a of d.resistance ?? []) if (!a.saturday) expect(`${a.label} ${a.desc}`, a.id).not.toMatch(/laupäeval |nädalavahetus/i);
  });

  it('kohvinurka Maiele ei pakuta, kui Maiet enam ei ole', () => {
    expect(investmentOffers(at(20))).toContain('kohvinurk');
    for (const list of [investmentOffers, investmentList]) {
      expect(list(at(20, 'maie_lahkus'))).toEqual(INVESTMENT_IDS.filter((id) => id !== 'kohvinurk'));
      expect(list(at(28, 'maie_lahkus', 'maie_tagasi'))).toContain('kohvinurk');
    }
  });

  it('kuulamise seis: kui liitlasi on, aga tõendeid mitte, räägib vihje paberitest', () => {
    const two = ['blogi', 'blogi_kass', 'tanel_tunnistab'];
    expect(hearingOutlook(19, at(19))).toBe('far');
    expect(hearingOutlook(19, { ...at(19), flags: two })).toBe('papers');
    expect(hearingOutlook(19, { ...at(19), flags: two, evidence: 1 })).toBe('far');
  });

  it('märgid lubavad ainult seda, mis päriselt juhtub', () => {
    const s = { ...at(8), burnout: 4, auditRisk: 0 };
    expect(realEffect(s, 'burnout', -10)).toBe(-4);
    expect(realEffect(s, 'burnout', 3)).toBe(3);
    expect(realEffect(s, 'auditRisk', -5) || 0).toBe(0);
    expect(realEffect(s, 'listSize', 5)).toBe(5);
  });

  it('juuksur kell viis ja raamatukogu kell kaheksa ei satu õhtuse vastuvõtu päevale', () => {
    expect([...CLINIC_DAYS]).toEqual(DAYS.filter((d) => d.day > 11 && d.day % 2 === 0 && isClinicWeekday(d.date)).map((d) => d.day));
    for (let seed = 1; seed < 60; seed++) for (const day of CLINIC_DAYS) expect(['juuksur', 'raamatukogu'], `${seed}/${day}`).not.toContain(todaysExtraCall(day, seed)!.id);
  });
});
