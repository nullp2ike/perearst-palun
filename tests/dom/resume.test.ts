// @vitest-environment happy-dom
// Pooleli päeva jätkamine päris laua taga: laud kordab viimase visiidi nuppudega läbi ja peab jõudma täpselt samasse seisu.
import { describe, expect, it } from 'vitest';
import { DAYS } from '../../src/content/days';
import type { DayContent } from '../../src/content/types';
import { DayRecorder, openDay, type Midday } from '../../src/rules/midday';
import { runDesk } from '../../src/scenes/desk';
import type { GameState } from '../../src/state/gameState';
import { t } from '../../src/i18n';
import { morning, playRandomly } from '../randomDay';
import { $, dialogText, resetStage, root, useStage } from './play';

useStage();

/** Avab laua salvestusest ja lahkub kohe: tagastab selle, mida laud ise nüüd salvestaks. */
async function reopen(start: GameState, midday: Midday, day: DayContent): Promise<Midday | undefined> {
  resetStage();
  let saved: GameState | undefined;
  const desk = runDesk(root, JSON.parse(JSON.stringify({ ...start, midday })) as GameState, day, () => 1, (s) => (saved = s));
  // Viga jätkamisel lükkab lubaduse tagasi (mängijal jääks ekraan tühjaks).
  await Promise.race([desk, Promise.resolve()]);
  window.dispatchEvent(new Event('pagehide'));
  const now = saved?.midday;
  // Kui salvestati enne, kui patsient rääkima hakkas, mainib ta kinki pärast jätkamist.
  if (now && now.actions.length > midday.actions.length && now.actions.at(-1)![0] === 'giftRemark') now.actions.pop();
  return now;
}

describe('pooleli päeva jätkamine laua taga', () => {
  it('kõne, mille ajal leidis Maie vaba aja: jätkates on vastus antud ja laud töötab', async () => {
    const day = DAYS[19];
    const { ses, start } = openDay(morning(20), day);
    const rec = new DayRecorder(ses);
    ses.next();
    while (!ses.ringing) ses.advance(1);
    ses.decide('keeldu', undefined, 'tingimus');
    const call = ses.pickUp()!;
    ses.offerFreeSlot();
    ses.answer(call, 1);
    const midday = rec.save();
    expect(midday.actions.slice(-3).map(([name]) => name)).toEqual(['pickUp', 'offerFreeSlot', 'answer']);
    expect(await reopen(start, midday, day)).toEqual(midday);
    expect($<HTMLButtonElement>('.btn-next')!.disabled).toBe(false);
  });

  it('visiidi ajal antud uus aeg: Maie kinnitus on jätkates vestluses alles', async () => {
    const day = DAYS[11];
    const { ses, start } = openDay(morning(12), day);
    const rec = new DayRecorder(ses);
    ses.next();
    const i = ses.queue.findIndex((p) => !ses.isAcute(p));
    const { name } = ses.reschedule(i)!.patient;
    expect(await reopen(start, rec.save(), day)).toEqual(rec.save());
    expect(dialogText()).toContain(t('reschedule.done', { name }));
  });

  it('igal päeval annab laud jätkates täpselt sama seisu', async () => {
    let checked = 0;
    for (const day of DAYS) {
      const { ses, start } = openDay(morning(day.day), day);
      const rec = new DayRecorder(ses);
      const points: Midday[] = [];
      let n = 0;
      playRandomly(ses, day, day.day + 100, () => n++ % 7 || points.push(structuredClone(rec.save())));
      for (const midday of points) {
        expect(await reopen(start, midday, day), `päev ${day.day}, ${midday.actions.length} tegevust: ${JSON.stringify(midday.actions.slice(-4))}`).toEqual(midday);
        checked++;
      }
    }
    expect(checked).toBeGreaterThan(60);
  });
});
