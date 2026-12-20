import { t } from '../i18n';
export interface Ending {
  title: string;
  text: string;
  good?: boolean;
  /** Mäng lõppes enne kuu lõppu ja arst lahkus praksisest: tegelaste saatused (mis eeldavad, et arst jäi) jäävad ära. */
  early?: true;
  /** Teksti variandid: esimene, mille lipp on seatud, asendab `text`. */
  variants?: { flag: string; text: string }[];
}

export function endingText(e: Ending, flags: string[]): string {
  return e.variants?.find((v) => flags.includes(v.flag))?.text ?? e.text;
}

/** Lipp, mille variant kehtib (sama eelisjärjekord mis tekstil); `undefined`, kui kehtib põhitekst. */
export function endingVariant(e: Ending, flags: string[]): string | undefined {
  return e.variants?.find((v) => flags.includes(v.flag))?.flag;
}

export const ENDINGS: Record<string, Ending> = {
  pankrot: {
    early: true,
    title: t('endings.pankrot.title'),
    text: t('endings.pankrot.text'),
  },
  labipolemine: {
    early: true,
    title: t('endings.labipolemine.title'),
    text: t('endings.labipolemine.text'),
  },
  litsents: {
    early: true,
    title: t('endings.litsents.title'),
    text: t('endings.litsents.text'),
    variants: [{ flag: 'audit_altkaemaks', text: t('endings.litsents.text_altkaemaks') }],
  },
  pere_lahkus: {
    early: true,
    title: t('endings.pere_lahkus.title'),
    text: t('endings.pere_lahkus.text'),
  },
  nimistu_kadunud: {
    early: true,
    title: t('endings.nimistu_kadunud.title'),
    text: t('endings.nimistu_kadunud.text'),
  },
  loobusid: {
    early: true,
    title: t('endings.loobusid.title'),
    text: t('endings.loobusid.text'),
  },
  // Kuulamise ja hääletuse järel (päev HEARING_DAY)
  piirang_jaab: {
    title: t('endings.piirang_jaab.title'),
    text: t('endings.piirang_jaab.text'),
    variants: [{ flag: 'keeldus_loobumast', text: t('endings.piirang_jaab.text_keeldus') }],
    good: true,
  },
  piirang_jaab_labipolenud: {
    title: t('endings.piirang_jaab_labipolenud.title'),
    text: t('endings.piirang_jaab_labipolenud.text'),
    variants: [{ flag: 'leida_myys', text: t('endings.piirang_jaab_labipolenud.text_leida_myys') }],
    good: true,
  },
  piirang_kaob: {
    title: t('endings.piirang_kaob.title'),
    text: t('endings.piirang_kaob.text'),
    variants: [
      // Hilisem „ei" kaalub üles varasema „pean mõtlema".
      { flag: 'keeldus_loobumast', text: t('endings.piirang_kaob.text_keeldus') },
      { flag: 'loobumine_kaalumisel', text: t('endings.piirang_kaob.text_muudud') },
      // Hilda ei saa moosi tuua, kui ta suri 5. päeval.
      { flag: 'hilda_suri', text: t('endings.piirang_kaob.text_hilda_suri') },
    ],
  },
  jatkub: {
    title: t('endings.jatkub.title'),
    text: t('endings.jatkub.text'),
    // MegaKliiniku pakkumine jäi õhku (ütlesid „pean mõtlema" või ei vastanud) — ära väida, et sa ei loobu.
    variants: [
      { flag: 'keeldus_loobumast', text: t('endings.jatkub.text_keeldus') },
      { flag: 'loobumine_kaalumisel', text: t('endings.jatkub.text_kaalumisel') },
    ],
    good: true,
  },
};
