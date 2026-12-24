/**
 * Perearsti kabineti dekoratsioonid: aken talvise vaatega, radiaator, uks ootesaali,
 * diplom seinal, lauatelefon ja lauavidinad. Puhtalt dekoratiivne SVG (aria-hidden).
 */

const svg = (vb: string, body: string, extra = '') =>
  `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" ${extra}>${body}</svg>`;

/** Pühade ajal (kolmekuningapäevani): tuled akna kohal ja küünlakaar aknalaual. */
export const FESTIVE_UNTIL = 13;
const festive = () => {
  const bulbs = Array.from({ length: 9 }, (_, i) => {
    const x = 14 + i * 13.2;
    const y = 27 + Math.sin(((i % 4) / 4) * Math.PI) * 9;
    return `<circle class="cab-bulb" style="animation-delay:${(i % 3) * 0.7}s" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.2" fill="${['#ffd36b', '#d9473b', '#7fc08a'][i % 3]}"/>`;
  }).join('');
  const candles = [-24, -16, -8, 0, 8, 16, 24]
    .map((x) => {
      const y = -14 + Math.abs(x) * 0.5;
      return `<rect x="${x - 1.4}" y="${y - 9}" width="2.8" height="9" fill="#fbf6ec"/><ellipse class="cab-flame" cx="${x}" cy="${y - 12}" rx="1.9" ry="3.2" fill="#ffc64a"/>`;
    })
    .join('');
  return `<path d="M10 24 Q36 44 64 25 Q92 44 124 24" fill="none" stroke="#2f4a3e" stroke-width="1.6"/>${bulbs}
    <g class="cab-arch" transform="translate(44 154)"><path d="M-27 0 Q-24 -14 0 -14 Q24 -14 27 0" fill="none" stroke="#b8875a" stroke-width="3.4"/><rect x="-29" y="-3" width="58" height="4" rx="1.5" fill="#a87a52"/>${candles}</g>`;
};

/** Kabineti vasak sein: aken (Eesti talv), lillepott aknalaual ja radiaator. viewBox 0 0 140 290. */
export function cabinetWindowSvg(day = 0): string {
  const spruce = (x: number, y: number, s: number) =>
    `<g transform="translate(${x} ${y}) scale(${s})">
      <rect x="-1.5" y="0" width="3" height="6" fill="#4a3a2c"/>
      <path d="M0 -34 L-9 -16 L-5 -16 L-13 -2 L13 -2 L5 -16 L9 -16 Z" fill="#2f4a3e"/>
      <path d="M0 -34 L-4 -26 L4 -26 Z M-9 -16 L-5 -19 L5 -19 L9 -16 L5 -16 Z" fill="#f4f7fa"/>
    </g>`;
  const flakes = [
    [26, 40], [48, 58], [38, 92], [84, 44], [104, 66], [96, 100], [58, 102], [30, 70], [74, 84], [110, 92],
  ]
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.4" fill="#fff" opacity=".9"/>`)
    .join('');
  const fins = Array.from({ length: 10 }, (_, i) => {
    const x = 20 + i * 9.6;
    return `<rect x="${x}" y="182" width="7" height="50" rx="3" fill="url(#cab-rad)"/>`;
  }).join('');
  return svg(
    '0 0 140 290',
    `<defs>
      <linearGradient id="cab-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#aebdcb"/><stop offset="1" stop-color="#e6ebf0"/></linearGradient>
      <linearGradient id="cab-rad" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f2f0ea"/><stop offset=".6" stop-color="#e2dfd6"/><stop offset="1" stop-color="#c4c0b4"/></linearGradient>
      <clipPath id="cab-glass"><rect x="18" y="30" width="98" height="118"/></clipPath>
    </defs>
    <rect x="8" y="20" width="118" height="138" rx="3" fill="#00000014"/>
    <rect x="10" y="22" width="114" height="134" rx="2" fill="#f6f5f0"/>
    <g clip-path="url(#cab-glass)">
      <rect x="18" y="30" width="98" height="118" fill="url(#cab-sky)"/>
      <path d="M18 118 Q46 104 74 114 Q98 122 116 108 L116 148 L18 148 Z" fill="#f4f7fa"/>
      <g transform="translate(58 108)">
        <rect x="0" y="0" width="20" height="12" fill="#9c3b2e"/>
        <path d="M-3 1 L10 -9 L23 1 Z" fill="#f4f7fa"/>
        <rect x="8" y="4" width="4" height="5" fill="#f5d27a"/>
      </g>
      ${spruce(30, 128, 1)}${spruce(44, 124, 0.7)}${spruce(98, 126, 1.15)}${spruce(110, 116, 0.6)}
      ${flakes}
    </g>
    <path d="M67 30 V148 M18 78 H116" stroke="#f6f5f0" stroke-width="5"/>
    <path d="M18 30 h98 M18 30 v118" stroke="#00000018" stroke-width="2"/>
    <rect x="4" y="154" width="126" height="9" rx="2" fill="#f2f1ec"/>
    <rect x="4" y="161" width="126" height="3" fill="#0000001a"/>
    <g transform="translate(96 132)">
      <path d="M-14 2 Q-18 -14 -6 -14 Q-2 -24 6 -16 Q16 -22 16 -8 Q24 -2 14 4 Z" fill="#4f7d4a"/>
      <circle cx="-4" cy="-12" r="3.4" fill="#d9473b"/><circle cx="6" cy="-15" r="3" fill="#d9473b"/><circle cx="12" cy="-6" r="2.8" fill="#e05a4c"/>
      <path d="M-8 4 H14 L11 22 H-5 Z" fill="#b8643b"/>
      <rect x="-9" y="2" width="24" height="4" rx="1" fill="#a3542f"/>
    </g>
    ${day && day <= FESTIVE_UNTIL ? festive() : ''}
    <rect x="14" y="176" width="104" height="4" rx="2" fill="#c9c5ba"/>
    ${fins}
    <rect x="14" y="230" width="104" height="4" rx="2" fill="#b9b4a8"/>
    <rect x="24" y="234" width="4" height="22" fill="#b9b4a8"/><rect x="104" y="234" width="4" height="22" fill="#b9b4a8"/>`,
    'preserveAspectRatio="xMinYMin meet"',
  );
}

