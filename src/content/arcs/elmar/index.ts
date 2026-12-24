import { HAIR, SKIN } from '../../../art/patient';
import { t } from '../../../i18n';
import { idCard, photoOf, rxRenewal, rxRequest } from '../../helpers';
import type { Look } from '../../types';
import { arcFlags, type Arc } from '../types';

/** Loo lipud: kasuta `F.nimi`, mitte stringi — kirjaviga annab tüübivea. */
export const F = arcFlags('elmar', ['vaktsineeritud', 'solvunud', 'haiglas', 'ravita'] as const);

const ELMAR: Look = { sex: 'M', age: 'vana', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'kiilas', shirt: '#3d5a80', beard: true };
const ELMAR_HAIGE: Look = { ...ELMAR, pale: true };
const ID = () => idCard({ name: 'Elmar Vahtra', sex: 'M', born: '1958-01-30', expires: '21.11.2028', photo: photoOf(ELMAR) });

/** Elmar Vahtra, 68, diabeet: tahab doosi „kellelegi, kes seda rohkem vajab". Veenmata jääb ta gripi järel kopsupõletikuga. */
export const elmar: Arc = {
  id: 'elmar',
  who: 'Elmar Vahtra',
  look: ELMAR,
  visits: [
    {
      day: 19, slot: 4,
      id: 'd19-elmar',
      name: 'Elmar Vahtra',
      look: ELMAR,
      wants: t('elmar.d19.wants'),
      lines: [{ text: t('elmar.d19.lines.0') }, { text: t('elmar.d19.lines.1') }],
      documents: [ID(), rxRenewal('Elmar Vahtra', t('elmar.d19.drug'))],
      digilugu: [{ date: '2017-09-12', text: t('elmar.digilugu') }],
      exam: {
        vererohk: { result: t('elmar.d19.exam.vererohk') },
        kraadiklaas: { result: t('elmar.d19.exam.kraadiklaas') },
      },
      correct: ['kinnita'],
      followUps: [
        { question: t('elmar.d19.followUps.0.question'), answer: t('elmar.d19.followUps.0.answer'), value: 'abi' },
        { question: t('elmar.d19.followUps.1.question'), answer: t('elmar.d19.followUps.1.answer'), value: 'tühi' },
        { question: t('elmar.d19.followUps.2.question'), answer: t('elmar.d19.followUps.2.answer'), value: 'tühi' },
      ],
      hesitant: {
        topic: 'vaktsiin',
        worry: t('elmar.d19.worry'),
        flag: F.vaktsineeritud,
        options: [
          { text: t('elmar.d19.persuade.0.text'), reply: t('elmar.d19.persuade.0.reply'), result: 'neutraalne' },
          { text: t('elmar.d19.persuade.1.text'), reply: t('elmar.d19.persuade.1.reply'), result: 'arritatud', effects: { listSize: -3, flag: F.solvunud } },
          { text: t('elmar.d19.persuade.2.text'), reply: t('elmar.d19.persuade.2.reply'), result: 'veendunud' },
        ],
      },
      wrongReason: t('elmar.d19.wrongReason'),
      onWrong: { listSize: -5 },
      reply: { kinnita: t('elmar.d19.reply.kinnita'), keeldu: t('elmar.d19.reply.keeldu') },
    },
    {
      day: 24, slot: 2,
      id: 'd24-elmar',
      name: 'Elmar Vahtra',
      look: ELMAR_HAIGE,
      ifNotFlag: F.vaktsineeritud,
      recurring: true,
      maieNote: t('elmar.d24.maie'),
      wants: t('elmar.d24.wants'),
      lines: [{ text: t('elmar.d24.lines.0') }, { text: t('elmar.d24.lines.1') }],
      documents: [ID(), rxRequest('Elmar Vahtra', t('elmar.d24.drug'), t('elmar.d24.reason'))],
      digilugu: [
        { date: '2017-09-12', text: t('elmar.digilugu') },
        { date: '2027-01-15', text: t('elmar.d24.digilugu.1') },
      ],
      exam: {
        kraadiklaas: { result: t('elmar.d24.exam.kraadiklaas'), fact: 'exam.temp' },
        stetoskoop: { result: t('elmar.d24.exam.stetoskoop'), fact: 'exam.kopsud' },
        pulsoks: { result: t('elmar.d24.exam.pulsoks'), fact: 'exam.spo2' },
      },
      correct: ['kiirabi'],
      auditTool: 'pulsoks',
      diagnosis: 'kopsupoletik',
      followUps: [
        { question: t('elmar.d24.followUps.0.question'), answer: t('elmar.d24.followUps.0.answer'), value: 'abi' },
        { question: t('elmar.d24.followUps.1.question'), answer: t('elmar.d24.followUps.1.answer'), value: 'abi' },
        { question: t('elmar.d24.followUps.2.question'), answer: t('elmar.d24.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('elmar.d24.wrongReason'),
      onCorrect: { flag: F.haiglas },
      onWrong: { flag: F.ravita, listSize: -12, burnout: 6 },
      reply: { kiirabi: t('elmar.d24.reply.kiirabi'), kinnita: t('elmar.d24.reply.kinnita'), keeldu: t('elmar.d24.reply.keeldu') },
    },
  ],
  notes: [{ flag: F.vaktsineeritud, text: t('elmar.note_vaktsineeritud') }],
  fates: [
    { when: [F.vaktsineeritud], tone: 'good', text: t('elmar.fate.vaktsineeritud') },
    { when: [F.ravita], tone: 'bad', text: t('elmar.fate.ravita') },
    // Solvunud Elmar tuleb 24. päeval ikkagi: haiglasse saatmine on hilisem ja kaalub üles.
    { when: [F.haiglas], tone: 'neutral', text: t('elmar.fate.haiglas') },
    { when: [F.solvunud], tone: 'neutral', text: t('elmar.fate.solvunud') },
  ],
};
