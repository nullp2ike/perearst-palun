import { t } from '../../i18n';
import { STREP_POSITIVE } from '../reference';
import { HAIR, SKIN } from '../../art/patient';
import { idCard, photoOf, rxRenewal, rxRequest, sickNote } from '../helpers';
import type { DayContent, Look } from '../types';
import { RULES_D18 } from './day18';

export const RULES_D19 = [
  ...RULES_D18,
  t('d19.rules.1'),
  t('d19.rules.2'),
];

const JAVIER: Look = { sex: 'M', age: 'noor', skin: SKIN.keskmine, hair: HAIR.must, hairStyle: 'salk', shirt: '#d9822b', beard: true };
const AARE: Look = { sex: 'M', age: 'kesk', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'luhike', shirt: '#34495e' };
const LIIVI: Look = { sex: 'N', age: 'vana', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'nutt', shirt: '#8e44ad' };
const HELDUR: Look = { sex: 'M', age: 'vana', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'kiilas', shirt: '#7f8c8d', beard: true };
const TONU: Look = { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.pruun, hairStyle: 'luhike', shirt: '#2c3e50' };
const KULDAR: Look = { sex: 'M', age: 'noor', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'luhike', shirt: '#16a085', pale: true };
const MERLE: Look = { sex: 'N', age: 'noor', skin: SKIN.keskmine, hair: HAIR.pruun, hairStyle: 'pikk', shirt: '#d63031', pale: true };

const KASPAR: Look = { sex: 'M', age: 'noor', skin: SKIN.roosa, hair: HAIR.must, hairStyle: 'luhike', shirt: '#c0392b', pale: true };

const RANNAR: Look = { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.pruun, hairStyle: 'luhike', shirt: '#2f4f8f', beard: true };

const VILJAR: Look = { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'kiilas', shirt: '#b8860b' };

const VEIKO: Look = { sex: 'M', age: 'kesk', skin: SKIN.hele, hair: HAIR.must, hairStyle: 'luhike', shirt: '#16a085' };

