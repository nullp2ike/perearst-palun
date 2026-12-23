// Side perega (Kai ja Mia). Kasvab, kui arst on kodus ja peab sõna, ja kahaneb ületunnist, vastamata kõnedest, külmast
// ja näljast. Mängija numbrit ei näe, ainult nägusid ja sõnu kodu kaardil. Eeskuju on usaldus Maiega (rules/maie.ts).
import type { EveningChoice } from './economy';
import type { Mood } from '../content/types';
import { t, type TKey } from '../i18n';
import { addBond, type FamilyState, type GameState } from '../state/gameState';

export const BOND = {
  /** 0 kohver on esikus · 1 kauge (Kai enam tööle ei helista) · 2 tavaline · 3 lähedane (Kai aitab). */
  levels: [15, 30, 70],
  /** Tavalised õhtud ja kõned koju hoiavad sidet, aga lähedaseks teevad ainult päris hetked: siit edasi need ei tõsta. */
  ease: 60,
  /** Õhtu, kus jäi vähemalt nii mitu tundi vabaks. */
  homeHours: 2,
  home: 1,
  /** Kõik õhtutunnid läksid millegi muu peale. */
  busy: -1,
  /** Iga hilinetud tund (õhtust vabast ajast läheb neid kõige rohkem kolm). */
  late: -1,
  /** Arst helistas päeval ise koju. */
  call: 1,
  cold: -3,
  hungry: -6,
  /** Haige Mia jäi rohuta. */
  sick: -6,
  /** Lähedane pere võtab igal õhtul natuke väsimust maha. */
  calm: -1,
  /** Nädalavahetuse vaba päev puhkab lähedase perega rohkem ja kaugega vähem. */
  rest: { close: 2, distant: -3 },
  /** Kui õhtul on raha vähem kui nii palju, ostab lähedane Kai ise toidu. */
  tight: 40,
  /** Nii mitu tööpäeva pärast hoiatust peab midagi paremaks minema. */
  patience: 3,
  /** Nii palju üle piiri peab side liikuma, et tagasipöördumisest räägitaks. */
  steady: 3,
  /** Selline muutus ühe päevaga on kodus näha. */
  felt: 4,
};

/** Külm maja: külm õhtu lisab, soe võtab vähem ära. Üle ühe õhtu kütmata jätmine teeb Mia ikka haigeks. */
export const COLD = { evening: 2, warm: 1, sick: 3, burnout: 3 };
export const isCold = (f: Pick<FamilyState, 'cold'>): boolean => f.cold >= COLD.evening;

export type BondLevel = 0 | 1 | 2 | 3;
export const bondLevel = (s: Pick<GameState, 'bond'>): BondLevel => BOND.levels.filter((x) => s.bond >= x).length as BondLevel;
/** Kõnede jaoks: sellest nõrgema sideme korral Kai enam tööle ei helista (`PhoneCall.minBond`). */
export const KAI_CALLS = BOND.levels[1];

/** Väike argipäevane lähedus: tõstab ainult kuni `BOND.ease`. */
export const nudgeBond = (s: GameState, n: number): void => void (s.bond < BOND.ease && addBond(s, Math.min(n, BOND.ease - s.bond)));

/** Lähedane Kai ostab toidu ise, kui raha on otsas. */
export const kaiBuysFood = (s: Pick<GameState, 'bond' | 'money'>): boolean => bondLevel(s) === 3 && s.money < BOND.tight;

/** Lipp: Kai ja Mia kolisid ära (lõpp `pere_lahkus`). */
export const LEFT_FLAG = 'pere_lahkus';
/** Viimasel õhtul saab side lipu, millest sõltuvad Kai ja Mia saatused (content/fates.ts). */
export const HOME_FLAGS = ['kodu_nork', 'kodu_nork', 'kodu_tavaline', 'kodu_hea'] as const;

