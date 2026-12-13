import { t } from '../i18n';
export interface Ending {
  title: string;
  text: string;
  good?: boolean;
}

export const ENDINGS: Record<string, Ending> = {
  pankrot: {
    title: t('endings.pankrot.title'),
    text: t('endings.pankrot.text'),
  },
  labipolemine: {
    title: t('endings.labipolemine.title'),
    text: t('endings.labipolemine.text'),
  },
  litsents: {
    title: t('endings.litsents.title'),
    text: t('endings.litsents.text'),
  },
  pere_lahkus: {
    title: t('endings.pere_lahkus.title'),
    text: t('endings.pere_lahkus.text'),
  },
  nimistu_kadunud: {
    title: t('endings.nimistu_kadunud.title'),
    text: t('endings.nimistu_kadunud.text'),
  },
  loobusid: {
    title: t('endings.loobusid.title'),
    text: t('endings.loobusid.text'),
  },
  jatkub: {
    title: t('endings.jatkub.title'),
    text: t('endings.jatkub.text'),
    good: true,
  },
};
