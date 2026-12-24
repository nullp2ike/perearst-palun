// Lõpufilmide kaadrid (SVG, viewBox 0 0 400 240). Liikumine on CSS-is (`.intro-film`), klassid algavad `en-`.
// Sama mängija ja samad abijooned mis sissejuhatusel (`src/art/intro.ts`).

import { t } from '../i18n';
import { H, W, car, figure, practice, skyDusk, skyNight, snow, spruce, svg } from './intro';

const PINK = '#e0218a';
const PINK_D = '#b5156d';
const PINK_L = '#ffd1ea';
const GREEN = '#4c705d';
const RED = '#c4473a';
const INK = '#2a2a2a';
/** Arst (sina), Kai ja Hilda samades värvides mis sissejuhatuses ja mängus. */
const YOU = ['#3c6ea8', '#3a2a1c'] as const;
const KAI = ['#c4473a', '#5a3a28'] as const;

const x = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
/** Kirja suurus, millega silt mahub laiusesse `width`. */
export const fit = (label: string, width: number, max: number) => Math.min(max, width / (label.length * 0.62)).toFixed(1);

function wrap(text: string, max: number): string[] {
  const out: string[] = [];
  let line = '';
  for (const w of text.split(' ')) {
    if (line && (line + ' ' + w).length > max) {
      out.push(line);
      line = w;
    } else line = line ? line + ' ' + w : w;
  }
  if (line) out.push(line);
  return out;
}

const lines = (text: string, cx: number, y: number, max: number, step: number) =>
  wrap(text, max).map((l, i) => `<tspan x="${cx}" y="${y + i * step}">${x(l)}</tspan>`).join('');

/** Inimene suuremalt: sama kuju mis `figure`, mõõt `k`. */
const person = (px: number, py: number, k: number, coat: string, hair: string, opts: Parameters<typeof figure>[4] = {}) =>
  `<g transform="translate(${px} ${py}) scale(${k})">${figure(0, 0, coat, hair, opts)}</g>`;

/** Jutumull: ilmub viivitusega `delay`. Saba ots on punktis (`tipX`, mulli all). */
export function bubble(bx: number, by: number, w: number, text: string, o: { tipX?: number; delay?: number; size?: number; stroke?: string } = {}): string {
  const size = o.size ?? 9;
  const stroke = o.stroke ?? INK;
  const rows = wrap(text, Math.floor((w - 12) / (size * 0.56)));
  const h = rows.length * (size + 2.5) + 10;
  const tip = o.tipX ?? bx + w / 2;
  const root = Math.max(bx + 12, Math.min(bx + w - 12, tip));
  return `<g class="en-fade" style="animation-delay:${o.delay ?? 0.6}s">
    <rect x="${bx}" y="${by}" width="${w}" height="${h}" rx="8" fill="#fff" stroke="${stroke}" stroke-width="1.5"/>
    <path d="M${root - 6} ${by + h - 0.8} L${tip} ${by + h + 12} L${root + 6} ${by + h - 0.8}" fill="#fff" stroke="${stroke}" stroke-width="1.5" stroke-linejoin="round"/>
    <rect x="${root - 5.2}" y="${by + h - 2.4}" width="10.4" height="2.6" fill="#fff"/>
    <text text-anchor="middle" font-size="${size}" font-weight="700" fill="${INK}">${rows.map((l, i) => `<tspan x="${bx + w / 2}" y="${by + 6 + size + i * (size + 2.5) - 1.5}">${x(l)}</tspan>`).join('')}</text>
  </g>`;
}

export const stars = (n: number, maxY = 110) =>
  Array.from({ length: n }, (_, i) => `<circle class="in-star" cx="${(i * 97) % W}" cy="${(i * 53) % maxY}" r="${i % 3 ? 0.8 : 1.3}" style="animation-delay:${(i % 7) * 0.4}s"/>`).join('');

const skyMorning = `<linearGradient id="en-morning" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe0f2"/><stop offset="1" stop-color="#fde6c8"/></linearGradient>`;

/** Kodu: väike maja kolme aknaga. `lit`: valgustatud akende numbrid, `alone`: ühes aknas seisab üksik kuju. */
function home(hx: number, hy: number, s: number, lit: number[], alone = false): string {
  const win = (wx: number, i: number) => `<rect x="${wx}" y="62" width="24" height="24" rx="1.5" fill="${lit.includes(i) ? '#ffd98a' : '#2a3546'}"/><path d="M${wx + 12} 62v24M${wx} 74h24" stroke="#5d4a3a" stroke-width="1.4"/>`;
  return `<g transform="translate(${hx} ${hy}) scale(${s})">
    <rect x="96" y="6" width="12" height="26" fill="#6a5a55"/>
    <rect x="0" y="40" width="130" height="72" fill="#a89a84" stroke="#6f6453" stroke-width="1.2"/>
    <path d="M-8 42 L65 4 L138 42 Z" fill="#4f3a33"/><path d="M-8 42 L65 4 L138 42" fill="none" stroke="#fff" stroke-width="3" opacity=".8"/>
    ${win(12, 0)}${win(94, 2)}
    ${alone ? `<rect x="94" y="62" width="24" height="24" fill="#ffd98a"/><path d="M100 86 Q100 74 106 73 Q112 74 112 86Z" fill="#3a2f2a"/><circle cx="106" cy="69" r="4" fill="#3a2f2a"/><path d="M106 62v24M94 74h24" stroke="#5d4a3a" stroke-width="1.4" opacity=".5"/>` : ''}
    <rect x="52" y="68" width="24" height="44" fill="#5d4a3a"/><circle cx="71" cy="92" r="1.6" fill="#e8b54a"/>
    <rect x="46" y="110" width="36" height="4" fill="#cfc4b0"/>
  </g>`;
}

/** MegaKliiniku maja tänava ääres. `closed`: tuled kustus, uksel silt. */
export function megaHouse(mx: number, my: number, label: string, closed = false): string {
  const wall = closed ? '#9c7f90' : PINK;
  const glass = closed ? '#4d4350' : PINK_L;
  const sign = t('art.closed');
  return `<g transform="translate(${mx} ${my})">
    <rect x="0" y="0" width="136" height="104" fill="${wall}"/>
    <rect x="0" y="0" width="136" height="20" fill="${closed ? '#7a5f70' : PINK_D}"/>
    <text x="68" y="14" text-anchor="middle" font-size="${fit(label, 124, 11)}" font-weight="900" fill="#fff">${x(label)}</text>
    ${Array.from({ length: 2 }, (_, r) => Array.from({ length: 4 }, (_, c) => `<rect x="${12 + c * 30}" y="${28 + r * 22}" width="20" height="14" fill="${glass}" opacity=".9"/>`).join('')).join('')}
    <rect x="54" y="74" width="28" height="30" fill="${glass}"/>
    ${closed ? `<g class="en-pop" style="animation-delay:1.4s;transform-origin:68px 86px"><path d="M60 74 L68 78 L76 74" fill="none" stroke="#333" stroke-width="1"/><rect x="42" y="78" width="52" height="15" rx="2" fill="#fff" stroke="${RED}" stroke-width="1.5" transform="rotate(-5 68 86)"/><text x="68" y="89" text-anchor="middle" font-size="${fit(sign, 46, 9)}" font-weight="900" fill="${RED}" transform="rotate(-5 68 86)">${x(sign)}</text></g>` : ''}
  </g>`;
}

// ---------- Pankrot ----------

