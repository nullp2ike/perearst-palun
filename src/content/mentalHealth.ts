import { getLocale, t, type TKey } from '../i18n';
import { nhsLink, type NhsId } from './englishLinks';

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
/** Ingliskeelne leht, kui see on olemas; muidu ütleb silt ingliskeelses mängus, et leht on eesti keeles. */
const EN_URL: Record<string, string> = { 'https://www.lasteabi.ee/': 'https://www.lasteabi.ee/en', 'https://www.palunabi.ee/': 'https://www.palunabi.ee/en' };
const link = (url: string, label: TKey): InfoLink =>
  getLocale() !== 'en' ? { url, label: t(label) } : EN_URL[url] ? { url: EN_URL[url], label: t(label) } : { url, label: t('reallife.inEstonian', { label: t(label) }) };

/** Sama haigus NHS-i lehel (ainult ingliskeelses mängus). Abitelefonid jäävad kaardil Eesti omadeks. */
const NHS_CARD: Record<ConditionId, NhsId> = {
  depressioon: 'depressioon',
  labipolemine: 'toostress',
  arevus: 'arevus',
  sunnitusjargne: 'sunnitusjargne',
  soomishaire: 'soomine',
  enesevigastamine: 'enesevigastamine',
  suitsiid: 'suitsiid',
  psuhhoos: 'psuhhoos',
  soltuvus: 'soltuvus',
  dementsus: 'dementsus',
  uksildus: 'uksildus',
};

/** Kriisikaartidel on Eesti ingliskeelne abi enne NHS-i: NHS-i lehel on Briti telefoninumbrid, mis siin ei aita. */
function withNhs(id: ConditionId, links: InfoLink[]): InfoLink[] {
  const nhs = nhsLink(NHS_CARD[id]);
  if (id !== 'suitsiid' && id !== 'enesevigastamine') return [nhs, ...links];
  const english = links.filter((l) => Object.values(EN_URL).includes(l.url));
  return [...english, ...links.filter((l) => !english.includes(l)), { ...nhs, label: t('mh.link.ukNumbers', { label: nhs.label }) }];
}

const card = (id: ConditionId, links: InfoLink[]): Condition => ({
  id,
  title: t(`mh.${id}.title` as TKey),
  what: t(`mh.${id}.what` as TKey),
  signs: t(`mh.${id}.signs` as TKey),
  help: t(`mh.${id}.help` as TKey),
  links: getLocale() === 'en' ? withNhs(id, links) : links,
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
