import type { PhoneCall } from '../content/types';

/**
 * Testimiseks: kõned, mis helisevad järgmise laua avamisel kohe järjest, kellaajast ja tingimustest hoolimata
 * (`?paev=14&kone=2`, testija paneel, paigutuse kontroll). Mängija seda ei näe: järjekord on tavaliselt tühi.
 */
let queue: { calls: PhoneCall[]; harmless: boolean } | undefined;

/** `harmless`: vastustel pole mõju (paigutuse kontroll klõpsab vastuseid, mäng ei tohi lõppeda ega päev katkeda). */
export function setTestCalls(calls: PhoneCall[], harmless = false): void {
  queue = calls.length ? { calls: [...calls], harmless } : undefined;
}

/** Laud võtab järjekorra (üks kord): tühi, kui testkõnesid pole. */
export function takeTestCalls(): { calls: PhoneCall[]; harmless: boolean } | undefined {
  const q = queue;
  queue = undefined;
  return q;
}

/** Kõne number URL-is ja paneelis: päeva kõnede järjekorras alates 1-st. */
export function dayCall(calls: PhoneCall[], n: number): PhoneCall | undefined {
  return Number.isInteger(n) && n >= 1 ? calls[n - 1] : undefined;
}