/** Inkassaator viib sisseseade kaubikusse. */
export function shotRepo(): string {
  const label = t('art.repo');
  const mover = (delay: number, item: string) => `<g class="en-carry" style="animation-delay:${delay}s">${figure(0, 0, '#4a4f5a', '#2a2a2a')}${item}</g>`;
  return svg(
    `<rect width="${W}" height="${H}" fill="url(#in-dusk)"/>
    <path d="M0 160 Q200 150 400 158 V240 H0Z" fill="#e8eef4"/>
    ${spruce(28, 196, 60)}${spruce(392, 190, 40)}
    ${practice(58, 78, 1, 'in-win-dark', `<rect x="70" y="86" width="12" height="10" fill="#fff" stroke="${RED}" stroke-width="1.2"/><path d="M72 89h8M72 92h6" stroke="${RED}" stroke-width="1"/>`)}
    <g transform="translate(282 208)">
      <rect x="0" y="-46" width="70" height="42" rx="3" fill="#f1f1f1" stroke="#98a2ad"/>
      <path d="M70 -36 H88 Q96 -34 100 -22 V-4 H70Z" fill="#d9dde3" stroke="#98a2ad"/>
      <path d="M74 -32 H87 Q92 -30 95 -22 H74Z" fill="#9fc4dc"/>
      <rect x="5" y="-36" width="60" height="15" fill="${RED}"/>
      <text x="35" y="-25.5" text-anchor="middle" font-size="${fit(label, 56, 9)}" font-weight="900" fill="#fff">${x(label)}</text>
      <rect x="-3" y="-44" width="4" height="38" fill="#c9ced6" stroke="#98a2ad" stroke-width=".8"/>
      <circle cx="18" cy="-2" r="7" fill="#222"/><circle cx="18" cy="-2" r="2.6" fill="#999"/>
      <circle cx="82" cy="-2" r="7" fill="#222"/><circle cx="82" cy="-2" r="2.6" fill="#999"/>
    </g>
    ${mover(0, '<rect x="7" y="-25" width="15" height="12" rx="1" fill="#222"/><rect x="9" y="-23" width="11" height="8" fill="#7fb2d6"/>')}
    ${mover(1.6, '<rect x="6" y="-23" width="14" height="12" fill="#c9a36a" stroke="#8a6a3a"/><path d="M6 -17h14" stroke="#8a6a3a"/>')}
    ${mover(3.2, '<rect x="7" y="-27" width="4" height="16" fill="#8a8f98"/><rect x="5" y="-29" width="12" height="4" rx="1.5" fill="#4c705d"/>')}
    ${snow(40, 5)}`,
    skyDusk,
  );
}

/** Praksise sildi ette lastakse roosa silt: „ajutine asendaja". */
export function shotTakeover(temporary = true): string {
  const temp = t('art.temp');
  const banner = `<g class="en-banner"><rect x="10" y="34" width="130" height="30" rx="3" fill="${PINK}" stroke="#fff" stroke-width="1.5"/>${
    temporary
      ? `<text x="75" y="48" text-anchor="middle" font-size="12.5" font-weight="900" fill="#fff">${t('art.mega')}</text><text x="75" y="58.5" text-anchor="middle" font-size="${fit(temp, 118, 7)}" font-weight="700" fill="${PINK_L}">${x(temp)}</text>`
      : `<text x="75" y="55" text-anchor="middle" font-size="16" font-weight="900" fill="#fff">${t('art.mega')}</text>`
  }</g>`;
  return svg(
    `<rect width="${W}" height="${H}" fill="#d6e0e9"/>
    <path d="M0 186 Q200 176 400 184 V240 H0Z" fill="#eef2f6"/>
    ${spruce(40, 214, 70)}${spruce(366, 212, 60)}
    ${practice(98, 54, 1.36, 'en-win-pink', banner)}
    <g class="en-fade" style="animation-delay:1.8s">${person(62, 232, 1.25, '#7a6a52', '#e6e6e6', { bun: true })}${person(336, 232, 1.25, '#55606e', '#8a5a2a')}</g>
    ${snow(30, 13)}`,
  );
}

/** Laev viib sind üle lahe: Soome lipp ja valge toomkirik paistavad. */
export function shotFerry(): string {
  const gulls = [[70, 50, 0], [120, 34, 0.7], [220, 62, 1.3]].map(([gx, gy, d]) => `<path class="en-gull" style="animation-delay:-${d}s" d="M${gx - 7} ${gy} q3.5 -5 7 0 q3.5 -5 7 0" fill="none" stroke="#3a4a5a" stroke-width="1.4" stroke-linecap="round"/>`).join('');
  return svg(
    `<rect width="${W}" height="${H}" fill="url(#en-sea-sky)"/>
    <circle cx="96" cy="118" r="22" fill="#ffe2a8" opacity=".9"/>
    <path d="M226 130 Q300 118 400 122 V134 H226Z" fill="#70807c"/>
    ${[[240, 14, 10], [256, 20, 14], [274, 12, 18], [356, 22, 12], [380, 16, 16]].map(([bx, bw, bh]) => `<rect x="${bx}" y="${126 - bh}" width="${bw}" height="${bh}" fill="#8f9a98"/>`).join('')}
    <rect x="312" y="100" width="36" height="26" fill="#f5f5f0"/><rect x="306" y="108" width="8" height="18" fill="#f5f5f0"/><rect x="346" y="108" width="8" height="18" fill="#f5f5f0"/>
    <path d="M320 100 Q330 78 340 100Z" fill="#5f9a86"/><rect x="328.5" y="76" width="3" height="7" fill="#e8d37a"/>
    <path d="M306 108 Q310 100 314 108Z M346 108 Q350 100 354 108Z" fill="#5f9a86"/>
    <line x1="290" y1="126" x2="290" y2="92" stroke="#555" stroke-width="1.5"/>
    <g class="in-flag"><rect x="290" y="92" width="26" height="16" fill="#fff"/><rect x="290" y="98" width="26" height="4.4" fill="#003580"/><rect x="297" y="92" width="4.4" height="16" fill="#003580"/></g>
    <rect x="0" y="130" width="${W}" height="${H - 130}" fill="#3f6f96"/>
    ${[142, 160, 182, 206, 228].map((wy, i) => `<path class="en-wave" style="animation-delay:-${i * 0.7}s" d="M-40 ${wy} q10 -4 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0" fill="none" stroke="#fff" stroke-width="1.2" opacity="${0.18 + i * 0.05}"/>`).join('')}
    <g class="en-ferry"><g class="en-bob">
      <circle class="en-smoke" cx="70" cy="-44" r="5" fill="#e6e6e6"/><circle class="en-smoke" style="animation-delay:-1s" cx="70" cy="-44" r="6" fill="#e6e6e6"/><circle class="en-smoke" style="animation-delay:-2s" cx="70" cy="-44" r="4" fill="#e6e6e6"/>
      <rect x="62" y="-40" width="13" height="16" fill="${RED}"/><rect x="62" y="-40" width="13" height="4" fill="#222"/>
      <rect x="30" y="-25" width="58" height="11" fill="#f3f3f3" stroke="#b9c0c8" stroke-width=".8"/>
      <rect x="16" y="-14" width="90" height="14" fill="#fafafa" stroke="#b9c0c8" stroke-width=".8"/>
      ${Array.from({ length: 9 }, (_, i) => `<rect x="${22 + i * 9}" y="-10" width="5" height="5" fill="#7fb2d6"/>`).join('')}
      ${Array.from({ length: 5 }, (_, i) => `<rect x="${36 + i * 10}" y="-22" width="5" height="4" fill="#7fb2d6"/>`).join('')}
      <path d="M0 0 H126 L112 18 H10Z" fill="#fff" stroke="#b9c0c8" stroke-width=".8"/>
      <path d="M4 7 H121 L117 12 H7Z" fill="#2e5fa8"/>
    </g></g>
    ${gulls}`,
    `<linearGradient id="en-sea-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fa6c9"/><stop offset=".55" stop-color="#f3d3b0"/></linearGradient>`,
  );
}

// ---------- Läbipõlemine ----------

/** Äratuskell heliseb, tekk ei liigu. */
export function shotBed(): string {
  return svg(
    `<rect width="${W}" height="${H}" fill="#2b3246"/>
    <rect x="0" y="196" width="${W}" height="44" fill="#1f2433"/>
    <g opacity=".13"><path class="en-fade" style="animation-delay:1s" d="M40 112 H128 L250 240 H70Z" fill="#ffd9a0"/></g>
    <rect x="34" y="28" width="100" height="90" rx="3" fill="#55607a"/>
    <rect x="40" y="34" width="88" height="78" fill="url(#en-dawn)"/>
    <path d="M84 34v78M40 73h88" stroke="#55607a" stroke-width="4"/>
    <rect x="150" y="104" width="12" height="96" rx="3" fill="#5a4433"/>
    <rect x="158" y="160" width="222" height="36" rx="4" fill="#d9d5cc"/>
    <rect x="372" y="150" width="10" height="50" rx="3" fill="#5a4433"/>
    <ellipse cx="196" cy="156" rx="30" ry="10" fill="#f4f4f4"/>
    <circle cx="196" cy="145" r="11" fill="#f1cdb0"/>
    <path d="M185 146 Q184 132 196 132 Q208 132 207 144 Q202 137 196 137 Q188 138 185 146Z" fill="${YOU[1]}"/>
    <path d="M191 147h3M199 147h3" stroke="#3a2a1c" stroke-width="1.2" stroke-linecap="round"/>
    <path class="en-breathe" d="M206 152 Q262 116 322 140 Q366 148 378 166 V196 H206Z" fill="${YOU[0]}"/>
    <path d="M206 170 H378" stroke="#2f5887" stroke-width="2"/>
    <rect x="96" y="166" width="46" height="34" fill="#4a382b"/><rect x="100" y="178" width="38" height="3" fill="#3a2b20"/>
    <g class="en-ring">
      <circle cx="108" cy="140" r="4.5" fill="${RED}"/><circle cx="130" cy="140" r="4.5" fill="${RED}"/>
      <circle cx="119" cy="152" r="13" fill="#f4efe3" stroke="${RED}" stroke-width="3"/>
      <path d="M119 152 V144 M119 152 H125" stroke="#222" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M110 164 l-3 4 M128 164 l3 4" stroke="${RED}" stroke-width="2.5" stroke-linecap="round"/>
    </g>
    <path class="en-blink" d="M96 132 q-6 -6 -4 -14 M142 132 q6 -6 4 -14 M119 128 v-9" fill="none" stroke="#ffd98a" stroke-width="2" stroke-linecap="round"/>`,
    `<linearGradient id="en-dawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6f7fb0"/><stop offset="1" stop-color="#f3b58a"/></linearGradient>`,
  );
}

