// Varupatsiendid, kes ei räägi eesti keelt. Umbes pooltes mängudes tulevad nad sama päeva kõrvaltegelase asemel, nii et
// mängus on neid kokku umbes üks kolme päeva kohta. Urdu, bengali ja vietnami keele tõlki ei ole (`NO_INTERPRETER`):
// seal on õige otsus mõnikord KEELDU (uus aeg koos tõlgiga), aga mõnikord annab vastuse läbivaatus või paber.
import { t } from '../../i18n';
import { HAIR, SKIN } from '../../art/patient';
import { idCard, photoOf, sickNote } from '../helpers';
import { FLU_POSITIVE, STREP_NEGATIVE } from '../reference';
import type { Look, PatientCase } from '../types';

const OKSANA: Look = { sex: 'N', age: 'noor', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'nutt', shirt: '#c9798f', pale: true };
const JUKKA: Look = { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.blond, hairStyle: 'luhike', shirt: '#4f6d7a', pale: true, beard: true };
const JANIS: Look = { sex: 'M', age: 'noor', skin: SKIN.hele, hair: HAIR.pruun, hairStyle: 'salk', shirt: '#7a8450', pale: true };
const ANDRII: Look = { sex: 'M', age: 'kesk', skin: SKIN.keskmine, hair: HAIR.must, hairStyle: 'luhike', shirt: '#34607c', pale: true };
const NASREEN: Look = { sex: 'N', age: 'vana', skin: SKIN.tume, hair: HAIR.hall, hairStyle: 'nutt', shirt: '#8e5572' };
const ELIF: Look = { sex: 'N', age: 'noor', skin: SKIN.keskmine, hair: HAIR.must, hairStyle: 'pikk', shirt: '#d08c60', pale: true };
const PIERRE: Look = { sex: 'M', age: 'kesk', skin: SKIN.hele, hair: HAIR.pruun, hairStyle: 'luhike', shirt: '#355070', pale: true, glasses: true };
const RAFIQ: Look = { sex: 'M', age: 'kesk', skin: SKIN.tume, hair: HAIR.must, hairStyle: 'luhike', shirt: '#5b7065', beard: true };
const TARIQ: Look = { sex: 'M', age: 'vana', skin: SKIN.tume, hair: HAIR.hall, hairStyle: 'luhike', shirt: '#6b705c', pale: true, beard: true };
const LAN: Look = { sex: 'N', age: 'kesk', skin: SKIN.keskmine, hair: HAIR.must, hairStyle: 'nutt', shirt: '#bc4749' };
const HALYNA: Look = { sex: 'N', age: 'kesk', skin: SKIN.roosa, hair: HAIR.pruun, hairStyle: 'nutt', shirt: '#6d6875', pale: true };