/** Kabineti uks ootesaali, ülaosas mattklaas (järjekord paistab läbi). viewBox 0 0 120 290. */
export function cabinetDoorSvg(): string {
  return svg(
    '0 0 120 290',
    `<defs>
      <linearGradient id="cab-door" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ece6d7"/><stop offset="1" stop-color="#dcd4c1"/></linearGradient>
      <linearGradient id="cab-frost" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".5" stop-color="#fff" stop-opacity=".25"/><stop offset="1" stop-color="#fff" stop-opacity=".45"/></linearGradient>
    </defs>
    <path fill-rule="evenodd" fill="#a77c52" d="M4 4 H134 V300 H4 Z M14 14 H130 V300 H14 Z"/>
    <path fill-rule="evenodd" fill="#8e6643" d="M9 9 H134 V300 H9 Z M14 14 H130 V300 H14 Z"/>
    <path fill-rule="evenodd" fill="url(#cab-door)" d="M14 14 H130 V300 H14 Z M26 40 V150 H104 V40 Z"/>
    <rect x="26" y="40" width="78" height="110" fill="url(#cab-frost)"/>
    <rect x="26" y="40" width="78" height="110" fill="#e9f0ea" opacity=".18"/>
    <path d="M30 48 l20 -6 M30 70 l46 -14 M40 96 l54 -18 M52 130 l46 -14" stroke="#fff" stroke-opacity=".35" stroke-width="2"/>
    <rect x="23" y="37" width="84" height="116" fill="none" stroke="#c9bfa8" stroke-width="3"/>
    <rect x="40" y="20" width="50" height="13" rx="2" fill="#2e5a49"/>
    <rect x="43" y="25" width="30" height="2" fill="#e7efe9"/><rect x="43" y="29" width="18" height="1.5" fill="#e7efe9"/>
    <rect x="26" y="172" width="78" height="90" fill="none" stroke="#cdc3ac" stroke-width="3"/>
    <rect x="18" y="168" width="6" height="22" rx="2" fill="#9aa1a6"/>
    <rect x="18" y="174" width="18" height="5" rx="2.5" fill="#c2c8cc"/>
    <rect x="14" y="270" width="116" height="20" fill="#c7c1b2"/>`,
    'preserveAspectRatio="xMaxYMin meet"',
  );
}

