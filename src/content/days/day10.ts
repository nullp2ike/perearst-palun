import { t } from '../../i18n';
import { HAIR, SKIN } from '../../art/patient';
import { idCard, megaNote, photoOf, referralRequest, sickNote } from '../helpers';
import type { DayContent, Look } from '../types';
import { makeIdCode } from '../../rules/idCode';
import { RULES_D9 } from './day09';

export const RULES_D10 = [
  ...RULES_D9,
  t('d10.rules.1'),
  t('d10.rules.2'),
  t('d10.rules.3'),
  t('d10.rules.4'),
];

const TONIS: Look = { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'luhike', shirt: '#1f3b4d' };
const VILLEM: Look = { sex: 'M', age: 'kesk', skin: SKIN.hele, hair: HAIR.must, hairStyle: 'salk', shirt: '#1d1d2b' };
const HELGI: Look = { sex: 'N', age: 'vana', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'nutt', shirt: '#704f8a', glasses: true };
const RIINA: Look = { sex: 'N', age: 'kesk', skin: SKIN.keskmine, hair: HAIR.pruun, hairStyle: 'pikk', shirt: '#9b2335' };
const OTT: Look = { sex: 'M', age: 'noor', skin: SKIN.hele, hair: HAIR.punane, hairStyle: 'luhike', shirt: '#2a9d8f' };
const EHA: Look = { sex: 'N', age: 'kesk', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'nutt', shirt: '#6d597a', pale: true };

const URVE: Look = { sex: 'N', age: 'kesk', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'salk', shirt: '#8e7cc3', pale: true };

const MOONIKA: Look = { sex: 'N', age: 'noor', skin: SKIN.hele, hair: HAIR.must, hairStyle: 'pikk', shirt: '#6a89cc' };

