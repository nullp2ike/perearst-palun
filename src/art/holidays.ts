// Jõulude ja aastavahetuse filmi kaadrid (SVG, viewBox 0 0 400 240). Klassid algavad `hd-`, liikumine on CSS-is.
import type { Look, Mood } from '../content/types';
import { t } from '../i18n';
import { bubble, fit, megaHouse, stars } from './ending';
import { bust } from './family';
import { H, W, practice, skyNight, snow, spruce, svg } from './intro';
import { HAIR, mix, SKIN } from './patient';

export interface HolidayFaces {
  doctor: Look;
  partner: Look;
  child: Look;
}

const PINK = '#e0218a';
const MAIE: Look = { sex: 'N', age: 'vana', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'nutt', shirt: '#4c705d' };
const SISTER: Look = { ...MAIE, hairStyle: 'luhike', shirt: '#7a5a8a', glasses: true };
const SANTA: Look = { sex: 'M', age: 'vana', skin: SKIN.roosa, hair: '#ececec', hairStyle: 'luhike', shirt: '#b8332c', hat: '#c4372f', beard: true };
const ELVE: Look = { sex: 'N', age: 'vana', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'luhike', shirt: '#8a5a78' };

const face = (look: Look, mood: Mood, x: number, y: number, w: number) => bust({ look, mood }, x, y, w);
/** Magav nägu: laud silmade kohal samas koordinaadistikus mis portree. */
const asleep = (look: Look, x: number, y: number, w: number) =>
  `${face(look, 'rahulik', x, y, w)}<svg x="${x}" y="${y}" width="${w}" height="${w * 1.2}" viewBox="0 0 200 240"><g transform="translate(100 240) scale(${look.age === 'laps' ? 0.8 : 1}) translate(-100 -240)">${[79, 121].map((e) => `<ellipse cx="${e}" cy="100" rx="13.5" ry="10.5" fill="${mix(look.skin, '#8a5a40', 0.1)}"/><path d="M${e - 12} 102 q12 9 24 0" stroke="#5a3a28" stroke-width="3" fill="none" stroke-linecap="round"/>`).join('')}</g></svg>`;
/** Diivan rinnaportreede ees. */
const sofa = (x: number, w: number, y = 200) => `<rect x="${x}" y="${y}" width="${w}" height="60" rx="14" fill="#5d8a78"/><path d="M${x + 8} ${y + 8} h${w - 16}" stroke="#7da795" stroke-width="3" stroke-linecap="round"/>`;
/** Külmas majas on kõigil müts peas. */
const wrapped = (l: Look, hat: string): Look => ({ ...l, hat });

const wall = (cold = false) =>
  `<rect width="${W}" height="${H}" fill="${cold ? '#a9b8c0' : '#d9b98c'}"/><rect y="176" width="${W}" height="64" fill="${cold ? '#8d9da6' : '#b98f61'}"/>`;
const chill = `<rect width="${W}" height="${H}" fill="#7fb0e0" opacity=".16"/>`;

function windowPane(x: number, y: number, w: number, h: number, inside = ''): string {
  return `<g><rect x="${x - 5}" y="${y - 5}" width="${w + 10}" height="${h + 10}" rx="3" fill="#f6efe0"/><svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="#1c2940"/>${inside}</svg><path d="M${x + w / 2} ${y}v${h}M${x} ${y + h / 2}h${w}" stroke="#f6efe0" stroke-width="3.5"/></g>`;
}
/** Jõuludel lund ei tule: aknal jookseb vihm. */
const rain = (w: number, h: number) =>
  Array.from({ length: 12 }, (_, i) => `<path class="hd-rain" style="animation-delay:-${(i * 0.17).toFixed(2)}s" d="M${(i * 29) % w} ${((i * 37) % h) - 8}l-2 9" stroke="#8fa6c4" stroke-width="1.2" stroke-linecap="round" opacity=".7"/>`).join('');

/** Ehitud kuusk; jalg on punktis (x, y). */
function tree(x: number, y: number, k = 1): string {
  const balls: [number, number, string][] = [[-14, -34, '#d9473b'], [12, -28, '#ffd36b'], [-3, -52, '#5f8fc4'], [-24, -14, '#ffd36b'], [22, -12, '#d9473b'], [2, -18, '#e8e4da'], [10, -66, '#d9473b'], [-9, -76, '#ffd36b']];
  const lights: [number, number][] = [[-20, -22], [-6, -26], [8, -40], [18, -20], [-10, -60], [4, -78], [-2, -8], [-12, -44]];
  return `<g transform="translate(${x} ${y}) scale(${k})">
    <rect x="-4" y="-6" width="8" height="12" fill="#5d4030"/><path d="M-14 6 H14 L10 16 H-10 Z" fill="#8a5a3a"/>
    <path d="M0 -104 L-17 -70 H-10 L-26 -38 H-17 L-36 -4 H36 L17 -38 H26 L10 -70 H17 Z" fill="#2f5a41"/>
    <path d="M-24 -30 Q0 -18 24 -36 M-15 -62 Q0 -52 14 -66" stroke="#c9a24a" stroke-width="1.6" fill="none"/>
    ${balls.map(([a, b, c]) => `<circle cx="${a}" cy="${b}" r="3.4" fill="${c}"/>`).join('')}
    ${lights.map(([a, b], i) => `<circle class="hd-light" style="animation-delay:${(i % 4) * 0.5}s" cx="${a}" cy="${b}" r="1.9"/>`).join('')}
    <path d="M0 -114 l3 6.5 7 .8 -5 5 1.2 7 -6.2 -3.4 -6.2 3.4 1.2 -7 -5 -5 7 -.8z" fill="#ffd36b"/>
  </g>`;
}

