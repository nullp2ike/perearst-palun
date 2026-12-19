// Sissejuhatuse kaadrid (SVG, viewBox 0 0 400 240). Liikumine on CSS-is (`.intro-film`), klassid algavad `in-`.

import { t } from '../i18n';

export const W = 400;
export const H = 240;
export const svg = (body: string, defs = '') => `<svg class="in-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>${defs}</defs>${body}</svg>`;

/** Langev lumi: punktid eri kiiruse ja viivitusega. */
export function snow(n: number, seed = 1): string {
  let a = seed;
  const r = () => ((a = (a * 9301 + 49297) % 233280) / 233280);
  return Array.from({ length: n }, () => {
    const x = Math.round(r() * W);
    const y = Math.round(r() * H) - H;
    const s = (0.8 + r() * 1.6).toFixed(1);
    return `<circle class="in-snow" cx="${x}" cy="${y}" r="${s}" style="animation-delay:-${(r() * 8).toFixed(2)}s;animation-duration:${(6 + r() * 5).toFixed(1)}s"/>`;
  }).join('');
}

export const spruce = (x: number, y: number, h: number, fill = '#2f4a3e') =>
  `<path d="M${x} ${y - h} L${x - h * 0.38} ${y} H${x + h * 0.38} Z" fill="${fill}"/><path d="M${x} ${y - h * 0.65} L${x - h * 0.3} ${y - h * 0.1} H${x + h * 0.3} Z" fill="#fff" opacity=".35"/>`;

/** Väike perearstikeskus: krohvitud maja, viilkatus, valgustatud aknad ja silt. */
export function practice(x: number, y: number, s = 1, lit = 'in-win', extra = ''): string {
  const win = (wx: number, wy: number, i: number) => `<rect class="${lit}" style="animation-delay:${0.6 + i * 0.35}s" x="${wx}" y="${wy}" width="22" height="20" rx="1.5"/><path d="M${wx + 11} ${wy}v20M${wx} ${wy + 10}h22" stroke="#7b5a3a" stroke-width="1.4"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <rect x="0" y="40" width="150" height="80" fill="#efe1bf" stroke="#b79d6c" stroke-width="1.2"/>
    <path d="M-8 42 L75 0 L158 42 Z" fill="#6f4b3a"/><path d="M-8 42 L75 0 L158 42" fill="none" stroke="#fff" stroke-width="3" opacity=".8"/>
    <rect x="30" y="46" width="90" height="13" rx="2" fill="#4c705d"/><text x="75" y="55.5" text-anchor="middle" font-size="8" font-weight="800" fill="#fff" letter-spacing=".5">${t('art.practice')}</text>
    ${win(12, 68, 0)}${win(42, 68, 1)}${win(96, 68, 2)}${win(122, 68, 3)}
    <rect x="66" y="78" width="20" height="42" fill="#6f4b3a"/><circle cx="82" cy="100" r="1.5" fill="#e8b54a"/>
    <rect x="60" y="118" width="32" height="4" fill="#cfc4b0"/>
    ${extra}
  </g>`;
}

/** Inimene kaugelt: mantel, pea, juuksed. */
export function figure(x: number, y: number, coat: string, hair: string, opts: { bun?: boolean; small?: boolean; cls?: string; arm?: boolean } = {}): string {
  const k = opts.small ? 0.65 : 1;
  return `<g class="${opts.cls ?? ''}" transform="translate(${x} ${y}) scale(${k})">
    <path d="M-9 0 Q-10 -24 0 -26 Q10 -24 9 0 Z" fill="${coat}"/>
    <circle cx="0" cy="-32" r="7" fill="#f1cdb0"/>
    <path d="M-7.5 -33 Q-7 -41 0 -41 Q7 -41 7.5 -33 Q4 -37 0 -37 Q-4 -37 -7.5 -33Z" fill="${hair}"/>
    ${opts.bun ? `<circle cx="0" cy="-42" r="3.5" fill="${hair}"/>` : ''}
    ${opts.arm ? `<path class="in-wave" d="M7 -22 L15 -34" stroke="${coat}" stroke-width="4.5" stroke-linecap="round"/>` : ''}
  </g>`;
}

