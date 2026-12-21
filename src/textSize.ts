// Suur kiri: mängija valik, salvestub brauseris. Lava saab klassi `big-text` (laua jutt, paberid ja digilugu on
// suurema kirjaga, vt style.css lõpp) ja kaardid ning aknad kasvavad vähemalt `TEXT_ZOOM` korda, kui ära mahuvad (vt ui.ts).

const KEY = 'perearst-palun-text';
/** Kaartide ja akende suurendus suure kirjaga (kui kaart nii suurelt ei mahu, nii suur kui mahub). */
export const TEXT_ZOOM = 1.15;

const listeners = new Set<(on: boolean) => void>();

export function bigText(): boolean {
  try {
    return localStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}

/** Kaartide väikseim suurendus: 1 või `TEXT_ZOOM`. */
export function textZoom(): number {
  return bigText() ? TEXT_ZOOM : 1;
}

/** Paneb lavale klassi ja laseb kaartidel end uuesti mõõta; laual laotakse paberid uuesti (kirja suurus muudab nende kõrgust). */
export function applyTextSize(): void {
  document.getElementById('stage')?.classList.toggle('big-text', bigText());
  window.dispatchEvent(new CustomEvent('stage-resize', { detail: { layoutChanged: true } }));
}

export function setBigText(on: boolean): void {
  try {
    if (on) localStorage.setItem(KEY, '1');
    else localStorage.removeItem(KEY);
  } catch {
    // Privaatne režiim: valik kehtib ainult selle lehe ajal.
  }
  applyTextSize();
  listeners.forEach((f) => f(on));
}

/** Kuulab muutust; tagastab lõpetamise funktsiooni. */
export function onTextChange(f: (on: boolean) => void): () => void {
  listeners.add(f);
  return () => listeners.delete(f);
}