const suitcase = (x: number, y: number, k = 1) =>
  `<g transform="translate(${x} ${y}) scale(${k})"><path d="M16 -34 v-9 h18 v9" fill="none" stroke="#4a2d20" stroke-width="4"/><rect x="0" y="-35" width="50" height="36" rx="5" fill="#8a4a32"/><path d="M12 -35v36M38 -35v36" stroke="#5f3020" stroke-width="4"/><rect x="21" y="-22" width="8" height="6" rx="1" fill="#e2c07a"/></g>`;
const present = (x: number, y: number, w: number, h: number, c: string, r: string) =>
  `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" rx="1.5" fill="${c}"/><path d="M${x + w / 2} ${y - h}v${h}M${x} ${y - h * 0.6}h${w}" stroke="${r}" stroke-width="2.6"/><path d="M${x + w / 2} ${y - h} q-8 -9 -9 -1 q3 4 9 1 q8 -9 9 -1 q-3 4 -9 1" fill="${r}"/>`;

const table = (y = 200, cloth = '#f7f1e3') =>
  `<path d="M96 ${y} H396 L412 240 H80 Z" fill="${cloth}"/><path d="M96 ${y} H396" stroke="#c4473a" stroke-width="3"/><path d="M92 ${y + 8} H400" stroke="#c4473a" stroke-width="1" stroke-dasharray="6 4"/>`;
