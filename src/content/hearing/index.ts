import { t } from '../../i18n';
import { HAIR, SKIN } from '../../art/patient';
import type { Look } from '../types';

export type SpeakerId = 'esimees' | 'mega' | 'saadik' | 'nounik' | 'maa';

export interface Speaker {
  id: SpeakerId;
  name: string;
  role: string;
  look: Look;
}

/**
 * Väide kuulamisel. Tavaline väide lükatakse ümber tõendi (`refutedBy`) või tunnistajaga (`witnesses`) ja toob `swing` häält.
 * Rünnak (`attack`) on suunatud mängija vastu: ümber lükata ei saa, aga tunnistaja võib selle maha võtta; muidu kaotab `swing` häält.
 * MegaKliiniku vastukäik (`counter`) tuleb kuulamise lõpus kõigile: tõend või tunnistaja tõrjub selle, vastamata võtab `swing` häält.
 */
export interface Claim {
  id: string;
  speaker: SpeakerId;
  /** Lühike silt hääletustabelisse. */
  label: string;
  text: string;
  refutedBy: string[];
  witnesses: string[];
  swing: number;
  /** Mida kõneleja ütleb, kui väide lükati ümber / tunnistaja vastas. */
  onRefuted: string;
  /** Mida kõneleja ütleb, kui mängija vaikis. */
  onSilent: string;
  /** Vastused (`onRefuted`, `onSilent`) on jutustus, mitte kõneleja sõnad: neid ei näidata kõneleja nimega. */
  narrated?: true;
  attack?: boolean;
  counter?: boolean;
  /** Väide tuleb ainult siis, kui lipp on seatud / auditirisk on vähemalt nii suur. */
  ifFlag?: string;
  /** Väide jääb ära, kui see lipp on seatud. */
  ifNotFlag?: string;
  ifAuditRisk?: number;
  /** Väide tuleb ka siis, kui see lipp on seatud (muudest tingimustest sõltumata). */
  orFlag?: string;
}

export const SPEAKERS: Speaker[] = [
  { id: 'esimees', name: t('hearing.sp.esimees.name'), role: t('hearing.sp.esimees.role'), look: { sex: 'N', age: 'kesk', skin: SKIN.hele, hair: HAIR.pruun, hairStyle: 'nutt', shirt: '#30475e', glasses: true } },
  { id: 'mega', name: t('hearing.sp.mega.name'), role: t('hearing.sp.mega.role'), look: { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.must, hairStyle: 'luhike', shirt: '#e0218a' } },
  { id: 'saadik', name: t('hearing.sp.saadik.name'), role: t('hearing.sp.saadik.role'), look: { sex: 'M', age: 'vana', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'kiilas', shirt: '#1f2a44' } },
  { id: 'nounik', name: t('hearing.sp.nounik.name'), role: t('hearing.sp.nounik.role'), look: { sex: 'N', age: 'noor', skin: SKIN.keskmine, hair: HAIR.blond, hairStyle: 'pikk', shirt: '#6b7b8c' } },
  { id: 'maa', name: t('hearing.sp.maa.name'), role: t('hearing.sp.maa.role'), look: { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.blond, hairStyle: 'luhike', shirt: '#4f6d3a', beard: true } },
];

