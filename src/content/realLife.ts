// Käsiraamatu „Päriselus" lingid: päris juhised ja reeglid, millest mängu lihtsustatud reeglid on tehtud.
// Iga link ilmub päevast, mil selle teema mängu tuleb. Kontrollitud 18.12.2026 (kõik avanevad). Riigi Teataja seadusi ei lingita: lehte ei saanud kontrollida.
import { t } from '../i18n';
import { EKONSULT_FROM_DAY, INBOX_FROM_DAY } from '../rules/inbox';
import { VACCINE_FROM_DAY } from '../rules/vaccine';

export interface RealLink {
  from: number;
  label: string;
  url: string;
}

const TK = 'https://tervisekassa.ee';

export const REAL_LIFE: RealLink[] = [
  { from: 1, label: t('reallife.tvl'), url: `${TK}/toovoimetusleht` },
  { from: 1, label: t('reallife.tvlFaq'), url: `${TK}/kkk/ajutise-toovoimetuse-huvitised` },
  { from: 1, label: t('reallife.hooldus'), url: `${TK}/inimesele/huvitised/hooldushuvitis` },
  { from: 1, label: t('reallife.perearst'), url: `${TK}/kkk/perearstiabi` },
  { from: 1, label: t('reallife.selts'), url: 'https://www.perearstiselts.ee/patsiendile/millega-tegeleb-perearst' },
  { from: 2, label: t('reallife.digilugu'), url: 'https://www.terviseportaal.ee' },
  { from: 2, label: t('reallife.retsept'), url: `${TK}/partnerile/raviasutusele/retsept-arstile` },
  { from: 2, label: t('reallife.digiretsept'), url: `${TK}/inimesele/ravimid/digiretsept` },
  { from: 3, label: t('reallife.viirus'), url: 'https://www.terviseamet.ee/nakkushaigused-ja-statistika/ulemiste-hingamisteede-viirusnakkused' },
  { from: 3, label: t('reallife.lingid'), url: 'https://www.perearstiselts.ee/perearstile/kasulikud-lingid' },
  { from: 4, label: t('reallife.saatekiri'), url: `${TK}/tervisekassa/e-tervise-tooted/suunamised/saatekiri` },
  { from: 4, label: t('reallife.uuringufond'), url: `${TK}/partnerile/raviasutusele/perearstile/uuringufond` },
  { from: 4, label: t('reallife.kindlustus'), url: `${TK}/inimesele/ravikindlustus` },
  { from: 6, label: t('reallife.jarelevalve'), url: `${TK}/partnerile/jarelevalve` },
  { from: 9, label: t('reallife.peaasi'), url: 'https://peaasi.ee' },
  { from: INBOX_FROM_DAY, label: t('reallife.padi'), url: `${TK}/kkk/perearstiabi-digiteenindusplatvormid-padi` },
  { from: INBOX_FROM_DAY, label: t('reallife.kvaliteet'), url: `${TK}/partnerile/raviasutusele/perearstile/perearsti-kvaliteedisusteem` },
  { from: VACCINE_FROM_DAY, label: t('reallife.gripp'), url: `${TK}/infomaterjalid/gripivastane-vaktsineerimine` },
  { from: VACCINE_FROM_DAY, label: t('reallife.vaktsineerimine'), url: 'https://www.terviseportaal.ee/haiguste-ennetus/vaktsineerimine' },
  { from: VACCINE_FROM_DAY, label: t('reallife.riskiryhmad'), url: `${TK}/infomaterjalid/gripi-vaktsineerimise-riskiruhmad` },
  { from: EKONSULT_FROM_DAY, label: t('reallife.ekonsult'), url: `${TK}/tervisekassa/e-tervise-tooted/suunamised/e-konsultatsioon` },
  { from: EKONSULT_FROM_DAY, label: t('reallife.juhendid'), url: `${TK}/juhendid-perearstidele` },
];

export const realLifeFor = (day: number): RealLink[] => REAL_LIFE.filter((l) => l.from <= day);
