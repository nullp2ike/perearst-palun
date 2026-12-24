/**
 * Vaade kabineti aknast: taevas, pilved, päike, tähed, küla ja sadu (src/content/weather.ts). Kellaaeg tuleb CSS-i muutujatest
 * `--night`, `--glow`, `--sun-x`, `--sun-y` (`lightVars`); liikumine on CSS-is (klassid `cw-`).
 */
import type { Weather } from '../content/weather';
import { lightAt } from '../rules/sun';

// Klaas on akna joonisel (src/art/cabinet.ts) x 18…116, y 30…148; vaade ulatub raami alla ühe ühiku võrra.
const X = 17;
const Y = 29;
const W = 100;
const H = 120;
const svg = (cls: string, body: string) => `<svg class="${cls}" viewBox="${X} ${Y} ${W} ${H}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${body}</svg>`;

/** Juhuslikud, aga alati samad arvud 0…1. */
function seeded(seed: number): () => number {
  let a = seed;
  return () => (a = (a * 9301 + 49297) % 233280) / 233280;
}

const SKY: Record<'selge' | 'pilves' | 'udu' | 'sadu', [string, string]> = {
  selge: ['#74abd9', '#dcebf5'],
  pilves: ['#a3b0bd', '#dde3e8'],
  udu: ['#bcc4cb', '#dfe3e6'],
  sadu: ['#8c9aa7', '#c6cdd4'],
};

const spruce = (x: number, y: number, s: number, snowy: boolean, i: number) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><g class="cw-tree" style="animation-delay:-${i * 0.7}s">
    <rect x="-1.5" y="0" width="3" height="6" fill="#4a3a2c"/>
    <path d="M0 -34 L-9 -16 L-5 -16 L-13 -2 L13 -2 L5 -16 L9 -16 Z" fill="#2f4a3e"/>
    ${snowy ? '<path d="M0 -34 L-4 -26 L4 -26 Z M-9 -16 L-5 -19 L5 -19 L9 -16 L5 -16 Z" fill="#f4f7fa"/>' : ''}
  </g></g>`;

/** Mägi, maja, puud ja tänavalamp. Sama joonis läheb tumedana ööks peale. */
const land = (w: Weather) => {
  const snow = !w.thin;
  return `<path d="M16 118 Q46 104 74 114 Q98 122 118 108 V150 H16 Z" fill="${snow ? '#f4f7fa' : '#dfe5e6'}"/>
    ${snow ? '' : '<path d="M16 131 Q30 126 44 132 Q36 138 16 137 Z M62 128 Q78 123 92 130 Q80 135 66 133 Z M40 143 Q62 137 84 144 L80 150 H42 Z M100 138 Q110 133 118 136 V143 Q108 144 100 138 Z" fill="#8d8f6f"/>'}
    <g transform="translate(58 108)"><rect x="14" y="-11" width="3.4" height="8" fill="#7a3a30"/><rect width="20" height="12" fill="#9c3b2e"/>
      <path d="M-3 1 L10 -9 L23 1 Z" fill="${snow ? '#f4f7fa' : '#5a5f66'}"/>${snow ? '<rect x="13.4" y="-12.4" width="4.6" height="2" rx="1" fill="#f4f7fa"/>' : ''}<rect x="4" y="4" width="4" height="5" fill="#6d5a4a"/><rect x="12" y="4" width="4" height="5" fill="#6d5a4a"/></g>
    <path d="M87 126 V103 q0 -3 -4 -3" fill="none" stroke="#4c5157" stroke-width="1.3"/>
    ${[[30, 128, 1], [44, 124, 0.7], [98, 126, 1.15], [110, 116, 0.6]].map(([x, y, s], i) => spruce(x, y, s, snow, i)).join('')}`;
};

const lights = `<g class="cw-lights"><rect x="60.5" y="110.5" width="7" height="8" rx="1.5" fill="#ffc65c" opacity=".35"/><rect x="68.5" y="110.5" width="7" height="8" rx="1.5" fill="#ffc65c" opacity=".35"/>
  <rect x="62" y="112" width="4" height="5" fill="#ffd88a"/><rect x="70" y="112" width="4" height="5" fill="#ffd88a"/>
  <path d="M83 101 L75 127 Q83 130 91 127 Z" fill="#ffd88a" opacity=".22"/><circle cx="83" cy="101" r="4.5" fill="#ffd88a" opacity=".35"/><circle cx="83" cy="101" r="1.7" fill="#fff0c4"/></g>`;

function clouds(w: Weather): string {
  const r = seeded(w.wind ? 5 : 11);
  const n = w.sky === 'selge' ? 2 : 7;
  const [from, spread] = w.wind ? [16, 12] : [110, 70];
  const fill = w.sky === 'selge' ? '#ffffff' : w.fall === 'vihm' || w.fall === 'lörts' || w.wind ? '#8794a1' : '#c4cdd6';
  return Array.from({ length: n }, (_, i) => {
    const s = 0.7 + r() * 0.7;
    const d = from + r() * spread;
    // Algus eri kohast: negatiivne viivitus jagab pilved ühtlaselt üle taeva.
    return `<g class="cw-cloud" style="animation-duration:${d.toFixed(0)}s;animation-delay:-${((d * (i + r() * 0.6)) / n).toFixed(1)}s"><path transform="translate(0 ${(36 + r() * 32).toFixed(0)}) scale(${s.toFixed(2)})" d="M0 10 q-8 0 -8 -6 q0 -6 7 -6 q2 -8 11 -7 q7 0 9 6 q9 -2 10 6 q0 7 -8 7 Z" fill="${fill}" opacity="${w.sky === 'selge' ? 0.85 : 0.6}"/></g>`;
  }).join('');
}

const stars = () => {
  const r = seeded(21);
  return Array.from({ length: 22 }, () => `<circle class="cw-star" cx="${(X + r() * W).toFixed(1)}" cy="${(32 + r() * 62).toFixed(1)}" r="${(0.4 + r() * 0.6).toFixed(2)}" style="animation-delay:-${(r() * 4).toFixed(1)}s" fill="#fff"/>`).join('');
};

const smoke = [0, 1, 2, 3].map((i) => `<circle class="cw-smoke" cx="73.7" cy="95" r="2" style="animation-delay:-${i * 1.5}s" fill="#eef1f4"/>`).join('');

/** Üks sajukiht: korduv ruut, mis liigub täpselt oma laiuse ja kõrguse kaupa, nii et õmblust ei ole. */
function fall(kind: 'near' | 'far', what: 'lumi' | 'vihm', heavy: boolean): string {
  const near = kind === 'near';
  const r = seeded(near ? 3 : 8);
  const n = (near ? 15 : 30) * (heavy ? 1.6 : 1);
  const drops = Array.from({ length: n }, () => {
    const x = (3 + r() * (W - 6)).toFixed(1);
    const y = (8 + r() * (H - 16)).toFixed(1);
    return what === 'lumi'
      ? `<circle cx="${x}" cy="${y}" r="${((near ? 1.3 : 0.8) + r() * 0.7).toFixed(2)}" fill="#fff" opacity="${near ? 0.95 : 0.75}"/>`
      : `<path d="M${x} ${y} v${near ? 7 : 4.5}" stroke="#e3edf6" stroke-width="${near ? 0.9 : 0.6}" stroke-linecap="round" opacity="${near ? 0.75 : 0.5}"/>`;
  }).join('');
  const tile = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${drops}</svg>`;
  return `<i class="cw-fall cw-${kind} cw-${what}" style="background-image:url('data:image/svg+xml,${encodeURIComponent(tile)}')"></i>`;
}