/** Vastuvõtuajad: kolm nädalat on täis, esimene vaba aeg on 22. päeval. */
export function shotWait(): string {
  const title = t('art.nextSlot');
  const cw = 28.6;
  const ch = 38;
  const cells = Array.from({ length: 28 }, (_, i) => {
    const cx = 100 + (i % 7) * cw;
    const cy = 62 + Math.floor(i / 7) * ch;
    const weekend = i % 7 > 4;
    const full = i < 21;
    return `<rect x="${cx.toFixed(1)}" y="${cy}" width="${cw}" height="${ch}" fill="${weekend ? '#f3efe6' : '#fff'}" stroke="#d8d2c4" stroke-width=".8"/>
      <text x="${(cx + 4).toFixed(1)}" y="${cy + 10}" font-size="7" font-weight="700" fill="#999">${i + 1}</text>
      ${full ? `<path class="en-fade" style="animation-delay:${(0.4 + i * 0.11).toFixed(2)}s" d="M${(cx + 8).toFixed(1)} ${cy + 14} l13 16 m0 -16 l-13 16" stroke="${RED}" stroke-width="2.4" stroke-linecap="round" opacity=".85"/>` : ''}
      ${i === 21 ? `<g class="en-pop" style="animation-delay:3.1s;transform-origin:${(cx + cw / 2).toFixed(1)}px ${cy + 22}px"><circle cx="${(cx + cw / 2).toFixed(1)}" cy="${cy + 22}" r="11" fill="${GREEN}"/><path d="M${(cx + cw / 2 - 5).toFixed(1)} ${cy + 22} l4 4 l7 -8" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></g>` : ''}`;
  }).join('');
  return svg(
    `<rect width="${W}" height="${H}" fill="#b9a88c"/>
    <rect x="94" y="22" width="212" height="204" rx="5" fill="#00000030" transform="translate(4 5)"/>
    <rect x="92" y="18" width="216" height="204" rx="5" fill="#fff"/>
    <path d="M92 23 a5 5 0 0 1 5 -5 H303 a5 5 0 0 1 5 5 V50 H92Z" fill="${RED}"/>
    <text x="200" y="39" text-anchor="middle" font-size="${fit(title, 196, 13)}" font-weight="900" fill="#fff">${x(title)}</text>
    ${[120, 160, 200, 240, 280].map((rx) => `<circle cx="${rx}" cy="18" r="4" fill="#b9a88c" stroke="#777" stroke-width="1.5"/>`).join('')}
    ${cells}`,
  );
}

/** Lilled ukse ees; roosast ümbrikust libiseb välja valmis avaldus. */
export function shotFlowers(): string {
  const title = t('art.giveUp');
  const flower = (fx: number, fy: number, c: string) => `<g><circle cx="${fx}" cy="${fy}" r="8" fill="${c}"/><circle cx="${fx}" cy="${fy}" r="3" fill="#ffe08a"/></g>`;
  return svg(
    `<rect width="${W}" height="${H}" fill="#d9cdb5"/>
    <rect x="0" y="206" width="${W}" height="34" fill="#9a8f80"/>
    <rect x="262" y="10" width="112" height="198" fill="#6f4b3a" stroke="#4f3528" stroke-width="2"/>
    <rect x="274" y="24" width="88" height="70" rx="2" fill="none" stroke="#4f3528" stroke-width="2"/><rect x="274" y="108" width="88" height="86" rx="2" fill="none" stroke="#4f3528" stroke-width="2"/>
    <circle cx="276" cy="118" r="4" fill="#e8b54a"/>
    <rect x="250" y="204" width="136" height="12" rx="2" fill="${GREEN}"/>
    <g class="en-sway">
      <path d="M52 214 L92 120 L128 138 Z" fill="#fff0f6" stroke="${PINK}" stroke-width="1.5"/>
      <path d="M78 150 L96 104 M92 150 L112 110 M104 152 L124 124" stroke="#4c705d" stroke-width="2"/>
      ${flower(92, 100, PINK)}${flower(110, 104, '#f08cc0')}${flower(126, 118, PINK)}${flower(100, 116, '#ff9ecf')}${flower(118, 128, '#f08cc0')}${flower(84, 114, '#ff9ecf')}
      <path d="M70 176 q10 6 22 2" fill="none" stroke="${PINK}" stroke-width="3"/>
    </g>
    <rect x="132" y="130" width="116" height="80" rx="3" fill="${PINK_D}"/>
    <g class="en-paperup">
      <rect x="140" y="122" width="100" height="84" fill="#fffdf6" stroke="#cfc8b8" stroke-width=".8"/>
      <text x="190" y="136" text-anchor="middle" font-size="${fit(title, 90, 8.5)}" font-weight="900" fill="${INK}">${x(title)}</text>
      <path d="M150 144h80M150 151h80M150 158h64" stroke="#b9b2a2" stroke-width="2"/>
      <path d="M150 174h80" stroke="${INK}" stroke-width="1"/><path d="M152 166 l5 6 m0 -6 l-5 6" stroke="${PINK}" stroke-width="1.8" stroke-linecap="round"/>
    </g>
    <path d="M132 156 L190 186 L248 156 V207 a3 3 0 0 1 -3 3 H135 a3 3 0 0 1 -3 -3Z" fill="${PINK}"/>
    <path d="M132 210 L176 178 M248 210 L204 178" stroke="${PINK_D}" stroke-width="1.5"/>
    <circle cx="190" cy="194" r="9" fill="#fff"/><text x="190" y="198" text-anchor="middle" font-size="11" font-weight="900" fill="${PINK}">M</text>`,
  );
}

// ---------- Litsents ----------

/** Tegevusloale lüüakse tempel. `gift`: audiitori kaustas on kingitus. */
export function shotStamp(gift = false): string {
  const licence = t('art.licence');
  const stamp = t('art.suspended');
  return svg(
    `<rect width="${W}" height="${H}" fill="#8a6a4a"/>
    ${[30, 78, 132, 180, 222].map((gy, i) => `<path d="M0 ${gy} Q200 ${gy + (i % 2 ? 8 : -8)} 400 ${gy}" stroke="#7a5c3e" stroke-width="2" fill="none"/>`).join('')}
    <g transform="rotate(-6 92 126)">
      <rect x="26" y="48" width="134" height="162" rx="4" fill="#c99f45"/><path d="M26 48 h50 l8 -10 h36 l8 10" fill="#c99f45"/>
      <rect x="34" y="42" width="118" height="150" fill="#fbf8ef"/><path d="M44 60h90M44 70h90M44 80h60" stroke="#b9b2a2" stroke-width="2"/>
      <rect x="26" y="74" width="134" height="136" rx="4" fill="#d8b25a"/>
      <rect x="56" y="96" width="74" height="24" fill="#fff"/><text x="93" y="113" text-anchor="middle" font-size="14" font-weight="900" fill="${INK}">${t('art.audit')}</text>
      ${gift ? `<g class="en-pop" style="animation-delay:.9s;transform-origin:93px 164px"><rect x="72" y="146" width="42" height="36" fill="${RED}"/><rect x="89" y="146" width="8" height="36" fill="#e8b54a"/><rect x="72" y="160" width="42" height="7" fill="#e8b54a"/><path d="M93 146 q-12 -14 -16 -4 q0 6 16 4 q16 2 16 -4 q-4 -10 -16 4" fill="#e8b54a"/></g>` : `<path d="M56 140h74M56 152h74M56 164h50" stroke="#b08f3e" stroke-width="2.5"/>`}
    </g>
    <rect x="194" y="26" width="170" height="196" fill="#00000030" transform="translate(4 5)"/>
    <rect x="192" y="22" width="170" height="196" fill="#fbf8ef"/><rect x="199" y="29" width="156" height="182" fill="none" stroke="#b79d6c" stroke-width="1.5"/>
    <text x="277" y="54" text-anchor="middle" font-size="${fit(licence, 140, 15)}" font-weight="900" fill="${INK}" letter-spacing="1">${x(licence)}</text>
    <path d="M214 70h126M214 82h126M214 150h126M214 162h90" stroke="#b9b2a2" stroke-width="2.5"/>
    <circle cx="232" cy="190" r="13" fill="${GREEN}" opacity=".85"/><circle cx="232" cy="190" r="8" fill="none" stroke="#fff" stroke-width="1.2"/>
    <path d="M270 196 q10 -12 18 0 t18 -2 t22 -2" fill="none" stroke="#1c3a8a" stroke-width="1.6"/>
    <g transform="rotate(-12 277 116)"><g class="en-stamp" style="transform-origin:277px 116px">
      <rect x="206" y="94" width="142" height="44" rx="5" fill="#fbf8ef" fill-opacity=".6" stroke="${RED}" stroke-width="4.5"/>
      <text x="277" y="${116 + Number(fit(stamp, 126, 24)) * 0.36}" text-anchor="middle" font-size="${fit(stamp, 126, 24)}" font-weight="900" fill="${RED}" letter-spacing="1">${x(stamp)}</text>
    </g></g>`,
  );
}

