import type { Tool, Twist } from '../content/types';
import { NURSE } from './economy';

/**
 * Erilised päevad. Igaüks muudab ühte tuttavat asja laual:
 * - `elekter`: digilugu ei tööta kuni keskpäevani; patsiendi paberkaart tuleb arhiivist tuua (võtab aega).
 * - `ode_haige`: Maie on haige, päevaks on agentuuri asendusõde: ta ei tunne patsiente, uue aja andmine ja
 *   mõõtmised võtavad kauem ning päev maksab rohkem ja väsitab rohkem.
 * - `kontroll`: Tervisekassa kontrollija istub toas: iga vastuvõtu viga maksab kohe trahvi ja tõstab auditiriski,
 *   puhas päev alandab seda.
 */
export const TWIST = {
  /** Elekter tuleb tagasi kell 12:00 (mänguminut 240). */
  powerBackAt: 240,
  /** Paberkaardi toomine arhiivist (mänguminutid). */
  paperCard: 6,
  /** Asendusõega võtab iga uue aja andmine ja ilma ajata tulija otsus nii mitu korda kauem. */
  sickTriageFactor: 2,
  /** …ja õe tavalised mõõtmised (vt `SICK_TOOLS`) nii mitu minutit kauem (arst teeb ise). */
  sickToolExtra: 1,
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
} as const;

/** Mõõtmised, mida tavaliselt teeb õde (vererõhk ja palavik): haige õe päeval võtavad need arstil kauem. */
export const SICK_TOOLS: Tool[] = ['vererohk', 'kraadiklaas'];

export const TWISTS: Twist[] = ['elekter', 'ode_haige', 'kontroll'];

/** Teemärgi ikoon. */
export const TWIST_ICON: Record<Twist, string> = { elekter: '⚡', ode_haige: '🤒', kontroll: '🕵️' };
