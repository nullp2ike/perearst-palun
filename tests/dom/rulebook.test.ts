// @vitest-environment happy-dom
// Käsiraamat: „Täna uus", teemafiltrid ja otsing.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DAYS } from '../../src/content/days';
import { runDesk } from '../../src/scenes/desk';
import { runMorning } from '../../src/scenes/morning';
import { topicsOf } from '../../src/content/ruleTopics';
import { needsAudit } from '../../src/rules/audit';
import { briefing } from '../../src/rules/briefing';
import { newGame, type GameState } from '../../src/state/gameState';

let root: HTMLElement;
beforeEach(() => {
  vi.useFakeTimers();
  document.body.innerHTML = '<div id="stage"></div>';
  root = document.getElementById('stage')!;
});
afterEach(() => vi.useRealTimers());

const open = (n: number, over: Partial<GameState> = {}) => {
  const s = { ...newGame(), ...over };
  s.day = n;
  void runDesk(root, s, DAYS[n - 1], () => 1);
  root.querySelector<HTMLButtonElement>('.btn-rules')!.click();
};
const items = () => [...root.querySelectorAll<HTMLLIElement>('.rb-rules li')];
const chip = (f: string) => root.querySelector<HTMLButtonElement>(`.rb-chip[data-f="${f}"]`)!;

describe('käsiraamatu filtrid', () => {
  it('„Täna uus" näitab ainult tänaseid reegleid, numbritega nagu täisnimekirjas', () => {
    open(12);
    const today = DAYS[11].rules.length - DAYS[10].rules.length;
    expect(items()).toHaveLength(today);
    expect(items()[0].value).toBe(DAYS[10].rules.length + 1);
    chip('koik').click();
    expect(items()).toHaveLength(DAYS[11].rules.length);
    expect(root.querySelector('.rb-real')).not.toBeNull();
  });

  it('diagnoositabel on ka „Täna uus" vaates', () => {
    open(12);
    chip('tana').click();
    expect(root.querySelector('.rb-body table')).not.toBeNull();
  });

  it('teemafilter ja otsing', () => {
    open(12);
    chip('rx').click();
    expect(items().length).toBeGreaterThan(0);
    expect(items().length).toBeLessThan(DAYS[11].rules.length);
    expect(root.querySelector('.rb-real')).toBeNull();
    const search = root.querySelector<HTMLInputElement>('.rb-search')!;
    search.value = 'opioid';
    search.dispatchEvent(new Event('input'));
    expect(items().length).toBeGreaterThan(0);
    for (const li of items()) expect(li.textContent!.toLowerCase()).toContain('opioid');
    search.value = 'zzzz';
    search.dispatchEvent(new Event('input'));
    expect(root.querySelector('.rb-empty')).not.toBeNull();
  });

  it('valitud filter jääb meelde', () => {
    open(12);
    chip('dx').click();
    root.querySelector<HTMLButtonElement>('.rules-modal .btn-close')!.click();
    root.querySelector<HTMLButtonElement>('.btn-rules')!.click();
    expect(chip('dx').classList.contains('on')).toBe(true);
    expect(root.querySelector('.rulebook table')).not.toBeNull();
  });
});

describe('auditi piir', () => {
  it('päeva 6 teade ja reegel näitavad selle arsti piiri, ka pärast raamatupidaja palkamist', () => {
    const rule = DAYS[5].rules.find((r) => r.includes('{audit}'))!;
    expect(topicsOf(rule)).toEqual(['kord']);
    for (const [persona, investments, limit] of [[undefined, [], 50], ['valve', [], 35], ['audiitor', [], 65], ['kuulaja', ['raamatupidaja'], 65]] as const) {
      const s = { ...newGame(), persona, investments: [...investments], day: 6 };
      expect(needsAudit({ ...s, auditRisk: limit - 1 })).toBe(false);
      expect(needsAudit({ ...s, auditRisk: limit })).toBe(true);
      root.innerHTML = '';
      void runMorning(root, DAYS[5], s);
      expect(root.querySelector('.memo')!.textContent).toContain(`${limit}% või üle selle`);
      // Reegel jääb käsiraamatusse kuu lõpuni ja otsing leiab selle numbri järgi.
      for (const n of [6, 30]) {
        root.innerHTML = '';
        open(n, s);
        chip('koik').click();
        expect(items().filter((li) => li.textContent!.includes(`Auditirisk õhtul ${limit}%`))).toHaveLength(1);
      }
    }
    // Kohatäidet ei näe mängija kunagi ja ükski teade ega reegel ei ütle kindlat numbrit.
    for (const d of DAYS) for (const text of [...d.memo, ...d.rules]) {
      expect(briefing(text, {}, d)).not.toMatch(/[{}]/);
      if (/auditirisk/i.test(text)) expect(text).toContain('{audit}');
    }
  });
});
