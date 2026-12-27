/** Kas selles brauseris on testija valikud tiitlil näha. Mängija neid ei näe: nendega saaks loo ette ära vaadata. */
const KEY = 'perearst-palun.testija';

export function testerMode(): boolean {
  try {
    return localStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}

/** Testijate rühma kood (`?margi=kood`): brauseris on näha ainult 🚩 (debug/marks.ts) ja märked saadetakse serverisse. */
const CODE_KEY = 'perearst-palun.margi-kood';

export function marksCode(): string {
  try {
    return localStorage.getItem(CODE_KEY) ?? '';
  } catch {
    return '';
  }
}

/** Kas selles brauseris saab tekste märkida. */
export const canMark = (): boolean => testerMode() || !!marksCode();

/**
 * `?testija` näitab valikuid ja jääb selles brauseris meelde, `?testija=0` peidab need jälle; `?margi=kood` ja `?margi=0`
 * samamoodi. Aadressist võetakse see kohe ära: aadressiribalt kopeeritud link ei tohi valikuid teistele avada.
 */
export function readTesterLink(): void {
  const q = new URLSearchParams(location.search);
  const tester = q.get('testija');
  const code = q.get('margi');
  if (tester === null && code === null) return;
  try {
    if (tester === '0') localStorage.removeItem(KEY);
    else if (tester !== null) localStorage.setItem(KEY, '1');
    if (code === '0') localStorage.removeItem(CODE_KEY);
    else if (code) localStorage.setItem(CODE_KEY, code);
  } catch {
    /* salvestusruumi pole: valikud jäävad peitu */
  }
  history.replaceState(null, '', location.pathname);
}