export const skyDusk = `<linearGradient id="in-dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b3a5c"/><stop offset=".65" stop-color="#9a6f86"/><stop offset="1" stop-color="#e3a98a"/></linearGradient>`;
export const skyNight = `<linearGradient id="in-night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0f1a2c"/><stop offset="1" stop-color="#2c3b57"/></linearGradient>`;

/** Pereauto: punane universaal, katuseboks peal. `cls` paneb liikuma (CSS). */
export function car(cls: string): string {
  return `<g class="${cls}">
      <g class="in-bounce">
        <rect x="14" y="-26" width="34" height="8" rx="2" fill="#3b4250"/>
        <path d="M0 -8 Q2 -20 16 -22 L46 -22 Q56 -20 62 -10 L70 -8 Q74 -6 74 0 L74 4 L-2 4 L-2 -2 Q-2 -7 0 -8Z" fill="#c4473a"/>
        <path d="M18 -19 L30 -19 L30 -10 L12 -10 Q13 -16 18 -19Z M34 -19 L45 -19 Q52 -17 56 -10 L34 -10Z" fill="#cfe3f0"/>
        <circle cx="70" cy="-4" r="2.2" fill="#ffe7a1"/>
      </g>
      <circle cx="14" cy="5" r="6.5" fill="#222"/><circle cx="14" cy="5" r="2.5" fill="#999"/>
      <circle cx="58" cy="5" r="6.5" fill="#222"/><circle cx="58" cy="5" r="2.5" fill="#999"/>
    </g>`;
}

/** 1. Kolimine: auto sõidab talvisel maanteel väikelinna poole. */
export function shotMove(): string {
  return svg(
    `<rect width="${W}" height="${H}" fill="url(#in-dusk)"/>
    <circle cx="318" cy="150" r="20" fill="#f6cf8f" opacity=".85"/>
    <path d="M0 150 Q80 118 170 140 T400 128 V240 H0 Z" fill="#cfdae6"/>
    ${[30, 52, 66, 120, 140, 210, 232, 250, 300, 360, 378].map((x, i) => spruce(x, 146 - (i % 3) * 4, 18 + (i % 4) * 5)).join('')}
    <path d="M0 178 Q110 156 210 172 T400 164 V240 H0 Z" fill="#f3f6fa"/>
    <path d="M-10 214 Q200 186 410 206" stroke="#5d626c" stroke-width="18" fill="none"/>
    <path d="M-10 214 Q200 186 410 206" stroke="#fff" stroke-width="1.6" stroke-dasharray="10 12" fill="none" opacity=".8"/>
    <g class="in-sign"><rect x="300" y="150" width="3" height="40" fill="#777"/><rect x="270" y="134" width="62" height="20" rx="2" fill="#2e5fa8" stroke="#fff" stroke-width="1.5"/><text x="301" y="148" text-anchor="middle" font-size="9" font-weight="800" fill="#fff">${t('art.town')}</text></g>
    ${car('in-car')}
    ${snow(70, 3)}`,
    skyDusk,
  );
}

/** 2. Praksis: Maie ootab uksel termosega, aknad süttivad. */
export function shotPractice(): string {
  return svg(
    `<rect width="${W}" height="${H}" fill="url(#in-dusk)"/>
    <path d="M0 160 Q200 150 400 158 V240 H0Z" fill="#e8eef4"/>
    ${spruce(30, 196, 60)}${spruce(370, 196, 52)}${spruce(345, 200, 34)}
    ${practice(125, 78)}
    ${figure(222, 200, '#4c705d', '#e6e6e6', { bun: true, cls: 'in-maie', arm: true })}
    <g class="in-thermos"><rect x="228" y="176" width="5" height="12" rx="1.5" fill="#c4473a"/><rect x="228" y="174" width="5" height="3" fill="#888"/></g>
    <g class="in-family">${figure(110, 214, '#c4473a', '#5a3a28')}${figure(128, 214, '#3c6ea8', '#2a1d14')}${figure(146, 214, '#e8b54a', '#8a5a2a', { small: true })}</g>
    ${snow(50, 7)}`,
    skyDusk,
  );
}

