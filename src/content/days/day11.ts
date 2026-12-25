import { t } from '../../i18n';
import { HAIR, SKIN } from '../../art/patient';
import { idCard, photoOf, referralRequest, rxRenewal, rxRequest, sickNote } from '../helpers';
import type { DayContent, Look } from '../types';
import { RULES_D10 } from './day10';

export const RULES_D11 = [
  ...RULES_D10,
  t('d11.rules.1'),
  t('d11.rules.2'),
  t('d11.rules.3'),
  t('d11.rules.4'),
];

const ALLAN: Look = { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.pruun, hairStyle: 'luhike', shirt: '#e0218a' };
const MERIKE: Look = { sex: 'N', age: 'kesk', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'nutt', shirt: '#6a8d73' };
const JYRI: Look = { sex: 'M', age: 'kesk', skin: SKIN.hele, hair: HAIR.must, hairStyle: 'salk', shirt: '#38598b', pale: true };
const LEENA: Look = { sex: 'N', age: 'vana', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'luhike', shirt: '#8e44ad', pale: true };
const SILVER: Look = { sex: 'M', age: 'noor', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'salk', shirt: '#c0392b' };
const ANNELI: Look = { sex: 'N', age: 'kesk', skin: SKIN.roosa, hair: HAIR.punane, hairStyle: 'pikk', shirt: '#2c3e50', pale: true };
const HENRI: Look = { sex: 'M', age: 'kesk', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'kiilas', shirt: '#7f8c8d', pale: true, beard: true };

const SULO: Look = { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.pruun, hairStyle: 'salk', shirt: '#6e2c00' };