/** Raamitud diplom seina keskel. viewBox 0 0 60 46. */
export function diplomaSvg(): string {
  return svg(
    '0 0 60 46',
    `<rect x="1" y="2" width="58" height="43" rx="1" fill="#00000022"/>
    <rect x="0" y="0" width="58" height="43" rx="1" fill="#6b4a2e"/>
    <rect x="4" y="4" width="50" height="35" fill="#fbf6e6"/>
    <rect x="14" y="9" width="30" height="3" fill="#7a6a4f"/>
    <rect x="10" y="16" width="38" height="1.6" fill="#b5a88c"/><rect x="10" y="20" width="34" height="1.6" fill="#b5a88c"/><rect x="10" y="24" width="36" height="1.6" fill="#b5a88c"/>
    <circle cx="44" cy="31" r="5" fill="#b8473a"/><path d="M41 35 l-2 6 3 -2 2 3 M47 35 l2 6 -3 -2 -2 3" fill="#b8473a"/>
    <path d="M10 32 q6 -4 12 0" stroke="#3c4a6a" stroke-width="1" fill="none"/>`,
  );
}

/** Lauatelefon eestvaates. viewBox 0 0 96 74. LED vilgub, kui telefon heliseb. */
export function deskPhoneSvg(): string {
  const keys = Array.from({ length: 12 }, (_, i) => {
    const x = 34 + (i % 3) * 10;
    const y = 36 + Math.floor(i / 3) * 8;
    return `<rect x="${x}" y="${y}" width="8" height="6" rx="1.5" fill="#dde1e3"/>`;
  }).join('');
  return svg(
    '0 0 96 74',
    `<ellipse cx="48" cy="70" rx="42" ry="4" fill="#0000002a"/>
    <path d="M14 70 Q10 70 11 66 L19 28 Q20 24 24 24 H72 Q76 24 77 28 L85 66 Q86 70 82 70 Z" fill="#3a3e43"/>
    <path d="M22 30 H74 L76 38 H20 Z" fill="#4a4f55"/>
    ${keys}
    <rect x="66" y="40" width="12" height="8" rx="1.5" fill="#9fc4a6"/>
    <circle class="ph-led" cx="22" cy="62" r="3" fill="#5a2622"/>
    <path d="M6 18 Q4 6 16 6 H80 Q92 6 90 18 Q90 26 80 26 Q72 26 72 18 H24 Q24 26 16 26 Q6 26 6 18 Z" fill="#2a2d31"/>
    <path d="M12 10 Q14 8 20 8 H76 Q82 8 84 10" stroke="#ffffff30" stroke-width="2" fill="none"/>
    <path d="M10 24 q-6 6 0 10 q6 4 0 8 q-6 4 0 8 q4 3 6 8" stroke="#2a2d31" stroke-width="2" fill="none"/>`,
  );
}

/** Lauakraam külgvaates: kohvitass ja pliiatsitops. viewBox 0 0 120 70. */
/** `biscuit`: Maie on tassi kõrvale küpsise pannud (vt rules/maie.ts). */
export function deskPropsSvg(biscuit = false): string {
  return svg(
    '0 0 120 70',
    `<ellipse cx="28" cy="66" rx="24" ry="3.5" fill="#0000002e"/>
    <path d="M24 4 q-4 5 0 9 q4 4 0 9 M34 2 q-4 5 0 9 q4 4 0 9" stroke="#ffffff99" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M44 30 q14 0 14 12 q0 12 -14 12" stroke="#ece8df" stroke-width="5" fill="none"/>
    <path d="M8 24 H48 V60 Q48 66 42 66 H14 Q8 66 8 60 Z" fill="#f3f1ec"/>
    <path d="M8 24 H48 V30 H8 Z" fill="#e4dfd4"/>
    <path d="M38 26 V62" stroke="#ffffff" stroke-width="4" opacity=".6"/>
    <path d="M20 40 q4 -5 8 0 q4 -5 8 0 q0 6 -8 11 q-8 -5 -8 -11 Z" fill="#e0218a"/>
    <ellipse cx="94" cy="66" rx="19" ry="3" fill="#0000002e"/>
    <path d="M84 34 L78 4 M92 32 L96 2 M100 34 L110 10 M88 34 L86 14" stroke-width="3.5" stroke-linecap="round" fill="none" stroke="#2f6fb0"/>
    <path d="M92 32 L96 2" stroke="#c4473a" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M100 34 L110 10" stroke="#e8b54a" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M88 34 L86 14" stroke="#2c2a26" stroke-width="3" stroke-linecap="round"/>
    <path d="M78 30 H110 V62 Q110 66 106 66 H82 Q78 66 78 62 Z" fill="#5b6f7c"/>
    <path d="M78 30 H110 V35 H78 Z" fill="#4a5c68"/>
    <path d="M102 34 V62" stroke="#ffffff" stroke-width="3" opacity=".25"/>${
      biscuit
        ? '<ellipse cx="62" cy="66" rx="13" ry="3.2" fill="#dfe6ea"/><ellipse cx="62" cy="65" rx="10" ry="2" fill="#c3ced4"/><ellipse cx="62" cy="61" rx="8.5" ry="4" fill="#c98d45"/><ellipse cx="62" cy="59.6" rx="8.5" ry="3.8" fill="#e0ac63"/><circle cx="59" cy="59" r="1" fill="#6b4020"/><circle cx="64" cy="60.4" r="1" fill="#6b4020"/><circle cx="65" cy="58" r="1" fill="#6b4020"/>'
        : ''
    }`,
  );
}

