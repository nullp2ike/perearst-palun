// Kõnede kokkuvõtted (testija paneel ja loo kaart) ning kõned õhtusel kaardil „Päeva sündmused".
import { describe, expect, it } from 'vitest';
import { DAYS } from '../src/content/days';
import { DaySession } from '../src/rules/session';
import { newGame } from '../src/state/gameState';

describe('kõned õhtuses logis', () => {
  it('igal kõnel on lühike kokkuvõte, mis lõpeb punktiga', () => {
    for (const d of DAYS) for (const c of d.calls) {
      expect(c.topic, `päev ${d.day}: ${c.caller}`).toMatch(/^\S.{15,140}\.$/);
    }
  });

  it('oma vastust õhtul ei korrata, vastamata kõne tagajärg jääb kaardile', () => {
    const day = DAYS.find((d) => d.day === 2)!;
    const call = day.calls[0];
    const answered = new DaySession(newGame(), { ...day, patients: [] });
    answered.answer(call, 1);
    expect(answered.finish().log).toEqual([]);
    const missed = new DaySession(newGame(), { ...day, patients: [], calls: [call] });
    missed.advance(call.atMinute);
    missed.advance(60);
    expect(missed.finish().log).toEqual([{ icon: '📞', text: call.ignore.note }]);
  });
});