export const day11: DayContent = {
  day: 11,
  date: '2027-01-04',
  weekday: t('d11.weekday'),
  newspaper: {
    masthead: t('d11.newspaper.masthead'),
    headline: t('d11.newspaper.headline'),
    sub: t('d11.newspaper.sub'),
    side: [
      t('d11.newspaper.side.0'),
      t('d11.newspaper.side.1'),
      t('d11.newspaper.side.2'),
      t('d11.newspaper.side.3'),
    ],
  },
  memoTitle: t('d11.memoTitle'),
  memo: [
    t('d11.memo.0'),
    t('d11.memo.1'),
    t('d11.memo.2'),
  ],
  rules: RULES_D11,
  stamps: ['kinnita', 'keeldu', 'saatekiri', 'kiirabi'],
  tools: ['kraadiklaas', 'stetoskoop', 'vererohk', 'spaatel', 'nagemine'],
  twist: 'resident',
  digilugu: true,
  diagnosis: true,
  diagnoses: ['terve', 'viirus', 'kopsupoletik', 'infarkt', 'kriis', 'pohjus_tundmatu'],
  budget: true,
  patients: [
    {
      id: 'd11-allan',
      name: 'Allan Rebane',
      look: ALLAN,
      wants: t('d11.allan.wants'),
      maieHint: t('maie.hint.d11-allan'),
      lines: [
        { text: t('d11.allan.lines.0.text') },
        { text: t('d11.allan.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Allan Rebane', sex: 'M', born: '1983-05-21', expires: '30.09.2029', photo: photoOf(ALLAN) }),
        { kind: 'kliinik', title: t('d11.allan.documents.1.title'), fields: [{ label: t('d11.allan.documents.1.fields.0.label'), value: t('d11.allan.documents.1.fields.0.value'), fact: 'mega.kolesterool' }, { label: t('d11.allan.documents.1.fields.1.label'), value: t('d11.allan.documents.1.fields.1.value') }, { label: t('d11.allan.documents.1.fields.2.label'), value: t('d11.allan.documents.1.fields.2.value') }] },
      ],
      digilugu: [
        { date: '2026-10-02', text: t('d11.allan.digilugu.0.text'), fact: 'dl.kolesterool' },
      ],
      exam: {
        vererohk: { result: t('d11.allan.exam.vererohk.result') },
        stetoskoop: { result: t('d11.allan.exam.stetoskoop.result') },
        kraadiklaas: { result: t('d11.allan.exam.kraadiklaas.result') },
      },
      discrepancies: [
        { facts: ['mega.kolesterool', 'dl.kolesterool'], question: t('d11.allan.discrepancies.0.question'), answer: t('d11.allan.discrepancies.0.answer') },
      ],
      correct: ['keeldu'],
      followUps: [
        { question: t('d11.allan.followUps.0.question'), answer: t('d11.allan.followUps.0.answer'), value: 'abi' },
        { question: t('d11.allan.followUps.1.question'), answer: t('d11.allan.followUps.1.answer'), value: 'abi' },
        { question: t('d11.allan.followUps.2.question'), answer: t('d11.allan.followUps.2.answer'), value: 'tühi' },
      ],
      hesitant: {
        topic: 'liikumine',
        worry: t('d11.allan.counsel.worry'),
        flag: 'noustatud_allan',
        options: [
          { text: t('d11.allan.counsel.0.text'), reply: t('d11.allan.counsel.0.reply'), result: 'neutraalne' },
          { text: t('d11.allan.counsel.1.text'), reply: t('d11.allan.counsel.1.reply'), result: 'arritatud', effects: { listSize: -3 } },
          { text: t('d11.allan.counsel.2.text'), reply: t('d11.allan.counsel.2.reply'), result: 'veendunud' },
        ],
      },
      referral: 'eriarst',
      wrongReason: t('d11.allan.wrongReason'),
      onWrong: { auditRisk: 8 },
      reply: { keeldu: t('d11.allan.reply.keeldu') },
    },
    {
      id: 'd11-merike',
      // Paberiasi: kuupäev paberil ei tee muret ägedaks, uus aeg on lubatud.
      acute: false,
      name: 'Merike Lepp',
      look: MERIKE,
      wants: t('d11.merike.wants'),
      remote: { text: t('d11.merike.remote') },
      lines: [
        { text: t('d11.merike.lines.0.text') },
        { text: t('d11.merike.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Merike Lepp', sex: 'N', born: '1964-03-14', expires: '11.11.2028', photo: photoOf(MERIKE) }),
        referralRequest('Merike Lepp', t('d11.merike.documents.1.to'), t('d11.merike.documents.1.reason')),
      ],
      digilugu: [
        { date: '2026-10-15', text: t('d11.merike.digilugu.0.text'), fact: 'dl.kohuvalu' },
        { date: '2026-12-30', text: t('d11.merike.digilugu.1.text'), fact: 'dl.ultraheli' },
      ],
      exam: {
        kraadiklaas: { result: t('d11.merike.exam.kraadiklaas.result') },
        vererohk: { result: t('d11.merike.exam.vererohk.result') },
        stetoskoop: { result: t('d11.merike.exam.stetoskoop.result') },
      },
      correct: ['saatekiri'],
      diagnosis: 'pohjus_tundmatu',
      followUps: [
        { question: t('d11.merike.followUps.0.question'), answer: t('d11.merike.followUps.0.answer'), value: 'abi' },
        { question: t('d11.merike.followUps.1.question'), answer: t('d11.merike.followUps.1.answer'), value: 'abi' },
        { question: t('d11.merike.followUps.2.question'), answer: t('d11.merike.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d11.merike.wrongReason'),
      onWrong: { listSize: -10, burnout: 3 },
      reply: { saatekiri: t('d11.merike.reply.saatekiri'), keeldu: t('d11.merike.reply.keeldu') },
    },
    {
      id: 'd11-jyri',
      name: 'Jüri Kalm',
      look: JYRI,
      wants: t('d11.jyri.wants'),
      lines: [
        { text: t('d11.jyri.lines.0.text') },
        { text: t('d11.jyri.lines.1.text'), fact: 'jyri.nimistu', factLabel: t('d11.jyri.lines.1.factLabel') },
      ],
      documents: [
        idCard({ name: 'Jüri Kalm', sex: 'M', born: '1984-10-07', expires: '05.05.2030', photo: photoOf(JYRI) }),
        sickNote('Jüri Kalm', t('d11.jyri.documents.1.reason'), 5),
      ],
      digilugu: [
        { date: '2026-12-28', text: t('d11.jyri.digilugu.0.text') },
        { date: '2027-01-04', text: t('d11.jyri.digilugu.1.text'), fact: 'dl.nimistu' },
      ],
      exam: {
        kraadiklaas: { result: t('d11.jyri.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d11.jyri.exam.stetoskoop.result') },
        vererohk: { result: t('d11.jyri.exam.vererohk.result') },
      },
      correct: ['keeldu'],
      followUps: [
        { question: t('d11.jyri.followUps.0.question'), answer: t('d11.jyri.followUps.0.answer'), value: 'tühi' },
        { question: t('d11.jyri.followUps.1.question'), answer: t('d11.jyri.followUps.1.answer'), value: 'tühi' },
        { question: t('d11.jyri.followUps.2.question'), answer: t('d11.jyri.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d11.jyri.wrongReason'),
      onWrong: { auditRisk: 8 },
      reply: { keeldu: t('d11.jyri.reply.keeldu'), kinnita: t('d11.jyri.reply.kinnita') },
    },
    {
      id: 'd11-leena',
      name: 'Leena Vahtra',
      look: LEENA,
      wants: t('d11.leena.wants'),
      lines: [
        { text: t('d11.leena.lines.0.text') },
        { text: t('d11.leena.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Leena Vahtra', sex: 'N', born: '1958-12-02', expires: '17.07.2028', photo: photoOf(LEENA) }),
      ],
      digilugu: [
        { date: '2027-01-04', text: t('d11.leena.digilugu.0.text'), fact: 'dl.nimistu' },
        { date: '2025-11-01', text: t('d11.leena.digilugu.1.text') },
      ],
      exam: {
        vererohk: { result: t('d11.leena.exam.vererohk.result') },
        stetoskoop: { result: t('d11.leena.exam.stetoskoop.result') },
        kraadiklaas: { result: t('d11.leena.exam.kraadiklaas.result') },
      },
      correct: ['kiirabi'],
      auditTool: 'stetoskoop',
      diagnosis: 'infarkt',
      followUps: [
        { question: t('d11.leena.followUps.0.question'), answer: t('d11.leena.followUps.0.answer'), value: 'abi' },
        { question: t('d11.leena.followUps.1.question'), answer: t('d11.leena.followUps.1.answer'), value: 'abi' },
        { question: t('d11.leena.followUps.2.question'), answer: t('d11.leena.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d11.leena.wrongReason'),
      onWrong: { listSize: -15, burnout: 10 },
      reply: { kiirabi: t('d11.leena.reply.kiirabi'), keeldu: t('d11.leena.reply.keeldu') },
    },
    {
      id: 'd11-silver',
      acute: true,
      name: 'Silver Laanemets',
      look: SILVER,
      wants: t('d11.silver.wants'),
      lines: [
        { text: t('d11.silver.lines.0.text') },
        { text: t('d11.silver.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Silver Laanemets', sex: 'M', born: '1994-03-14', expires: '22.02.2031', photo: photoOf(SILVER) }),
        rxRequest('Silver Laanemets', t('d11.silver.drug'), t('d11.silver.reason')),
      ],
      exam: {
        kraadiklaas: { result: t('d11.silver.exam.kraadiklaas.result'), fact: 'exam.temp' },
        vererohk: { result: t('d11.silver.exam.vererohk.result'), fact: 'exam.rr' },
        stetoskoop: { result: t('d11.silver.exam.stetoskoop.result') },
        spaatel: { result: t('d11.silver.exam.spaatel.result'), fact: 'exam.kurk' },
      },
      correct: ['keeldu'],
      followUps: [
        { question: t('d11.silver.followUps.0.question'), answer: t('d11.silver.followUps.0.answer'), value: 'abi' },
        { question: t('d11.silver.followUps.1.question'), answer: t('d11.silver.followUps.1.answer'), value: 'abi' },
        { question: t('d11.silver.followUps.2.question'), answer: t('d11.silver.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d11.silver.wrongReason'),
      onWrong: { auditRisk: 6 },
      reply: { kinnita: t('d11.silver.reply.kinnita'), keeldu: t('d11.silver.reply.keeldu') },
    },
    {
      id: 'd11-anneli',
      name: 'Anneli Kits',
      look: ANNELI,
      wants: t('d11.anneli.wants'),
      lines: [
        { text: t('d11.anneli.lines.0.text') },
        { text: t('d11.anneli.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Anneli Kits', sex: 'N', born: '1979-01-25', expires: '09.04.2029', photo: photoOf(ANNELI) }),
        sickNote('Anneli Kits', t('d11.anneli.documents.1.reason'), 5),
      ],
      exam: {
        kraadiklaas: { result: t('d11.anneli.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d11.anneli.exam.stetoskoop.result') },
        vererohk: { result: t('d11.anneli.exam.vererohk.result') },
        spaatel: { result: t('d11.anneli.exam.spaatel.result') },
      },
      correct: ['keeldu'],
      diagnosis: 'terve',
      followUps: [
        { question: t('d11.anneli.followUps.0.question'), answer: t('d11.anneli.followUps.0.answer'), value: 'abi', key: true },
        { question: t('d11.anneli.followUps.1.question'), answer: t('d11.anneli.followUps.1.answer'), value: 'tühi' },
        { question: t('d11.anneli.followUps.2.question'), answer: t('d11.anneli.followUps.2.answer'), value: 'abi', key: true },
      ],
      wrongReason: t('d11.anneli.wrongReason'),
      onWrong: { auditRisk: 8 },
      reply: { kinnita: t('d11.anneli.reply.kinnita'), keeldu: t('d11.anneli.reply.keeldu') },
    },
    {
      id: 'd11-sulo',
      name: 'Sulo Jalakas',
      look: SULO,
      wants: t('d11.sulo.wants'),
      lines: [
        { text: t('d11.sulo.lines.0.text') },
        { text: t('d11.sulo.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Sulo Jalakas', sex: 'M', born: '1972-08-14', expires: '22.04.2030', photo: photoOf(SULO) }),
        rxRequest('Sulo Jalakas', t('d11.sulo.drug'), t('d11.sulo.reason')),
      ],
      exam: {
        kraadiklaas: { result: t('d11.sulo.exam.kraadiklaas.result'), fact: 'exam.temp' },
        vererohk: { result: t('d11.sulo.exam.vererohk.result'), fact: 'exam.rr' },
        stetoskoop: { result: t('d11.sulo.exam.stetoskoop.result') },
      },
      correct: ['kinnita'],
      followUps: [
        { question: t('d11.sulo.followUps.0.question'), answer: t('d11.sulo.followUps.0.answer'), value: 'abi' },
        { question: t('d11.sulo.followUps.1.question'), answer: t('d11.sulo.followUps.1.answer'), value: 'abi' },
        { question: t('d11.sulo.followUps.2.question'), answer: t('d11.sulo.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d11.sulo.wrongReason'),
      onWrong: { listSize: -5, burnout: 3 },
      reply: { kinnita: t('d11.sulo.reply.kinnita'), keeldu: t('d11.sulo.reply.keeldu') },
    },
    {
      id: 'd11-aime',
      name: 'Aime Sinijärv',
      look: { sex: 'N', age: 'vana', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'luhike', shirt: '#7b6d8d', glasses: true },
      wants: t('d11.aime.wants'),
      remote: { text: t('d11.aime.remote'), reply: { kinnita: t('d11.aime.remoteReply'), keeldu: t('d11.aime.reply.keeldu') } },
      lines: [{ text: t('d11.aime.lines.0.text') }, { text: t('d11.aime.lines.1.text') }],
      documents: [rxRenewal('Aime Sinijärv', t('d11.aime.drug'))],
      digilugu: [
        { date: '2024-03-11', text: t('d11.aime.digilugu.0'), fact: 'dl.amlodipiin' },
        { date: '2026-07-06', text: t('d11.aime.digilugu.1') },
        { date: '2026-11-23', text: t('d11.aime.digilugu.2') },
      ],
      correct: ['kinnita'],
      wrongReason: t('d11.aime.wrongReason'),
      onWrong: { listSize: -3 },
      reply: { kinnita: t('d11.aime.reply.kinnita'), keeldu: t('d11.aime.reply.keeldu') },
    },
  ],
  // Päris patsiendid, kes ootavad oma aega: mängu nad praegu ei tule, aga neid saab siit tagasi võtta.
  reserve: [
    {
      id: 'd11-henri',
      name: 'Henri Lill',
      look: HENRI,
      wants: t('d11.henri.wants'),
      lines: [
        { text: t('d11.henri.lines.0.text') },
        { text: t('d11.henri.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Henri Lill', sex: 'M', born: '1975-06-12', expires: '14.08.2029', photo: photoOf(HENRI) }),
        sickNote('Henri Lill', t('d11.henri.documents.1.reason'), 7),
      ],
      exam: {
        kraadiklaas: { result: t('d11.henri.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d11.henri.exam.stetoskoop.result'), fact: 'exam.kopsud' },
        vererohk: { result: t('d11.henri.exam.vererohk.result') },
        spaatel: { result: t('d11.henri.exam.spaatel.result') },
      },
      correct: ['saatekiri'],
      auditTool: 'stetoskoop',
      diagnosis: 'kopsupoletik',
      followUps: [
        { question: t('d11.henri.followUps.0.question'), answer: t('d11.henri.followUps.0.answer'), value: 'abi' },
        { question: t('d11.henri.followUps.1.question'), answer: t('d11.henri.followUps.1.answer'), value: 'abi' },
        { question: t('d11.henri.followUps.2.question'), answer: t('d11.henri.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('d11.henri.wrongReason'),
      onWrong: { listSize: -10, burnout: 5 },
      reply: { saatekiri: t('d11.henri.reply.saatekiri'), kinnita: t('d11.henri.reply.kinnita') },
    },
  ],
  calls: [
    {
      ifFlag: 'toendid_ajakirjanikule',
      atMinute: 120,
      caller: t('d11.calls.0.caller'),
      topic: t('d11.calls.0.topic'),
      text: t('d11.calls.0.text'),
      options: [
        { label: t('d11.calls.0.options.0.label'), reply: t('d11.calls.0.options.0.reply'), effects: { flag: 'artikkel_ilmus', listSize: 20 } },
        { label: t('d11.calls.0.options.1.label'), reply: t('d11.calls.0.options.1.reply'), effects: { flag: 'artikkel_ilmus', listSize: 20, burnout: 2 } },
      ],
      ignore: { note: t('d11.calls.0.ignore.note'), effects: { flag: 'artikkel_ilmus', listSize: 20 } },
      cost: 6,
    },
  ],
  resistance: [
    {
      id: 'd11-ohtune',
      hours: 1,
      label: t('d11.resistance.ohtune.label'),
      desc: t('d11.resistance.ohtune.desc'),
      effects: { flag: 'ohtune_vastuvott' },
    },
    {
      id: 'd11-maie',
      hours: 1,
      label: t('d11.resistance.maie.label'),
      desc: t('d11.resistance.maie.desc'),
      effects: { listSize: 10, burnout: 3 },
    },
  ],
  poaching: 35,
  eveningNote: t('d11.eveningNote'),
};
