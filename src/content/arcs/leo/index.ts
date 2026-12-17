import { HAIR, SKIN } from '../../../art/patient';
import { FLU_POSITIVE } from '../../reference';
import { t } from '../../../i18n';
import { idCard, photoOf, rxRenewal } from '../../helpers';
import type { Look } from '../../types';
import { arcFlags, type Arc } from '../types';

/** Loo lipud: kasuta `F.nimi`, mitte stringi — kirjaviga annab tüübivea. */
export const F = arcFlags('leo', ['vaktsineeritud', 'solvunud', 'haige', 'ravita'] as const);

const LEO: Look = { sex: 'M', age: 'vana', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'luhike', shirt: '#7a6a4f', glasses: true };
const LEO_HAIGE: Look = { ...LEO, pale: true };
const ID = () => idCard({ name: 'Leo Tõnisson', sex: 'M', born: '1955-03-09', expires: '14.05.2029', photo: photoOf(LEO) });

/** Leo Tõnisson, 71: arvab, et mullune vaktsiin andis talle gripi. Kui arst teda ei veena, tuleb ta epideemia ajal gripiga. */
export const leo: Arc = {
  id: 'leo',
  who: 'Leo Tõnisson',
  look: LEO,
  visits: [
    {
      day: 13, slot: 3,
      id: 'd13-leo',
      name: 'Leo Tõnisson',
      look: LEO,
      wants: t('leo.d13.wants'),
      lines: [{ text: t('leo.d13.lines.0') }, { text: t('leo.d13.lines.1') }],
      documents: [ID(), rxRenewal('Leo Tõnisson', t('leo.d13.drug'))],
      digilugu: [
        { date: '2019-05-14', text: t('leo.digilugu') },
        { date: '2025-10-20', text: t('leo.d13.digilugu.1') },
      ],
      exam: {
        vererohk: { result: t('leo.d13.exam.vererohk') },
        stetoskoop: { result: t('leo.d13.exam.stetoskoop') },
      },
      correct: ['kinnita'],
      diagnosis: 'dokument',
      followUps: [
        { question: t('leo.d13.followUps.0.question'), answer: t('leo.d13.followUps.0.answer'), value: 'tühi' },
        { question: t('leo.d13.followUps.1.question'), answer: t('leo.d13.followUps.1.answer'), value: 'abi' },
        { question: t('leo.d13.followUps.2.question'), answer: t('leo.d13.followUps.2.answer'), value: 'abi' },
      ],
      hesitant: {
        topic: 'vaktsiin',
        worry: t('leo.d13.worry'),
        flag: F.vaktsineeritud,
        options: [
          { text: t('leo.d13.persuade.0.text'), reply: t('leo.d13.persuade.0.reply'), result: 'arritatud', effects: { listSize: -3, flag: F.solvunud } },
          { text: t('leo.d13.persuade.1.text'), reply: t('leo.d13.persuade.1.reply'), result: 'veendunud' },
          { text: t('leo.d13.persuade.2.text'), reply: t('leo.d13.persuade.2.reply'), result: 'neutraalne' },
        ],
      },
      wrongReason: t('leo.d13.wrongReason'),
      onWrong: { listSize: -5 },
      reply: { kinnita: t('leo.d13.reply.kinnita'), keeldu: t('leo.d13.reply.keeldu') },
    },
    {
      day: 21, slot: 2,
      id: 'd21-leo',
      name: 'Leo Tõnisson',
      look: LEO_HAIGE,
      ifNotFlag: F.vaktsineeritud,
      recurring: true,
      maieNote: t('leo.d21.maie'),
      wants: t('leo.d21.wants'),
      lines: [{ text: t('leo.d21.lines.0') }, { text: t('leo.d21.lines.1') }],
      documents: [
        ID(),
        { kind: 'retsept', title: t('leo.d21.doc.title'), fields: [{ label: t('doc.patient'), value: 'Leo Tõnisson', fact: 'avaldus.nimi' }, { label: t('doc.drug'), value: t('leo.d21.doc.drug'), fact: 'retsept.ravim' }, { label: t('leo.d21.doc.reasonLabel'), value: t('leo.d21.doc.reason') }] },
      ],
      digilugu: [{ date: '2019-05-14', text: t('leo.digilugu') }],
      exam: {
        kraadiklaas: { result: t('leo.d21.exam.kraadiklaas'), fact: 'exam.temp' },
        stetoskoop: { result: t('leo.d21.exam.stetoskoop') },
        vererohk: { result: t('leo.d21.exam.vererohk') },
        kiirtest: FLU_POSITIVE,
      },
      correct: ['kinnita'],
      diagnosis: 'gripp',
      followUps: [
        { question: t('leo.d21.followUps.0.question'), answer: t('leo.d21.followUps.0.answer'), value: 'abi' },
        { question: t('leo.d21.followUps.1.question'), answer: t('leo.d21.followUps.1.answer'), value: 'abi' },
        { question: t('leo.d21.followUps.2.question'), answer: t('leo.d21.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('leo.d21.wrongReason'),
      onCorrect: { flag: F.haige },
      onWrong: { flag: F.ravita, listSize: -8, burnout: 4 },
      reply: { kinnita: t('leo.d21.reply.kinnita'), keeldu: t('leo.d21.reply.keeldu') },
    },
  ],
  notes: [{ flag: F.vaktsineeritud, text: t('leo.note_vaktsineeritud') }],
  fates: [
    { when: [F.vaktsineeritud], tone: 'good', text: t('leo.fate.vaktsineeritud') },
    { when: [F.ravita], tone: 'bad', text: t('leo.fate.ravita') },
    { when: [F.solvunud], tone: 'neutral', text: t('leo.fate.solvunud') },
    { when: [F.haige], tone: 'neutral', text: t('leo.fate.haige') },
  ],
};