const falls = (w: Weather): string => {
  if (!w.fall) return '';
  const heavy = w.fall === 'tuisk';
  const layers = w.fall === 'lörts' ? fall('far', 'vihm', false) + fall('near', 'lumi', false) : fall('far', w.fall === 'vihm' ? 'vihm' : 'lumi', heavy) + fall('near', w.fall === 'vihm' ? 'vihm' : 'lumi', heavy);
  return `<div class="cw-falls${heavy ? ' cw-tuisk' : ''}">${layers}</div>`;
};

/** Mis on klaasi küljes: jäälilled, vihmapiisad ja räästast tilkuvad jääpurikad. */
function pane(w: Weather): string {
  const r = seeded(14);
  const wet = w.fall === 'vihm' || w.fall === 'lörts';
  const fern = (x: number, y: number, sx: number, sy: number) =>
    `<g transform="translate(${x} ${y}) scale(${sx} ${sy})" fill="none" stroke="#fff" stroke-linecap="round"><path d="M0 0 Q12 -5 20 -18 M0 0 Q14 -2 27 -7 M0 0 Q5 -12 6 -25" stroke-width="1" opacity=".75"/><path d="M8 -4 l1 -6 M13 -9 l-1 -6 M13 -9 l6 -2 M10 -2 l5 -5 M18 -4 l4 -5 M18 -4 l5 2 M4 -10 l-3 -5 M5 -16 l4 -4" stroke-width=".7" opacity=".7"/></g>`;
  const drops = Array.from({ length: 9 }, () => `<ellipse class="cw-drop" cx="${(20 + r() * 94).toFixed(1)}" cy="${(36 + r() * 80).toFixed(1)}" rx=".9" ry="1.4" fill="#eaf3fb" stroke="#5d6f80" stroke-width=".2" style="animation-delay:-${(r() * 9).toFixed(1)}s"/>`).join('');
  const ice = [24, 33, 41, 55, 78, 88, 101, 109].map((x, i) => `<path d="M${x - 1.6} 29 L${x} ${38 + ((i * 5) % 9)} L${x + 1.6} 29 Z" fill="#e6f1f8" opacity=".9"/>${i % 2 ? '' : `<circle class="cw-drip" cx="${x}" cy="${38 + ((i * 5) % 9)}" r=".9" fill="#d3e6f3" style="animation-delay:-${i * 0.6}s"/>`}`).join('');
  const body = (w.frost ? fern(18, 148, 1, 1) + fern(116, 148, -1, 1) + fern(116, 30, -0.7, -0.7) : '') + (wet ? drops : '') + (w.drip ? ice : '');
  return body && svg('cw-pane', body);
}

