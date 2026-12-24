import { localeTag, t } from '../../i18n';
import type { GameState } from '../../state/gameState';
import type { Document } from '../types';
import type { PromiseId } from '../promises';
import { ARCS } from '../arcs';
import { resolveFates } from '../fates';

/** Tõend kuulamisel: konkreetne dokument või tunnistus, mille mängija on päevade jooksul kogunud. */
export interface EvidenceItem {
  id: string;
  title: string;
  desc: string;
  /** Lipp, mis annab selle tõendi (nt `toend:mrt` dokumendi kopeerimisest). */
  from: string;
  /**
   * Laual kopeeritav paber: mida MegaKliinik väidab ja millised paberi read (järjekorranumbrid) selle ümber lükkavad.
   * Mängija joonib ühe rea alla; vale rida teeb tõendi nõrgaks.
   */
  proof?: { claim: string; lines: number[] };
}

/**
 * Liitlane: nimega inimene (või selts), kes tuleb kuulamisele sinu eest rääkima ja vastab seal ühele väitele.
 * Iga liitlane tuleb välja teenida: `steps` on lipud, mis seda näitavad (peetud lubadus, ühine ettevõtmine), ja neist
 * peab olemas olema vähemalt `needed` (vaikimisi 1).
 */
export interface Witness {
  id: string;
  name: string;
  desc: string;
  steps: string[];
  needed?: number;
  /** Liitlane on kaotatud (nt sõna jäi pidamata): enam ta ei tule. */
  lost?: (s: Pick<GameState, 'flags'>) => boolean;
  /** Liitlane tuleb selle tingimuse järgi, mitte lippude järgi. */
  need?: (s: GameState) => boolean;
  /** Õhtul liitlaste aknas: mis talle loeb, kui oled temaga tuttav (`met`) ja päevani `until` on see veel võimalik. */
  hope?: { met?: string; until: number; way: (n: number, needed: number) => string };
}

/** Patsiendid, kelle lugu lõppes hästi (lõpu „Mis neist sai?" hea saatus; sinu enda laps ei loe). */
export function gratefulPatients(s: Pick<GameState, 'flags'>) {
  return resolveFates(s.flags).filter((f) => f.outcome.tone === 'good' && ARCS.some((a) => a.who === f.fate.who));
}
/** Nii mitu hea lõpuga patsienti tuleb Toompeale rõdule ja on üks tunnistaja. */
export const PATIENTS_NEEDED = 8;

/** Rõdul püsti tõusjad: kolm eesnime ja „veel N". */
export function patientNames(s: Pick<GameState, 'flags'>): string {
  const names = gratefulPatients(s).map((f) => f.fate.who.split(' ')[0]);
  const shown = names.slice(0, 3);
  if (names.length > 3) shown.push(t('hearing.wit.patsiendid.more', { n: names.length - 3 }));
  return new Intl.ListFormat(localeTag(), { type: 'conjunction' }).format(shown);
}

/**
 * Tunnistaja oma sõnad väite kohta (jutustus, mitte kõneleja sõnad). Puuduva paari korral kõlab väite `onRefuted`:
 * kui see nimetab üht kindlat rääkijat või paberit, peab igal teisel vastajal olema siin oma rida.
 */
export const WITNESS_REPLIES: Record<string, Record<string, () => string>> = {
  leida: { kontroll: () => t('hearing.wit.leida.kontroll') },
  blogi: { leida: () => t('hearing.wit.blogi.leida') },
  kertu: { kinkekaart: () => t('hearing.wit.kertu.kinkekaart') },
  maie: {
    angerjas: () => t('hearing.wit.maie.angerjas'),
    epideemia: () => t('hearing.wit.maie.epideemia'),
  },
  triin: { garantii: () => t('hearing.wit.triin.garantii') },
  tanel: {
    tipimesi: () => t('hearing.wit.tanel.tipimesi'),
    kvaliteet: () => t('hearing.wit.tanel.kvaliteet'),
    ohed: () => t('hearing.wit.tanel.ohed'),
  },
};
/** Rõdul tõusevad püsti nimelised patsiendid. */
const PATIENT_REPLIES = {
  jarjekord: 'hearing.wit.patsiendid.jarjekord',
  maal: 'hearing.wit.patsiendid.maal',
  kvaliteet: 'hearing.wit.patsiendid.kvaliteet',
  kysitlus: 'hearing.wit.patsiendid.kysitlus',
  kohvimasin: 'hearing.wit.patsiendid.kohvimasin',
  megavaktsiin: 'hearing.wit.patsiendid.megavaktsiin',
} as const;