/** Sein laua taga: nägemistabel, korkplaat märkmetega ja riiul kaustadega. viewBox 0 0 600 140. */
export function backWallSvg(): string {
  const ring = (cx: number, cy: number, r: number, rot: number) =>
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#222" stroke-width="${(r * 0.4).toFixed(2)}" stroke-dasharray="${(2 * Math.PI * r * 0.86).toFixed(2)} ${(2 * Math.PI * r * 0.14).toFixed(2)}" transform="rotate(${rot} ${cx} ${cy})"/>`;
  const rows: [number, number, number][] = [[30, 7, 1], [50, 5, 2], [66, 3.6, 3], [80, 2.7, 4], [92, 2, 5], [102, 1.5, 6], [111, 1.2, 7]];
  const rots = [0, 90, 180, 270, 45, 135, 225];
  let k = 0;
  const chart = rows
    .map(([y, r, n]) => {
      const gap = 52 / (n + 1);
      return Array.from({ length: n }, (_, i) => ring(32 + gap * (i + 1), y, r, rots[k++ % rots.length])).join('');
    })
    .join('');
  const binders = [
    ['#3c6ea8', 0], ['#4c705d', 0], ['#c4473a', 0], ['#e8b54a', 0], ['#3c6ea8', 0], ['#7a6a9a', 0], ['#e0218a', -14],
  ]
    .map(([c, rot], i) => {
      const x = 386 + i * 19;
      const h = 54 - (i % 3) * 6;
      return `<g transform="rotate(${rot} ${x + 16} 96)"><rect x="${x}" y="${96 - h}" width="16" height="${h}" rx="1.5" fill="${c}"/><rect x="${x + 3}" y="${100 - h}" width="10" height="14" rx="1" fill="#fbf7ec"/><circle cx="${x + 8}" cy="${84}" r="2.4" fill="#00000040"/></g>`;
    })
    .join('');
  return svg(
    '0 0 600 140',
    `<rect x="26" y="10" width="64" height="122" rx="2" fill="#00000018"/>
    <rect x="24" y="8" width="64" height="122" rx="2" fill="#fdfdfb"/>
    <rect x="24" y="8" width="64" height="10" rx="2" fill="#c4473a"/>
    ${chart}
    <rect x="128" y="16" width="206" height="112" rx="3" fill="#00000018"/>
    <rect x="126" y="14" width="206" height="112" rx="3" fill="#8e6340"/>
    <rect x="132" y="20" width="194" height="100" fill="#c99a62"/>
    <g fill="#b3854f" opacity=".7"><circle cx="150" cy="40" r="1.4"/><circle cx="210" cy="104" r="1.2"/><circle cx="300" cy="34" r="1.3"/><circle cx="260" cy="78" r="1.1"/><circle cx="176" cy="96" r="1.2"/></g>
    <g transform="rotate(-4 170 56)"><rect x="142" y="30" width="56" height="54" fill="#fff6a8"/><rect x="148" y="42" width="40" height="2" fill="#a59a5a"/><rect x="148" y="50" width="34" height="2" fill="#a59a5a"/><rect x="148" y="58" width="38" height="2" fill="#a59a5a"/><rect x="148" y="66" width="26" height="2" fill="#a59a5a"/></g>
    <g transform="rotate(3 236 70)"><rect x="208" y="28" width="58" height="74" fill="#fbf7ec"/><rect x="208" y="28" width="58" height="12" fill="#c4473a"/>
      ${Array.from({ length: 20 }, (_, i) => `<rect x="${212 + (i % 5) * 10.5}" y="${46 + Math.floor(i / 5) * 13}" width="8" height="9" fill="${i === 13 ? '#e8b54a' : '#e6dfcd'}"/>`).join('')}</g>
    <g transform="rotate(-6 300 92)"><rect x="276" y="64" width="44" height="50" fill="#fde3f0"/><rect x="276" y="64" width="44" height="9" fill="#e0218a"/><path d="M290 86 q5 -6 9 0 q5 -6 9 0 q0 8 -9 14 q-9 -6 -9 -14 Z" fill="#e0218a"/></g>
    <g transform="rotate(5 296 44)"><rect x="278" y="24" width="38" height="40" fill="#fff"/><rect x="282" y="28" width="30" height="26" fill="#a9c7b4"/><circle cx="297" cy="38" r="6" fill="#f2d3b8"/><path d="M287 54 q10 -12 20 0 Z" fill="#3c6ea8"/></g>
    <circle cx="170" cy="32" r="3" fill="#c4473a"/><circle cx="236" cy="30" r="3" fill="#3c6ea8"/><circle cx="298" cy="66" r="3" fill="#4c705d"/><circle cx="297" cy="26" r="3" fill="#e8b54a"/>
    ${binders}
    <rect x="532" y="70" width="34" height="26" rx="2" fill="#efe6d2"/><rect x="532" y="70" width="34" height="6" fill="#d8cbb0"/>
    <path d="M540 70 q4 -16 10 -10 q6 -12 10 2" stroke="#4f7d4a" stroke-width="4" fill="none" stroke-linecap="round"/>
    <rect x="372" y="96" width="206" height="7" rx="1" fill="#a77c52"/>
    <rect x="372" y="102" width="206" height="3" fill="#0000002a"/>
    <path d="M392 103 v10 h10 Z M548 103 v10 h10 Z" fill="#8e9599"/>`,
    'preserveAspectRatio="xMinYMin meet"',
  );
}

