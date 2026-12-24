// Pühad jäävad tööpäevade vahele: jõulud enne päeva 9 (28. detsember) ja aastavahetus enne päeva 11 (4. jaanuar).
// Kumbki on lühike film (src/scenes/holidayFilm.ts) neljast kaadrist. Igal kaadril on mitu varianti ja mängija
// senised valikud otsustavad, millist ta näeb: võidab esimene, mille tingimus kehtib. Viimasel tingimust pole.
import { t, type TKey } from '../i18n';
import { bondLevel, isCold } from '../rules/family';
import { maieLevel } from '../rules/maie';
import type { GameState } from '../state/gameState';
import { F as HILDA } from './arcs/hilda';
import { F as URMAS } from './arcs/urmas';
import { dilemmaFlag } from './dilemmas';

export type HolidayId = 'joulud' | 'uusaasta';

export interface HolidayVariant {
  id: string;
  /** Millest variant sõltub (loo kaardi jaoks, inglise keeles nagu kogu kaart). */
  why: string;
  when?: (s: GameState) => boolean;
  /** Tekstis {name}. */
  name?: (s: GameState) => string;
}

export interface HolidayShot {
  id: string;
  variants: HolidayVariant[];
}

export interface Holiday {
  id: HolidayId;
  /** Film tuleb enne selle päeva hommikut. */
  before: number;
  shots: HolidayShot[];
}

const has = (flag: string) => (s: GameState) => s.flags.includes(flag);
const died = (s: GameState) => (s.flags.includes(HILDA.suri) ? 'Hilda Tamm' : 'Urmas Kivi');
/** Kas ämm sai päeval 6 unerohu, mida ta küsis; `undefined`, kui otsust ei olnud. */
const elve = (s: GameState) => s.history.find((h) => h.caseId === 'd6-elve' && !h.interrupted)?.stamp;
const packed = (s: GameState) => !!s.family.warned;

export const HOLIDAYS: Holiday[] = [
  {
    id: 'joulud',
    before: 9,
    shots: [
      {
        id: 'kodu',
        variants: [
          { id: 'kohver', why: 'Kai has packed a suitcase (weak family bond)', when: packed },
          { id: 'nalg', why: 'no money for food', when: (s) => s.family.hungry > 0 },
          { id: 'kylm', why: 'the house is cold', when: (s) => isCold(s.family) },
          { id: 'telefon', why: 'day 8 evening: a proper start to the holidays with the family', when: has('joulud_kodus') },
          { id: 'tava', why: 'otherwise' },
        ],
      },
      {
        id: 'mia',
        variants: [
          { id: 'haige', why: 'Mia is ill', when: (s) => s.family.childSick },
          { id: 'kaisid', why: 'day 8 call: went to Mia’s party', when: has('mia_pidu_kaisid') },
          { id: 'puudus', why: 'day 8 call: missed Mia’s party', when: has('mia_pidu_puudus') },
          { id: 'tava', why: 'the call never came' },
        ],
      },
      {
        id: 'maie',
        variants: [
          { id: 'saar', why: 'day 8 choice: Maie caught the ferry', when: (s) => [0, 2].some((i) => s.flags.includes(dilemmaFlag('maiepraam', i))) },
          { id: 'kodus', why: 'day 8 choice: Maie stayed at work, or no answer' },
        ],
      },
      {
        id: 'uks',
        variants: [
          { id: 'kyynal', why: 'Hilda or Urmas has died', when: (s) => s.flags.includes(HILDA.suri) || s.flags.includes(URMAS.suri), name: died },
          { id: 'kinkekaart', why: 'day 6 call: took the MegaSpa gift card', when: has('mega_kinkekaart') },
          { id: 'elve_uni', why: 'day 6: gave the mother-in-law sleeping pills', when: (s) => elve(s) === 'kinnita' },
          { id: 'elve_tige', why: 'day 6: refused the mother-in-law', when: (s) => elve(s) === 'keeldu' },
          { id: 'moos', why: 'Hilda got her referral', when: has(HILDA.suunatud) },
          { id: 'tava', why: 'otherwise' },
        ],
      },
    ],
  },
  {
    id: 'uusaasta',
    before: 11,
    shots: [
      {
        id: 'pudel',
        variants: [
          { id: 'lahti', why: 'Maie trusts you (level 1 or more)', when: (s) => maieLevel(s) >= 1 },
          { id: 'kinni', why: 'Maie doesn’t trust you yet' },
        ],
      },
      {
        id: 'post',
        variants: [
          { id: 'oma', why: 'day 10 evening: sent New Year cards', when: has('kaardid_saadetud') },
          { id: 'roosa', why: 'sent no cards' },
        ],
      },
      {
        id: 'kodu',
        variants: [
          { id: 'kohver', why: 'Kai has packed a suitcase (weak family bond)', when: packed },
          { id: 'haige', why: 'Mia is ill', when: (s) => s.family.childSick },
          { id: 'nalg', why: 'no money for food', when: (s) => s.family.hungry > 0 },
          { id: 'kylm', why: 'the house is cold', when: (s) => isCold(s.family) },
          { id: 'lahedane', why: 'close family', when: (s) => bondLevel(s) === 3 },
          { id: 'kauge', why: 'distant family', when: (s) => bondLevel(s) < 2 },
          { id: 'tava', why: 'otherwise' },
        ],
      },
      {
        id: 'kesk',
        variants: [
          { id: 'ei', why: 'turned down MegaClinic’s offer (day 5 or 9)', when: has('keeldus_loobumast') },
          { id: 'kaalud', why: 'the offer is still open', when: has('loobumine_kaalumisel') },
          { id: 'tava', why: 'the offer call never came' },
        ],
      },
    ],
  },
];

/** Film, mis tuleb enne päeva `day` hommikut. */
export const holidayBefore = (day: number): Holiday | undefined => HOLIDAYS.find((h) => h.before === day);

export const variantOf = (shot: HolidayShot, s: GameState): HolidayVariant => shot.variants.find((v) => !v.when || v.when(s))!;

export const holidayText = (h: Holiday, shot: HolidayShot, v: HolidayVariant, s?: GameState): string =>
  t(`holiday.${h.id}.${shot.id}.${v.id}` as TKey, v.name ? { name: s ? v.name(s) : 'Hilda Tamm' } : {});
