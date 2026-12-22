// Tervisekassa kontrollija (päev 18): istub toa nurgas, kaust süles. Sama joonistiil nagu patsientidel (art/patient.ts),
// ees on kaust ja pliiats; `.writing` paneb pliiatsi liikuma (style.css).
import { HAIR, patientSvg, SKIN } from './patient';
import type { Look } from '../content/types';

export const INSPECTOR_LOOK: Look = { sex: 'N', age: 'kesk', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'nutt', shirt: '#55606e', glasses: true };

const clipboard = `<svg class="insp-board" viewBox="0 0 200 240" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <g transform="rotate(-10 120 205)">
    <rect x="86" y="168" width="64" height="74" rx="5" fill="#8e6340"/>
    <rect x="92" y="176" width="52" height="62" rx="2" fill="#fbf7ec"/>
    <rect x="107" y="163" width="22" height="10" rx="3" fill="#9aa3ad"/>
    <g stroke="#b9b1a0" stroke-width="2.5" stroke-linecap="round">
      <line x1="98" y1="190" x2="138" y2="190"/><line x1="98" y1="200" x2="134" y2="200"/>
      <line x1="98" y1="210" x2="138" y2="210"/><line x1="98" y1="220" x2="126" y2="220"/>
    </g>
    <g class="insp-pen">
      <line x1="120" y1="214" x2="150" y2="186" stroke="#2c4a7a" stroke-width="5" stroke-linecap="round"/>
      <circle cx="152" cy="190" r="9" fill="${SKIN.hele}"/>
    </g>
  </g>
</svg>`;

/** Resident Ats (päev 11): sama nurk ja kaust, valge kittel. */
export const RESIDENT_LOOK: Look = { sex: 'M', age: 'noor', skin: SKIN.roosa, hair: HAIR.punane, hairStyle: 'salk', shirt: '#f3f6f7' };

export function residentSvg(): string {
  return `${patientSvg(RESIDENT_LOOK)}${clipboard}`;
}

export function inspectorSvg(): string {
  return `${patientSvg(INSPECTOR_LOOK)}${clipboard}`;
}