const plate = (x: number, y: number, body = '', rx = 24) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * 0.3}" fill="#fff" stroke="#c9d3d6" stroke-width="1.4"/>${body}`;
const sausage = (x: number, y: number, w = 22) => `<path d="M${x - w / 2} ${y} q${w / 2} -9 ${w} 0" stroke="#4a2723" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M${x - w / 3} ${y - 4.5} q${w / 3} -4 ${w / 1.7} 0" stroke="#7d4a40" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
const candle = (x: number, y: number, h = 18, c = '#f3e6c6') =>
  `<rect x="${x - 2.5}" y="${y - h}" width="5" height="${h}" fill="${c}"/><circle cx="${x}" cy="${y - h - 5}" r="13" fill="#ffd98a" opacity=".22"/><path class="hd-flame" d="M${x} ${y - h - 11} q4 6 0 10 q-4 -4 0 -10" fill="#ffb93a"/>`;
const breath = (x: number, y: number) => `<g class="hd-breath"><circle cx="${x}" cy="${y}" r="5" fill="#fff" opacity=".6"/><circle cx="${x + 8}" cy="${y - 4}" r="7" fill="#fff" opacity=".45"/><circle cx="${x + 17}" cy="${y - 9}" r="5" fill="#fff" opacity=".3"/></g>`;

// ---------- Jõulud ----------

/** 1. Jõululaud kodus. */
export function shotXmasHome(v: string, f: HolidayFaces): string {
  const cold = v === 'kylm';
  const sad = v === 'nalg' || v === 'kohver';
  const [partner, doctor, child] = cold ? [wrapped(f.partner, '#3c6ea8'), wrapped(f.doctor, '#4c705d'), wrapped(f.child, '#c4473a')] : [f.partner, f.doctor, f.child];
  const food =
    v === 'nalg'
      ? `${plate(236, 212, sausage(236, 210, 20), 30)}${plate(150, 214)}${plate(322, 214)}`
      : `${plate(150, 214, sausage(150, 211))}${plate(238, 210, `<path d="M212 208 q26 -18 52 0 z" fill="#d9c57a"/><path d="M220 204 q8 -6 14 -2 M236 200 q8 -2 14 4" stroke="#b99f4e" stroke-width="1.6" fill="none"/>`, 32)}${plate(322, 214, sausage(322, 211))}${candle(192, 214)}${candle(282, 214)}`;
  return svg(
    `${wall(cold)}
    ${windowPane(108, 24, 62, 70, rain(62, 70))}
    ${v === 'telefon' ? '<g transform="translate(192 96)"><rect width="98" height="90" rx="3" fill="#85583a"/><rect x="-4" y="-5" width="106" height="8" rx="2" fill="#9a6b45"/><rect x="22" y="-3" width="34" height="14" rx="3" fill="#22262c"/><rect x="25" y="0" width="28" height="8" fill="#cfe6f2"/><rect x="2" y="10" width="94" height="24" rx="2" fill="#a87650"/><rect x="42" y="19" width="14" height="4" rx="2" fill="#e2c07a"/><rect x="6" y="40" width="86" height="20" fill="#75492f"/></g>' : ''}
    ${tree(52, 190, 1.42)}
    ${v === 'kohver' ? suitcase(78, 206, 1) : `${present(76, 206, 22, 17, '#5f8fc4', '#fff')}${present(8, 206, 20, 22, '#c4473a', '#ffd36b')}`}
    ${face(partner, sad ? 'kurb' : cold ? 'rahulik' : 'roomus', 104, 84, 104)}
    ${face(doctor, sad ? 'kurb' : cold ? 'rahulik' : 'roomus', 280, 84, 104)}
    ${face(child, v === 'nalg' ? 'rahulik' : cold ? 'rahulik' : 'roomus', 204, 116, 76)}
    ${cold ? breath(186, 142) + breath(362, 142) : ''}
    ${table()}${food}
    ${cold ? chill : ''}`,
  );
}

/** 2. Mia ja jõuluvana. */
export function shotSanta(v: string, f: HolidayFaces): string {
  const ill = v === 'haige';
  const says = v === 'kaisid' || v === 'puudus' ? bubble(118, 16, 122, t('art.merry'), { tipX: 168, delay: 0.8, size: 11 }) : ill ? bubble(196, 18, 106, t('art.seeDoctor'), { tipX: 288, delay: 1.6, size: 9.5 }) : '';
  const mia = ill
    ? `<rect x="66" y="92" width="10" height="112" rx="3" fill="#7b5a3a"/><rect x="74" y="150" width="160" height="46" rx="8" fill="#efe9dc"/><ellipse cx="120" cy="134" rx="46" ry="18" fill="#fff"/>
      ${face(f.child, 'haige', 78, 68, 84)}
      <path d="M70 146 Q150 122 236 146 V200 H70 Z" fill="#5d8a78"/><path d="M70 160 Q150 138 236 160" stroke="#8fb6a4" stroke-width="5" fill="none"/>`
    : `<rect x="122" y="196" width="70" height="8" rx="2" fill="#8a5a3a"/><path d="M130 204 l-6 34 M184 204 l6 34" stroke="#8a5a3a" stroke-width="6" stroke-linecap="round"/>${face(f.child, v === 'puudus' ? 'kurb' : 'roomus', 106, 72, 104)}`;
  return svg(
    `${wall()}
    ${tree(40, 196, 1.3)}${present(70, 210, 20, 16, '#c4473a', '#ffd36b')}
    ${mia}
    ${v === 'kaisid' || v === 'puudus' ? face(f.doctor, v === 'puudus' ? 'kurb' : 'roomus', 322, 100, 84) : ''}
    <g class="en-bob">${face(SANTA, 'roomus', ill ? 262 : 218, ill ? 72 : 62, 122)}</g>
    ${ill ? sofa(258, 160) : sofa(206, 210)}
    <path d="M${ill ? 262 : 218} 214 q-22 -14 -10 -40 q18 -8 30 4 q12 20 2 38 z" fill="#9c7148"/><path d="M${ill ? 252 : 208} 178 q12 6 26 0" stroke="#5d4030" stroke-width="3" fill="none"/>
    ${v === 'tava' ? `<g transform="translate(252 212)"><path d="M0 0 h16 v18 h10 q6 2 6 10 H0 Z M40 0 h16 v18 h10 q6 2 6 10 H40 Z" fill="#d9a632"/><path d="M0 4 h16 M40 4 h16" stroke="#8a641a" stroke-width="3"/></g>` : ''}
    ${says}`,
  );
}

/** 3. Maie jõululaupäev: saarel õe juures või üksi kodus. */
export function shotMaieXmas(v: string): string {
  if (v === 'saar')
    return svg(
      `${wall()}
      ${windowPane(156, 22, 92, 62, `<path d="M0 40 H92 V62 H0Z" fill="#2f4a66"/><path class="en-wave" d="M-40 46 q10 -5 20 0 t20 0 t20 0 t20 0 t20 0 t20 0" stroke="#6d8fae" stroke-width="1.6" fill="none"/><path d="M66 40 v-14 l4 -5 4 5 v14z" fill="#e9e4d8"/><circle class="hd-light" cx="70" cy="24" r="3"/>`)}
      ${face(MAIE, 'roomus', 52, 74, 122)}${face(SISTER, 'roomus', 232, 74, 122)}
      <path d="M10 194 H390 L404 240 H-4 Z" fill="#f7f1e3"/><path d="M10 194 H390" stroke="#4c705d" stroke-width="3"/>
      ${plate(60, 210, sausage(52, 207) + sausage(70, 209), 32)}${plate(140, 206, '<path d="M112 204 q28 -24 56 0z" fill="#d9c57a"/>', 34)}
      ${plate(222, 212, '<path d="M196 210 q4 -22 28 -22 q22 0 26 22 z" fill="#c4705a"/><path d="M200 204 q22 -10 46 0" stroke="#f0d2b8" stroke-width="3" fill="none"/>', 34)}
      ${plate(306, 206, sausage(296, 203) + sausage(314, 205), 32)}${plate(366, 214, '<circle cx="356" cy="210" r="6" fill="#c98d45"/><circle cx="368" cy="209" r="6" fill="#c98d45"/><circle cx="362" cy="204" r="6" fill="#dba55c"/>', 26)}
      ${plate(98, 228, '<path d="M78 226 q20 -14 40 0z" fill="#e9dfb8"/>', 28)}${plate(268, 230, '<path d="M248 228 q20 -14 40 0z" fill="#8a3f52"/>', 28)}
      ${candle(180, 214)}
      <g transform="translate(18 200) rotate(-12)"><rect width="30" height="6" rx="3" fill="#fff" stroke="#8fa3a6"/><rect x="2" y="2" width="13" height="2" fill="#d9473b"/></g>`,
    );
  return svg(
    `<rect width="${W}" height="${H}" fill="#5f6b62"/><rect y="176" width="${W}" height="64" fill="#4a5048"/>
    <circle cx="272" cy="190" r="170" fill="url(#hd-glow)"/>
    ${windowPane(36, 26, 84, 84, rain(84, 84))}
    <g transform="translate(316 44)"><rect width="46" height="56" rx="2" fill="#efe6d2" stroke="#8a6a45" stroke-width="4"/>${`<circle cx="16" cy="26" r="7" fill="#e9c9b2"/><circle cx="31" cy="26" r="7" fill="#e9c9b2"/><path d="M6 48 q10 -18 20 0 M21 48 q10 -18 20 0" fill="#7a5a8a"/>`}</g>
    ${face(MAIE, 'rahulik', 146, 66, 126)}
    <path d="M40 200 H360 L376 240 H24 Z" fill="#8a6a45"/><path d="M40 200 H360" stroke="#a8845a" stroke-width="3"/>
    ${plate(208, 218, sausage(208, 215), 30)}${candle(272, 218, 24)}
    <g transform="translate(296 196)"><rect width="13" height="28" rx="2" fill="#c4473a"/><rect y="-6" width="13" height="8" rx="2" fill="#8b8f94"/></g>
    <g transform="translate(92 198)"><path d="M0 12 h44 l4 14 h-52z" fill="#2f3a34"/><path d="M-4 12 q0 -12 14 -12 h24 q14 0 14 12 h-12 q-2 -5 -7 -5 h-14 q-5 0 -7 5z" fill="#3e4c45"/></g>`,
    '<radialGradient id="hd-glow"><stop offset="0" stop-color="#ffd98a" stop-opacity=".5"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>',
  );
}

/** 4. Mida pühad veel tõid. */
export function shotDoor(v: string, f: HolidayFaces): string {
  if (v === 'kyynal') {
    const cross = (x: number, y: number, k: number) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-3 0 V-44 H3 V0 Z M-15 -34 H15 V-28 H-15 Z" fill="#6b6157"/></g>`;
    const light = (x: number, y: number, big = false) => `<g><circle cx="${x}" cy="${y - 8}" r="${big ? 34 : 15}" fill="#ffb95a" opacity=".22"/><rect x="${x - (big ? 7 : 4)}" y="${y - (big ? 18 : 10)}" width="${big ? 14 : 8}" height="${big ? 18 : 10}" rx="2" fill="#c4473a"/><path class="hd-flame" d="M${x} ${y - (big ? 32 : 19)} q${big ? 6 : 3} ${big ? 8 : 5} 0 ${big ? 13 : 8} q-${big ? 6 : 3} -5 0 -${big ? 13 : 8}" fill="#ffd36b"/></g>`;
    return svg(
      `<rect width="${W}" height="${H}" fill="url(#in-night)"/>${stars(26, 90)}
      ${[[28, 160, 120], [92, 150, 84], [330, 156, 104], [382, 162, 130]].map(([x, y, h]) => `<path d="M${x} ${y - h} L${x - h * 0.17} ${y - h * 0.6} H${x - h * 0.1} L${x - h * 0.27} ${y - h * 0.3} H${x - h * 0.18} L${x - h * 0.36} ${y} H${x + h * 0.36} L${x + h * 0.18} ${y - h * 0.3} H${x + h * 0.27} L${x + h * 0.1} ${y - h * 0.6} H${x + h * 0.17} Z" fill="#17271f"/>`).join('')}
      <path d="M0 156 Q200 140 400 158 V240 H0 Z" fill="#2c332c"/>
      ${cross(70, 176, 0.8)}${cross(130, 170, 0.7)}${cross(270, 170, 0.75)}${cross(340, 178, 0.85)}${cross(196, 212, 1.7)}
      ${light(92, 180)}${light(148, 174)}${light(288, 174)}${light(362, 184)}${light(40, 192)}${light(228, 214, true)}`,
      skyNight,
    );
  }
  if (v === 'kinkekaart')
    return svg(
      `${wall()}${tree(118, 176, 1.75)}
      ${present(24, 214, 40, 30, '#5f8fc4', '#fff')}${present(72, 222, 30, 22, '#4c705d', '#ffd36b')}
      ${face(f.partner, 'rahulik', 254, 72, 142)}
      <g class="en-dropin" style="transform-box:fill-box;transform-origin:50% 50%"><rect x="124" y="156" width="136" height="70" rx="5" fill="${PINK}"/><path d="M124 160 L192 198 L260 160" fill="none" stroke="#ffd1ea" stroke-width="3"/><rect x="160" y="196" width="64" height="20" rx="10" fill="#fff"/><text x="192" y="210" text-anchor="middle" font-size="12" font-weight="900" fill="${PINK}">MegaSpa</text></g>`,
    );
  if (v === 'elve_uni' || v === 'elve_tige') {
    const nap = v === 'elve_uni';
    return svg(
      `${wall()}${windowPane(30, 26, 62, 66, rain(62, 66))}
      ${face(f.partner, nap ? 'arev' : 'rahulik', 36, 86, 104)}
      <g ${nap ? 'class="en-breathe" style="transform-box:fill-box;transform-origin:50% 100%"' : ''}><g ${nap ? 'transform="rotate(12 216 190)"' : ''}>${nap ? asleep(ELVE, 150, 60, 132) : face(ELVE, 'vihane', 150, 60, 132)}</g></g>
      ${face(f.doctor, nap ? 'arev' : 'rahulik', 288, 86, 104)}
      ${table(204)}${plate(216, 220, sausage(216, 217) + '<path d="M228 219 q12 -10 20 0z" fill="#d9c57a"/>', 34)}${plate(116, 222)}${plate(330, 222)}
      ${nap ? '<g fill="#fff" font-weight="900" font-family="inherit"><text class="en-fade" style="animation-delay:.8s" x="268" y="76" font-size="16">z</text><text class="en-fade" style="animation-delay:1.4s" x="280" y="60" font-size="21">z</text><text class="en-fade" style="animation-delay:2s" x="296" y="42" font-size="27">Z</text></g><path d="M250 196 l12 -26 M258 166 l-2 8 M262 168 l-3 8 M266 170 l-3 8" stroke="#8b949a" stroke-width="2.6" stroke-linecap="round"/>' : ''}`,
    );
  }
  if (v === 'moos')
    return svg(
      `<rect width="${W}" height="${H}" fill="#8b7a63"/><path d="M0 40H400M0 84H400M0 128H400M0 172H400" stroke="#77674f" stroke-width="2"/>
      <rect x="70" y="0" width="150" height="196" fill="#6b4a35"/><rect x="82" y="0" width="126" height="190" fill="#7f5a40"/><rect x="96" y="14" width="98" height="70" rx="2" fill="#6b4a35"/><circle cx="196" cy="116" r="6" fill="#e2c07a"/>
      <circle cx="145" cy="54" r="27" fill="none" stroke="#2f5a41" stroke-width="13"/><path d="M137 78 l8 8 8 -8 -4 16 h-8z" fill="#c4473a"/>${[0, 72, 144, 216, 288].map((a) => `<circle cx="${(145 + 27 * Math.cos((a * Math.PI) / 180)).toFixed(1)}" cy="${(54 + 27 * Math.sin((a * Math.PI) / 180)).toFixed(1)}" r="3.4" fill="#d9473b"/>`).join('')}
      <rect y="196" width="${W}" height="44" fill="#a39a8c"/><rect y="196" width="${W}" height="6" fill="#bdb5a6"/>
      <g class="en-bob"><path d="M262 132 h56 q10 4 10 16 v52 q0 10 -10 10 h-56 q-10 0 -10 -10 v-52 q0 -12 10 -16z" fill="#a32638"/><path d="M262 140 q-4 4 -4 12 v44" stroke="#d9707c" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M252 132 q38 -22 76 0 l5 12 q-9 5 -14 -1 q-7 7 -14 0 q-8 7 -15 0 q-8 7 -15 0 q-7 7 -14 0 q-7 6 -14 1 z" fill="#f4efe3"/><path d="M262 126 h56" stroke="#c4473a" stroke-width="4"/>
      <rect x="264" y="160" width="52" height="28" rx="2" fill="#fdf8ea"/><text x="290" y="179" text-anchor="middle" font-size="13" font-weight="800" font-style="italic" fill="#4a3a2c">Hilda</text></g>`,
    );
  // Võõras number esimese püha hommikul.
  return svg(
    `<rect width="${W}" height="${H}" fill="#e6d8bd"/><rect y="182" width="${W}" height="58" fill="#b98f61"/>
    ${tree(54, 188, 1.35)}
    ${face(f.doctor, 'rahulik', 226, 73, 142)}
    <g class="en-ring" style="transform-box:fill-box;transform-origin:50% 50%"><rect x="196" y="120" width="42" height="74" rx="7" fill="#22262c"/><rect x="200" y="127" width="34" height="56" rx="2" fill="#dff0e4"/><circle cx="217" cy="144" r="9" fill="#9fb3a6"/><text x="217" y="148.5" text-anchor="middle" font-size="13" font-weight="900" fill="#fff">?</text><circle cx="208" cy="172" r="5" fill="#d9473b"/><circle cx="226" cy="172" r="5" fill="#3f9a5c"/></g>
    ${bubble(108, 34, 92, t('art.theHam'), { tipX: 200, delay: 0.9, size: 12 })}`,
  );
}

