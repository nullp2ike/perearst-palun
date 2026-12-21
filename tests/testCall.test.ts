import { describe, expect, it } from 'vitest';
import { DAYS } from '../src/content/days';
import { dayCall, setTestCalls, takeTestCalls } from '../src/debug/testCall';
import { DaySession } from '../src/rules/session';
import { newGame } from '../src/state/gameState';

const day14 = DAYS[13];
const vaccineCall = day14.calls.find((c) => c.options.some((o) => o.effects?.vaccines))!;

function session() {
  const s = newGame(0);
  s.day = day14.day;
  return { s, ses: new DaySession(s, day14) };
}

describe('testkõned (?kone, testija paneel, paigutuse kontroll)', () => {
  it('järjekord võetakse üks kord; number on päeva kõnede järjekorras alates 1-st', () => {
    setTestCalls([vaccineCall]);
    expect(takeTestCalls()?.calls).toEqual([vaccineCall]);
    expect(takeTestCalls()).toBeUndefined();
    expect(dayCall(day14.calls, 1)).toBe(day14.calls[0]);
    expect(dayCall(day14.calls, 0)).toBeUndefined();
    expect(dayCall(day14.calls, day14.calls.length + 1)).toBeUndefined();
  });

  it('kõne heliseb kohe ja ainult üks kord, ka siis, kui selle tingimus pole täidetud', () => {
    const flagged = DAYS.flatMap((d) => d.calls).find((c) => c.ifFlag)!;
    const { ses } = session();
    ses.ringTestCalls([vaccineCall, flagged]);
    expect(ses.advance(0)).toEqual([{ kind: 'ring', call: expect.objectContaining({ text: vaccineCall.text }) }]);
    const first = ses.pickUp()!;
    ses.answer(first, 0);
    expect(ses.advance(0)).toEqual([{ kind: 'ring', call: expect.objectContaining({ text: flagged.text }) }]);
    ses.answer(ses.pickUp()!, 0);
    // Algne vaktsiinikõne ei helise hiljem oma ajal uuesti.
    ses.spend(vaccineCall.atMinute + 5);
    expect(ses.advance(0).filter((e) => e.kind === 'ring' && e.call.text === vaccineCall.text)).toEqual([]);
  });

  it('harmless: vastustel pole mõju, tekst ja vastused on samad', () => {
    const { s, ses } = session();
    const money = s.money;
    ses.ringTestCalls([vaccineCall], true);
    ses.advance(0);
    const call = ses.pickUp()!;
    const buy = vaccineCall.options.findIndex((o) => o.effects?.vaccines);
    expect(call.options.map((o) => [o.label, o.reply])).toEqual(vaccineCall.options.map((o) => [o.label, o.reply]));
    ses.answer(call, buy);
    expect(s.money).toBe(money);
    expect(s.vaccines).toBe(0);
  });
});
