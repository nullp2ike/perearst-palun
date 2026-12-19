import { HAIR, SKIN } from '../../../art/patient';
import { t } from '../../../i18n';
import { idCard, referralRequest, rxRenewal } from '../../helpers';
import type { Look } from '../../types';
import { arcFlags, type Arc } from '../types';

/** Loo lipud: kasuta `F.nimi`, mitte stringi — kirjaviga annab tüübivea. */
export const F = arcFlags('hilda', ['paastetud', 'solvatud', 'suri', 'suunamata', 'suunatud'] as const);

export const HILDA: Look = { sex: 'N', age: 'vana', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'nutt', shirt: '#4c7a8c', hat: '#a33b3b' };
const HILDA_PHOTO: Look = { ...HILDA, hat: undefined };

export const hilda: Arc = {
  id: 'hilda',
  who: 'Hilda Tamm',
  look: HILDA,
  visits: [
    {
      day: 2,
      slot: 0,
      id: 'd2-hilda',
      name: 'Hilda Tamm',
      look: HILDA,
      wants: t('hilda.d2.wants'),
      recurring: true,
      lines: [
        { text: t('hilda.d2.line1') },
        { text: t('hilda.d2.line2') },
        { text: t('hilda.d2.line3') },
      ],
      documents: [
        idCard({ name: 'Hilda Tamm', sex: 'N', born: '1944-04-12', expires: '01.02.2029', photo: HILDA_PHOTO }),
        rxRenewal('Hilda Tamm', t('hilda.d2.doc2_drug')),
      ],
      digilugu: [
        { date: '2026-09-03', text: t('hilda.d2.dl1'), fact: 'dl.enalapriil' },
        { date: '2026-03-11', text: t('hilda.d2.dl2') },
      ],
      correct: ['kinnita'],
      followUps: [
        { question: t('hilda.d2.followUps.0.question'), answer: t('hilda.d2.followUps.0.answer'), value: 'halb', effects: { listSize: -5 } },
        { question: t('hilda.d2.followUps.1.question'), answer: t('hilda.d2.followUps.1.answer'), value: 'abi' },
        { question: t('hilda.d2.followUps.2.question'), answer: t('hilda.d2.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('hilda.d2.wrong'),
      onWrong: { listSize: -20, flag: F.solvatud },
      reply: { kinnita: t('hilda.d2.reply_kinnita'), keeldu: t('hilda.d2.reply_keeldu') },
    },
    {
      day: 4,
      slot: 0,
      id: 'd4-hilda',
      // Koormusvalu rinnus: tuleb samal päeval üle vaadata.
      acute: true,
      name: 'Hilda Tamm',
      look: HILDA,
      ifNotFlag: F.solvatud,
      wants: t('hilda.d4.wants'),
      recurring: true,
      lines: [
        { text: t('hilda.d4.line1') },
        { text: t('hilda.d4.line2') },
        { text: t('hilda.d4.line3') },
      ],
      documents: [
        idCard({ name: 'Hilda Tamm', sex: 'N', born: '1944-04-12', expires: '01.02.2029', photo: { ...HILDA, hat: undefined } }),
        referralRequest('Hilda Tamm', t('hilda.d4.doc2_to'), t('hilda.d4.doc2_reason')),
      ],
      digilugu: [
        { date: '2026-12-15', text: t('hilda.d4.dl1') },
        { date: '2026-03-11', text: t('hilda.d4.dl2') },
      ],
      exam: {
        kraadiklaas: { result: t('hilda.d4.exam_kraadiklaas') },
        stetoskoop: { result: t('hilda.d4.exam_stetoskoop') },
        vererohk: { result: t('hilda.d4.exam_vererohk') },
        spaatel: { result: t('hilda.d4.exam_spaatel') },
      },
      correct: ['saatekiri'],
      diagnosis: 'pohjus_tundmatu',
      followUps: [
        { question: t('hilda.d4.followUps.0.question'), answer: t('hilda.d4.followUps.0.answer'), value: 'abi' },
        { question: t('hilda.d4.followUps.1.question'), answer: t('hilda.d4.followUps.1.answer'), value: 'abi' },
        { question: t('hilda.d4.followUps.2.question'), answer: t('hilda.d4.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('hilda.d4.wrong'),
      onWrong: { listSize: -20, flag: F.suunamata },
      onStamp: { saatekiri: { flag: F.suunatud } },
      bribe: { item: t('hilda.d4.bribe_item'), icon: 'moos', remark: t('hilda.d4.bribe_remark'), text: t('hilda.d4.bribe_text'), accept: { burnout: -3 }, small: true },
      reply: {
        saatekiri: t('hilda.d4.reply_saatekiri'),
        keeldu: t('hilda.d4.reply_keeldu'),
      },
    },
    {
      day: 4,
      slot: 1,
      id: 'd4-hilda-halvem',
      // Koormusvalu rinnus: tuleb samal päeval üle vaadata.
      acute: true,
      name: 'Hilda Tamm',
      look: { ...HILDA, pale: true },
      wants: t('hilda.d4_halvem.wants'),
      recurring: true,
      ifFlag: F.solvatud,
      maieNote: t('hilda.d4_halvem.maie'),
      lines: [
        { text: t('hilda.d4_halvem.line1') },
        { text: t('hilda.d4_halvem.line2') },
        { text: t('hilda.d4_halvem.line3') },
      ],
      documents: [
        idCard({ name: 'Hilda Tamm', sex: 'N', born: '1944-04-12', expires: '01.02.2029', photo: { ...HILDA, hat: undefined } }),
        referralRequest('Hilda Tamm', t('hilda.d4_halvem.doc2_to'), t('hilda.d4_halvem.doc2_reason')),
      ],
      digilugu: [
        { date: '2026-12-15', text: t('hilda.d4_halvem.dl1') },
        { date: '2026-09-03', text: t('hilda.d4_halvem.dl2') },
      ],
      exam: {
        kraadiklaas: { result: t('hilda.d4_halvem.exam_kraadiklaas') },
        stetoskoop: { result: t('hilda.d4_halvem.exam_stetoskoop') },
        vererohk: { result: t('hilda.d4_halvem.exam_vererohk') },
        spaatel: { result: t('hilda.d4_halvem.exam_spaatel') },
      },
      correct: ['saatekiri'],
      diagnosis: 'pohjus_tundmatu',
      followUps: [
        { question: t('hilda.d4_halvem.followUps.0.question'), answer: t('hilda.d4_halvem.followUps.0.answer'), value: 'tühi' },
        { question: t('hilda.d4_halvem.followUps.1.question'), answer: t('hilda.d4_halvem.followUps.1.answer'), value: 'halb', effects: { burnout: 4 } },
        { question: t('hilda.d4_halvem.followUps.2.question'), answer: t('hilda.d4_halvem.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('hilda.d4_halvem.wrong'),
      onWrong: { listSize: -25, flag: F.suunamata },
      onStamp: { saatekiri: { flag: F.suunatud } },
      reply: {
        saatekiri: t('hilda.d4_halvem.reply_saatekiri'),
        keeldu: t('hilda.d4_halvem.reply_keeldu'),
      },
    },
    {
      day: 5,
      slot: 6,
      id: 'd5-hilda-hadaolukord',
      name: 'Hilda Tamm',
      look: { ...HILDA, pale: true },
      wants: t('hilda.d5_hadaolukord.wants'),
      recurring: true,
      ifFlag: F.suunamata,
      maieNote: t('hilda.d5_hadaolukord.maie'),
      lines: [
        { text: t('hilda.d5_hadaolukord.line1') },
        { text: t('hilda.d5_hadaolukord.line2') },
        { text: t('hilda.d5_hadaolukord.line3') },
      ],
      documents: [
        idCard({ name: 'Hilda Tamm', sex: 'N', born: '1944-04-12', expires: '01.02.2029', photo: { ...HILDA, hat: undefined } }),
        rxRenewal('Hilda Tamm', t('hilda.d5_hadaolukord.doc2_drug')),
      ],
      digilugu: [
        { date: '2026-12-17', text: t('hilda.d5_hadaolukord.dl1') },
        { date: '2026-03-11', text: t('hilda.d5_hadaolukord.dl2') },
      ],
      exam: {
        kraadiklaas: { result: t('hilda.d5_hadaolukord.exam_kraadiklaas') },
        stetoskoop: { result: t('hilda.d5_hadaolukord.exam_stetoskoop') },
        vererohk: { result: t('hilda.d5_hadaolukord.exam_vererohk') },
      },
      correct: ['kiirabi'],
      auditTool: 'vererohk',
      diagnosis: 'infarkt',
      followUps: [
        { question: t('hilda.d5_hadaolukord.followUps.0.question'), answer: t('hilda.d5_hadaolukord.followUps.0.answer'), value: 'tühi' },
        { question: t('hilda.d5_hadaolukord.followUps.1.question'), answer: t('hilda.d5_hadaolukord.followUps.1.answer'), value: 'abi' },
        { question: t('hilda.d5_hadaolukord.followUps.2.question'), answer: t('hilda.d5_hadaolukord.followUps.2.answer'), value: 'halb', effects: { burnout: 5 } },
      ],
      wrongReason: t('hilda.d5_hadaolukord.wrong'),
      onCorrect: { flag: F.paastetud, burnout: 5 },
      onWrong: { flag: F.suri, listSize: -40, burnout: 25 },
      reply: {
        kiirabi: t('hilda.d5_hadaolukord.reply_kiirabi'),
        kinnita: t('hilda.d5_hadaolukord.reply_kinnita'),
      },
    },
    {
      day: 10, slot: 4,
      id: 'd10-hilda',
      name: 'Hilda Tamm',
      look: HILDA,
      ifFlag: F.paastetud,
      recurring: true,
      maieNote: t('hilda.d10.maie'),
      wants: t('hilda.d10.wants'),
      lines: [
        { text: t('hilda.d10.lines.0.text') },
        { text: t('hilda.d10.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Hilda Tamm', sex: 'N', born: '1944-04-12', expires: '01.02.2029', photo: HILDA_PHOTO }),
        rxRenewal('Hilda Tamm', t('hilda.d10.documents.1.drug')),
      ],
      digilugu: [
        { date: '2026-12-18', text: t('hilda.d10.digilugu.0.text'), fact: 'dl.klopidogreel' },
      ],
      exam: {
        kraadiklaas: { result: t('hilda.d10.exam.kraadiklaas.result') },
        stetoskoop: { result: t('hilda.d10.exam.stetoskoop.result') },
        vererohk: { result: t('hilda.d10.exam.vererohk.result'), fact: 'exam.rr' },
      },
      correct: ['kinnita'],
      followUps: [
        { question: t('hilda.d10.followUps.0.question'), answer: t('hilda.d10.followUps.0.answer'), value: 'tühi' },
        { question: t('hilda.d10.followUps.1.question'), answer: t('hilda.d10.followUps.1.answer'), value: 'tühi' },
        { question: t('hilda.d10.followUps.2.question'), answer: t('hilda.d10.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('hilda.d10.wrongReason'),
      onWrong: { listSize: -15, burnout: 5 },
      bribe: { item: t('hilda.d10.bribe.item'), icon: 'moos', remark: t('hilda.d10.bribe.remark'), text: t('hilda.d10.bribe.text'), accept: { burnout: -3 }, small: true },
      reply: { kinnita: t('hilda.d10.reply.kinnita'), keeldu: t('hilda.d10.reply.keeldu') },
    },
  ],
  notes: [
    { flag: F.suunamata, text: t('hilda.note_suunamata') },
    { flag: F.paastetud, text: t('hilda.note_paastetud') },
    { flag: F.suri, text: t('hilda.note_suri') },
  ],
  fates: [
      // Solvunud Hilda ei toonud 4. päeval moosi — moosipurgiga lõpp sobib ainult teisele harule.
      { when: [F.suri, F.solvatud], tone: 'bad', text: t('hilda.fate1_solvatud') },
      { when: [F.suri], tone: 'bad', text: t('hilda.fate1') },
      { when: [F.paastetud], tone: 'neutral', text: t('hilda.fate2') },
      { when: [F.suunatud, F.solvatud], tone: 'neutral', text: t('hilda.fate3') },
      { when: [F.suunatud], tone: 'good', text: t('hilda.fate4') },
    ],
};
