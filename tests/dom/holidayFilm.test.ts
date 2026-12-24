// Pühade filmid: iga variant on olemas ja jõuab mängijani, ei räägi mängija tehtule ega ajalehele vastu ega muuda arve.
import { afterEach, describe, expect, it } from 'vitest';
import { HOLIDAYS, holidayBefore, holidayText, variantOf, type Holiday, type HolidayId } from '../../src/content/holidays';
import { DAYS } from '../../src/content/days';
import { setLocale } from '../../src/i18n';
import { holidayFilm } from '../../src/scenes/holidayFilm';
import { newGame, type GameState } from '../../src/state/gameState';

afterEach(() => setLocale('et'));

const holiday = (id: HolidayId): Holiday => HOLIDAYS.find((h) => h.id === id)!;
const state = (patch: Partial<GameState> = {}): GameState => ({ ...newGame(), bond: 60, trust: 60, ...patch });
const pick = (id: HolidayId, shot: string, s: GameState) => variantOf(holiday(id).shots.find((x) => x.id === shot)!, s).id;
const family = (f: Partial<GameState['family']>) => ({ family: { ...newGame().family, ...f } });
const elve = (stamp: string) => ({ history: [{ caseId: 'd6-elve', stamp }] as unknown as GameState['history'] });

/** Iga variandi jaoks seis, milles mängija seda näeb. */
const SEEN: [HolidayId, string, string, Partial<GameState>][] = [
  ['joulud', 'kodu', 'kohver', family({ warned: { day: 8, bond: 10 }, hungry: 1 })],
  ['joulud', 'kodu', 'nalg', family({ hungry: 1, cold: 3 })],
  ['joulud', 'kodu', 'kylm', family({ cold: 3 })],
  ['joulud', 'kodu', 'telefon', { flags: ['joulud_kodus'] }],
  ['joulud', 'kodu', 'tava', {}],
  ['joulud', 'mia', 'haige', { ...family({ childSick: true }), flags: ['mia_pidu_kaisid'] }],
  ['joulud', 'mia', 'kaisid', { flags: ['mia_pidu_kaisid'] }],
  ['joulud', 'mia', 'puudus', { flags: ['mia_pidu_puudus'] }],
  ['joulud', 'mia', 'tava', {}],
  ['joulud', 'maie', 'saar', { flags: ['valik:maiepraam:0'] }],
  ['joulud', 'maie', 'saar', { flags: ['valik:maiepraam:2'] }],
  ['joulud', 'maie', 'kodus', { flags: ['valik:maiepraam:1'] }],
  ['joulud', 'uks', 'kyynal', { flags: ['hilda_suri', 'mega_kinkekaart'] }],
  ['joulud', 'uks', 'kinkekaart', { flags: ['mega_kinkekaart'], ...elve('kinnita') }],
  ['joulud', 'uks', 'elve_uni', elve('kinnita')],
  ['joulud', 'uks', 'elve_tige', elve('keeldu')],
  ['joulud', 'uks', 'moos', { flags: ['hilda_suunatud'] }],
  ['joulud', 'uks', 'tava', {}],
  ['uusaasta', 'pudel', 'lahti', { trust: 100 }],
  ['uusaasta', 'pudel', 'kinni', { trust: 0 }],
  ['uusaasta', 'post', 'oma', { flags: ['kaardid_saadetud'] }],
  ['uusaasta', 'post', 'roosa', {}],
  ['uusaasta', 'kodu', 'kohver', family({ warned: { day: 8, bond: 10 } })],
  ['uusaasta', 'kodu', 'haige', family({ childSick: true })],
  ['uusaasta', 'kodu', 'nalg', family({ hungry: 1 })],
  ['uusaasta', 'kodu', 'kylm', family({ cold: 3 })],
  ['uusaasta', 'kodu', 'lahedane', { bond: 100 }],
  ['uusaasta', 'kodu', 'kauge', { bond: 0 }],
  ['uusaasta', 'kodu', 'tava', { bond: 60 }],
  ['uusaasta', 'kesk', 'ei', { flags: ['keeldus_loobumast', 'loobumine_kaalumisel'] }],
  ['uusaasta', 'kesk', 'kaalud', { flags: ['loobumine_kaalumisel'] }],
  ['uusaasta', 'kesk', 'tava', {}],
];

describe('pühade filmid', () => {
  it('jäävad tööpäevade vahele: jõulud 23. ja 28. detsembri, aastavahetus 29. detsembri ja 4. jaanuari vahele', () => {
    expect(HOLIDAYS.map((h) => [h.id, DAYS[h.before - 1].day])).toEqual([['joulud', 9], ['uusaasta', 11]]);
    expect([7, 8, 9, 10].map((i) => DAYS[i].date)).toEqual(['2026-12-23', '2026-12-28', '2026-12-29', '2027-01-04']);
    expect(holidayBefore(10)).toBeUndefined();
  });

  it.each(SEEN)('%s, kaader %s: variant „%s"', (id, shot, want, patch) => {
    expect(pick(id, shot, state(patch))).toBe(want);
  });

  it('iga variant on eelmises tabelis', () => {
    const all = HOLIDAYS.flatMap((h) => h.shots.flatMap((s) => s.variants.map((v) => `${h.id}.${s.id}.${v.id}`)));
    expect([...new Set(SEEN.map(([h, s, v]) => `${h}.${s}.${v}`))].sort()).toEqual([...all].sort());
  });

  it.each(['et', 'en'] as const)('igal variandil on pilt ja tekst (%s)', (lang) => {
    setLocale(lang);
    const texts = new Set<string>();
    for (const [id, shot, , patch] of SEEN) {
      const film = holidayFilm(holiday(id), state(patch));
      expect(film).toHaveLength(4);
      const s = film[holiday(id).shots.findIndex((x) => x.id === shot)];
      expect(s.art).toMatch(/^<svg[\s\S]*<\/svg>$/);
      expect(s.art).not.toMatch(/undefined|NaN/);
      expect(s.caption).not.toMatch(/^holiday\.|\{/);
      texts.add(s.caption);
    }
    expect(texts.size).toBe(SEEN.length - 1); // Maie on saarel kahel moel
  });

  it('küünal põleb selle nimel, kes suri', () => {
    const last = (flag: string) => holidayFilm(holiday('joulud'), state({ flags: [flag] })).at(-1)!.caption;
    expect(last('hilda_suri')).toContain('Hilda Tamm');
    expect(last('urmas_suri')).toContain('Urmas Kivi');
  });

  it('jõululaupäeval lund ei saja (nii lubas 8. päeva ajaleht), aastavahetusel on lumi maas', () => {
    for (const [id, , , patch] of SEEN) {
      const art = holidayFilm(holiday(id), state(patch)).map((s) => s.art).join('');
      if (id === 'joulud') expect(art).not.toContain('in-snow');
      else expect(art).toContain('in-snow');
    }
  });

  it('film ei muuda mängu seisu', () => {
    const s = state();
    const before = JSON.stringify(s);
    for (const h of HOLIDAYS) { holidayFilm(h, s); for (const shot of h.shots) holidayText(h, shot, variantOf(shot, s), s); }
    expect(JSON.stringify(s)).toBe(before);
  });
});