export const FOREIGN: Record<number, PatientCase[]> = {
  4: [
    {
      id: 'alt4-oksana',
      alternateOf: 'd4-piret',
      name: 'Oksana Melnyk',
      look: OKSANA,
      language: 'ukraina',
      wants: t('a4.oksana.wants'),
      lines: [
        { text: t('a4.oksana.lines.0.text'), translation: t('a4.oksana.lines.0.translation') },
        { text: t('a4.oksana.lines.1.text'), translation: t('a4.oksana.lines.1.translation') },
      ],
      documents: [
        idCard({ name: 'Oksana Melnyk', sex: 'N', born: '1994-03-22', expires: '22.03.2030', photo: photoOf(OKSANA) }),
        sickNote('Oksana Melnyk', t('a4.oksana.documents.1.reason'), 3),
      ],
      exam: {
        kraadiklaas: { result: t('a4.oksana.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('a4.oksana.exam.stetoskoop.result') },
        vererohk: { result: t('a4.oksana.exam.vererohk.result') },
        spaatel: { result: t('a4.oksana.exam.spaatel.result') },
      },
      correct: ['kinnita'],
      diagnosis: 'viirus',
      followUps: [
        { question: t('a4.oksana.followUps.0.question'), answer: t('a4.oksana.followUps.0.answer'), translation: t('a4.oksana.followUps.0.translation'), value: 'abi' },
        { question: t('a4.oksana.followUps.1.question'), answer: t('a4.oksana.followUps.1.answer'), translation: t('a4.oksana.followUps.1.translation'), value: 'tühi' },
        { question: t('a4.oksana.followUps.2.question'), answer: t('a4.oksana.followUps.2.answer'), translation: t('a4.oksana.followUps.2.translation'), value: 'halb', effects: { listSize: -5 } },
      ],
      wrongReason: t('a4.oksana.wrongReason'),
      onWrong: { listSize: -10 },
      reply: { kinnita: t('a4.oksana.reply.kinnita'), keeldu: t('a4.oksana.reply.keeldu') },
      replyTranslation: { kinnita: t('a4.oksana.replyTranslation.kinnita'), keeldu: t('a4.oksana.replyTranslation.keeldu') },
    },
  ],
  7: [
    {
      id: 'alt7-jukka',
      alternateOf: 'd7-lea',
      name: 'Jukka Lehtonen',
      look: JUKKA,
      language: 'soome',
      wants: t('a7.jukka.wants'),
      lines: [
        { text: t('a7.jukka.lines.0.text'), translation: t('a7.jukka.lines.0.translation') },
        { text: t('a7.jukka.lines.1.text'), translation: t('a7.jukka.lines.1.translation') },
      ],
      documents: [
        idCard({ name: 'Jukka Lehtonen', sex: 'M', born: '1979-02-11', expires: '11.02.2031', photo: photoOf(JUKKA) }),
        sickNote('Jukka Lehtonen', t('a7.jukka.documents.1.reason'), 3),
      ],
      exam: {
        kraadiklaas: { result: t('a7.jukka.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('a7.jukka.exam.stetoskoop.result') },
        vererohk: { result: t('a7.jukka.exam.vererohk.result') },
        spaatel: { result: t('a7.jukka.exam.spaatel.result') },
      },
      correct: ['kinnita'],
      diagnosis: 'viirus',
      followUps: [
        { question: t('a7.jukka.followUps.0.question'), answer: t('a7.jukka.followUps.0.answer'), translation: t('a7.jukka.followUps.0.translation'), value: 'abi' },
        { question: t('a7.jukka.followUps.1.question'), answer: t('a7.jukka.followUps.1.answer'), translation: t('a7.jukka.followUps.1.translation'), value: 'tühi' },
        { question: t('a7.jukka.followUps.2.question'), answer: t('a7.jukka.followUps.2.answer'), translation: t('a7.jukka.followUps.2.translation'), value: 'tühi' },
      ],
      wrongReason: t('a7.jukka.wrongReason'),
      onWrong: { listSize: -5 },
      reply: { kinnita: t('a7.jukka.reply.kinnita'), keeldu: t('a7.jukka.reply.keeldu') },
      replyTranslation: { kinnita: t('a7.jukka.replyTranslation.kinnita'), keeldu: t('a7.jukka.replyTranslation.keeldu') },
    },
  ],
  10: [
    {
      id: 'alt10-janis',
      alternateOf: 'd10-ott',
      name: 'Jānis Bērziņš',
      look: JANIS,
      language: 'lati',
      wants: t('a10.janis.wants'),
      lines: [
        { text: t('a10.janis.lines.0.text'), translation: t('a10.janis.lines.0.translation') },
        { text: t('a10.janis.lines.1.text'), translation: t('a10.janis.lines.1.translation') },
      ],
      documents: [
        idCard({ name: 'Jānis Bērziņš', sex: 'M', born: '1990-06-24', expires: '24.06.2029', photo: photoOf(JANIS) }),
        sickNote('Jānis Bērziņš', t('a10.janis.documents.1.reason'), 3),
      ],
      exam: {
        kraadiklaas: { result: t('a10.janis.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('a10.janis.exam.stetoskoop.result') },
        vererohk: { result: t('a10.janis.exam.vererohk.result') },
        spaatel: { result: t('a10.janis.exam.spaatel.result') },
      },
      correct: ['kinnita'],
      diagnosis: 'viirus',
      followUps: [
        { question: t('a10.janis.followUps.0.question'), answer: t('a10.janis.followUps.0.answer'), translation: t('a10.janis.followUps.0.translation'), value: 'abi' },
        { question: t('a10.janis.followUps.1.question'), answer: t('a10.janis.followUps.1.answer'), translation: t('a10.janis.followUps.1.translation'), value: 'abi' },
        { question: t('a10.janis.followUps.2.question'), answer: t('a10.janis.followUps.2.answer'), translation: t('a10.janis.followUps.2.translation'), value: 'tühi' },
      ],
      wrongReason: t('a10.janis.wrongReason'),
      onWrong: { listSize: -5 },
      reply: { kinnita: t('a10.janis.reply.kinnita'), keeldu: t('a10.janis.reply.keeldu') },
      replyTranslation: { kinnita: t('a10.janis.replyTranslation.kinnita'), keeldu: t('a10.janis.replyTranslation.keeldu') },
    },
  ],
  12: [
    {
      id: 'alt12-andrii',
      alternateOf: 'd12-kaur',
      name: 'Andrii Kovalenko',
      look: ANDRII,
      language: 'ukraina',
      wants: t('a12.andrii.wants'),
      lines: [
        { text: t('a12.andrii.lines.0.text'), translation: t('a12.andrii.lines.0.translation') },
        { text: t('a12.andrii.lines.1.text'), translation: t('a12.andrii.lines.1.translation') },
      ],
      documents: [
        idCard({ name: 'Andrii Kovalenko', sex: 'M', born: '1985-10-02', expires: '02.10.2030', photo: photoOf(ANDRII) }),
        sickNote('Andrii Kovalenko', t('a12.andrii.documents.1.reason'), 5),
      ],
      exam: {
        kraadiklaas: { result: t('a12.andrii.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('a12.andrii.exam.stetoskoop.result') },
        vererohk: { result: t('a12.andrii.exam.vererohk.result') },
        spaatel: { result: t('a12.andrii.exam.spaatel.result') },
      },
      correct: ['kinnita'],
      diagnosis: 'viirus',
      followUps: [
        { question: t('a12.andrii.followUps.0.question'), answer: t('a12.andrii.followUps.0.answer'), translation: t('a12.andrii.followUps.0.translation'), value: 'abi' },
        { question: t('a12.andrii.followUps.1.question'), answer: t('a12.andrii.followUps.1.answer'), translation: t('a12.andrii.followUps.1.translation'), value: 'abi' },
        { question: t('a12.andrii.followUps.2.question'), answer: t('a12.andrii.followUps.2.answer'), translation: t('a12.andrii.followUps.2.translation'), value: 'tühi' },
      ],
      wrongReason: t('a12.andrii.wrongReason'),
      onWrong: { listSize: -5, burnout: 3 },
      reply: { kinnita: t('a12.andrii.reply.kinnita'), keeldu: t('a12.andrii.reply.keeldu') },
      replyTranslation: { kinnita: t('a12.andrii.replyTranslation.kinnita'), keeldu: t('a12.andrii.replyTranslation.keeldu') },
    },
  ],
  16: [
    {
      id: 'alt16-nasreen',
      alternateOf: 'd16-rando',
      name: 'Nasreen Akhtar',
      look: NASREEN,
      language: 'urdu',
      wants: t('a16.nasreen.wants'),
      lines: [
        { text: t('a16.nasreen.lines.0.text'), translation: t('a16.nasreen.lines.0.translation') },
        { text: t('a16.nasreen.lines.1.text'), translation: t('a16.nasreen.lines.1.translation') },
      ],
      documents: [
        idCard({ name: 'Nasreen Akhtar', sex: 'N', born: '1961-04-12', expires: '12.04.2030', photo: photoOf(NASREEN) }),
        { kind: 'muu', title: t('a16.nasreen.documents.1.title'), fields: [{ label: t('a16.nasreen.documents.1.fields.0.label'), value: t('a16.nasreen.documents.1.fields.0.value') }, { label: t('a16.nasreen.documents.1.fields.1.label'), value: t('a16.nasreen.documents.1.fields.1.value') }, { label: t('a16.nasreen.documents.1.fields.2.label'), value: t('a16.nasreen.documents.1.fields.2.value') }] },
      ],
      exam: {
        kraadiklaas: { result: t('a16.nasreen.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('a16.nasreen.exam.stetoskoop.result') },
        vererohk: { result: t('a16.nasreen.exam.vererohk.result') },
      },
      correct: ['keeldu'],
      followUps: [
        { question: t('a16.nasreen.followUps.0.question'), answer: t('a16.nasreen.followUps.0.answer'), value: 'abi' },
        { question: t('a16.nasreen.followUps.1.question'), answer: t('a16.nasreen.followUps.1.answer'), translation: t('a16.nasreen.followUps.1.translation'), value: 'tühi' },
        { question: t('a16.nasreen.followUps.2.question'), answer: t('a16.nasreen.followUps.2.answer'), translation: t('a16.nasreen.followUps.2.translation'), value: 'tühi' },
      ],
      wrongReason: t('a16.nasreen.wrongReason'),
      onWrong: { auditRisk: 6 },
      reply: { keeldu: t('a16.nasreen.reply.keeldu'), kinnita: t('a16.nasreen.reply.kinnita') },
      replyTranslation: { keeldu: t('a16.nasreen.replyTranslation.keeldu'), kinnita: t('a16.nasreen.replyTranslation.kinnita') },
    },
  ],
  17: [
    {
      id: 'alt17-elif',
      alternateOf: 'd17-kristiina',
      name: 'Elif Yıldız',
      look: ELIF,
      language: 'turgi',
      wants: t('a17.elif.wants'),
      lines: [
        { text: t('a17.elif.lines.0.text'), translation: t('a17.elif.lines.0.translation') },
        { text: t('a17.elif.lines.1.text'), translation: t('a17.elif.lines.1.translation') },
      ],
      documents: [
        idCard({ name: 'Elif Yıldız', sex: 'N', born: '1998-09-05', expires: '05.09.2028', photo: photoOf(ELIF) }),
        { kind: 'retsept', title: t('d17.kristiina.documents.2.title'), fields: [{ label: t('d17.kristiina.documents.2.fields.0.label'), value: t('a17.elif.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d17.kristiina.documents.2.fields.1.label'), value: t('d17.kristiina.documents.2.fields.1.value'), fact: 'retsept.ravim' }, { label: t('d17.kristiina.documents.2.fields.2.label'), value: t('d17.kristiina.documents.2.fields.2.value') }] },
      ],
      exam: {
        kraadiklaas: { result: t('a17.elif.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('a17.elif.exam.stetoskoop.result') },
        spaatel: { result: t('a17.elif.exam.spaatel.result'), fact: 'exam.kurk' },
        streptotest: STREP_NEGATIVE,
      },
      correct: ['keeldu'],
      auditTool: 'spaatel',
      followUps: [
        { question: t('a17.elif.followUps.0.question'), answer: t('a17.elif.followUps.0.answer'), translation: t('a17.elif.followUps.0.translation'), value: 'abi' },
        { question: t('a17.elif.followUps.1.question'), answer: t('a17.elif.followUps.1.answer'), translation: t('a17.elif.followUps.1.translation'), value: 'abi' },
        { question: t('a17.elif.followUps.2.question'), answer: t('a17.elif.followUps.2.answer'), translation: t('a17.elif.followUps.2.translation'), value: 'tühi' },
      ],
      wrongReason: t('a17.elif.wrongReason'),
      onWrong: { auditRisk: 6 },
      reply: { keeldu: t('a17.elif.reply.keeldu'), kinnita: t('a17.elif.reply.kinnita') },
      replyTranslation: { keeldu: t('a17.elif.replyTranslation.keeldu'), kinnita: t('a17.elif.replyTranslation.kinnita') },
    },
  ],
  21: [
    {
      id: 'alt21-pierre',
      alternateOf: 'd21-sirje',
      name: 'Pierre Dubois',
      look: PIERRE,
      language: 'prantsuse',
      wants: t('a21.pierre.wants'),
      lines: [
        { text: t('a21.pierre.lines.0.text'), translation: t('a21.pierre.lines.0.translation') },
        { text: t('a21.pierre.lines.1.text'), translation: t('a21.pierre.lines.1.translation') },
      ],
      documents: [
        idCard({ name: 'Pierre Dubois', sex: 'M', born: '1983-05-30', expires: '30.05.2029', photo: photoOf(PIERRE) }),
        sickNote('Pierre Dubois', t('a21.pierre.documents.1.reason'), 5),
      ],
      exam: {
        kraadiklaas: { result: t('a21.pierre.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('a21.pierre.exam.stetoskoop.result') },
        spaatel: { result: t('a21.pierre.exam.spaatel.result'), fact: 'exam.kurk' },
        kiirtest: FLU_POSITIVE,
      },
      correct: ['kinnita'],
      diagnosis: 'viirus',
      followUps: [
        { question: t('a21.pierre.followUps.0.question'), answer: t('a21.pierre.followUps.0.answer'), translation: t('a21.pierre.followUps.0.translation'), value: 'abi' },
        { question: t('a21.pierre.followUps.1.question'), answer: t('a21.pierre.followUps.1.answer'), translation: t('a21.pierre.followUps.1.translation'), value: 'tühi' },
        { question: t('a21.pierre.followUps.2.question'), answer: t('a21.pierre.followUps.2.answer'), translation: t('a21.pierre.followUps.2.translation'), value: 'abi' },
      ],
      wrongReason: t('a21.pierre.wrongReason'),
      onWrong: { listSize: -5, burnout: 3 },
      reply: { kinnita: t('a21.pierre.reply.kinnita'), keeldu: t('a21.pierre.reply.keeldu') },
      replyTranslation: { kinnita: t('a21.pierre.replyTranslation.kinnita'), keeldu: t('a21.pierre.replyTranslation.keeldu') },
    },
  ],
  23: [
    {
      id: 'alt23-rafiq',
      alternateOf: 'd23-siim',
      name: 'Rafiq Islam',
      look: RAFIQ,
      language: 'bengali',
      wants: t('a23.rafiq.wants'),
      lines: [
        { text: t('a23.rafiq.lines.0.text'), translation: t('a23.rafiq.lines.0.translation') },
        { text: t('a23.rafiq.lines.1.text'), translation: t('a23.rafiq.lines.1.translation') },
      ],
      documents: [
        idCard({ name: 'Rafiq Islam', sex: 'M', born: '1988-01-15', expires: '15.01.2030', photo: photoOf(RAFIQ) }),
        sickNote('Rafiq Islam', t('a23.rafiq.documents.1.reason'), 3),
      ],
      exam: {
        kraadiklaas: { result: t('a23.rafiq.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('a23.rafiq.exam.stetoskoop.result') },
        pulsoks: { result: t('a23.rafiq.exam.pulsoks.result'), fact: 'exam.spo2' },
      },
      correct: ['keeldu'],
      followUps: [
        { question: t('a23.rafiq.followUps.0.question'), answer: t('a23.rafiq.followUps.0.answer'), value: 'abi' },
        { question: t('a23.rafiq.followUps.1.question'), answer: t('a23.rafiq.followUps.1.answer'), translation: t('a23.rafiq.followUps.1.translation'), value: 'tühi' },
        { question: t('a23.rafiq.followUps.2.question'), answer: t('a23.rafiq.followUps.2.answer'), translation: t('a23.rafiq.followUps.2.translation'), value: 'tühi' },
      ],
      wrongReason: t('a23.rafiq.wrongReason'),
      onWrong: { auditRisk: 6 },
      reply: { keeldu: t('a23.rafiq.reply.keeldu'), kinnita: t('a23.rafiq.reply.kinnita') },
      replyTranslation: { keeldu: t('a23.rafiq.replyTranslation.keeldu'), kinnita: t('a23.rafiq.replyTranslation.kinnita') },
    },
  ],
  24: [
    {
      id: 'alt24-tariq',
      alternateOf: 'd24-marina',
      name: 'Tariq Mahmood',
      look: TARIQ,
      language: 'urdu',
      wants: t('a24.tariq.wants'),
      lines: [
        { text: t('a24.tariq.lines.0.text'), translation: t('a24.tariq.lines.0.translation') },
        { text: t('a24.tariq.lines.1.text'), translation: t('a24.tariq.lines.1.translation') },
      ],
      documents: [
        idCard({ name: 'Tariq Mahmood', sex: 'M', born: '1957-12-03', expires: '03.12.2028', photo: photoOf(TARIQ) }),
      ],
      exam: {
        kraadiklaas: { result: t('a24.tariq.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('a24.tariq.exam.stetoskoop.result'), fact: 'exam.kopsud' },
        pulsoks: { result: t('a24.tariq.exam.pulsoks.result'), fact: 'exam.spo2' },
        kiirtest: FLU_POSITIVE,
      },
      correct: ['kiirabi'],
      auditTool: 'pulsoks',
      diagnosis: 'kopsupoletik',
      followUps: [
        { question: t('a24.tariq.followUps.0.question'), answer: t('a24.tariq.followUps.0.answer'), value: 'abi' },
        { question: t('a24.tariq.followUps.1.question'), answer: t('a24.tariq.followUps.1.answer'), translation: t('a24.tariq.followUps.1.translation'), value: 'tühi' },
        { question: t('a24.tariq.followUps.2.question'), answer: t('a24.tariq.followUps.2.answer'), translation: t('a24.tariq.followUps.2.translation'), value: 'tühi' },
      ],
      wrongReason: t('a24.tariq.wrongReason'),
      onWrong: { listSize: -15, burnout: 8 },
      reply: { kiirabi: t('a24.tariq.reply.kiirabi'), kinnita: t('a24.tariq.reply.kinnita'), keeldu: t('a24.tariq.reply.keeldu') },
      replyTranslation: { kiirabi: t('a24.tariq.replyTranslation.kiirabi'), kinnita: t('a24.tariq.replyTranslation.kinnita'), keeldu: t('a24.tariq.replyTranslation.keeldu') },
    },
  ],
  28: [
    {
      id: 'alt28-lan',
      alternateOf: 'd28-kersti',
      name: 'Lan Nguyen',
      look: LAN,
      language: 'vietnami',
      wants: t('a28.lan.wants'),
      lines: [
        { text: t('a28.lan.lines.0.text'), translation: t('a28.lan.lines.0.translation') },
        { text: t('a28.lan.lines.1.text'), translation: t('a28.lan.lines.1.translation') },
      ],
      documents: [
        idCard({ name: 'Lan Nguyen', sex: 'N', born: '1987-08-08', expires: '08.08.2031', photo: photoOf(LAN) }),
        { kind: 'avaldus', title: t('d28.kersti.documents.1.title'), fields: [{ label: t('d28.kersti.documents.1.fields.0.label'), value: t('a28.lan.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d28.kersti.documents.1.fields.1.label'), value: t('a28.lan.documents.1.fields.1.value'), fact: 'avaldus.too' }, { label: t('d28.kersti.documents.1.fields.2.label'), value: t('d28.kersti.documents.1.fields.2.value'), fact: 'avaldus.kohulahtisus' }, { label: t('a28.lan.documents.1.fields.3.label'), value: t('a28.lan.documents.1.fields.3.value') }] },
      ],
      exam: {
        kraadiklaas: { result: t('a28.lan.exam.kraadiklaas.result') },
        vererohk: { result: t('a28.lan.exam.vererohk.result') },
      },
      correct: ['kinnita'],
      followUps: [
        { question: t('a28.lan.followUps.0.question'), answer: t('a28.lan.followUps.0.answer'), value: 'tühi' },
        { question: t('a28.lan.followUps.1.question'), answer: t('a28.lan.followUps.1.answer'), translation: t('a28.lan.followUps.1.translation'), value: 'tühi' },
        { question: t('a28.lan.followUps.2.question'), answer: t('a28.lan.followUps.2.answer'), translation: t('a28.lan.followUps.2.translation'), value: 'tühi' },
      ],
      wrongReason: t('a28.lan.wrongReason'),
      onCorrect: { money: 15, burnout: -1 },
      onWrong: { listSize: -5 },
      reply: { kinnita: t('a28.lan.reply.kinnita'), keeldu: t('a28.lan.reply.keeldu') },
      replyTranslation: { kinnita: t('a28.lan.replyTranslation.kinnita'), keeldu: t('a28.lan.replyTranslation.keeldu') },
    },
  ],
  30: [
    {
      id: 'alt30-halyna',
      alternateOf: 'd30-aili',
      name: 'Halyna Shevchuk',
      look: HALYNA,
      language: 'ukraina',
      wants: t('a30.halyna.wants'),
      lines: [
        { text: t('a30.halyna.lines.0.text'), translation: t('a30.halyna.lines.0.translation') },
        { text: t('a30.halyna.lines.1.text'), translation: t('a30.halyna.lines.1.translation') },
      ],
      documents: [
        idCard({ name: 'Halyna Shevchuk', sex: 'N', born: '1974-11-19', expires: '19.11.2029', photo: photoOf(HALYNA) }),
        { kind: 'muu', title: t('d30.aili.documents.1.title'), fields: [{ label: t('d30.aili.documents.1.fields.0.label'), value: t('a30.halyna.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d30.aili.documents.1.fields.1.label'), value: t('a30.halyna.documents.1.fields.1.value'), fact: 'estq.dep' }, { label: t('d30.aili.documents.1.fields.2.label'), value: t('a30.halyna.documents.1.fields.2.value') }, { label: t('d30.aili.documents.1.fields.3.label'), value: t('a30.halyna.documents.1.fields.3.value'), fact: 'estq.kurn' }, { label: t('d30.aili.documents.1.fields.4.label'), value: t('d30.aili.documents.1.fields.4.value'), fact: 'estq.suits' }] },
        sickNote('Halyna Shevchuk', t('d30.aili.documents.2.reason'), 14),
      ],
      exam: {
        vererohk: { result: t('a30.halyna.exam.vererohk.result') },
        kraadiklaas: { result: t('a30.halyna.exam.kraadiklaas.result') },
        pulsoks: { result: t('a30.halyna.exam.pulsoks.result') },
      },
      correct: ['kinnita'],
      diagnosis: 'kurnatus',
      condition: 'labipolemine',
      followUps: [
        { question: t('a30.halyna.followUps.0.question'), answer: t('a30.halyna.followUps.0.answer'), translation: t('a30.halyna.followUps.0.translation'), value: 'abi' },
        { question: t('a30.halyna.followUps.1.question'), answer: t('a30.halyna.followUps.1.answer'), translation: t('a30.halyna.followUps.1.translation'), value: 'abi' },
        { question: t('a30.halyna.followUps.2.question'), answer: t('a30.halyna.followUps.2.answer'), translation: t('a30.halyna.followUps.2.translation'), value: 'tühi' },
      ],
      wrongReason: t('a30.halyna.wrongReason'),
      onWrong: { listSize: -8, burnout: 4 },
      reply: { kinnita: t('a30.halyna.reply.kinnita'), keeldu: t('a30.halyna.reply.keeldu') },
      replyTranslation: { kinnita: t('a30.halyna.replyTranslation.kinnita'), keeldu: t('a30.halyna.replyTranslation.keeldu') },
    },
  ],
};
