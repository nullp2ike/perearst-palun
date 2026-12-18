import { et } from './et';
import { en } from './en';

/**
 * Tõlkevõtmed. Eesti keel on lähtekeel: iga võti peab olema `et` sõnastikus.
 * Uue keele lisamiseks loo `src/i18n/<keel>/index.ts`, mis ekspordib `Translations`
 * tüüpi objekti, ja lisa see LOCALES-i.
 */
export type TKey = keyof typeof et;
export type Translations = Record<TKey, string>;
/** Mittetäielik tõlge: puuduvad võtmed kuvatakse eesti keeles. */
export type PartialTranslations = Partial<Translations>;

export const LOCALES: Record<string, { name: string; flag: string; tag: string; dict: PartialTranslations }> = {
  et: { name: 'Eesti keel', flag: '🇪🇪', tag: 'et-EE', dict: et },
  en: { name: 'English', flag: '🇬🇧', tag: 'en-GB', dict: en },
};

const LANG_KEY = 'perearst-palun-lang';
export const DEFAULT_LOCALE = 'et';

function initialLocale(): string {
  try {
    const saved = globalThis.localStorage?.getItem(LANG_KEY);
    if (saved && saved in LOCALES) return saved;
  } catch {
    /* localStorage puudub (testid, privaatrežiim) */
  }
  return DEFAULT_LOCALE;
}

/** Kas mängija on keele juba valinud (esimesel käivitusel küsitakse). */
export function hasChosenLocale(): boolean {
  try {
    const saved = globalThis.localStorage?.getItem(LANG_KEY);
    return !!saved && saved in LOCALES;
  } catch {
    return true;
  }
}

let locale = initialLocale();
let dict: PartialTranslations = LOCALES[locale].dict;

export function getLocale(): string {
  return locale;
}

/** BCP 47 keelesilt (Intl ja `<html lang>`). */
export function localeTag(): string {
  return LOCALES[locale].tag;
}

/**
 * Vahetab keelt. Sisu (patsiendid, päevad) tõlgitakse mooduli laadimisel,
 * seega rakendub uus keel pärast lehe uuesti laadimist.
 */
export function setLocale(next: string): void {
  if (!(next in LOCALES)) throw new Error(`Tundmatu keel: ${next}`);
  try {
    globalThis.localStorage?.setItem(LANG_KEY, next);
  } catch {
    /* ignoreeri */
  }
  locale = next;
  dict = LOCALES[next].dict;
}

/** Tõlgib võtme. `{nimi}` kohatäited asendatakse `vars` väärtustega. */
export function t(key: TKey, vars?: Record<string, string | number>): string {
  const s = dict[key] ?? et[key] ?? key;
  return vars ? s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m)) : s;
}
