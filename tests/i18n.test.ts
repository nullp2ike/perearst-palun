import { describe, expect, it } from 'vitest';
import { LOCALES, t, type TKey } from '../src/i18n';
import { et } from '../src/i18n/et';
import { en } from '../src/i18n/en';

const SOURCES = import.meta.glob<string>(['../src/**/*.ts', '!../src/i18n/**', '!../src/**/et.ts', '!../src/**/en.ts'], { query: '?raw', import: 'default', eager: true });

describe('i18n', () => {
  it('interpoleerib kohatäited', () => {
    expect(t('desk.day', { day: 3 })).toBe('Päev 3');
    expect(t('desk.wants', { name: 'Malle', wants: 'leht' })).toBe('Malle · soovib: leht');
  });

  it('eesti keeles pole tühje tekste', () => {
    for (const [k, v] of Object.entries(et)) expect(v.trim(), k).not.toBe('');
  });

  it('eesti keeles on lühike mõttekriips (vene repliikides jääb pikk) ja Riigikogu üritus on avalik istung', () => {
    const texts = Object.entries(et).filter(([, v]) => !/[\u0400-\u04ff]/.test(v));
    expect(texts.filter(([, v]) => v.includes('—')).map(([k]) => k)).toEqual([]);
    expect(texts.filter(([, v]) => /(?<!üle)kuulami[ns]/i.test(v)).map(([k]) => k)).toEqual([]);
  });

  it('teistes keeltes pole tundmatuid võtmeid', () => {
    for (const [code, { dict }] of Object.entries(LOCALES))
      for (const k of Object.keys(dict)) expect(k in et, `${code}: ${k}`).toBe(true);
  });

  it('iga võtit kasutatakse koodis', () => {
    const code = Object.values(SOURCES).join('\n');
    const dynamic = [...code.matchAll(/t\(`([\w.]+)\$\{/g)].map((m) => m[1]);
    const unused = (Object.keys(et) as TKey[]).filter((k) => !code.includes(`'${k}'`) && !dynamic.some((p) => k.startsWith(p)));
    expect(unused).toEqual([]);
  });

  describe('inglise keel', () => {
    const keys = Object.keys(et) as TKey[];
    const holes = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
    const tags = (s: string) => [...s.matchAll(/<\/?([a-z]+)/g)].map((m) => m[0]).sort();

    it('igal võtmel on tekst', () => {
      for (const k of keys) expect(en[k]?.trim(), k).toBeTruthy();
    });

    it('kohatäited ja märgistus on samad', () => {
      for (const k of keys) {
        expect(holes(en[k]), k).toEqual(holes(et[k]));
        if (k.endsWith('_html')) expect(tags(en[k]), k).toEqual(tags(et[k]));
      }
    });

    it('eesti keelt pole sisse jäänud (peale nimede ja algkeelsete repliikide)', () => {
      // Väiketähega sõna eesti täpitähtedega on tõlkimata jäänud sõna. Nimed algavad suure tähega.
      const ALLOWED = new Set(['kama', 'õ', 'ä', 'ö', 'ü']);
      const bad: string[] = [];
      for (const k of keys) {
        if (en[k] === et[k]) continue; // algkeelne repliik (vene, inglise) või nimi
        for (const w of en[k].match(/[\p{L}’'-]*[õäöüšž][\p{L}’'-]*/gu) ?? [])
          if (w[0] === w[0].toLowerCase() && !ALLOWED.has(w)) bad.push(`${k}: ${w}`);
      }
      expect(bad).toEqual([]);
    });

    it('jutumärgid on ingliskeelsed', () => {
      const bad = keys.filter((k) => en[k] !== et[k] && /„/.test(en[k]));
      expect(bad).toEqual([]);
    });
  });
});

