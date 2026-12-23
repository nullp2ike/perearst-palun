/** Kas selles brauseris on testija valikud tiitlil näha. Mängija neid ei näe: nendega saaks loo ette ära vaadata. */
const KEY = 'perearst-palun.testija';

export function testerMode(): boolean {
  try {
    return localStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}

/**
 * `?testija` näitab valikuid ja jääb selles brauseris meelde, `?testija=0` peidab need jälle.
 * Aadressist võetakse see kohe ära: aadressiribalt kopeeritud link ei tohi valikuid teistele avada.
 */
export function readTesterLink(): void {
  const v = new URLSearchParams(location.search).get('testija');
  if (v === null) return;
  try {
    if (v === '0') localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, '1');
  } catch {
    /* salvestusruumi pole: valikud jäävad peitu */
  }
  history.replaceState(null, '', location.pathname);
}
