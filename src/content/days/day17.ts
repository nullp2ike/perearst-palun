import { t } from '../../i18n';
import { STREP_NEGATIVE } from '../reference';
import { HAIR, SKIN } from '../../art/patient';
import { idCard, photoOf, rxRequest, sickNote } from '../helpers';
import { makeIdCode } from '../../rules/idCode';
import type { DayContent, Look } from '../types';
import { RULES_D16 } from './day16';
import { NURSE } from '../../rules/economy';
import { TRUST_LOW } from '../../rules/maie';

export const RULES_D17 = [
  ...RULES_D16,
  t('d17.rules.1'),
  t('d17.rules.2'),
  t('d17.rules.3'),
];

const UKU: Look = { sex: 'M', age: 'teismeline', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'salk', shirt: '#00cec9', pale: true };
const MIRTEL: Look = { sex: 'N', age: 'laps', skin: SKIN.roosa, hair: HAIR.pruun, hairStyle: 'pikk', shirt: '#ffeaa7', pale: true };
const SADE: Look = { sex: 'N', age: 'laps', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'nutt', shirt: '#fab1a0' };
const KRISTIINA: Look = { sex: 'N', age: 'kesk', skin: SKIN.keskmine, hair: HAIR.pruun, hairStyle: 'nutt', shirt: '#a29bfe', pale: true };
const YLLE: Look = { sex: 'N', age: 'kesk', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'luhike', shirt: '#81ecec', pale: true };
const MERILIN: Look = { sex: 'N', age: 'noor', skin: SKIN.hele, hair: HAIR.punane, hairStyle: 'pikk', shirt: '#d98c3a', pale: true };

const KOIT: Look = { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.pruun, hairStyle: 'luhike', shirt: '#34495e', beard: true };