/** Lauaplaat perspektiivis (venitatakse kasti suuruseks). */
export function deskTopSvg(): string {
  const grain = [6, 15, 26, 39, 54, 71, 90]
    .map((y, i) => `<path d="M${5 - y * 0.05} ${y} Q50 ${y + (i % 2 ? 1.2 : -1)} ${95 + y * 0.05} ${y}" stroke="#00000014" stroke-width="1" fill="none" vector-effect="non-scaling-stroke"/>`)
    .join('');
  return svg(
    '0 0 100 100',
    `<defs><linearGradient id="cab-top" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9c6e45"/><stop offset=".25" stop-color="#b3824f"/><stop offset="1" stop-color="#c79563"/></linearGradient></defs>
    <path d="M5 0 H95 L100 100 H0 Z" fill="url(#cab-top)"/>
    ${grain}
    <path d="M5 0 H95" stroke="#6e4a2c" stroke-width="3" vector-effect="non-scaling-stroke"/>`,
    'preserveAspectRatio="none"',
  );
}

/** Nahast lauamatt perspektiivis (venitatakse kasti suuruseks). */
export function blotterSvg(): string {
  const c = '#263f33';
  return svg(
    '0 0 100 100',
    `<defs><radialGradient id="cab-felt" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#4b6f5e"/><stop offset="1" stop-color="#3a5a4b"/></radialGradient></defs>
    <path d="M4 0 H96 L100 100 H0 Z" fill="url(#cab-felt)"/>
    <path d="M4 0 H11 L10.5 12 H3.5 Z M89 0 H96 L96.5 12 H89.5 Z M0 88 H7.5 L7 100 H0 Z M92.5 88 H100 L100 100 H93 Z" fill="${c}"/>
    <path d="M5.2 1.6 H94.8 L98.6 98.2 H1.4 Z" fill="none" stroke="#ffffff30" stroke-width="2" stroke-dasharray="5 4" vector-effect="non-scaling-stroke"/>`,
    'preserveAspectRatio="none"',
  );
}
