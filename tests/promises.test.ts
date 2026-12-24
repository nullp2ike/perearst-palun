// Arsti lubadused: igaühe jaoks on kontroll ja õhtune tagasiside, mõlemat pidi.
import { describe, expect, it } from 'vitest';
import { DAYS } from '../src/content/days';
import { EXTRA_CALLS, EXTRA_CALL_IDS, extraCall, todaysExtraCall } from '../src/content/outcalls';
import { PROMISE_IDS, promiseRule, type PromiseId } from '../src/content/promises';
import { t } from '../src/i18n';
import { availableActions, settleEvening } from '../src/rules/evening';
import { makePromise, promisePending, settlePromises } from '../src/rules/promises';
import { DAY_LENGTH, DaySession } from '../src/rules/session';
import { newGame, type GameState } from '../src/state/gameState';

const said = (id: PromiseId, how: 'peetud' | 'murtud') => t(`promise.${id}.${how}`);
const on = (day: number, ...ids: PromiseId[]): GameState => {
  const s = newGame(1);
  s.day = day;
  s.burnout = 40;
  ids.forEach((id) => makePromise(s, id));
  return s;
};
const ALL = { kute: true, toit: true, rohud: true };
const night = (s: GameState, chosen: string[], leftAt = DAY_LENGTH) =>
  settleEvening(s, DAYS[s.day - 1], { serviceFees: 0, fines: 0, citations: [], unseen: 0, rebooked: 0, left: 0, seen: 0, log: [], leftAt }, ALL, new Set(chosen)).join('\n');
const promiseCall = (id: PromiseId) => {
  const day = DAYS.find((d) => d.calls.some((c) => c.options.some((o) => o.promise === id)))!;
  const call = day.calls.find((c) => c.options.some((o) => o.promise === id))!;
  return { day, call, option: call.options.findIndex((o) => o.promise === id) };
};
const keepsCall = (id: PromiseId) => DAYS.find((d) => d.calls.some((c) => c.keeps === id));

