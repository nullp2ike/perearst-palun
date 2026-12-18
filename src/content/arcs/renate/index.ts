import { HAIR, SKIN } from '../../../art/patient';
import { t } from '../../../i18n';
import { idCard, sickNote, startField } from '../../helpers';
import { arcFlags, type Arc } from '../types';

/** Loo lipud: kasuta `F.nimi`, mitte stringi — kirjaviga annab tüübivea. */
export const F = arcFlags('renate', ['keelatud', 'tagantjarele', 'tenerife'] as const);

export const renate: Arc = {
  id: 'renate',
  who: 'Renate Sepp',
  look: { sex: 'N', age: 'kesk', skin: SKIN.keskmine, hair: HAIR.must, hairStyle: 'pikk', shirt: '#2e8b9a' },
  visits: [
    {
      day: 2,
      slot: 6,
      id: 'd2-renate',
      name: 'Renate Sepp',
      look: { sex: 'N', age: 'kesk', skin: SKIN.keskmine, hair: HAIR.must, hairStyle: 'pikk', shirt: '#2e8b9a' },
      wants: t('renate.d2.wants'),
      lines: [
        { text: t('renate.d2.line1') },
        { text: t('renate.d2.line2'), fact: 'renate.terve', factLabel: t('renate.d2.line2_fact') },
        { text: t('renate.d2.line3') },
      ],
      documents: [
        idCard({ name: 'Renate Sepp', sex: 'N', born: '1990-05-21', expires: '18.08.2030', photo: { sex: 'N', age: 'kesk', skin: SKIN.keskmine, hair: HAIR.must, hairStyle: 'pikk', shirt: '#2e8b9a' } }),
        sickNote('Renate Sepp', t('renate.d2.doc2_reason'), 3, [startField('07.12.2026')]),
      ],
      digilugu: [{ date: '2026-03-02', text: t('renate.d2.dl1') }],
      discrepancies: [
        {
          facts: ['avaldus.alates', 'kuupaev'],
          question: t('renate.d2.q1'),
          answer: t('renate.d2.a1'),
          onFound: { flag: F.tenerife },
        },
      ],
      correct: ['keeldu'],
      followUps: [
        { question: t('renate.d2.followUps.0.question'), answer: t('renate.d2.followUps.0.answer'), value: 'tühi' },
        { question: t('renate.d2.followUps.1.question'), answer: t('renate.d2.followUps.1.answer'), value: 'halb', effects: { auditRisk: 5 } },
        { question: t('renate.d2.followUps.2.question'), answer: t('renate.d2.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('renate.d2.wrong'),
      onWrong: { auditRisk: 10 },
      onStamp: { kinnita: { flag: F.tagantjarele }, keeldu: { flag: F.keelatud } },
      reply: {
        keeldu: t('renate.d2.reply_keeldu'),
        kinnita: t('renate.d2.reply_kinnita'),
      },
    },
  ],
  calls: [
    {
      day: 4,
      atMinute: 200,
      ifFlag: F.tagantjarele,
      caller: t('renate.call_d4.caller'),
      topic: t('renate.call_d4.topic'),
      text: t('renate.call_d4.text'),
      options: [
        { label: t('renate.call_d4.opt1_label'), reply: t('renate.call_d4.opt1_reply'), effects: { auditRisk: 15 } },
        { label: t('renate.call_d4.opt2_label'), reply: t('renate.call_d4.opt2_reply'), effects: { auditRisk: 15, burnout: 3 } },
      ],
      ignore: { note: t('renate.call_d4.ignore'), effects: { auditRisk: 15 } },
      cost: 6,
    },
  ],
  fates: [
      { when: [F.tagantjarele], tone: 'bad', text: t('renate.fate1') },
      { when: [F.keelatud, F.tenerife], tone: 'good', text: t('renate.fate2') },
      { when: [F.keelatud], tone: 'neutral', text: t('renate.fate3') },
    ],
};
