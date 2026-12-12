import { makeIdCode, type Sex } from '../rules/idCode';
import type { DocField, Document, Look } from './types';

export interface IdOpts {
  name: string;
  sex: Sex;
  born: string; // YYYY-MM-DD
  expires: string; // DD.MM.YYYY
  photo: Look;
  /** Kui isikukood peab olema teise soo/kuupäevaga (pettus). */
  codeSex?: Sex;
  codeBorn?: string;
  serial?: number;
  extra?: DocField[];
}

export function idCard(o: IdOpts): Document {
  const code = makeIdCode(o.codeSex ?? o.sex, o.codeBorn ?? o.born, o.serial ?? 271);
  return {
    kind: 'id',
    title: 'Eesti Vabariik · ID-kaart',
    photo: o.photo,
    fields: [
      { label: 'Nimi', value: o.name, fact: 'id.nimi' },
      { label: 'Isikukood', value: code, fact: 'id.kood' },
      { label: 'Kehtiv kuni', value: o.expires, fact: 'id.kehtiv' },
      ...(o.extra ?? []),
    ],
  };
}

export function sickNote(name: string, reason: string, days: number, extra: DocField[] = []): Document {
  return {
    kind: 'avaldus',
    title: 'Töövõimetuslehe taotlus',
    fields: [
      { label: 'Patsient', value: name, fact: 'avaldus.nimi' },
      { label: 'Põhjus', value: reason, fact: 'avaldus.pohjus' },
      { label: 'Soovitud päevi', value: String(days), fact: 'avaldus.paevi' },
      ...extra,
    ],
  };
}

export function rxRenewal(name: string, drug: string, extra: DocField[] = []): Document {
  return {
    kind: 'retsept',
    title: 'Retsepti pikendamise soov',
    fields: [
      { label: 'Patsient', value: name, fact: 'avaldus.nimi' },
      { label: 'Ravim', value: drug, fact: 'retsept.ravim' },
      ...extra,
    ],
  };
}

export function referralRequest(name: string, to: string, reason: string): Document {
  return {
    kind: 'saatekiri_soov',
    title: 'Saatekirja soov',
    fields: [
      { label: 'Patsient', value: name, fact: 'avaldus.nimi' },
      { label: 'Eriarst', value: to, fact: 'saatekiri.eriarst' },
      { label: 'Põhjus', value: reason, fact: 'saatekiri.pohjus' },
    ],
  };
}

export function megaNote(title: string, fields: DocField[]): Document {
  return { kind: 'kliinik', title: `MegaKliinik Premium · ${title}`, fields, evidence: true };
}