/** 3. MegaKliinik: roosa maja kerkib üle tee, siis apteek, kino ja äpp. */
export function shotMega(): string {
  const pop = (x: number, y: number, label: string, icon: string, i: number) =>
    `<g class="in-pop" style="animation-delay:${2.2 + i * 0.7}s;transform-origin:${x + 30}px ${y + 30}px"><rect x="${x}" y="${y}" width="60" height="44" rx="6" fill="#fff" stroke="#e0218a" stroke-width="2.5"/><text x="${x + 30}" y="${y + 23}" text-anchor="middle" font-size="16">${icon}</text><text x="${x + 30}" y="${y + 38}" text-anchor="middle" font-size="${Math.min(7.5, 88 / label.length).toFixed(1)}" font-weight="800" fill="#e0218a">${label}</text></g>`;
  return svg(
    `<rect width="${W}" height="${H}" fill="#f3d9e4"/>
    <path d="M0 196 H400 V240 H0Z" fill="#e8eef4"/><path d="M0 204 H400" stroke="#bbb" stroke-width="10"/>
    <g class="in-small">${practice(18, 108, 0.62, 'in-win-on')}</g>
    <g class="in-rise">
      <rect x="190" y="40" width="190" height="158" fill="#e0218a"/>
      ${Array.from({ length: 4 }, (_, r) => Array.from({ length: 6 }, (_, c) => `<rect x="${202 + c * 29}" y="${72 + r * 26}" width="20" height="16" fill="#ffd1ea" opacity=".85"/>`).join('')).join('')}
      <rect x="190" y="40" width="190" height="24" fill="#b5156d"/>
      <text x="285" y="57" text-anchor="middle" font-size="14" font-weight="900" fill="#fff" letter-spacing="1">${t('art.mega')}</text>
      <rect x="265" y="170" width="40" height="28" fill="#ffd1ea"/>
    </g>
    <path class="in-shadow" d="M190 198 L18 198 L18 150 L190 120Z" fill="#7a0d4a"/>
    ${pop(10, 18, t('art.pharmacy'), '💊', 0)}${pop(76, 18, t('art.cinema'), '🎬', 1)}${pop(142, 18, t('art.app'), '📱', 2)}`,
  );
}

