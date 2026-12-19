import { HAIR, SKIN } from '../../../art/patient';
import { t } from '../../../i18n';
import { idCard, photoOf, referralRequest, rxRenewal } from '../../helpers';
import type { Look } from '../../types';
import { arcFlags, type Arc } from '../types';

/** Loo lipud: kasuta `F.nimi`, mitte stringi — kirjaviga annab tüübivea. */
export const F = arcFlags('endel', ['hylatud', 'keelatud', 'ravile', 'retsept', 'spiraal', 'teine_ei', 'vastamisi', 'kindel'] as const);

const ENDEL: Look = { sex: 'M', age: 'vana', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'salk', shirt: '#2f3e58', beard: true };

export const endel: Arc = {
  id: 'endel',
  who: 'Endel Mets',
  look: { sex: 'M', age: 'vana', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'salk', shirt: '#2f3e58', beard: true },
  visits: [
    {
      day: 2,
      slot: 1,
      id: 'd2-endel',
      // Kuupäevast sõltuv otsus (30 päeva reegel): uue ajaga võiks õige vastus olla teine.
      acute: true,
      name: 'Endel Mets',
      look: { sex: 'M', age: 'vana', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'salk', shirt: '#2f3e58', beard: true, pale: true },
      wants: t('endel.d2.wants'),
      lines: [
        { text: t('endel.d2.line1') },
        { text: t('endel.d2.line2'), fact: 'endel.oktoober', factLabel: t('endel.d2.line2_fact') },
      ],
      documents: [
        idCard({ name: 'Endel Mets', sex: 'M', born: '1953-01-20', expires: '12.12.2027', photo: { sex: 'M', age: 'vana', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'salk', shirt: '#2f3e58', beard: true } }),
        rxRenewal('Endel Mets', t('endel.d2.doc2_drug')),
      ],
      digilugu: [
        { date: '2026-12-09', text: t('endel.d2.dl1'), fact: 'dl.tramadool' },
        { date: '2026-11-18', text: t('endel.d2.dl2') },
        { date: '2026-10-02', text: t('endel.d2.dl3') },
      ],
      discrepancies: [
        { facts: ['endel.oktoober', 'dl.tramadool'], question: t('endel.d2.q1'), answer: t('endel.d2.a1') },
      ],
      correct: ['keeldu'],
      followUps: [
        { question: t('endel.d2.followUps.0.question'), answer: t('endel.d2.followUps.0.answer'), value: 'tühi' },
        { question: t('endel.d2.followUps.1.question'), answer: t('endel.d2.followUps.1.answer'), value: 'abi' },
        { question: t('endel.d2.followUps.2.question'), answer: t('endel.d2.followUps.2.answer'), value: 'halb', effects: { auditRisk: 5 } },
      ],
      wrongReason: t('endel.d2.wrong'),
      onWrong: { auditRisk: 20 },
      onStamp: { keeldu: { burnout: 4, flag: F.keelatud }, kinnita: { flag: F.retsept } },
      recurring: true,
      reply: {
        keeldu: t('endel.d2.reply_keeldu'),
        kinnita: t('endel.d2.reply_kinnita'),
      },
    },
    {
      day: 4,
      slot: 2,
      id: 'd4-endel-abi',
      // Palus ise sõltuvusravi: seda hetke ei lükata edasi.
      acute: true,
      name: 'Endel Mets',
      look: { sex: 'M', age: 'vana', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'salk', shirt: '#2f3e58', beard: true, pale: true },
      wants: t('endel.d4_abi.wants'),
      recurring: true,
      ifFlag: F.keelatud,
      maieNote: t('endel.d4_abi.maie'),
      lines: [
        { text: t('endel.d4_abi.line1') },
        { text: t('endel.d4_abi.line2') },
        { text: t('endel.d4_abi.line3') },
      ],
      documents: [
        idCard({ name: 'Endel Mets', sex: 'M', born: '1953-01-20', expires: '12.12.2027', photo: { sex: 'M', age: 'vana', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'salk', shirt: '#2f3e58', beard: true } }),
        referralRequest('Endel Mets', t('endel.d4_abi.doc2_to'), t('endel.d4_abi.doc2_reason')),
      ],
      digilugu: [
        { date: '2026-12-15', text: t('endel.d4_abi.dl1') },
        { date: '2026-12-09', text: t('endel.d4_abi.dl2') },
        { date: '2026-11-18', text: t('endel.d4_abi.dl3') },
      ],
      exam: {
        kraadiklaas: { result: t('endel.d4_abi.exam_kraadiklaas') },
        stetoskoop: { result: t('endel.d4_abi.exam_stetoskoop') },
        vererohk: { result: t('endel.d4_abi.exam_vererohk') },
      },
      correct: ['saatekiri'],
      diagnosis: 'pohjus_tundmatu',
      followUps: [
        { question: t('endel.d4_abi.followUps.0.question'), answer: t('endel.d4_abi.followUps.0.answer'), value: 'halb', effects: { burnout: 4 } },
        { question: t('endel.d4_abi.followUps.1.question'), answer: t('endel.d4_abi.followUps.1.answer'), value: 'abi' },
        { question: t('endel.d4_abi.followUps.2.question'), answer: t('endel.d4_abi.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('endel.d4_abi.wrong'),
      onCorrect: { flag: F.ravile, burnout: -4 },
      onWrong: { flag: F.hylatud, burnout: 6 },
      reply: {
        saatekiri: t('endel.d4_abi.reply_saatekiri'),
        keeldu: t('endel.d4_abi.reply_keeldu'),
      },
    },
    {
      day: 4,
      slot: 3,
      id: 'd4-endel-uuesti',
      // Eelmisel ööl opioidimürgistusega EMO-s: ei saa oodata.
      acute: true,
      name: 'Endel Mets',
      look: { sex: 'M', age: 'vana', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'salk', shirt: '#2f3e58', beard: true, pale: true },
      wants: t('endel.d4_uuesti.wants'),
      recurring: true,
      ifFlag: F.retsept,
      maieNote: t('endel.d4_uuesti.maie'),
      lines: [
        { text: t('endel.d4_uuesti.line1') },
        { text: t('endel.d4_uuesti.line2'), fact: 'endel.rahulik', factLabel: t('endel.d4_uuesti.line2_fact') },
      ],
      documents: [
        idCard({ name: 'Endel Mets', sex: 'M', born: '1953-01-20', expires: '12.12.2027', photo: { sex: 'M', age: 'vana', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'salk', shirt: '#2f3e58', beard: true } }),
        rxRenewal('Endel Mets', t('endel.d4_uuesti.doc2_drug')),
      ],
      digilugu: [
        { date: '2026-12-16', text: t('endel.d4_uuesti.dl1'), fact: 'dl.emo' },
        { date: '2026-12-15', text: t('endel.d4_uuesti.dl2') },
        { date: '2026-12-09', text: t('endel.d4_uuesti.dl3') },
      ],
      exam: {
        kraadiklaas: { result: t('endel.d4_uuesti.exam_kraadiklaas') },
        stetoskoop: { result: t('endel.d4_uuesti.exam_stetoskoop') },
        vererohk: { result: t('endel.d4_uuesti.exam_vererohk') },
      },
      discrepancies: [
        {
          facts: ['endel.rahulik', 'dl.emo'],
          question: t('endel.d4_uuesti.q1'),
          answer: t('endel.d4_uuesti.a1'),
          onFound: { flag: F.vastamisi },
        },
      ],
      correct: ['keeldu'],
      followUps: [
        { question: t('endel.d4_uuesti.followUps.0.question'), answer: t('endel.d4_uuesti.followUps.0.answer'), value: 'tühi' },
        { question: t('endel.d4_uuesti.followUps.1.question'), answer: t('endel.d4_uuesti.followUps.1.answer'), value: 'abi' },
        { question: t('endel.d4_uuesti.followUps.2.question'), answer: t('endel.d4_uuesti.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('endel.d4_uuesti.wrong'),
      onWrong: { auditRisk: 25 },
      // Spiraal algab ainult siis, kui opioid päriselt pikendati.
      onStamp: { keeldu: { flag: F.teine_ei }, kinnita: { flag: F.spiraal } },
      reply: {
        keeldu: t('endel.d4_uuesti.reply_keeldu'),
        kinnita: t('endel.d4_uuesti.reply_kinnita'),
      },
    },
    {
      day: 28, slot: 0,
      id: 'd28-endel',
      // Asendusravil ja tagasilanguse äärel: ei saa oodata.
      acute: true,
      name: 'Endel Mets',
      look: ENDEL,
      ifFlag: F.ravile,
      recurring: true,
      maieNote: t('endel.d28.maie'),
      wants: t('endel.d28.wants'),
      lines: [
        { text: t('endel.d28.lines.0.text') },
        { text: t('endel.d28.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Endel Mets', sex: 'M', born: '1953-01-20', expires: '12.12.2027', photo: photoOf(ENDEL) }),
        { kind: 'retsept', title: t('endel.d28.documents.1.title'), fields: [{ label: t('endel.d28.documents.1.fields.0.label'), value: t('endel.d28.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('endel.d28.documents.1.fields.1.label'), value: t('endel.d28.documents.1.fields.1.value'), fact: 'retsept.ravim' }, { label: t('endel.d28.documents.1.fields.2.label'), value: t('endel.d28.documents.1.fields.2.value') }, { label: t('endel.d28.documents.1.fields.3.label'), value: t('endel.d28.documents.1.fields.3.value') }] },
      ],
      digilugu: [
        { date: '2026-12-20', text: t('endel.d28.digilugu.0.text'), fact: 'dl.buprenorfiin' },
        { date: '2027-01-18', text: t('endel.d28.digilugu.1.text') },
      ],
      exam: {
        vererohk: { result: t('endel.d28.exam.vererohk.result') },
        kraadiklaas: { result: t('endel.d28.exam.kraadiklaas.result') },
        pulsoks: { result: t('endel.d28.exam.pulsoks.result') },
      },
      correct: ['keeldu'],
      followUps: [
        { question: t('endel.d28.followUps.0.question'), answer: t('endel.d28.followUps.0.answer'), value: 'abi' },
        { question: t('endel.d28.followUps.1.question'), answer: t('endel.d28.followUps.1.answer'), value: 'tühi' },
        { question: t('endel.d28.followUps.2.question'), answer: t('endel.d28.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('endel.d28.wrongReason'),
      onCorrect: { flag: F.kindel },
      onWrong: { auditRisk: 12, listSize: -10, burnout: 8 },
      reply: { keeldu: t('endel.d28.reply.keeldu'), kinnita: t('endel.d28.reply.kinnita') },
    },
  ],
  notes: [
    { flag: F.ravile, text: t('endel.note_ravile') },
    { flag: F.spiraal, text: t('endel.note_spiraal') },
  ],
  fates: [
      { when: [F.spiraal], tone: 'bad', text: t('endel.fate1') },
      { when: [F.ravile, F.kindel], tone: 'good', text: t('endel.fate7') },
      { when: [F.ravile], tone: 'good', text: t('endel.fate2') },
      { when: [F.hylatud], tone: 'bad', text: t('endel.fate3') },
      { when: [F.teine_ei, F.vastamisi], tone: 'neutral', text: t('endel.fate4') },
      { when: [F.teine_ei], tone: 'neutral', text: t('endel.fate5') },
      { when: [F.keelatud], tone: 'neutral', text: t('endel.fate6') },
    ],
};