export const CLAIMS: Claim[] = [
  {
    id: 'jarjekord', speaker: 'mega', label: t('hearing.cl.jarjekord.label'), text: t('hearing.cl.jarjekord.text'),
    refutedBy: ['mrt'], witnesses: ['kertu', 'patsiendid'], swing: 2,
    onRefuted: t('hearing.cl.jarjekord.refuted'), onSilent: t('hearing.cl.jarjekord.silent'),
  },
  {
    id: 'raha', speaker: 'nounik', label: t('hearing.cl.raha.label'), text: t('hearing.cl.raha.text'),
    refutedBy: ['ennetus', 'sudapakett', 'brosuur'], witnesses: ['selts'], swing: 2,
    onRefuted: t('hearing.cl.raha.refuted'), onSilent: t('hearing.cl.raha.silent'),
  },
  {
    id: 'apteek', speaker: 'saadik', label: t('hearing.cl.apteek.label'), text: t('hearing.cl.apteek.text'),
    refutedBy: ['apteek', 'vaktsiiniladu'], witnesses: [], swing: 3,
    onRefuted: t('hearing.cl.apteek.refuted'), onSilent: t('hearing.cl.apteek.silent'),
  },
  {
    id: 'vanad', speaker: 'mega', label: t('hearing.cl.vanad.label'), text: t('hearing.cl.vanad.text'),
    refutedBy: ['kuusk'], witnesses: ['leida'], swing: 3,
    onRefuted: t('hearing.cl.vanad.refuted'), onSilent: t('hearing.cl.vanad.silent'),
  },
  {
    id: 'luure', speaker: 'mega', label: t('hearing.cl.luure.label'), text: t('hearing.cl.luure.text'),
    refutedBy: ['spioon', 'kysitlusleht', 'andmeparing'], witnesses: ['kertu'], swing: 2,
    onRefuted: t('hearing.cl.luure.refuted'), onSilent: t('hearing.cl.luure.silent'),
  },
  {
    id: 'maal', speaker: 'maa', label: t('hearing.cl.maal.label'), text: t('hearing.cl.maal.text'),
    refutedBy: [], witnesses: ['leida', 'blogi', 'patsiendid'], swing: 2,
    onRefuted: t('hearing.cl.maal.refuted'), onSilent: t('hearing.cl.maal.silent'),
  },
  {
    id: 'angerjas', speaker: 'saadik', label: t('hearing.cl.angerjas.label'), text: t('hearing.cl.angerjas.text'),
    refutedBy: [], witnesses: ['selts', 'maie'], swing: 5, attack: true, ifFlag: 'jaanus_angerjas',
    onRefuted: t('hearing.cl.angerjas.refuted'), onSilent: t('hearing.cl.angerjas.silent'),
  },
  {
    id: 'audit', speaker: 'nounik', label: t('hearing.cl.audit.label'), text: t('hearing.cl.audit.text'),
    refutedBy: [], witnesses: ['selts', 'blogi'], swing: 4, attack: true, ifAuditRisk: 50, orFlag: 'audit_leiti',
    onRefuted: t('hearing.cl.audit.refuted'), onSilent: t('hearing.cl.audit.silent'),
  },
  {
    id: 'kontroll', speaker: 'nounik', label: t('hearing.cl.kontroll.label'), text: t('hearing.cl.kontroll.text'),
    refutedBy: ['auditiakt'], witnesses: ['leida'], swing: 2, ifFlag: 'auditeeritud',
    onRefuted: t('hearing.cl.kontroll.refuted'), onSilent: t('hearing.cl.kontroll.silent'),
  },
  {
    id: 'kinkekaart', narrated: true, speaker: 'mega', label: t('hearing.cl.kinkekaart.label'), text: t('hearing.cl.kinkekaart.text'),
    refutedBy: [], witnesses: ['selts', 'kertu'], swing: 4, attack: true, ifFlag: 'mega_kinkekaart',
    onRefuted: t('hearing.cl.kinkekaart.refuted'), onSilent: t('hearing.cl.kinkekaart.silent'),
  },
  {
    id: 'vabatahtlik', narrated: true, speaker: 'mega', label: t('hearing.cl.vabatahtlik.label'), text: t('hearing.cl.vabatahtlik.text'),
    refutedBy: ['voltsavaldus', 'loosimine'], witnesses: ['kertu'], swing: 3,
    onRefuted: t('hearing.cl.vabatahtlik.refuted'), onSilent: t('hearing.cl.vabatahtlik.silent'),
  },
  {
    id: 'digi', narrated: true, speaker: 'nounik', label: t('hearing.cl.digi.label'), text: t('hearing.cl.digi.text'),
    refutedBy: ['megaapp'], witnesses: ['blogi'], swing: 2,
    onRefuted: t('hearing.cl.digi.refuted'), onSilent: t('hearing.cl.digi.silent'),
  },
  {
    id: 'ti', narrated: true, speaker: 'mega', label: t('hearing.cl.ti.label'), text: t('hearing.cl.ti.text'),
    refutedBy: ['tiprotokoll', 'tihinnang'], witnesses: ['tanel'], swing: 2,
    onRefuted: t('hearing.cl.ti.refuted'), onSilent: t('hearing.cl.ti.silent'),
  },
  {
    id: 'tipimesi', narrated: true, speaker: 'nounik', label: t('hearing.cl.tipimesi.label'), text: t('hearing.cl.tipimesi.text'),
    refutedBy: [], witnesses: ['selts', 'tanel'], swing: 3, attack: true, ifFlag: 'ti_pimesi',
    onRefuted: t('hearing.cl.tipimesi.refuted'), onSilent: t('hearing.cl.tipimesi.silent'),
  },
  {
    id: 'kvaliteet', narrated: true, speaker: 'mega', label: t('hearing.cl.kvaliteet.label'), text: t('hearing.cl.kvaliteet.text'),
    refutedBy: ['kpi'], witnesses: ['tanel', 'patsiendid'], swing: 2,
    onRefuted: t('hearing.cl.kvaliteet.refuted'), onSilent: t('hearing.cl.kvaliteet.silent'),
  },
  {
    id: 'kohvimasin', narrated: true, speaker: 'mega', label: t('hearing.cl.kohvimasin.label'), text: t('hearing.cl.kohvimasin.text'),
    refutedBy: [], witnesses: ['maie', 'patsiendid'], swing: 3, attack: true, ifFlag: 'mega_kohvimasin',
    onRefuted: t('hearing.cl.kohvimasin.refuted'), onSilent: t('hearing.cl.kohvimasin.silent'),
  },
  {
    id: 'leida', narrated: true, speaker: 'mega', label: t('hearing.cl.leida.label'), text: t('hearing.cl.leida.text'),
    refutedBy: [], witnesses: ['selts', 'blogi'], swing: 4, attack: true, ifFlag: 'leida_myys',
    onRefuted: t('hearing.cl.leida.refuted'), onSilent: t('hearing.cl.leida.silent'),
  },
  {
    id: 'sona', narrated: true, speaker: 'mega', label: t('hearing.cl.sona.label'), text: t('hearing.cl.sona.text'),
    refutedBy: [], witnesses: [], swing: 4, attack: true, ifFlag: 'sona_murtud',
    onRefuted: t('hearing.cl.sona.refuted'), onSilent: t('hearing.cl.sona.silent'),
  },
  {
    id: 'kaalumine', speaker: 'mega', label: t('hearing.cl.kaalumine.label'), text: t('hearing.cl.kaalumine.text'),
    refutedBy: [], witnesses: [], swing: 3, attack: true, ifFlag: 'loobumine_kaalumisel', ifNotFlag: 'keeldus_loobumast',
    onRefuted: t('hearing.cl.kaalumine.refuted'), onSilent: t('hearing.cl.kaalumine.silent'),
  },
  {
    id: 'ymbrik', narrated: true, speaker: 'mega', label: t('hearing.cl.ymbrik.label'), text: t('hearing.cl.ymbrik.text'),
    refutedBy: [], witnesses: [], swing: 5, attack: true, ifFlag: 'kart_ymbrik',
    onRefuted: t('hearing.cl.ymbrik.refuted'), onSilent: t('hearing.cl.ymbrik.silent'),
  },
  {
    id: 'personal', narrated: true, speaker: 'nounik', label: t('hearing.cl.personal.label'), text: t('hearing.cl.personal.text'),
    refutedBy: ['ylekoormus'], witnesses: ['maie', 'triin'], swing: 2,
    onRefuted: t('hearing.cl.personal.refuted'), onSilent: t('hearing.cl.personal.silent'),
  },
  {
    id: 'epideemia', narrated: true, speaker: 'nounik', label: t('hearing.cl.epideemia.label'), text: t('hearing.cl.epideemia.text'),
    refutedBy: ['gripiplaan'], witnesses: ['triin', 'maie'], swing: 3,
    onRefuted: t('hearing.cl.epideemia.refuted'), onSilent: t('hearing.cl.epideemia.silent'),
  },
  {
    id: 'vaktsiin', narrated: true, speaker: 'mega', label: t('hearing.cl.vaktsiin.label'), text: t('hearing.cl.vaktsiin.text'),
    refutedBy: ['vaktsiiniladu'], witnesses: ['kertu'], swing: 2,
    onRefuted: t('hearing.cl.vaktsiin.refuted'), onSilent: t('hearing.cl.vaktsiin.silent'),
  },
  {
    id: 'megavaktsiin', narrated: true, speaker: 'saadik', label: t('hearing.cl.megavaktsiin.label'), text: t('hearing.cl.megavaktsiin.text'),
    refutedBy: [], witnesses: ['maie', 'patsiendid'], swing: 3, attack: true, ifFlag: 'vaktsiin_megalt',
    onRefuted: t('hearing.cl.megavaktsiin.refuted'), onSilent: t('hearing.cl.megavaktsiin.silent'),
  },
  {
    id: 'ohed', narrated: true, speaker: 'mega', label: t('hearing.cl.ohed.label'), text: t('hearing.cl.ohed.text'),
    refutedBy: ['ylekoormus'], witnesses: ['triin', 'tanel'], swing: 2,
    onRefuted: t('hearing.cl.ohed.refuted'), onSilent: t('hearing.cl.ohed.silent'),
  },
  // MegaKliiniku vastukäigud: kõigile, viimasena. Vastamata võtavad hääli; tõrjumiseks tuleb mõni tunnistaja alles hoida.
  {
    id: 'kysitlus', narrated: true, speaker: 'mega', label: t('hearing.cl.kysitlus.label'), text: t('hearing.cl.kysitlus.text'),
    refutedBy: ['andmeparing'], witnesses: ['kertu', 'blogi', 'patsiendid'], swing: 5, counter: true,
    onRefuted: t('hearing.cl.kysitlus.refuted'), onSilent: t('hearing.cl.kysitlus.silent'),
  },
  {
    id: 'garantii', narrated: true, speaker: 'mega', label: t('hearing.cl.garantii.label'), text: t('hearing.cl.garantii.text'),
    refutedBy: ['kuusk', 'gripiplaan'], witnesses: ['leida', 'triin'], swing: 5, counter: true,
    onRefuted: t('hearing.cl.garantii.refuted'), onSilent: t('hearing.cl.garantii.silent'),
  },
];

/** Sellele väitele ei saa keegi ega miski vastata (murtud sõna, kaalutud müük, sularaha): mängijale öeldakse seda kohe, et ta tunnistajaid ei raiskaks. */
export const unanswerable = (c: Claim) => !c.refutedBy.length && !c.witnesses.length;

export function speaker(id: SpeakerId): Speaker {
  return SPEAKERS.find((s) => s.id === id)!;
}