/** Eesti kontuur (lihtsustatud) kaardi jaoks. Koordinaadid: x=(lon−21.5)·55+12, y=(59.8−lat)·90+14. */
const ll = (lon: number, lat: number) => `${((lon - 21.5) * 55 + 12).toFixed(1)} ${((59.8 - lat) * 90 + 14).toFixed(1)}`;
const poly = (pts: [number, number][]) => `M${pts.map(([a, b]) => ll(a, b)).join(' L')} Z`;
const MAINLAND: [number, number][] = [[24.05, 59.35], [24.4, 59.47], [24.75, 59.45], [25.2, 59.5], [25.7, 59.58], [26.5, 59.5], [27.3, 59.42], [28.05, 59.45], [28.2, 59.37], [28.0, 59.0], [27.1, 58.98], [26.95, 58.85], [27.15, 58.65], [27.3, 58.45], [27.45, 58.25], [27.45, 58.05], [27.6, 57.9], [27.55, 57.55], [27.0, 57.58], [26.5, 57.55], [26.05, 57.78], [25.5, 57.95], [25.0, 58.05], [24.5, 57.92], [24.3, 57.88], [24.45, 58.25], [24.5, 58.38], [24.0, 58.3], [23.7, 58.45], [23.5, 58.57], [23.6, 58.8], [23.45, 58.97], [23.45, 59.2], [23.8, 59.28]];
/** Naabrid (Läti ja Venemaa) hallina, Peipsi ja Liivi laht jäävad vette. */
const NEIGHBOURS: [number, number][] = [[28.15, 59.47], [29.8, 59.7], [29.8, 56.3], [20.8, 56.3], [20.8, 57.2], [21.6, 57.6], [22.6, 57.75], [23.2, 57.1], [24.1, 56.97], [24.35, 57.2], [24.3, 57.88], [24.5, 57.92], [25.0, 58.05], [25.5, 57.95], [26.05, 57.78], [26.5, 57.55], [27.0, 57.58], [27.55, 57.55], [27.9, 57.85], [28.05, 58.3], [27.9, 58.6], [28.0, 58.98], [28.2, 59.37]];
const SAAREMAA: [number, number][] = [[21.9, 58.45], [22.2, 58.62], [22.8, 58.62], [23.3, 58.5], [22.95, 58.25], [22.35, 58.05], [22.05, 57.92], [22.15, 58.15], [21.95, 58.25]];
const HIIUMAA: [number, number][] = [[22.15, 58.95], [22.6, 59.08], [23.05, 58.85], [22.75, 58.72], [22.4, 58.75], [22.05, 58.85]];
const MUHU: [number, number][] = [[23.1, 58.62], [23.35, 58.62], [23.35, 58.54], [23.12, 58.55]];
/** Perearstipraksised kaardil (linnad ja alevikud). `mega`: läheb filmis ketile. */
const PRACTICES: [number, number, boolean][] = [
  [24.75, 59.42, true], [24.65, 59.35, false], [24.35, 59.3, true], [26.35, 59.33, false], [27.4, 59.36, true], [28.15, 59.36, true], [26.95, 59.32, false],
  [25.6, 58.88, false], [25.0, 59.0, true], [24.8, 58.95, false], [23.55, 58.94, false], [22.75, 58.98, false], [22.5, 58.25, true],
  [24.5, 58.38, true], [25.6, 58.36, false], [26.2, 58.75, false], [26.72, 58.38, true], [26.4, 58.15, false], [27.05, 58.07, false],
  [26.05, 57.78, true], [26.95, 57.83, false], [25.3, 58.1, false], [24.8, 58.6, false], [26.6, 58.6, false],
];
/** Sinu praksis: Lõuna-Eesti väikelinn. */
const HOME: [number, number] = [26.75, 57.95];

/** 4. Kaart: praksised üle Eesti, mitmes kohas tuleb kett asemele. `all`: kett võtab kõik peale sinu oma (lõpufilm). */
export function shotMap(all = false): string {
  const dots = PRACTICES.map(([lon, lat, chain], i) => {
    const mega = all || chain;
    const [x, y] = ll(lon, lat).split(' ');
    return `<circle class="in-dot${mega ? ' in-mega' : ''}" cx="${x}" cy="${y}" r="5" style="animation-delay:${0.2 + i * 0.06}s${mega ? `, ${2.4 + i * 0.12}s` : ''}"/>`;
  }).join('');
  const [hx, hy] = ll(...HOME).split(' ');
  return svg(
    `<rect width="${W}" height="${H}" fill="#9cc2d6"/>
    <path d="${poly(NEIGHBOURS)}" fill="#cfcbc0"/>
    <path d="${poly(MAINLAND)}" fill="#e9e2cc" stroke="#8a7f62" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="${poly(SAAREMAA)}" fill="#e9e2cc" stroke="#8a7f62" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="${poly(HIIUMAA)}" fill="#e9e2cc" stroke="#8a7f62" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="${poly(MUHU)}" fill="#e9e2cc" stroke="#8a7f62" stroke-width="1.2"/>
    ${dots}
    <circle class="in-home-ring" cx="${hx}" cy="${hy}" r="9" fill="none" stroke="#4c705d" stroke-width="2.5"/>
    <circle class="in-home" cx="${hx}" cy="${hy}" r="5.5" fill="#4c705d" stroke="#fff" stroke-width="1.5"/>
    <g class="in-home-label"><rect x="${Number(hx) - 92}" y="${Number(hy) + 8}" width="74" height="16" rx="3" fill="#fff"/><text x="${Number(hx) - 55}" y="${Number(hy) + 19.5}" text-anchor="middle" font-size="9" font-weight="800" fill="#4c705d">${t('art.yours')}</text></g>`,
  );
}

