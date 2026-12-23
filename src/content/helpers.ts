import { makeIdCode, type Sex } from '../rules/idCode';
import type { DayContent, DocField, Document, Language, Look } from './types';
import { getLocale, t } from '../i18n';

/** Teisipäev või neljapäev: siis on õhtune vastuvõtt (kui see on avatud) lahti kella kaheksani. */
export const isClinicWeekday = (date: string): boolean => [2, 4].includes(new Date(`${date}T12:00:00`).getDay());

export interface IdOpts {
  name: string;
  sex: Sex;
  born: string; // YYYY-MM-DD
  expires: string; // DD.MM.YYYY
  photo: Look;
  serial?: number;
  extra?: DocField[];
}

/** ID-kaardi foto: sama välimus, aga mitte kahvatu (foto on tehtud tervena). */
export function photoOf(l: Look): Look {
  return { ...l, pale: false };
}

export function idCard(o: IdOpts): Document {
  const code = makeIdCode(o.sex, o.born, o.serial ?? 271);
  return {
    kind: 'id',
    title: t('doc.idTitle'),
    photo: o.photo,
    fields: [
      { label: t('doc.name'), value: o.name, fact: 'id.nimi' },
      { label: t('doc.idCode'), value: code, fact: 'id.kood' },
      { label: t('doc.validUntil'), value: o.expires, fact: 'id.kehtiv' },
      ...(o.extra ?? []),
    ],
  };
}

/** Töövõimetuslehe alguskuupäeva väli (DD.MM.YYYY). */
export function startField(dmy: string): DocField {
  return { label: t('doc.startDate'), value: dmy, fact: 'avaldus.alates' };
}

/** Lisab alguskuupäeva (= visiidi päev) kõigile taotlustele, kus see puudub. */
export function withStartDates(day: DayContent): DayContent {
  const [y, m, d] = day.date.split('-');
  const today = `${d}.${m}.${y}`;
  for (const p of [...day.patients, ...(day.alternates ?? [])])
    for (const doc of p.documents)
      if (doc.kind === 'avaldus' && !doc.fields.some((f) => f.fact === 'avaldus.alates')) doc.fields.push(startField(today));
  return day;
}

/**
 * Keel, mida mängija ei mõista: inglise keelt rääkiv patsient on ingliskeelses mängus tavaline patsient
 * (tõlki pole vaja, tõlget ei näidata).
 */
export const foreignLanguage = (c: { language?: Language } | null | undefined): Language | undefined =>
  c?.language === 'inglise' && getLocale() === 'en' ? undefined : c?.language;

/** Keele kood `lang` atribuudi jaoks (ekraanilugeja, õige kirjatüüp). */
export const LANG_CODE: Record<Language, string> = {
  vene: 'ru', inglise: 'en', ukraina: 'uk', soome: 'fi', lati: 'lv', turgi: 'tr', prantsuse: 'fr', hispaania: 'es', urdu: 'ur', bengali: 'bn', vietnami: 'vi',
};

/** Paremalt vasakule kirjutatavad keeled. */
export const RTL: Language[] = ['urdu'];

/** Keeled, millele ka tõlketelefon tõlki ei leia: otsustada saab ainult läbivaatuse ja paberite järgi. */
export const NO_INTERPRETER: Language[] = ['urdu', 'bengali', 'vietnami'];

/** Töövõimetus- või hoolduslehe taotlus (algab visiidi päeval), mitte muu avaldus. */
export const isSickNote = (d: Document): boolean => d.kind === 'avaldus' && (d.title.startsWith(t('doc.sickTitle')) || /hooldusleh|carer’s leave/i.test(d.title));

export function sickNote(name: string, reason: string, days: number, extra: DocField[] = []): Document {
  return {
    kind: 'avaldus',
    title: t('doc.sickTitle'),
    fields: [
      { label: t('doc.patient'), value: name, fact: 'avaldus.nimi' },
      { label: t('doc.reason'), value: reason, fact: 'avaldus.pohjus' },
      { label: t('doc.days'), value: String(days), fact: 'avaldus.paevi' },
      ...extra,
    ],
  };
}

export function rxRenewal(name: string, drug: string, extra: DocField[] = []): Document {
  return {
    kind: 'retsept',
    title: t('doc.rxTitle'),
    fields: [
      { label: t('doc.patient'), value: name, fact: 'avaldus.nimi' },
      { label: t('doc.drug'), value: drug, fact: 'retsept.ravim' },
      ...extra,
    ],
  };
}

/** Uue ravimi soov (mitte pikendus). */
export function rxRequest(name: string, drug: string, reason: string): Document {
  const doc = rxRenewal(name, drug, [{ label: t('doc.reason'), value: reason, fact: 'avaldus.pohjus' }]);
  return { ...doc, title: t('doc.rxNewTitle') };
}

export function referralRequest(name: string, to: string, reason: string): Document {
  return {
    kind: 'saatekiri_soov',
    title: t('doc.referralTitle'),
    fields: [
      { label: t('doc.patient'), value: name, fact: 'avaldus.nimi' },
      { label: t('doc.specialist'), value: to, fact: 'saatekiri.eriarst' },
      { label: t('doc.reason'), value: reason, fact: 'saatekiri.pohjus' },
    ],
  };
}

export function megaNote(title: string, fields: DocField[], evidenceId?: string): Document {
  return { kind: 'kliinik', title: t('doc.megaTitle', { title }), fields, evidence: true, evidenceId };
}