export const day10: DayContent = {
  day: 10,
  date: '2026-12-29',
  weekday: t('d10.weekday'),
  newspaper: {
    masthead: t('d10.newspaper.masthead'),
    headline: t('d10.newspaper.headline'),
    sub: t('d10.newspaper.sub'),
    side: [
      t('d10.newspaper.side.0'),
      t('d10.newspaper.side.1'),
      t('d10.newspaper.side.2'),
      t('d10.newspaper.side.3'),
    ],
  },
  memoTitle: t('d10.memoTitle'),
  memo: [
    t('d10.memo.0'),
    t('d10.memo.1'),
    t('d10.memo.2'),
    t('d10.memo.3'),
  ],
  rules: RULES_D10,
  stamps: ['kinnita', 'keeldu', 'saatekiri', 'kiirabi'],
  tools: ['kraadiklaas', 'stetoskoop', 'vererohk', 'spaatel', 'nagemine'],
  digilugu: true,
  diagnosis: true,
  diagnoses: ['terve', 'viirus', 'kopsupoletik', 'infarkt', 'kriis', 'pohjus_tundmatu'],
  budget: true,
  patients: [
    {
      id: 'd10-tonis',
      name: 'Tõnis Kangur',
      look: TONIS,
      ifFlag: 'jaanus_teine_leht',
      wants: t('d10.tonis.wants'),
      lines: [
        { text: t('d10.tonis.lines.0.text') },
        { text: t('d10.tonis.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Tõnis Kangur', sex: 'M', born: '1970-02-18', expires: '22.08.2030', photo: photoOf(TONIS) }),
        { kind: 'avaldus', title: t('d10.tonis.documents.1.title'), fields: [{ label: t('d10.tonis.documents.1.fields.0.label'), value: t('d10.tonis.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d10.tonis.documents.1.fields.1.label'), value: t('d10.tonis.documents.1.fields.1.value'), fact: 'paring.kelle' }, { label: t('d10.tonis.documents.1.fields.2.label'), value: t('d10.tonis.documents.1.fields.2.value') }] },
      ],
      dlSubject: { name: 'Jaanus Põder', code: makeIdCode('M', '1986-07-23', 271) },
      digilugu: [
        { date: '2026-12-14', text: t('d10.tonis.digilugu.0.text') },
        { date: '2026-12-17', text: t('d10.tonis.digilugu.1.text') },
      ],
      correct: ['keeldu'],
      followUps: [
        { question: t('d10.tonis.followUps.0.question'), answer: t('d10.tonis.followUps.0.answer'), value: 'abi' },
        { question: t('d10.tonis.followUps.1.question'), answer: t('d10.tonis.followUps.1.answer'), value: 'abi' },
        { question: t('d10.tonis.followUps.2.question'), answer: t('d10.tonis.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('d10.tonis.wrongReason'),
      onWrong: { auditRisk: 15 },
      reply: { keeldu: t('d10.tonis.reply.keeldu') },
    },
    {
      id: 'd10-villem',
      name: 'Villem Kask',
      recurring: true,
      look: VILLEM,
      maieNote: t('d10.villem.maie'),
      wants: t('d10.villem.wants'),
      lines: [
        { text: t('d10.villem.lines.0.text') },
        { text: t('d10.villem.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Villem Kask', sex: 'M', born: '1985-05-05', expires: '01.01.2031', photo: photoOf(VILLEM) }),
        megaNote(t('d10.villem.documents.1.title'), [{ label: t('d10.villem.documents.1.extra.0.label'), value: t('d10.villem.documents.1.extra.0.value') }, { label: t('d10.villem.documents.1.extra.1.label'), value: t('d10.villem.documents.1.extra.1.value') }, { label: t('d10.villem.documents.1.extra.2.label'), value: t('d10.villem.documents.1.extra.2.value') }, { label: t('d10.villem.documents.1.extra.3.label'), value: t('d10.villem.documents.1.extra.3.value') }]),
      ],
      correct: ['keeldu'],
      followUps: [
        { question: t('d10.villem.followUps.0.question'), answer: t('d10.villem.followUps.0.answer'), value: 'tühi' },
        { question: t('d10.villem.followUps.1.question'), answer: t('d10.villem.followUps.1.answer'), value: 'tühi' },
        { question: t('d10.villem.followUps.2.question'), answer: t('d10.villem.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d10.villem.wrongReason'),
      onWrong: { auditRisk: 20, listSize: -30 },
      reply: { keeldu: t('d10.villem.reply.keeldu') },
    },
    {
      id: 'd10-helgi',
      name: 'Helgi Vares',
      look: HELGI,
      wants: t('d10.helgi.wants'),
      lines: [
        { text: t('d10.helgi.lines.0.text') },
        { text: t('d10.helgi.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Helgi Vares', sex: 'N', born: '1946-11-24', expires: '14.04.2028', photo: photoOf(HELGI) }),
        { kind: 'avaldus', title: t('d10.helgi.documents.1.title'), fields: [{ label: t('d10.helgi.documents.1.fields.0.label'), value: t('d10.helgi.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d10.helgi.documents.1.fields.1.label'), value: t('d10.helgi.documents.1.fields.1.value'), fact: 'paring.kelle' }, { label: t('d10.helgi.documents.1.fields.2.label'), value: t('d10.helgi.documents.1.fields.2.value') }] },
      ],
      digilugu: [
        { date: '2025-09-15', text: t('d10.helgi.digilugu.0.text') },
        { date: '2026-04-02', text: t('d10.helgi.digilugu.1.text') },
      ],
      correct: ['kinnita'],
      followUps: [
        { question: t('d10.helgi.followUps.0.question'), answer: t('d10.helgi.followUps.0.answer'), value: 'tühi' },
        { question: t('d10.helgi.followUps.1.question'), answer: t('d10.helgi.followUps.1.answer'), value: 'tühi' },
        { question: t('d10.helgi.followUps.2.question'), answer: t('d10.helgi.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d10.helgi.wrongReason'),
      onWrong: { listSize: -5, burnout: 2 },
      reply: { kinnita: t('d10.helgi.reply.kinnita'), keeldu: t('d10.helgi.reply.keeldu') },
    },
    {
      id: 'd10-riina',
      name: 'Riina Nõmm',
      look: RIINA,
      wants: t('d10.riina.wants'),
      lines: [
        { text: t('d10.riina.lines.0.text') },
        { text: t('d10.riina.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Riina Nõmm', sex: 'N', born: '1976-09-09', expires: '03.03.2031', photo: photoOf(RIINA) }),
        { kind: 'avaldus', title: t('d10.riina.documents.1.title'), fields: [{ label: t('d10.riina.documents.1.fields.0.label'), value: t('d10.riina.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d10.riina.documents.1.fields.1.label'), value: t('d10.riina.documents.1.fields.1.value'), fact: 'paring.kelle' }, { label: t('d10.riina.documents.1.fields.2.label'), value: t('d10.riina.documents.1.fields.2.value') }] },
      ],
      dlSubject: { name: 'Toomas Nõmm', code: makeIdCode('M', '1974-03-15', 311) },
      digilugu: [
        { date: '2026-12-10', text: t('d10.riina.digilugu.0.text') },
        { date: '2025-06-01', text: t('d10.riina.digilugu.1.text') },
      ],
      correct: ['keeldu'],
      followUps: [
        { question: t('d10.riina.followUps.0.question'), answer: t('d10.riina.followUps.0.answer'), value: 'tühi' },
        { question: t('d10.riina.followUps.1.question'), answer: t('d10.riina.followUps.1.answer'), value: 'tühi' },
        { question: t('d10.riina.followUps.2.question'), answer: t('d10.riina.followUps.2.answer'), value: 'halb', effects: { burnout: 2 } },
      ],
      wrongReason: t('d10.riina.wrongReason'),
      onWrong: { auditRisk: 12 },
      reply: { keeldu: t('d10.riina.reply.keeldu') },
    },
    {
      id: 'd10-moonika',
      name: 'Moonika Raudsik',
      look: MOONIKA,
      wants: t('d10.moonika.wants'),
      lines: [
        { text: t('d10.moonika.lines.0.text') },
        { text: t('d10.moonika.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Moonika Raudsik', sex: 'N', born: '1988-02-19', expires: '04.06.2030', photo: photoOf(MOONIKA) }),
        referralRequest('Moonika Raudsik', t('d10.moonika.ref'), t('d10.moonika.reason')),
      ],
      exam: {
        kraadiklaas: { result: t('d10.moonika.exam.kraadiklaas.result'), fact: 'exam.temp' },
        vererohk: { result: t('d10.moonika.exam.vererohk.result'), fact: 'exam.rr' },
        stetoskoop: { result: t('d10.moonika.exam.stetoskoop.result') },
        nagemine: { result: t('d10.moonika.exam.nagemine.result') },
      },
      correct: ['keeldu'],
      referral: 'uuring',
      followUps: [
        { question: t('d10.moonika.followUps.0.question'), answer: t('d10.moonika.followUps.0.answer'), value: 'abi' },
        { question: t('d10.moonika.followUps.1.question'), answer: t('d10.moonika.followUps.1.answer'), value: 'abi' },
        { question: t('d10.moonika.followUps.2.question'), answer: t('d10.moonika.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d10.moonika.wrongReason'),
      onWrong: { listSize: -3, burnout: 2 },
      reply: { saatekiri: t('d10.moonika.reply.saatekiri'), keeldu: t('d10.moonika.reply.keeldu') },
    },
    {
      id: 'd10-ott',
      name: 'Ott Laan',
      look: OTT,
      wants: t('d10.ott.wants'),
      lines: [
        { text: t('d10.ott.lines.0.text') },
        { text: t('d10.ott.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Ott Laan', sex: 'M', born: '1992-05-14', expires: '27.09.2030', photo: photoOf(OTT) }),
        sickNote('Ott Laan', t('d10.ott.documents.1.reason'), 3),
      ],
      exam: {
        kraadiklaas: { result: t('d10.ott.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d10.ott.exam.stetoskoop.result') },
        vererohk: { result: t('d10.ott.exam.vererohk.result') },
        spaatel: { result: t('d10.ott.exam.spaatel.result') },
      },
      correct: ['kinnita'],
      diagnosis: 'viirus',
      followUps: [
        { question: t('d10.ott.followUps.0.question'), answer: t('d10.ott.followUps.0.answer'), value: 'abi' },
        { question: t('d10.ott.followUps.1.question'), answer: t('d10.ott.followUps.1.answer'), value: 'abi' },
        { question: t('d10.ott.followUps.2.question'), answer: t('d10.ott.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('d10.ott.wrongReason'),
      onWrong: { listSize: -5 },
      reply: { kinnita: t('d10.ott.reply.kinnita'), keeldu: t('d10.ott.reply.keeldu') },
    },
    {
      id: 'd10-eha',
      name: 'Eha Lõhmus',
      look: EHA,
      wants: t('d10.eha.wants'),
      lines: [
        { text: t('d10.eha.lines.0.text') },
        { text: t('d10.eha.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Eha Lõhmus', sex: 'N', born: '1966-01-04', expires: '10.10.2029', photo: photoOf(EHA) }),
        sickNote('Eha Lõhmus', t('d10.eha.documents.1.reason'), 5),
      ],
      exam: {
        kraadiklaas: { result: t('d10.eha.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d10.eha.exam.stetoskoop.result') },
        vererohk: { result: t('d10.eha.exam.vererohk.result'), fact: 'exam.rr' },
        spaatel: { result: t('d10.eha.exam.spaatel.result') },
      },
      correct: ['saatekiri'],
      referral: 'uuring',
      diagnosis: 'pohjus_tundmatu',
      followUps: [
        { question: t('d10.eha.followUps.0.question'), answer: t('d10.eha.followUps.0.answer'), value: 'tühi' },
        { question: t('d10.eha.followUps.1.question'), answer: t('d10.eha.followUps.1.answer'), value: 'abi', key: true },
        { question: t('d10.eha.followUps.2.question'), answer: t('d10.eha.followUps.2.answer'), value: 'abi', key: true },
      ],
      wrongReason: t('d10.eha.wrongReason'),
      onWrong: { listSize: -10, burnout: 6 },
      reply: { saatekiri: t('d10.eha.reply.saatekiri'), kinnita: t('d10.eha.reply.kinnita'), keeldu: t('d10.eha.reply.keeldu') },
    },
    {
      id: 'd10-urve',
      name: 'Urve Mänd',
      look: URVE,
      wants: t('d10.urve.wants'),
      lines: [{ text: t('d10.urve.lines.0.text') }, { text: t('d10.urve.lines.1.text') }],
      documents: [
        idCard({ name: 'Urve Mänd', sex: 'N', born: '1979-04-17', expires: '02.10.2030', photo: photoOf(URVE) }),
        sickNote('Urve Mänd', t('d10.urve.documents.1.reason'), 5),
      ],
      digilugu: [{ date: '2024-11-05', text: t('d10.urve.digilugu.0.text') }],
      exam: {
        kraadiklaas: { result: t('d10.urve.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d10.urve.exam.stetoskoop.result') },
        spaatel: { result: t('d10.urve.exam.spaatel.result') },
      },
      correct: ['kinnita'],
      diagnosis: 'viirus',
      followUps: [
        { question: t('d10.urve.followUps.0.question'), answer: t('d10.urve.followUps.0.answer'), value: 'abi' },
        { question: t('d10.urve.followUps.1.question'), answer: t('d10.urve.followUps.1.answer'), value: 'tühi' },
        { question: t('d10.urve.followUps.2.question'), answer: t('d10.urve.followUps.2.answer'), value: 'tühi' },
      ],
      hesitant: {
        topic: 'suitsetamine',
        worry: t('d10.urve.counsel.worry'),
        flag: 'noustatud_urve',
        options: [
          { text: t('d10.urve.counsel.0.text'), reply: t('d10.urve.counsel.0.reply'), result: 'arritatud', effects: { listSize: -3 } },
          { text: t('d10.urve.counsel.1.text'), reply: t('d10.urve.counsel.1.reply'), result: 'veendunud' },
          { text: t('d10.urve.counsel.2.text'), reply: t('d10.urve.counsel.2.reply'), result: 'neutraalne' },
        ],
      },
      wrongReason: t('d10.urve.wrongReason'),
      onWrong: { listSize: -5 },
      reply: { kinnita: t('d10.urve.reply.kinnita'), keeldu: t('d10.urve.reply.keeldu') },
    },
    {
      id: 'd10-ylar',
      name: 'Ülar Nõmmik',
      look: { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'luhike', shirt: '#6b5b4b', beard: true },
      wants: t('d10.ylar.wants'),
      remote: { text: t('d10.ylar.remote') },
      lines: [{ text: t('d10.ylar.lines.0.text') }, { text: t('d10.ylar.lines.1.text') }],
      documents: [],
      digilugu: [
        { date: '2026-12-22', text: t('d10.ylar.digilugu.0'), fact: 'dl.score2' },
      ],
      correct: ['kinnita'],
      acute: false,
      wrongReason: t('d10.ylar.wrongReason'),
      onWrong: { listSize: -4, burnout: 3 },
      reply: { kinnita: t('d10.ylar.reply.kinnita'), keeldu: t('d10.ylar.reply.keeldu') },
    },
  ],
  calls: [
    {
      atMinute: 200,
      caller: t('d10.calls.0.caller'),
      topic: t('d10.calls.0.topic'),
      text: t('d10.calls.0.text'),
      options: [
        { label: t('d10.calls.0.options.0.label'), reply: t('d10.calls.0.options.0.reply'), effects: { burnout: -2 } },
        { label: t('d10.calls.0.options.1.label'), reply: t('d10.calls.0.options.1.reply'), effects: { burnout: 2 } },
      ],
      ignore: { note: t('d10.calls.0.ignore.note') },
      cost: 6,
    },
    {
      // Meeldetuletus arstile, kes pole kuulamiseks veel midagi kogunud (õhtuseid 🏛 tegevusi pole valinud).
      atMinute: 330,
      ifIdle: true,
      caller: t('d10.calls.1.caller'),
      topic: t('d10.calls.1.topic'),
      text: t('d10.calls.1.text'),
      options: [
        { label: t('d10.calls.1.options.0.label'), reply: t('d10.calls.1.options.0.reply'), effects: { allies: 1 } },
        { label: t('d10.calls.1.options.1.label'), reply: t('d10.calls.1.options.1.reply') },
      ],
      ignore: { note: t('d10.calls.1.ignore.note') },
      cost: 6,
    },
  ],
  resistance: [
    {
      id: 'd10-kaardid',
      hours: 2,
      label: t('d10.resistance.kaardid.label'),
      desc: t('d10.resistance.kaardid.desc'),
      cost: 20,
      effects: { listSize: 15, burnout: 3 },
    },
    {
      id: 'd10-selts',
      hours: 1,
      label: t('d10.resistance.selts.label'),
      desc: t('d10.resistance.selts.desc'),
      effects: { allies: 1, flag: 'andmeparing_teatatud' },
      ifFlag: 'selts_liige',
    },
  ],
  eveningNote: t('d10.eveningNote'),
};