describe('lubadused', () => {
  it('igaüks antakse täpselt ühes kohas ja selle saab tähtajaks täita', () => {
    const given = [...DAYS.flatMap((d) => d.calls.flatMap((c) => c.options.map((o) => ({ id: o.promise, day: d.day })))), ...EXTRA_CALL_IDS.flatMap((id) => extraCall(id).options.map((o) => ({ id: o.promise, day: undefined })))].filter((x) => x.id);
    expect(given.map((x) => x.id).sort()).toEqual([...PROMISE_IDS].sort());
    for (const { id, day } of given) {
      const { by, check, action } = promiseRule(id!);
      if (day === undefined) expect(by, id).toBeUndefined();
      else expect(by, id).toBeGreaterThanOrEqual(day);
      if (check.kind === 'call') expect(keepsCall(id!)?.day, id).toBe(by);
      if (check.kind === 'action' && !action) expect(DAYS[by! - 1].resistance?.some((a) => a.keeps === id), id).toBe(true);
    }
  });

  it('Mia lasteaiast: õigel ajal, hiljaks jäädes ja tühja laua taga oodates', () => {
    const { day, call, option } = promiseCall('kai_lasteaed');
    const play = (worked: number, finish = worked) => {
      const s = on(1);
      const ses = new DaySession(s, { ...day, calls: [] });
      ses.answer(call, option);
      ses.next();
      ses.minute = worked;
      ses.decide('kinnita', 'viirus');
      ses.minute = finish;
      const before = s.burnout;
      const r = ses.finish();
      return { r, log: r.log.map((l) => `${l.icon} ${l.text}`).join('\n'), change: s.burnout - before };
    };
    const kept = play(DAY_LENGTH - 10);
    expect(kept.log).toContain(said('kai_lasteaed', 'peetud'));
    expect(kept.change).toBeLessThan(0);
    const late = play(DAY_LENGTH + 20);
    expect(late.log).toContain(said('kai_lasteaed', 'murtud'));
    // Murtud lubadus väsitab rohkem kui aus „ei".
    expect(late.change + call.options[option].effects!.burnout!).toBeGreaterThan(call.options[1].effects!.burnout!);
    const idle = play(DAY_LENGTH - 10, DAY_LENGTH + 40);
    expect(idle.r.leftAt).toBe(DAY_LENGTH);
    expect(idle.log).toContain(said('kai_lasteaed', 'peetud'));
  });

  it('kes midagi ei lubanud, see midagi ei kuule', () => {
    for (const d of DAYS) expect(settlePromises(on(d.day), { at: 'closing', leftAt: 600, unseen: 3 })).toEqual([]);
  });

  it('lubatud kõnele vastamine peab sõna, vastamata jätmine murrab', () => {
    for (const id of ['juhatus', 'triin_abi'] as const) {
      const day = keepsCall(id)!;
      const call = day.calls.find((c) => c.keeps === id)!;
      const run = (answer: boolean) => {
        const s = on(day.day, id);
        const ses = new DaySession(s, { ...day, calls: [] });
        if (answer) ses.answer(call, 1);
        return ses.finish().log.map((l) => `${l.icon} ${l.text}`).join('\n');
      };
      expect(run(true)).toContain(said(id, 'peetud'));
      expect(run(false)).toContain(said(id, 'murtud'));
    }
  });

  it('õhtune tegevus on nimekirjas tähtajani ja loeb kohe, kui see on tehtud', () => {
    for (const id of PROMISE_IDS.filter((x) => promiseRule(x).action)) {
      const { action, by } = promiseRule(id);
      const a = availableActions(DAYS[action!.from - 1], on(action!.from, id))[0];
      expect(a.keeps).toBe(id);
      expect(availableActions(DAYS[by! - 1], on(by!)).some((x) => x.keeps === id)).toBe(false);
      const s = on(action!.from, id);
      expect(night(s, [a.id])).toContain(said(id, 'peetud'));
      expect(promisePending(s, id)).toBe(false);
      const no = on(action!.from, id);
      const text = night(no, []);
      if (action!.from < by!) expect(text).not.toContain(said(id, 'murtud'));
      no.day = by!;
      expect(text + night(no, [])).toContain(said(id, 'murtud'));
    }
  });

  it('kiri nimistule, vaba tund ja tõendid', () => {
    expect(night(on(13, 'leida_kiri'), ['d13-kirjad'])).toContain(said('leida_kiri', 'peetud'));
    expect(night(on(13, 'leida_kiri'), [])).toContain(said('leida_kiri', 'murtud'));
    expect(night(on(13, 'mia_roosa'), ['d13-kirjad'])).toContain(said('mia_roosa', 'peetud'));
    // Kolm tundi hiljem koju: ainus vaba tund läheb kirja peale.
    expect(night(on(13, 'mia_roosa'), ['d13-kirjad'], DAY_LENGTH + 170)).toContain(said('mia_roosa', 'murtud'));
    const s = on(5, 'leida_toendid');
    s.evidence = 1;
    expect(night(s, [])).toContain(said('leida_toendid', 'peetud'));
    expect(night(on(5, 'leida_toendid'), [])).toContain(said('leida_toendid', 'murtud'));
  });

  it('Tervisekassa vaatab ainult valesti antud töövõimetuslehti pärast lubadust', () => {
    const wrong = { stamp: 'kinnita' as const, correct: false, overBudget: false, bribe: false };
    const log = (day: number, caseId: string) => {
      const s = on(4, 'tk_lehed');
      s.history.push({ ...wrong, day, caseId });
      return settlePromises(s, { at: 'closing', leftAt: 480, unseen: 0 }).join();
    };
    expect(log(3, 'd3-katlin')).toContain(said('tk_lehed', 'murtud'));
    expect(log(2, 'd3-katlin')).toContain(said('tk_lehed', 'peetud'));
  });

  it('lisakõnede lubadused lahenevad samal päeval ja viimasel päeval neid ei anta', () => {
    for (let seed = 1; seed < 40; seed++) expect(todaysExtraCall(30, seed)!.options.some((o) => o.promise)).toBe(false);
    for (const id of EXTRA_CALL_IDS) for (const o of EXTRA_CALLS[id] as readonly { promise?: PromiseId }[]) {
      if (!o.promise) continue;
      const s = on(12, o.promise);
      const texts = [...settlePromises(s, { at: 'closing', leftAt: 480, unseen: 0 }), ...settlePromises(s, { at: 'night', free: 1 })];
      expect(texts.join()).toContain(said(o.promise, 'peetud'));
      const b = on(12, o.promise);
      expect([...settlePromises(b, { at: 'closing', leftAt: 600, unseen: 0 }), ...settlePromises(b, { at: 'night', free: 0 })].join()).toContain(said(o.promise, 'murtud'));
    }
  });
});
