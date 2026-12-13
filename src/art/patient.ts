import type { Look } from '../content/types';

/** Lame vektor-portree modulaarsetest osadest. viewBox 0 0 200 240. */
export function patientSvg(l: Look, opts: { small?: boolean } = {}): string {
  const skin = l.pale ? mix(l.skin, '#d8e0d0', 0.45) : l.skin;
  const hair = l.age === 'vana' ? mix(l.hair, '#d9d9d9', 0.7) : l.hair;
  const shoulders = `<path d="M20 240 Q24 175 100 168 Q176 175 180 240 Z" fill="${l.shirt}"/>
    <path d="M82 170 L100 196 L118 170" fill="none" stroke="${shade(l.shirt, -25)}" stroke-width="4"/>`;
  const neck = `<rect x="84" y="140" width="32" height="34" rx="8" fill="${shade(skin, -12)}"/>`;
  const headW = l.sex === 'M' ? 58 : 54;
  const head = `<ellipse cx="100" cy="104" rx="${headW}" ry="64" fill="${skin}"/>`;
  const ears = `<ellipse cx="${100 - headW}" cy="108" rx="9" ry="13" fill="${shade(skin, -8)}"/>
    <ellipse cx="${100 + headW}" cy="108" rx="9" ry="13" fill="${shade(skin, -8)}"/>`;

  let hairBack = '';
  let hairFront = '';
  switch (l.hairStyle) {
    case 'pikk':
      hairBack = `<path d="M38 100 Q30 190 62 200 L138 200 Q170 190 162 100 Z" fill="${hair}"/>`;
      hairFront = `<path d="M44 96 Q48 34 100 36 Q152 34 156 96 Q140 62 100 64 Q66 62 44 96 Z" fill="${hair}"/>`;
      break;
    case 'nutt':
      hairBack = `<circle cx="100" cy="34" r="22" fill="${hair}"/>`;
      hairFront = `<path d="M44 96 Q46 38 100 38 Q154 38 156 96 Q136 60 100 60 Q64 60 44 96 Z" fill="${hair}"/>`;
      break;
    case 'kiilas':
      hairFront = `<path d="M42 104 Q42 80 52 72 L56 112 Z" fill="${hair}"/><path d="M158 104 Q158 80 148 72 L144 112 Z" fill="${hair}"/>`;
      break;
    case 'salk':
      hairFront = `<path d="M42 92 Q50 30 108 34 Q160 40 158 92 Q150 66 120 60 Q130 80 96 78 Q70 66 42 92 Z" fill="${hair}"/>`;
      break;
    default:
      hairFront = `<path d="M42 92 Q46 36 100 36 Q154 36 158 92 Q148 58 100 58 Q52 58 42 92 Z" fill="${hair}"/>`;
  }

  const eyeY = 104;
  const child = l.age === 'laps';
  const eyeR = child ? 8 : 6;
  const eyes = `<ellipse cx="78" cy="${eyeY}" rx="${eyeR}" ry="${l.age === 'vana' ? 4 : eyeR}" fill="#2a2a2a"/>
    <ellipse cx="122" cy="${eyeY}" rx="${eyeR}" ry="${l.age === 'vana' ? 4 : eyeR}" fill="#2a2a2a"/>
    ${child ? `<circle cx="${80}" cy="${eyeY - 2}" r="2.5" fill="#fff"/><circle cx="${124}" cy="${eyeY - 2}" r="2.5" fill="#fff"/>` : ''}
    <path d="M66 ${eyeY - 14} Q78 ${eyeY - 20} 90 ${eyeY - 14}" stroke="${shade(hair, -20)}" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M110 ${eyeY - 14} Q122 ${eyeY - 20} 134 ${eyeY - 14}" stroke="${shade(hair, -20)}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  const wrinkles =
    l.age === 'vana'
      ? `<path d="M60 ${eyeY + 2} l-8 4 M140 ${eyeY + 2} l8 4 M84 70 q16 -5 32 0" stroke="${shade(skin, -30)}" stroke-width="2" fill="none"/>`
      : '';
  // Lapsel roosad põsed, teismelisel paar vistrikku.
  const cheeks = child
    ? `<circle cx="64" cy="128" r="10" fill="#f08a8a" opacity="0.45"/><circle cx="136" cy="128" r="10" fill="#f08a8a" opacity="0.45"/>`
    : l.age === 'teismeline'
      ? `<circle cx="66" cy="126" r="2.5" fill="${shade(skin, -40)}"/><circle cx="132" cy="132" r="2" fill="${shade(skin, -40)}"/><circle cx="118" cy="74" r="2" fill="${shade(skin, -40)}"/>`
      : '';
  const nose = `<path d="M100 108 Q94 128 100 132 Q106 132 108 128" stroke="${shade(skin, -30)}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  const mouth = l.pale
    ? `<path d="M86 148 Q100 142 114 148" stroke="#7a4a4a" stroke-width="4" fill="none" stroke-linecap="round"/>`
    : `<path d="M86 144 Q100 154 114 144" stroke="#7a4a4a" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  const sweat = l.pale
    ? `<path d="M146 78 q5 9 0 13 q-5 -4 0 -13" fill="#a8d4f0"/><path d="M58 84 q4 7 0 10 q-4 -3 0 -10" fill="#a8d4f0"/>`
    : '';
  const beard = l.beard && !child
    ? `<path d="M50 120 Q56 180 100 182 Q144 180 150 120 Q140 150 100 156 Q60 150 50 120 Z" fill="${hair}"/>`
    : '';
  const glasses = l.glasses
    ? `<g stroke="#333" stroke-width="3" fill="rgba(255,255,255,0.15)"><circle cx="78" cy="${eyeY}" r="15"/><circle cx="122" cy="${eyeY}" r="15"/><path d="M93 ${eyeY} h14"/></g>`
    : '';
  const hat = l.hat
    ? `<path d="M40 82 Q44 24 100 22 Q156 24 160 82 Z" fill="${l.hat}"/><rect x="36" y="74" width="128" height="14" rx="6" fill="${shade(l.hat, -20)}"/><circle cx="100" cy="20" r="10" fill="${shade(l.hat, 25)}"/>`
    : '';

  const size = opts.small ? 'width="100%" height="100%"' : 'width="100%" height="100%"';
  // Laps ja teismeline on väiksemad: kogu kuju skaleeritakse alumise serva keskelt.
  const scale = child ? 0.74 : l.age === 'teismeline' ? 0.9 : 1;
  const figure = `${hairBack}${shoulders}${neck}${ears}${head}${wrinkles}${cheeks}${eyes}${nose}${beard}${mouth}${sweat}${glasses}${l.hat ? hat : hairFront}`;
  return `<svg viewBox="0 0 200 240" ${size} xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    ${scale === 1 ? figure : `<g transform="translate(100 240) scale(${scale}) translate(-100 -240)">${figure}</g>`}
  </svg>`;
}

function hexToRgb(h: string): [number, number, number] {
  const n = parseInt(h.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function rgbToHex(r: number, g: number, b: number): string {
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return `#${c(r)}${c(g)}${c(b)}`;
}
export function shade(h: string, amt: number): string {
  const [r, g, b] = hexToRgb(h);
  return rgbToHex(r + amt, g + amt, b + amt);
}
export function mix(a: string, b: string, t: number): string {
  const [r1, g1, b1] = hexToRgb(a);
  const [r2, g2, b2] = hexToRgb(b);
  return rgbToHex(r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t);
}

/** Valmis-värvid sisu kirjutamiseks. */
export const SKIN = { hele: '#f2d3b8', roosa: '#eec1a4', keskmine: '#d9a77f', tume: '#8d5a3b' };
export const HAIR = { blond: '#d8b86a', pruun: '#6b4a2e', must: '#2b2420', punane: '#a8502a', hall: '#9a9a9a' };
