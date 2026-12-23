// @vitest-environment happy-dom
// 30 päeva päris stseenidega; oma failis, sest see on üksi pikim test.
import { FILLER_PREFIX } from '../../src/content/sameDay';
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
    // Testi mängija otsustab ~1,5 sekundiga (ootamised play.ts-is), simulaator samuti. Päeva viimasele vabale ajale tulija
    // jõudmine sõltub sekunditest, seepärast võrdleme neid ainult ligikaudu; kõik muu peab olema täpselt sama. Kokku käib ~610 patsienti.
    const sim = simulate({ ...STRATEGIES.find((x) => x.name.startsWith('perfect, fast'))!, thinkSec: 1.5 }).state;
    const own = (g: GameState) => g.history.filter((h) => !h.caseId.startsWith(FILLER_PREFIX)).map((h) => `${h.day}/${h.caseId}/${h.stamp}/${h.correct}`).sort();
    // `sim:` lipud on simulaatori enda märkmed (nt tõlki on juba proovitud), mängus neid ei ole.
    const pick = (g: GameState) => ({ own: own(g), burnout: g.burnout, audit: g.auditRisk, budget: g.budget, evidence: g.evidence, allies: g.allies, wrong: g.stats.wrong, flags: g.flags.filter((x) => !/^(nahtud|sim):/.test(x)).sort(), vaccines: g.vaccines, waiting: g.vaccineWaiting });
    expect(pick(s)).toEqual(pick(sim));
    expect(Math.abs(s.stats.seen - sim.stats.seen)).toBeLessThanOrEqual(4);
    expect(Math.abs(s.listSize - sim.listSize)).toBeLessThanOrEqual(6);
    expect(Math.abs(s.money - sim.money)).toBeLessThanOrEqual(6);
  }, 120_000); // 30 päeva läbimäng: üksi ~35 s, teiste failide kõrval paralleelselt kauem
});