/** Ajalehe esikülg keerleb ette. */
export function shotHeadline(headline: string): string {
  const rows = wrap(headline, 21);
  const size = rows.length > 2 ? 15 : 17;
  const top = 62;
  const photo = top + rows.length * (size + 3) + 2;
  return svg(
    `<rect width="${W}" height="${H}" fill="#1c2128"/>
    <g class="en-spin" style="transform-origin:200px 120px">
      <rect x="66" y="8" width="268" height="224" fill="#f1ead8"/>
      <text x="200" y="32" text-anchor="middle" font-size="17" font-weight="900" fill="${INK}" font-family="Georgia, serif" letter-spacing="1.5">${t('d22.newspaper.masthead')}</text>
      <path d="M78 39h244" stroke="${INK}" stroke-width="2.5"/><path d="M78 43h244" stroke="${INK}" stroke-width=".8"/>
      <text text-anchor="middle" font-size="${size}" font-weight="900" fill="${INK}" font-family="Georgia, serif">${rows.map((l, i) => `<tspan x="200" y="${top + i * (size + 3)}">${x(l)}</tspan>`).join('')}</text>
      <rect x="80" y="${photo}" width="116" height="${224 - photo}" fill="#c9d3da"/>
      <g transform="translate(92 ${photo + 10})"><svg width="92" height="${214 - photo - 10}" viewBox="-12 -4 174 128" preserveAspectRatio="xMidYMax meet">${practice(0, 0, 1, 'in-win-dark')}</svg></g>
      ${Array.from({ length: Math.floor((222 - photo) / 8) }, (_, i) => `<path d="M206 ${photo + 4 + i * 8}h${i % 4 === 3 ? 70 : 114}" stroke="#a9a290" stroke-width="2.5"/>`).join('')}
    </g>`,
  );
}

// ---------- Pere lahkus ----------

/** Auto sõidab öösel majast minema, viit näitab Tartu poole. */
export function shotLeave(): string {
  return svg(
    `<rect width="${W}" height="${H}" fill="url(#in-night)"/>
    ${stars(40)}
    <path d="M0 160 Q110 140 210 156 T400 150 V240 H0 Z" fill="#aebccb"/>
    ${spruce(196, 162, 30, '#1d2d26')}${spruce(226, 160, 22, '#1d2d26')}${spruce(374, 158, 34, '#1d2d26')}
    ${home(26, 70, 1, [2], true)}
    <path d="M0 184 Q110 170 210 180 T400 172 V240 H0 Z" fill="#c7d2de"/>
    <path d="M-10 216 Q200 190 410 206" stroke="#4a4f59" stroke-width="18" fill="none"/>
    <path d="M-10 216 Q200 190 410 206" stroke="#fff" stroke-width="1.6" stroke-dasharray="10 12" fill="none" opacity=".7"/>
    <rect x="316" y="150" width="3" height="42" fill="#777"/><path d="M284 134 H340 L352 145 L340 156 H284Z" fill="#2e5fa8" stroke="#fff" stroke-width="1.5"/><text x="314" y="149" text-anchor="middle" font-size="10" font-weight="800" fill="#fff">TARTU</text>
    ${car('en-leave')}
    ${snow(50, 17)}`,
    skyNight,
  );
}

/** Kiri köögilaual, kõrval lapse joonistus ja jahtunud tee. */
export function shotNote(): string {
  const note = t('art.note');
  return svg(
    `<rect width="${W}" height="${H}" fill="#a67c52"/>
    ${[26, 70, 118, 166, 212].map((gy, i) => `<path d="M0 ${gy} Q200 ${gy + (i % 2 ? 7 : -7)} 400 ${gy}" stroke="#946c45" stroke-width="2" fill="none"/>`).join('')}
    <circle cx="336" cy="52" r="30" fill="#e9e4d8"/><circle cx="336" cy="52" r="19" fill="#fff"/><circle cx="336" cy="52" r="15" fill="#7a5230"/><path d="M354 44 q14 -4 14 8 q0 8 -12 6" fill="none" stroke="#fff" stroke-width="5"/>
    <g transform="rotate(-9 78 150)">
      <rect x="24" y="104" width="108" height="86" fill="#fff"/>
      <circle cx="112" cy="122" r="9" fill="#ffd23a"/><path d="M112 108v-5M124 112l4 -4M127 122h5" stroke="#ffd23a" stroke-width="2"/>
      ${[[52, RED, 1], [76, '#3c6ea8', 1], [98, '#e8b54a', 0.65]].map(([sx, c, k]) => `<g transform="translate(${sx} 176) scale(${k})" stroke="${c}" stroke-width="2.4" fill="none" stroke-linecap="round"><circle cx="0" cy="-34" r="6"/><path d="M0 -28V-10M0 -10l-6 10M0 -10l6 10M-8 -20h16"/></g>`).join('')}
      <path d="M30 180 q50 -5 96 0" stroke="#5aa05a" stroke-width="2.4" fill="none"/>
    </g>
    <g class="en-note">
      <rect x="158" y="80" width="190" height="120" fill="#00000028" transform="translate(4 5) rotate(3 253 140)"/>
      <g transform="rotate(3 253 140)">
        <rect x="158" y="80" width="190" height="120" fill="#fffdf3"/>
        <path d="M158 80 h190 v8 h-190Z" fill="#f3ecd6"/>
        <text text-anchor="middle" font-size="16" font-style="italic" fill="#1c3a8a" font-family="'Segoe Script', 'Bradley Hand', 'Snell Roundhand', cursive">${lines(note, 253, 124, 18, 23)}</text>
        <text x="326" y="186" text-anchor="end" font-size="16" font-style="italic" fill="#1c3a8a" font-family="'Segoe Script', 'Bradley Hand', 'Snell Roundhand', cursive">K.</text>
      </g>
    </g>`,
  );
}

/** Üks aken põleb, hoovis kiigub tühi kiik. */
export function shotAlone(): string {
  return svg(
    `<rect width="${W}" height="${H}" fill="url(#in-night)"/>
    ${stars(46, 120)}
    <path d="M0 178 Q200 166 400 176 V240 H0Z" fill="#c7d2de"/>
    ${spruce(30, 204, 64, '#1d2d26')}${spruce(64, 208, 40, '#1d2d26')}
    ${home(96, 56, 1.3, [], true)}
    <g stroke="#5a5f6a" stroke-width="3" stroke-linecap="round" fill="none"><path d="M306 214 L322 152 L338 214 M362 214 L378 152 L394 214 M322 152 H378"/></g>
    <g class="en-swing"><path d="M342 152 V192 M358 152 V192" stroke="#8a8f98" stroke-width="1.2"/><rect x="338" y="191" width="24" height="4" rx="1.5" fill="#e8b54a"/></g>
    <path d="M268 214 q10 -8 22 -2 l6 4 h-30Z" fill="${RED}"/><path d="M266 218 h34" stroke="#8a6a3a" stroke-width="2.5" stroke-linecap="round"/>
    ${snow(50, 23)}`,
    skyNight,
  );
}

