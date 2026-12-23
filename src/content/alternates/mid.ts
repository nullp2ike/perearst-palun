// Varupatsiendid, päevad 11–20 (14. päeval kõrvaltegelasi pole). Igaüks asendab mõnes mängus sama päeva kõrvaltegelast.
import { t } from '../../i18n';
import { HAIR, SKIN } from '../../art/patient';
import { idCard, photoOf, rxRenewal, rxRequest, sickNote } from '../helpers';
import { makeIdCode } from '../../rules/idCode';
import type { Look, PatientCase } from '../types';

const MERILIN: Look = { sex: 'N', age: 'noor', skin: SKIN.roosa, hair: HAIR.pruun, hairStyle: 'nutt', shirt: '#6b8f71', pale: true };
const HELGI: Look = { sex: 'N', age: 'vana', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'nutt', shirt: '#7b6d8d', glasses: true };
const SILVIA: Look = { sex: 'N', age: 'vana', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'luhike', shirt: '#a3573a' };
const ARDO: Look = { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.pruun, hairStyle: 'kiilas', shirt: '#2e4057', pale: true };
const OSKAR: Look = { sex: 'M', age: 'laps', skin: SKIN.hele, hair: HAIR.punane, hairStyle: 'salk', shirt: '#e3a33b' };
const REET: Look = { sex: 'N', age: 'kesk', skin: SKIN.keskmine, hair: HAIR.must, hairStyle: 'luhike', shirt: '#55693d', hat: '#c46a2b' };
const PILLE: Look = { sex: 'N', age: 'kesk', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'pikk', shirt: '#4b6584' };
const KERMO: Look = { sex: 'M', age: 'noor', skin: SKIN.tume, hair: HAIR.must, hairStyle: 'luhike', shirt: '#f2c14e', glasses: true };
const AGU: Look = { sex: 'M', age: 'vana', skin: SKIN.keskmine, hair: HAIR.hall, hairStyle: 'luhike', shirt: '#5c677d', beard: true };
const RAIT: Look = { sex: 'M', age: 'kesk', skin: SKIN.keskmine, hair: HAIR.blond, hairStyle: 'luhike', shirt: '#a44a3f', glasses: true };
const TRIINU: Look = { sex: 'N', age: 'noor', skin: SKIN.hele, hair: HAIR.pruun, hairStyle: 'salk', shirt: '#6d597a', glasses: true };
const LEIDA: Look = { sex: 'N', age: 'vana', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'nutt', shirt: '#588157' };
const GETRIIN: Look = { sex: 'N', age: 'teismeline', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'pikk', shirt: '#90be6d' };
const TANNO: Look = { sex: 'M', age: 'kesk', skin: SKIN.keskmine, hair: HAIR.pruun, hairStyle: 'luhike', shirt: '#5a6f4d', beard: true };
const KERTTU: Look = { sex: 'N', age: 'noor', skin: SKIN.roosa, hair: HAIR.blond, hairStyle: 'salk', shirt: '#457b9d' };
const ALBERT: Look = { sex: 'M', age: 'laps', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'luhike', shirt: '#ffb703' };
const MARII: Look = { sex: 'N', age: 'laps', skin: SKIN.roosa, hair: HAIR.punane, hairStyle: 'pikk', shirt: '#8ecae6' };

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
        { date: '2027-01-04', text: t('a11.merilin.digilugu.1.text'), fact: 'dl.nimistu' },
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
      id: 'alt12-agu',
      acute: true,
      alternateOf: 'd12-leili',
      name: 'Agu Kaarna',
      look: AGU,
      wants: t('d12.leili.wants'),
      lines: [
        { text: t('a12.agu.lines.0.text') },
        { text: t('a12.agu.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Agu Kaarna', sex: 'M', born: '1965-10-02', expires: '02.10.2030', photo: photoOf(AGU) }),
        rxRequest('Agu Kaarna', t('d12.leili.drug'), t('a12.agu.reason')),
      ],
      digilugu: [
        { date: '2023-04-18', text: t('a12.agu.digilugu.0.text'), fact: 'dl.rohk' },
        { date: '2026-09-30', text: t('a12.agu.digilugu.1.text') },
        { date: '2027-01-04', text: t('a12.agu.digilugu.2.text'), fact: 'dl.ekg' },
      ],
      exam: {
        kraadiklaas: { result: t('a12.agu.exam.kraadiklaas.result'), fact: 'exam.temp' },
        vererohk: { result: t('a12.agu.exam.vererohk.result'), fact: 'exam.rr' },
        stetoskoop: { result: t('d12.leili.exam.stetoskoop.result') },
      },
      correct: ['kinnita'],
      followUps: [
        { question: t('a12.agu.followUps.0.question'), answer: t('a12.agu.followUps.0.answer'), value: 'abi' },
        { question: t('a12.agu.followUps.1.question'), answer: t('a12.agu.followUps.1.answer'), value: 'abi' },
        { question: t('a12.agu.followUps.2.question'), answer: t('a12.agu.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('a12.agu.wrongReason'),
      onWrong: { listSize: -8, burnout: 5 },
      reply: { kinnita: t('a12.agu.reply.kinnita'), keeldu: t('a12.agu.reply.keeldu') },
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
    {
      id: 'alt13-rait',
      acute: true,
      alternateOf: 'd13-viive',
      name: 'Rait Ristikivi',
      look: RAIT,
      wants: t('a13.rait.wants'),
      lines: [
        { text: t('a13.rait.lines.0.text') },
        { text: t('a13.rait.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Rait Ristikivi', sex: 'M', born: '1971-03-19', expires: '19.03.2030', photo: photoOf(RAIT) }),
        rxRequest('Rait Ristikivi', t('a13.rait.drug'), t('a13.rait.reason')),
      ],
      exam: {
        kraadiklaas: { result: t('a13.rait.exam.kraadiklaas.result'), fact: 'exam.temp' },
        vererohk: { result: t('a13.rait.exam.vererohk.result') },
        stetoskoop: { result: t('vaba.exam.lungs') },
      },
      correct: ['saatekiri'],
      referral: 'uuring',
      diagnosis: 'pohjus_tundmatu',
      followUps: [
        { question: t('a13.rait.followUps.0.question'), answer: t('a13.rait.followUps.0.answer'), value: 'abi' },
        { question: t('a13.rait.followUps.1.question'), answer: t('a13.rait.followUps.1.answer'), value: 'abi' },
        { question: t('a13.rait.followUps.2.question'), answer: t('a13.rait.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('a13.rait.wrongReason'),
      onWrong: { listSize: -5, burnout: 3 },
      reply: { saatekiri: t('a13.rait.reply.saatekiri'), kinnita: t('a13.rait.reply.kinnita'), keeldu: t('a13.rait.reply.keeldu') },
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
    {
      id: 'alt16-triinu',
      acute: true,
      alternateOf: 'd16-arvi',
      name: 'Triinu Soomets',
      look: TRIINU,
      wants: t('d16.arvi.wants'),
      lines: [
        { text: t('a16.triinu.lines.0.text') },
        { text: t('a16.triinu.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Triinu Soomets', sex: 'N', born: '1996-02-18', expires: '18.02.2031', photo: photoOf(TRIINU) }),
        rxRequest('Triinu Soomets', t('d16.arvi.drug'), t('d16.arvi.reason')),
      ],
      digilugu: [
        { date: '2026-07-20', text: t('a16.triinu.digilugu.0.text') },
        { date: '2026-12-21', text: t('a16.triinu.digilugu.1.text'), fact: 'dl.rasedus' },
      ],
      exam: {
        kraadiklaas: { result: t('a16.triinu.exam.kraadiklaas.result'), fact: 'exam.temp' },
        vererohk: { result: t('a16.triinu.exam.vererohk.result'), fact: 'exam.rr' },
        stetoskoop: { result: t('vaba.exam.lungs') },
      },
      correct: ['saatekiri'],
      referral: 'uuring',
      diagnosis: 'pohjus_tundmatu',
      followUps: [
        { question: t('a16.triinu.followUps.0.question'), answer: t('a16.triinu.followUps.0.answer'), value: 'abi' },
        { question: t('a16.triinu.followUps.1.question'), answer: t('a16.triinu.followUps.1.answer'), value: 'abi' },
        { question: t('a16.triinu.followUps.2.question'), answer: t('a16.triinu.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('a16.triinu.wrongReason'),
      onWrong: { listSize: -5, burnout: 3 },
      reply: { saatekiri: t('a16.triinu.reply.saatekiri'), kinnita: t('a16.triinu.reply.kinnita'), keeldu: t('a16.triinu.reply.keeldu') },
    },
    {
      id: 'alt16-leida',
      acute: true,
      alternateOf: 'd16-arvi',
      name: 'Leida Paluoja',
      look: LEIDA,
      wants: t('d16.arvi.wants'),
      lines: [
        { text: t('a16.leida.lines.0.text') },
        { text: t('a16.leida.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Leida Paluoja', sex: 'N', born: '1948-03-15', expires: '15.03.2029', photo: photoOf(LEIDA) }),
        rxRequest('Leida Paluoja', t('d16.arvi.drug'), t('d16.arvi.reason')),
      ],
      exam: {
        kraadiklaas: { result: t('a16.leida.exam.kraadiklaas.result'), fact: 'exam.temp' },
        vererohk: { result: t('a16.leida.exam.vererohk.result'), fact: 'exam.rr' },
        stetoskoop: { result: t('vaba.exam.lungs') },
      },
      correct: ['saatekiri'],
      referral: 'uuring',
      diagnosis: 'pohjus_tundmatu',
      followUps: [
        { question: t('a16.leida.followUps.0.question'), answer: t('a16.leida.followUps.0.answer'), value: 'abi' },
        { question: t('a16.leida.followUps.1.question'), answer: t('a16.leida.followUps.1.answer'), value: 'abi' },
        { question: t('a16.leida.followUps.2.question'), answer: t('a16.leida.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('a16.leida.wrongReason'),
      onWrong: { listSize: -5, burnout: 3 },
      reply: { saatekiri: t('a16.leida.reply.saatekiri'), kinnita: t('a16.leida.reply.kinnita'), keeldu: t('a16.leida.reply.keeldu') },
    },
    {
      id: 'alt16-getriin',
      acute: true,
      alternateOf: 'd16-arvi',
      name: 'Getriin Lindaru',
      look: GETRIIN,
      wants: t('d16.arvi.wants'),
      lines: [
        { text: t('a16.getriin.lines.0.text') },
        { text: t('a16.getriin.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Getriin Lindaru', sex: 'N', born: '2010-06-14', expires: '14.06.2030', photo: photoOf(GETRIIN) }),
        rxRequest('Getriin Lindaru', t('d16.arvi.drug'), t('d16.arvi.reason')),
      ],
      exam: {
        kraadiklaas: { result: t('a16.getriin.exam.kraadiklaas.result'), fact: 'exam.temp' },
        vererohk: { result: t('a16.getriin.exam.vererohk.result'), fact: 'exam.rr' },
        stetoskoop: { result: t('vaba.exam.lungs') },
      },
      correct: ['saatekiri'],
      referral: 'uuring',
      diagnosis: 'pohjus_tundmatu',
      followUps: [
        { question: t('a16.getriin.followUps.0.question'), answer: t('a16.getriin.followUps.0.answer'), value: 'abi' },
        { question: t('a16.getriin.followUps.1.question'), answer: t('a16.getriin.followUps.1.answer'), value: 'abi' },
        { question: t('a16.getriin.followUps.2.question'), answer: t('a16.getriin.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('a16.getriin.wrongReason'),
      onWrong: { listSize: -5, burnout: 3 },
      reply: { saatekiri: t('a16.getriin.reply.saatekiri'), kinnita: t('a16.getriin.reply.kinnita'), keeldu: t('a16.getriin.reply.keeldu') },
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
    {
      id: 'alt18-tanno',
      acute: false,
      alternateOf: 'd18-arvo',
      name: 'Tanno Kõrgesaar',
      look: TANNO,
      wants: t('d18.arvo.wants'),
      lines: [
        { text: t('a18.tanno.lines.0.text') },
        { text: t('a18.tanno.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Tanno Kõrgesaar', sex: 'M', born: '1974-08-27', expires: '05.12.2028', photo: photoOf(TANNO) }),
        { kind: 'avaldus', title: t('d18.arvo.documents.1.title'), fields: [{ label: t('d18.arvo.documents.1.fields.0.label'), value: 'Tanno Kõrgesaar', fact: 'avaldus.nimi' }, { label: t('d18.arvo.documents.1.fields.1.label'), value: t('d18.arvo.documents.1.fields.1.value'), fact: 'avaldus.relv' }, { label: t('d18.arvo.documents.1.fields.2.label'), value: t('d18.arvo.documents.1.fields.2.value'), fact: 'avaldus.krambid' }] },
      ],
      digilugu: [
        { date: '2019-03-11', text: t('a18.tanno.digilugu.0.text'), fact: 'dl.soltuvus' },
        { date: '2026-10-14', text: t('a18.tanno.digilugu.1.text') },
      ],
      exam: {
        nagemine: { result: t('a18.tanno.exam.nagemine.result'), fact: 'exam.nagemine' },
        vererohk: { result: t('a18.tanno.exam.vererohk.result') },
        kraadiklaas: { result: t('a18.tanno.exam.kraadiklaas.result') },
      },
      correct: ['kinnita'],
      followUps: [
        { question: t('a18.tanno.followUps.0.question'), answer: t('a18.tanno.followUps.0.answer'), value: 'abi' },
        { question: t('a18.tanno.followUps.1.question'), answer: t('a18.tanno.followUps.1.answer'), value: 'abi' },
        { question: t('a18.tanno.followUps.2.question'), answer: t('a18.tanno.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('a18.tanno.wrongReason'),
      onCorrect: { money: 15 },
      onWrong: { listSize: -5 },
      reply: { kinnita: t('a18.tanno.reply.kinnita'), keeldu: t('a18.tanno.reply.keeldu') },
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
    {
      id: 'alt20-kerttu',
      acute: false,
      alternateOf: 'd20-raul',
      name: 'Kerttu Haavasalu',
      look: KERTTU,
      wants: t('d20.raul.wants'),
      lines: [
        { text: t('a20.kerttu.lines.0.text') },
        { text: t('a20.kerttu.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Kerttu Haavasalu', sex: 'N', born: '1993-11-05', expires: '05.11.2030', photo: photoOf(KERTTU) }),
        { kind: 'avaldus', title: t('d20.raul.documents.1.title'), fields: [{ label: t('d20.raul.documents.1.fields.0.label'), value: 'Kerttu Haavasalu', fact: 'avaldus.nimi' }, { label: t('d20.raul.documents.1.fields.1.label'), value: t('a20.kerttu.gun'), fact: 'avaldus.relv' }, { label: t('d20.raul.documents.1.fields.2.label'), value: t('d20.raul.documents.1.fields.2.value'), fact: 'avaldus.krambid' }] },
      ],
      digilugu: [
        { date: '2024-10-06', text: t('a20.kerttu.digilugu.0.text'), fact: 'dl.psyyhika' },
        { date: '2026-11-12', text: t('a20.kerttu.digilugu.1.text') },
      ],
      exam: {
        nagemine: { result: t('a20.kerttu.exam.nagemine.result') },
        vererohk: { result: t('a20.kerttu.exam.vererohk.result') },
        kraadiklaas: { result: t('a20.kerttu.exam.kraadiklaas.result') },
      },
      correct: ['keeldu'],
      followUps: [
        { question: t('a20.kerttu.followUps.0.question'), answer: t('a20.kerttu.followUps.0.answer'), value: 'abi' },
        { question: t('a20.kerttu.followUps.1.question'), answer: t('a20.kerttu.followUps.1.answer'), value: 'abi' },
        { question: t('a20.kerttu.followUps.2.question'), answer: t('a20.kerttu.followUps.2.answer'), value: 'tühi' },
      ],
      ai: { text: t('a20.kerttu.ai'), stamp: 'keeldu' },
      wrongReason: t('a20.kerttu.wrongReason'),
      onCorrect: { money: 15 },
      onWrong: { auditRisk: 10 },
      reply: { keeldu: t('a20.kerttu.reply.keeldu') },
    },
    {
      id: 'alt20-albert',
      acute: true,
      alternateOf: 'd20-joonas',
      name: 'Albert Juurik',
      look: ALBERT,
      companion: t('a20.albert.companion'),
      wants: t('d20.joonas.wants'),
      lines: [
        { text: t('a20.albert.lines.0.text') },
        { text: t('a20.albert.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Albert Juurik', sex: 'M', born: '2025-11-20', expires: '10.12.2030', photo: photoOf(ALBERT) }),
        rxRequest('Albert Juurik', t('d20.joonas.drug'), t('d20.joonas.reason')),
      ],
      exam: {
        kraadiklaas: { result: t('a20.albert.exam.kraadiklaas.result'), fact: 'exam.temp' },
        spaatel: { result: t('a20.albert.exam.spaatel.result'), fact: 'exam.kurk' },
        stetoskoop: { result: t('vaba.exam.lungs') },
      },
      correct: ['kinnita'],
      followUps: [
        { question: t('a20.albert.followUps.0.question'), answer: t('a20.albert.followUps.0.answer'), value: 'abi' },
        { question: t('a20.albert.followUps.1.question'), answer: t('a20.albert.followUps.1.answer'), value: 'abi' },
        { question: t('a20.albert.followUps.2.question'), answer: t('a20.albert.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('a20.albert.wrongReason'),
      onCorrect: { listSize: 3 },
      onWrong: { listSize: -8, burnout: 4 },
      reply: { kinnita: t('a20.albert.reply.kinnita'), keeldu: t('a20.albert.reply.keeldu') },
    },
    {
      id: 'alt20-marii',
      acute: true,
      alternateOf: 'd20-joonas',
      name: 'Marii Truup',
      look: MARII,
      companion: t('a20.marii.companion'),
      wants: t('d20.joonas.wants'),
      lines: [
        { text: t('a20.marii.lines.0.text') },
        { text: t('a20.marii.lines.1.text'), byPatient: true },
      ],
      documents: [
        idCard({ name: 'Marii Truup', sex: 'N', born: '2019-09-04', expires: '04.09.2029', photo: photoOf(MARII) }),
        rxRequest('Marii Truup', t('d20.joonas.drug'), t('d20.joonas.reason')),
      ],
      digilugu: [
        { date: '2027-01-11', text: t('a20.marii.digilugu.0.text'), fact: 'dl.nou' },
      ],
      exam: {
        kraadiklaas: { result: t('a20.marii.exam.kraadiklaas.result'), fact: 'exam.temp' },
        spaatel: { result: t('a20.marii.exam.spaatel.result'), fact: 'exam.kurk' },
        stetoskoop: { result: t('vaba.exam.lungs') },
      },
      correct: ['kinnita'],
      followUps: [
        { question: t('a20.marii.followUps.0.question'), answer: t('a20.marii.followUps.0.answer'), value: 'abi' },
        { question: t('a20.marii.followUps.1.question'), answer: t('a20.marii.followUps.1.answer'), value: 'abi' },
        { question: t('a20.marii.followUps.2.question'), answer: t('a20.marii.followUps.2.answer'), value: 'tühi', byPatient: true },
      ],
      wrongReason: t('a20.marii.wrongReason'),
      onCorrect: { listSize: 3 },
      onWrong: { listSize: -8, burnout: 4 },
      reply: { kinnita: t('a20.marii.reply.kinnita'), keeldu: t('a20.marii.reply.keeldu') },
    },
  ],
};
