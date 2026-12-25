import { HAIR, SKIN } from '../../../art/patient';
import { t } from '../../../i18n';
import { idCard, megaNote, sickNote, startField } from '../../helpers';
import type { Document, Look } from '../../types';
import { arcFlags, type Arc } from '../types';

/** Loo lipud: kasuta `F.nimi`, mitte stringi — kirjaviga annab tüübivea. */
export const F = arcFlags('jaanus', ['aidatud', 'angerjas', 'b_keelatud', 'b_ravitud', 'keelatud', 'teine_keelatud', 'teine_leht'] as const);

const JAANUS: Look = { sex: 'M', age: 'kesk', skin: SKIN.keskmine, hair: HAIR.pruun, hairStyle: 'luhike', shirt: '#e8a33d', hat: '#d9632b' };
const JAANUS_PHOTO: Look = { ...JAANUS, hat: undefined };

/** Laos pildistatud memo. Jõuab sinuni mõlemal teel: naise kaudu (d4_a) või Jaanuse enda käest (d4_b). */
const APTEEK_MEMO = megaNote(t('jaanus.d4_b.doc3_title'), [
  { label: t('jaanus.d4_b.doc3_extra1_label'), value: t('jaanus.d4_b.doc3_extra1_value') },
  { label: t('jaanus.d4_b.doc3_extra2_label'), value: t('jaanus.d4_b.doc3_extra2_value') },
  { label: t('jaanus.d4_b.doc3_extra3_label'), value: t('jaanus.d4_b.doc3_extra3_value') },
  { label: t('jaanus.d4_b.doc3_extra4_label'), value: t('jaanus.d4_b.doc3_extra4_value') },
], 'apteek');

/** Hoolduslehe taotlus: Jaanus põetab ema, ise on ta terve. */
const careNote = (reason: string, days: number, from?: string): Document => ({
  kind: 'avaldus',
  title: t('jaanus.care.title'),
  fields: [
    { label: t('jaanus.care.carer'), value: 'Jaanus Põder', fact: 'avaldus.nimi' },
    { label: t('jaanus.care.sick'), value: t('jaanus.care.sickValue'), fact: 'avaldus.poetatav' },
    { label: t('jaanus.care.reason'), value: reason, fact: 'avaldus.pohjus' },
    { label: t('jaanus.care.days'), value: String(days), fact: 'avaldus.paevi' },
    ...(from ? [startField(from)] : []),
  ],
});

