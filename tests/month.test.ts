// Kuu kokkuvõte (rules/month.ts): päevalogi, erilised päevad ja kõige kallimad vead.
import { describe, expect, it } from 'vitest';
import { findCase } from '../src/content/days';
import { logDay, mistakeWeight, monthMarkers, worstMistakes } from '../src/rules/month';
import { simulate, STRATEGIES } from '../src/sim/simulate';
import { newGame } from '../src/state/gameState';

const run = (name: string, opts = {}) => simulate(STRATEGIES.find((x) => x.name.startsWith(name))!, 1, opts);

describe('kuu kokkuvõte', () => {
  it('iga õhtu lisab päeva lõpuseisu, mis klapib simulaatori päevaga', () => {
    const r = run('perfect, careful');
    const log = r.state.log!;
    expect(log.map((x) => x.day)).toEqual(r.days.map((x) => x.day));
    for (const [i, d] of r.days.entries()) {
      expect(log[i].money).toBe(d.money);
      expect(log[i].burnout).toBe(d.burnout);
      expect(log[i].list).toBe(d.list);
    }
  });

  it('mängu lõpetanud päev on samuti logis', () => {
    const r = run('coin-flipper');
    expect(r.ending).not.toBe('jatkub');
    expect(r.state.log!.at(-1)).toMatchObject({ day: r.days.at(-1)!.day, burnout: r.state.burnout });
  });

  it('sama päeva uus kirje asendab vana ja hilisemad kaovad', () => {
    const s = { ...newGame(), log: [1, 2, 3].map((day) => ({ day, money: 0, burnout: 0, list: 0, fines: 0, unseen: 0 })) };
    s.day = 2;
    logDay(s, { fines: 20 });
    expect(s.log.map((x) => [x.day, x.fines])).toEqual([[1, 0], [2, 20]]);
  });

  it('erilised päevad ja auditipäevad on märgitud', () => {
    const r = run('80% right, expert', { difficulty: 'rahulik' });
    const marks = monthMarkers(r.state);
    expect(marks.filter((m) => m.kind === 'twist').map((m) => m.day)).toEqual([9, 11, 14, 18, 25]);
    expect(marks.filter((m) => m.kind === 'audit')).toHaveLength(r.audits.length);
  });

  it('kallimad vead: ainult valed, raskemad ees', () => {
    const r = run('80% right, expert', { difficulty: 'rahulik' });
    const worst = worstMistakes(r.state);
    expect(worst).toHaveLength(3);
    for (const m of worst) expect(m.record.correct).toBe(false);
    expect(worst.map((m) => m.weight)).toEqual([...worst.map((m) => m.weight)].sort((a, b) => b - a));
    const lightest = r.state.history.filter((h) => !h.correct && !h.interrupted).map((h) => mistakeWeight(findCase(h.caseId)!, h));
    expect(worst[2].weight).toBeGreaterThanOrEqual(Math.max(...lightest.filter((w) => w < worst[2].weight), 0));
    expect(worstMistakes(run('perfect, careful').state)).toEqual([]);
  });

  it('kaal kasvab nimistu kao, läbipõlemise, auditiriski ja altkäemaksuga', () => {
    const r = run('80% right, expert', { difficulty: 'rahulik' });
    const rec = r.state.history.find((h) => !h.correct)!;
    const c = findCase(rec.caseId)!;
    const base = mistakeWeight({ ...c, onWrong: {}, onStamp: undefined }, { ...rec, bribe: false });
    expect(base).toBe(0);
    expect(mistakeWeight({ ...c, onWrong: { listSize: -10, burnout: 3, auditRisk: 5 }, onStamp: undefined }, { ...rec, bribe: true })).toBe(10 + 6 + 5 + 10);
  });
});
