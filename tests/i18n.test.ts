import { describe, expect, it } from 'vitest';
import { LOCALES, t, type TKey } from '../src/i18n';
import { et } from '../src/i18n/et';

const SOURCES = import.meta.glob<string>(['../src/**/*.ts', '!../src/i18n/**', '!../src/**/et.ts'], { query: '?raw', import: 'default', eager: true });

describe('i18n', () => {
  it('interpoleerib kohatäited', () => {
    expect(t('desk.day', { day: 3 })).toBe('Päev 3');
    expect(t('desk.wants', { name: 'Malle', wants: 'leht' })).toBe('Malle · soovib: leht');
  });

  it('eesti keeles pole tühje tekste', () => {
    for (const [k, v] of Object.entries(et)) expect(v.trim(), k).not.toBe('');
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
});
