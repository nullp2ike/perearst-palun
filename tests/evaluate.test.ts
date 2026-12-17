import { describe, expect, it } from 'vitest';
import type { PatientCase } from '../src/content/types';
import { applyFamily, checkEnding } from '../src/rules/economy';
import { citationFine, evaluate, findDiscrepancy, TEST_COST, VISIT_FEE } from '../src/rules/evaluate';
import { applyEffects, newGame } from '../src/state/gameState';

const base: PatientCase = {
  id: 't',
  name: 'Test',
  look: { sex: 'M', age: 'kesk', skin: '#ffffff', hair: '#000000', hairStyle: 'luhike', shirt: '#123456' },
  lines: [],
  wants: '',
  documents: [],
  correct: ['kinnita'],
  diagnosis: 'viirus',
  wrongReason: 'vale',
  discrepancies: [{ facts: ['a', 'b'], question: 'q', answer: 'x' }],
};

describe('evaluate', () => {
  it('õige tempel ja diagnoos annab visiiditasu', () => {
    const v = evaluate(base, { stamp: 'kinnita', diagnosis: 'viirus' }, true);
    expect(v.correct).toBe(true);
    expect(v.fee).toBe(VISIT_FEE);
  });

  it('vale diagnoos on viga, kui päev nõuab diagnoosi', () => {
    const v = evaluate(base, { stamp: 'kinnita', diagnosis: 'terve' }, true);
    expect(v.correct).toBe(false);
    expect(v.reason).toMatch(/Vale diagnoos/);
  });

  it('õige tempel, vale diagnoos: lugu läheb edasi nagu õige otsuse puhul, aga ilma tasu ja boonuseta', () => {
    const c = { ...base, correct: ['kiirabi' as const], onCorrect: { flag: 'paastetud', listSize: 10 }, onWrong: { flag: 'suri', listSize: -20 } };
    const v = evaluate(c, { stamp: 'kiirabi', diagnosis: 'terve' }, true);
    expect(v.correct).toBe(false);
    expect(v.fee).toBe(0);
    expect(v.effects).toEqual([{ flag: 'paastetud' }]);
  });

  it('diagnoosi ei kontrollita päevadel, kus seda pole', () => {
    expect(evaluate(base, { stamp: 'kinnita' }, false).correct).toBe(true);
  });

  it('uuringu saatekiri võtab uuringufondist raha, eriarsti saatekiri mitte', () => {
    const v = evaluate({ ...base, correct: ['saatekiri'] }, { stamp: 'saatekiri', diagnosis: 'viirus' }, true);
    expect(v.effects).toContainEqual({ budget: -TEST_COST });
    const eriarst = evaluate({ ...base, correct: ['saatekiri'], referral: 'eriarst' }, { stamp: 'saatekiri', diagnosis: 'viirus' }, true);
    expect(eriarst.effects.some((e) => e.budget)).toBe(false);
    const soov = { kind: 'saatekiri_soov' as const, title: 'Saatekiri', fields: [] };
    expect(evaluate({ ...base, documents: [soov] }, { stamp: 'saatekiri' }, false).effects.some((e) => e.budget)).toBe(false);
  });

  it('onStamp mõjub sõltumata õigsusest', () => {
    const c = { ...base, onStamp: { keeldu: { flag: 'x' } } };
    expect(evaluate(c, { stamp: 'keeldu' }, true).effects).toContainEqual({ flag: 'x' });
  });

  it('vastuolu leitakse mõlemas järjekorras', () => {
    expect(findDiscrepancy(base, 'b', 'a')).toBeDefined();
    expect(findDiscrepancy(base, 'a', 'c')).toBeUndefined();
  });

  it('kaks esimest viga on hoiatused', () => {
    expect([0, 1, 2, 3].map(citationFine)).toEqual([0, 0, 20, 20]);
  });
});

describe('majandus ja lõpud', () => {
  it('nälg ja külm tõstavad läbipõlemist ja teevad lapse haigeks', () => {
    const s = newGame();
    applyFamily(s, { kute: false, toit: false, rohud: false });
    applyFamily(s, { kute: false, toit: true, rohud: false });
    expect(s.family.childSick).toBe(true);
    expect(s.burnout).toBeGreaterThan(20);
  });

  it('lõpud käivituvad piiride ületamisel', () => {
    const s = newGame();
    expect(checkEnding(s)).toBeUndefined();
    applyEffects(s, { burnout: 200 });
    expect(checkEnding(s)).toBe('labipolemine');
    const t = newGame();
    t.money = -100;
    expect(checkEnding(t)).toBe('pankrot');
    const u = newGame();
    u.pendingEnding = 'loobusid';
    expect(checkEnding(u)).toBe('loobusid');
  });
});
