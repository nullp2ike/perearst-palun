import { t } from '../../i18n';
import { HAIR, SKIN } from '../../art/patient';
import { idCard, photoOf, referralRequest, sickNote } from '../helpers';
import type { DayContent, Look } from '../types';
import { RULES_D12 } from './day12';

export const RULES_D13 = [
  ...RULES_D12,
  t('d13.rules.1'),
  t('d13.rules.2'),
  t('d13.rules.3'),
  t('d13.rules.4'),
  t('d13.rules.5'),
];

const VALENTINA: Look = { sex: 'N', age: 'vana', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'nutt', shirt: '#7a4b6d', pale: true };
const ELMAR: Look = { sex: 'M', age: 'vana', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'kiilas', shirt: '#5d4037', glasses: true };
const KADRI: Look = { sex: 'N', age: 'noor', skin: SKIN.hele, hair: HAIR.pruun, hairStyle: 'pikk', shirt: '#e67e22' };
const LEMBIT: Look = { sex: 'M', age: 'vana', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'luhike', shirt: '#95a5a6' };
const KART: Look = { sex: 'N', age: 'noor', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'nutt', shirt: '#e0218a' };
const VIIVE: Look = { sex: 'N', age: 'kesk', skin: SKIN.roosa, hair: HAIR.punane, hairStyle: 'nutt', shirt: '#2980b9', pale: true };
const RAGNAR: Look = { sex: 'M', age: 'kesk', skin: SKIN.keskmine, hair: HAIR.must, hairStyle: 'luhike', shirt: '#1abc9c' };