/** Mida tunnistaja selle väite kohta ise ütleb; `undefined`, kui kõlab väite tavaline vastus. */
export const witnessReply = (id: string, claimId: string, s: Pick<GameState, 'flags'>): string | undefined =>
  id === 'patsiendid' ? (claimId in PATIENT_REPLIES ? t(PATIENT_REPLIES[claimId as keyof typeof PATIENT_REPLIES], { names: patientNames(s) }) : undefined) : WITNESS_REPLIES[id]?.[claimId]?.();

export const EVIDENCE: EvidenceItem[] = [
  { id: 'mrt', title: t('hearing.ev.mrt.title'), desc: t('hearing.ev.mrt.desc'), from: 'toend:mrt', proof: { claim: t('hearing.ev.mrt.claim'), lines: [4] } },
  { id: 'ennetus', title: t('hearing.ev.ennetus.title'), desc: t('hearing.ev.ennetus.desc'), from: 'toend:ennetus', proof: { claim: t('hearing.ev.ennetus.claim'), lines: [3] } },
  { id: 'apteek', title: t('hearing.ev.apteek.title'), desc: t('hearing.ev.apteek.desc'), from: 'toend:apteek', proof: { claim: t('hearing.ev.apteek.claim'), lines: [1] } },
  { id: 'kuusk', title: t('hearing.ev.kuusk.title'), desc: t('hearing.ev.kuusk.desc'), from: 'kuusk_raakis' },
  { id: 'sudapakett', title: t('hearing.ev.sudapakett.title'), desc: t('hearing.ev.sudapakett.desc'), from: 'toend:sudapakett', proof: { claim: t('hearing.ev.sudapakett.claim'), lines: [1] } },
  { id: 'spioon', title: t('hearing.ev.spioon.title'), desc: t('hearing.ev.spioon.desc'), from: 'spioon_nahtud' },
  { id: 'brosuur', title: t('hearing.ev.brosuur.title'), desc: t('hearing.ev.brosuur.desc'), from: 'mega_info' },
  { id: 'kysitlusleht', title: t('hearing.ev.kysitlusleht.title'), desc: t('hearing.ev.kysitlusleht.desc'), from: 'toend:kysitlusleht', proof: { claim: t('hearing.ev.kysitlusleht.claim'), lines: [1] } },
  { id: 'andmeparing', title: t('hearing.ev.andmeparing.title'), desc: t('hearing.ev.andmeparing.desc'), from: 'andmeparing_teatatud' },
  { id: 'voltsavaldus', title: t('hearing.ev.voltsavaldus.title'), desc: t('hearing.ev.voltsavaldus.desc'), from: 'toend:voltsavaldus', proof: { claim: t('hearing.ev.voltsavaldus.claim'), lines: [1, 2] } },
  { id: 'loosimine', title: t('hearing.ev.loosimine.title'), desc: t('hearing.ev.loosimine.desc'), from: 'toend:loosimine', proof: { claim: t('hearing.ev.loosimine.claim'), lines: [1] } },
  { id: 'megaapp', title: t('hearing.ev.megaapp.title'), desc: t('hearing.ev.megaapp.desc'), from: 'toend:megaapp', proof: { claim: t('hearing.ev.megaapp.claim'), lines: [3] } },
  { id: 'kpi', title: t('hearing.ev.kpi.title'), desc: t('hearing.ev.kpi.desc'), from: 'toend:kpi', proof: { claim: t('hearing.ev.kpi.claim'), lines: [0, 3] } },
  { id: 'ylekoormus', title: t('hearing.ev.ylekoormus.title'), desc: t('hearing.ev.ylekoormus.desc'), from: 'toend:ylekoormus', proof: { claim: t('hearing.ev.ylekoormus.claim'), lines: [3] } },
  { id: 'gripiplaan', title: t('hearing.ev.gripiplaan.title'), desc: t('hearing.ev.gripiplaan.desc'), from: 'toend:gripiplaan', proof: { claim: t('hearing.ev.gripiplaan.claim'), lines: [0] } },
  { id: 'vaktsiiniladu', title: t('hearing.ev.vaktsiiniladu.title'), desc: t('hearing.ev.vaktsiiniladu.desc'), from: 'toend:vaktsiiniladu' },
  { id: 'tihinnang', title: t('hearing.ev.tihinnang.title'), desc: t('hearing.ev.tihinnang.desc'), from: 'toend:tihinnang', proof: { claim: t('hearing.ev.tihinnang.claim'), lines: [2, 3] } },
  { id: 'tiprotokoll', title: t('hearing.ev.tiprotokoll.title'), desc: t('hearing.ev.tiprotokoll.desc'), from: 'toend:tiprotokoll', proof: { claim: t('hearing.ev.tiprotokoll.claim'), lines: [1] } },
  { id: 'auditiakt', title: t('hearing.ev.auditiakt.title'), desc: t('hearing.ev.auditiakt.desc'), from: 'audit_puhas' },
];

