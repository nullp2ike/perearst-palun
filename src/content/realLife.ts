// Käsiraamatu „Päriselus" lingid: päris juhised ja reeglid, millest mängu lihtsustatud reeglid on tehtud.
// Iga link ilmub päevast, mil selle teema mängu tuleb. Kontrollitud 18.12.2026 (kõik avanevad). Riigi Teataja seadusi ei lingita: lehte ei saanud kontrollida.
import { t } from '../i18n';
import { EKONSULT_FROM_DAY, INBOX_FROM_DAY } from '../rules/inbox';
import { VACCINE_FROM_DAY } from '../rules/vaccine';
import type { RuleTopic } from './ruleTopics';

export interface RealLink {
  from: number;
  label: string;
  url: string;
  /** Mis teema vigade juures seda õhtul pakutakse. */
  topics: RuleTopic[];
}

const TK = 'https://tervisekassa.ee';

export const REAL_LIFE: RealLink[] = [
  { from: 1, label: t('reallife.tvl'), url: `${TK}/toovoimetusleht` , topics: ['tvl'] },
  { from: 1, label: t('reallife.tvlFaq'), url: `${TK}/kkk/ajutise-toovoimetuse-huvitised` , topics: ['tvl'] },
  { from: 1, label: t('reallife.hooldus'), url: `${TK}/inimesele/huvitised/hooldushuvitis` , topics: ['tvl'] },
  { from: 1, label: t('reallife.perearst'), url: `${TK}/kkk/perearstiabi` , topics: ['kord'] },
  { from: 1, label: t('reallife.selts'), url: 'https://www.perearstiselts.ee/patsiendile/millega-tegeleb-perearst' , topics: ['kord'] },
  { from: 2, label: t('reallife.digilugu'), url: 'https://www.terviseportaal.ee' , topics: ['dok'] },
  { from: 2, label: t('reallife.retsept'), url: `${TK}/partnerile/raviasutusele/retsept-arstile` , topics: ['rx'] },
  { from: 2, label: t('reallife.digiretsept'), url: `${TK}/inimesele/ravimid/digiretsept` , topics: ['rx'] },
  { from: 3, label: t('reallife.viirus'), url: 'https://www.terviseamet.ee/nakkushaigused-ja-statistika/ulemiste-hingamisteede-viirusnakkused' , topics: ['dx'] },
  { from: 3, label: t('reallife.lingid'), url: 'https://www.perearstiselts.ee/perearstile/kasulikud-lingid' , topics: ['dx'] },
  { from: 4, label: t('reallife.saatekiri'), url: `${TK}/tervisekassa/e-tervise-tooted/suunamised/saatekiri` , topics: ['sk'] },
  { from: 4, label: t('reallife.uuringufond'), url: `${TK}/partnerile/raviasutusele/perearstile/uuringufond` , topics: ['sk'] },
  { from: 4, label: t('reallife.kindlustus'), url: `${TK}/inimesele/ravikindlustus` , topics: ['dok'] },
  { from: 5, label: t('reallife.ekiirabi'), url: `${TK}/tervisekassa/e-tervise-tooted/ekiirabi` , topics: ['kiir'] },
  { from: 6, label: t('reallife.jarelevalve'), url: `${TK}/partnerile/jarelevalve` , topics: ['kord'] },
  { from: 9, label: t('reallife.minuAndmed'), url: `${TK}/inimesele/minu-andmed-terviseportaal-riigiportaal` , topics: ['dok'] },
  { from: 9, label: t('reallife.nimistud'), url: `${TK}/perearstiabi/koik-eestis-nimistuga-tegutsevad-perearstid` , topics: ['dok'] },
  { from: 9, label: t('reallife.peaasi'), url: 'https://peaasi.ee' , topics: ['vaimne'] },
  { from: INBOX_FROM_DAY, label: t('reallife.padi'), url: `${TK}/kkk/perearstiabi-digiteenindusplatvormid-padi` , topics: ['kord'] },
  { from: INBOX_FROM_DAY, label: t('reallife.kvaliteet'), url: `${TK}/partnerile/raviasutusele/perearstile/perearsti-kvaliteedisusteem` , topics: ['kord'] },
  { from: VACCINE_FROM_DAY, label: t('reallife.gripp'), url: `${TK}/infomaterjalid/gripivastane-vaktsineerimine` , topics: ['ennetus'] },
  { from: VACCINE_FROM_DAY, label: t('reallife.vaktsineerimine'), url: 'https://www.terviseportaal.ee/haiguste-ennetus/vaktsineerimine' , topics: ['ennetus'] },
  { from: VACCINE_FROM_DAY, label: t('reallife.riskiryhmad'), url: `${TK}/infomaterjalid/gripi-vaktsineerimise-riskiruhmad` , topics: ['ennetus'] },
  { from: EKONSULT_FROM_DAY, label: t('reallife.ekonsult'), url: `${TK}/tervisekassa/e-tervise-tooted/suunamised/e-konsultatsioon` , topics: ['sk'] },
  { from: EKONSULT_FROM_DAY, label: t('reallife.juhendid'), url: `${TK}/juhendid-perearstidele` , topics: ['kord'] },
];

export const realLifeFor = (day: number): RealLink[] => REAL_LIFE.filter((l) => l.from <= day);

/** Kuni `max` linki nendel teemadel, mis selleks päevaks on mängus (esimene teema enne). */
export function linksForTopics(topics: RuleTopic[], day: number, max = 2): RealLink[] {
  const pool = realLifeFor(day);
  const out: RealLink[] = [];
  for (const x of topics) for (const l of pool) if (l.topics.includes(x) && !out.includes(l) && out.length < max) out.push(l);
  return out;
}
