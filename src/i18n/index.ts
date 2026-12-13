import { et } from './et';

/**
 * Tõlkevõtmed. Eesti keel on lähtekeel: iga võti peab olema `et` sõnastikus.
 * Uue keele lisamiseks loo `src/i18n/<keel>/index.ts`, mis ekspordib `Translations`
 * tüüpi objekti, ja lisa see LOCALES-i.
 */
export type TKey = keyof typeof et;
export type Translations = Record<TKey, string>;
/** Mittetäielik tõlge: puuduvad võtmed kuvatakse eesti keeles. */
export type PartialTranslations = Partial<Translations>;

export const LOCALES: Record<string, { name: string; dict: PartialTranslations }> = {
  et: { name: 'Eesti', dict: et },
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

let locale = initialLocale();
let dict: PartialTranslations = LOCALES[locale].dict;

export function getLocale(): string {
  return locale;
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
