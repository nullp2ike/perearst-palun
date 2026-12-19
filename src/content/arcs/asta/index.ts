import { HAIR, SKIN } from '../../../art/patient';
import { t } from '../../../i18n';
import { idCard, photoOf, rxRenewal, sickNote } from '../../helpers';
import type { Look } from '../../types';
import { arcFlags, type Arc } from '../types';

/** Loo lipud: kasuta `F.nimi`, mitte stringi — kirjaviga annab tüübivea. */
export const F = arcFlags('asta', ['haige', 'kopsud_ravimata', 'kopsud_ravitud', 'ravitud'] as const);

const ASTA: Look = { sex: 'N', age: 'vana', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'nutt', shirt: '#5b6e3a', pale: true };
const ASTA_TERVE: Look = { ...ASTA, pale: false };

export const asta: Arc = {
  id: 'asta',
  who: 'Asta Kägu',
  look: { sex: 'N', age: 'vana', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'nutt', shirt: '#5b6e3a' },
  visits: [
    {
      day: 3,
      slot: 5,
      id: 'd3-asta',
      name: 'Asta Kägu',
      look: ASTA,
      wants: t('asta.d3.wants'),
      lines: [
        { text: t('asta.d3.line1') },
        { text: t('asta.d3.line2') },
      ],
      documents: [
        idCard({ name: 'Asta Kägu', sex: 'N', born: '1952-07-30', expires: '15.06.2027', photo: photoOf(ASTA) }),
        sickNote('Asta Kägu', t('asta.d3.doc2_reason'), 1),
      ],
      digilugu: [{ date: '2009-04-01', text: t('asta.d3.dl1') }],
      exam: {
        kraadiklaas: { result: t('asta.d3.exam_kraadiklaas'), fact: 'exam.temp' },
        stetoskoop: { result: t('asta.d3.exam_stetoskoop') },
        spaatel: { result: t('asta.d3.exam_spaatel') },
      },
      correct: ['kinnita'],
      diagnosis: 'viirus',
      followUps: [
        { question: t('asta.d3.followUps.0.question'), answer: t('asta.d3.followUps.0.answer'), value: 'abi' },
        { question: t('asta.d3.followUps.1.question'), answer: t('asta.d3.followUps.1.answer'), value: 'halb', effects: { listSize: -5 } },
        { question: t('asta.d3.followUps.2.question'), answer: t('asta.d3.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('asta.d3.wrong'),
      onWrong: { listSize: -10, flag: F.haige },
      onCorrect: { flag: F.ravitud },
      recurring: true,
      reply: { kinnita: t('asta.d3.reply_kinnita') },
    },
    {
      day: 5,
      slot: 9,
      id: 'd5-asta-kopsud',
      name: 'Asta Kägu',
      look: { sex: 'N', age: 'vana', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'nutt', shirt: '#5b6e3a', pale: true },
      wants: t('asta.d5_kopsud.wants'),
      recurring: true,
      ifFlag: F.haige,
      maieNote: t('asta.d5_kopsud.maie'),
      lines: [
        { text: t('asta.d5_kopsud.line1') },
        { text: t('asta.d5_kopsud.line2') },
      ],
      documents: [
        idCard({ name: 'Asta Kägu', sex: 'N', born: '1952-07-30', expires: '15.06.2027', photo: { sex: 'N', age: 'vana', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'nutt', shirt: '#5b6e3a' } }),
        sickNote('Asta Kägu', t('asta.d5_kopsud.doc2_reason'), 7),
      ],
      digilugu: [{ date: '2026-12-16', text: t('asta.d5_kopsud.dl1') }],
      exam: {
        kraadiklaas: { result: t('asta.d5_kopsud.exam_kraadiklaas') },
        stetoskoop: { result: t('asta.d5_kopsud.exam_stetoskoop') },
        vererohk: { result: t('asta.d5_kopsud.exam_vererohk') },
        spaatel: { result: t('asta.d5_kopsud.exam_spaatel') },
      },
      // Raske kopsupõletik: kiirabi on sama õige kui saatekiri haiglasse (nagu Lisetel samal päeval).
      correct: ['saatekiri', 'kiirabi'],
      diagnosis: 'kopsupoletik',
      followUps: [
        { question: t('asta.d5_kopsud.followUps.0.question'), answer: t('asta.d5_kopsud.followUps.0.answer'), value: 'halb', effects: { burnout: 4 } },
        { question: t('asta.d5_kopsud.followUps.1.question'), answer: t('asta.d5_kopsud.followUps.1.answer'), value: 'abi' },
        { question: t('asta.d5_kopsud.followUps.2.question'), answer: t('asta.d5_kopsud.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('asta.d5_kopsud.wrong'),
      onCorrect: { flag: F.kopsud_ravitud },
      onWrong: { flag: F.kopsud_ravimata, listSize: -15, burnout: 8 },
      reply: {
        saatekiri: t('asta.d5_kopsud.reply_saatekiri'),
        kiirabi: t('asta.d5_kopsud.reply_kiirabi'),
        kinnita: t('asta.d5_kopsud.reply_kinnita'),
      },
    },
    {
      day: 8, slot: 2,
      id: 'd8-asta',
      name: 'Asta Kägu',
      look: ASTA_TERVE,
      ifFlag: F.ravitud,
      recurring: true,
      maieNote: t('asta.d8.maie'),
      wants: t('asta.d8.wants'),
      lines: [
        { text: t('asta.d8.lines.0.text') },
        { text: t('asta.d8.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Asta Kägu', sex: 'N', born: '1952-07-30', expires: '15.06.2027', photo: photoOf(ASTA) }),
        rxRenewal('Asta Kägu', t('asta.d8.documents.1.drug')),
      ],
      digilugu: [
        { date: '2026-06-20', text: t('asta.d8.digilugu.0.text'), fact: 'dl.amlodipiin' },
      ],
      exam: {
        kraadiklaas: { result: t('asta.d8.exam.kraadiklaas.result') },
        stetoskoop: { result: t('asta.d8.exam.stetoskoop.result') },
        vererohk: { result: t('asta.d8.exam.vererohk.result'), fact: 'exam.rr' },
      },
      correct: ['kinnita'],
      followUps: [
        { question: t('asta.d8.followUps.0.question'), answer: t('asta.d8.followUps.0.answer'), value: 'tühi' },
        { question: t('asta.d8.followUps.1.question'), answer: t('asta.d8.followUps.1.answer'), value: 'tühi' },
        { question: t('asta.d8.followUps.2.question'), answer: t('asta.d8.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('asta.d8.wrongReason'),
      onWrong: { listSize: -5 },
      bribe: { item: t('asta.d8.bribe.item'), icon: '🥛', remark: t('asta.d8.bribe.remark'), text: t('asta.d8.bribe.text'), accept: { burnout: -3 }, small: true },
      reply: { kinnita: t('asta.d8.reply.kinnita'), keeldu: t('asta.d8.reply.keeldu') },
    },
    {
      day: 12, slot: 1,
      id: 'd12-asta',
      vaccine: true,
      name: 'Asta Kägu',
      look: ASTA_TERVE,
      ifFlag: F.ravitud,
      recurring: true,
      maieNote: t('asta.d12.maie'),
      wants: t('asta.d12.wants'),
      lines: [
        { text: t('asta.d12.lines.0.text') },
        { text: t('asta.d12.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Asta Kägu', sex: 'N', born: '1952-07-30', expires: '15.06.2027', photo: photoOf(ASTA) }),
        { kind: 'avaldus', title: t('asta.d12.documents.1.title'), fields: [{ label: t('asta.d12.documents.1.fields.0.label'), value: t('asta.d12.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('asta.d12.documents.1.fields.1.label'), value: t('asta.d12.documents.1.fields.1.value') }, { label: t('asta.d12.documents.1.fields.2.label'), value: t('asta.d12.documents.1.fields.2.value'), fact: 'avaldus.tasu' }] },
      ],
      digilugu: [
        { date: '2026-06-20', text: t('asta.d12.digilugu.0.text') },
        { date: '2026-12-16', text: t('asta.d12.digilugu.1.text') },
      ],
      exam: {
        kraadiklaas: { result: t('asta.d12.exam.kraadiklaas.result') },
        vererohk: { result: t('asta.d12.exam.vererohk.result') },
      },
      correct: ['kinnita'],
      diagnosis: 'ennetus',
      followUps: [
        { question: t('asta.d12.followUps.0.question'), answer: t('asta.d12.followUps.0.answer'), value: 'tühi' },
        { question: t('asta.d12.followUps.1.question'), answer: t('asta.d12.followUps.1.answer'), value: 'tühi' },
        { question: t('asta.d12.followUps.2.question'), answer: t('asta.d12.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('asta.d12.wrongReason'),
      onWrong: { listSize: -5 },
      bribe: { item: t('asta.d12.bribe.item'), icon: '🥚', remark: t('asta.d12.bribe.remark'), text: t('asta.d12.bribe.text'), accept: { burnout: -2 }, small: true },
      reply: { kinnita: t('asta.d12.reply.kinnita'), keeldu: t('asta.d12.reply.keeldu') },
    },
  ],
  notes: [
    { flag: F.kopsud_ravimata, text: t('asta.note_kopsud_ravimata') },
  ],
  fates: [
      { when: [F.kopsud_ravimata], tone: 'bad', text: t('asta.fate1') },
      { when: [F.kopsud_ravitud], tone: 'neutral', text: t('asta.fate2') },
      { when: [F.ravitud], tone: 'good', text: t('asta.fate3') },
      { when: [F.haige], tone: 'bad', text: t('asta.fate4') },
    ],
};