/** 5. Toompea: Riigikogu, kalendris 29. jaanuar, saal ootab hääletust. */
export function shotToompea(): string {
  const seats = Array.from({ length: 101 }, (_, i) => {
    const row = Math.floor(i / 26);
    const k = i % 26;
    const a = Math.PI * (k / 25);
    const rad = 40 + row * 11;
    return `<circle class="in-seat" cx="${(300 - Math.cos(a) * rad).toFixed(1)}" cy="${(226 - Math.sin(a) * rad * 0.62).toFixed(1)}" r="3" style="animation-delay:${(2 + ((i * 37) % 101) * 0.025).toFixed(2)}s"/>`;
  }).join('');
  return svg(
    `<rect width="${W}" height="${H}" fill="#d6e4ee"/>
    <path d="M0 150 Q120 120 240 140 L400 132 V240 H0Z" fill="#b9c7b1"/>
    <g transform="translate(0 16)">
    <rect x="34" y="58" width="26" height="96" fill="#d9cbb4" stroke="#9c8a6c"/><path d="M30 58 L47 34 L64 58Z" fill="#6c7a6a"/>
    ${[0, 1, 2, 3].map((i) => `<rect x="${38 + (i % 2) * 10}" y="${70 + Math.floor(i / 2) * 26}" width="6" height="12" fill="#7a6a52"/>`).join('')}
    <line x1="47" y1="34" x2="47" y2="8" stroke="#555" stroke-width="1.5"/>
    <g class="in-flag"><rect x="47" y="8" width="26" height="5.5" fill="#0072ce"/><rect x="47" y="13.5" width="26" height="5.5" fill="#111"/><rect x="47" y="19" width="26" height="5.5" fill="#fff"/></g>
    <rect x="60" y="92" width="150" height="62" fill="#e8b3ab" stroke="#b97f75"/>
    <path d="M60 92 L135 70 L210 92Z" fill="#8f5d55"/>
    ${Array.from({ length: 7 }, (_, i) => `<rect x="${70 + i * 19}" y="104" width="9" height="16" fill="#fff6ef"/><rect x="${70 + i * 19}" y="128" width="9" height="16" fill="#fff6ef"/>`).join('')}
    </g>
    <g class="in-cal"><rect x="232" y="22" width="56" height="62" rx="4" fill="#fff" stroke="#c4473a" stroke-width="2"/><rect x="232" y="22" width="56" height="16" rx="4" fill="#c4473a"/><text x="260" y="34" text-anchor="middle" font-size="9" font-weight="800" fill="#fff">${t('art.january')}</text><text x="260" y="72" text-anchor="middle" font-size="30" font-weight="900" fill="#2c2a26">29</text></g>
    <g class="in-hall"><path d="M226 228 A74 48 0 0 1 374 228" fill="#f7f1e3" stroke="#b9a77a"/>${seats}</g>`,
  );
}

/** 6. Öö: üks aken põleb. Väike praksis on kogu loo keskel. */
export function shotYou(): string {
  const stars = Array.from({ length: 40 }, (_, i) => `<circle class="in-star" cx="${(i * 97) % W}" cy="${(i * 53) % 110}" r="${i % 3 ? 0.8 : 1.3}" style="animation-delay:${(i % 7) * 0.4}s"/>`).join('');
  return svg(
    `<rect width="${W}" height="${H}" fill="url(#in-night)"/>
    ${stars}
    <ellipse class="in-glow" cx="390" cy="150" rx="120" ry="70" fill="#e0218a" opacity=".25"/>
    <path d="M0 175 Q200 165 400 172 V240 H0Z" fill="#c7d2de"/>
    ${spruce(40, 200, 54, '#1d2d26')}${spruce(360, 204, 46, '#1d2d26')}
    ${practice(125, 92, 1, 'in-win-dark')}
    <rect class="in-lastlight" x="137" y="160" width="22" height="20" rx="1.5" fill="#ffd98a"/>
    <g class="in-doc">${figure(148, 180, '#3c6ea8', '#3a2a1c', { small: true })}</g>
    ${snow(40, 11)}`,
    skyNight,
  );
}

export const INTRO_SHOTS = [shotMove, shotPractice, shotMega, shotMap, shotToompea, shotYou];
