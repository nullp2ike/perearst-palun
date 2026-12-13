import { HAIR, SKIN } from '../../../art/patient';
import { t } from '../../../i18n';
import { idCard, sickNote } from '../../helpers';
import { arcFlags, type Arc } from '../types';

/** Loo lipud: kasuta `F.nimi`, mitte stringi — kirjaviga annab tüübivea. */
export const F = arcFlags('oliver', ['keelatud', 'leht'] as const);

export const oliver: Arc = {
  id: 'oliver',
  who: 'Oliver Raudsepp',
  look: { sex: 'M', age: 'teismeline', skin: SKIN.hele, hair: HAIR.punane, hairStyle: 'salk', shirt: '#5a3f8a' },
  visits: [
    {
      day: 2,
      slot: 3,
      id: 'd2-oliver',
      name: 'Oliver Raudsepp',
      look: { sex: 'M', age: 'teismeline', skin: SKIN.hele, hair: HAIR.punane, hairStyle: 'salk', shirt: '#5a3f8a' },
      wants: t('oliver.d2.wants'),
      lines: [
        { text: t('oliver.d2.line1'), fact: 'oliver.vanus', factLabel: t('oliver.d2.line1_fact') },
        { text: t('oliver.d2.line2') },
      ],
      documents: [
        idCard({ name: 'Oliver Raudsepp', sex: 'M', born: '2010-04-03', expires: '03.04.2030', photo: { sex: 'M', age: 'teismeline', skin: SKIN.hele, hair: HAIR.punane, hairStyle: 'salk', shirt: '#5a3f8a' } }),
        sickNote('Oliver Raudsepp', t('oliver.d2.doc2_reason'), 1),
      ],
      digilugu: [{ date: '2026-09-01', text: t('oliver.d2.dl1') }],
      discrepancies: [
        { facts: ['oliver.vanus', 'id.kood'], question: t('oliver.d2.q1'), answer: t('oliver.d2.a1') },
      ],
      correct: ['keeldu'],
      followUps: [
        { question: t('oliver.d2.followUps.0.question'), answer: t('oliver.d2.followUps.0.answer'), value: 'halb', effects: { listSize: -5 } },
        { question: t('oliver.d2.followUps.1.question'), answer: t('oliver.d2.followUps.1.answer'), value: 'tühi' },
        { question: t('oliver.d2.followUps.2.question'), answer: t('oliver.d2.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('oliver.d2.wrong'),
      onWrong: { auditRisk: 6 },
      onStamp: { kinnita: { flag: F.leht }, keeldu: { flag: F.keelatud } },
      reply: { keeldu: t('oliver.d2.reply_keeldu') },
    },
    {
      day: 4,
      slot: 4,
      id: 'd4-ulle',
      name: 'Ülle Raudsepp',
      look: { sex: 'N', age: 'kesk', skin: SKIN.hele, hair: HAIR.punane, hairStyle: 'nutt', shirt: '#36577a', glasses: true },
      wants: t('oliver.d4_ulle.wants'),
      ifFlag: F.leht,
      onArrive: { listSize: -10 },
      maieNote: t('oliver.d4_ulle.maie'),
      lines: [
        { text: t('oliver.d4_ulle.line1') },
        { text: t('oliver.d4_ulle.line2') },
        { text: t('oliver.d4_ulle.line3') },
      ],
      documents: [
        idCard({ name: 'Ülle Raudsepp', sex: 'N', born: '1979-09-12', expires: '09.03.2030', photo: { sex: 'N', age: 'kesk', skin: SKIN.hele, hair: HAIR.punane, hairStyle: 'nutt', shirt: '#36577a', glasses: true } }),
        sickNote('Ülle Raudsepp', t('oliver.d4_ulle.doc2_reason'), 3),
      ],
      digilugu: [{ date: '2025-03-01', text: t('oliver.d4_ulle.dl1') }],
      exam: {
        kraadiklaas: { result: t('oliver.d4_ulle.exam_kraadiklaas') },
        stetoskoop: { result: t('oliver.d4_ulle.exam_stetoskoop') },
        vererohk: { result: t('oliver.d4_ulle.exam_vererohk') },
        spaatel: { result: t('oliver.d4_ulle.exam_spaatel') },
      },
      correct: ['kinnita'],
      diagnosis: 'kulmetus',
      followUps: [
        { question: t('oliver.d4_ulle.followUps.0.question'), answer: t('oliver.d4_ulle.followUps.0.answer'), value: 'tühi' },
        { question: t('oliver.d4_ulle.followUps.1.question'), answer: t('oliver.d4_ulle.followUps.1.answer'), value: 'halb', effects: { listSize: -5 } },
        { question: t('oliver.d4_ulle.followUps.2.question'), answer: t('oliver.d4_ulle.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('oliver.d4_ulle.wrong'),
      onWrong: { listSize: -15 },
      reply: {
        kinnita: t('oliver.d4_ulle.reply_kinnita'),
        keeldu: t('oliver.d4_ulle.reply_keeldu'),
      },
    },
  ],
  fates: [
      { when: [F.leht], tone: 'bad', text: t('oliver.fate1') },
      { when: [F.keelatud], tone: 'good', text: t('oliver.fate2') },
    ],
};
