// @vitest-environment happy-dom
// Õhtune kaart „Päeva sündmused": Maie sedel, lood ikooni ja rasvase nimega, päeva arvud märkidena.
import { afterEach, describe, expect, it } from 'vitest';
import { nameIn } from '../../src/content/names';
import { DAYS } from '../../src/content/days';
import { setLocale, t } from '../../src/i18n';
import { takeEveningStories } from '../../src/rules/evening';
import type { DayResult } from '../../src/rules/session';
import { runEvening } from '../../src/scenes/evening';
import { newGame } from '../../src/state/gameState';

const show = (day: number, patch: Partial<DayResult> = {}, flags: string[] = []) => {
  document.body.innerHTML = '<div id="stage"></div>';
  const stage = document.querySelector<HTMLElement>('#stage')!;
  const r: DayResult = { serviceFees: 0, fines: 0, citations: [], unseen: 0, rebooked: 0, left: 0, seen: 5, log: [], leftAt: 480, ...patch };
  void runEvening(stage, { ...newGame(0), day, flags }, DAYS[day - 1], r);
  return stage.querySelector<HTMLElement>('.card.log')!;
};
afterEach(() => setLocale('et'));

describe('kaart „Päeva sündmused"', () => {
  it('Maie lause on sedelil allkirjaga, jutustatud lause mitte', () => {
    for (const l of ['et', 'en'] as const) {
      setLocale(l);
      for (const d of [3, 4, 6, 7, 8, 9, 12, 16]) expect(show(d).querySelector('.ev-note b')?.textContent, `${l} ${d}`).toBe(t('desk.nurse'));
      for (const d of [1, 5, 14, 20]) expect([!!show(d).querySelector('.ev-lead'), !!show(d).querySelector('.ev-note')], `${l} ${d}`).toEqual([true, false]);
    }
  });

  it('lood on ikooniga ja nimi on rasvaselt; arvud on märkidena, halvad ees', () => {
    const card = show(8, { unseen: 2, rebooked: 1, answeredRight: 1, tally: { noShow: 1, unanswered: 2 }, invited: 1, sameDay: 6, sameDayLeft: 1, log: [{ icon: '📁', text: 'Tõend: <b>Leht</b>.', bold: '<b>Leht</b>' }] }, ['mia_pidu_puudus']);
    const rows = [...card.querySelectorAll('.ev-rows li')].map((x) => [x.querySelector('.ev-i')!.textContent, x.querySelector('b')?.textContent]);
    expect(rows).toContainEqual(['🏠', 'Kai']);
    expect(rows).toContainEqual(['🩺', 'Merle Tint']);
    expect(rows).toContainEqual(['📁', '<b>Leht</b>']);
    expect([...card.querySelectorAll('.ev-nums li')].map((x) => x.className)).toEqual(['bad', 'good', 'plain']);
    // Vastuvõtu arvud on koos õhtu esimesel lehel, kaardil neid ei korrata.
    expect([...document.querySelectorAll('.ledger-sub li')].map((x) => x.textContent)).toEqual(['Vastu võetud: 5', 'Vabale ajale võetud: 5', 'Vigu: 0', 'Uus aeg: 1', 'Hilisem aeg: 1', 'Ei ilmunud: 1', 'Abita: 2']);
    expect(document.querySelector('.ledger-sub .bad')!.textContent).toBe('Abita: 2');
    expect(card.textContent).not.toMatch(/[Aa]bita|[Uu]us aeg/);
  });

  it('nime leiab ka käändes; ilma nimeta lugu jääb rasvase kirjata', () => {
    expect(nameIn('Virve Allaselt võeti koeproov.')).toBe('Virve Allaselt');
    expect(nameIn('Asendusõde ei tea patsientide nimesid.')).toBeUndefined();
    expect(nameIn('Mia ootas lasteaia väravas.')).toBe('Mia');
    expect(nameIn('Meilis ootab MegaKliiniku brošüür.')).toBe('MegaKliiniku');
    expect(nameIn('Tanel MegaKliinikust helistas.')).toBe('Tanel');
  });

  it('kuupäevakõne vihje näeb välja nagu tavaline patsiendi lugu', () => {
    const hints = takeEveningStories({ ...newGame(0), day: 8 }).filter((x) => x.text.startsWith('Virve'));
    expect(hints.map((x) => x.icon)).toEqual(['🩺']);
  });
});