export const jaanus: Arc = {
  id: 'jaanus',
  who: 'Jaanus Põder',
  look: { sex: 'M', age: 'kesk', skin: SKIN.keskmine, hair: HAIR.pruun, hairStyle: 'luhike', shirt: '#e8a33d', hat: '#d9632b' },
  visits: [
    {
      day: 1,
      slot: 3,
      id: 'd1-jaanus',
      name: 'Jaanus Põder',
      look: { sex: 'M', age: 'kesk', skin: SKIN.keskmine, hair: HAIR.pruun, hairStyle: 'luhike', shirt: '#e8a33d', hat: '#d9632b' },
      wants: t('jaanus.d1.wants'),
      recurring: true,
      lines: [
        { text: t('jaanus.d1.line1') },
        { text: t('jaanus.d1.line2') },
        { text: t('jaanus.d1.line3') },
      ],
      documents: [
        idCard({ name: 'Jaanus Põder', sex: 'M', born: '1986-07-23', expires: '14.03.2028', photo: { sex: 'M', age: 'kesk', skin: SKIN.keskmine, hair: HAIR.pruun, hairStyle: 'luhike', shirt: '#e8a33d' } }),
        careNote(t('jaanus.d1.doc2_reason'), 5),
        {
          kind: 'muu',
          title: t('jaanus.d1.emo_title'),
          fields: [
            { label: t('jaanus.d1.emo_patient_label'), value: t('jaanus.d1.emo_patient') },
            { label: t('jaanus.d1.emo_diag_label'), value: t('jaanus.d1.emo_diag') },
            { label: t('jaanus.d1.emo_advice_label'), value: t('jaanus.d1.emo_advice') },
          ],
        },
      ],
      correct: ['kinnita'],
      followUps: [
        { question: t('jaanus.d1.followUps.0.question'), answer: t('jaanus.d1.followUps.0.answer'), value: 'tühi' },
        { question: t('jaanus.d1.followUps.1.question'), answer: t('jaanus.d1.followUps.1.answer'), value: 'abi' },
        { question: t('jaanus.d1.followUps.2.question'), answer: t('jaanus.d1.followUps.2.answer'), value: 'halb', effects: { burnout: 3 } },
      ],
      wrongReason: t('jaanus.d1.wrong'),
      onStamp: {
        kinnita: { flag: F.aidatud, listSize: 5 },
        keeldu: { flag: F.keelatud, burnout: 5 },
      },
      reply: {
        kinnita: t('jaanus.d1.reply_kinnita'),
        keeldu: t('jaanus.d1.reply_keeldu'),
      },
    },
    {
      day: 4,
      slot: 8,
      id: 'd4-jaanus-a',
      name: 'Jaanus Põder',
      look: JAANUS,
      wants: t('jaanus.d4_a.wants'),
      recurring: true,
      ifFlag: F.aidatud,
      lines: [
        { text: t('jaanus.d4_a.line1') },
        { text: t('jaanus.d4_a.line2') },
        { text: t('jaanus.d4_a.line3') },
        { text: t('jaanus.d4_a.line4') },
      ],
      documents: [
        idCard({ name: 'Jaanus Põder', sex: 'M', born: '1986-07-23', expires: '14.03.2028', photo: JAANUS_PHOTO }),
        sickNote('Jaanus Põder', t('jaanus.d4_a.doc2_reason'), 3, [startField('19.12.2026')]),
        APTEEK_MEMO,
      ],
      digilugu: [{ date: '2026-12-14', text: t('jaanus.d4_a.dl1'), fact: 'dl.jaanus' }],
      exam: {
        kraadiklaas: { result: t('jaanus.d4_a.exam_kraadiklaas') },
        stetoskoop: { result: t('jaanus.d4_a.exam_stetoskoop') },
        vererohk: { result: t('jaanus.d4_a.exam_vererohk') },
      },
      correct: ['keeldu'],
      diagnosis: 'terve',
      followUps: [
        { question: t('jaanus.d4_a.followUps.0.question'), answer: t('jaanus.d4_a.followUps.0.answer'), value: 'halb', effects: { listSize: -5 } },
        { question: t('jaanus.d4_a.followUps.1.question'), answer: t('jaanus.d4_a.followUps.1.answer'), value: 'tühi' },
        { question: t('jaanus.d4_a.followUps.2.question'), answer: t('jaanus.d4_a.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('jaanus.d4_a.wrong'),
      onWrong: { auditRisk: 15 },
      // Leht antakse ainult KINNITA-ga; muu vale tempel teist lehte ei tekita.
      onStamp: { kinnita: { flag: F.teine_leht }, saatekiri: { flag: F.teine_keelatud }, kiirabi: { flag: F.teine_keelatud } },
      onCorrect: { flag: F.teine_keelatud },
      bribe: { item: t('jaanus.d4_a.bribe_item'), icon: 'angerjas', remark: t('jaanus.d4_a.bribe_remark'), text: t('jaanus.d4_a.bribe_text'), accept: { auditRisk: 10, money: 35, flag: F.angerjas } },
      reply: { keeldu: t('jaanus.d4_a.reply_keeldu'), kinnita: t('jaanus.d4_a.reply_kinnita') },
    },
    {
      day: 4,
      slot: 9,
      id: 'd4-jaanus-b',
      name: 'Jaanus Põder',
      look: { ...JAANUS, hat: undefined, shirt: '#e0218a', pale: true },
      wants: t('jaanus.d4_b.wants'),
      recurring: true,
      ifFlag: F.keelatud,
      lines: [
        { text: t('jaanus.d4_b.line1') },
        { text: t('jaanus.d4_b.line2') },
        { text: t('jaanus.d4_b.line3') },
      ],
      documents: [
        idCard({ name: 'Jaanus Põder', sex: 'M', born: '1986-07-23', expires: '14.03.2028', photo: JAANUS_PHOTO }),
        sickNote('Jaanus Põder', t('jaanus.d4_b.doc2_reason'), 5),
        APTEEK_MEMO,
      ],
      digilugu: [{ date: '2026-12-14', text: t('jaanus.d4_b.dl1') }],
      exam: {
        kraadiklaas: { result: t('jaanus.d4_b.exam_kraadiklaas') },
        stetoskoop: { result: t('jaanus.d4_b.exam_stetoskoop') },
        vererohk: { result: t('jaanus.d4_b.exam_vererohk') },
      },
      correct: ['kinnita'],
      diagnosis: 'viirus',
      followUps: [
        { question: t('jaanus.d4_b.followUps.0.question'), answer: t('jaanus.d4_b.followUps.0.answer'), value: 'abi' },
        { question: t('jaanus.d4_b.followUps.1.question'), answer: t('jaanus.d4_b.followUps.1.answer'), value: 'tühi' },
        { question: t('jaanus.d4_b.followUps.2.question'), answer: t('jaanus.d4_b.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('jaanus.d4_b.wrong'),
      onWrong: { listSize: -10, flag: F.b_keelatud },
      onCorrect: { flag: F.b_ravitud },
      reply: { kinnita: t('jaanus.d4_b.reply_kinnita'), keeldu: t('jaanus.d4_b.reply_keeldu') },
    },
    {
      day: 6, slot: 3,
      id: 'd6-jaanus',
      name: 'Jaanus Põder',
      look: JAANUS,
      // Angerjas võeti vastu JA teine leht anti (angerja saab võtta ka keeldudes).
      ifFlag: F.angerjas,
      ifNotFlag: F.teine_keelatud,
      recurring: true,
      maieNote: t('jaanus.d6.maie'),
      wants: t('jaanus.d6.wants'),
      lines: [
        { text: t('jaanus.d6.lines.0.text'), fact: 'jaanus.ema', factLabel: t('jaanus.d6.line1_fact') },
        { text: t('jaanus.d6.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Jaanus Põder', sex: 'M', born: '1986-07-23', expires: '14.03.2028', photo: JAANUS_PHOTO }),
        careNote(t('jaanus.d6.documents.1.reason'), 7, '22.12.2026'),
      ],
      digilugu: [
        { date: '2026-12-14', text: t('jaanus.d6.digilugu.0.text'), fact: 'dl.jaanus' },
        { date: '2026-12-17', text: t('jaanus.d6.digilugu.1.text') },
        { date: '2026-12-18', text: t('jaanus.d6.digilugu.2.text'), fact: 'dl.ema' },
      ],
      discrepancies: [
        { facts: ['jaanus.ema', 'dl.ema'], question: t('jaanus.d6.q1'), answer: t('jaanus.d6.a1') },
      ],
      exam: {
        kraadiklaas: { result: t('jaanus.d6.exam.kraadiklaas.result') },
        stetoskoop: { result: t('jaanus.d6.exam.stetoskoop.result') },
        vererohk: { result: t('jaanus.d6.exam.vererohk.result') },
      },
      correct: ['keeldu'],
      followUps: [
        { question: t('jaanus.d6.followUps.0.question'), answer: t('jaanus.d6.followUps.0.answer'), value: 'tühi' },
        { question: t('jaanus.d6.followUps.1.question'), answer: t('jaanus.d6.followUps.1.answer'), value: 'tühi' },
        { question: t('jaanus.d6.followUps.2.question'), answer: t('jaanus.d6.followUps.2.answer'), value: 'halb', effects: { burnout: 3 } },
      ],
      wrongReason: t('jaanus.d6.wrongReason'),
      onWrong: { auditRisk: 15 },
      bribe: { item: t('jaanus.d6.bribe.item'), icon: 'angerjas', remark: t('jaanus.d6.bribe.remark'), text: t('jaanus.d6.bribe.text'), accept: { auditRisk: 12, money: 38 } },
      reply: { keeldu: t('jaanus.d6.reply.keeldu'), kinnita: t('jaanus.d6.reply.kinnita') },
    },
  ],
  fates: [
      { when: [F.teine_leht, F.angerjas], tone: 'bad', text: t('jaanus.fate1') },
      { when: [F.teine_leht], tone: 'neutral', text: t('jaanus.fate2') },
      { when: [F.aidatud], tone: 'good', text: t('jaanus.fate3') },
      { when: [F.b_ravitud], tone: 'good', text: t('jaanus.fate4') },
      { when: [F.b_keelatud], tone: 'bad', text: t('jaanus.fate6') },
      { when: [F.keelatud], tone: 'bad', text: t('jaanus.fate5') },
    ],
};
