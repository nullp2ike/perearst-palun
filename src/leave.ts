/**
 * Mängust lahkumine: „Salvesta ja välju" (sätete aken), lehe sulgemine ja taustale minek. Pooleli stseen annab siia oma
 * salvestaja. Väljumine laeb lehe uuesti: nii peatuvad kindlasti kõik kellad ja helid ning avaneb tiitel nupuga „Jätka".
 */
const savers = new Set<() => void>();
const saveNow = () => savers.forEach((f) => f());

/** `f` kutsutakse enne lahkumist. Tagastab lõpetaja. */
export function onLeave(f: () => void): () => void {
  savers.add(f);
  return () => savers.delete(f);
}

if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', saveNow);
  document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && saveNow());
}

/** Kas praegune mäng salvestatakse (eelvaadet ja testija mängu ilma salvestuseta ei salvestata). */
let saved = true;
export const setGameSaved = (on: boolean) => void (saved = on);
export const gameSaved = () => saved;

export function leaveGame(): void {
  saveNow();
  location.reload();
}
