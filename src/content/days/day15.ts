import { t } from '../../i18n';
import { HAIR, SKIN } from '../../art/patient';
import { idCard, photoOf, rxRenewal, rxRequest, sickNote, referralRequest } from '../helpers';
import type { DayContent, Look } from '../types';
import { makeIdCode } from '../../rules/idCode';
import { RULES_D14 } from './day14';

export const RULES_D15 = [
  ...RULES_D14,
  t('d15.rules.1'),
  t('d15.rules.2'),
  t('d15.rules.3'),
];

const ILSE: Look = { sex: 'N', age: 'vana', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'nutt', shirt: '#c56cf0' };
const AIVAR: Look = { sex: 'M', age: 'kesk', skin: SKIN.hele, hair: HAIR.pruun, hairStyle: 'salk', shirt: '#6ab04c' };
const STEN: Look = { sex: 'M', age: 'noor', skin: SKIN.roosa, hair: HAIR.blond, hairStyle: 'luhike', shirt: '#e0218a' };
const JAAK: Look = { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'luhike', shirt: '#576574', beard: true };
const MALLE: Look = { sex: 'N', age: 'vana', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'luhike', shirt: '#3c6382', glasses: true };
const EGLE: Look = { sex: 'N', age: 'noor', skin: SKIN.hele, hair: HAIR.must, hairStyle: 'pikk', shirt: '#78e08f', pale: true };

const KAIE: Look = { sex: 'N', age: 'kesk', skin: SKIN.roosa, hair: HAIR.pruun, hairStyle: 'nutt', shirt: '#7d5ba6', glasses: true };

const RAGNAR: Look = { sex: 'M', age: 'kesk', skin: SKIN.keskmine, hair: HAIR.must, hairStyle: 'luhike', shirt: '#1abc9c' };

