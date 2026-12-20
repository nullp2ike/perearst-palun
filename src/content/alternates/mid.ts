// Varupatsiendid, päevad 11–20 (14. päeval kõrvaltegelasi pole). Igaüks asendab mõnes mängus sama päeva kõrvaltegelast.
import { t } from '../../i18n';
import { HAIR, SKIN } from '../../art/patient';
import { idCard, photoOf, rxRenewal, sickNote } from '../helpers';
import { makeIdCode } from '../../rules/idCode';
import type { Look, PatientCase } from '../types';

const MERILIN: Look = { sex: 'N', age: 'noor', skin: SKIN.roosa, hair: HAIR.pruun, hairStyle: 'nutt', shirt: '#6b8f71', pale: true };
const KRISTO: Look = { sex: 'M', age: 'noor', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'luhike', shirt: '#9c4a3c', pale: true };
const HELGI: Look = { sex: 'N', age: 'vana', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'nutt', shirt: '#7b6d8d', glasses: true };
const SILVIA: Look = { sex: 'N', age: 'vana', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'luhike', shirt: '#a3573a' };
const ARDO: Look = { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.pruun, hairStyle: 'kiilas', shirt: '#2e4057', pale: true };
const OSKAR: Look = { sex: 'M', age: 'laps', skin: SKIN.hele, hair: HAIR.punane, hairStyle: 'salk', shirt: '#e3a33b' };
const REET: Look = { sex: 'N', age: 'kesk', skin: SKIN.keskmine, hair: HAIR.must, hairStyle: 'luhike', shirt: '#55693d', hat: '#c46a2b' };
const PILLE: Look = { sex: 'N', age: 'kesk', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'pikk', shirt: '#4b6584' };
const KERMO: Look = { sex: 'M', age: 'noor', skin: SKIN.tume, hair: HAIR.must, hairStyle: 'luhike', shirt: '#f2c14e', glasses: true };

