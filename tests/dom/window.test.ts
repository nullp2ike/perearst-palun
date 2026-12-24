// @vitest-environment happy-dom
import { expect, it } from 'vitest';
import { DAYS } from '../../src/content/days';
import { runDesk } from '../../src/scenes/desk';
import { CLOCK_SPEED } from '../../src/rules/session';
import { newGame } from '../../src/state/gameState';
import { $, root, useStage, wait } from './play';

useStage();

it('akna taga läheb valgemaks ja lõunal muutub ilm; vana vaade kaob', () => {
  const s = newGame();
  s.day = 9;
  runDesk(root, s, { ...DAYS[8], calls: [] }, () => 1);
  const night = () => Number($<HTMLElement>('.cab-left')!.style.getPropertyValue('--night'));
  const early = night();
  expect(early).toBeGreaterThan(0.5);
  expect($('.cab-view .cw-tuisk')).not.toBeNull();
  wait((280 / CLOCK_SPEED) * 1000);
  expect(night()).toBe(0);
  wait(5000);
  expect($('.cab-view')!.children).toHaveLength(1);
  expect($('.cab-view .cw-tuisk')).toBeNull();
  expect($('.cab-view .cw-lumi')).not.toBeNull();
});