// ---------- Aastavahetus ----------

/** Ilutulestik: kiired ühest punktist. */
function firework(x: number, y: number, r: number, c: string, delay: number): string {
  const rays = Array.from({ length: 12 }, (_, i) => {
    const a = (i * Math.PI) / 6;
    const k = i % 2 ? 0.72 : 1;
    return `<path d="M${(Math.cos(a) * r * 0.35).toFixed(1)} ${(Math.sin(a) * r * 0.35).toFixed(1)}L${(Math.cos(a) * r * k).toFixed(1)} ${(Math.sin(a) * r * k).toFixed(1)}"/>`;
  }).join('');
  return `<g transform="translate(${x} ${y})"><g class="hd-fire" style="animation-delay:${delay}s" stroke="${c}" stroke-width="${(r / 11).toFixed(1)}" stroke-linecap="round">${rays}</g></g>`;
}
const sky = (w: number, h: number, dim = false) => `<g ${dim ? 'opacity=".75"' : ''}>${firework(w * 0.28, h * 0.32, h * 0.24, '#ffd36b', 0.2)}${firework(w * 0.72, h * 0.28, h * 0.2, '#ff7fc0', 1.1)}${firework(w * 0.55, h * 0.62, h * 0.17, '#8fd0ff', 1.9)}</g>`;
const sparkler = (x: number, y: number) =>
  `<g><path d="M${x} ${y + 34} L${x} ${y}" stroke="#777" stroke-width="2.4" stroke-linecap="round"/><g class="hd-spark" style="transform-origin:${x}px ${y}px" stroke="#ffe08a" stroke-width="2" stroke-linecap="round">${Array.from({ length: 9 }, (_, i) => { const a = (i * 2 * Math.PI) / 9; return `<path d="M${(x + Math.cos(a) * 4).toFixed(1)} ${(y + Math.sin(a) * 4).toFixed(1)}L${(x + Math.cos(a) * 14).toFixed(1)} ${(y + Math.sin(a) * 14).toFixed(1)}"/>`; }).join('')}</g><circle cx="${x}" cy="${y}" r="4" fill="#fff6d0"/></g>`;

