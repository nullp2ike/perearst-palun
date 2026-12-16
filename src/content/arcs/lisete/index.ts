import { HAIR, SKIN } from '../../../art/patient';
import { STREP_POSITIVE } from '../../reference';
import { t } from '../../../i18n';
import { idCard, photoOf, referralRequest } from '../../helpers';
import type { Document, Look } from '../../types';
import { arcFlags, type Arc } from '../types';

/** Loo lipud: kasuta `F.nimi`, mitte stringi — kirjaviga annab tüübivea. */
export const F = arcFlags('lisete', ['kodus', 'lasteaeda', 'tunnistas', 'ravitud', 'ravimata', 'terve', 'angiin'] as const);

const LISETE: Look = { sex: 'N', age: 'laps', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'nutt', shirt: '#e07aa0' };
const ID = { name: 'Lisete Saar', sex: 'N' as const, born: '2020-03-08', expires: '08.03.2030', photo: LISETE };

/** Lasteaia tõend („laps on terve"), mida isa palub. */
function kindergartenNote(): Document {
  return {
    kind: 'muu',
    title: t('lisete.note.title'),
    fields: [
      { label: t('lisete.note.child'), value: 'Lisete Saar', fact: 'avaldus.nimi' },
      { label: t('lisete.note.statement'), value: t('lisete.note.statementValue'), fact: 'tõend.sisu' },
      { label: t('lisete.note.requester'), value: t('lisete.note.requesterValue'), fact: 'tõend.taotleja' },
    ],
  };
}