export const day15: DayContent = {
  day: 15,
  date: '2027-01-08',
  weekday: t('d15.weekday'),
  newspaper: {
    masthead: t('d15.newspaper.masthead'),
    headline: t('d15.newspaper.headline'),
    sub: t('d15.newspaper.sub'),
    side: [
      t('d15.newspaper.side.0'),
      t('d15.newspaper.side.1'),
      t('d15.newspaper.side.2'),
      t('d15.newspaper.side.4'),
      t('d15.newspaper.side.3'),
    ],
  },
  memoTitle: t('d15.memoTitle'),
  memo: [
    t('d15.memo.0'),
    t('d15.memo.1'),
    t('d15.memo.2'),
    t('d15.memo.3'),
  ],
  rules: RULES_D15,
  stamps: ['kinnita', 'keeldu', 'saatekiri', 'kiirabi', 'ekonsult'],
  tools: ['kraadiklaas', 'stetoskoop', 'vererohk', 'spaatel', 'nagemine'],
  digilugu: true,
  diagnosis: true,
  diagnoses: ['terve', 'viirus', 'kopsupoletik', 'infarkt', 'kriis', 'pohjus_tundmatu', 'ennetus'],
  budget: true,
  patients: [
    {
      id: 'd15-ilse',
      vaccine: true,
      name: 'Ilse Varik',
      look: ILSE,
      wants: t('d15.ilse.wants'),
      lines: [
        { text: t('d15.ilse.lines.0.text') },
        { text: t('d15.ilse.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Ilse Varik', sex: 'N', born: '1961-12-20', expires: '10.10.2028', photo: photoOf(ILSE) }),
        { kind: 'avaldus', title: t('d15.ilse.documents.1.title'), fields: [{ label: t('d15.ilse.documents.1.fields.0.label'), value: t('d15.ilse.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d15.ilse.documents.1.fields.1.label'), value: t('d15.ilse.documents.1.fields.1.value') }, { label: t('d15.ilse.documents.1.fields.2.label'), value: t('d15.ilse.documents.1.fields.2.value'), fact: 'avaldus.tasu' }] },
      ],
      digilugu: [
        { date: '2024-04-02', text: t('d15.ilse.digilugu.0.text') },
      ],
      exam: {
        kraadiklaas: { result: t('d15.ilse.exam.kraadiklaas.result') },
        vererohk: { result: t('d15.ilse.exam.vererohk.result') },
      },
      correct: ['kinnita'],
      diagnosis: 'ennetus',
      followUps: [
        { question: t('d15.ilse.followUps.0.question'), answer: t('d15.ilse.followUps.0.answer'), value: 'tühi' },
        { question: t('d15.ilse.followUps.1.question'), answer: t('d15.ilse.followUps.1.answer'), value: 'tühi' },
        { question: t('d15.ilse.followUps.2.question'), answer: t('d15.ilse.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d15.ilse.wrongReason'),
      onWrong: { listSize: -5, burnout: 2 },
      reply: { kinnita: t('d15.ilse.reply.kinnita'), keeldu: t('d15.ilse.reply.keeldu') },
    },
    {
      id: 'd15-ragnar',
      acute: true,
      name: 'Ragnar Toome',
      look: RAGNAR,
      wants: t('d15.ragnar.wants'),
      lines: [
        { text: t('d15.ragnar.lines.0.text') },
        { text: t('d15.ragnar.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Ragnar Toome', sex: 'M', born: '1981-02-09', expires: '07.03.2031', photo: photoOf(RAGNAR) }),
        referralRequest('Ragnar Toome', t('d15.ragnar.ref'), t('d15.ragnar.reason')),
      ],
      exam: {
        kraadiklaas: { result: t('d15.ragnar.exam.kraadiklaas.result'), fact: 'exam.temp' },
        vererohk: { result: t('d15.ragnar.exam.vererohk.result'), fact: 'exam.rr' },
        stetoskoop: { result: t('d15.ragnar.exam.stetoskoop.result') },
      },
      correct: ['keeldu'],
      referral: 'uuring',
      followUps: [
        { question: t('d15.ragnar.followUps.0.question'), answer: t('d15.ragnar.followUps.0.answer'), value: 'abi' },
        { question: t('d15.ragnar.followUps.1.question'), answer: t('d15.ragnar.followUps.1.answer'), value: 'tühi' },
        { question: t('d15.ragnar.followUps.2.question'), answer: t('d15.ragnar.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('d15.ragnar.wrongReason'),
      onWrong: { listSize: -3, burnout: 2 },
      reply: { saatekiri: t('d15.ragnar.reply.saatekiri'), keeldu: t('d15.ragnar.reply.keeldu') },
    },
    {
      id: 'd15-kaie',
      name: 'Kaie Toomsalu',
      look: KAIE,
      wants: t('d15.kaie.wants'),
      lines: [
        { text: t('d15.kaie.lines.0.text') },
        { text: t('d15.kaie.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Kaie Toomsalu', sex: 'N', born: '1978-05-17', expires: '11.10.2030', photo: photoOf(KAIE) }),
        rxRequest('Kaie Toomsalu', t('d15.kaie.drug'), t('d15.kaie.reason')),
      ],
      exam: {
        vererohk: { result: t('d15.kaie.exam.vererohk.result'), fact: 'exam.rr' },
        kraadiklaas: { result: t('d15.kaie.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d15.kaie.exam.stetoskoop.result') },
      },
      correct: ['keeldu'],
      followUps: [
        { question: t('d15.kaie.followUps.0.question'), answer: t('d15.kaie.followUps.0.answer'), value: 'abi' },
        { question: t('d15.kaie.followUps.1.question'), answer: t('d15.kaie.followUps.1.answer'), value: 'abi' },
        { question: t('d15.kaie.followUps.2.question'), answer: t('d15.kaie.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d15.kaie.wrongReason'),
      onWrong: { auditRisk: 6 },
      reply: { kinnita: t('d15.kaie.reply.kinnita'), keeldu: t('d15.kaie.reply.keeldu') },
    },
    {
      id: 'd15-aivar',
      // Paberiasi: kuupäev paberil ei tee muret ägedaks, uus aeg on lubatud.
      acute: false,
      name: 'Aivar Lõoke',
      look: AIVAR,
      wants: t('d15.aivar.wants'),
      lines: [
        { text: t('d15.aivar.lines.0.text') },
        { text: t('d15.aivar.lines.1.text'), fact: 'aivar.allkiri', factLabel: t('d15.aivar.lines.1.factLabel') },
      ],
      documents: [
        idCard({ name: 'Aivar Lõoke', sex: 'M', born: '1977-04-29', expires: '17.06.2029', photo: photoOf(AIVAR) }),
        { kind: 'avaldus', title: t('d15.aivar.documents.1.title'), fields: [{ label: t('d15.aivar.documents.1.fields.0.label'), value: t('d15.aivar.documents.1.fields.0.value') }, { label: t('d15.aivar.documents.1.fields.1.label'), value: t('d15.aivar.documents.1.fields.1.value'), fact: 'avaldus.kood' }, { label: t('d15.aivar.documents.1.fields.2.label'), value: t('d15.aivar.documents.1.fields.2.value'), fact: 'avaldus.allkiri' }, { label: t('d15.aivar.documents.1.fields.3.label'), value: t('d15.aivar.documents.1.fields.3.value') }, { label: t('d15.aivar.documents.1.fields.4.label'), value: t('d15.aivar.documents.1.fields.4.value') }] },
      ],
      correct: ['keeldu'],
      followUps: [
        { question: t('d15.aivar.followUps.0.question'), answer: t('d15.aivar.followUps.0.answer'), value: 'abi' },
        { question: t('d15.aivar.followUps.1.question'), answer: t('d15.aivar.followUps.1.answer'), value: 'abi' },
        { question: t('d15.aivar.followUps.2.question'), answer: t('d15.aivar.followUps.2.answer'), value: 'tühi' },
      ],
      ai: { text: t('d15.aivar.ai'), stamp: 'keeldu' },
      wrongReason: t('d15.aivar.wrongReason'),
      onWrong: { auditRisk: 6, listSize: -1 },
      reply: { keeldu: t('d15.aivar.reply.keeldu'), kinnita: t('d15.aivar.reply.kinnita') },
    },
    {
      id: 'd15-sten',
      name: 'Sten Kõiv',
      look: STEN,
      wants: t('d15.sten.wants'),
      maieHint: t('maie.hint.d15-sten'),
      lines: [
        { text: t('d15.sten.lines.0.text') },
        { text: t('d15.sten.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Sten Kõiv', sex: 'M', born: '1989-07-17', expires: '30.11.2030', photo: photoOf(STEN) }),
        { kind: 'kliinik', title: t('d15.sten.documents.1.title'), fields: [{ label: t('d15.sten.documents.1.fields.0.label'), value: t('d15.sten.documents.1.fields.0.value'), fact: 'mega.dvit' }, { label: t('d15.sten.documents.1.fields.1.label'), value: t('d15.sten.documents.1.fields.1.value') }, { label: t('d15.sten.documents.1.fields.2.label'), value: t('d15.sten.documents.1.fields.2.value') }] },
      ],
      digilugu: [
        { date: '2026-11-05', text: t('d15.sten.digilugu.0.text'), fact: 'dl.dvit' },
      ],
      exam: {
        kraadiklaas: { result: t('d15.sten.exam.kraadiklaas.result') },
        vererohk: { result: t('d15.sten.exam.vererohk.result') },
        stetoskoop: { result: t('d15.sten.exam.stetoskoop.result') },
      },
      discrepancies: [
        { facts: ['mega.dvit', 'dl.dvit'], question: t('d15.sten.discrepancies.0.question'), answer: t('d15.sten.discrepancies.0.answer') },
      ],
      correct: ['keeldu'],
      followUps: [
        { question: t('d15.sten.followUps.0.question'), answer: t('d15.sten.followUps.0.answer'), value: 'abi' },
        { question: t('d15.sten.followUps.1.question'), answer: t('d15.sten.followUps.1.answer'), value: 'abi' },
        { question: t('d15.sten.followUps.2.question'), answer: t('d15.sten.followUps.2.answer'), value: 'abi' },
      ],
      ai: { text: t('d15.sten.ai'), stamp: 'saatekiri' },
      wrongReason: t('d15.sten.wrongReason'),
      onWrong: { auditRisk: 8 },
      reply: { keeldu: t('d15.sten.reply.keeldu') },
    },
    {
      id: 'd15-jaak',
      name: 'Jaak Ilves',
      look: JAAK,
      wants: t('d15.jaak.wants'),
      lines: [
        { text: t('d15.jaak.lines.0.text') },
        { text: t('d15.jaak.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Jaak Ilves', sex: 'M', born: '1964-06-24', expires: '05.03.2029', photo: photoOf(JAAK) }),
        { kind: 'avaldus', title: t('d15.jaak.documents.1.title'), fields: [{ label: t('d15.jaak.documents.1.fields.0.label'), value: t('d15.jaak.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d15.jaak.documents.1.fields.1.label'), value: t('d15.jaak.documents.1.fields.1.value'), fact: 'avaldus.kategooria' }, { label: t('d15.jaak.documents.1.fields.2.label'), value: t('d15.jaak.documents.1.fields.2.value'), fact: 'avaldus.krambid' }] },
      ],
      digilugu: [
        { date: '2025-01-10', text: t('d15.jaak.digilugu.0.text') },
        { date: '2026-06-02', text: t('d15.jaak.digilugu.1.text') },
      ],
      exam: {
        nagemine: { result: t('d15.jaak.exam.nagemine.result'), fact: 'exam.nagemine' },
        vererohk: { result: t('d15.jaak.exam.vererohk.result'), fact: 'exam.rr' },
        kraadiklaas: { result: t('d15.jaak.exam.kraadiklaas.result') },
      },
      correct: ['kinnita'],
      followUps: [
        { question: t('d15.jaak.followUps.0.question'), answer: t('d15.jaak.followUps.0.answer'), value: 'tühi' },
        { question: t('d15.jaak.followUps.1.question'), answer: t('d15.jaak.followUps.1.answer'), value: 'tühi' },
        { question: t('d15.jaak.followUps.2.question'), answer: t('d15.jaak.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d15.jaak.wrongReason'),
      onWrong: { listSize: -5 },
      reply: { kinnita: t('d15.jaak.reply.kinnita'), keeldu: t('d15.jaak.reply.keeldu') },
    },
    {
      id: 'd15-malle',
      name: 'Malle Tooming',
      look: MALLE,
      wants: t('d15.malle.wants'),
      remote: { text: t('d15.malle.remote') },
      lines: [
        { text: t('d15.malle.lines.0.text') },
        { text: t('d15.malle.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Malle Tooming', sex: 'N', born: '1958-01-19', expires: '12.05.2028', photo: photoOf(MALLE) }),
        rxRenewal('Arno Tooming', t('d15.malle.documents.1.drug'), [{ label: t('d15.malle.documents.1.extra.0.label'), value: t('d15.malle.documents.1.extra.0.value'), fact: 'retsept.taotleja' }]),
      ],
      dlSubject: { name: 'Arno Tooming', code: makeIdCode('M', '1954-08-31', 311) },
      digilugu: [
        { date: '2026-03-10', text: t('d15.malle.digilugu.0.text'), fact: 'dl.volitus' },
        { date: '2026-07-20', text: t('d15.malle.digilugu.1.text'), fact: 'dl.bisoprolool' },
      ],
      correct: ['kinnita'],
      followUps: [
        { question: t('d15.malle.followUps.0.question'), answer: t('d15.malle.followUps.0.answer'), value: 'tühi' },
        { question: t('d15.malle.followUps.1.question'), answer: t('d15.malle.followUps.1.answer'), value: 'tühi' },
        { question: t('d15.malle.followUps.2.question'), answer: t('d15.malle.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d15.malle.wrongReason'),
      onWrong: { listSize: -5 },
      reply: { kinnita: t('d15.malle.reply.kinnita'), keeldu: t('d15.malle.reply.keeldu') },
    },
    {
      id: 'd15-egle',
      name: 'Egle Pärn',
      look: EGLE,
      wants: t('d15.egle.wants'),
      lines: [
        { text: t('d15.egle.lines.0.text') },
        { text: t('d15.egle.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Egle Pärn', sex: 'N', born: '1993-11-11', expires: '08.02.2031', photo: photoOf(EGLE) }),
        sickNote('Egle Pärn', t('d15.egle.documents.1.reason'), 3),
      ],
      exam: {
        kraadiklaas: { result: t('d15.egle.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d15.egle.exam.stetoskoop.result') },
        vererohk: { result: t('d15.egle.exam.vererohk.result') },
        spaatel: { result: t('d15.egle.exam.spaatel.result') },
      },
      correct: ['saatekiri'],
      referral: 'eriarst',
      diagnosis: 'pohjus_tundmatu',
      followUps: [
        { question: t('d15.egle.followUps.0.question'), answer: t('d15.egle.followUps.0.answer'), value: 'tühi' },
        { question: t('d15.egle.followUps.1.question'), answer: t('d15.egle.followUps.1.answer'), value: 'abi', key: true },
        { question: t('d15.egle.followUps.2.question'), answer: t('d15.egle.followUps.2.answer'), value: 'abi', key: true },
      ],
      wrongReason: t('d15.egle.wrongReason'),
      onWrong: { listSize: -10, burnout: 5 },
      reply: { saatekiri: t('d15.egle.reply.saatekiri'), kinnita: t('d15.egle.reply.kinnita'), keeldu: t('d15.egle.reply.keeldu') },
    },
    {
      id: 'd15-eda',
      name: 'Eda Jõgisoo',
      look: { sex: 'N', age: 'kesk', skin: SKIN.hele, hair: HAIR.pruun, hairStyle: 'pikk', shirt: '#9c6b3e' },
      wants: t('d15.eda.wants'),
      ifFlag: 'ekons_eda',
      remote: { text: t('d15.eda.remote'), channel: 'ekonsult' },
      lines: [{ text: t('d15.eda.lines.0.text') }, { text: t('d15.eda.lines.1.text') }],
      documents: [
        {
          kind: 'kliinik', title: t('d15.eda.doc.title'), fields: [
            { label: t('d15.eda.doc.0.label'), value: t('d15.eda.doc.0.value') },
            { label: t('d15.eda.doc.1.label'), value: t('d15.eda.doc.1.value'), fact: 'ekons.vastus' },
          ],
        },
      ],
      correct: ['kinnita'],
      wrongReason: t('d15.eda.wrongReason'),
      onWrong: { listSize: -3 },
      reply: { kinnita: t('d15.eda.reply.kinnita'), keeldu: t('d15.eda.reply.keeldu'), saatekiri: t('d15.eda.reply.saatekiri') },
    },
    {
      id: 'd15-ursula',
      name: 'Ursula Heinsoo',
      look: { sex: 'N', age: 'kesk', skin: SKIN.hele, hair: HAIR.punane, hairStyle: 'luhike', shirt: '#4d7c8a', glasses: true },
      wants: t('d15.ursula.wants'),
      remote: { text: t('d15.ursula.remote') },
      lines: [{ text: t('d15.ursula.lines.0.text') }, { text: t('d15.ursula.lines.1.text') }],
      documents: [],
      digilugu: [
        { date: '2027-01-06', text: t('d15.ursula.digilugu.0.text'), fact: 'dl.glykoos' },
      ],
      correct: ['keeldu'],
      acute: false,
      wrongReason: t('d15.ursula.wrongReason'),
      onWrong: { auditRisk: 5 },
      reply: { keeldu: t('d15.ursula.reply.keeldu'), kinnita: t('d15.ursula.reply.kinnita') },
    },
  ],
  calls: [
    {
      ifFlag: 'leida_liitlane',
      atMinute: 220,
      caller: t('d15.calls.0.caller'),
      topic: t('d15.calls.0.topic'),
      text: t('d15.calls.0.text'),
      options: [
        { label: t('d15.calls.0.options.0.label'), reply: t('d15.calls.0.options.0.reply'), effects: { flag: 'leida_jaab', allies: 1, burnout: 1 }, promise: 'leida_ohtu' },
        { label: t('d15.calls.0.options.1.label'), reply: t('d15.calls.0.options.1.reply'), effects: { flag: 'leida_myys', allies: -1 } },
      ],
      ignore: { note: t('d15.calls.0.ignore.note'), effects: { flag: 'leida_myys', allies: -1 } },
      cost: 8,
    },
  ],
  resistance: [
    {
      id: 'd15-laupaev',
      hours: 3,
      saturday: true,
      label: t('d15.resistance.laupaev.label'),
      desc: t('d15.resistance.laupaev.desc'),
      effects: { listSize: 20, burnout: 8, bond: -3 },
    },
    {
      id: 'd15-kino',
      hours: 3,
      label: t('d15.resistance.kino.label'),
      desc: t('d15.resistance.kino.desc'),
      cost: 25,
      effects: { burnout: -6, bond: 6 },
    },
  ],
  poaching: 25,
  eveningNote: t('d15.eveningNote'),
};
