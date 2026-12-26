// Testija tekstide märkimine: ekraani tekstist tõlkevõtmeni ja kopeeritav nimekiri (src/debug/findKeys.ts, marksReport.ts).
import { describe, expect, it } from 'vitest';
import { keyFinder } from '../src/debug/findKeys';
import { marksReport, type Mark } from '../src/debug/marksReport';
import { LOCALES, t } from '../src/i18n';
import { newGame } from '../src/state/gameState';

const { exact, find } = keyFinder(LOCALES.et.dict);

describe('tekstist võtmeni', () => {
  it('leiab kohatäiteta teksti', () => {
    expect(exact(t('d18.kalev.counsel.2.text'))).toEqual(['d18.kalev.counsel.2.text']);
  });

  it('leiab kohatäidetega ja siltidega teksti nii, nagu seda ekraanil näeb', () => {
    const shown = t('hearing.rule.vote_html', { seats: 101, majority: 51, base: 30, lobby: 9, donor: 8, min: 2, max: 3 }).replace(/<[^>]+>/g, '');
    expect(exact(shown)[0]).toBe('hearing.rule.vote_html');
  });

  it('kohatäitesse pandud tekst on ka nimekirjas, praeguse patsiendi oma kõige ees', () => {
    const keys = find(t('desk.wants', { name: 'Asta Kägu', wants: t('asta.d8.wants') }), 'd8-asta');
    expect(keys[0]).toBe('asta.d8.wants');
    expect(keys).toContain('desk.wants');
  });

  it('leiab nimesildiga rea ja mitmest võtmest koostatud teksti', () => {
    expect(find(`Kalev: ${t('d18.kalev.counsel.2.text')}`)).toEqual(['d18.kalev.counsel.2.text']);
    expect(find(`${t('marks.tip')} ${t('marks.empty')}`).sort()).toEqual(['marks.empty', 'marks.tip']);
  });

  it('pooleli lause: jutt alles ilmub', () => {
    expect(find(t('d18.kalev.counsel.2.text').slice(0, 30))).toEqual(['d18.kalev.counsel.2.text']);
  });

  it('võõras tekst ei leia midagi', () => {
    expect(find('Xyzzy plugh')).toEqual([]);
  });

  it('iga võti on mõlemas keeles oma teksti järgi leitav', () => {
    for (const { dict } of Object.values(LOCALES)) {
      const f = keyFinder(dict);
      const lost = Object.entries(dict).filter(([k, v]) => v && !/\{\w+\}/.test(v) && !f.exact(v).includes(k));
      expect(lost).toEqual([]);
    }
  });
});

describe('kopeeritav nimekiri', () => {
  const mark: Mark = { id: 1, text: 'Tere.', keys: ['a.b', 'c.d'], why: 'arusaamatu', note: 'Parem:\nTere hommikust', lang: 'et', day: 3, patient: 'd3-villem', place: 'scene desk-scene' };

  it('ütleb teksti, koha, põhjuse ja võtmed', () => {
    const r = marksReport([mark, { ...mark, id: 2, text: '', keys: [], why: 'muu', note: 'pilt' }]);
    expect(r).toContain('1. [unclear] ET · day 3 · d3-villem · scene desk-scene\n   text: Tere.\n   note: Parem: / Tere hommikust\n   keys: a.b, c.d');
    expect(r).toContain('2. [other] ET · day 3 · d3-villem · scene desk-scene\n   note: pilt');
  });

  it('lisab valed otsused, aga mitte mängija nime ega testija valikutega algust', () => {
    const s = { ...newGame(), day: 4, doctorName: 'Salajane Nimi', history: [{ day: 3, caseId: 'd3-villem', stamp: 'keeldu' as const, correct: false, overBudget: false, bribe: false }] };
    s.stats = { ...s.stats, correct: 9, wrong: 1 };
    const r = marksReport([mark], s);
    expect(r).toContain('Game: day 4, 9 right, 1 wrong: d3 d3-villem (keeldu)');
    expect(r).not.toContain('Salajane');
    expect(marksReport([mark], { ...s, tester: true })).not.toContain('Game:');
  });
});
