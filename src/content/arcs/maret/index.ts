import { HAIR, SKIN } from '../../../art/patient';
import { FLU_POSITIVE } from '../../reference';
import { t } from '../../../i18n';
import { idCard, photoOf, rxRenewal } from '../../helpers';
import type { Look } from '../../types';
import { arcFlags, type Arc } from '../types';

/** Loo lipud: kasuta `F.nimi`, mitte stringi — kirjaviga annab tüübivea. */
export const F = arcFlags('maret', ['vaktsineeritud', 'solvunud', 'haige', 'ravita'] as const);

const MARET: Look = { sex: 'N', age: 'kesk', skin: SKIN.hele, hair: HAIR.punane, hairStyle: 'luhike', shirt: '#5b8c85' };
const MARET_HAIGE: Look = { ...MARET, pale: true };
const ID = () => idCard({ name: 'Maret Kukk', sex: 'N', born: '1968-07-22', expires: '03.03.2030', photo: photoOf(MARET) });

/** Maret Kukk, 58, astma: ei usalda eritarne võõrkeelset pakendit. Kui arst teda ei veena, tuleb ta epideemia ajal gripiga. */
export const maret: Arc = {
  id: 'maret',
  who: 'Maret Kukk',
  look: MARET,
  visits: [
    {
      day: 17, slot: 3,
      id: 'd17-maret',
      name: 'Maret Kukk',
      look: MARET,
      wants: t('maret.d17.wants'),
      lines: [{ text: t('maret.d17.lines.0') }, { text: t('maret.d17.lines.1') }],
      documents: [ID(), rxRenewal('Maret Kukk', t('maret.d17.drug'))],
      digilugu: [{ date: '2014-02-03', text: t('maret.digilugu') }],
      exam: {
        stetoskoop: { result: t('maret.d17.exam.stetoskoop') },
        kraadiklaas: { result: t('maret.d17.exam.kraadiklaas') },
      },
      correct: ['kinnita'],
      diagnosis: 'dokument',
      followUps: [
        { question: t('maret.d17.followUps.0.question'), answer: t('maret.d17.followUps.0.answer'), value: 'abi' },
        { question: t('maret.d17.followUps.1.question'), answer: t('maret.d17.followUps.1.answer'), value: 'tühi' },
        { question: t('maret.d17.followUps.2.question'), answer: t('maret.d17.followUps.2.answer'), value: 'tühi' },
      ],
      hesitant: {
        topic: 'vaktsiin',
        worry: t('maret.d17.worry'),
        flag: F.vaktsineeritud,
        options: [
          { text: t('maret.d17.persuade.0.text'), reply: t('maret.d17.persuade.0.reply'), result: 'veendunud' },
          { text: t('maret.d17.persuade.1.text'), reply: t('maret.d17.persuade.1.reply'), result: 'neutraalne' },
          { text: t('maret.d17.persuade.2.text'), reply: t('maret.d17.persuade.2.reply'), result: 'arritatud', effects: { listSize: -3, flag: F.solvunud } },
        ],
      },
      wrongReason: t('maret.d17.wrongReason'),
      onWrong: { listSize: -5 },
      reply: { kinnita: t('maret.d17.reply.kinnita'), keeldu: t('maret.d17.reply.keeldu') },
    },
    {
      day: 23, slot: 2,
      id: 'd23-maret',
      name: 'Maret Kukk',
      look: MARET_HAIGE,
      ifNotFlag: F.vaktsineeritud,
      recurring: true,
      maieNote: t('maret.d23.maie'),
      wants: t('maret.d23.wants'),
      lines: [{ text: t('maret.d23.lines.0') }, { text: t('maret.d23.lines.1') }],
      documents: [
        ID(),
        { kind: 'retsept', title: t('maret.d23.doc.title'), fields: [{ label: t('doc.patient'), value: 'Maret Kukk', fact: 'avaldus.nimi' }, { label: t('doc.drug'), value: t('maret.d23.doc.drug'), fact: 'retsept.ravim' }, { label: t('maret.d23.doc.reasonLabel'), value: t('maret.d23.doc.reason') }] },
      ],
      digilugu: [{ date: '2014-02-03', text: t('maret.digilugu') }],
      exam: {
        kraadiklaas: { result: t('maret.d23.exam.kraadiklaas'), fact: 'exam.temp' },
        stetoskoop: { result: t('maret.d23.exam.stetoskoop') },
        pulsoks: { result: t('maret.d23.exam.pulsoks'), fact: 'exam.spo2' },
        kiirtest: FLU_POSITIVE,
      },
      correct: ['kinnita'],
      diagnosis: 'gripp',
      followUps: [
        { question: t('maret.d23.followUps.0.question'), answer: t('maret.d23.followUps.0.answer'), value: 'abi' },
        { question: t('maret.d23.followUps.1.question'), answer: t('maret.d23.followUps.1.answer'), value: 'abi' },
        { question: t('maret.d23.followUps.2.question'), answer: t('maret.d23.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('maret.d23.wrongReason'),
      onCorrect: { flag: F.haige },
      onWrong: { flag: F.ravita, listSize: -8, burnout: 4 },
      reply: { kinnita: t('maret.d23.reply.kinnita'), keeldu: t('maret.d23.reply.keeldu') },
    },
  ],
  notes: [{ flag: F.vaktsineeritud, text: t('maret.note_vaktsineeritud') }],
  fates: [
    { when: [F.vaktsineeritud], tone: 'good', text: t('maret.fate.vaktsineeritud') },
    { when: [F.ravita], tone: 'bad', text: t('maret.fate.ravita') },
    { when: [F.solvunud], tone: 'neutral', text: t('maret.fate.solvunud') },
    { when: [F.haige], tone: 'neutral', text: t('maret.fate.haige') },
  ],
};