// ---------- Nimistu, filiaal ----------

/** Tänav: sinu praksis vasakul, roosa maja paremal. Inimesed kõnnivad `to` poole. */
export function shotStreet(o: { label: string; closed?: boolean; to: 'mega' | 'you' }): string {
  const coats = ['#7a5c8a', '#3c6ea8', '#c4473a', '#55606e', '#e8b54a'];
  const hair = ['#e6e6e6', '#2a1d14', '#8a5a2a', '#5a3a28', '#e6e6e6'];
  const walkers = coats.map((c, i) => `<g class="${o.to === 'mega' ? 'en-walk-r' : 'en-walk-l'}" style="animation-delay:${(i * 1.25).toFixed(2)}s">${figure(0, 0, c, hair[i], { bun: i === 0, small: i === 4 })}</g>`).join('');
  return svg(
    `<rect width="${W}" height="${H}" fill="${o.closed ? '#dbe7ef' : '#f3d9e4'}"/>
    <path d="M0 196 H400 V240 H0Z" fill="#e8eef4"/><path d="M0 226 H400" stroke="#b9bec6" stroke-width="12"/>
    ${practice(16, 106, 0.66, 'in-win-on')}
    ${megaHouse(248, 94, o.label, o.closed)}
    ${o.closed ? '' : `<path d="M248 198 L120 198 L120 168 L248 130Z" fill="#7a0d4a" opacity=".22"/>`}
    ${walkers}
    ${o.closed ? snow(30, 29) : ''}`,
  );
}

/** MegaKliiniku ekraan: naeratav avatar ja seitsme minuti taimer. */
export function shotAvatar(): string {
  const brand = t('art.premium');
  return svg(
    `<rect width="${W}" height="${H}" fill="#f7e6ef"/>
    <rect x="0" y="200" width="${W}" height="40" fill="#e3cdd9"/>
    <rect x="188" y="176" width="24" height="28" fill="#55505a"/><rect x="160" y="202" width="80" height="8" rx="3" fill="#55505a"/>
    <rect x="112" y="14" width="176" height="166" rx="12" fill="#2a1b2e" stroke="${PINK}" stroke-width="4"/>
    <rect x="122" y="24" width="156" height="146" rx="4" fill="#fff5fa"/>
    <text x="200" y="38" text-anchor="middle" font-size="${fit(brand, 140, 9)}" font-weight="900" fill="${PINK}">${x(brand)}</text>
    <path d="M168 84 Q164 46 200 46 Q236 46 232 84 Q226 62 200 62 Q174 62 168 84Z" fill="${PINK}"/>
    <circle cx="200" cy="86" r="30" fill="#ffd9c2"/>
    <path d="M170 82 Q172 54 200 54 Q228 54 230 82 Q222 64 200 64 Q178 64 170 82Z" fill="${PINK}"/>
    <ellipse class="en-eye" cx="189" cy="84" rx="3.4" ry="4.4" fill="${INK}"/><ellipse class="en-eye" cx="211" cy="84" rx="3.4" ry="4.4" fill="${INK}"/>
    <circle cx="181" cy="96" r="5" fill="#ff9ecf" opacity=".7"/><circle cx="219" cy="96" r="5" fill="#ff9ecf" opacity=".7"/>
    <path d="M186 98 Q200 114 214 98" fill="#fff" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <text x="200" y="142" text-anchor="middle" font-size="18" font-weight="900" fill="${PINK_D}">7:00</text>
    <rect x="140" y="150" width="120" height="8" rx="4" fill="${PINK_L}"/><rect class="en-timer" x="140" y="150" width="120" height="8" rx="4" fill="${PINK}"/>
    ${bubble(292, 40, 96, t('art.hello'), { tipX: 280, delay: 0.9, stroke: PINK })}
    ${person(58, 234, 2.1, '#7a5c8a', '#e6e6e6', { bun: true })}`,
  );
}

/** Tühi ootesaal: viis tooli, kell käib, järjekorranumber on 00. */
export function shotEmpty(): string {
  const chair = (cx: number) => `<rect x="${cx}" y="134" width="36" height="28" rx="5" fill="${GREEN}"/><rect x="${cx - 3}" y="160" width="42" height="9" rx="2" fill="#3f5c4c"/><path d="M${cx + 1} 169v24M${cx + 35} 169v24" stroke="#555" stroke-width="3"/>`;
  return svg(
    `<rect width="${W}" height="${H}" fill="#efe6d2"/>
    <rect x="0" y="186" width="${W}" height="54" fill="#b9a88c"/><rect x="0" y="182" width="${W}" height="5" fill="#8f8068"/>
    <rect x="296" y="34" width="84" height="92" rx="2" fill="#8f8068"/><rect x="301" y="39" width="74" height="82" fill="#f3c1dc"/>
    <rect x="322" y="62" width="46" height="59" fill="${PINK}"/><rect x="322" y="62" width="46" height="10" fill="${PINK_D}"/>${[0, 1, 2].map((i) => `<rect x="${328 + i * 13}" y="80" width="8" height="8" fill="${PINK_L}"/><rect x="${328 + i * 13}" y="96" width="8" height="8" fill="${PINK_L}"/>`).join('')}
    <path d="M338 39v82M301 80h74" stroke="#8f8068" stroke-width="3"/>
    <circle cx="200" cy="62" r="24" fill="#fff" stroke="#555" stroke-width="3"/>
    ${Array.from({ length: 12 }, (_, i) => `<path d="M200 42v4" stroke="#555" stroke-width="1.5" transform="rotate(${i * 30} 200 62)"/>`).join('')}
    <path d="M200 62 L200 48 M200 62 L211 66" stroke="#222" stroke-width="2.5" stroke-linecap="round"/>
    <path class="en-tick" d="M200 66 V44" stroke="${RED}" stroke-width="1.2" stroke-linecap="round" style="transform-origin:200px 62px"/>
    <rect x="42" y="40" width="74" height="36" rx="4" fill="#1b1b1b"/><text x="79" y="67" text-anchor="middle" font-size="26" font-weight="900" fill="#ff5a4a" font-family="ui-monospace, Menlo, Consolas, monospace" class="en-blink">00</text>
    ${[36, 96, 156, 216, 276].map(chair).join('')}
    <path d="M360 190 V130" stroke="#6f4b3a" stroke-width="4"/><path d="M348 136 q12 -10 24 0" fill="none" stroke="#6f4b3a" stroke-width="3" stroke-linecap="round"/><ellipse cx="360" cy="192" rx="16" ry="4" fill="#6f4b3a"/>
    <path d="M352 140 V176 q0 6 -5 6" fill="none" stroke="${RED}" stroke-width="3" stroke-linecap="round"/><path d="M346 144 L352 138 L358 144 L358 168 L346 168Z" fill="${RED}"/>
    <rect class="en-dim" width="${W}" height="${H}" fill="#1c2233"/>`,
  );
}

// ---------- Loobusid ----------

/** Loobumisavaldus: allkiri tekib reale. */
export function shotSign(): string {
  const title = t('art.giveUp');
  return svg(
    `<rect width="${W}" height="${H}" fill="#8a6a4a"/>
    ${[30, 78, 132, 180, 222].map((gy, i) => `<path d="M0 ${gy} Q200 ${gy + (i % 2 ? 8 : -8)} 400 ${gy}" stroke="#7a5c3e" stroke-width="2" fill="none"/>`).join('')}
    <g transform="rotate(-2 200 120)">
      <rect x="74" y="14" width="260" height="230" fill="#00000030"/>
      <rect x="70" y="10" width="260" height="230" fill="#fbf8ef"/>
      <rect x="86" y="24" width="20" height="20" rx="4" fill="${PINK}"/><text x="96" y="39" text-anchor="middle" font-size="14" font-weight="900" fill="#fff">M</text>
      <text x="212" y="39" text-anchor="middle" font-size="${fit(title, 190, 15)}" font-weight="900" fill="${INK}">${x(title)}</text>
      <path d="M90 62h220M90 76h220M90 90h220M90 104h220M90 118h150" stroke="#b9b2a2" stroke-width="3"/>
      <rect x="90" y="134" width="12" height="12" fill="none" stroke="${INK}" stroke-width="1.4"/><path d="M92 140 l3 4 l6 -9" fill="none" stroke="${PINK}" stroke-width="2.2"/><path d="M110 141h120" stroke="#b9b2a2" stroke-width="3"/>
      <path d="M110 200h190" stroke="${INK}" stroke-width="1.2"/><path d="M96 190 l8 10 m0 -10 l-8 10" stroke="${PINK}" stroke-width="2.4" stroke-linecap="round"/>
      <path class="en-sign" pathLength="100" d="M118 196 q8 -30 15 -4 q4 16 11 -10 q5 -18 9 8 q3 12 13 -8 q8 -14 10 6 q2 8 15 -4 q18 -12 44 -6 q16 4 44 -8" fill="none" stroke="#1c3a8a" stroke-width="2.4" stroke-linecap="round"/>
    </g>
    <g class="en-pen"><g transform="rotate(38)"><rect x="-3.5" y="-70" width="7" height="58" rx="2" fill="${PINK}"/><rect x="-3.5" y="-70" width="7" height="10" fill="${PINK_D}"/><path d="M-3.5 -12 L0 0 L3.5 -12Z" fill="#e8d7a8"/><path d="M-1.2 -4 L0 0 L1.2 -4Z" fill="#222"/></g></g>`,
  );
}

