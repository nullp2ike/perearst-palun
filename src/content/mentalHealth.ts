import { t, type TKey } from '../i18n';

/**
 * Vaimse tervise teatmik: mängija loeb pärast otsust, mis haigusega oli tegu ja kust päriselt abi saab.
 * Lingid ja numbrid on päris: kontrollitud allikatest (vt docs/CONTENT.md „Vaimne tervis"). Muuda neid ainult
 * pärast allika uuesti kontrollimist ja uuenda `CHECKED`.
 */
export const CHECKED = '2026-12-17';

export type ConditionId =
  | 'depressioon'
  | 'labipolemine'
  | 'arevus'
  | 'sunnitusjargne'
  | 'soomishaire'
  | 'enesevigastamine'
  | 'suitsiid'
  | 'psuhhoos'
  | 'soltuvus'
  | 'dementsus'
  | 'uksildus';

export interface InfoLink {
  url: string;
  label: string;
}

export interface Condition {
  id: ConditionId;
  title: string;
  /** Mis see on (1–2 lauset). */
  what: string;
  /** Millest märgata. */
  signs: string;
  /** Kuidas abi saada. */
  help: string;
  links: InfoLink[];
}

const PEAASI = 'https://peaasi.ee';
const link = (url: string, label: TKey): InfoLink => ({ url, label: t(label) });

const card = (id: ConditionId, links: InfoLink[]): Condition => ({
  id,
  title: t(`mh.${id}.title` as TKey),
  what: t(`mh.${id}.what` as TKey),
  signs: t(`mh.${id}.signs` as TKey),
  help: t(`mh.${id}.help` as TKey),
  links,
});

export const CONDITIONS: Record<ConditionId, Condition> = {
  depressioon: card('depressioon', [
    link(`${PEAASI}/depressioon/`, 'mh.link.depressioon'),
    link(`${PEAASI}/depressioonitest/`, 'mh.link.depressioonitest'),
  ]),
  labipolemine: card('labipolemine', [link(`${PEAASI}/toostress-ja-labipolemine/`, 'mh.link.labipolemine')]),
  arevus: card('arevus', [
    link(`${PEAASI}/arevushaired/`, 'mh.link.arevus'),
    link(`${PEAASI}/kui-arevus-hairima-hakkab/`, 'mh.link.arevus2'),
  ]),
  sunnitusjargne: card('sunnitusjargne', [link(`${PEAASI}/sunnitusjargne-depressioon/`, 'mh.link.sunnitusjargne')]),
  soomishaire: card('soomishaire', [
    link(`${PEAASI}/soomishaired/`, 'mh.link.soomishaire'),
    link(`${PEAASI}/testi-oma-soomiskaitumist/`, 'mh.link.soomistest'),
  ]),
  enesevigastamine: card('enesevigastamine', [
    link(`${PEAASI}/enesevigastamine-ja-selle-pohjused/`, 'mh.link.enesevigastamine'),
    link('https://www.lasteabi.ee/', 'mh.link.lasteabi'),
  ]),
  suitsiid: card('suitsiid', [
    link(`${PEAASI}/suitsiid/`, 'mh.link.suitsiid'),
    link(`${PEAASI}/kriisiplaan/`, 'mh.link.kriisiplaan'),
    link('https://www.palunabi.ee/', 'mh.link.palunabi'),
  ]),
  psuhhoos: card('psuhhoos', [link(`${PEAASI}/psuhhoosi-sumptomid/`, 'mh.link.psuhhoos')]),
  soltuvus: card('soltuvus', [link(`${PEAASI}/soltuvuste-ja-soltuvushairete-abi/`, 'mh.link.soltuvus')]),
  dementsus: card('dementsus', [link('https://eludementsusega.ee/', 'mh.link.dementsus')]),
  uksildus: card('uksildus', [
    link(`${PEAASI}/uksildusest-mida-see-tahendab-ja-kuidas-sellega-paremini-toime-tulla/`, 'mh.link.uksildus'),
  ]),
};

/** Lingid, mis käivad iga kaardi juurde. */
export const COMMON_LINKS: InfoLink[] = [
  link('https://www.terviseportaal.ee/arstiabi/vaimne-tervis/spetsialistid-ja-abivimalused', 'mh.link.terviseportaal'),
  link(`${PEAASI}/noustamisteenused/`, 'mh.link.noustamine'),
  link(`${PEAASI}/nipid-lahedase-aitamiseks/`, 'mh.link.lahedane'),
  link(`${PEAASI}/testid/`, 'mh.link.testid'),
];

export interface Helpline {
  id: string;
  number: string;
  name: string;
  hours: string;
  source: string;
}

const line = (id: string, number: string, source: string): Helpline => ({
  id,
  number,
  name: t(`mh.line.${id}.name` as TKey),
  hours: t(`mh.line.${id}.hours` as TKey),
  source,
});

const TP = 'https://www.terviseportaal.ee/arstiabi/vaimne-tervis/spetsialistid-ja-abivimalused';

/** Abitelefonid (kontrollitud `CHECKED` kuupäeval). */
export const HELPLINES: Helpline[] = [
  line('112', '112', TP),
  line('116123', '116 123', 'https://www.palunabi.ee/'),
  line('eluliin', '655 8088', `${PEAASI}/suitsiid/`),
  line('116111', '116 111', 'https://www.lasteabi.ee/'),
  line('1220', '1220', TP),
  line('116006', '116 006', 'https://www.palunabi.ee/'),
];

/** Kõik lingid (testid kontrollivad, et need on https ja lubatud aadressidel). */
export function allLinks(): InfoLink[] {
  return [...Object.values(CONDITIONS).flatMap((c) => c.links), ...COMMON_LINKS];
}
