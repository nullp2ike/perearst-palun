// Õhtune „Päeva sündmused" peab ütlema, millest kõne oli, mitte ainult vastuse.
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

  it('logis on kõne sisu ja sinu vastus', () => {
    const day = DAYS.find((d) => d.day === 2)!;
    const ses = new DaySession(newGame(), { ...day, patients: [] });
    const call = day.calls[0];
    ses.answer(call, 1);
    const line = ses.finish().log.find((l) => l.startsWith('📞'))!;
    expect(line).toContain(call.topic);
    expect(line).toContain('Sinu vastus: „Saada infot meilile."');
  });
});
