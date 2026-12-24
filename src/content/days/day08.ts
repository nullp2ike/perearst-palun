import { t } from '../../i18n';
import { HAIR, SKIN } from '../../art/patient';
import { idCard, photoOf, referralRequest, rxRenewal, sickNote } from '../helpers';
import type { DayContent, Look } from '../types';
import { makeIdCode } from '../../rules/idCode';
import { RULES_D7 } from './day07';

export const RULES_D8 = [
  ...RULES_D7,
  t('d8.rules.1'),
  t('d8.rules.2'),
  t('d8.rules.3'),
  t('d8.rules.4'),
  t('d8.rules.5'),
];

const DANIEL: Look = { sex: 'M', age: 'noor', skin: SKIN.tume, hair: HAIR.must, hairStyle: 'luhike', shirt: '#3f7f5f', glasses: true, pale: true };
const ENE: Look = { sex: 'N', age: 'kesk', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'luhike', shirt: '#a05252' };
const PRIIT: Look = { sex: 'M', age: 'kesk', skin: SKIN.hele, hair: HAIR.pruun, hairStyle: 'salk', shirt: '#556b2f' };
const MARGIT: Look = { sex: 'N', age: 'vana', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'nutt', shirt: '#3c6e71', glasses: true };
const GERDA: Look = { sex: 'N', age: 'kesk', skin: SKIN.keskmine, hair: HAIR.must, hairStyle: 'pikk', shirt: '#b5651d' };
const KRISTO: Look = { sex: 'M', age: 'noor', skin: SKIN.roosa, hair: HAIR.blond, hairStyle: 'luhike', shirt: '#4169a1', pale: true };
const PILLE: Look = { sex: 'N', age: 'kesk', skin: SKIN.hele, hair: HAIR.pruun, hairStyle: 'pikk', shirt: '#c71585' };
const ROBIN: Look = { sex: 'M', age: 'laps', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'salk', shirt: '#3d7fc4', pale: true };

const VILMA: Look = { sex: 'N', age: 'kesk', skin: SKIN.hele, hair: HAIR.punane, hairStyle: 'nutt', shirt: '#8e44ad' };

