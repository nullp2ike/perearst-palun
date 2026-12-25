import { HAIR, SKIN } from '../../../art/patient';
import { t } from '../../../i18n';
import { idCard, sickNote, startField } from '../../helpers';
import type { Look } from '../../types';
import { arcFlags, type Arc } from '../types';

/** Loo lipud: kasuta `F.nimi`, mitte stringi — kirjaviga annab tüübivea. */
export const F = arcFlags('katlin', ['keelatud', 'leht', 'leht2', 'lopuks_ei', 'paljastatud', 'ravitud', 'umbusk'] as const);

const KATLIN: Look = { sex: 'N', age: 'noor', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'pikk', shirt: '#c43b3b' };

export const katlin: Arc = {
  id: 'katlin',
  who: 'Kätlin Raud',
  look: { sex: 'N', age: 'noor', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'pikk', shirt: '#c43b3b' },
  visits: [
    {
      day: 3,
      slot: 1,
      id: 'd3-katlin',
      name: 'Kätlin Raud',
      look: { ...KATLIN, pale: true },
      wants: t('katlin.d3.wants'),
      lines: [
        { text: t('katlin.d3.line1'), fact: 'katlin.palavik', factLabel: t('katlin.d3.line1_fact') },
        { text: t('katlin.d3.line2') },
      ],
      documents: [
        idCard({ name: 'Kätlin Raud', sex: 'N', born: '2002-12-20', expires: '20.12.2031', photo: KATLIN }),
        sickNote('Kätlin Raud', t('katlin.d3.doc2_reason'), 3),
      ],
      digilugu: [{ date: '2026-07-04', text: t('katlin.d3.dl1') }],
      exam: {
        kraadiklaas: { result: t('katlin.d3.exam_kraadiklaas'), fact: 'exam.temp' },
        stetoskoop: { result: t('katlin.d3.exam_stetoskoop') },
        spaatel: { result: t('katlin.d3.exam_spaatel') },
      },
      discrepancies: [
        { facts: ['katlin.palavik', 'exam.temp'], question: t('katlin.d3.q1'), answer: t('katlin.d3.a1') },
      ],
      correct: ['keeldu'],
      diagnosis: 'terve',
      followUps: [
        { question: t('katlin.d3.followUps.0.question'), answer: t('katlin.d3.followUps.0.answer'), value: 'abi' },
        { question: t('katlin.d3.followUps.1.question'), answer: t('katlin.d3.followUps.1.answer'), value: 'halb', effects: { auditRisk: 5 } },
        { question: t('katlin.d3.followUps.2.question'), answer: t('katlin.d3.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('katlin.d3.wrong'),
      onWrong: { auditRisk: 8 },
      onStamp: { keeldu: { flag: F.keelatud }, kinnita: { flag: F.leht } },
      recurring: true,
      reply: { keeldu: t('katlin.d3.reply_keeldu'), kinnita: t('katlin.d3.reply_kinnita') },
    },
    {
      day: 5,
      slot: 7,
      id: 'd5-katlin-haige',
      name: 'Kätlin Raud',
      look: { sex: 'N', age: 'noor', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'pikk', shirt: '#c43b3b', pale: true },
      wants: t('katlin.d5_haige.wants'),
      recurring: true,
      ifFlag: F.keelatud,
      maieNote: t('katlin.d5_haige.maie'),
      lines: [
        { text: t('katlin.d5_haige.line1') },
        { text: t('katlin.d5_haige.line2') },
      ],
      documents: [
        idCard({ name: 'Kätlin Raud', sex: 'N', born: '2002-12-20', expires: '20.12.2031', photo: { sex: 'N', age: 'noor', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'pikk', shirt: '#c43b3b' } }),
        sickNote('Kätlin Raud', t('katlin.d5_haige.doc2_reason'), 5),
      ],
      digilugu: [{ date: '2026-12-16', text: t('katlin.d5_haige.dl1') }],
      exam: {
        kraadiklaas: { result: t('katlin.d5_haige.exam_kraadiklaas') },
        stetoskoop: { result: t('katlin.d5_haige.exam_stetoskoop') },
        vererohk: { result: t('katlin.d5_haige.exam_vererohk') },
        spaatel: { result: t('katlin.d5_haige.exam_spaatel') },
      },
      correct: ['kinnita'],
      diagnosis: 'viirus',
      followUps: [
        { question: t('katlin.d5_haige.followUps.0.question'), answer: t('katlin.d5_haige.followUps.0.answer'), value: 'halb', effects: { burnout: 3 } },
        { question: t('katlin.d5_haige.followUps.1.question'), answer: t('katlin.d5_haige.followUps.1.answer'), value: 'abi' },
        { question: t('katlin.d5_haige.followUps.2.question'), answer: t('katlin.d5_haige.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('katlin.d5_haige.wrong'),
      onCorrect: { flag: F.ravitud },
      onWrong: { flag: F.umbusk, listSize: -10 },
      reply: {
        kinnita: t('katlin.d5_haige.reply_kinnita'),
        keeldu: t('katlin.d5_haige.reply_keeldu'),
      },
    },
    {
      day: 5,
      slot: 8,
      id: 'd5-katlin-jalle',
      name: 'Kätlin Raud',
      look: { sex: 'N', age: 'noor', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'pikk', shirt: '#1c1c1c' },
      wants: t('katlin.d5_jalle.wants'),
      recurring: true,
      ifFlag: F.leht,
      onArrive: { auditRisk: 10 },
      maieNote: t('katlin.d5_jalle.maie'),
      lines: [
        { text: t('katlin.d5_jalle.line1') },
        { text: t('katlin.d5_jalle.line2'), fact: 'katlin.palavik2', factLabel: t('katlin.d5_jalle.line2_fact') },
      ],
      documents: [
        idCard({ name: 'Kätlin Raud', sex: 'N', born: '2002-12-20', expires: '20.12.2031', photo: { sex: 'N', age: 'noor', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'pikk', shirt: '#c43b3b' } }),
        sickNote('Kätlin Raud', t('katlin.d5_jalle.doc2_reason'), 3, [startField('19.12.2026')]),
        {
          kind: 'muu',
          title: t('katlin.d5_jalle.doc3_title'),
          fields: [
            { label: t('katlin.d5_jalle.doc3_field1_label'), value: t('katlin.d5_jalle.doc3_field1_value') },
            { label: t('katlin.d5_jalle.doc3_field2_label'), value: t('katlin.d5_jalle.doc3_field2_value'), fact: 'insta' },
          ],
        },
      ],
      digilugu: [{ date: '2026-12-16', text: t('katlin.d5_jalle.dl1'), fact: 'dl.katlin' }],
      exam: {
        kraadiklaas: { result: t('katlin.d5_jalle.exam_kraadiklaas'), fact: 'exam.temp' },
        stetoskoop: { result: t('katlin.d5_jalle.exam_stetoskoop') },
        vererohk: { result: t('katlin.d5_jalle.exam_vererohk') },
      },
      discrepancies: [
        { facts: ['katlin.palavik2', 'exam.temp'], question: t('katlin.d5_jalle.q1'), answer: t('katlin.d5_jalle.a1') },
        { facts: ['dl.katlin', 'insta'], question: t('katlin.d5_jalle.q2'), answer: t('katlin.d5_jalle.a2'), onFound: { flag: F.paljastatud } },
      ],
      correct: ['keeldu'],
      diagnosis: 'terve',
      followUps: [
        { question: t('katlin.d5_jalle.followUps.0.question'), answer: t('katlin.d5_jalle.followUps.0.answer'), value: 'tühi' },
        { question: t('katlin.d5_jalle.followUps.1.question'), answer: t('katlin.d5_jalle.followUps.1.answer'), value: 'halb', effects: { listSize: -5 } },
        { question: t('katlin.d5_jalle.followUps.2.question'), answer: t('katlin.d5_jalle.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('katlin.d5_jalle.wrong'),
      onWrong: { auditRisk: 15 },
      onStamp: { kinnita: { flag: F.leht2 } },
      onCorrect: { flag: F.lopuks_ei },
      reply: {
        keeldu: t('katlin.d5_jalle.reply_keeldu'),
        kinnita: t('katlin.d5_jalle.reply_kinnita'),
      },
    },
  ],
  notes: [
    { flag: F.paljastatud, text: t('katlin.note_paljastatud') },
  ],
  fates: [
      { when: [F.leht2], tone: 'bad', text: t('katlin.fate1') },
      { when: [F.umbusk], tone: 'bad', text: t('katlin.fate2') },
      { when: [F.ravitud], tone: 'good', text: t('katlin.fate3') },
      { when: [F.lopuks_ei], tone: 'neutral', text: t('katlin.fate4') },
      { when: [F.keelatud], tone: 'neutral', text: t('katlin.fate5') },
      { when: [F.leht], tone: 'neutral', text: t('katlin.fate6') },
    ],
};
