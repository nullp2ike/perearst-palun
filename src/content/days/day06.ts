import { t } from '../../i18n';
import { HAIR, SKIN } from '../../art/patient';
import { idCard, megaNote, photoOf, referralRequest, rxRenewal, sickNote } from '../helpers';
import type { DayContent, Look } from '../types';
import { RULES_D5 } from './day05';

export const RULES_D6 = [
  ...RULES_D5,
  t('d6.rules.1'),
  t('d6.rules.2'),
  t('d6.rules.3'),
  t('d6.rules.4'),
  t('d6.rules.5'),
  t('d6.rules.6'),
];

const IGOR: Look = { sex: 'M', age: 'kesk', skin: SKIN.hele, hair: HAIR.pruun, hairStyle: 'luhike', shirt: '#2f6f8f' };
const ULO: Look = { sex: 'M', age: 'vana', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'kiilas', shirt: '#6b4f3a', glasses: true };
const MARJU: Look = { sex: 'N', age: 'noor', skin: SKIN.hele, hair: HAIR.pruun, hairStyle: 'pikk', shirt: '#c0504d', pale: true };
const TIIU: Look = { sex: 'N', age: 'kesk', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'nutt', shirt: '#e0218a' };
const KALLE: Look = { sex: 'M', age: 'vana', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'luhike', shirt: '#4a5a6a', pale: true, beard: true };
const ELVE: Look = { sex: 'N', age: 'vana', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'nutt', shirt: '#7a3b69', glasses: true };
const SIRJE: Look = { sex: 'N', age: 'kesk', skin: SKIN.keskmine, hair: HAIR.pruun, hairStyle: 'luhike', shirt: '#5b8c5a' };