export const day08: DayContent = {
  day: 8,
  date: '2026-12-23',
  weekday: t('d8.weekday'),
  newspaper: {
    masthead: t('d8.newspaper.masthead'),
    headline: t('d8.newspaper.headline'),
    sub: t('d8.newspaper.sub'),
    side: [
      t('d8.newspaper.side.0'),
      t('d8.newspaper.side.1'),
      t('d8.newspaper.side.2'),
      t('d8.newspaper.side.3'),
    ],
  },
  memoTitle: t('d8.memoTitle'),
  memo: [
    t('d8.memo.0'),
    t('d8.memo.1'),
    t('d8.memo.2'),
    t('d8.memo.3'),
    t('d8.memo.4'),
    t('d8.memo.5'),
  ],
  rules: RULES_D8,
  stamps: ['kinnita', 'keeldu', 'saatekiri', 'kiirabi'],
  tools: ['kraadiklaas', 'stetoskoop', 'vererohk', 'spaatel', 'nagemine'],
  digilugu: true,
  diagnosis: true,
  diagnoses: ['terve', 'viirus', 'kopsupoletik', 'infarkt', 'pohjus_tundmatu'],
  budget: true,
  patients: [
    {
      id: 'd8-ene',
      name: 'Ene Mõis',
      look: ENE,
      wants: t('d8.ene.wants'),
      remote: { text: t('d8.ene.remote') },
      lines: [
        { text: t('d8.ene.lines.0.text') },
        { text: t('d8.ene.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Ene Mõis', sex: 'N', born: '1972-04-16', expires: '08.08.2030', photo: photoOf(ENE) }),
        rxRenewal('Laine Mõis', t('d8.ene.documents.1.drug'), [{ label: t('d8.ene.documents.1.extra.0.label'), value: t('d8.ene.documents.1.extra.0.value'), fact: 'retsept.taotleja' }]),
      ],
      dlSubject: { name: 'Laine Mõis', code: makeIdCode('N', '1944-01-30', 311) },
      digilugu: [
        { date: '2024-02-05', text: t('d8.ene.digilugu.0.text'), fact: 'dl.volitus' },
        { date: '2026-07-01', text: t('d8.ene.digilugu.1.text'), fact: 'dl.metformiin' },
      ],
      correct: ['kinnita'],
      followUps: [
        { question: t('d8.ene.followUps.0.question'), answer: t('d8.ene.followUps.0.answer'), value: 'tühi' },
        { question: t('d8.ene.followUps.1.question'), answer: t('d8.ene.followUps.1.answer'), value: 'tühi' },
        { question: t('d8.ene.followUps.2.question'), answer: t('d8.ene.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d8.ene.wrongReason'),
      onWrong: { listSize: -5 },
      reply: { kinnita: t('d8.ene.reply.kinnita'), keeldu: t('d8.ene.reply.keeldu') },
    },
    {
      id: 'd8-priit',
      name: 'Priit Kaasik',
      look: PRIIT,
      wants: t('d8.priit.wants'),
      lines: [
        { text: t('d8.priit.lines.0.text') },
        { text: t('d8.priit.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Priit Kaasik', sex: 'M', born: '1980-11-09', expires: '25.03.2029', photo: photoOf(PRIIT) }),
        rxRenewal('Aino Kalda', t('d8.priit.documents.1.drug'), [{ label: t('d8.priit.documents.1.extra.0.label'), value: t('d8.priit.documents.1.extra.0.value'), fact: 'retsept.taotleja' }]),
      ],
      dlSubject: { name: 'Aino Kalda', code: makeIdCode('N', '1939-09-12', 311) },
      digilugu: [
        { date: '2026-11-20', text: t('d8.priit.digilugu.0.text'), fact: 'dl.zopiklon' },
        { date: '2026-11-20', text: t('d8.priit.digilugu.1.text') },
      ],
      correct: ['keeldu'],
      followUps: [
        { question: t('d8.priit.followUps.0.question'), answer: t('d8.priit.followUps.0.answer'), value: 'abi' },
        { question: t('d8.priit.followUps.1.question'), answer: t('d8.priit.followUps.1.answer'), value: 'abi' },
        { question: t('d8.priit.followUps.2.question'), answer: t('d8.priit.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('d8.priit.wrongReason'),
      onWrong: { auditRisk: 12 },
      reply: { keeldu: t('d8.priit.reply.keeldu') },
    },
    {
      id: 'd8-vilma',
      name: 'Vilma Hallikas',
      look: VILMA,
      wants: t('d8.vilma.wants'),
      lines: [
        { text: t('d8.vilma.lines.0.text') },
        { text: t('d8.vilma.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Vilma Hallikas', sex: 'N', born: '1966-11-03', expires: '14.02.2031', photo: photoOf(VILMA) }),
        referralRequest('Vilma Hallikas', t('d8.vilma.ref'), t('d8.vilma.reason')),
      ],
      exam: {
        kraadiklaas: { result: t('d8.vilma.exam.kraadiklaas.result'), fact: 'exam.temp' },
        vererohk: { result: t('d8.vilma.exam.vererohk.result'), fact: 'exam.rr' },
        stetoskoop: { result: t('d8.vilma.exam.stetoskoop.result') },
        nagemine: { result: t('d8.vilma.exam.nagemine.result') },
      },
      correct: ['keeldu'],
      referral: 'uuring',
      followUps: [
        { question: t('d8.vilma.followUps.0.question'), answer: t('d8.vilma.followUps.0.answer'), value: 'abi', key: true },
        { question: t('d8.vilma.followUps.1.question'), answer: t('d8.vilma.followUps.1.answer'), value: 'abi', key: true },
        { question: t('d8.vilma.followUps.2.question'), answer: t('d8.vilma.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d8.vilma.wrongReason'),
      onWrong: { listSize: -3, burnout: 2 },
      reply: { saatekiri: t('d8.vilma.reply.saatekiri'), keeldu: t('d8.vilma.reply.keeldu') },
    },
    {
      id: 'd8-daniel',
      name: 'Daniel Okafor',
      look: DANIEL,
      language: 'inglise',
      wants: t('d8.daniel.wants'),
      lines: [
        { text: t('d8.daniel.lines.0.text'), translation: t('d8.daniel.lines.0.translation') },
        { text: t('d8.daniel.lines.1.text'), translation: t('d8.daniel.lines.1.translation') },
      ],
      documents: [
        idCard({ name: 'Daniel Okafor', sex: 'M', born: '1995-09-04', expires: '04.09.2030', photo: photoOf(DANIEL) }),
        sickNote('Daniel Okafor', t('d8.daniel.documents.1.reason'), 5),
      ],
      exam: {
        kraadiklaas: { result: t('d8.daniel.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d8.daniel.exam.stetoskoop.result') },
        spaatel: { result: t('d8.daniel.exam.spaatel.result') },
      },
      correct: ['kinnita'],
      diagnosis: 'viirus',
      followUps: [
        { question: t('d8.daniel.followUps.0.question'), answer: t('d8.daniel.followUps.0.answer'), translation: t('d8.daniel.followUps.0.translation'), value: 'abi' },
        { question: t('d8.daniel.followUps.1.question'), answer: t('d8.daniel.followUps.1.answer'), translation: t('d8.daniel.followUps.1.translation'), value: 'tühi' },
        { question: t('d8.daniel.followUps.2.question'), answer: t('d8.daniel.followUps.2.answer'), translation: t('d8.daniel.followUps.2.translation'), value: 'tühi' },
      ],
      wrongReason: t('d8.daniel.wrongReason'),
      onWrong: { listSize: -10 },
      reply: { kinnita: t('d8.daniel.reply.kinnita'), keeldu: t('d8.daniel.reply.keeldu') },
      replyTranslation: { kinnita: t('d8.daniel.replyTranslation.kinnita'), keeldu: t('d8.daniel.replyTranslation.keeldu') },
    },
    {
      id: 'd8-margit',
      name: 'Margit Kuld',
      look: MARGIT,
      wants: t('d8.margit.wants'),
      remote: { text: t('d8.margit.remote') },
      lines: [
        { text: t('d8.margit.lines.0.text') },
        { text: t('d8.margit.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Margit Kuld', sex: 'N', born: '1958-06-25', expires: '19.11.2029', photo: photoOf(MARGIT) }),
        rxRenewal('Arvo Kuld', t('d8.margit.documents.1.drug'), [{ label: t('d8.margit.documents.1.extra.0.label'), value: t('d8.margit.documents.1.extra.0.value'), fact: 'retsept.taotleja' }]),
      ],
      dlSubject: { name: 'Arvo Kuld', code: makeIdCode('M', '1955-02-14', 311) },
      digilugu: [
        { date: '2025-11-30', text: t('d8.margit.digilugu.0.text'), fact: 'dl.volitus' },
        { date: '2026-06-15', text: t('d8.margit.digilugu.1.text'), fact: 'dl.bisoprolool' },
      ],
      correct: ['keeldu'],
      followUps: [
        { question: t('d8.margit.followUps.0.question'), answer: t('d8.margit.followUps.0.answer'), value: 'abi' },
        { question: t('d8.margit.followUps.1.question'), answer: t('d8.margit.followUps.1.answer'), value: 'abi' },
        { question: t('d8.margit.followUps.2.question'), answer: t('d8.margit.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d8.margit.wrongReason'),
      onWrong: { auditRisk: 10 },
      reply: { keeldu: t('d8.margit.reply.keeldu') },
    },
    {
      id: 'd8-gerda',
      name: 'Gerda Laas',
      look: GERDA,
      wants: t('d8.gerda.wants'),
      lines: [
        { text: t('d8.gerda.lines.0.text') },
        { text: t('d8.gerda.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Gerda Laas', sex: 'N', born: '1985-01-22', expires: '30.10.2031', photo: photoOf(GERDA) }),
        rxRenewal('Ants Laas', t('d8.gerda.documents.1.drug'), [{ label: t('d8.gerda.documents.1.extra.0.label'), value: t('d8.gerda.documents.1.extra.0.value'), fact: 'retsept.taotleja' }]),
      ],
      dlSubject: { name: 'Ants Laas', code: makeIdCode('M', '1950-05-08', 311) },
      digilugu: [
        { date: '2025-09-01', text: t('d8.gerda.digilugu.0.text'), fact: 'dl.volitus' },
        { date: '2026-10-12', text: t('d8.gerda.digilugu.1.text'), fact: 'dl.ibuprofeen' },
      ],
      correct: ['keeldu'],
      followUps: [
        { question: t('d8.gerda.followUps.0.question'), answer: t('d8.gerda.followUps.0.answer'), value: 'abi' },
        { question: t('d8.gerda.followUps.1.question'), answer: t('d8.gerda.followUps.1.answer'), value: 'abi' },
        { question: t('d8.gerda.followUps.2.question'), answer: t('d8.gerda.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('d8.gerda.wrongReason'),
      onWrong: { auditRisk: 12 },
      reply: { keeldu: t('d8.gerda.reply.keeldu') },
    },
    {
      id: 'd8-pille',
      name: 'Pille Raja',
      look: { ...PILLE, pale: true },
      wants: t('d8.pille.wants'),
      lines: [
        { text: t('d8.pille.lines.0.text') },
        { text: t('d8.pille.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Pille Raja', sex: 'N', born: '1983-03-27', expires: '04.06.2029', photo: photoOf(PILLE) }),
        sickNote('Pille Raja', t('d8.pille.documents.1.reason'), 5),
      ],
      exam: {
        kraadiklaas: { result: t('d8.pille.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d8.pille.exam.stetoskoop.result') },
        vererohk: { result: t('d8.pille.exam.vererohk.result') },
        spaatel: { result: t('d8.pille.exam.spaatel.result') },
      },
      correct: ['keeldu'],
      diagnosis: 'terve',
      followUps: [
        { question: t('d8.pille.followUps.0.question'), answer: t('d8.pille.followUps.0.answer'), value: 'tühi' },
        { question: t('d8.pille.followUps.1.question'), answer: t('d8.pille.followUps.1.answer'), value: 'abi', key: true },
        { question: t('d8.pille.followUps.2.question'), answer: t('d8.pille.followUps.2.answer'), value: 'abi', key: true },
      ],
      wrongReason: t('d8.pille.wrongReason'),
      onWrong: { auditRisk: 8 },
      reply: { keeldu: t('d8.pille.reply.keeldu') },
    },
    {
      id: 'd8-robin',
      name: 'Robin Ernits',
      look: ROBIN,
      companion: t('d8.robin.companion'),
      wants: t('d8.robin.wants'),
      walkIn: { atMinute: 55, triage: t('d8.robin.walkIn.triage'), sameDay: true, wrongReason: t('d8.robin.walkIn.wrongReason'), bookedReply: t('d8.robin.walkIn.bookedReply'), onBooked: { listSize: -3, burnout: 3 } },
      lines: [
        { text: t('d8.robin.lines.0.text') },
        { text: t('d8.robin.lines.1.text') },
        { text: t('d8.robin.lines.2.text'), byPatient: true },
      ],
      documents: [
        idCard({ name: 'Robin Ernits', sex: 'M', born: '2022-05-10', expires: '10.05.2031', photo: photoOf(ROBIN) }),
        { kind: 'avaldus', title: t('d8.robin.documents.1.title'), fields: [{ label: t('d8.robin.documents.1.fields.0.label'), value: 'Robin Ernits', fact: 'avaldus.nimi' }, { label: t('d8.robin.documents.1.fields.1.label'), value: t('d8.robin.documents.1.fields.1.value'), fact: 'avaldus.taotleja' }, { label: t('d8.robin.documents.1.fields.2.label'), value: '5' }] },
      ],
      exam: {
        kraadiklaas: { result: t('d8.robin.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d8.robin.exam.stetoskoop.result') },
        spaatel: { result: t('d8.robin.exam.spaatel.result') },
      },
      correct: ['kinnita'],
      diagnosis: 'viirus',
      followUps: [
        { question: t('d8.robin.followUps.0.question'), answer: t('d8.robin.followUps.0.answer'), value: 'abi' },
        { question: t('d8.robin.followUps.1.question'), answer: t('d8.robin.followUps.1.answer'), value: 'abi' },
        { question: t('d8.robin.followUps.2.question'), answer: t('d8.robin.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d8.robin.wrongReason'),
      onWrong: { listSize: -5, burnout: 2 },
      reply: { kinnita: t('d8.robin.reply.kinnita'), keeldu: t('d8.robin.reply.keeldu') },
    },
  ],
  // Päris patsiendid, kes ootavad oma aega: mängu nad praegu ei tule, aga neid saab siit tagasi võtta.
  reserve: [
    {
      id: 'd8-kristo',
      name: 'Kristo Vaher',
      look: KRISTO,
      wants: t('d8.kristo.wants'),
      lines: [
        { text: t('d8.kristo.lines.0.text') },
        { text: t('d8.kristo.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Kristo Vaher', sex: 'M', born: '1997-08-03', expires: '15.12.2030', photo: photoOf(KRISTO) }),
        sickNote('Kristo Vaher', t('d8.kristo.documents.1.reason'), 5),
      ],
      exam: {
        kraadiklaas: { result: t('d8.kristo.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d8.kristo.exam.stetoskoop.result') },
        vererohk: { result: t('d8.kristo.exam.vererohk.result') },
        spaatel: { result: t('d8.kristo.exam.spaatel.result') },
      },
      correct: ['kinnita'],
      diagnosis: 'viirus',
      followUps: [
        { question: t('d8.kristo.followUps.0.question'), answer: t('d8.kristo.followUps.0.answer'), value: 'abi' },
        { question: t('d8.kristo.followUps.1.question'), answer: t('d8.kristo.followUps.1.answer'), value: 'abi' },
        { question: t('d8.kristo.followUps.2.question'), answer: t('d8.kristo.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('d8.kristo.wrongReason'),
      onWrong: { listSize: -5, burnout: 3 },
      reply: { kinnita: t('d8.kristo.reply.kinnita'), keeldu: t('d8.kristo.reply.keeldu') },
    },
  ],
  calls: [
    {
      atMinute: 390,
      caller: t('d8.calls.0.caller'),
      topic: t('d8.calls.0.topic'),
      text: t('d8.calls.0.text'),
      options: [
        { label: t('d8.calls.0.options.0.label'), reply: t('d8.calls.0.options.0.reply'), effects: { flag: 'mia_pidu_kaisid', burnout: -6, bond: 8 }, endsDay: true },
        { label: t('d8.calls.0.options.1.label'), reply: t('d8.calls.0.options.1.reply'), effects: { flag: 'mia_pidu_puudus', burnout: 8, bond: -5 } },
      ],
      ignore: { note: t('d8.calls.0.ignore.note'), effects: { flag: 'mia_pidu_puudus', burnout: 10, bond: -8 } },
      cost: 6,
    },
  ],
  resistance: [
    {
      id: 'd8-joulud',
      hours: 3,
      label: t('d8.resistance.joulud.label'),
      desc: t('d8.resistance.joulud.desc'),
      cost: 40,
      effects: { burnout: -10, bond: 8, flag: 'joulud_kodus' },
    },
  ],
  eveningNote: t('d8.eveningNote'),
};
