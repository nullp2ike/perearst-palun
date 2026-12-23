// Käsiraamatu „Päriselus" lingid: päris juhised ja reeglid, millest mängu lihtsustatud reeglid on tehtud.
// Iga link ilmub päevast, mil selle teema mängu tuleb. Kontrollitud 18.12.2026 (kõik avanevad). Seadused on guides.ts-is patsientide juures.
import { getLocale, t } from '../i18n';
import { EKONSULT_FROM_DAY, INBOX_FROM_DAY } from '../rules/inbox';
import { VACCINE_FROM_DAY } from '../rules/vaccine';
import type { RuleTopic } from './ruleTopics';

export interface RealLink {
  from: number;
  label: string;
  url: string;
  /** Sama leht inglise keeles, kui see on olemas (ingliskeelses mängus). */
  en?: string;
  /** Mis teema vigade juures seda õhtul pakutakse. */
  topics: RuleTopic[];
}

const TK = 'https://tervisekassa.ee';

const LINKS: RealLink[] = [
  { from: 1, label: t('reallife.tvl'), url: `${TK}/toovoimetusleht`, en: `${TK}/en/employers/benefit-temporary-incapacity-work`, topics: ['tvl'] },
  { from: 1, label: t('reallife.tvlFaq'), url: `${TK}/kkk/ajutise-toovoimetuse-huvitised`, en: `${TK}/en/kkk/compensations-temporary-incapacity-work`, topics: ['tvl'] },
  { from: 1, label: t('reallife.hooldus'), url: `${TK}/inimesele/huvitised/hooldushuvitis`, en: `${TK}/en/people/benefits-provided-health-insurance-fund/care-allowance`, topics: ['tvl'] },
  { from: 1, label: t('reallife.perearst'), url: `${TK}/kkk/perearstiabi`, en: `${TK}/en/kkk/family-physicians`, topics: ['kord'] },
  { from: 1, label: t('reallife.selts'), url: 'https://www.perearstiselts.ee/patsiendile/millega-tegeleb-perearst' , topics: ['kord'] },
  { from: 2, label: t('reallife.digilugu'), url: 'https://www.terviseportaal.ee', en: 'https://www.terviseportaal.ee/en', topics: ['dok'] },
  { from: 2, label: t('reallife.retsept'), url: `${TK}/partnerile/raviasutusele/retsept-arstile` , topics: ['rx'] },
  { from: 2, label: t('reallife.digiretsept'), url: `${TK}/inimesele/ravimid/digiretsept`, en: `${TK}/en/people/pharmaceuticals/digital-prescription`, topics: ['rx'] },
  { from: 3, label: t('reallife.viirus'), url: 'https://www.terviseamet.ee/nakkushaigused-ja-statistika/ulemiste-hingamisteede-viirusnakkused' , topics: ['dx'] },
  { from: 3, label: t('reallife.lingid'), url: 'https://www.perearstiselts.ee/perearstile/kasulikud-lingid' , topics: ['dx'] },
  { from: 4, label: t('reallife.saatekiri'), url: `${TK}/tervisekassa/e-tervise-tooted/suunamised/saatekiri`, en: `${TK}/en/organisation/e-health-products/digital-referral`, topics: ['sk'] },
  { from: 4, label: t('reallife.uuringufond'), url: `${TK}/partnerile/raviasutusele/perearstile/uuringufond` , topics: ['sk'] },
  { from: 4, label: t('reallife.kindlustus'), url: `${TK}/inimesele/ravikindlustus`, en: `${TK}/en/people/health-insurance`, topics: ['dok'] },
  { from: 4, label: t('reallife.pereode'), url: 'https://www.terviseportaal.ee/arstiabi/perearstiabi', en: 'https://www.terviseportaal.ee/en/arstiabi/perearstiabi', topics: ['kord'] },
  { from: 4, label: t('reallife.oejuhend'), url: `${TK}/sites/default/files/A5_pere%C3%B5enduse%20tegevusjuhend_netti.pdf`, topics: ['kord'] },
  { from: 5, label: t('reallife.ekiirabi'), url: `${TK}/tervisekassa/e-tervise-tooted/ekiirabi` , topics: ['kiir'] },
  { from: 6, label: t('reallife.jarelevalve'), url: `${TK}/partnerile/jarelevalve` , topics: ['kord'] },
  { from: 9, label: t('reallife.minuAndmed'), url: `${TK}/inimesele/minu-andmed-terviseportaal-riigiportaal`, en: `${TK}/en/people/my-data-health-portal-state-portal`, topics: ['dok'] },
  { from: 9, label: t('reallife.nimistud'), url: `${TK}/perearstiabi/koik-eestis-nimistuga-tegutsevad-perearstid`, en: `${TK}/en/people/health-care-services/primary-health-care/all-family-physicians-working-list-estonia`, topics: ['dok'] },
  { from: 9, label: t('reallife.peaasi'), url: 'https://peaasi.ee', en: 'https://peaasi.ee/en/', topics: ['vaimne'] },
  { from: INBOX_FROM_DAY, label: t('reallife.padi'), url: `${TK}/kkk/perearstiabi-digiteenindusplatvormid-padi`, en: `${TK}/en/kkk/digital-service-platforms-family-physicians-padi`, topics: ['kord'] },
  { from: INBOX_FROM_DAY, label: t('reallife.kvaliteet'), url: `${TK}/partnerile/raviasutusele/perearstile/perearsti-kvaliteedisusteem` , topics: ['kord'] },
  { from: VACCINE_FROM_DAY, label: t('reallife.gripp'), url: `${TK}/infomaterjalid/gripivastane-vaktsineerimine` , topics: ['ennetus'] },
  { from: VACCINE_FROM_DAY, label: t('reallife.vaktsineerimine'), url: 'https://www.terviseportaal.ee/haiguste-ennetus/vaktsineerimine' , topics: ['ennetus'] },
  { from: VACCINE_FROM_DAY, label: t('reallife.riskiryhmad'), url: `${TK}/infomaterjalid/gripi-vaktsineerimise-riskiruhmad` , topics: ['ennetus'] },
  { from: EKONSULT_FROM_DAY, label: t('reallife.ekonsult'), url: `${TK}/tervisekassa/e-tervise-tooted/suunamised/e-konsultatsioon`, en: `${TK}/en/kkk/e-consultation-service`, topics: ['sk'] },
  { from: EKONSULT_FROM_DAY, label: t('reallife.juhendid'), url: `${TK}/juhendid-perearstidele` , topics: ['kord'] },
];

/** Ingliskeelses mängus viib link ingliskeelsele lehele; kui seda pole, ütleb silt, et leht on eesti keeles. */
export const REAL_LIFE: RealLink[] = LINKS.map((l) => (getLocale() !== 'en' ? l : l.en ? { ...l, url: l.en } : { ...l, label: t('reallife.inEstonian', { label: l.label }) }));

export const realLifeFor = (day: number): RealLink[] => REAL_LIFE.filter((l) => l.from <= day);

/** Kuni `max` linki nendel teemadel, mis selleks päevaks on mängus (esimene teema enne). */
export function linksForTopics(topics: RuleTopic[], day: number, max = 2): RealLink[] {
  const pool = realLifeFor(day);
  const out: RealLink[] = [];
  for (const x of topics) for (const l of pool) if (l.topics.includes(x) && !out.includes(l) && out.length < max) out.push(l);
  return out;
}