export const day17: DayContent = {
  day: 17,
  date: '2027-01-12',
  weekday: t('d17.weekday'),
  newspaper: {
    masthead: t('d17.newspaper.masthead'),
    headline: t('d17.newspaper.headline'),
    sub: t('d17.newspaper.sub'),
    side: [
      t('d17.newspaper.side.0'),
      t('d17.newspaper.side.1'),
      t('d17.newspaper.side.2'),
      t('d17.newspaper.side.3'),
    ],
  },
  memoTitle: t('d17.memoTitle'),
  memo: [
    t('d17.memo.0'),
    t('d17.memo.1'),
    t('d17.memo.2'),
  ],
  rules: RULES_D17,
  stamps: ['kinnita', 'keeldu', 'saatekiri', 'kiirabi', 'ekonsult'],
  tools: ['kraadiklaas', 'stetoskoop', 'vererohk', 'spaatel', 'nagemine', 'streptotest'],
  digilugu: true,
  diagnosis: true,
  diagnoses: ['terve', 'viirus', 'kopsupoletik', 'infarkt', 'kriis', 'pohjus_tundmatu', 'ennetus', 'angiin'],
  budget: true,
  patients: [
    {
      id: 'd17-koit',
      name: 'Koit Reiman',
      look: KOIT,
      wants: t('d17.koit.wants'),
      lines: [
        { text: t('d17.koit.lines.0.text') },
        { text: t('d17.koit.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Koit Reiman', sex: 'M', born: '1974-07-29', expires: '21.05.2029', photo: photoOf(KOIT) }),
        rxRequest('Koit Reiman', t('d17.koit.drug'), t('d17.koit.reason')),
      ],
      exam: {
        kraadiklaas: { result: t('d17.koit.exam.kraadiklaas.result'), fact: 'exam.temp' },
        vererohk: { result: t('d17.koit.exam.vererohk.result'), fact: 'exam.rr' },
        stetoskoop: { result: t('d17.koit.exam.stetoskoop.result') },
      },
      correct: ['saatekiri'],
      referral: 'eriarst',
      diagnosis: 'pohjus_tundmatu',
      followUps: [
        { question: t('d17.koit.followUps.0.question'), answer: t('d17.koit.followUps.0.answer'), value: 'abi', key: true },
        { question: t('d17.koit.followUps.1.question'), answer: t('d17.koit.followUps.1.answer'), value: 'abi', key: true },
        { question: t('d17.koit.followUps.2.question'), answer: t('d17.koit.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d17.koit.wrongReason'),
      onWrong: { listSize: -6, burnout: 4 },
      reply: { saatekiri: t('d17.koit.reply.saatekiri'), kinnita: t('d17.koit.reply.kinnita'), keeldu: t('d17.koit.reply.keeldu') },
    },
    {
      id: 'd17-uku',
      name: 'Uku Pärtel',
      look: UKU,
      companion: t('d17.uku.companion'),
      wants: t('d17.uku.wants'),
      maieHint: t('maie.hint.d17-uku'),
      lines: [
        { text: t('d17.uku.lines.0.text'), fact: 'ema.vanus', factLabel: t('d17.uku.lines.0.factLabel') },
        { text: t('d17.uku.lines.1.text') },
        { text: t('d17.uku.lines.2.text'), byPatient: true },
      ],
      documents: [
        idCard({ name: 'Uku Pärtel', sex: 'M', born: '2013-05-10', expires: '10.05.2028', photo: photoOf(UKU) }),
        { kind: 'avaldus', title: t('d17.uku.documents.1.title'), fields: [{ label: t('d17.uku.documents.1.fields.0.label'), value: t('d17.uku.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d17.uku.documents.1.fields.1.label'), value: t('d17.uku.documents.1.fields.1.value'), fact: 'avaldus.taotleja' }, { label: t('d17.uku.documents.1.fields.2.label'), value: t('d17.uku.documents.1.fields.2.value') }] },
      ],
      exam: {
        kraadiklaas: { result: t('d17.uku.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d17.uku.exam.stetoskoop.result') },
        spaatel: { result: t('d17.uku.exam.spaatel.result') },
      },
      discrepancies: [
        { facts: ['ema.vanus', 'id.kood'], question: t('d17.uku.discrepancies.0.question'), answer: t('d17.uku.discrepancies.0.answer') },
      ],
      correct: ['kinnita'],
      diagnosis: 'viirus',
      followUps: [
        { question: t('d17.uku.followUps.0.question'), answer: t('d17.uku.followUps.0.answer'), value: 'abi', byPatient: true },
        { question: t('d17.uku.followUps.1.question'), answer: t('d17.uku.followUps.1.answer'), value: 'tühi' },
        { question: t('d17.uku.followUps.2.question'), answer: t('d17.uku.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d17.uku.wrongReason'),
      onWrong: { listSize: -8, burnout: 3 },
      reply: { kinnita: t('d17.uku.reply.kinnita'), keeldu: t('d17.uku.reply.keeldu') },
    },
    {
      id: 'd17-mirtel',
      name: 'Mirtel Joon',
      look: MIRTEL,
      companion: t('d17.mirtel.companion'),
      wants: t('d17.mirtel.wants'),
      lines: [
        { text: t('d17.mirtel.lines.0.text') },
        { text: t('d17.mirtel.lines.1.text') },
        { text: t('d17.mirtel.lines.2.text'), byPatient: true },
      ],
      documents: [
        idCard({ name: 'Mirtel Joon', sex: 'N', born: '2019-08-21', expires: '21.08.2029', photo: photoOf(MIRTEL) }),
        { kind: 'avaldus', title: t('d17.mirtel.documents.1.title'), fields: [{ label: t('d17.mirtel.documents.1.fields.0.label'), value: t('d17.mirtel.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d17.mirtel.documents.1.fields.1.label'), value: t('d17.mirtel.documents.1.fields.1.value'), fact: 'avaldus.taotleja' }, { label: t('d17.mirtel.documents.1.fields.2.label'), value: t('d17.mirtel.documents.1.fields.2.value') }] },
      ],
      exam: {
        kraadiklaas: { result: t('d17.mirtel.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d17.mirtel.exam.stetoskoop.result') },
        spaatel: { result: t('d17.mirtel.exam.spaatel.result') },
      },
      correct: ['kinnita'],
      diagnosis: 'viirus',
      followUps: [
        { question: t('d17.mirtel.followUps.0.question'), answer: t('d17.mirtel.followUps.0.answer'), value: 'abi' },
        { question: t('d17.mirtel.followUps.1.question'), answer: t('d17.mirtel.followUps.1.answer'), value: 'abi' },
        { question: t('d17.mirtel.followUps.2.question'), answer: t('d17.mirtel.followUps.2.answer'), value: 'abi', byPatient: true },
      ],
      wrongReason: t('d17.mirtel.wrongReason'),
      onWrong: { listSize: -8, burnout: 3 },
      reply: { kinnita: t('d17.mirtel.reply.kinnita'), keeldu: t('d17.mirtel.reply.keeldu') },
    },
    {
      id: 'd17-sade',
      name: 'Säde Laane',
      look: SADE,
      companion: t('d17.sade.companion'),
      wants: t('d17.sade.wants'),
      lines: [
        { text: t('d17.sade.lines.0.text') },
        { text: t('d17.sade.lines.1.text') },
        { text: t('d17.sade.lines.2.text'), byPatient: true },
      ],
      documents: [
        idCard({ name: 'Säde Laane', sex: 'N', born: '2021-02-14', expires: '14.02.2028', photo: photoOf(SADE) }),
        { kind: 'avaldus', title: t('d17.sade.documents.1.title'), fields: [{ label: t('d17.sade.documents.1.fields.0.label'), value: t('d17.sade.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d17.sade.documents.1.fields.1.label'), value: t('d17.sade.documents.1.fields.1.value'), fact: 'avaldus.taotleja' }, { label: t('d17.sade.documents.1.fields.2.label'), value: t('d17.sade.documents.1.fields.2.value') }] },
      ],
      exam: {
        kraadiklaas: { result: t('d17.sade.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d17.sade.exam.stetoskoop.result') },
        spaatel: { result: t('d17.sade.exam.spaatel.result') },
      },
      correct: ['keeldu'],
      diagnosis: 'terve',
      followUps: [
        { question: t('d17.sade.followUps.0.question'), answer: t('d17.sade.followUps.0.answer'), value: 'abi', fact: 'ema.terve', factLabel: t('d17.sade.followUps.0.factLabel') },
        { question: t('d17.sade.followUps.1.question'), answer: t('d17.sade.followUps.1.answer'), value: 'abi' },
        { question: t('d17.sade.followUps.2.question'), answer: t('d17.sade.followUps.2.answer'), value: 'halb', effects: { burnout: 2 } },
      ],
      wrongReason: t('d17.sade.wrongReason'),
      onWrong: { auditRisk: 8 },
      reply: { keeldu: t('d17.sade.reply.keeldu') },
    },
    {
      id: 'd17-kristiina',
      name: 'Kristiina Allas',
      look: KRISTIINA,
      wants: t('d17.kristiina.wants'),
      lines: [
        { text: t('d17.kristiina.lines.0.text') },
        { text: t('d17.kristiina.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Kristiina Allas', sex: 'N', born: '1984-06-19', expires: '05.12.2030', photo: photoOf(KRISTIINA) }),
        { kind: 'retsept', title: t('d17.kristiina.documents.2.title'), fields: [{ label: t('d17.kristiina.documents.2.fields.0.label'), value: t('d17.kristiina.documents.2.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d17.kristiina.documents.2.fields.1.label'), value: t('d17.kristiina.documents.2.fields.1.value'), fact: 'retsept.ravim' }, { label: t('d17.kristiina.documents.2.fields.2.label'), value: t('d17.kristiina.documents.2.fields.2.value') }] },
      ],
      exam: {
        kraadiklaas: { result: t('d17.kristiina.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d17.kristiina.exam.stetoskoop.result') },
        spaatel: { result: t('d17.kristiina.exam.spaatel.result'), fact: 'exam.kurk' },
        streptotest: STREP_NEGATIVE,
      },
      correct: ['keeldu'],
      auditTool: 'spaatel',
      followUps: [
        { question: t('d17.kristiina.followUps.0.question'), answer: t('d17.kristiina.followUps.0.answer'), value: 'abi' },
        { question: t('d17.kristiina.followUps.1.question'), answer: t('d17.kristiina.followUps.1.answer'), value: 'abi' },
        { question: t('d17.kristiina.followUps.2.question'), answer: t('d17.kristiina.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('d17.kristiina.wrongReason'),
      onWrong: { auditRisk: 6 },
      reply: { kinnita: t('d17.kristiina.reply.kinnita'), keeldu: t('d17.kristiina.reply.keeldu') },
    },
    {
      id: 'd17-merilin',
      name: 'Merilin Tuisk',
      look: MERILIN,
      wants: t('d17.merilin.wants'),
      walkIn: { atMinute: 70, triage: t('d17.merilin.walkIn.triage'), sameDay: true, wrongReason: t('d17.merilin.walkIn.wrongReason'), bookedReply: t('d17.merilin.walkIn.bookedReply'), onBooked: { listSize: -3, burnout: 2 } },
      lines: [
        { text: t('d17.merilin.lines.0.text') },
        { text: t('d17.merilin.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Merilin Tuisk', sex: 'N', born: '1999-11-04', expires: '04.11.2030', photo: photoOf(MERILIN) }),
        sickNote('Merilin Tuisk', t('d17.merilin.documents.1.reason'), 4),
      ],
      exam: {
        kraadiklaas: { result: t('d17.merilin.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d17.merilin.exam.stetoskoop.result') },
        spaatel: { result: t('d17.merilin.exam.spaatel.result') },
      },
      correct: ['kinnita'],
      diagnosis: 'viirus',
      followUps: [
        { question: t('d17.merilin.followUps.0.question'), answer: t('d17.merilin.followUps.0.answer'), value: 'abi' },
        { question: t('d17.merilin.followUps.1.question'), answer: t('d17.merilin.followUps.1.answer'), value: 'tühi' },
        { question: t('d17.merilin.followUps.2.question'), answer: t('d17.merilin.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d17.merilin.wrongReason'),
      onWrong: { listSize: -5, burnout: 2 },
      reply: { kinnita: t('d17.merilin.reply.kinnita'), keeldu: t('d17.merilin.reply.keeldu') },
    },
    {
      id: 'd17-raido',
      name: 'Raido Siimer',
      look: { sex: 'M', age: 'noor', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'salk', shirt: '#3d7a6e' },
      wants: t('d17.raido.wants'),
      ifFlag: 'ekons_raido',
      remote: { text: t('d17.raido.remote'), channel: 'ekonsult' },
      lines: [{ text: t('d17.raido.lines.0.text') }, { text: t('d17.raido.lines.1.text') }],
      documents: [
        {
          kind: 'kliinik', title: t('d17.raido.doc.title'), fields: [
            { label: t('d17.raido.doc.0.label'), value: t('d17.raido.doc.0.value') },
            { label: t('d17.raido.doc.1.label'), value: t('d17.raido.doc.1.value'), fact: 'ekons.vastus' },
          ],
        },
      ],
      correct: ['kinnita'],
      wrongReason: t('d17.raido.wrongReason'),
      onWrong: { listSize: -3 },
      reply: { kinnita: t('d17.raido.reply.kinnita'), keeldu: t('d17.raido.reply.keeldu'), saatekiri: t('d17.raido.reply.saatekiri') },
    },
    {
      id: 'd17-sulev',
      name: 'Sulev Tähe',
      look: { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'kiilas', shirt: '#8e7c5a', beard: true },
      wants: t('d17.sulev.wants'),
      remote: { text: t('d17.sulev.remote') },
      lines: [{ text: t('d17.sulev.lines.0.text') }, { text: t('d17.sulev.lines.1.text') }],
      documents: [],
      digilugu: [{ date: '2026-09-14', text: t('d17.sulev.digilugu.0') }],
      correct: ['keeldu'],
      wrongReason: t('d17.sulev.wrongReason'),
      onWrong: { auditRisk: 5, listSize: -2 },
      reply: { keeldu: t('d17.sulev.reply.keeldu'), kinnita: t('d17.sulev.reply.kinnita') },
    },
    {
      id: 'd17-marek',
      name: 'Marek Sillaste',
      look: { sex: 'M', age: 'kesk', skin: SKIN.hele, hair: HAIR.pruun, hairStyle: 'luhike', shirt: '#264653', beard: true },
      wants: t('d17.marek.wants'),
      remote: { text: t('d17.marek.remote'), atMinute: 180 },
      lines: [{ text: t('d17.marek.lines.0.text') }, { text: t('d17.marek.lines.1.text') }],
      documents: [],
      dlSubject: { name: 'Henri Sillaste', code: makeIdCode('M', '2011-09-23', 271) },
      digilugu: [
        { date: '2027-01-04', text: t('d17.marek.digilugu.0.text') },
        { date: '2027-01-05', text: t('d17.marek.digilugu.1.text'), fact: 'dl.hooldusleht' },
      ],
      correct: ['keeldu'],
      acute: false,
      wrongReason: t('d17.marek.wrongReason'),
      onWrong: { auditRisk: 6 },
      reply: { keeldu: t('d17.marek.reply.keeldu'), kinnita: t('d17.marek.reply.kinnita') },
    },
  ],
  // Päris patsiendid, kes ootavad oma aega: mängu nad praegu ei tule, aga neid saab siit tagasi võtta.
  reserve: [
    {
      id: 'd17-ylle',
      name: 'Ülle Raidma',
      look: YLLE,
      wants: t('d17.ylle.wants'),
      lines: [
        { text: t('d17.ylle.lines.0.text') },
        { text: t('d17.ylle.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Ülle Raidma', sex: 'N', born: '1969-09-02', expires: '18.06.2029', photo: photoOf(YLLE) }),
        sickNote('Ülle Raidma', t('d17.ylle.documents.1.reason'), 5),
      ],
      exam: {
        kraadiklaas: { result: t('d17.ylle.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d17.ylle.exam.stetoskoop.result') },
        spaatel: { result: t('d17.ylle.exam.spaatel.result'), fact: 'exam.kurk' },
        vererohk: { result: t('d17.ylle.exam.vererohk.result') },
      },
      correct: ['keeldu'],
      diagnosis: 'terve',
      followUps: [
        { question: t('d17.ylle.followUps.0.question'), answer: t('d17.ylle.followUps.0.answer'), value: 'abi', key: true },
        { question: t('d17.ylle.followUps.1.question'), answer: t('d17.ylle.followUps.1.answer'), value: 'abi', key: true },
        { question: t('d17.ylle.followUps.2.question'), answer: t('d17.ylle.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d17.ylle.wrongReason'),
      onWrong: { auditRisk: 8 },
      reply: { kinnita: t('d17.ylle.reply.kinnita'), keeldu: t('d17.ylle.reply.keeldu') },
    },
  ],
  calls: [
    {
      // Kui usaldus on suur, räägiti see läbi juba eile (päev 16).
      ifNotFlag: 'maie_palk',
      minTrust: TRUST_LOW,
      atMinute: 300,
      caller: t('d17.calls.0.caller'),
      topic: t('d17.calls.0.topic'),
      text: t('d17.calls.0.text'),
      options: [
        { label: t('d17.calls.0.options.0.label'), reply: t('d17.calls.0.options.0.reply'), effects: { flag: 'maie_palk', burnout: -3, trust: 6 } },
        { label: t('d17.calls.0.options.1.label'), reply: t('d17.calls.0.options.1.reply'), effects: { flag: 'maie_lahkus', burnout: 8 } },
      ],
      ignore: { note: t('d17.calls.0.ignore.note'), effects: { flag: 'maie_lahkus', burnout: 10 } },
      cost: 10,
    },
    {
      // Võõraks jäänud arstile: jääb ainult peaaegu MegaKliiniku palgaga.
      ifNotFlag: 'maie_palk',
      belowTrust: TRUST_LOW,
      atMinute: 300,
      caller: t('d17.calls.0.caller'),
      topic: t('d17.calls.0.topic'),
      text: t('d17.calls.1.text'),
      options: [
        { label: t('d17.calls.1.options.0.label'), reply: t('d17.calls.1.options.0.reply'), effects: { flag: 'maie_palk', nurseWage: NURSE.raisedStranger, trust: 6 } },
        { label: t('d17.calls.1.options.1.label'), reply: t('d17.calls.1.options.1.reply'), effects: { flag: 'maie_lahkus', burnout: 8 } },
      ],
      ignore: { note: t('d17.calls.0.ignore.note'), effects: { flag: 'maie_lahkus', burnout: 10 } },
      cost: 10,
    },
  ],
  resistance: [
    {
      id: 'd17-lasteaed',
      hours: 2,
      label: t('d17.resistance.lasteaed.label'),
      desc: t('d17.resistance.lasteaed.desc'),
      effects: { listSize: 10, burnout: 3 },
    },
    {
      id: 'd17-tort',
      hours: 0,
      label: t('d17.resistance.tort.label'),
      desc: t('d17.resistance.tort.desc'),
      cost: 12,
      effects: { burnout: -4, trust: 4 },
      ifFlag: 'maie_palk',
    },
  ],
  poaching: 40,
  eveningNote: t('d17.eveningNote'),
};