export const lisete: Arc = {
  id: 'lisete',
  who: 'Lisete Saar',
  look: LISETE,
  visits: [
    {
      day: 3,
      slot: 3,
      id: 'd3-lisete',
      recurring: true,
      name: 'Lisete Saar',
      companion: t('lisete.companion'),
      look: { ...LISETE, pale: true },
      wants: t('lisete.d3.wants'),
      lines: [
        { text: t('lisete.d3.line1'), fact: 'lisete.terve', factLabel: t('lisete.d3.line1_fact') },
        { text: t('lisete.d3.line2') },
        { text: t('lisete.d3.line3'), byPatient: true },
      ],
      documents: [idCard({ ...ID, photo: photoOf(LISETE) }), kindergartenNote()],
      digilugu: [
        { date: '2026-12-02', text: t('lisete.d3.dl1') },
        { date: '2026-11-18', text: t('lisete.d3.dl2') },
      ],
      exam: {
        kraadiklaas: { result: t('lisete.d3.exam_kraadiklaas'), fact: 'exam.temp' },
        stetoskoop: { result: t('lisete.d3.exam_stetoskoop') },
        spaatel: { result: t('lisete.d3.exam_spaatel') },
      },
      discrepancies: [
        { facts: ['lisete.terve', 'exam.temp'], question: t('lisete.d3.q1'), answer: t('lisete.d3.a1'), onFound: { flag: F.tunnistas } },
      ],
      correct: ['keeldu'],
      diagnosis: 'viirus',
      followUps: [
        { question: t('lisete.d3.followUps.0.question'), answer: t('lisete.d3.followUps.0.answer'), value: 'halb', effects: { burnout: 4 } },
        { question: t('lisete.d3.followUps.1.question'), answer: t('lisete.d3.followUps.1.answer'), byPatient: true, value: 'abi' },
        { question: t('lisete.d3.followUps.2.question'), answer: t('lisete.d3.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('lisete.d3.wrong'),
      onWrong: { listSize: -5 },
      onStamp: { keeldu: { flag: F.kodus, burnout: 2 }, kinnita: { flag: F.lasteaeda } },
      reply: { keeldu: t('lisete.d3.reply_keeldu'), kinnita: t('lisete.d3.reply_kinnita') },
    },
    {
      day: 5,
      slot: 4,
      id: 'd5-lisete-kopsud',
      ifFlag: F.lasteaeda,
      recurring: true,
      name: 'Lisete Saar',
      companion: t('lisete.companion'),
      look: { ...LISETE, pale: true },
      maieNote: t('lisete.d5_kopsud.maie'),
      wants: t('lisete.d5_kopsud.wants'),
      lines: [
        { text: t('lisete.d5_kopsud.line1') },
        { text: t('lisete.d5_kopsud.line2') },
        { text: t('lisete.d5_kopsud.line3'), byPatient: true },
      ],
      documents: [idCard({ ...ID, photo: photoOf(LISETE) }), referralRequest('Lisete Saar', t('lisete.d5_kopsud.doc2_to'), t('lisete.d5_kopsud.doc2_reason'))],
      digilugu: [{ date: '2026-12-16', text: t('lisete.d5_kopsud.dl1') }],
      exam: {
        kraadiklaas: { result: t('lisete.d5_kopsud.exam_kraadiklaas') },
        stetoskoop: { result: t('lisete.d5_kopsud.exam_stetoskoop') },
        vererohk: { result: t('lisete.d5_kopsud.exam_vererohk') },
        spaatel: { result: t('lisete.d5_kopsud.exam_spaatel') },
      },
      correct: ['saatekiri', 'kiirabi'],
      diagnosis: 'kopsupoletik',
      followUps: [
        { question: t('lisete.d5_kopsud.followUps.0.question'), answer: t('lisete.d5_kopsud.followUps.0.answer'), value: 'abi' },
        { question: t('lisete.d5_kopsud.followUps.1.question'), answer: t('lisete.d5_kopsud.followUps.1.answer'), value: 'halb', effects: { burnout: 5 } },
        { question: t('lisete.d5_kopsud.followUps.2.question'), answer: t('lisete.d5_kopsud.followUps.2.answer'), byPatient: true, value: 'abi' },
      ],
      wrongReason: t('lisete.d5_kopsud.wrong'),
      onCorrect: { flag: F.ravitud },
      onWrong: { flag: F.ravimata, listSize: -15, burnout: 8 },
      reply: {
        saatekiri: t('lisete.d5_kopsud.reply_saatekiri'),
        kiirabi: t('lisete.d5_kopsud.reply_kiirabi'),
        kinnita: t('lisete.d5_kopsud.reply_kinnita'),
      },
    },
    {
      day: 5,
      slot: 4,
      id: 'd5-lisete-hooldus',
      ifFlag: F.kodus,
      recurring: true,
      name: 'Lisete Saar',
      companion: t('lisete.companion'),
      look: LISETE,
      maieNote: t('lisete.d5_hooldus.maie'),
      wants: t('lisete.d5_hooldus.wants'),
      lines: [
        { text: t('lisete.d5_hooldus.line1') },
        { text: t('lisete.d5_hooldus.line2'), byPatient: true },
        { text: t('lisete.d5_hooldus.line3') },
      ],
      documents: [
        idCard(ID),
        {
          kind: 'avaldus',
          title: t('lisete.care.title'),
          fields: [
            { label: t('lisete.note.child'), value: 'Lisete Saar', fact: 'avaldus.nimi' },
            { label: t('lisete.care.carer'), value: t('lisete.note.requesterValue'), fact: 'avaldus.hooldaja' },
            { label: t('doc.reason'), value: t('lisete.d5_hooldus.doc2_reason'), fact: 'avaldus.pohjus' },
            { label: t('doc.days'), value: '2', fact: 'avaldus.paevi' },
          ],
        },
      ],
      digilugu: [
        { date: '2026-12-02', text: t('lisete.d3.dl1') },
        { date: '2026-12-16', text: t('lisete.d5_hooldus.dl1') },
      ],
      exam: {
        kraadiklaas: { result: t('lisete.d5_hooldus.exam_kraadiklaas') },
        stetoskoop: { result: t('lisete.d5_hooldus.exam_stetoskoop') },
        spaatel: { result: t('lisete.d5_hooldus.exam_spaatel') },
      },
      correct: ['kinnita'],
      diagnosis: 'viirus',
      followUps: [
        { question: t('lisete.d5_hooldus.followUps.0.question'), answer: t('lisete.d5_hooldus.followUps.0.answer'), byPatient: true, value: 'tühi' },
        { question: t('lisete.d5_hooldus.followUps.1.question'), answer: t('lisete.d5_hooldus.followUps.1.answer'), byPatient: true, value: 'abi' },
        { question: t('lisete.d5_hooldus.followUps.2.question'), answer: t('lisete.d5_hooldus.followUps.2.answer'), value: 'halb', effects: { listSize: -5 } },
      ],
      wrongReason: t('lisete.d5_hooldus.wrong'),
      onCorrect: { flag: F.terve, burnout: -3 },
      reply: { kinnita: t('lisete.d5_hooldus.reply_kinnita'), keeldu: t('lisete.d5_hooldus.reply_keeldu') },
    },
    {
      day: 17, slot: 3,
      id: 'd17-lisete',
      name: 'Lisete Saar',
      look: LISETE,
      ifFlag: F.terve,
      recurring: true,
      companion: t('lisete.d17.companion'),
      maieNote: t('lisete.d17.maie'),
      wants: t('lisete.d17.wants'),
      lines: [
        { text: t('lisete.d17.lines.0.text') },
        { text: t('lisete.d17.lines.1.text'), byPatient: true },
        { text: t('lisete.d17.lines.2.text') },
      ],
      documents: [
        idCard({ name: 'Lisete Saar', sex: 'N', born: '2020-03-08', expires: '08.03.2030', photo: photoOf(LISETE) }),
        { kind: 'avaldus', title: t('lisete.d17.documents.1.title'), fields: [{ label: t('lisete.d17.documents.1.fields.0.label'), value: t('lisete.d17.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('lisete.d17.documents.1.fields.1.label'), value: t('lisete.d17.documents.1.fields.1.value'), fact: 'avaldus.taotleja' }, { label: t('lisete.d17.documents.1.fields.2.label'), value: t('lisete.d17.documents.1.fields.2.value') }] },
      ],
      digilugu: [
        { date: '2026-12-18', text: t('lisete.d17.digilugu.0.text') },
      ],
      exam: {
        kraadiklaas: { result: t('lisete.d17.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('lisete.d17.exam.stetoskoop.result') },
        spaatel: { result: t('lisete.d17.exam.spaatel.result'), fact: 'exam.kurk' },
        streptotest: STREP_POSITIVE,
      },
      correct: ['kinnita'],
      auditTool: 'spaatel',
      diagnosis: 'angiin',
      followUps: [
        { question: t('lisete.d17.followUps.0.question'), answer: t('lisete.d17.followUps.0.answer'), value: 'abi', byPatient: true },
        { question: t('lisete.d17.followUps.1.question'), answer: t('lisete.d17.followUps.1.answer'), value: 'abi' },
        { question: t('lisete.d17.followUps.2.question'), answer: t('lisete.d17.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('lisete.d17.wrongReason'),
      onCorrect: { flag: F.angiin, burnout: -2 },
      onWrong: { listSize: -10, burnout: 6 },
      reply: { kinnita: t('lisete.d17.reply.kinnita'), keeldu: t('lisete.d17.reply.keeldu') },
    },
  ],
  notes: [{ flag: F.ravimata, text: t('lisete.note_ravimata') }],
  fates: [
    { when: [F.terve, F.angiin], tone: 'good', text: t('lisete.fate7') },
    { when: [F.ravimata], tone: 'bad', text: t('lisete.fate1') },
    { when: [F.ravitud], tone: 'neutral', text: t('lisete.fate2') },
    { when: [F.terve], tone: 'good', text: t('lisete.fate3') },
    { when: [F.tunnistas, F.kodus], tone: 'good', text: t('lisete.fate6') },
    { when: [F.kodus], tone: 'good', text: t('lisete.fate4') },
    { when: [F.lasteaeda], tone: 'bad', text: t('lisete.fate5') },
  ],
};
