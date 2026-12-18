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
