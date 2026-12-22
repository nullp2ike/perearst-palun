import type { Twist } from '../content/types';
import { NURSE } from './economy';

/**
 * Erilised päevad. Igaüks muudab ühte tuttavat asja laual:
 * - `elekter`: digilugu ei tööta kuni keskpäevani; patsiendi paberkaart tuleb arhiivist tuua (võtab aega).
 * - `ode_haige`: Maie on haige, päevaks on agentuuri asendusõde: ta ei tunne patsiente, uue aja andmine võtab
 *   kauem ning päev maksab rohkem ja väsitab rohkem.
 * - `kontroll`: Tervisekassa kontrollija istub toas: iga vastuvõtu viga maksab kohe trahvi ja tõstab auditiriski,
 *   puhas päev alandab seda.
 * - `resident`: arst-resident ütleb iga vastuvõtule tulnu kohta oma otsuse, umbes pooled on valed (content/resident.ts).
 */
export const TWIST = {
  /** Elekter tuleb tagasi kell 12:00 (mänguminut 240). */
  powerBackAt: 240,
  /** Paberkaardi toomine arhiivist (mänguminutid). */
  paperCard: 6,
  /** Asendusõe käes võtab ootesaalis istujale uue aja andmine nii mitu korda kauem (ta ei tunne broneerimist). */
  sickRescheduleFactor: 2,
  /** Agentuuri päevatasu lisaks Maie haigusrahale (eurodes). */
  agencyFee: 20,
  /** Päev ilma Maieta väsitab (sama palju kui agentuuri õega päevad pärast Maie lahkumist). */
  sickBurnout: NURSE.agencyBurnout,
  /** Kontrollija ees maksab iga vastuvõtu viga kohe nii palju (esimesed kaks ei ole tasuta). */
  inspectorFine: 20,
  /** …ja tõstab auditiriski. */
  inspectorRisk: 5,
  /** Päev ilma ühegi vastuvõtu veata: auditirisk langeb. */
  cleanAudit: -15,
  /** Resident: iga parandatud viga vähendab läbipõlemist (õpetamine annab jõudu), kuni `residentMax` korda. */
  residentCalm: -2,
  residentMax: 3,
  /** Iga kinnitatud residendi viga tõstab auditiriski: all on sinu nimi. */
  residentRisk: 4,
} as const;

export const TWISTS: Twist[] = ['elekter', 'ode_haige', 'kontroll', 'resident'];

/** Teemärgi ikoon. */
export const TWIST_ICON: Record<Twist, string> = { elekter: '⚡', ode_haige: '🤒', kontroll: '🕵️', resident: '🎓' };