const bottleArt = (x: number, y: number, open: boolean) =>
  `<g transform="translate(${x} ${y})"><path d="M-11 0 V-36 Q-11 -48 -5 -54 V-72 H5 V-54 Q11 -48 11 -36 V0 Z" fill="#2f5a41"/><rect x="-11" y="-32" width="22" height="18" fill="#f3e6c6"/><path d="M-5 -72 h10 v14 h-10z" fill="#d9b04a"/>${open ? '<path class="en-fade" style="animation-delay:.3s" d="M-3 -76 q-10 -12 -16 -8 M0 -78 q0 -14 6 -18 M4 -76 q10 -8 16 -4" stroke="#fff6d0" stroke-width="3" fill="none" stroke-linecap="round"/>' : '<ellipse cx="0" cy="-74" rx="6" ry="4" fill="#d9b04a"/>'}</g>`;

/** 1. Maie šampanjapudel praksises. */
export function shotBottle(v: string, f: HolidayFaces): string {
  const glass = (x: number, y: number) => `<g transform="translate(${x} ${y})"><path d="M-7 -34 H7 L4 -14 Q0 -10 -4 -14 Z" fill="#fff" opacity=".5"/><path d="M-6 -27 H6 L4 -14 Q0 -10 -4 -14 Z" fill="#f4d777"/><path d="M0 -12 V-1 M-7 0 H7" stroke="#eef3f5" stroke-width="2.4" stroke-linecap="round"/><circle class="hd-light" cx="-1" cy="-20" r="1"/><circle class="hd-light" cx="2" cy="-24" r="1"/></g>`;
  if (v === 'lahti')
    return svg(
      `<rect width="${W}" height="${H}" fill="#a9c7b4"/><rect y="180" width="${W}" height="60" fill="#8fae9b"/>
      ${windowPane(160, 22, 84, 74, `<path d="M0 60 Q40 50 84 60 V74 H0Z" fill="#dfe8f0"/>${snow(8, 5)}`)}
      <g><path d="M36 22 h60 v40 h-60z" fill="#fdfdfb"/><text x="66" y="47" text-anchor="middle" font-size="16" font-weight="900" fill="#222">31.12</text><path d="M36 22 h60 v7 h-60z" fill="#c4473a"/></g>
      ${face(MAIE, 'roomus', 34, 70, 128)}${face(f.doctor, 'roomus', 242, 70, 128)}
      <path d="M8 200 H392 L404 240 H-4 Z" fill="#b3824f"/><path d="M8 200 H392" stroke="#8a5f38" stroke-width="3"/>
      ${bottleArt(200, 214, true)}${glass(138, 216)}${glass(264, 216)}${glass(306, 222)}`,
    );
  return svg(
    `<rect width="${W}" height="${H}" fill="#3c4a4a"/><rect y="190" width="${W}" height="50" fill="#2f3a3a"/>
    ${windowPane(276, 16, 80, 50, `${sky(80, 50, true)}`)}
    <path d="M20 78 H380 V94 H20 Z" fill="#8a6240"/><path d="M20 78 H380" stroke="#a87c52" stroke-width="4"/><rect x="32" y="94" width="12" height="112" fill="#6f4c30"/><rect x="356" y="94" width="12" height="112" fill="#6f4c30"/><rect x="248" y="94" width="96" height="84" fill="#7a5537"/><path d="M248 122h96M248 150h96" stroke="#5d3f27" stroke-width="2.5"/><circle cx="296" cy="108" r="3" fill="#d9b04a"/><circle cx="296" cy="136" r="3" fill="#d9b04a"/><circle cx="296" cy="164" r="3" fill="#d9b04a"/>
    <path d="M60 78 v-26 h44 v26z" fill="#5b6f7c"/><path d="M70 52 l-4 -26 M82 52 l2 -30 M94 52 l8 -24" stroke="#e8b54a" stroke-width="4" stroke-linecap="round"/>
    <ellipse cx="140" cy="212" rx="34" ry="6" fill="#00000050"/><g transform="translate(140 210) scale(1.35)">${bottleArt(0, 0, false)}<path d="M-6 -52 H6 L11 -46 L16 -34 M-4 -52 l-12 14" stroke="#c4473a" stroke-width="3.4" fill="none" stroke-linecap="round"/></g>`,
  );
}