/** Õhtu kodus: `late` hilinetud tunnid, `free` kasutamata tunnid, `together` õhtune tegevus koos perega. Tagastab öised read. */
export function settleHome(s: GameState, e: { late: number; free: number; together: boolean; last: boolean }): string[] {
  addBond(s, BOND.late * e.late);
  if (!e.together) {
    if (e.free >= BOND.homeHours) nudgeBond(s, BOND.home);
    else if (!e.free) addBond(s, BOND.busy);
  }
  const f = s.family;
  const level = bondLevel(s);
  if (level === 3) s.burnout = Math.max(0, s.burnout + BOND.calm);
  if (e.last) {
    s.flags.push(HOME_FLAGS[level]);
    return [];
  }
  if (level === 0) {
    if (!f.warned) {
      f.warned = { day: s.day, bond: s.bond };
      f.told = level;
      return [t('family.warn')];
    }
    if (s.day < f.warned.day + BOND.patience) return [];
    if (s.bond <= f.warned.bond) {
      s.flags.push(LEFT_FLAG);
      return [];
    }
    f.warned = { day: s.day, bond: s.bond };
    return [t('family.warnWaits')];
  }
  if (f.warned) {
    delete f.warned;
    f.told = 1;
    return [t('family.warnOver')];
  }
  // Muutusest räägitakse alles siis, kui see on kindel: ühe punkti võrra kõikuv side ei tee igal ööl uut teadet.
  const before = f.told ?? 2;
  const shaky = level > before ? before < 2 && s.bond < BOND.levels[1] + BOND.steady : before === 3 && s.bond >= BOND.levels[2] - BOND.steady;
  if (level === before || shaky) return [];
  f.told = level;
  return [t(level === 3 ? 'family.close' : level === 1 ? 'family.distant' : before < 2 ? 'family.better' : 'family.lessClose')];
}

export interface HomeFace {
  mood: Mood;
  text: TKey;
}

/** Miaga seotud hetked, mis on õhtul tema näost näha (lipp seati samal päeval). */
const MIA_TODAY: { day: number; flag: string; good: boolean }[] = [
  { day: 1, flag: 'lubadus:kai_lasteaed:peetud', good: true },
  { day: 1, flag: 'lubadus:kai_lasteaed:murtud', good: false },
  { day: 3, flag: 'mia_toodud', good: true },
  { day: 3, flag: 'mia_unustatud', good: false },
  { day: 8, flag: 'mia_pidu_kaisid', good: true },
  { day: 8, flag: 'mia_pidu_puudus', good: false },
];
/** Täna õhtuks Miale antud lubadused. */
const MIA_WAITS = ['mia_roosa', 'hambahaldjas', 'mia_lumi'];

/** Mida Kai ja Mia õhtul näitavad: kõigepealt mured, siis tänane päev, siis see, kuidas neil üldiselt sinuga on. */
export function homeFaces(s: GameState, choice: EveningChoice, today: { bond: number; late: number }): { kai: HomeFace; mia: HomeFace } {
  const f = s.family;
  const level = bondLevel(s);
  const hungry = f.hungry > 0 || (!choice.toit && !kaiBuysFood(s));
  const cold = isCold(f) || !choice.kute;
  const kai = (): HomeFace => {
    if (hungry) return { mood: 'kurb', text: 'evening.hungry' };
    if (f.warned) return { mood: 'kurb', text: 'evening.kai.suitcase' };
    if (today.bond <= -BOND.felt) return { mood: 'kurb', text: 'evening.kai.let' };
    if (today.bond >= BOND.felt) return { mood: 'roomus', text: 'evening.kai.thanks' };
    if (f.childSick) return { mood: 'arev', text: 'evening.kai.worried' };
    if (cold) return { mood: 'kurb', text: 'evening.cold' };
    if (today.late >= 2) return { mood: 'rahulik', text: 'evening.kai.late' };
    if (level < 2) return { mood: 'kurb', text: 'evening.kai.distant' };
    return { mood: 'roomus', text: level === 3 ? 'evening.kai.close' : 'evening.ok' };
  };
  const mia = (): HomeFace => {
    if (f.childSick) return { mood: 'haige', text: 'evening.sick' };
    if (hungry) return { mood: 'kurb', text: 'evening.hungry' };
    if (cold) return { mood: 'kurb', text: 'evening.cold' };
    const seen = MIA_TODAY.find((m) => m.day === s.day && s.flags.includes(m.flag));
    if (seen) return seen.good ? { mood: 'roomus', text: 'evening.mia.proud' } : { mood: 'kurb', text: 'evening.mia.missed' };
    const waits = MIA_WAITS.some((id) => s.flags.includes(`lubadus:${id}`) && !s.flags.includes(`lubadus:${id}:peetud`) && !s.flags.includes(`lubadus:${id}:murtud`));
    if (waits) return { mood: 'rahulik', text: 'evening.mia.waits' };
    if (f.cold) return { mood: 'rahulik', text: 'evening.mia.chilly' };
    if (level < 2) return { mood: 'kurb', text: 'evening.mia.distant' };
    return { mood: 'roomus', text: level === 3 ? 'evening.mia.close' : 'evening.ok' };
  };
  return { kai: kai(), mia: mia() };
}