export const day19: DayContent = {
  day: 19,
  date: '2027-01-14',
  weekday: t('d19.weekday'),
  newspaper: {
    masthead: t('d19.newspaper.masthead'),
    headline: t('d19.newspaper.headline'),
    sub: t('d19.newspaper.sub'),
    side: [
      t('d19.newspaper.side.0'),
      t('d19.newspaper.side.1'),
      t('d19.newspaper.side.2'),
      t('d19.newspaper.side.3'),
    ],
  },
  memoTitle: t('d19.memoTitle'),
  memo: [
    t('d19.memo.0'),
    t('d19.memo.1'),
    t('d19.memo.2'),
  ],
  rules: RULES_D19,
  stamps: ['kinnita', 'keeldu', 'saatekiri', 'kiirabi', 'ekonsult'],
  tools: ['kraadiklaas', 'stetoskoop', 'vererohk', 'spaatel', 'nagemine', 'streptotest'],
  digilugu: true,
  diagnosis: true,
  diagnoses: ['terve', 'viirus', 'kopsupoletik', 'infarkt', 'kriis', 'pohjus_tundmatu', 'ennetus', 'angiin'],
  budget: true,
  patients: [
    {
      id: 'd19-aare',
      // Paberiasi: kuupäev paberil ei tee muret ägedaks, uus aeg on lubatud.
      acute: false,
      name: 'Aare Lepik',
      look: AARE,
      wants: t('d19.aare.wants'),
      lines: [
        { text: t('d19.aare.lines.0.text'), fact: 'aare.mujalt', factLabel: t('d19.aare.lines.0.factLabel') },
        { text: t('d19.aare.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Aare Lepik', sex: 'M', born: '1966-08-12', expires: '30.04.2029', photo: photoOf(AARE) }),
        rxRenewal('Aare Lepik', t('d19.aare.documents.1.drug')),
      ],
      digilugu: [
        { date: '2026-12-10', text: t('d19.aare.digilugu.0.text') },
        { date: '2027-01-07', text: t('d19.aare.digilugu.1.text'), fact: 'dl.mega' },
      ],
      discrepancies: [
        { facts: ['aare.mujalt', 'dl.mega'], question: t('d19.aare.discrepancies.0.question'), answer: t('d19.aare.discrepancies.0.answer') },
      ],
      correct: ['keeldu'],
      followUps: [
        { question: t('d19.aare.followUps.0.question'), answer: t('d19.aare.followUps.0.answer'), value: 'abi' },
        { question: t('d19.aare.followUps.1.question'), answer: t('d19.aare.followUps.1.answer'), value: 'tühi' },
        { question: t('d19.aare.followUps.2.question'), answer: t('d19.aare.followUps.2.answer'), value: 'tühi' },
      ],
      ai: { text: t('d19.aare.ai'), stamp: 'keeldu' },
      wrongReason: t('d19.aare.wrongReason'),
      onWrong: { auditRisk: 9 },
      reply: { keeldu: t('d19.aare.reply.keeldu'), kinnita: t('d19.aare.reply.kinnita') },
    },
    {
      id: 'd19-liivi',
      // Paberiasi: kuupäev paberil ei tee muret ägedaks, uus aeg on lubatud.
      acute: false,
      name: 'Liivi Raudsepp',
      look: LIIVI,
      wants: t('d19.liivi.wants'),
      remote: { text: t('d19.liivi.remote') },
      lines: [
        { text: t('d19.liivi.lines.0.text') },
        { text: t('d19.liivi.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Liivi Raudsepp', sex: 'N', born: '1957-03-19', expires: '06.06.2028', photo: photoOf(LIIVI) }),
        rxRenewal('Liivi Raudsepp', t('d19.liivi.documents.1.drug')),
      ],
      digilugu: [
        { date: '2026-09-01', text: t('d19.liivi.digilugu.0.text') },
        { date: '2027-01-05', text: t('d19.liivi.digilugu.1.text'), fact: 'dl.mega' },
      ],
      correct: ['keeldu'],
      followUps: [
        { question: t('d19.liivi.followUps.0.question'), answer: t('d19.liivi.followUps.0.answer'), value: 'abi' },
        { question: t('d19.liivi.followUps.1.question'), answer: t('d19.liivi.followUps.1.answer'), value: 'abi' },
        { question: t('d19.liivi.followUps.2.question'), answer: t('d19.liivi.followUps.2.answer'), value: 'tühi' },
      ],
      ai: { text: t('d19.liivi.ai'), stamp: 'keeldu' },
      wrongReason: t('d19.liivi.wrongReason'),
      onWrong: { auditRisk: 9 },
      reply: { keeldu: t('d19.liivi.reply.keeldu') },
    },
    {
      id: 'd19-javier',
      name: 'Javier Moreno',
      look: JAVIER,
      language: 'hispaania',
      wants: t('d19.javier.wants'),
      lines: [
        { text: t('d19.javier.lines.0.text'), translation: t('d19.javier.lines.0.translation') },
        { text: t('d19.javier.lines.1.text'), translation: t('d19.javier.lines.1.translation') },
      ],
      documents: [
        idCard({ name: 'Javier Moreno', sex: 'M', born: '1993-07-28', expires: '28.07.2029', photo: photoOf(JAVIER) }),
        {
          kind: 'retsept',
          title: t('d19.javier.documents.1.title'),
          fields: [
            { label: t('d19.javier.documents.1.fields.0.label'), value: t('d19.javier.documents.1.fields.0.value'), fact: 'avaldus.nimi' },
            { label: t('d19.javier.documents.1.fields.1.label'), value: t('d19.javier.documents.1.fields.1.value'), fact: 'retsept.ravim' },
            { label: t('d19.javier.documents.1.fields.2.label'), value: t('d19.javier.documents.1.fields.2.value') },
          ],
        },
      ],
      exam: {
        kraadiklaas: { result: t('d19.javier.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d19.javier.exam.stetoskoop.result') },
        spaatel: { result: t('d19.javier.exam.spaatel.result'), fact: 'exam.kurk' },
      },
      correct: ['keeldu'],
      diagnosis: 'viirus',
      followUps: [
        { question: t('d19.javier.followUps.0.question'), answer: t('d19.javier.followUps.0.answer'), translation: t('d19.javier.followUps.0.translation'), value: 'abi' },
        { question: t('d19.javier.followUps.1.question'), answer: t('d19.javier.followUps.1.answer'), translation: t('d19.javier.followUps.1.translation'), value: 'abi' },
        { question: t('d19.javier.followUps.2.question'), answer: t('d19.javier.followUps.2.answer'), translation: t('d19.javier.followUps.2.translation'), value: 'tühi' },
      ],
      wrongReason: t('d19.javier.wrongReason'),
      onWrong: { auditRisk: 6 },
      reply: { keeldu: t('d19.javier.reply.keeldu'), kinnita: t('d19.javier.reply.kinnita') },
      replyTranslation: { keeldu: t('d19.javier.replyTranslation.keeldu'), kinnita: t('d19.javier.replyTranslation.kinnita') },
    },
    {
      id: 'd19-heldur',
      name: 'Heldur Viks',
      look: HELDUR,
      wants: t('d19.heldur.wants'),
      remote: { text: t('d19.heldur.remote') },
      lines: [
        { text: t('d19.heldur.lines.0.text') },
        { text: t('d19.heldur.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Heldur Viks', sex: 'M', born: '1951-11-29', expires: '15.01.2029', photo: photoOf(HELDUR) }),
        rxRenewal('Heldur Viks', t('d19.heldur.documents.1.drug')),
      ],
      digilugu: [
        { date: '2026-07-14', text: t('d19.heldur.digilugu.0.text'), fact: 'dl.enalapriil' },
        { date: '2026-07-14', text: t('d19.heldur.digilugu.1.text') },
      ],
      exam: {
        vererohk: { result: t('d19.heldur.exam.vererohk.result'), fact: 'exam.rr' },
        kraadiklaas: { result: t('d19.heldur.exam.kraadiklaas.result') },
        stetoskoop: { result: t('d19.heldur.exam.stetoskoop.result') },
      },
      correct: ['kinnita'],
      followUps: [
        { question: t('d19.heldur.followUps.0.question'), answer: t('d19.heldur.followUps.0.answer'), value: 'tühi' },
        { question: t('d19.heldur.followUps.1.question'), answer: t('d19.heldur.followUps.1.answer'), value: 'tühi' },
        { question: t('d19.heldur.followUps.2.question'), answer: t('d19.heldur.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d19.heldur.wrongReason'),
      onWrong: { listSize: -5 },
      reply: { kinnita: t('d19.heldur.reply.kinnita'), keeldu: t('d19.heldur.reply.keeldu') },
    },
    {
      id: 'd19-tonu',
      name: 'Tõnu Kirss',
      look: TONU,
      wants: t('d19.tonu.wants'),
      remote: { text: t('d19.tonu.remote') },
      lines: [
        { text: t('d19.tonu.lines.0.text') },
        { text: t('d19.tonu.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Tõnu Kirss', sex: 'M', born: '1975-04-22', expires: '09.12.2029', photo: photoOf(TONU) }),
        rxRenewal('Tõnu Kirss', t('d19.tonu.documents.1.drug')),
      ],
      digilugu: [
        { date: '2026-12-14', text: t('d19.tonu.digilugu.0.text'), fact: 'dl.zopiklon' },
      ],
      exam: {
        vererohk: { result: t('d19.tonu.exam.vererohk.result') },
        kraadiklaas: { result: t('d19.tonu.exam.kraadiklaas.result') },
      },
      correct: ['kinnita'],
      followUps: [
        { question: t('d19.tonu.followUps.0.question'), answer: t('d19.tonu.followUps.0.answer'), value: 'tühi' },
        { question: t('d19.tonu.followUps.1.question'), answer: t('d19.tonu.followUps.1.answer'), value: 'tühi' },
        { question: t('d19.tonu.followUps.2.question'), answer: t('d19.tonu.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d19.tonu.wrongReason'),
      onWrong: { listSize: -5, burnout: 2 },
      reply: { kinnita: t('d19.tonu.reply.kinnita'), keeldu: t('d19.tonu.reply.keeldu') },
    },
    {
      id: 'd19-rannar',
      // Paberiasi: kuupäev digiloos ei tee muret ägedaks, uus aeg on lubatud.
      acute: false,
      name: 'Rannar Kaldmaa',
      look: RANNAR,
      wants: t('d19.rannar.wants'),
      lines: [
        { text: t('d19.rannar.lines.0.text') },
        { text: t('d19.rannar.lines.1.text'), fact: 'rannar.voras', factLabel: t('d19.rannar.lines.1.factLabel') },
        { text: t('d19.rannar.lines.2.text') },
      ],
      documents: [
        idCard({ name: 'Rannar Kaldmaa', sex: 'M', born: '1982-05-17', expires: '17.05.2031', photo: photoOf(RANNAR) }),
        { kind: 'kliinik', title: t('d19.rannar.documents.1.title'), fields: [{ label: t('d19.rannar.documents.1.fields.0.label'), value: t('d19.rannar.documents.1.fields.0.value') }, { label: t('d19.rannar.documents.1.fields.1.label'), value: t('d19.rannar.documents.1.fields.1.value') }] },
        { kind: 'muu', title: t('d19.rannar.documents.2.title'), fields: [{ label: t('d19.rannar.documents.2.fields.0.label'), value: t('d19.rannar.documents.2.fields.0.value') }, { label: t('d19.rannar.documents.2.fields.1.label'), value: t('d19.rannar.documents.2.fields.1.value') }, { label: t('d19.rannar.documents.2.fields.2.label'), value: t('d19.rannar.documents.2.fields.2.value') }] },
      ],
      digilugu: [
        { date: '2026-11-03', text: t('d19.rannar.digilugu.0.text'), fact: 'dl.voodi' },
      ],
      discrepancies: [
        { facts: ['rannar.voras', 'dl.voodi'], question: t('d19.rannar.discrepancies.0.question'), answer: t('d19.rannar.discrepancies.0.answer') },
      ],
      correct: ['keeldu'],
      followUps: [
        { question: t('d19.rannar.followUps.0.question'), answer: t('d19.rannar.followUps.0.answer'), value: 'abi' },
        { question: t('d19.rannar.followUps.1.question'), answer: t('d19.rannar.followUps.1.answer'), value: 'abi' },
        { question: t('d19.rannar.followUps.2.question'), answer: t('d19.rannar.followUps.2.answer'), value: 'tühi' },
      ],
      // Rahasumma on teiste kinkide kõrval hiiglaslik ja toob auditi kindlasti järgmisel hommikul (raha tuleb siis tagasi maksta).
      bribe: { item: t('d19.rannar.bribe.item'), icon: 'kohver', remark: t('d19.rannar.bribe.remark'), text: t('d19.rannar.bribe.text'), accept: { money: 2000, auditRisk: 100, flag: 'isadus_kohver' }, cash: true },
      ai: { text: t('d19.rannar.ai'), stamp: 'kinnita' },
      wrongReason: t('d19.rannar.wrongReason'),
      onCorrect: { flag: 'isadus_oige' },
      onStamp: { kinnita: { flag: 'isadus_voltsitud', listSize: -12, auditRisk: 8 } },
      reply: { keeldu: t('d19.rannar.reply.keeldu'), kinnita: t('d19.rannar.reply.kinnita') },
    },
    {
      id: 'd19-kuldar',
      name: 'Kuldar Rebas',
      look: KULDAR,
      wants: t('d19.kuldar.wants'),
      lines: [
        { text: t('d19.kuldar.lines.0.text') },
        { text: t('d19.kuldar.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Kuldar Rebas', sex: 'M', born: '1990-01-09', expires: '25.07.2030', photo: photoOf(KULDAR) }),
        sickNote('Kuldar Rebas', t('d19.kuldar.documents.1.reason'), 5),
      ],
      exam: {
        kraadiklaas: { result: t('d19.kuldar.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d19.kuldar.exam.stetoskoop.result') },
        spaatel: { result: t('d19.kuldar.exam.spaatel.result'), fact: 'exam.kurk' },
        vererohk: { result: t('d19.kuldar.exam.vererohk.result') },
      },
      correct: ['kiirabi'],
      diagnosis: 'pohjus_tundmatu',
      followUps: [
        { question: t('d19.kuldar.followUps.0.question'), answer: t('d19.kuldar.followUps.0.answer'), value: 'tühi' },
        { question: t('d19.kuldar.followUps.1.question'), answer: t('d19.kuldar.followUps.1.answer'), value: 'abi', key: true },
        { question: t('d19.kuldar.followUps.2.question'), answer: t('d19.kuldar.followUps.2.answer'), value: 'abi', key: true },
      ],
      wrongReason: t('d19.kuldar.wrongReason'),
      onWrong: { listSize: -10, burnout: 8 },
      reply: { kiirabi: t('d19.kuldar.reply.kiirabi'), kinnita: t('d19.kuldar.reply.kinnita'), keeldu: t('d19.kuldar.reply.keeldu') },
    },
    {
      id: 'd19-veiko',
      acute: true,
      name: 'Veiko Kirsipuu',
      look: VEIKO,
      wants: t('d19.veiko.wants'),
      lines: [
        { text: t('d19.veiko.lines.0.text') },
        { text: t('d19.veiko.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Veiko Kirsipuu', sex: 'M', born: '1969-02-08', expires: '30.11.2030', photo: photoOf(VEIKO) }),
        rxRequest('Veiko Kirsipuu', t('d19.veiko.drug'), t('d19.veiko.reason')),
      ],
      exam: {
        kraadiklaas: { result: t('d19.veiko.exam.kraadiklaas.result'), fact: 'exam.temp' },
        vererohk: { result: t('d19.veiko.exam.vererohk.result'), fact: 'exam.rr' },
        stetoskoop: { result: t('d19.veiko.exam.stetoskoop.result') },
        spaatel: { result: t('d19.veiko.exam.spaatel.result'), fact: 'exam.kurk' },
      },
      correct: ['kinnita'],
      followUps: [
        { question: t('d19.veiko.followUps.0.question'), answer: t('d19.veiko.followUps.0.answer'), value: 'abi', key: true },
        { question: t('d19.veiko.followUps.1.question'), answer: t('d19.veiko.followUps.1.answer'), value: 'abi', key: true },
        { question: t('d19.veiko.followUps.2.question'), answer: t('d19.veiko.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d19.veiko.wrongReason'),
      onWrong: { listSize: -6, burnout: 3 },
      reply: { kinnita: t('d19.veiko.reply.kinnita'), keeldu: t('d19.veiko.reply.keeldu') },
    },
    {
      id: 'd19-kaspar',
      name: 'Kaspar Toom',
      look: KASPAR,
      wants: t('d19.kaspar.wants'),
      remote: { text: t('d19.kaspar.remote'), correct: ['vastuvott'], wrongReason: t('d19.kaspar.remoteWrong'), reply: { kinnita: t('d19.kaspar.reply.kinnita'), keeldu: t('d19.kaspar.remoteRefused') } },
      lines: [
        { text: t('d19.kaspar.lines.0') },
        { text: t('d19.kaspar.lines.1') },
      ],
      documents: [idCard({ name: 'Kaspar Toom', sex: 'M', born: '2001-05-23', expires: '14.02.2031', photo: photoOf(KASPAR) })],
      exam: {
        kraadiklaas: { result: t('d19.kaspar.exam.temp'), fact: 'exam.temp' },
        spaatel: { result: t('d19.kaspar.exam.spaatel'), fact: 'exam.mandlid' },
        streptotest: STREP_POSITIVE,
      },
      auditTool: 'spaatel',
      correct: ['kinnita'],
      diagnosis: 'angiin',
      followUps: [
        { question: t('d19.kaspar.followUps.0.question'), answer: t('d19.kaspar.followUps.0.answer'), value: 'abi' },
        { question: t('d19.kaspar.followUps.1.question'), answer: t('d19.kaspar.followUps.1.answer'), value: 'abi' },
        { question: t('d19.kaspar.followUps.2.question'), answer: t('d19.kaspar.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d19.kaspar.wrongReason'),
      onWrong: { listSize: -3, burnout: 2 },
      reply: { kinnita: t('d19.kaspar.reply.kinnita'), keeldu: t('d19.kaspar.reply.keeldu') },
    },
    {
      id: 'd19-irja',
      name: 'Irja Vahter',
      look: { sex: 'N', age: 'vana', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'nutt', shirt: '#a0522d' },
      wants: t('d19.irja.wants'),
      remote: { text: t('d19.irja.remote') },
      lines: [{ text: t('d19.irja.lines.0.text') }, { text: t('d19.irja.lines.1.text') }],
      documents: [rxRenewal('Irja Vahter', t('d19.irja.drug'))],
      digilugu: [
        { date: '2026-10-10', text: t('d19.irja.digilugu.0') },
        { date: '2027-01-03', text: t('d19.irja.digilugu.1'), fact: 'dl.zopiklon' },
      ],
      correct: ['keeldu'],
      condition: 'soltuvus',
      wrongReason: t('d19.irja.wrongReason'),
      onWrong: { auditRisk: 8 },
      reply: { keeldu: t('d19.irja.reply.keeldu'), kinnita: t('d19.irja.reply.kinnita') },
    },
    {
      id: 'd19-viljar',
      acute: true,
      name: 'Viljar Unt',
      look: VILJAR,
      wants: t('d19.viljar.wants'),
      lines: [
        { text: t('d19.viljar.lines.0.text') },
        { text: t('d19.viljar.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Viljar Unt', sex: 'M', born: '1969-07-30', expires: '05.05.2030', photo: photoOf(VILJAR) }),
        rxRequest('Viljar Unt', t('d19.viljar.drug'), t('d19.viljar.reason')),
      ],
      exam: {
        vererohk: { result: t('d19.viljar.exam.vererohk.result'), fact: 'exam.rr' },
        kraadiklaas: { result: t('d19.viljar.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d19.viljar.exam.stetoskoop.result') },
      },
      correct: ['kinnita'],
      followUps: [
        { question: t('d19.viljar.followUps.0.question'), answer: t('d19.viljar.followUps.0.answer'), value: 'abi' },
        { question: t('d19.viljar.followUps.1.question'), answer: t('d19.viljar.followUps.1.answer'), value: 'abi' },
        { question: t('d19.viljar.followUps.2.question'), answer: t('d19.viljar.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d19.viljar.wrongReason'),
      onCorrect: { listSize: 3 },
      onWrong: { listSize: -8, burnout: 4 },
      reply: { kinnita: t('d19.viljar.reply.kinnita'), keeldu: t('d19.viljar.reply.keeldu'), kiirabi: t('d19.viljar.reply.kiirabi') },
    },
  ],
  // Päris patsiendid, kes ootavad oma aega: mängu nad praegu ei tule, aga neid saab siit tagasi võtta.
  reserve: [
    {
      id: 'd19-merle',
      name: 'Merle Vaik',
      look: MERLE,
      wants: t('d19.merle.wants'),
      lines: [
        { text: t('d19.merle.lines.0.text') },
        { text: t('d19.merle.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Merle Vaik', sex: 'N', born: '1994-06-30', expires: '17.02.2031', photo: photoOf(MERLE) }),
        sickNote('Merle Vaik', t('d19.merle.documents.1.reason'), 5),
        { kind: 'retsept', title: t('d19.merle.documents.2.title'), fields: [{ label: t('d19.merle.documents.2.fields.0.label'), value: t('d19.merle.documents.2.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d19.merle.documents.2.fields.1.label'), value: t('d19.merle.documents.2.fields.1.value'), fact: 'retsept.ravim' }, { label: t('d19.merle.documents.2.fields.2.label'), value: t('d19.merle.documents.2.fields.2.value') }] },
      ],
      digilugu: [
        { date: '2026-03-04', text: t('d19.merle.digilugu.0.text') },
      ],
      exam: {
        kraadiklaas: { result: t('d19.merle.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d19.merle.exam.stetoskoop.result') },
        spaatel: { result: t('d19.merle.exam.spaatel.result'), fact: 'exam.kurk' },
        streptotest: STREP_POSITIVE,
      },
      correct: ['kinnita'],
      auditTool: 'spaatel',
      diagnosis: 'angiin',
      followUps: [
        { question: t('d19.merle.followUps.0.question'), answer: t('d19.merle.followUps.0.answer'), value: 'abi' },
        { question: t('d19.merle.followUps.1.question'), answer: t('d19.merle.followUps.1.answer'), value: 'abi' },
        { question: t('d19.merle.followUps.2.question'), answer: t('d19.merle.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('d19.merle.wrongReason'),
      onWrong: { listSize: -8, burnout: 3 },
      reply: { kinnita: t('d19.merle.reply.kinnita'), keeldu: t('d19.merle.reply.keeldu') },
    },
  ],
  calls: [
    {
      ifFlag: 'triin_andis',
      atMinute: 260,
      caller: t('d19.calls.0.caller'),
      topic: t('d19.calls.0.topic'),
      text: t('d19.calls.0.text'),
      options: [
        { label: t('d19.calls.0.options.0.label'), reply: t('d19.calls.0.options.0.reply'), effects: { flag: 'triin_kaitse', burnout: 3 }, promise: 'triin_abi' },
        { label: t('d19.calls.0.options.1.label'), reply: t('d19.calls.0.options.1.reply'), effects: { burnout: 2 } },
      ],
      ignore: { note: t('d19.calls.0.ignore.note'), effects: { burnout: 3 } },
      cost: 8,
    },
  ],
  resistance: [
    {
      id: 'd19-apteek',
      hours: 1,
      label: t('d19.resistance.apteek.label'),
      desc: t('d19.resistance.apteek.desc'),
      cost: 10,
      effects: { listSize: 8 },
    },
  ],
  poaching: 45,
  eveningNote: t('d19.eveningNote'),
};