/** 2. Kaart külmkapi uksel. */
export function shotPost(v: string): string {
  const own = v === 'oma';
  const card = own
    ? `<rect x="112" y="52" width="176" height="118" rx="4" fill="#fdf8ea" stroke="#d8cbb0" stroke-width="2"/><g transform="translate(125 62) scale(.5)">${practice(0, 0, 1, 'in-win-on')}</g>
      <text x="247" y="82" text-anchor="middle" font-size="20" font-weight="900" fill="#c4473a">2027</text>
      <text text-anchor="middle" font-weight="800" fill="#2f4a3e" font-size="${fit(t('art.stillHere'), 160, 13)}" x="200" y="142">${t('art.stillHere')}</text>
      <path class="en-sign" d="M222 158 q6 -14 10 0 q4 -10 8 0 q8 -8 12 0 q10 -6 22 -2" pathLength="100" stroke-dasharray="100" stroke="#2f6fb0" stroke-width="2.2" fill="none" stroke-linecap="round"/>`
    : `<rect x="112" y="52" width="176" height="118" rx="4" fill="${PINK}"/><rect x="118" y="58" width="164" height="106" rx="2" fill="none" stroke="#ffd1ea" stroke-width="2"/>
      <text x="200" y="98" text-anchor="middle" font-size="34" font-weight="900" fill="#fff">2027</text>
      <text text-anchor="middle" font-weight="800" fill="#fff" font-size="${fit(t('art.newDoctor'), 150, 13)}" x="200" y="124">${t('art.newDoctor')}</text>
      <rect x="148" y="136" width="104" height="18" rx="9" fill="#fff"/><text x="200" y="149" text-anchor="middle" font-size="${fit(t('art.mega'), 92, 11)}" font-weight="900" fill="${PINK}">${t('art.mega')}</text>`;
  return svg(
    `<rect width="${W}" height="${H}" fill="#d9c7a4"/><rect x="60" y="-10" width="280" height="270" rx="14" fill="#eef1f0" stroke="#c3cac8" stroke-width="3"/><rect x="312" y="60" width="9" height="90" rx="4" fill="#aab3b2"/>
    <path d="M60 206 H340" stroke="#c3cac8" stroke-width="4"/>
    <g transform="rotate(5 104 190)"><rect x="74" y="26" width="34" height="42" fill="#fff6a8"/><path d="M79 36h22M79 44h18M79 52h20" stroke="#a59a5a" stroke-width="2"/></g>
    <g class="en-dropin" style="transform-box:fill-box;transform-origin:50% 0">${card}<circle cx="200" cy="54" r="8" fill="${own ? '#4c705d' : '#b5156d'}"/><circle cx="197.5" cy="51.5" r="2.5" fill="#fff" opacity=".6"/></g>
    <g transform="translate(18 176)"><rect width="30" height="64" fill="#a87a52"/></g><g transform="translate(352 150)"><rect width="50" height="90" fill="#a87a52"/><rect y="-6" width="60" height="8" fill="#c99a62"/></g>`,
  );
}