/** Üks vaade: ilma vahetudes tuleb uus sujuvalt vana peale. */
export function weatherView(w: Weather): string {
  const wet = w.fall === 'vihm' || w.fall === 'lörts';
  const [top, low] = SKY[wet || w.fall === 'tuisk' ? 'sadu' : w.sky];
  const clear = w.sky === 'selge';
  const id = `cw-${[w.sky, w.fall, w.wind, w.thin].join('')}`.replace(/[^\w-]/g, '');
  return `<div class="cw${w.wind ? ' cw-wind' : ''}">${svg(
    'cw-scene',
    `<defs>
      <linearGradient id="${id}-s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset=".75" stop-color="${low}"/></linearGradient>
      <linearGradient id="${id}-n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${clear ? '#0b1630' : '#1a2230'}"/><stop offset=".75" stop-color="${clear ? '#2b4470' : '#424c5c'}"/></linearGradient>
      <linearGradient id="${id}-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8d6fa8" stop-opacity="0"/><stop offset=".55" stop-color="#ee9a86" stop-opacity=".6"/><stop offset="1" stop-color="#ffb257"/></linearGradient>
      <radialGradient id="${id}-h"><stop offset="0" stop-color="#fff3c9"/><stop offset=".3" stop-color="#ffe59a" stop-opacity=".7"/><stop offset="1" stop-color="#ffe59a" stop-opacity="0"/></radialGradient>
    </defs>
    <rect x="${X}" y="${Y}" width="${W}" height="${H}" fill="url(#${id}-s)"/>
    ${clear ? `<g class="cw-sun"><circle r="22" fill="url(#${id}-h)"/><circle r="5.5" fill="#fffbe6"/></g>` : ''}
    ${clouds(w)}
    <rect class="cw-night" x="${X}" y="${Y}" width="${W}" height="${H}" fill="url(#${id}-n)"/>
    ${clear ? `<g class="cw-stars">${stars()}<circle cx="96" cy="50" r="6" fill="#f5f1dc"/><circle cx="94" cy="48.5" r="1.2" fill="#ddd7bd"/><circle cx="98" cy="52" r="1.6" fill="#ddd7bd"/></g>` : ''}
    <rect class="cw-glow${clear ? '' : ' cw-dull'}" x="${X}" y="58" width="${W}" height="62" fill="url(#${id}-g)"/>
    ${smoke}
    ${land(w)}<g class="cw-dark">${land(w)}</g>${lights}
    ${w.sky === 'udu' ? `<g class="cw-fog"><path d="M-60 96 Q-20 84 20 95 T100 93 T180 96 V130 Q140 122 100 130 T20 128 T-60 130 Z" fill="#e4e8eb"/><path d="M-40 118 Q0 108 40 118 T120 116 T200 118 V152 H-40 Z" fill="#dce1e5"/></g><rect class="cw-haze" x="${X}" y="${Y}" width="${W}" height="${H}" fill="#cfd6db"/>` : ''}`,
  )}${falls(w)}${pane(w)}</div>`;
}

/** Kellaaja muutujad: kui pime on, kui tugev on koidu- või ehapuna ja kus päike seisab (idast vasakult läände paremale). */
export function lightVars(date: string, minute: number): Record<string, string> {
  const { night, glow, elevation, hour } = lightAt(date, minute);
  return {
    '--night': night.toFixed(2),
    '--glow': glow.toFixed(2),
    '--sun-x': `${(67 + hour * 0.85).toFixed(1)}px`,
    '--sun-y': `${(116 - elevation * 5).toFixed(1)}px`,
  };
}