export const day06: DayContent = {
  day: 6,
  date: '2026-12-21',
  weekday: t('d6.weekday'),
  newspaper: {
    masthead: t('d6.newspaper.masthead'),
    headline: t('d6.newspaper.headline'),
    sub: t('d6.newspaper.sub'),
    side: [
      t('d6.newspaper.side.0'),
      t('d6.newspaper.side.1'),
      t('d6.newspaper.side.2'),
      t('d6.newspaper.side.3'),
    ],
  },
  memoTitle: t('d6.memoTitle'),
  memo: [
    t('d6.memo.5'),
    t('d6.memo.0'),
    t('d6.memo.1'),
    t('d6.memo.2'),
    t('d6.memo.3'),
    t('d6.memo.4'),
  ],
  rules: RULES_D6,
  stamps: ['kinnita', 'keeldu', 'saatekiri', 'kiirabi'],
  tools: ['kraadiklaas', 'stetoskoop', 'vererohk', 'spaatel'],
  digilugu: true,
  diagnosis: true,
  diagnoses: ['terve', 'viirus', 'kopsupoletik', 'infarkt', 'pohjus_tundmatu'],
  budget: true,
  patients: [
    {
      id: 'd6-ulo',
      name: 'Ülo Pärn',
      look: ULO,
      wants: t('d6.ulo.wants'),
      lines: [
        { text: t('d6.ulo.lines.0.text') },
        { text: t('d6.ulo.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Ülo Pärn', sex: 'M', born: '1949-03-14', expires: '22.09.2029', photo: photoOf(ULO) }),
        rxRenewal('Ülo Pärn', t('d6.ulo.documents.1.drug')),
      ],
      digilugu: [
        { date: '2026-06-10', text: t('d6.ulo.digilugu.0.text'), fact: 'dl.enalapriil' },
        { date: '2026-06-10', text: t('d6.ulo.digilugu.1.text') },
      ],
      exam: {
        kraadiklaas: { result: t('d6.ulo.exam.kraadiklaas.result') },
        stetoskoop: { result: t('d6.ulo.exam.stetoskoop.result') },
        vererohk: { result: t('d6.ulo.exam.vererohk.result'), fact: 'exam.rr' },
        spaatel: { result: t('d6.ulo.exam.spaatel.result') },
      },
      correct: ['kinnita'],
      followUps: [
        { question: t('d6.ulo.followUps.0.question'), answer: t('d6.ulo.followUps.0.answer'), value: 'tühi' },
        { question: t('d6.ulo.followUps.1.question'), answer: t('d6.ulo.followUps.1.answer'), value: 'tühi' },
        { question: t('d6.ulo.followUps.2.question'), answer: t('d6.ulo.followUps.2.answer'), value: 'halb', effects: { burnout: 2 } },
      ],
      wrongReason: t('d6.ulo.wrongReason'),
      onWrong: { listSize: -5 },
      bribe: { item: t('d6.ulo.bribe.item'), icon: '🍾', remark: t('d6.ulo.bribe.remark'), text: t('d6.ulo.bribe.text'), accept: { auditRisk: 12, burnout: -3 } },
      reply: { kinnita: t('d6.ulo.reply.kinnita'), keeldu: t('d6.ulo.reply.keeldu') },
    },
    {
      id: 'd6-marju',
      name: 'Marju Lepp',
      look: MARJU,
      wants: t('d6.marju.wants'),
      lines: [
        { text: t('d6.marju.lines.0.text') },
        { text: t('d6.marju.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Marju Lepp', sex: 'N', born: '1994-11-02', expires: '14.05.2031', photo: photoOf(MARJU) }),
        sickNote('Marju Lepp', t('d6.marju.documents.1.reason'), 5),
      ],
      exam: {
        kraadiklaas: { result: t('d6.marju.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d6.marju.exam.stetoskoop.result') },
        vererohk: { result: t('d6.marju.exam.vererohk.result') },
        spaatel: { result: t('d6.marju.exam.spaatel.result') },
      },
      correct: ['kinnita'],
      diagnosis: 'viirus',
      followUps: [
        { question: t('d6.marju.followUps.0.question'), answer: t('d6.marju.followUps.0.answer'), value: 'abi' },
        { question: t('d6.marju.followUps.1.question'), answer: t('d6.marju.followUps.1.answer'), value: 'abi' },
        { question: t('d6.marju.followUps.2.question'), answer: t('d6.marju.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('d6.marju.wrongReason'),
      onWrong: { listSize: -5, burnout: 3 },
      bribe: { item: t('d6.marju.bribe.item'), icon: '🍬', remark: t('d6.marju.bribe.remark'), text: t('d6.marju.bribe.text'), accept: { burnout: -2 }, small: true },
      reply: { kinnita: t('d6.marju.reply.kinnita'), keeldu: t('d6.marju.reply.keeldu') },
    },
    {
      // Sugulane: Kai ema. Perearsti nimistus on ka oma pere; reeglid on samad, aga keeldumine maksab kodus.
      id: 'd6-elve',
      name: 'Elve Lillemets',
      look: ELVE,
      wants: t('d6.elve.wants'),
      lines: [
        { text: t('d6.elve.lines.0.text') },
        { text: t('d6.elve.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Elve Lillemets', sex: 'N', born: '1952-05-17', expires: '30.09.2028', photo: photoOf(ELVE) }),
        rxRenewal('Elve Lillemets', t('d6.elve.documents.1.drug')),
      ],
      digilugu: [
        { date: '2026-03-12', text: t('d6.elve.digilugu.0.text') },
        { date: '2026-09-02', text: t('d6.elve.digilugu.1.text') },
      ],
      exam: {
        kraadiklaas: { result: t('d6.elve.exam.kraadiklaas.result') },
        stetoskoop: { result: t('d6.elve.exam.stetoskoop.result') },
        vererohk: { result: t('d6.elve.exam.vererohk.result') },
        spaatel: { result: t('d6.elve.exam.spaatel.result') },
      },
      correct: ['keeldu'],
      followUps: [
        { question: t('d6.elve.followUps.0.question'), answer: t('d6.elve.followUps.0.answer'), value: 'abi' },
        { question: t('d6.elve.followUps.1.question'), answer: t('d6.elve.followUps.1.answer'), value: 'tühi' },
        { question: t('d6.elve.followUps.2.question'), answer: t('d6.elve.followUps.2.answer'), value: 'halb', effects: { burnout: 3 } },
      ],
      wrongReason: t('d6.elve.wrongReason'),
      onWrong: { auditRisk: 8 },
      reply: { kinnita: t('d6.elve.reply.kinnita'), keeldu: t('d6.elve.reply.keeldu') },
    },
    {
      id: 'd6-tiiu',
      name: 'Tiiu Mänd',
      look: TIIU,
      wants: t('d6.tiiu.wants'),
      remote: { text: t('d6.tiiu.remote') },
      lines: [
        { text: t('d6.tiiu.lines.0.text') },
        { text: t('d6.tiiu.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Tiiu Mänd', sex: 'N', born: '1971-08-19', expires: '03.02.2030', photo: photoOf(TIIU) }),
        referralRequest('Tiiu Mänd', t('d6.tiiu.documents.1.to'), t('d6.tiiu.documents.1.reason')),
        megaNote(t('d6.tiiu.documents.2.title'), [{ label: t('d6.tiiu.documents.2.extra.0.label'), value: t('d6.tiiu.documents.2.extra.0.value') }, { label: t('d6.tiiu.documents.2.extra.1.label'), value: t('d6.tiiu.documents.2.extra.1.value') }, { label: t('d6.tiiu.documents.2.extra.2.label'), value: t('d6.tiiu.documents.2.extra.2.value') }, { label: t('d6.tiiu.documents.2.extra.3.label'), value: t('d6.tiiu.documents.2.extra.3.value') }], 'sudapakett'),
      ],
      digilugu: [
        { date: '2025-04-02', text: t('d6.tiiu.digilugu.0.text') },
      ],
      exam: {
        kraadiklaas: { result: t('d6.tiiu.exam.kraadiklaas.result') },
        stetoskoop: { result: t('d6.tiiu.exam.stetoskoop.result') },
        vererohk: { result: t('d6.tiiu.exam.vererohk.result') },
        spaatel: { result: t('d6.tiiu.exam.spaatel.result') },
      },
      correct: ['keeldu'],
      followUps: [
        { question: t('d6.tiiu.followUps.0.question'), answer: t('d6.tiiu.followUps.0.answer'), value: 'abi' },
        { question: t('d6.tiiu.followUps.1.question'), answer: t('d6.tiiu.followUps.1.answer'), value: 'abi' },
        { question: t('d6.tiiu.followUps.2.question'), answer: t('d6.tiiu.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('d6.tiiu.wrongReason'),
      onWrong: { auditRisk: 10 },
      reply: { keeldu: t('d6.tiiu.reply.keeldu') },
    },
    {
      id: 'd6-igor',
      name: 'Igor Smirnov',
      look: IGOR,
      language: 'vene',
      wants: t('d6.igor.wants'),
      lines: [
        { text: t('d6.igor.lines.0.text'), translation: t('d6.igor.lines.0.translation') },
        { text: t('d6.igor.lines.1.text'), translation: t('d6.igor.lines.1.translation'), fact: 'igor.juubel', factLabel: t('d6.igor.lines.1.factLabel') },
      ],
      documents: [
        idCard({ name: 'Igor Smirnov', sex: 'M', born: '1978-03-19', expires: '19.03.2029', photo: photoOf(IGOR) }),
        sickNote('Igor Smirnov', t('d6.igor.documents.1.reason'), 3),
      ],
      exam: {
        kraadiklaas: { result: t('d6.igor.exam.kraadiklaas.result'), fact: 'exam.temp' },
        vererohk: { result: t('d6.igor.exam.vererohk.result') },
      },
      discrepancies: [
        { facts: ['igor.juubel', 'avaldus.pohjus'], question: t('d6.igor.discrepancies.0.question'), answer: t('d6.igor.discrepancies.0.answer'), translation: t('d6.igor.discrepancies.0.translation') },
      ],
      correct: ['keeldu'],
      diagnosis: 'terve',
      followUps: [
        { question: t('d6.igor.followUps.0.question'), answer: t('d6.igor.followUps.0.answer'), translation: t('d6.igor.followUps.0.translation'), value: 'abi' },
        { question: t('d6.igor.followUps.1.question'), answer: t('d6.igor.followUps.1.answer'), translation: t('d6.igor.followUps.1.translation'), value: 'abi' },
        { question: t('d6.igor.followUps.2.question'), answer: t('d6.igor.followUps.2.answer'), translation: t('d6.igor.followUps.2.translation'), value: 'tühi' },
      ],
      wrongReason: t('d6.igor.wrongReason'),
      onWrong: { auditRisk: 6 },
      reply: { keeldu: t('d6.igor.reply.keeldu'), kinnita: t('d6.igor.reply.kinnita') },
      replyTranslation: { keeldu: t('d6.igor.replyTranslation.keeldu'), kinnita: t('d6.igor.replyTranslation.kinnita') },
    },
    {
      id: 'd6-kalle',
      name: 'Kalle Rebane',
      look: KALLE,
      wants: t('d6.kalle.wants'),
      lines: [
        { text: t('d6.kalle.lines.0.text') },
        { text: t('d6.kalle.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Kalle Rebane', sex: 'M', born: '1952-01-27', expires: '19.10.2028', photo: photoOf(KALLE) }),
        sickNote('Kalle Rebane', t('d6.kalle.documents.1.reason'), 7),
      ],
      exam: {
        kraadiklaas: { result: t('d6.kalle.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d6.kalle.exam.stetoskoop.result'), fact: 'exam.kops' },
        vererohk: { result: t('d6.kalle.exam.vererohk.result') },
        spaatel: { result: t('d6.kalle.exam.spaatel.result') },
      },
      correct: ['saatekiri'],
      diagnosis: 'kopsupoletik',
      followUps: [
        { question: t('d6.kalle.followUps.0.question'), answer: t('d6.kalle.followUps.0.answer'), value: 'tühi' },
        { question: t('d6.kalle.followUps.1.question'), answer: t('d6.kalle.followUps.1.answer'), value: 'tühi' },
        { question: t('d6.kalle.followUps.2.question'), answer: t('d6.kalle.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d6.kalle.wrongReason'),
      onWrong: { listSize: -10, burnout: 5 },
      reply: { saatekiri: t('d6.kalle.reply.saatekiri'), kinnita: t('d6.kalle.reply.kinnita') },
    },
    {
      id: 'd6-sirje',
      name: 'Sirje Org',
      look: SIRJE,
      wants: t('d6.sirje.wants'),
      lines: [
        { text: t('d6.sirje.lines.0.text') },
        { text: t('d6.sirje.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Sirje Org', sex: 'N', born: '1967-05-30', expires: '11.12.2029', photo: photoOf(SIRJE) }),
        sickNote('Sirje Org', t('d6.sirje.documents.1.reason'), 3),
      ],
      exam: {
        kraadiklaas: { result: t('d6.sirje.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d6.sirje.exam.stetoskoop.result') },
        vererohk: { result: t('d6.sirje.exam.vererohk.result') },
        spaatel: { result: t('d6.sirje.exam.spaatel.result') },
      },
      correct: ['kinnita'],
      diagnosis: 'viirus',
      followUps: [
        { question: t('d6.sirje.followUps.0.question'), answer: t('d6.sirje.followUps.0.answer'), value: 'tühi' },
        { question: t('d6.sirje.followUps.1.question'), answer: t('d6.sirje.followUps.1.answer'), value: 'tühi' },
        { question: t('d6.sirje.followUps.2.question'), answer: t('d6.sirje.followUps.2.answer'), value: 'halb', effects: { burnout: 2 } },
      ],
      wrongReason: t('d6.sirje.wrongReason'),
      onWrong: { listSize: -5 },
      bribe: { item: t('d6.sirje.bribe.item'), icon: '🧦', remark: t('d6.sirje.bribe.remark'), text: t('d6.sirje.bribe.text'), accept: { burnout: -3 }, small: true },
      reply: { kinnita: t('d6.sirje.reply.kinnita'), keeldu: t('d6.sirje.reply.keeldu') },
    },
  ],
  calls: [
    {
      ifFlag: 'renate_tagantjarele',
      atMinute: 110,
      caller: t('d6.calls.0.caller'),
      topic: t('d6.calls.0.topic'),
      text: t('d6.calls.0.text'),
      options: [
        { label: t('d6.calls.0.options.0.label'), reply: t('d6.calls.0.options.0.reply'), effects: { auditRisk: -5, burnout: 3 }, promise: 'tk_enam' },
        { label: t('d6.calls.0.options.1.label'), reply: t('d6.calls.0.options.1.reply'), effects: { auditRisk: 15 } },
      ],
      ignore: { note: t('d6.calls.0.ignore.note'), effects: { auditRisk: 10 } },
      cost: 8,
    },
    {
      atMinute: 300,
      caller: t('d6.calls.1.caller'),
      topic: t('d6.calls.1.topic'),
      text: t('d6.calls.1.text'),
      options: [
        { label: t('d6.calls.1.options.0.label'), reply: t('d6.calls.1.options.0.reply'), effects: { auditRisk: 15, flag: 'mega_kinkekaart' } },
        { label: t('d6.calls.1.options.1.label'), reply: t('d6.calls.1.options.1.reply'), effects: { burnout: -2 } },
      ],
      ignore: { note: t('d6.calls.1.ignore.note') },
      cost: 6,
    },
  ],
  resistance: [
    {
      id: 'd6-maie',
      hours: 0,
      label: t('d6.resistance.maie.label'),
      desc: t('d6.resistance.maie.desc'),
      cost: 30,
      effects: { burnout: -6, trust: 5 },
    },
    {
      id: 'd6-selts',
      hours: 2,
      label: t('d6.resistance.selts.label'),
      desc: t('d6.resistance.selts.desc'),
      effects: { burnout: 4, flag: 'seltsi_auditid' },
      ifFlag: 'selts_liige',
    },
  ],
  eveningNote: t('d6.eveningNote'),
};
