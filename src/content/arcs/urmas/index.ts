import { HAIR, SKIN } from '../../../art/patient';
import { t } from '../../../i18n';
import { idCard, sickNote } from '../../helpers';
import type { Look } from '../../types';
import { arcFlags, type Arc } from '../types';

/** Loo lipud: kasuta `F.nimi`, mitte stringi — kirjaviga annab tüübivea. */
export const F = arcFlags('urmas', ['paastetud', 'suri'] as const);

const URMAS: Look = { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'kiilas', shirt: '#7a3b2e', beard: true, pale: true };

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
  ],
  notes: [
    { flag: F.suri, text: t('urmas.note_suri') },
    { flag: F.paastetud, text: t('urmas.note_paastetud') },
  ],
  fates: [
      { when: [F.suri], tone: 'bad', text: t('urmas.fate1') },
      { when: [F.paastetud], tone: 'good', text: t('urmas.fate2') },
    ],
};
