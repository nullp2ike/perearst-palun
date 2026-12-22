// Perepilt õhtul kodus: arst, partner Kai ja laps Mia diivanil. Näod on samad portreed mis patsientidel
// (art/patient.ts), siin lihtsalt koos ühes toas. viewBox 0 0 400 300.
import type { Look, Mood } from '../content/types';
import { patientSvg } from './patient';

export interface FamilyPortrait {
  doctor: { look: Look; mood: Mood };
  partner: { look: Look; mood: Mood };
  child: { look: Look; mood: Mood };
  /** Kodu on külm: tuba on sinakas, aken jääs. */
  cold?: boolean;
  /** Miale võeti koer. */
  dog?: boolean;
}

/** Koer Kohuke diivani ees: üks kõrv püsti, teine lontis. */
const DOG = `<g transform="translate(300 206)">
  <path class="fam-tail" d="M74 74 q20 -8 16 -28" fill="none" stroke="#a9713f" stroke-width="9" stroke-linecap="round"/>
  <path d="M8 98 q-4 -46 34 -46 q40 0 38 46 z" fill="#c08850"/>
  <path d="M30 98 q-2 -28 12 -30 q14 2 12 30 z" fill="#f3e3c8"/>
  <path d="M20 18 l-4 -24 l20 12 z" fill="#8c5a2f"/>
  <ellipse cx="40" cy="28" rx="27" ry="25" fill="#c08850"/>
  <path d="M60 8 q20 4 14 32 q-12 0 -16 -14 z" fill="#8c5a2f"/>
  <ellipse cx="38" cy="38" rx="15" ry="12" fill="#f3e3c8"/>
  <circle cx="29" cy="23" r="3.6" fill="#2b2b2b"/><circle cx="49" cy="23" r="3.6" fill="#2b2b2b"/>
  <circle cx="30.2" cy="21.8" r="1.1" fill="#fff"/><circle cx="50.2" cy="21.8" r="1.1" fill="#fff"/>
  <ellipse cx="38" cy="33" rx="5" ry="3.6" fill="#2b2b2b"/>
  <path d="M34 44 q4 12 9 0 z" fill="#d9707a"/><path d="M29 41 q9 6 18 0" fill="none" stroke="#7a4b28" stroke-width="2" stroke-linecap="round"/>
  <path d="M22 54 q18 9 36 0" fill="none" stroke="#c9483a" stroke-width="6" stroke-linecap="round"/><circle cx="40" cy="62" r="4.5" fill="#f4c542"/>
</g>`;

/** Üks portree (viewBox 0 0 200 240) toa pildil kohal x, y laiusega w. */
function bust(p: { look: Look; mood: Mood }, x: number, y: number, w: number): string {
  return `<svg x="${x}" y="${y}" width="${w}" height="${(w * 240) / 200}" viewBox="0 0 200 240">${patientSvg(p.look, { mood: p.mood })}</svg>`;
}

export function familySvg(f: FamilyPortrait): string {
  const wall = f.cold ? '#cfd6d2' : '#ead9bd';
  const wallLo = f.cold ? '#b9c4c4' : '#dcc7a4';
  const sofa = f.cold ? '#5f7f86' : '#5d8a78';
  const sofaLo = f.cold ? '#4c6a72' : '#4a705f';
  const flakes = [
    [42, 44], [66, 70], [88, 38], [104, 82], [54, 96], [118, 56], [76, 108], [36, 78],
  ]
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8" fill="#fff" opacity=".85"/>`)
    .join('');
  // Akna jäälilled, kui toas on külm.
  const frost = f.cold
    ? `<path d="M26 122 q14 -26 30 -8 q10 -22 26 -4 q12 -18 26 0 q10 -12 20 2 v10 h-102 z" fill="#eaf4fb" opacity=".8"/>`
    : '';
  return `<svg class="family-art" viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <rect width="400" height="300" fill="${wall}"/>
    <rect y="196" width="400" height="104" fill="${wallLo}"/>
    ${f.cold ? '' : '<defs><radialGradient id="fam-glow"><stop offset="0" stop-color="#fff4cf" stop-opacity=".75"/><stop offset="1" stop-color="#fff4cf" stop-opacity="0"/></radialGradient></defs><circle cx="240" cy="50" r="170" fill="url(#fam-glow)"/>'}
    <!-- aken: talveõhtu -->
    <rect x="22" y="24" width="110" height="104" rx="4" fill="#fbf6ec"/>
    <rect x="28" y="30" width="98" height="92" fill="#24323d"/>
    <circle cx="104" cy="50" r="9" fill="#f4e9c4"/><circle cx="108" cy="47" r="8" fill="#24323d"/>
    ${flakes}${frost}
    <path d="M77 30 V122 M28 76 H126" stroke="#fbf6ec" stroke-width="5"/>
    <rect x="16" y="126" width="122" height="8" rx="3" fill="#fbf6ec"/>
    <!-- Mia joonistus: hobune, mis näeb välja nagu kass -->
    <g transform="rotate(4 322 66)">
      <rect x="282" y="34" width="80" height="64" rx="2" fill="#fffdf6" stroke="#b8875a" stroke-width="4"/>
      <ellipse cx="318" cy="72" rx="17" ry="10" fill="none" stroke="#c9483a" stroke-width="2.4"/>
      <circle cx="340" cy="60" r="8" fill="none" stroke="#c9483a" stroke-width="2.4"/>
      <path d="M334 54 l-1 -8 l6 5 M342 52 l4 -7 l2 8 M306 80 v10 M314 82 v10 M324 82 v10 M331 80 v10 M301 70 q-10 -4 -8 -14" fill="none" stroke="#c9483a" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M337 60 h.1 M343 60 h.1" stroke="#3a3a3a" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M288 92 q18 -5 68 0" stroke="#6f9a83" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    </g>
    <!-- diivan -->
    <rect x="-10" y="150" width="420" height="170" rx="34" fill="${sofaLo}"/>
    <rect x="-10" y="168" width="420" height="150" rx="30" fill="${sofa}"/>
    <path d="M200 172 V300" stroke="${sofaLo}" stroke-width="3" opacity=".6"/>
    ${bust(f.partner, 34, 92, 174)}
    ${bust(f.doctor, 192, 92, 174)}
    ${bust(f.child, 136, 158, 120)}
    ${f.dog ? DOG : ''}
    ${f.cold ? '<rect width="400" height="300" fill="#7fb0e0" opacity=".14"/>' : ''}
  </svg>`;
}
