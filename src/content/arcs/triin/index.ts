import { HAIR, SKIN } from '../../../art/patient';
import { FLU_POSITIVE } from '../../reference';
import { t } from '../../../i18n';
import { idCard, photoOf, rxRenewal, sickNote } from '../../helpers';
import type { Look } from '../../types';
import { arcFlags, type Arc } from '../types';

/** Loo lipud: kasuta `F.nimi`, mitte stringi — kirjaviga annab tüübivea. */
export const F = arcFlags('triin', ['andis', 'keelatud', 'usaldab', 'puhkab', 'tunnistab', 'vaikib'] as const);

const TRIIN: Look = { sex: 'N', age: 'noor', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'nutt', shirt: '#e7a1c0', pale: true };
const TRIIN_TERVE: Look = { ...TRIIN, pale: false };


export const triin: Arc = {
  id: 'triin',
  who: 'Triin Laur',
  look: { sex: 'N', age: 'noor', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'nutt', shirt: '#e7a1c0' },
  visits: [
    {
      day: 9, slot: 4,
      id: 'd9-triin',
      name: 'Triin Laur',
      look: { ...TRIIN, pale: false },
      wants: t('triin.d9.wants'),
      lines: [
        { text: t('triin.d9.lines.0.text') },
        { text: t('triin.d9.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Triin Laur', sex: 'N', born: '1996-02-14', expires: '07.07.2031', photo: photoOf(TRIIN) }),
        sickNote('Triin Laur', t('triin.d9.documents.1.reason'), 5),
      ],
      exam: {
        kraadiklaas: { result: t('triin.d9.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('triin.d9.exam.stetoskoop.result') },
        vererohk: { result: t('triin.d9.exam.vererohk.result') },
        spaatel: { result: t('triin.d9.exam.spaatel.result') },
      },
      correct: ['kinnita'],
      diagnosis: 'viirus',
      followUps: [
        { question: t('triin.d9.followUps.0.question'), answer: t('triin.d9.followUps.0.answer'), value: 'abi' },
        { question: t('triin.d9.followUps.1.question'), answer: t('triin.d9.followUps.1.answer'), value: 'abi' },
        { question: t('triin.d9.followUps.2.question'), answer: t('triin.d9.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('triin.d9.wrongReason'),
      onCorrect: { flag: F.usaldab },
      onWrong: { flag: F.keelatud, listSize: -5 },
      reply: { kinnita: t('triin.d9.reply.kinnita'), keeldu: t('triin.d9.reply.keeldu') },
    },
    {
      day: 15, slot: 0,
      id: 'd15-triin',
      name: 'Triin Laur',
      look: TRIIN_TERVE,
      ifFlag: F.usaldab,
      recurring: true,
      maieNote: t('triin.d15.maie'),
      wants: t('triin.d15.wants'),
      lines: [
        { text: t('triin.d15.lines.0.text') },
        { text: t('triin.d15.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Triin Laur', sex: 'N', born: '1996-02-14', expires: '07.07.2031', photo: photoOf(TRIIN) }),
        rxRenewal('Triin Laur', t('triin.d15.documents.1.drug')),
        { kind: 'kliinik', title: t('triin.d15.documents.2.title'), fields: [{ label: t('triin.d15.documents.2.fields.0.label'), value: t('triin.d15.documents.2.fields.0.value') }, { label: t('triin.d15.documents.2.fields.1.label'), value: t('triin.d15.documents.2.fields.1.value') }, { label: t('triin.d15.documents.2.fields.2.label'), value: t('triin.d15.documents.2.fields.2.value') }, { label: t('triin.d15.documents.2.fields.3.label'), value: t('triin.d15.documents.2.fields.3.value') }], evidence: true, evidenceId: 'kpi' },
      ],
      digilugu: [
        { date: '2023-04-11', text: t('triin.d15.digilugu.0.text'), fact: 'dl.astma' },
        { date: '2026-12-28', text: t('triin.d15.digilugu.1.text') },
      ],
      exam: {
        stetoskoop: { result: t('triin.d15.exam.stetoskoop.result') },
        kraadiklaas: { result: t('triin.d15.exam.kraadiklaas.result') },
      },
      correct: ['kinnita'],
      followUps: [
        { question: t('triin.d15.followUps.0.question'), answer: t('triin.d15.followUps.0.answer'), value: 'tühi' },
        { question: t('triin.d15.followUps.1.question'), answer: t('triin.d15.followUps.1.answer'), value: 'tühi' },
        { question: t('triin.d15.followUps.2.question'), answer: t('triin.d15.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('triin.d15.wrongReason'),
      onCorrect: { flag: F.andis },
      onWrong: { listSize: -5 },
      reply: { kinnita: t('triin.d15.reply.kinnita'), keeldu: t('triin.d15.reply.keeldu') },
    },
    {
      day: 23, slot: 3,
      id: 'd23-triin',
      name: 'Triin Laur',
      look: TRIIN,
      ifFlag: F.andis,
      // Kui Triin on töölt kõrvaldatud (päev 21, `triin_kaitse`; `triin_appi` eeldab seda), ei tule ta MegaKliiniku vahetustest haigena.
      ifNotFlag: 'triin_kaitse',
      recurring: true,
      maieNote: t('triin.d23.maie'),
      wants: t('triin.d23.wants'),
      lines: [
        { text: t('triin.d23.lines.0.text') },
        { text: t('triin.d23.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Triin Laur', sex: 'N', born: '1996-02-14', expires: '07.07.2031', photo: photoOf(TRIIN) }),
        sickNote('Triin Laur', t('triin.d23.documents.1.reason'), 5),
        { kind: 'kliinik', title: t('triin.d23.documents.2.title'), fields: [{ label: t('triin.d23.documents.2.fields.0.label'), value: t('triin.d23.documents.2.fields.0.value') }, { label: t('triin.d23.documents.2.fields.1.label'), value: t('triin.d23.documents.2.fields.1.value') }, { label: t('triin.d23.documents.2.fields.2.label'), value: t('triin.d23.documents.2.fields.2.value') }, { label: t('triin.d23.documents.2.fields.3.label'), value: t('triin.d23.documents.2.fields.3.value') }], evidence: true, evidenceId: 'ylekoormus' },
      ],
      digilugu: [
        { date: '2023-04-11', text: t('triin.d23.digilugu.0.text') },
      ],
      exam: {
        kraadiklaas: { result: t('triin.d23.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('triin.d23.exam.stetoskoop.result') },
        pulsoks: { result: t('triin.d23.exam.pulsoks.result'), fact: 'exam.spo2' },
        kiirtest: FLU_POSITIVE,
      },
      correct: ['kinnita'],
      diagnosis: 'viirus',
      followUps: [
        { question: t('triin.d23.followUps.0.question'), answer: t('triin.d23.followUps.0.answer'), value: 'abi' },
        { question: t('triin.d23.followUps.1.question'), answer: t('triin.d23.followUps.1.answer'), value: 'tühi' },
        { question: t('triin.d23.followUps.2.question'), answer: t('triin.d23.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('triin.d23.wrongReason'),
      onCorrect: { flag: F.puhkab },
      onWrong: { listSize: -5, burnout: 5 },
      reply: { kinnita: t('triin.d23.reply.kinnita'), keeldu: t('triin.d23.reply.keeldu') },
    },
  ],
  notes: [
    { flag: F.usaldab, text: t('triin.note_usaldab') },
    { flag: F.puhkab, text: t('triin.note_puhkab') },
  ],
  fates: [
    { when: [F.tunnistab], tone: 'good', text: t('triin.fate4') },
    { when: [F.keelatud], tone: 'bad', text: t('triin.fate1') },
    { when: ['lubadus:triin_abi:murtud'], tone: 'neutral', text: t('triin.fate5') },
    { when: [F.vaikib], tone: 'neutral', text: t('triin.fate5') },
    { when: [F.andis], tone: 'good', text: t('triin.fate3') },
    { when: [F.usaldab], tone: 'good', text: t('triin.fate2') },
  ],
};