/** 3. Südaöö kodus. */
export function shotNewYearHome(v: string, f: HolidayFaces): string {
  if (v === 'lahedane') {
    return svg(
      `<rect width="${W}" height="${H}" fill="url(#in-night)"/>${stars(24, 90)}${sky(W, 150)}
      <path d="M0 176 Q200 156 400 178 V240 H0Z" fill="#dfe8f0"/>${spruce(24, 186, 70)}${spruce(380, 188, 84)}
      ${face(wrapped(f.partner, '#3c6ea8'), 'roomus', 62, 92, 124)}${face(wrapped(f.doctor, '#4c705d'), 'roomus', 218, 92, 124)}${face(wrapped(f.child, '#c4473a'), 'roomus', 158, 128, 92)}
      ${sparkler(56, 150)}${sparkler(204, 118)}${sparkler(350, 150)}${snow(26, 11)}`,
      skyNight,
    );
  }
  if (v === 'tava')
    return svg(
      `<rect width="${W}" height="${H}" fill="#6d6a78"/><rect y="180" width="${W}" height="60" fill="#55525f"/>
      ${windowPane(140, 20, 120, 80, sky(120, 80))}
      <rect x="20" y="112" width="360" height="110" rx="26" fill="#4a705f"/><rect x="14" y="146" width="372" height="86" rx="22" fill="#5d8a78"/>
      <g transform="rotate(-78 120 160)">${asleep(f.child, 66, 92, 104)}</g>
      <path class="en-breathe" style="transform-box:fill-box;transform-origin:50% 100%" d="M158 154 Q230 118 330 152 Q354 164 350 214 H156 Z" fill="#c4705a"/><path d="M164 176 Q240 146 344 178 M160 198 Q240 172 350 200" stroke="#e8b54a" stroke-width="5" fill="none"/>
      <path d="M176 156 L206 122" stroke="#555" stroke-width="3" stroke-linecap="round"/><path d="M192 138 L206 122" stroke="#222" stroke-width="4.5" stroke-linecap="round"/><circle cx="177" cy="157" r="7" fill="${f.child.skin}"/>
      <g fill="#fff" font-weight="900"><text class="en-fade" style="animation-delay:.8s" x="70" y="104" font-size="15">z</text><text class="en-fade" style="animation-delay:1.5s" x="82" y="88" font-size="20">z</text><text class="en-fade" style="animation-delay:2.2s" x="98" y="68" font-size="26">Z</text></g>`,
    );
  if (v === 'haige')
    return svg(
      `<rect width="${W}" height="${H}" fill="#5b6478"/><rect y="186" width="${W}" height="54" fill="#454d5e"/>
      ${windowPane(146, 18, 108, 70, sky(108, 70))}
      ${face(f.partner, 'arev', 4, 84, 132)}${face(f.doctor, 'arev', 264, 84, 132)}
      <ellipse cx="200" cy="150" rx="66" ry="22" fill="#fff"/>${face(f.child, 'haige', 154, 88, 92)}
      <path d="M96 172 Q200 146 304 172 L318 240 H82 Z" fill="#5d8a78"/><path d="M92 194 Q200 168 308 194" stroke="#8fb6a4" stroke-width="6" fill="none"/>
      <g transform="translate(222 152) rotate(-18)"><rect width="52" height="8" rx="4" fill="#fff" stroke="#8fa3a6" stroke-width="1.2"/><rect class="hd-fever" x="3" y="2.5" width="36" height="3" fill="#d9473b"/></g>`,
    );
  const cold = v === 'kylm';
  const poor = v === 'nalg';
  const far = v === 'kauge';
  const pack = v === 'kohver';
  const hat = (l: Look, c: string) => (cold ? wrapped(l, c) : l);
  return svg(
    `${wall(cold)}
    ${windowPane(far ? 40 : 130, 20, far ? 150 : 140, 84, sky(far ? 150 : 140, 84))}
    ${face(hat(f.partner, '#3c6ea8'), pack || far || poor ? 'kurb' : 'rahulik', far ? 16 : 40, 80, 118)}
    ${pack ? '' : face(hat(f.child, '#c4473a'), cold ? 'roomus' : 'rahulik', far ? 108 : 156, 116, 88)}
    ${face(hat(f.doctor, '#4c705d'), cold ? 'rahulik' : 'kurb', far ? 272 : 244, far ? 102 : 80, 118)}
    ${cold ? `${breath(204, 150)}${breath(136, 142)}${firework(212, 60, 20, '#ffffff', 0.6)}${chill}` : ''}
    ${far ? `<path d="M0 204 H226 V240 H0Z" fill="#8a6240"/><path d="M0 204 H226" stroke="#a87c52" stroke-width="3"/>${plate(60, 216)}${plate(150, 216)}` : `<path d="M10 204 H390 L402 240 H-2 Z" fill="${poor ? '#f7f1e3' : '#8a6240'}"/><path d="M10 204 H390" stroke="${poor ? '#c4473a' : '#a87c52'}" stroke-width="3"/>`}
    ${poor ? `<path d="M150 200 H250 Q246 232 224 234 H176 Q154 232 150 200Z" fill="#dfe8ea" stroke="#b5c2c6" stroke-width="2"/><g fill="#eed98a" stroke="#cdb45a" stroke-width="1.2"><ellipse cx="172" cy="198" rx="13" ry="9"/><ellipse cx="196" cy="193" rx="14" ry="10"/><ellipse cx="222" cy="197" rx="14" ry="9"/><ellipse cx="208" cy="201" rx="12" ry="7"/></g>${plate(92, 220)}${plate(308, 220)}` : ''}
    ${pack ? suitcase(166, 226, 1.35) : ''}`,
  );
}

