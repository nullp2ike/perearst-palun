import { HAIR, SKIN } from '../art/patient';
import type { Look } from './types';

/**
 * Arsti välimused, millest mängija valib uue mängu alguses (`GameState.doctor`). Mängu tekst ei ütle arsti sugu;
 * valik muudab ainult pilti (õhtul kodus, pusaga). Esimene on vaikimisi (ka vanad salvestused ja testija mängud).
 */
export const DOCTOR_LOOKS: Look[] = [
  { sex: 'N', age: 'kesk', skin: SKIN.hele, hair: HAIR.pruun, hairStyle: 'luhike', shirt: '#4f7a8c', outfit: 'kodu' },
  { sex: 'M', age: 'kesk', skin: SKIN.hele, hair: HAIR.pruun, hairStyle: 'luhike', shirt: '#6b7f4f', outfit: 'kodu' },
  { sex: 'N', age: 'noor', skin: SKIN.roosa, hair: HAIR.blond, hairStyle: 'pikk', shirt: '#8c5a6b', outfit: 'kodu' },
  { sex: 'M', age: 'kesk', skin: SKIN.keskmine, hair: HAIR.must, hairStyle: 'salk', shirt: '#5a5f7a', outfit: 'kodu', beard: true },
  { sex: 'N', age: 'kesk', skin: SKIN.keskmine, hair: HAIR.must, hairStyle: 'nutt', shirt: '#7a6a4f', outfit: 'kodu', glasses: true },
  { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.punane, hairStyle: 'kiilas', shirt: '#4f6b7a', outfit: 'kodu', glasses: true },
];

export const doctorLook = (i: number | undefined): Look => DOCTOR_LOOKS[i ?? 0] ?? DOCTOR_LOOKS[0];

/**
 * Partner Kai ja laps Mia õhtusel perepildil. Tekst ei ütle ka nende välimust: Kai on iga arsti kõrval teist nägu
 * (et pildil ei oleks kaks ühesugust inimest), Mia on arsti juuste ja nahaga.
 */
const PARTNER_LOOKS: Look[] = [
  { sex: 'M', age: 'kesk', skin: SKIN.hele, hair: HAIR.must, hairStyle: 'luhike', shirt: '#8a5f4a', outfit: 'kodu', beard: true },
  { sex: 'N', age: 'kesk', skin: SKIN.roosa, hair: HAIR.blond, hairStyle: 'pikk', shirt: '#8c5a6b', outfit: 'kodu' },
  { sex: 'M', age: 'noor', skin: SKIN.hele, hair: HAIR.pruun, hairStyle: 'luhike', shirt: '#4f6b7a', outfit: 'kodu', glasses: true },
  { sex: 'N', age: 'kesk', skin: SKIN.keskmine, hair: HAIR.must, hairStyle: 'pikk', shirt: '#7a4f6b', outfit: 'kodu' },
  { sex: 'M', age: 'kesk', skin: SKIN.hele, hair: HAIR.pruun, hairStyle: 'salk', shirt: '#4f7a6b', outfit: 'kodu', beard: true },
  { sex: 'N', age: 'kesk', skin: SKIN.hele, hair: HAIR.pruun, hairStyle: 'nutt', shirt: '#6b5a8c', outfit: 'kodu' },
];

export const partnerLook = (i: number | undefined): Look => PARTNER_LOOKS[i ?? 0] ?? PARTNER_LOOKS[0];

export function childLook(i: number | undefined, sick = false): Look {
  const d = doctorLook(i);
  return { sex: 'N', age: 'laps', skin: d.skin, hair: d.hair, hairStyle: 'nutt', shirt: '#d9894f', ...(sick ? { pale: true } : {}) };
}