export const MID: Record<number, PatientCase[]> = {
  11: [
    {
      id: 'alt11-merilin',
      alternateOf: 'd11-jyri',
      name: 'Egle Talts',
      look: MERILIN,
      wants: t('a11.merilin.wants'),
      lines: [
        { text: t('a11.merilin.lines.0.text') },
        { text: t('a11.merilin.lines.1.text'), fact: 'merilin.nimistu', factLabel: t('a11.merilin.lines.1.factLabel') },
      ],
      documents: [
        idCard({ name: 'Egle Talts', sex: 'N', born: '1993-05-16', expires: '16.05.2031', photo: photoOf(MERILIN) }),
        sickNote('Egle Talts', t('a11.merilin.documents.1.reason'), 5),
      ],
      digilugu: [
        { date: '2026-12-22', text: t('a11.merilin.digilugu.0.text') },
        { date: '2027-01-02', text: t('a11.merilin.digilugu.1.text'), fact: 'dl.nimistu' },
      ],
      exam: {
        kraadiklaas: { result: t('a11.merilin.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('a11.merilin.exam.stetoskoop.result') },
        vererohk: { result: t('a11.merilin.exam.vererohk.result') },
      },
      correct: ['keeldu'],
      followUps: [
        { question: t('a11.merilin.followUps.0.question'), answer: t('a11.merilin.followUps.0.answer'), value: 'abi' },
        { question: t('a11.merilin.followUps.1.question'), answer: t('a11.merilin.followUps.1.answer'), value: 'tühi' },
        { question: t('a11.merilin.followUps.2.question'), answer: t('a11.merilin.followUps.2.answer'), value: 'halb', effects: { burnout: 2 } },
      ],
      wrongReason: t('a11.merilin.wrongReason'),
      onWrong: { auditRisk: 8 },
      reply: { keeldu: t('a11.merilin.reply.keeldu'), kinnita: t('a11.merilin.reply.kinnita') },
    },
  ],
  12: [
    {
      id: 'alt12-kristo',
      alternateOf: 'd12-katre',
      name: 'Ranno Kesküla',
      look: KRISTO,
      wants: t('a12.kristo.wants'),
      lines: [{ text: t('a12.kristo.lines.0.text') }, { text: t('a12.kristo.lines.1.text') }],
      documents: [
        idCard({ name: 'Ranno Kesküla', sex: 'M', born: '1990-11-02', expires: '02.11.2029', photo: photoOf(KRISTO) }),
        sickNote('Ranno Kesküla', t('a12.kristo.documents.1.reason'), 5),
      ],
      exam: {
        kraadiklaas: { result: t('a12.kristo.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('a12.kristo.exam.stetoskoop.result') },
        vererohk: { result: t('a12.kristo.exam.vererohk.result') },
        spaatel: { result: t('a12.kristo.exam.spaatel.result') },
      },
      correct: ['kinnita'],
      diagnosis: 'viirus',
      followUps: [
        { question: t('a12.kristo.followUps.0.question'), answer: t('a12.kristo.followUps.0.answer'), value: 'abi' },
        { question: t('a12.kristo.followUps.1.question'), answer: t('a12.kristo.followUps.1.answer'), value: 'tühi' },
        { question: t('a12.kristo.followUps.2.question'), answer: t('a12.kristo.followUps.2.answer'), value: 'halb', effects: { listSize: -5 } },
      ],
      wrongReason: t('a12.kristo.wrongReason'),
      onWrong: { listSize: -5, burnout: 3 },
      reply: { kinnita: t('a12.kristo.reply.kinnita'), keeldu: t('a12.kristo.reply.keeldu') },
    },
  ],
  13: [
    {
      id: 'alt13-helgi',
      acute: false,
      alternateOf: 'd13-lembit',
      name: 'Laine Kuusemäe',
      look: HELGI,
      wants: t('a13.helgi.wants'),
      lines: [
        { text: t('a13.helgi.lines.0.text') },
        { text: t('a13.helgi.lines.1.text'), fact: 'helgi.soov', factLabel: t('a13.helgi.lines.1.factLabel') },
      ],
      documents: [
        idCard({ name: 'Laine Kuusemäe', sex: 'N', born: '1951-06-21', expires: '14.03.2029', photo: photoOf(HELGI) }),
        {
          kind: 'avaldus',
          title: t('a13.helgi.documents.1.title'),
          fields: [
            { label: t('a13.helgi.documents.1.fields.0.label'), value: 'Laine Kuusemäe' },
            { label: t('a13.helgi.documents.1.fields.1.label'), value: makeIdCode('N', '1951-06-21', 271), fact: 'avaldus.kood' },
            { label: t('a13.helgi.documents.1.fields.2.label'), value: 'Laine Kuusemäe', fact: 'avaldus.allkiri' },
            { label: t('a13.helgi.documents.1.fields.3.label'), value: '02.01.2027' },
            { label: t('a13.helgi.documents.1.fields.4.label'), value: t('a13.helgi.documents.1.fields.4.value') },
          ],
        },
      ],
      correct: ['keeldu'],
      followUps: [
        { question: t('a13.helgi.followUps.0.question'), answer: t('a13.helgi.followUps.0.answer'), value: 'abi' },
        { question: t('a13.helgi.followUps.1.question'), answer: t('a13.helgi.followUps.1.answer'), value: 'tühi' },
        { question: t('a13.helgi.followUps.2.question'), answer: t('a13.helgi.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('a13.helgi.wrongReason'),
      onWrong: { listSize: -5, auditRisk: 5 },
      reply: { keeldu: t('a13.helgi.reply.keeldu') },
    },
  ],
  15: [
    {
      id: 'alt15-silvia',
      acute: false,
      alternateOf: 'd15-aivar',
      name: 'Silvia Haavik',
      look: SILVIA,
      wants: t('a15.silvia.wants'),
      lines: [
        { text: t('a15.silvia.lines.0.text') },
        { text: t('a15.silvia.lines.1.text'), fact: 'silvia.allkiri', factLabel: t('a15.silvia.lines.1.factLabel') },
      ],
      documents: [
        idCard({ name: 'Silvia Haavik', sex: 'N', born: '1948-02-08', expires: '08.02.2029', photo: photoOf(SILVIA) }),
        {
          kind: 'avaldus',
          title: t('a15.silvia.documents.1.title'),
          fields: [
            { label: t('a15.silvia.documents.1.fields.0.label'), value: 'Silvia Haavik' },
            { label: t('a15.silvia.documents.1.fields.1.label'), value: makeIdCode('N', '1948-02-08', 271), fact: 'avaldus.kood' },
            { label: t('a15.silvia.documents.1.fields.2.label'), value: t('a15.silvia.documents.1.fields.2.value'), fact: 'avaldus.allkiri' },
            { label: t('a15.silvia.documents.1.fields.3.label'), value: '06.01.2027' },
            { label: t('a15.silvia.documents.1.fields.4.label'), value: t('a15.silvia.documents.1.fields.4.value') },
          ],
        },
      ],
      correct: ['keeldu'],
      followUps: [
        { question: t('a15.silvia.followUps.0.question'), answer: t('a15.silvia.followUps.0.answer'), value: 'abi' },
        { question: t('a15.silvia.followUps.1.question'), answer: t('a15.silvia.followUps.1.answer'), value: 'abi' },
        { question: t('a15.silvia.followUps.2.question'), answer: t('a15.silvia.followUps.2.answer'), value: 'tühi' },
      ],
      ai: { text: t('a15.silvia.ai'), stamp: 'keeldu' },
      wrongReason: t('a15.silvia.wrongReason'),
      onWrong: { auditRisk: 6, listSize: -1 },
      reply: { keeldu: t('a15.silvia.reply.keeldu'), kinnita: t('a15.silvia.reply.kinnita') },
    },
  ],
  16: [
    {
      id: 'alt16-ardo',
      alternateOf: 'd16-peep',
      name: 'Ardo Sepping',
      look: ARDO,
      wants: t('a16.ardo.wants'),
      lines: [{ text: t('a16.ardo.lines.0.text') }, { text: t('a16.ardo.lines.1.text') }],
      documents: [
        idCard({ name: 'Ardo Sepping', sex: 'M', born: '1979-09-03', expires: '03.09.2030', photo: photoOf(ARDO) }),
        {
          kind: 'retsept',
          title: t('a16.ardo.documents.1.title'),
          fields: [
            { label: t('a16.ardo.documents.1.fields.0.label'), value: 'Ardo Sepping', fact: 'avaldus.nimi' },
            { label: t('a16.ardo.documents.1.fields.1.label'), value: t('a16.ardo.documents.1.fields.1.value'), fact: 'retsept.ravim' },
            { label: t('a16.ardo.documents.1.fields.2.label'), value: t('a16.ardo.documents.1.fields.2.value') },
          ],
        },
      ],
      exam: {
        kraadiklaas: { result: t('a16.ardo.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('a16.ardo.exam.stetoskoop.result') },
        spaatel: { result: t('a16.ardo.exam.spaatel.result'), fact: 'exam.kurk' },
      },
      correct: ['keeldu'],
      followUps: [
        { question: t('a16.ardo.followUps.0.question'), answer: t('a16.ardo.followUps.0.answer'), value: 'abi' },
        { question: t('a16.ardo.followUps.1.question'), answer: t('a16.ardo.followUps.1.answer'), value: 'tühi' },
        { question: t('a16.ardo.followUps.2.question'), answer: t('a16.ardo.followUps.2.answer'), value: 'halb', effects: { burnout: 2 } },
      ],
      wrongReason: t('a16.ardo.wrongReason'),
      onWrong: { auditRisk: 6 },
      reply: { keeldu: t('a16.ardo.reply.keeldu') },
    },
  ],
  17: [
    {
      id: 'alt17-oskar',
      alternateOf: 'd17-sade',
      name: 'Robin Kase',
      look: OSKAR,
      companion: t('a17.oskar.companion'),
      wants: t('a17.oskar.wants'),
      lines: [
        { text: t('a17.oskar.lines.0.text') },
        { text: t('a17.oskar.lines.1.text'), fact: 'isa.terve', factLabel: t('a17.oskar.lines.1.factLabel') },
        { text: t('a17.oskar.lines.2.text'), byPatient: true },
      ],
      documents: [
        idCard({ name: 'Robin Kase', sex: 'M', born: '2020-07-09', expires: '09.07.2027', photo: photoOf(OSKAR) }),
        {
          kind: 'avaldus',
          title: t('a17.oskar.documents.1.title'),
          fields: [
            { label: t('a17.oskar.documents.1.fields.0.label'), value: 'Robin Kase', fact: 'avaldus.nimi' },
            { label: t('a17.oskar.documents.1.fields.1.label'), value: t('a17.oskar.documents.1.fields.1.value'), fact: 'avaldus.taotleja' },
            { label: t('a17.oskar.documents.1.fields.2.label'), value: '4' },
          ],
        },
      ],
      exam: {
        kraadiklaas: { result: t('a17.oskar.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('a17.oskar.exam.stetoskoop.result') },
        spaatel: { result: t('a17.oskar.exam.spaatel.result') },
      },
      correct: ['keeldu'],
      diagnosis: 'terve',
      followUps: [
        { question: t('a17.oskar.followUps.0.question'), answer: t('a17.oskar.followUps.0.answer'), value: 'abi' },
        { question: t('a17.oskar.followUps.1.question'), answer: t('a17.oskar.followUps.1.answer'), value: 'tühi' },
        { question: t('a17.oskar.followUps.2.question'), answer: t('a17.oskar.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('a17.oskar.wrongReason'),
      onWrong: { auditRisk: 8 },
      reply: { keeldu: t('a17.oskar.reply.keeldu') },
    },
  ],
  18: [
    {
      id: 'alt18-reet',
      alternateOf: 'd18-hannes',
      name: 'Aune Mändmets',
      look: REET,
      wants: t('a18.reet.wants'),
      lines: [{ text: t('a18.reet.lines.0.text') }, { text: t('a18.reet.lines.1.text') }],
      documents: [
        idCard({ name: 'Aune Mändmets', sex: 'N', born: '1972-10-30', expires: '30.10.2030', photo: photoOf(REET) }),
        {
          kind: 'avaldus',
          title: t('a18.reet.documents.1.title'),
          fields: [
            { label: t('a18.reet.documents.1.fields.0.label'), value: 'Aune Mändmets', fact: 'avaldus.nimi' },
            { label: t('a18.reet.documents.1.fields.1.label'), value: t('a18.reet.documents.1.fields.1.value'), fact: 'avaldus.relv' },
            { label: t('a18.reet.documents.1.fields.2.label'), value: t('a18.reet.documents.1.fields.2.value'), fact: 'avaldus.krambid' },
          ],
        },
      ],
      digilugu: [
        { date: '2024-03-05', text: t('a18.reet.digilugu.0.text') },
        { date: '2024-04-18', text: t('a18.reet.digilugu.1.text') },
      ],
      exam: {
        nagemine: { result: t('a18.reet.exam.nagemine.result'), fact: 'exam.nagemine' },
        vererohk: { result: t('a18.reet.exam.vererohk.result') },
        kraadiklaas: { result: t('a18.reet.exam.kraadiklaas.result') },
      },
      correct: ['keeldu'],
      followUps: [
        { question: t('a18.reet.followUps.0.question'), answer: t('a18.reet.followUps.0.answer'), value: 'abi' },
        { question: t('a18.reet.followUps.1.question'), answer: t('a18.reet.followUps.1.answer'), value: 'tühi' },
        { question: t('a18.reet.followUps.2.question'), answer: t('a18.reet.followUps.2.answer'), value: 'halb', effects: { burnout: 2 } },
      ],
      wrongReason: t('a18.reet.wrongReason'),
      onCorrect: { money: 15 },
      onWrong: { auditRisk: 8 },
      reply: { keeldu: t('a18.reet.reply.keeldu') },
    },
  ],
  19: [
    {
      id: 'alt19-pille',
      acute: false,
      alternateOf: 'd19-aare',
      name: 'Tiina Kurvits',
      look: PILLE,
      wants: t('a19.pille.wants'),
      lines: [
        { text: t('a19.pille.lines.0.text'), fact: 'pille.mujalt', factLabel: t('a19.pille.lines.0.factLabel') },
        { text: t('a19.pille.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Tiina Kurvits', sex: 'N', born: '1968-03-27', expires: '27.03.2030', photo: photoOf(PILLE) }),
        rxRenewal('Tiina Kurvits', t('a19.pille.documents.1.drug')),
      ],
      digilugu: [
        { date: '2026-11-30', text: t('a19.pille.digilugu.0.text') },
        { date: '2027-01-05', text: t('a19.pille.digilugu.1.text'), fact: 'dl.mega' },
      ],
      discrepancies: [
        { facts: ['pille.mujalt', 'dl.mega'], question: t('a19.pille.discrepancies.0.question'), answer: t('a19.pille.discrepancies.0.answer') },
      ],
      correct: ['keeldu'],
      followUps: [
        { question: t('a19.pille.followUps.0.question'), answer: t('a19.pille.followUps.0.answer'), value: 'abi' },
        { question: t('a19.pille.followUps.1.question'), answer: t('a19.pille.followUps.1.answer'), value: 'tühi' },
        { question: t('a19.pille.followUps.2.question'), answer: t('a19.pille.followUps.2.answer'), value: 'tühi' },
      ],
      ai: { text: t('a19.pille.ai'), stamp: 'keeldu' },
      wrongReason: t('a19.pille.wrongReason'),
      onWrong: { auditRisk: 9 },
      reply: { keeldu: t('a19.pille.reply.keeldu'), kinnita: t('a19.pille.reply.kinnita') },
    },
  ],
  20: [
    {
      id: 'alt20-kermo',
      alternateOf: 'd20-eve',
      name: 'Kermo Ilp',
      look: KERMO,
      wants: t('a20.kermo.wants'),
      lines: [{ text: t('a20.kermo.lines.0.text') }, { text: t('a20.kermo.lines.1.text') }],
      documents: [
        idCard({ name: 'Kermo Ilp', sex: 'M', born: '1996-04-11', expires: '11.04.2031', photo: photoOf(KERMO) }),
        {
          kind: 'retsept',
          title: t('a20.kermo.documents.1.title'),
          fields: [
            { label: t('a20.kermo.documents.1.fields.0.label'), value: 'Kermo Ilp', fact: 'avaldus.nimi' },
            { label: t('a20.kermo.documents.1.fields.1.label'), value: t('a20.kermo.documents.1.fields.1.value'), fact: 'retsept.ravim' },
            { label: t('a20.kermo.documents.1.fields.2.label'), value: t('a20.kermo.documents.1.fields.2.value') },
          ],
        },
      ],
      exam: {
        kraadiklaas: { result: t('a20.kermo.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('a20.kermo.exam.stetoskoop.result') },
        spaatel: { result: t('a20.kermo.exam.spaatel.result'), fact: 'exam.kurk' },
      },
      correct: ['keeldu'],
      followUps: [
        { question: t('a20.kermo.followUps.0.question'), answer: t('a20.kermo.followUps.0.answer'), value: 'tühi' },
        { question: t('a20.kermo.followUps.1.question'), answer: t('a20.kermo.followUps.1.answer'), value: 'abi' },
        { question: t('a20.kermo.followUps.2.question'), answer: t('a20.kermo.followUps.2.answer'), value: 'halb', effects: { listSize: -5 } },
      ],
      wrongReason: t('a20.kermo.wrongReason'),
      onWrong: { auditRisk: 8 },
      reply: { keeldu: t('a20.kermo.reply.keeldu') },
    },
  ],
};
