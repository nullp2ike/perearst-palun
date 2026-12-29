// Kingid laual. Enamik on emoji; moosi, angerja ja rahakohvri jaoks sobivat emojit pole (🍯 on lahtine meepott, 🐟 on lai kala, 💼 on kinni), need on joonistatud.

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

/** Suitsuangerjas pakkepaberil: pikk ussjas pronksjas keha S-kujus, peenike saba ja väike pea. viewBox 0 0 48 48. */
function smokedEelSvg(): string {
  const body = 'M7 37 C 13 27, 19 41, 26 31 S 36 14, 42 13';
  return `<svg class="gift-svg" viewBox="0 0 48 48" aria-hidden="true">
    <defs>
      <linearGradient id="eel-skin" x1="0" y1="1" x2="1" y2="0">
        <stop offset="0" stop-color="#5a3412"/><stop offset=".5" stop-color="#8a5320"/><stop offset="1" stop-color="#6b3d15"/>
      </linearGradient>
    </defs>
    <path d="M4 12 L40 6 L45 38 L9 44 Z" fill="#efe3c4" stroke="#c9b48a" stroke-width=".8"/>
    <path d="M40 6 L45 38 L41 33 Z" fill="#dccb9f"/>
    <path d="${body}" fill="none" stroke="#3d220b" stroke-width="7" stroke-linecap="round"/>
    <path d="${body}" fill="none" stroke="url(#eel-skin)" stroke-width="5.4" stroke-linecap="round"/>
    <path d="M7 37 C 13 27, 19 41, 26 31 S 36 14, 41 13" fill="none" stroke="#d9a04a" stroke-width="1.4" stroke-linecap="round" stroke-opacity=".8" transform="translate(-.6 -1.2)"/>
    <path d="M7.5 36 L3 41.5 L5.5 42 L9.5 38 Z" fill="#4a2a0e"/>
    <path d="M38.5 10.4 Q44.5 9.6 47.6 13.4 Q44.8 16.8 39 16.2 Z" fill="#6b3d15"/>
    <path d="M38.5 10.4 Q44.5 9.6 47.6 13.4 Q44.8 16.8 39 16.2" fill="none" stroke="#3d220b" stroke-width=".8" stroke-linejoin="round"/>
    <path d="M40 12 Q44 11.2 46.4 13.2" fill="none" stroke="#d9a04a" stroke-width=".8" stroke-opacity=".7"/>
    <path d="M38.5 16.4 q1.5 3.2 -1.6 4 q-.4 -2.4 1.6 -4 z" fill="#4a2a0e"/>
    <circle cx="44.3" cy="12.7" r=".9" fill="#1a0f05"/>
    <path d="M47.4 13.6 l-2.6 .9" stroke="#2a1708" stroke-width=".6" stroke-linecap="round"/>
  </svg>`;
}

/** Lahtine kohver: rahapakid paberribadega, üks viieline ripub üle serva. viewBox 0 0 48 48. */
function moneyCaseSvg(): string {
  const bundle = (x: number, y: number) =>
    `<rect x="${x}" y="${y}" width="11" height="6.4" rx=".8" fill="#9fb8a4" stroke="#4f6b56" stroke-width=".6"/><rect x="${x + 4}" y="${y}" width="3" height="6.4" fill="#f4ecd4" stroke="#b9a77a" stroke-width=".4"/>`;
  return `<svg class="gift-svg" viewBox="0 0 48 48" aria-hidden="true">
    <path d="M6 22 L9 5 Q9.4 3 11.4 3 H36.6 Q38.6 3 39 5 L42 22 Z" fill="#6b4220" stroke="#3b220d" stroke-width="1"/>
    <path d="M9.6 20 L12 6.4 H36 L38.4 20 Z" fill="#b98a5a"/>
    <rect x="3" y="21" width="42" height="22" rx="2.5" fill="#8a5628" stroke="#3b220d" stroke-width="1"/>
    <rect x="5.6" y="23" width="36.8" height="14.6" rx="1" fill="#3b220d"/>
    ${[6.4, 18.5, 30.6].map((x) => bundle(x, 23.6) + bundle(x, 30.6)).join('')}
    <path d="M20 43 v2 q0 1.6 1.6 1.6 h4.8 q1.6 0 1.6 -1.6 v-2" fill="none" stroke="#3b220d" stroke-width="1.8"/>
    <rect x="9" y="39" width="4" height="3" rx=".5" fill="#d9b24a" stroke="#7a5a1a" stroke-width=".4"/><rect x="35" y="39" width="4" height="3" rx=".5" fill="#d9b24a" stroke="#7a5a1a" stroke-width=".4"/>
    <path d="M26 35 l9 -1 l1.4 9 l-9 1 z" fill="#b7cdb9" stroke="#4f6b56" stroke-width=".6"/><text x="31.4" y="41.4" font-size="6" font-weight="700" text-anchor="middle" fill="#4f6b56" transform="rotate(-6 31.4 41)">5</text>
  </svg>`;
}

const DRAWN: Record<string, () => string> = { moos: jamJarSvg, angerjas: smokedEelSvg, kohver: moneyCaseSvg };

/** Kingi pilt laual ja õhtul: joonistatud (`moos`, `angerjas`, `kohver`) või emoji. */
export function giftArt(icon: string): string {
  return DRAWN[icon]?.() ?? icon;
}