export const day13: DayContent = {
  day: 13,
  date: '2027-01-06',
  weekday: t('d13.weekday'),
  newspaper: {
    masthead: t('d13.newspaper.masthead'),
    headline: t('d13.newspaper.headline'),
    sub: t('d13.newspaper.sub'),
    side: [
      t('d13.newspaper.side.0'),
      t('d13.newspaper.side.1'),
      t('d13.newspaper.side.2'),
      t('d13.newspaper.side.3'),
    ],
  },
  memoTitle: t('d13.memoTitle'),
  memo: [
    t('d13.memo.0'),
    t('d13.memo.1'),
    t('d13.memo.2'),
    t('d13.memo.3'),
    t('d13.memo.4'),
  ],
  rules: RULES_D13,
  stamps: ['kinnita', 'keeldu', 'saatekiri', 'kiirabi', 'ekonsult'],
  tools: ['kraadiklaas', 'stetoskoop', 'vererohk', 'spaatel', 'nagemine'],
  digilugu: true,
  diagnosis: true,
  diagnoses: ['terve', 'viirus', 'kopsupoletik', 'infarkt', 'kriis', 'pohjus_tundmatu', 'ennetus'],
  budget: true,
  patients: [
    {
      id: 'd13-elmar',
      // Paberiasi: kuupäev paberil ei tee muret ägedaks, uus aeg on lubatud.
      acute: false,
      name: 'Elmar Rand',
      look: ELMAR,
      wants: t('d13.elmar.wants'),
      lines: [
        { text: t('d13.elmar.lines.0.text'), fact: 'elmar.allkiri', factLabel: t('d13.elmar.lines.0.factLabel') },
        { text: t('d13.elmar.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Elmar Rand', sex: 'M', born: '1941-02-17', expires: '30.06.2027', photo: photoOf(ELMAR) }),
        { kind: 'avaldus', title: t('d13.elmar.documents.1.title'), fields: [{ label: t('d13.elmar.documents.1.fields.0.label'), value: t('d13.elmar.documents.1.fields.0.value') }, { label: t('d13.elmar.documents.1.fields.1.label'), value: t('d13.elmar.documents.1.fields.1.value'), fact: 'avaldus.kood' }, { label: t('d13.elmar.documents.1.fields.2.label'), value: t('d13.elmar.documents.1.fields.2.value'), fact: 'avaldus.allkiri' }, { label: t('d13.elmar.documents.1.fields.3.label'), value: t('d13.elmar.documents.1.fields.3.value') }, { label: t('d13.elmar.documents.1.fields.4.label'), value: t('d13.elmar.documents.1.fields.4.value') }], evidence: true, evidenceId: 'voltsavaldus' },
      ],
      discrepancies: [
        { facts: ['avaldus.kood', 'id.kood'], question: t('d13.elmar.discrepancies.0.question'), answer: t('d13.elmar.discrepancies.0.answer') },
      ],
      correct: ['keeldu'],
      followUps: [
        { question: t('d13.elmar.followUps.0.question'), answer: t('d13.elmar.followUps.0.answer'), value: 'abi' },
        { question: t('d13.elmar.followUps.1.question'), answer: t('d13.elmar.followUps.1.answer'), value: 'abi' },
        { question: t('d13.elmar.followUps.2.question'), answer: t('d13.elmar.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d13.elmar.wrongReason'),
      onWrong: { listSize: -5, auditRisk: 8 },
      reply: { keeldu: t('d13.elmar.reply.keeldu'), kinnita: t('d13.elmar.reply.kinnita') },
    },
    {
      id: 'd13-kadri',
      // Paberiasi: kuupäev paberil ei tee muret ägedaks, uus aeg on lubatud.
      acute: false,
      name: 'Kadri Mänd',
      look: KADRI,
      wants: t('d13.kadri.wants'),
      remote: { text: t('d13.kadri.remote') },
      lines: [
        { text: t('d13.kadri.lines.0.text'), fact: 'kadri.soov', factLabel: t('d13.kadri.lines.0.factLabel') },
        { text: t('d13.kadri.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Kadri Mänd', sex: 'N', born: '1988-09-30', expires: '12.12.2031', photo: photoOf(KADRI) }),
        { kind: 'avaldus', title: t('d13.kadri.documents.1.title'), fields: [{ label: t('d13.kadri.documents.1.fields.0.label'), value: t('d13.kadri.documents.1.fields.0.value') }, { label: t('d13.kadri.documents.1.fields.1.label'), value: t('d13.kadri.documents.1.fields.1.value'), fact: 'avaldus.kood' }, { label: t('d13.kadri.documents.1.fields.2.label'), value: t('d13.kadri.documents.1.fields.2.value'), fact: 'avaldus.allkiri' }, { label: t('d13.kadri.documents.1.fields.3.label'), value: t('d13.kadri.documents.1.fields.3.value') }, { label: t('d13.kadri.documents.1.fields.4.label'), value: t('d13.kadri.documents.1.fields.4.value') }] },
      ],
      correct: ['kinnita'],
      followUps: [
        { question: t('d13.kadri.followUps.0.question'), answer: t('d13.kadri.followUps.0.answer'), value: 'tühi' },
        { question: t('d13.kadri.followUps.1.question'), answer: t('d13.kadri.followUps.1.answer'), value: 'tühi' },
        { question: t('d13.kadri.followUps.2.question'), answer: t('d13.kadri.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d13.kadri.wrongReason'),
      onCorrect: { listSize: -1 },
      onWrong: { auditRisk: 8 },
      reply: { kinnita: t('d13.kadri.reply.kinnita'), keeldu: t('d13.kadri.reply.keeldu') },
    },
    {
      id: 'd13-lembit',
      // Paberiasi: kuupäev paberil ei tee muret ägedaks, uus aeg on lubatud.
      acute: false,
      name: 'Lembit Ots',
      look: LEMBIT,
      wants: t('d13.lembit.wants'),
      lines: [
        { text: t('d13.lembit.lines.0.text') },
        { text: t('d13.lembit.lines.1.text'), fact: 'lembit.soov', factLabel: t('d13.lembit.lines.1.factLabel') },
      ],
      documents: [
        idCard({ name: 'Lembit Ots', sex: 'M', born: '1949-11-03', expires: '25.10.2028', photo: photoOf(LEMBIT) }),
        { kind: 'avaldus', title: t('d13.lembit.documents.1.title'), fields: [{ label: t('d13.lembit.documents.1.fields.0.label'), value: t('d13.lembit.documents.1.fields.0.value') }, { label: t('d13.lembit.documents.1.fields.1.label'), value: t('d13.lembit.documents.1.fields.1.value'), fact: 'avaldus.kood' }, { label: t('d13.lembit.documents.1.fields.2.label'), value: t('d13.lembit.documents.1.fields.2.value'), fact: 'avaldus.allkiri' }, { label: t('d13.lembit.documents.1.fields.3.label'), value: t('d13.lembit.documents.1.fields.3.value') }, { label: t('d13.lembit.documents.1.fields.4.label'), value: t('d13.lembit.documents.1.fields.4.value') }] },
      ],
      correct: ['keeldu'],
      followUps: [
        { question: t('d13.lembit.followUps.0.question'), answer: t('d13.lembit.followUps.0.answer'), value: 'abi' },
        { question: t('d13.lembit.followUps.1.question'), answer: t('d13.lembit.followUps.1.answer'), value: 'tühi' },
        { question: t('d13.lembit.followUps.2.question'), answer: t('d13.lembit.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('d13.lembit.wrongReason'),
      onWrong: { listSize: -5, auditRisk: 5 },
      reply: { keeldu: t('d13.lembit.reply.keeldu') },
    },
    {
      id: 'd13-kart',
      name: 'Kärt Roos',
      look: KART,
      maieNote: t('d13.kart.maie'),
      wants: t('d13.kart.wants'),
      lines: [
        { text: t('d13.kart.lines.0.text') },
        { text: t('d13.kart.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Kärt Roos', sex: 'N', born: '1990-04-04', expires: '01.04.2032', photo: photoOf(KART) }),
        { kind: 'kliinik', title: t('d13.kart.documents.1.title'), fields: [{ label: t('d13.kart.documents.1.fields.0.label'), value: t('d13.kart.documents.1.fields.0.value') }, { label: t('d13.kart.documents.1.fields.1.label'), value: t('d13.kart.documents.1.fields.1.value') }, { label: t('d13.kart.documents.1.fields.2.label'), value: t('d13.kart.documents.1.fields.2.value') }], evidence: true, evidenceId: 'loosimine' },
      ],
      correct: ['keeldu'],
      followUps: [
        { question: t('d13.kart.followUps.0.question'), answer: t('d13.kart.followUps.0.answer'), value: 'abi' },
        { question: t('d13.kart.followUps.1.question'), answer: t('d13.kart.followUps.1.answer'), value: 'abi' },
        { question: t('d13.kart.followUps.2.question'), answer: t('d13.kart.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('d13.kart.wrongReason'),
      onWrong: { listSize: -30, auditRisk: 10 },
      bribe: { item: t('d13.kart.bribe.item'), icon: '☕', remark: t('d13.kart.bribe.remark'), text: t('d13.kart.bribe.text'), accept: { auditRisk: 15, burnout: -3, flag: 'mega_kohvimasin' } },
      reply: { keeldu: t('d13.kart.reply.keeldu'), kinnita: t('d13.kart.reply.kinnita') },
    },
    {
      id: 'd13-valentina',
      name: 'Valentina Kozlova',
      look: VALENTINA,
      language: 'vene',
      wants: t('d13.valentina.wants'),
      lines: [
        { text: t('d13.valentina.lines.0.text'), translation: t('d13.valentina.lines.0.translation'), fact: 'valentina.rind', factLabel: t('d13.valentina.lines.0.factLabel') },
        { text: t('d13.valentina.lines.1.text'), translation: t('d13.valentina.lines.1.translation') },
        { text: t('d13.valentina.lines.2.text'), translation: t('d13.valentina.lines.2.translation') },
      ],
      documents: [
        idCard({ name: 'Valentina Kozlova', sex: 'N', born: '1951-02-11', expires: '11.02.2029', photo: photoOf(VALENTINA) }),
        {
          kind: 'muu',
          title: t('d13.valentina.documents.1.title'),
          fields: [
            { label: t('d13.valentina.documents.1.fields.0.label'), value: t('d13.valentina.documents.1.fields.0.value'), fact: 'app.tolge' },
            { label: t('d13.valentina.documents.1.fields.1.label'), value: t('d13.valentina.documents.1.fields.1.value') },
            { label: t('d13.valentina.documents.1.fields.2.label'), value: t('d13.valentina.documents.1.fields.2.value') },
          ],
        },
      ],
      exam: {
        vererohk: { result: t('d13.valentina.exam.vererohk.result'), fact: 'exam.rohk' },
        stetoskoop: { result: t('d13.valentina.exam.stetoskoop.result') },
        kraadiklaas: { result: t('d13.valentina.exam.kraadiklaas.result') },
      },
      discrepancies: [
        { facts: ['valentina.rind', 'app.tolge'], question: t('d13.valentina.discrepancies.0.question'), answer: t('d13.valentina.discrepancies.0.answer'), translation: t('d13.valentina.discrepancies.0.translation') },
      ],
      correct: ['kiirabi'],
      auditTool: 'vererohk',
      diagnosis: 'infarkt',
      followUps: [
        { question: t('d13.valentina.followUps.0.question'), answer: t('d13.valentina.followUps.0.answer'), translation: t('d13.valentina.followUps.0.translation'), value: 'abi' },
        { question: t('d13.valentina.followUps.1.question'), answer: t('d13.valentina.followUps.1.answer'), translation: t('d13.valentina.followUps.1.translation'), value: 'abi' },
        { question: t('d13.valentina.followUps.2.question'), answer: t('d13.valentina.followUps.2.answer'), translation: t('d13.valentina.followUps.2.translation'), value: 'tühi' },
      ],
      wrongReason: t('d13.valentina.wrongReason'),
      onWrong: { listSize: -20, burnout: 10 },
      reply: { kiirabi: t('d13.valentina.reply.kiirabi'), keeldu: t('d13.valentina.reply.keeldu'), kinnita: t('d13.valentina.reply.kinnita') },
      replyTranslation: { kiirabi: t('d13.valentina.replyTranslation.kiirabi'), keeldu: t('d13.valentina.replyTranslation.keeldu'), kinnita: t('d13.valentina.replyTranslation.kinnita') },
    },
    {
      id: 'd13-viive',
      name: 'Viive Mägi',
      look: VIIVE,
      wants: t('d13.viive.wants'),
      lines: [
        { text: t('d13.viive.lines.0.text') },
        { text: t('d13.viive.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Viive Mägi', sex: 'N', born: '1972-07-15', expires: '19.08.2029', photo: photoOf(VIIVE) }),
        sickNote('Viive Mägi', t('d13.viive.documents.1.reason'), 5),
      ],
      exam: {
        kraadiklaas: { result: t('d13.viive.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d13.viive.exam.stetoskoop.result') },
        vererohk: { result: t('d13.viive.exam.vererohk.result') },
        spaatel: { result: t('d13.viive.exam.spaatel.result') },
      },
      correct: ['saatekiri'],
      referral: 'uuring',
      diagnosis: 'pohjus_tundmatu',
      followUps: [
        { question: t('d13.viive.followUps.0.question'), answer: t('d13.viive.followUps.0.answer'), value: 'tühi' },
        { question: t('d13.viive.followUps.1.question'), answer: t('d13.viive.followUps.1.answer'), value: 'abi', key: true },
        { question: t('d13.viive.followUps.2.question'), answer: t('d13.viive.followUps.2.answer'), value: 'abi', key: true },
      ],
      wrongReason: t('d13.viive.wrongReason'),
      onWrong: { listSize: -5, burnout: 3 },
      reply: { saatekiri: t('d13.viive.reply.saatekiri'), kinnita: t('d13.viive.reply.kinnita'), keeldu: t('d13.viive.reply.keeldu') },
    },
    {
      id: 'd13-ragnar',
      name: 'Ragnar Toome',
      look: RAGNAR,
      wants: t('d13.ragnar.wants'),
      lines: [
        { text: t('d13.ragnar.lines.0.text') },
        { text: t('d13.ragnar.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Ragnar Toome', sex: 'M', born: '1981-02-09', expires: '07.03.2031', photo: photoOf(RAGNAR) }),
        referralRequest('Ragnar Toome', t('d13.ragnar.ref'), t('d13.ragnar.reason')),
      ],
      exam: {
        kraadiklaas: { result: t('d13.ragnar.exam.kraadiklaas.result'), fact: 'exam.temp' },
        vererohk: { result: t('d13.ragnar.exam.vererohk.result'), fact: 'exam.rr' },
        stetoskoop: { result: t('d13.ragnar.exam.stetoskoop.result') },
      },
      correct: ['keeldu'],
      referral: 'uuring',
      followUps: [
        { question: t('d13.ragnar.followUps.0.question'), answer: t('d13.ragnar.followUps.0.answer'), value: 'abi' },
        { question: t('d13.ragnar.followUps.1.question'), answer: t('d13.ragnar.followUps.1.answer'), value: 'tühi' },
        { question: t('d13.ragnar.followUps.2.question'), answer: t('d13.ragnar.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('d13.ragnar.wrongReason'),
      onWrong: { listSize: -3, burnout: 2 },
      reply: { saatekiri: t('d13.ragnar.reply.saatekiri'), keeldu: t('d13.ragnar.reply.keeldu') },
    },
    {
      id: 'd13-eda',
      name: 'Eda Jõgisoo',
      look: { sex: 'N', age: 'kesk', skin: SKIN.hele, hair: HAIR.pruun, hairStyle: 'pikk', shirt: '#9c6b3e' },
      wants: t('d13.eda.wants'),
      remote: { text: t('d13.eda.remote') },
      lines: [{ text: t('d13.eda.lines.0.text') }, { text: t('d13.eda.lines.1.text') }],
      documents: [],
      digilugu: [
        { date: '2026-12-21', text: t('d13.eda.digilugu.0'), fact: 'dl.tsh' },
        { date: '2026-12-21', text: t('d13.eda.digilugu.1'), fact: 'dl.ft4' },
      ],
      correct: ['ekonsult'],
      referral: 'eriarst',
      acute: false,
      wrongReason: t('d13.eda.wrongReason'),
      onCorrect: { flag: 'ekons_eda' },
      onWrong: { listSize: -3 },
      reply: { ekonsult: t('d13.eda.reply.ekonsult'), saatekiri: t('d13.eda.reply.saatekiri'), keeldu: t('d13.eda.reply.keeldu') },
    },
  ],
  calls: [
    {
      atMinute: 330,
      caller: t('d13.calls.0.caller'),
      topic: t('d13.calls.0.topic'),
      text: t('d13.calls.0.text'),
      options: [
        { label: t('d13.calls.0.options.0.label'), reply: t('d13.calls.0.options.0.reply'), effects: { burnout: -2 } },
        { label: t('d13.calls.0.options.1.label'), reply: t('d13.calls.0.options.1.reply') },
      ],
      ignore: { note: t('d13.calls.0.ignore.note') },
      cost: 5,
    },
  ],
  resistance: [
    {
      id: 'd13-terviseamet',
      hours: 1,
      label: t('d13.resistance.terviseamet.label'),
      desc: t('d13.resistance.terviseamet.desc'),
      effects: { allies: 1, listSize: 15, flag: 'avaldused_teatatud' },
      ifFlag: 'toend:voltsavaldus',
    },
    {
      id: 'd13-kirjad',
      hours: 1,
      label: t('d13.resistance.kirjad.label'),
      desc: t('d13.resistance.kirjad.desc'),
      cost: 15,
      effects: { listSize: 12, burnout: 2 },
    },
  ],
  poaching: 30,
  eveningNote: t('d13.eveningNote'),
};
