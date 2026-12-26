/** Leiab ekraanil nähtud teksti järgi tõlkevõtmed, millest see tekst tuli. */

/** Tekst nii, nagu seda ekraanil näeb: siltideta ja ühekordsete tühikutega. */
export const plain = (s: string): string =>
  s
    .replace(/<\/?[a-z][^>]*>/gi, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .replace(/ ([.,;:!?])/g, '$1')
    .trim();

const letters = (s: string) => (s.match(/\p{L}/gu) ?? []).length;
const quoted = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

interface Template {
  key: string;
  /** Pikim kohatäiteta lõik: kiire eelkontroll ja koostatud tekstidest otsimine. */
  literal: string;
  letters: number;
  re: () => RegExp;
}

export interface KeyFinder {
  /** Kogu tekst on üks võti (ka kohatäidetega). Koos võtmed, millest kohatäited täideti. */
  exact(text: string): string[];
  /** Kõik võtmed, millest tekst võib koosneda. */
  find(text: string, near?: string): string[];
}

export function keyFinder(dict: Record<string, string | undefined>): KeyFinder {
  const whole = new Map<string, string[]>();
  const templates: Template[] = [];
  const parts: { key: string; literal: string }[] = [];
  for (const [key, raw] of Object.entries(dict)) {
    if (!raw) continue;
    const s = plain(raw);
    const bits = s.split(/\{\w+\}/);
    const literal = bits.reduce((a, b) => (b.trim().length > a.length ? b.trim() : a), '');
    if (literal.length >= 6) parts.push({ key, literal });
    if (bits.length === 1) whole.set(s, [...(whole.get(s) ?? []), key]);
    else if (letters(bits.join('')) >= 3) {
      let re: RegExp | undefined;
      templates.push({ key, literal, letters: letters(bits.join('')), re: () => (re ??= new RegExp(`^${bits.map(quoted).join('(.*?)')}$`, 'u')) });
    }
  }
  templates.sort((a, b) => b.letters - a.letters);
  parts.sort((a, b) => b.literal.length - a.literal.length);

  const exact = (input: string): string[] => {
    const text = plain(input);
    const same = whole.get(text);
    if (same) return same;
    for (const x of templates) {
      if (!text.includes(x.literal)) continue;
      const m = x.re().exec(text);
      if (m) return [...new Set([x.key, ...m.slice(1).flatMap((v) => whole.get(v.trim()) ?? [])])];
    }
    return [];
  };

  const find = (input: string, near = ''): string[] => {
    const text = plain(input);
    let keys = exact(text);
    if (!keys.length) {
      // Mitmest võtmest koostatud tekst: pikimad lõigud enne, sama kohta kaks korda ei loeta.
      let left = text;
      for (const p of parts) {
        if (!left.includes(p.literal)) continue;
        left = left.replace(p.literal, ' \u0000 ');
        keys.push(p.key);
      }
    }
    // Lause on alles pooleli (jutt ilmub tähthaaval).
    if (!keys.length && text.length >= 8) for (const [s, k] of whole) if (s.startsWith(text)) keys.push(...k);
    // Sama tekst mitme võtme all: praeguse patsiendi oma enne.
    // Patsient `d8-asta` → võtmed `d8.asta.…` ja `asta.d8.…`.
    const id = near.split('-').filter(Boolean);
    const own = (k: string) => id.length > 0 && id.every((x) => k.split('.').includes(x));
    if (id.length) keys = [...keys.filter(own), ...keys.filter((k) => !own(k))];
    return keys;
  };
  return { exact, find };
}
