import { HAIR, SKIN } from '../../../art/patient';
import { t } from '../../../i18n';
import { idCard, photoOf, rxRenewal, sickNote } from '../../helpers';
import type { Look } from '../../types';
import { arcFlags, type Arc } from '../types';

/** Loo lipud: kasuta `F.nimi`, mitte stringi — kirjaviga annab tüübivea. */
export const F = arcFlags('urmas', ['paastetud', 'suri', 'toetatud'] as const);

const URMAS: Look = { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'kiilas', shirt: '#7a3b2e', beard: true, pale: true };
const URMAS_TERVE: Look = { ...URMAS, pale: false };

export const urmas: Arc = {
  id: 'urmas',
  who: 'Urmas Kivi',
  look: { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'kiilas', shirt: '#7a3b2e', beard: true },
  visits: [
    {
      day: 5,
      slot: 1,
      id: 'd5-urmas',
      name: 'Urmas Kivi',
      look: URMAS,
      wants: t('urmas.d5.wants'),
      lines: [
        { text: t('urmas.d5.line1') },
        { text: t('urmas.d5.line2') },
        { text: t('urmas.d5.line3') },
      ],
      documents: [
        idCard({ name: 'Urmas Kivi', sex: 'M', born: '1968-01-11', expires: '22.06.2028', photo: { ...URMAS, pale: false } }),
        sickNote('Urmas Kivi', t('urmas.d5.doc2_reason'), 1),
      ],
      digilugu: [
        { date: '2025-10-03', text: t('urmas.d5.dl1') },
        { date: '2024-05-19', text: t('urmas.d5.dl2') },
      ],
      exam: {
        kraadiklaas: { result: t('urmas.d5.exam_kraadiklaas') },
        stetoskoop: { result: t('urmas.d5.exam_stetoskoop') },
        vererohk: { result: t('urmas.d5.exam_vererohk'), fact: 'exam.rr' },
        spaatel: { result: t('urmas.d5.exam_spaatel') },
      },
      correct: ['kiirabi'],
      diagnosis: 'infarkt',
      followUps: [
        { question: t('urmas.d5.followUps.0.question'), answer: t('urmas.d5.followUps.0.answer'), value: 'abi' },
        { question: t('urmas.d5.followUps.1.question'), answer: t('urmas.d5.followUps.1.answer'), value: 'abi' },
        { question: t('urmas.d5.followUps.2.question'), answer: t('urmas.d5.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('urmas.d5.wrong'),
      onWrong: { listSize: -30, burnout: 20, flag: F.suri },
      onCorrect: { listSize: 10, burnout: -5, flag: F.paastetud },
      reply: {
        kiirabi: t('urmas.d5.reply_kiirabi'),
        kinnita: t('urmas.d5.reply_kinnita'),
      },
    },
    {
      day: 9, slot: 3,
      id: 'd9-urmas',
      // Kuupäev digiloos ei tee muret ägedaks.
      acute: false,
      name: 'Urmas Kivi',
      look: URMAS_TERVE,
      ifFlag: F.paastetud,
      recurring: true,
      maieNote: t('urmas.d9.maie'),
      wants: t('urmas.d9.wants'),
      lines: [
        { text: t('urmas.d9.lines.0.text') },
        { text: t('urmas.d9.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Urmas Kivi', sex: 'M', born: '1968-01-11', expires: '22.06.2028', photo: { ...URMAS, pale: false } }),
        rxRenewal('Urmas Kivi', t('urmas.d9.documents.1.drug')),
      ],
      digilugu: [
        { date: '2026-12-19', text: t('urmas.d9.digilugu.0.text'), fact: 'dl.atorvastatiin' },
      ],
      exam: {
        kraadiklaas: { result: t('urmas.d9.exam.kraadiklaas.result') },
        stetoskoop: { result: t('urmas.d9.exam.stetoskoop.result') },
        vererohk: { result: t('urmas.d9.exam.vererohk.result'), fact: 'exam.rr' },
      },
      correct: ['kinnita'],
      followUps: [
        { question: t('urmas.d9.followUps.0.question'), answer: t('urmas.d9.followUps.0.answer'), value: 'tühi' },
        { question: t('urmas.d9.followUps.1.question'), answer: t('urmas.d9.followUps.1.answer'), value: 'tühi' },
        { question: t('urmas.d9.followUps.2.question'), answer: t('urmas.d9.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('urmas.d9.wrongReason'),
      onWrong: { listSize: -10 },
      reply: { kinnita: t('urmas.d9.reply.kinnita'), keeldu: t('urmas.d9.reply.keeldu') },
    },
    {
      day: 26, slot: 1,
      id: 'd26-urmas',
      name: 'Urmas Kivi',
      look: URMAS_TERVE,
      ifFlag: F.paastetud,
      recurring: true,
      maieNote: t('urmas.d26.maie'),
      wants: t('urmas.d26.wants'),
      lines: [
        { text: t('urmas.d26.lines.0.text') },
        { text: t('urmas.d26.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Urmas Kivi', sex: 'M', born: '1968-01-11', expires: '22.06.2028', photo: photoOf(URMAS_TERVE) }),
        { kind: 'muu', title: t('urmas.d26.documents.1.title'), fields: [{ label: t('urmas.d26.documents.1.fields.0.label'), value: t('urmas.d26.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('urmas.d26.documents.1.fields.1.label'), value: t('urmas.d26.documents.1.fields.1.value'), fact: 'estq.dep' }, { label: t('urmas.d26.documents.1.fields.2.label'), value: t('urmas.d26.documents.1.fields.2.value') }, { label: t('urmas.d26.documents.1.fields.3.label'), value: t('urmas.d26.documents.1.fields.3.value'), fact: 'estq.kurn' }, { label: t('urmas.d26.documents.1.fields.4.label'), value: t('urmas.d26.documents.1.fields.4.value'), fact: 'estq.suits' }] },
        sickNote('Urmas Kivi', t('urmas.d26.documents.2.reason'), 14),
      ],
      digilugu: [
        { date: '2026-12-19', text: t('urmas.d26.digilugu.0.text') },
        { date: '2027-01-20', text: t('urmas.d26.digilugu.1.text') },
      ],
      exam: {
        vererohk: { result: t('urmas.d26.exam.vererohk.result') },
        kraadiklaas: { result: t('urmas.d26.exam.kraadiklaas.result') },
        pulsoks: { result: t('urmas.d26.exam.pulsoks.result') },
        stetoskoop: { result: t('urmas.d26.exam.stetoskoop.result') },
      },
      correct: ['kinnita'],
      diagnosis: 'kurnatus',
      followUps: [
        { question: t('urmas.d26.followUps.0.question'), answer: t('urmas.d26.followUps.0.answer'), value: 'abi' },
        { question: t('urmas.d26.followUps.1.question'), answer: t('urmas.d26.followUps.1.answer'), value: 'abi' },
        { question: t('urmas.d26.followUps.2.question'), answer: t('urmas.d26.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('urmas.d26.wrongReason'),
      onCorrect: { flag: F.toetatud },
      onWrong: { listSize: -8, burnout: 5 },
      reply: { kinnita: t('urmas.d26.reply.kinnita'), keeldu: t('urmas.d26.reply.keeldu') },
    },
  ],
  notes: [
    { flag: F.suri, text: t('urmas.note_suri') },
    { flag: F.paastetud, text: t('urmas.note_paastetud') },
  ],
  fates: [
      { when: [F.suri], tone: 'bad', text: t('urmas.fate1') },
      { when: [F.paastetud, F.toetatud], tone: 'good', text: t('urmas.fate3') },
      { when: [F.paastetud], tone: 'good', text: t('urmas.fate2') },
    ],
};