/** Pangaäpp: laen on null, kontojääk kasvab üle ekraani. */
export function shotBank(): string {
  const stack = (sx: number, n: number, delay: number) =>
    Array.from({ length: n }, (_, i) => `<g class="en-fade" style="animation-delay:${(delay + i * 0.14).toFixed(2)}s"><ellipse cx="${sx}" cy="${214 - i * 7}" rx="17" ry="6" fill="#c8962e"/><ellipse cx="${sx}" cy="${211 - i * 7}" rx="17" ry="6" fill="#f0c04a" stroke="#c8962e" stroke-width=".8"/></g>`).join('');
  return svg(
    `<rect width="${W}" height="${H}" fill="#20303a"/>
    ${stack(60, 6, 1.6)}${stack(98, 11, 2)}${stack(304, 14, 2.4)}${stack(344, 8, 1.8)}
    <rect x="134" y="10" width="132" height="222" rx="16" fill="#111"/>
    <rect x="141" y="22" width="118" height="198" rx="6" fill="#f6f8fa"/>
    <rect x="141" y="22" width="118" height="24" rx="6" fill="${GREEN}"/><rect x="141" y="38" width="118" height="8" fill="${GREEN}"/>
    <text x="200" y="38.5" text-anchor="middle" font-size="10" font-weight="900" fill="#fff" letter-spacing="1">${t('art.account')}</text>
    <rect x="149" y="54" width="102" height="30" rx="5" fill="#fff" stroke="#dde3e8"/>
    <text x="156" y="73" font-size="9.5" font-weight="800" fill="#6b6b6b">${t('art.loan')}</text><text x="226" y="74" text-anchor="end" font-size="13" font-weight="900" fill="${INK}">0 €</text>
    <g class="en-pop" style="animation-delay:.9s;transform-origin:240px 69px"><circle cx="240" cy="69" r="8" fill="${GREEN}"/><path d="M236 69 l3 3 l5 -6" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g>
    <text x="156" y="104" font-size="9.5" font-weight="800" fill="#6b6b6b">${t('art.balance')}</text>
    <path d="M152 206h96" stroke="#c9d1d8" stroke-width="1.5"/>
    ${[16, 22, 18, 26, 96].map((bh, i) => `<rect class="en-grow" style="animation-delay:${(1.2 + i * 0.25).toFixed(2)}s" x="${156 + i * 19}" y="${206 - bh}" width="13" height="${bh}" rx="2" fill="${i === 4 ? GREEN : '#a9b8c2'}"/>`).join('')}`,
  );
}

/** Poes: eakas proua ja äpp, mis ei saa tema häälest aru. */
export function shotShop(): string {
  const goods = (sy: number, seed: number) =>
    Array.from({ length: 19 }, (_, i) => {
      const c = ['#c4473a', '#e8b54a', '#4c705d', '#3c6ea8', '#f0e9d8', '#7a5c8a'][(i * 5 + seed) % 6];
      const gh = 16 + ((i * 7 + seed * 3) % 4) * 4;
      return (i + seed) % 5 === 4 ? `<circle cx="${14 + i * 21}" cy="${sy - 8}" r="8" fill="${c}"/>` : `<rect x="${6 + i * 21}" y="${sy - gh}" width="15" height="${gh}" rx="2" fill="${c}"/>`;
    }).join('');
  return svg(
    `<rect width="${W}" height="${H}" fill="#e9edf0"/>
    <rect x="0" y="200" width="${W}" height="40" fill="#c9c2b4"/>
    ${[56, 104, 152].map((sy, i) => `${goods(sy, i + 1)}<rect x="0" y="${sy}" width="${W}" height="6" fill="#9a8f80"/>`).join('')}
    <rect x="0" y="0" width="${W}" height="${H}" fill="#e9edf0" opacity=".35"/>
    ${person(118, 232, 2.2, '#4c7a8c', '#d6d6d6', { bun: true })}
    <rect x="142" y="170" width="13" height="21" rx="2.5" fill="#111"/><rect x="143.5" y="172.5" width="10" height="15" fill="${PINK}"/><text x="148.5" y="183.5" text-anchor="middle" font-size="9" font-weight="900" fill="#fff">M</text>
    <path d="M134 184 L144 182" stroke="#4c7a8c" stroke-width="9" stroke-linecap="round"/>
    <g class="en-blink-slow">${bubble(160, 100, 122, t('art.appSays'), { tipX: 152, delay: 0.8, stroke: PINK, size: 9.5 })}</g>
    ${person(318, 234, 2.2, YOU[0], YOU[1])}
    <path d="M330 200 h26 l-4 18 h-18Z" fill="#b9833e" stroke="#8a5a2a" stroke-width="1.2"/><path d="M332 200 q11 -18 22 0" fill="none" stroke="#8a5a2a" stroke-width="2"/>`,
  );
}

// ---------- Hääletus ----------

/** Riigikogu saal: kohad süttivad, tabloole ilmub tulemus. */
export function shotVote(kept: boolean): string {
  const title = t('art.restriction');
  const result = kept ? t('art.stays') : t('art.goes');
  const seats = Array.from({ length: 101 }, (_, i) => {
    const row = Math.floor(i / 26);
    const k = i % 26;
    const n = row === 3 ? 22 : 25;
    const a = Math.PI * (0.04 + (0.92 * k) / n);
    const rad = 44 + row * 14;
    const majority = (i * 37) % 101 < 59;
    return `<circle class="en-seat ${majority === kept ? 'en-yes' : 'en-no'}" cx="${(200 - Math.cos(a) * rad * 1.75).toFixed(1)}" cy="${(232 - Math.sin(a) * rad * 0.94).toFixed(1)}" r="4.3" style="animation-delay:${(0.5 + ((i * 53) % 101) * 0.02).toFixed(2)}s"/>`;
  }).join('');
  return svg(
    `<rect width="${W}" height="${H}" fill="#343946"/>
    <rect x="0" y="118" width="${W}" height="122" fill="#2a2e39"/>
    ${[30, 70, 330, 370].map((cx) => `<rect x="${cx - 7}" y="0" width="14" height="118" fill="#3e4453"/>`).join('')}
    <rect x="96" y="12" width="208" height="86" rx="6" fill="#10141a" stroke="#6b7280" stroke-width="2"/>
    <text x="200" y="38" text-anchor="middle" font-size="${fit(title, 150, 14)}" font-weight="800" fill="#cfd6de" letter-spacing=".5">${x(title)}</text>
    <path d="M112 48h176" stroke="#3a4250" stroke-width="1.5"/>
    <text class="en-pop" style="animation-delay:2.9s;transform-origin:200px 72px" x="200" y="83" text-anchor="middle" font-size="${fit(result, 180, 30)}" font-weight="900" fill="${kept ? '#6fd08c' : '#ff5fb2'}" letter-spacing="2">${x(result)}</text>
    <path d="M46 236 A154 132 0 0 1 354 236Z" fill="#3b4150"/>
    ${seats}
    <rect x="182" y="212" width="36" height="28" rx="3" fill="#6f4b3a"/><rect x="186" y="206" width="28" height="8" rx="2" fill="#8a6a4a"/>`,
  );
}

