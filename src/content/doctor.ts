import { HAIR, SKIN } from '../art/patient';
import { DOCTOR_IDS, type DoctorId } from '../rules/doctors';
import { t } from '../i18n';
import type { Look } from './types';

/**
 * Arstide välimused samas järjekorras kui `DOCTOR_IDS` (`GameState.doctor`): igaühel oma riided, mis sobivad tema
 * iseloomuga (õhtul kodus on ta alles töölt tulnud riietega). Mängu tekst ei ütle arsti sugu. Esimene on vaikimisi
 * (ka testija mängud).
 */
export const DOCTOR_LOOKS: Look[] = [
  { sex: 'N', age: 'kesk', skin: SKIN.hele, hair: HAIR.pruun, hairStyle: 'luhike', shirt: '#a0637a', outfit: 'kampsun' },
  { sex: 'M', age: 'kesk', skin: SKIN.hele, hair: HAIR.pruun, hairStyle: 'luhike', shirt: '#3b62a0', outfit: 'sport' },
  { sex: 'N', age: 'noor', skin: SKIN.roosa, hair: HAIR.blond, hairStyle: 'pikk', shirt: '#fff8ea', outfit: 'triibud' },
  { sex: 'M', age: 'kesk', skin: SKIN.keskmine, hair: HAIR.must, hairStyle: 'salk', shirt: '#3f8a8c', outfit: 'valve', beard: true },
  { sex: 'N', age: 'kesk', skin: SKIN.keskmine, hair: HAIR.must, hairStyle: 'nutt', shirt: '#565f78', outfit: 'pintsak', glasses: true },
  { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.punane, hairStyle: 'kiilas', shirt: '#8a3f42', outfit: 'muster', glasses: true },
];

export interface DoctorInfo {
  id: DoctorId;
  look: Look;
  name: string;
  title: string;
  bio: string;
  perk: string;
  con: string;
  /** Kuidas arst avaneb; puudub = kohe valitav. */
  unlock?: string;
}

/** Vaikimisi nimed on mõlemas keeles samad; mängija võib nime muuta. */
const NAMES: Record<DoctorId, string> = { kuulaja: 'Karin Luik', kiire: 'Markus Toots', keeled: 'Eliise Haab', valve: 'Henrik Vaarik', audiitor: 'Nora Kaljula', kohalik: 'Jürgen Tiik' };

const UNLOCK: Partial<Record<DoctorId, string>> = {
  keeled: t('doctor.keeled.unlock'),
  valve: t('doctor.valve.unlock'),
  audiitor: t('doctor.audiitor.unlock'),
  kohalik: t('doctor.kohalik.unlock'),
};

export const DOCTORS: DoctorInfo[] = DOCTOR_IDS.map((id, i) => ({
  id,
  look: DOCTOR_LOOKS[i],
  name: NAMES[id],
  title: t(`doctor.${id}.title`),
  bio: t(`doctor.${id}.bio`),
  perk: t(`doctor.${id}.perk`),
  con: t(`doctor.${id}.con`),
  unlock: UNLOCK[id],
}));

export const doctorInfo = (id: DoctorId): DoctorInfo | undefined => DOCTORS.find((d) => d.id === id);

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