/** Paberi tõend (väide ja read), kui see paber on tõendiks kopeeritav. */
export const evidenceOf = (d: Pick<Document, 'evidenceId'>) => EVIDENCE.find((e) => e.from === `toend:${d.evidenceId}`);
/** Read, mis MegaKliiniku väite ümber lükkavad. */
export const proofLines = (d: Pick<Document, 'evidenceId' | 'proof'>): number[] => d.proof ?? evidenceOf(d)?.proof?.lines ?? [];
/** Lipp: tõend on kaustas, aga alla on joonitud vale rida. */
export const weakFlag = (id: string) => `nork:${id}`;

const kept = (id: PromiseId) => `lubadus:${id}:peetud`;
const broken = (id: PromiseId) => `lubadus:${id}:murtud`;
/** Leida müüs oma nimistu või on sinus pettunud. Kes laupäeval tema vastuvõtu ära tegi, sellele antakse üks murtud lubadus andeks. */
const leidaLost = ({ flags }: Pick<GameState, 'flags'>) =>
  flags.includes('leida_myys') || (['leida_toendid', 'leida_puhad', 'leida_kiri', 'leida_ohtu'] as const).filter((id) => flags.includes(broken(id))).length > (flags.includes('leida_laupaev') ? 1 : 0);

export const WITNESSES: Witness[] = [
  { id: 'leida', name: t('hearing.wit.leida.name'), desc: t('hearing.wit.leida.desc'), steps: [kept('leida_ohtu')], lost: leidaLost,
    hope: { met: 'leida_liitlane', until: 17, way: () => t('hearing.wit.leida.way') } },
  // Liitumine ja kaks ühist ettevõtmist.
  { id: 'selts', name: t('hearing.wit.selts.name'), desc: t('hearing.wit.selts.desc'), steps: ['selts_liige', 'seltsi_auditid', 'kiirretsept_teatatud', 'tugigrupp', 'andmeparing_teatatud'], needed: 3,
    hope: { met: 'selts_liige', until: 26, way: (n, needed) => t('hearing.wit.selts.way', { n, needed }) } },
  { id: 'blogi', name: t('hearing.wit.blogi.name'), desc: t('hearing.wit.blogi.desc'), steps: ['blogi', 'blogi_kass', 'apiblogi'], needed: 2,
    hope: { met: 'blogi', until: 14, way: (n, needed) => t('hearing.wit.blogi.way', { n, needed }) } },
  { id: 'kertu', name: t('hearing.wit.kertu.name'), desc: t('hearing.wit.kertu.desc'), steps: [kept('kertu_utlus')], lost: ({ flags }) => flags.includes(broken('kertu_utlus')),
    hope: { met: 'ajakirjanik_tuttav', until: 18, way: () => t('hearing.wit.kertu.way') } },
  { id: 'maie', name: t('hearing.wit.maie.name'), desc: t('hearing.wit.maie.desc'), steps: ['maie_tunnistab'],
    hope: { met: 'maie_palk', until: 26, way: () => t('hearing.wit.maie.way') } },
  { id: 'triin', name: t('hearing.wit.triin.name'), desc: t('hearing.wit.triin.desc'), steps: ['triin_tunnistab'], lost: ({ flags }) => flags.includes(broken('triin_abi')),
    hope: { met: 'triin_kaitse', until: 24, way: () => t('hearing.wit.triin.way') } },
  { id: 'tanel', name: t('hearing.wit.tanel.name'), desc: t('hearing.wit.tanel.desc'), steps: ['tanel_tunnistab'] },
  { id: 'patsiendid', name: t('hearing.wit.patsiendid.name'), desc: t('hearing.wit.patsiendid.desc'), steps: [], need: (s) => gratefulPatients(s).length >= PATIENTS_NEEDED,
    hope: { until: 30, way: () => t('hearing.wit.patsiendid.way') } },
];
