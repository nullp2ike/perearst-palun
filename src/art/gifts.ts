// Kingid laual. Enamik on emoji; moosi jaoks emojit pole (🍯 on lahtine meepott), see on joonistatud.

/** Kinnine moosipurk: kaas, ruuduline riie nööriga ja punane moos. viewBox 0 0 40 48. */
function jamJarSvg(): string {
  return `<svg class="gift-svg" viewBox="0 0 40 48" aria-hidden="true">
    <defs>
      <linearGradient id="jam-glass" x1="0" x2="1">
        <stop offset="0" stop-color="#7a0f1f"/><stop offset=".35" stop-color="#c0253a"/><stop offset=".7" stop-color="#a51a2e"/><stop offset="1" stop-color="#6e0d1b"/>
      </linearGradient>
      <pattern id="jam-cloth" width="6" height="6" patternUnits="userSpaceOnUse">
        <rect width="6" height="6" fill="#fff"/><rect width="3" height="3" fill="#d23a4a"/><rect x="3" y="3" width="3" height="3" fill="#d23a4a"/>
      </pattern>
    </defs>
    <path d="M8 16 h24 v24 q0 6 -6 6 h-12 q-6 0 -6 -6 z" fill="url(#jam-glass)" stroke="#4d0a14" stroke-width="1"/>
    <path d="M11 19 v18" stroke="#fff" stroke-opacity=".45" stroke-width="2" stroke-linecap="round"/>
    <rect x="12" y="25" width="16" height="11" rx="1.5" fill="#f7efd9" stroke="#b9a77a" stroke-width=".6"/>
    <path d="M14.5 29 h11 M14.5 32.5 h8" stroke="#7a5a2a" stroke-width="1.1" stroke-linecap="round"/>
    <rect x="7" y="11" width="26" height="6" rx="1.5" fill="#b88a2e" stroke="#7a5a1a" stroke-width=".8"/>
    <path d="M5 13 q15 -12 30 0 l-2 4 q-13 -5 -26 0 z" fill="url(#jam-cloth)" stroke="#a52a35" stroke-width=".6"/>
    <path d="M7 16 q13 -3 26 0" stroke="#8a5a2a" stroke-width="1.4" fill="none"/>
  </svg>`;
}

/** Kingi pilt laual ja õhtul: joonistatud (`moos`) või emoji. */
export function giftArt(icon: string): string {
  return icon === 'moos' ? jamJarSvg() : icon;
}