/** 4. Südaöö linnas: praksis ühel, uus filiaal teisel pool teed. */
export function shotMidnight(v: string): string {
  const logo = `<g class="hd-logo${v === 'ei' ? ' hd-out' : ''}" fill="none" stroke="${PINK}" stroke-width="6" stroke-linecap="round" stroke-dasharray=".1 9.5"><path d="M150 92 V30 L178 66 L206 30 V92"/><path d="M228 61 h40 M248 41 v40"/></g>`;
  return svg(
    `<rect width="${W}" height="${H}" fill="url(#in-night)"/>${stars(30, 110)}
    ${firework(62, 44, 24, '#ffd36b', 0.5)}${firework(334, 40, 26, '#ff7fc0', 1.3)}${firework(110, 78, 16, '#8fd0ff', 2.1)}
    ${logo}
    <path d="M0 196 Q200 184 400 196 V240 H0Z" fill="#dfe8f0"/><path d="M-10 222 H410" stroke="#7d8794" stroke-width="16"/><path d="M-10 222 H410" stroke="#fff" stroke-width="1.6" stroke-dasharray="10 12" opacity=".7"/>
    <g transform="translate(18 104)">${practice(0, 0, 0.82, 'in-win-dark')}<rect class="hd-lamp" x="${(96 * 0.82).toFixed(1)}" y="${(68 * 0.82).toFixed(1)}" width="18" height="16.4" rx="1"/><circle cx="${(107 * 0.82).toFixed(1)}" cy="${(78 * 0.82).toFixed(1)}" r="26" fill="#ffd98a" opacity=".18"/></g>
    ${megaHouse(244, 100, t('art.mega'))}
    ${v === 'kaalud' ? bubble(120, 112, 116, t('art.sameOffer'), { tipX: 108, delay: 1.8, size: 9.5, stroke: PINK }) : ''}
    ${snow(34, 9)}`,
    skyNight,
  );
}
