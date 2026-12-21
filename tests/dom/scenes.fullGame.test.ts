// @vitest-environment happy-dom
// 30 päeva päris stseenidega; oma failis, sest see on üksi pikim test.
import { describe, expect, it } from 'vitest';
import { DAYS } from '../../src/content/days';
import { checkEnding } from '../../src/rules/economy';
import { rightTriage, simulate, STRATEGIES } from '../../src/sim/simulate';
import { newGame, type GameState } from '../../src/state/gameState';
import { playDesk, playEvening, useStage } from './play';

useStage();

describe('terve mäng', () => {
  it('päris stseenidega veatu läbimäng annab sama tulemuse kui sama kiire simulaatori veatu mängija', async () => {
    const s = newGame(1); // sama seeme mis simulaatoril: samad patsiendid jäävad tulemata
    let missing = 0;
    for (let i = 0; i < DAYS.length; i++) {
      s.day = i + 1;
      const r = await playDesk(s, DAYS[i], undefined, () => missing++, rightTriage);
      await playEvening(s, DAYS[i], r);
      expect(checkEnding(s)).toBeUndefined();
    }
    expect(missing).toBeGreaterThan(0);
    // Vabad ajad sõltuvad tempost: testi mängija otsustab ~2 sekundiga (ootamised allpool), simulaator samuti.
    const sim = simulate({ ...STRATEGIES.find((x) => x.name.startsWith('perfect, fast'))!, thinkSec: 2 }).state;
    const pick = (g: GameState) => ({ money: g.money, burnout: g.burnout, list: g.listSize, audit: g.auditRisk, budget: g.budget, evidence: g.evidence, allies: g.allies, stats: g.stats, flags: [...g.flags].sort(), vaccines: g.vaccines, waiting: g.vaccineWaiting });
    expect(pick(s)).toEqual(pick(sim));
  }, 60_000); // 30 päeva läbimäng: teiste failide kõrval paralleelselt kuni ~35 s
});