/** MegaKliiniku juhatuse esimees. `corridor`: kahekesi koridoris, muidu kaamera ees. */
export function shotChairman(corridor: boolean): string {
  const boss = (bx: number, by = 236) => `${person(bx, by, 2.5, PINK, '#6a6a6a')}<path d="M${bx - 6} ${by - 62} L${bx} ${by - 50} L${bx + 6} ${by - 62}" fill="#fff"/><path d="M${bx - 2} ${by - 60} h4 l1.5 22 l-3.5 5 l-3.5 -5Z" fill="${PINK_D}"/>`;
  if (corridor) {
    return svg(
      `<rect width="${W}" height="${H}" fill="#e8dcc6"/>
      <path d="M0 200 H400 V240 H0Z" fill="#b9a88c"/>${Array.from({ length: 10 }, (_, i) => `<path d="M${i * 44 - 10} 240 L${i * 44 + 20} 200" stroke="#a39378" stroke-width="2"/>`).join('')}
      ${[60, 200, 340].map((wx) => `<path d="M${wx - 26} 150 V70 a26 26 0 0 1 52 0 V150Z" fill="#cfe1ee" stroke="#b79d6c" stroke-width="3"/><path d="M${wx} 44V150M${wx - 26} 96h52" stroke="#b79d6c" stroke-width="2"/>`).join('')}
      ${[130, 270].map((cx) => `<rect x="${cx - 9}" y="0" width="18" height="202" fill="#d6c7a9"/><rect x="${cx - 13}" y="192" width="26" height="10" fill="#c1b08f"/>`).join('')}
      ${boss(110)}
      ${person(292, 236, 2.5, YOU[0], YOU[1])}
      ${bubble(24, 22, 150, t('art.goodOffer'), { tipX: 112, delay: 0.7, size: 10 })}
      ${bubble(226, 44, 150, t('art.stillNo'), { tipX: 290, delay: 2.8, size: 10 })}`,
    );
  }
  return svg(
    `<rect width="${W}" height="${H}" fill="#dfe3ea"/>
    <rect x="150" y="0" width="250" height="240" fill="#f6dbe9"/>
    ${Array.from({ length: 12 }, (_, i) => `<text x="${172 + (i % 3) * 84 + (Math.floor(i / 3) % 2) * 30}" y="${40 + Math.floor(i / 3) * 56}" font-size="20" font-weight="900" fill="${PINK}" opacity=".16">M</text>`).join('')}
    <path d="M0 206 H400 V240 H0Z" fill="#b9bec6"/>
    ${boss(266, 218)}
    <rect x="226" y="196" width="80" height="44" rx="3" fill="#55606e"/><rect x="232" y="202" width="68" height="14" fill="${PINK}"/><text x="266" y="213" text-anchor="middle" font-size="9" font-weight="900" fill="#fff">${t('art.mega')}</text>
    <path d="M250 196 L256 180 M266 196 V178 M282 196 L276 180" stroke="#333" stroke-width="2"/>
    <rect x="252" y="170" width="8" height="11" rx="3" fill="#222"/><rect x="262" y="167" width="8" height="12" rx="3" fill="${RED}"/><rect x="272" y="170" width="8" height="11" rx="3" fill="#2e5fa8"/>
    <path d="M70 148 L48 236 M70 148 L92 236 M70 148 V236" stroke="#333" stroke-width="3"/>
    <rect x="36" y="112" width="62" height="38" rx="4" fill="#222"/><rect x="98" y="120" width="20" height="22" fill="#333"/><circle cx="121" cy="131" r="9" fill="#111" stroke="#555" stroke-width="2"/><rect x="44" y="102" width="22" height="12" rx="2" fill="#333"/>
    <circle class="en-blink" cx="46" cy="122" r="3.5" fill="#ff3b30"/>
    ${bubble(40, 18, 168, t('art.marketLater'), { tipX: 236, delay: 0.8, size: 10 })}`,
  );
}

// ---------- Praksis peab vastu ----------

/** Esmaspäeva hommik: aknad süttivad, korstnast tõuseb aur, ukse taga on järjekord.
 * `door`: kes on uksel (asendaja lõpus Leida või noor arst, kellel telefon heliseb). */
export function shotMonday(o: { snow?: boolean; door?: 'leida' | 'noor' } = {}): string {
  const queue = [
    ['#7a5c8a', '#e6e6e6', true, false],
    ['#55606e', '#2a1d14', false, false],
    ['#c4473a', '#8a5a2a', false, false],
    ['#e8b54a', '#5a3a28', false, true],
    ['#3f6f96', '#e6e6e6', false, false],
    ['#6f8f5a', '#3a2a1c', false, false],
  ] as const;
  const people = queue.map(([c, h, bun, small], i) => `<g class="en-arrive" style="animation-delay:${(0.5 + i * 0.45).toFixed(2)}s">${figure(232 + i * 21, 204 + (i % 2) * 5, c, h, { bun, small })}</g>`).join('');
  const door =
    o.door === 'leida'
      ? figure(200, 200, '#7a5c8a', '#bdbdbd', { arm: true })
      : o.door === 'noor'
        ? `${figure(200, 200, '#f4f4f4', '#8a5a2a')}<g class="en-ring" style="transform-origin:216px 158px"><rect x="212" y="150" width="9" height="15" rx="2" fill="#222"/><rect x="213.5" y="152" width="6" height="10" fill="#7fd08c"/></g><path class="en-blink" d="M226 150 q5 8 0 16 M231 146 q8 12 0 24" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>`
        : figure(200, 200, GREEN, '#e6e6e6', { bun: true, arm: true });
  return svg(
    `<rect width="${W}" height="${H}" fill="url(#en-morning)"/>
    <g class="en-sunrise"><circle cx="330" cy="92" r="40" fill="#ffe9a8" opacity=".5"/><circle cx="330" cy="92" r="25" fill="#ffd36b"/></g>
    <path d="M0 160 Q200 150 400 158 V240 H0Z" fill="#eef3f7"/>
    ${spruce(30, 196, 60)}${spruce(370, 196, 52)}${spruce(345, 200, 34)}
    <rect x="226" y="80" width="12" height="26" fill="#6a5a55"/>
    ${[0, 1, 2].map((i) => `<circle class="en-steam" style="animation-delay:-${i * 1.1}s" cx="232" cy="76" r="${5 + i}" fill="#fff"/>`).join('')}
    ${practice(125, 78)}
    ${door}
    ${people}
    ${o.snow ? snow(50, 9) : ''}`,
    skyMorning,
  );
}

// ---------- Pyrrhose võit ----------

/** Kiirabi sõidab öösel vilkuriga. */
export function shotAmbulance(): string {
  const label = t('art.ambulance');
  return svg(
    `<rect width="${W}" height="${H}" fill="url(#in-night)"/>
    ${stars(36)}
    <path d="M0 150 Q80 118 170 140 T400 128 V240 H0 Z" fill="#8f9fb3"/>
    ${[30, 52, 66, 120, 140, 210, 232, 250, 300, 360, 378].map((sx, i) => spruce(sx, 146 - (i % 3) * 4, 18 + (i % 4) * 5, '#1d2d26')).join('')}
    <path d="M0 178 Q110 156 210 172 T400 164 V240 H0 Z" fill="#c7d2de"/>
    <path d="M-10 214 Q200 186 410 206" stroke="#4a4f59" stroke-width="18" fill="none"/>
    <path d="M-10 214 Q200 186 410 206" stroke="#fff" stroke-width="1.6" stroke-dasharray="10 12" fill="none" opacity=".7"/>
    <g class="en-amb">
      <circle class="en-flash" cx="34" cy="-40" r="34" fill="#3aa0ff" opacity=".35"/>
      <g class="in-bounce">
        <rect x="28" y="-41" width="12" height="6" rx="2" fill="#3aa0ff" class="en-flash"/>
        <path d="M0 -36 H62 Q74 -34 80 -20 L86 -16 Q90 -14 90 -8 V4 H0Z" fill="#f2d13a"/>
        <path d="M62 -32 Q70 -30 75 -19 H62Z" fill="#cfe3f0"/>
        <rect x="0" y="-12" width="90" height="6" fill="#2f8a57"/>
        ${Array.from({ length: 8 }, (_, i) => `<rect x="${i * 12}" y="-12" width="6" height="3" fill="#f2d13a"/><rect x="${i * 12 + 6}" y="-9" width="6" height="3" fill="#f2d13a"/>`).join('')}
        <text x="30" y="-19" text-anchor="middle" font-size="${fit(label, 42, 9)}" font-weight="900" fill="#1c5c3a">${x(label)}</text>
        <circle cx="88" cy="-6" r="2.4" fill="#fff3c4"/>
      </g>
      <circle cx="18" cy="5" r="7" fill="#222"/><circle cx="18" cy="5" r="2.6" fill="#999"/>
      <circle cx="70" cy="5" r="7" fill="#222"/><circle cx="70" cy="5" r="2.6" fill="#999"/>
    </g>
    ${snow(46, 31)}`,
    skyNight,
  );
}

