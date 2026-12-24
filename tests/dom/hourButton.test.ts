// @vitest-environment happy-dom
// Testija nupp „+1 h" laua ülaribal: ainult testija brauseris, viib kella tunni võrra edasi ja kõne heliseb kohal.
import { afterEach, describe, expect, it } from 'vitest';
import { DAYS } from '../../src/content/days';
import type { PhoneCall } from '../../src/content/types';
import { runDesk } from '../../src/scenes/desk';
import { newGame } from '../../src/state/gameState';
import { $, resetStage, root, useStage } from './play';

useStage();
afterEach(() => localStorage.removeItem('perearst-palun.testija'));

const open = (calls: PhoneCall[] = [], day = 2) => {
  resetStage();
  void runDesk(root, { ...newGame(), day }, { ...DAYS[day - 1], calls }, () => 1);
};
const clock = () => $('.tb-clock')!.textContent;

describe('testija nupp „+1 h"', () => {
  it('mängija seda ei näe', () => {
    open();
    expect($('.btn-hour')).toBeNull();
  });

  it('viib kella tunni võrra edasi, aga mitte kaugemale kui 23', () => {
    localStorage.setItem('perearst-palun.testija', '1');
    open([], 8); // postkastiga päev: kell näitab ka ületunde
    const start = clock();
    $('.btn-hour')!.click();
    expect(Number(clock()!.slice(0, 2))).toBe(Number(start!.slice(0, 2)) + 1);
    for (let i = 0; i < 20; i++) $('.btn-hour')!.click();
    expect(clock()).toBe('23:00');
  });

  it('kõne, mille aeg vahele jäi, heliseb pärast hüpet; avatud akna ajal kell seisab', () => {
    localStorage.setItem('perearst-palun.testija', '1');
    open([{ ...DAYS[1].calls[0], atMinute: 10 }]);
    $('.btn-hour')!.click();
    expect($('.phone')!.classList.contains('ringing')).toBe(true);
    $('.phone')!.click();
    const now = clock();
    $('.btn-hour')!.click();
    expect(clock()).toBe(now);
  });
});
