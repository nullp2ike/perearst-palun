import { HAIR, SKIN } from '../../../art/patient';
import { t } from '../../../i18n';
import { idCard, photoOf, sickNote } from '../../helpers';
import type { Look } from '../../types';
import { arcFlags, type Arc } from '../types';

/** Loo lipud: kasuta `F.nimi`, mitte stringi — kirjaviga annab tüübivea. */
export const F = arcFlags('triin', ['keelatud', 'usaldab'] as const);

const TRIIN: Look = { sex: 'N', age: 'noor', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'nutt', shirt: '#e7a1c0', pale: true };


export const triin: Arc = {
  id: 'triin',
  who: 'Triin Laur',
  look: { sex: 'N', age: 'noor', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'nutt', shirt: '#e7a1c0' },
  visits: [
    {
      day: 9, slot: 4,
      id: 'd9-triin',
      name: 'Triin Laur',
      look: TRIIN,
      wants: t('triin.d9.wants'),
      lines: [
        { text: t('triin.d9.lines.0.text') },
        { text: t('triin.d9.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Triin Laur', sex: 'N', born: '1996-02-14', expires: '07.07.2031', photo: photoOf(TRIIN) }),
        sickNote('Triin Laur', t('triin.d9.documents.1.reason'), 5),
      ],
      exam: {
        kraadiklaas: { result: t('triin.d9.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('triin.d9.exam.stetoskoop.result') },
        vererohk: { result: t('triin.d9.exam.vererohk.result') },
        spaatel: { result: t('triin.d9.exam.spaatel.result') },
      },
      correct: ['kinnita'],
      diagnosis: 'gripp',
      followUps: [
        { question: t('triin.d9.followUps.0.question'), answer: t('triin.d9.followUps.0.answer'), value: 'abi' },
        { question: t('triin.d9.followUps.1.question'), answer: t('triin.d9.followUps.1.answer'), value: 'abi' },
        { question: t('triin.d9.followUps.2.question'), answer: t('triin.d9.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('triin.d9.wrongReason'),
      onCorrect: { flag: F.usaldab },
      onWrong: { flag: F.keelatud, listSize: -5 },
      reply: { kinnita: t('triin.d9.reply.kinnita'), keeldu: t('triin.d9.reply.keeldu') },
    },
  ],
  notes: [
    { flag: F.usaldab, text: t('triin.note_usaldab') },
  ],
  fates: [
    { when: [F.keelatud], tone: 'bad', text: t('triin.fate1') },
    { when: [F.usaldab], tone: 'good', text: t('triin.fate2') },
  ],
};