/** Haiglavoodi: Kai näitab telefonist uudist. */
export function shotHospital(): string {
  const title = t('art.restriction');
  const result = t('art.stays');
  return svg(
    `<rect width="${W}" height="${H}" fill="#dfeaea"/>
    <rect x="0" y="198" width="${W}" height="42" fill="#b8c6c6"/>
    <rect x="18" y="28" width="86" height="84" rx="2" fill="#9db0b0"/><rect x="23" y="33" width="76" height="74" fill="url(#en-morning)"/><path d="M61 33v74M23 70h76" stroke="#9db0b0" stroke-width="3"/>
    <path d="M116 204 V40 M104 204 h24" stroke="#8f9a9a" stroke-width="3" stroke-linecap="round"/><path d="M116 44 h14" stroke="#8f9a9a" stroke-width="3" stroke-linecap="round"/>
    <rect x="122" y="48" width="16" height="26" rx="4" fill="#eaf6ff" stroke="#8fb3c9"/><rect x="122" y="60" width="16" height="14" rx="3" fill="#bfe0f2"/>
    <path d="M130 74 V92 Q130 150 196 160" fill="none" stroke="#8fb3c9" stroke-width="1.5"/>
    <circle class="en-drip" cx="130" cy="80" r="1.8" fill="#6fb3dc"/>
    <rect x="286" y="30" width="92" height="56" rx="5" fill="#10141a" stroke="#555" stroke-width="2"/>
    <path class="en-ecg" pathLength="100" d="M294 62 h14 l4 -4 l4 4 h6 l4 -20 l5 34 l4 -14 h8 l5 -6 l5 6 h16" fill="none" stroke="#6fd08c" stroke-width="2" stroke-linejoin="round"/>
    <rect x="140" y="118" width="10" height="86" rx="3" fill="#8f9a9a"/><rect x="322" y="150" width="10" height="54" rx="3" fill="#8f9a9a"/>
    <path d="M148 178 L148 150 L206 132 L210 178Z" fill="#f4f4f4"/>
    <rect x="148" y="172" width="178" height="22" rx="4" fill="#fff" stroke="#c9d3d3"/>
    <circle cx="182" cy="140" r="12" fill="#f1cdb0"/>
    <path d="M170 141 Q169 126 182 126 Q195 126 194 139 Q189 131 182 131 Q174 132 170 141Z" fill="${YOU[1]}"/>
    <path d="M177 141 q2 -2 4 0 M185 141 q2 -2 4 0" stroke="#3a2a1c" stroke-width="1.2" fill="none" stroke-linecap="round"/><path d="M178 147 q4 3 8 0" stroke="#a8644a" stroke-width="1.2" fill="none" stroke-linecap="round"/>
    <path class="en-breathe" d="M196 150 Q250 138 322 156 V180 H196Z" fill="#9cc2d6"/>
    ${person(356, 236, 2.3, KAI[0], KAI[1])}
    <path d="M344 192 L330 176" stroke="${KAI[0]}" stroke-width="10" stroke-linecap="round"/>
    <rect x="318" y="156" width="15" height="24" rx="3" fill="#111"/><rect x="320" y="159" width="11" height="17" fill="#fff"/>
    <g class="en-pop" style="animation-delay:1.3s;transform-origin:300px 130px">
      <rect x="196" y="98" width="120" height="44" rx="7" fill="#fff" stroke="${GREEN}" stroke-width="2"/><path d="M300 141 L322 158 L312 141" fill="#fff" stroke="${GREEN}" stroke-width="2" stroke-linejoin="round"/><rect x="301" y="139" width="11" height="3" fill="#fff"/>
      <text x="256" y="115" text-anchor="middle" font-size="${fit(title, 92, 9)}" font-weight="800" fill="#6b6b6b">${x(title)}</text>
      <text x="256" y="134" text-anchor="middle" font-size="${fit(result, 100, 17)}" font-weight="900" fill="${GREEN}">${x(result)}</text>
    </g>`,
    skyMorning,
  );
}

// ---------- Viimane vastupanija ----------

/** Roosade majade vahel põleb ühe praksise tuli. `hilda`: Hilda toob moosi. */
export function shotLast(hilda: boolean): string {
  const tower = (tx: number) =>
    `<rect x="${tx}" y="40" width="104" height="170" fill="${PINK_D}"/>${Array.from({ length: 5 }, (_, r) => Array.from({ length: 4 }, (_, c) => `<rect x="${tx + 9 + c * 23}" y="${66 + r * 26}" width="14" height="14" fill="${PINK_L}" opacity="${(r + c) % 3 ? 0.9 : 0.35}"/>`).join('')).join('')}<rect x="${tx}" y="40" width="104" height="18" fill="${PINK}"/><text x="${tx + 52}" y="54" text-anchor="middle" font-size="13" font-weight="900" fill="#fff">M</text>`;
  return svg(
    `<rect width="${W}" height="${H}" fill="url(#in-night)"/>
    ${stars(30, 60)}
    <ellipse class="in-glow" cx="20" cy="150" rx="130" ry="80" fill="${PINK}" opacity=".3"/><ellipse class="in-glow" cx="380" cy="150" rx="130" ry="80" fill="${PINK}" opacity=".3"/>
    ${tower(-34)}${tower(330)}
    <path d="M0 196 Q200 186 400 194 V240 H0Z" fill="#c7d2de"/>
    ${practice(125, 92, 1, 'in-win-on')}
    <ellipse cx="200" cy="216" rx="96" ry="10" fill="#ffd98a" opacity=".25"/>
    ${hilda ? `<g class="en-hilda">${figure(0, 0, '#4c7a8c', '#d6d6d6')}<path d="M-8 -36 Q-8 -45 0 -45 Q8 -45 8 -36Z" fill="#a33b3b"/><circle cx="0" cy="-46" r="2.5" fill="#a33b3b"/><rect x="9" y="-19" width="8" height="10" rx="1.5" fill="${RED}"/><rect x="8.5" y="-21" width="9" height="3" rx="1" fill="#e8b54a"/></g>` : ''}
    ${snow(46, 37)}`,
    skyNight,
  );
}

/** Sahtel täis roosasid ümbrikke; uus pakkumine kukub peale. */
export function shotDrawer(): string {
  const offer = t('art.offer');
  const last = t('art.lastOffer');
  const env = (ex: number, ey: number, rot: number, c: string) => `<g transform="rotate(${rot} ${ex + 60} ${ey + 36})"><rect x="${ex}" y="${ey}" width="120" height="72" rx="3" fill="${c}" stroke="#fff" stroke-width="1.2"/><path d="M${ex} ${ey} L${ex + 60} ${ey + 38} L${ex + 120} ${ey}" fill="none" stroke="#fff" stroke-width="1.2" opacity=".8"/></g>`;
  return svg(
    `<rect width="${W}" height="${H}" fill="#7a5a3c"/>
    <rect x="40" y="22" width="320" height="206" rx="6" fill="#5c432c"/>
    <rect x="54" y="36" width="292" height="178" fill="#3e2c1c"/>
    ${env(66, 46, -8, '#c77aa6')}${env(210, 50, 10, '#d68ab4')}${env(74, 128, 6, '#cf7fad')}${env(214, 132, -5, '#c77aa6')}${env(140, 86, 14, '#d995bd')}
    <g class="en-dropin" style="transform-origin:200px 122px">
      <rect x="114" y="66" width="180" height="112" rx="4" fill="#00000035"/>
      <rect x="110" y="62" width="180" height="112" rx="4" fill="${PINK}" stroke="#fff" stroke-width="1.5"/>
      <path d="M110 62 L200 118 L290 62" fill="none" stroke="#fff" stroke-width="1.5" opacity=".85"/>
      <rect x="138" y="118" width="124" height="34" rx="3" fill="#fff"/>
      <text x="200" y="141" text-anchor="middle" font-size="${fit(offer, 110, 19)}" font-weight="900" fill="${PINK_D}">${x(offer)}</text>
      <g transform="rotate(-10 248 82)"><rect x="${248 - Math.max(40, last.length * 5.2) / 2}" y="72" width="${Math.max(40, last.length * 5.2)}" height="18" rx="3" fill="none" stroke="#fff" stroke-width="2"/><text x="248" y="85" text-anchor="middle" font-size="9.5" font-weight="900" fill="#fff" letter-spacing=".5">${x(last)}</text></g>
    </g>
    <rect x="160" y="214" width="80" height="14" rx="6" fill="#c8962e"/>`,
  );
}
