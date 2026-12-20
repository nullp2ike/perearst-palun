// Varupatsiendid, päevad 21–29. Igaüks asendab mõnes mängus sama päeva kõrvaltegelast (`alternateOf`).
import { t } from '../../i18n';
import { HAIR, SKIN } from '../../art/patient';
import { idCard, photoOf, sickNote } from '../helpers';
import { makeIdCode } from '../../rules/idCode';
import { FLU_POSITIVE } from '../reference';
import type { Document, Look, PatientCase } from '../types';

const ANNELY: Look = { sex: 'N', age: 'kesk', skin: SKIN.roosa, hair: HAIR.blond, hairStyle: 'nutt', shirt: '#3f88c5', pale: true };
const TAAVI: Look = { sex: 'M', age: 'noor', skin: SKIN.hele, hair: HAIR.pruun, hairStyle: 'salk', shirt: '#6a4c93', pale: true };
const JOOSEP: Look = { sex: 'M', age: 'noor', skin: SKIN.roosa, hair: HAIR.punane, hairStyle: 'luhike', shirt: '#44633f', beard: true };
const KART: Look = { sex: 'N', age: 'noor', skin: SKIN.keskmine, hair: HAIR.must, hairStyle: 'pikk', shirt: '#d1495b' };
const OLIVER: Look = { sex: 'M', age: 'noor', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'luhike', shirt: '#00798c', pale: true };
const ILMAR: Look = { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'luhike', shirt: '#8d6a9f', pale: true, glasses: true };
const LIISA: Look = { sex: 'N', age: 'kesk', skin: SKIN.hele, hair: HAIR.pruun, hairStyle: 'nutt', shirt: '#edae49' };
const HEINO: Look = { sex: 'M', age: 'vana', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'kiilas', shirt: '#5c4d3c' };
const GRETE: Look = { sex: 'N', age: 'noor', skin: SKIN.hele, hair: HAIR.punane, hairStyle: 'pikk', shirt: '#2a9d8f', glasses: true };

/** Tervisekassa nimistu päring (nagu päeva originaalidel): patsient on MegaKliiniku nimistus. */
function listQuery(name: string, code: string, since: string): Document {
  return {
    kind: 'muu',
    title: t('alt.list.title'),
    fields: [
      { label: t('alt.list.patient'), value: name, fact: 'avaldus.nimi' },
      { label: t('alt.list.code'), value: code, fact: 'avaldus.kood' },
      { label: t('alt.list.doctor'), value: t('alt.list.doctorValue'), fact: 'nimistu.arst' },
      { label: t('alt.list.since'), value: since },
    ],
  };
}

export const LATE: Record<number, PatientCase[]> = {
  21: [
    {
      id: 'alt21-annely',
      alternateOf: 'd21-margus',
      name: 'Annely Pruul',
      look: ANNELY,
      wants: t('a21.annely.wants'),
      lines: [{ text: t('a21.annely.lines.0.text') }, { text: t('a21.annely.lines.1.text') }],
      documents: [
        idCard({ name: 'Annely Pruul', sex: 'N', born: '1985-08-19', expires: '19.08.2030', photo: photoOf(ANNELY) }),
        {
          kind: 'retsept',
          title: t('a21.annely.documents.1.title'),
          fields: [
            { label: t('a21.annely.documents.1.fields.0.label'), value: 'Annely Pruul', fact: 'avaldus.nimi' },
            { label: t('a21.annely.documents.1.fields.1.label'), value: t('a21.annely.documents.1.fields.1.value'), fact: 'retsept.ravim' },
            { label: t('a21.annely.documents.1.fields.2.label'), value: t('a21.annely.documents.1.fields.2.value') },
          ],
        },
      ],
      digilugu: [{ date: '2025-05-14', text: t('a21.annely.digilugu.0.text') }],
      exam: {
        kraadiklaas: { result: t('a21.annely.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('a21.annely.exam.stetoskoop.result') },
        vererohk: { result: t('a21.annely.exam.vererohk.result') },
        kiirtest: FLU_POSITIVE,
      },
      correct: ['keeldu'],
      followUps: [
        { question: t('a21.annely.followUps.0.question'), answer: t('a21.annely.followUps.0.answer'), value: 'tühi' },
        { question: t('a21.annely.followUps.1.question'), answer: t('a21.annely.followUps.1.answer'), value: 'abi' },
        { question: t('a21.annely.followUps.2.question'), answer: t('a21.annely.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('a21.annely.wrongReason'),
      onWrong: { auditRisk: 6 },
      reply: { keeldu: t('a21.annely.reply.keeldu') },
    },
  ],
  22: [
    {
      id: 'alt22-taavi',
      alternateOf: 'd22-anu',
      name: 'Taavi Leis',
      look: TAAVI,
      wants: t('a22.taavi.wants'),
      lines: [{ text: t('a22.taavi.lines.0.text') }, { text: t('a22.taavi.lines.1.text') }],
      documents: [
        idCard({ name: 'Taavi Leis', sex: 'M', born: '1994-01-23', expires: '23.01.2031', photo: photoOf(TAAVI) }),
        sickNote('Taavi Leis', t('a22.taavi.documents.1.reason'), 5),
      ],
      exam: {
        kraadiklaas: { result: t('a22.taavi.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('a22.taavi.exam.stetoskoop.result') },
        pulsoks: { result: t('a22.taavi.exam.pulsoks.result'), fact: 'exam.spo2' },
        kiirtest: FLU_POSITIVE,
      },
      correct: ['kinnita'],
      diagnosis: 'viirus',
      followUps: [
        { question: t('a22.taavi.followUps.0.question'), answer: t('a22.taavi.followUps.0.answer'), value: 'abi' },
        { question: t('a22.taavi.followUps.1.question'), answer: t('a22.taavi.followUps.1.answer'), value: 'tühi' },
        { question: t('a22.taavi.followUps.2.question'), answer: t('a22.taavi.followUps.2.answer'), value: 'halb', effects: { listSize: -5 } },
      ],
      wrongReason: t('a22.taavi.wrongReason'),
      onWrong: { listSize: -5, burnout: 3 },
      reply: { kinnita: t('a22.taavi.reply.kinnita'), keeldu: t('a22.taavi.reply.keeldu') },
    },
  ],
  23: [
    {
      id: 'alt23-joosep',
      alternateOf: 'd23-piia',
      name: 'Mihkel Tuul',
      look: JOOSEP,
      wants: t('a23.joosep.wants'),
      lines: [{ text: t('a23.joosep.lines.0.text') }, { text: t('a23.joosep.lines.1.text') }],
      documents: [
        idCard({ name: 'Mihkel Tuul', sex: 'M', born: '1997-10-06', expires: '06.10.2031', photo: photoOf(JOOSEP) }),
        sickNote('Mihkel Tuul', t('a23.joosep.documents.1.reason'), 7),
      ],
      digilugu: [{ date: '2027-01-13', text: t('a23.joosep.digilugu.0.text') }],
      exam: {
        kraadiklaas: { result: t('a23.joosep.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('a23.joosep.exam.stetoskoop.result') },
        pulsoks: { result: t('a23.joosep.exam.pulsoks.result'), fact: 'exam.spo2' },
      },
      correct: ['keeldu'],
      followUps: [
        { question: t('a23.joosep.followUps.0.question'), answer: t('a23.joosep.followUps.0.answer'), value: 'abi' },
        { question: t('a23.joosep.followUps.1.question'), answer: t('a23.joosep.followUps.1.answer'), value: 'tühi' },
        { question: t('a23.joosep.followUps.2.question'), answer: t('a23.joosep.followUps.2.answer'), value: 'halb', effects: { burnout: 2 } },
      ],
      wrongReason: t('a23.joosep.wrongReason'),
      onWrong: { auditRisk: 8 },
      reply: { keeldu: t('a23.joosep.reply.keeldu') },
    },
  ],
  24: [
    {
      id: 'alt24-kart',
      alternateOf: 'd24-andres',
      name: 'Getter Saarepera',
      look: KART,
      wants: t('a24.kart.wants'),
      lines: [{ text: t('a24.kart.lines.0.text') }, { text: t('a24.kart.lines.1.text') }],
      documents: [
        idCard({ name: 'Getter Saarepera', sex: 'N', born: '1999-12-12', expires: '12.12.2029', photo: photoOf(KART) }),
        {
          kind: 'avaldus',
          title: t('a24.kart.documents.1.title'),
          fields: [
            { label: t('a24.kart.documents.1.fields.0.label'), value: 'Getter Saarepera', fact: 'avaldus.nimi' },
            { label: t('a24.kart.documents.1.fields.1.label'), value: t('a24.kart.documents.1.fields.1.value'), fact: 'toend.kategooria' },
          ],
        },
        listQuery('Getter Saarepera', makeIdCode('N', '1999-12-12', 271), '07.01.2027'),
      ],
      exam: {
        nagemine: { result: t('a24.kart.exam.nagemine.result') },
        vererohk: { result: t('a24.kart.exam.vererohk.result') },
        pulsoks: { result: t('a24.kart.exam.pulsoks.result') },
      },
      correct: ['keeldu'],
      followUps: [
        { question: t('a24.kart.followUps.0.question'), answer: t('a24.kart.followUps.0.answer'), value: 'tühi' },
        { question: t('a24.kart.followUps.1.question'), answer: t('a24.kart.followUps.1.answer'), value: 'abi' },
        { question: t('a24.kart.followUps.2.question'), answer: t('a24.kart.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('a24.kart.wrongReason'),
      onWrong: { auditRisk: 6 },
      reply: { keeldu: t('a24.kart.reply.keeldu') },
    },
  ],
  25: [
    {
      id: 'alt25-oliver',
      alternateOf: 'd25-maarja',
      name: 'Hendrik Ulp',
      look: OLIVER,
      wants: t('a25.oliver.wants'),
      lines: [{ text: t('a25.oliver.lines.0.text') }, { text: t('a25.oliver.lines.1.text') }],
      documents: [
        idCard({ name: 'Hendrik Ulp', sex: 'M', born: '1992-03-09', expires: '09.03.2032', photo: photoOf(OLIVER) }),
        sickNote('Hendrik Ulp', t('a25.oliver.documents.1.reason'), 5),
        listQuery('Hendrik Ulp', makeIdCode('M', '1992-03-09', 271), '10.01.2027'),
      ],
      exam: {
        kraadiklaas: { result: t('a25.oliver.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('a25.oliver.exam.stetoskoop.result') },
        pulsoks: { result: t('a25.oliver.exam.pulsoks.result'), fact: 'exam.spo2' },
        kiirtest: FLU_POSITIVE,
      },
      correct: ['kinnita'],
      diagnosis: 'viirus',
      followUps: [
        { question: t('a25.oliver.followUps.0.question'), answer: t('a25.oliver.followUps.0.answer'), value: 'abi' },
        { question: t('a25.oliver.followUps.1.question'), answer: t('a25.oliver.followUps.1.answer'), value: 'tühi' },
        { question: t('a25.oliver.followUps.2.question'), answer: t('a25.oliver.followUps.2.answer'), value: 'halb', effects: { listSize: -5 } },
      ],
      wrongReason: t('a25.oliver.wrongReason'),
      onWrong: { listSize: -5, burnout: 3 },
      reply: { kinnita: t('a25.oliver.reply.kinnita'), keeldu: t('a25.oliver.reply.keeldu') },
    },
  ],
  26: [
    {
      id: 'alt26-ilmar',
      alternateOf: 'd26-ingrid',
      name: 'Ilmar Ruut',
      look: ILMAR,
      wants: t('a26.ilmar.wants'),
      lines: [{ text: t('a26.ilmar.lines.0.text') }, { text: t('a26.ilmar.lines.1.text') }],
      documents: [
        idCard({ name: 'Ilmar Ruut', sex: 'M', born: '1969-05-28', expires: '28.05.2029', photo: photoOf(ILMAR) }),
        sickNote('Ilmar Ruut', t('a26.ilmar.documents.1.reason'), 5),
      ],
      exam: {
        kraadiklaas: { result: t('a26.ilmar.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('a26.ilmar.exam.stetoskoop.result') },
        pulsoks: { result: t('a26.ilmar.exam.pulsoks.result'), fact: 'exam.spo2' },
        kiirtest: FLU_POSITIVE,
      },
      correct: ['kinnita'],
      diagnosis: 'viirus',
      followUps: [
        { question: t('a26.ilmar.followUps.0.question'), answer: t('a26.ilmar.followUps.0.answer'), value: 'abi' },
        { question: t('a26.ilmar.followUps.1.question'), answer: t('a26.ilmar.followUps.1.answer'), value: 'tühi' },
        { question: t('a26.ilmar.followUps.2.question'), answer: t('a26.ilmar.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('a26.ilmar.wrongReason'),
      onWrong: { listSize: -5, burnout: 3 },
      reply: { kinnita: t('a26.ilmar.reply.kinnita'), keeldu: t('a26.ilmar.reply.keeldu') },
    },
  ],
  27: [
    {
      id: 'alt27-liisa',
      alternateOf: 'd27-raimo',
      name: 'Marika Pärnoja',
      look: LIISA,
      wants: t('a27.liisa.wants'),
      lines: [
        { text: t('a27.liisa.lines.0.text') },
        { text: t('a27.liisa.lines.1.text'), fact: 'liisa.kohuviirus', factLabel: t('a27.liisa.lines.1.factLabel') },
      ],
      documents: [
        idCard({ name: 'Marika Pärnoja', sex: 'N', born: '1977-07-15', expires: '15.07.2030', photo: photoOf(LIISA) }),
        {
          kind: 'avaldus',
          title: t('a27.liisa.documents.1.title'),
          fields: [
            { label: t('a27.liisa.documents.1.fields.0.label'), value: 'Marika Pärnoja', fact: 'avaldus.nimi' },
            { label: t('a27.liisa.documents.1.fields.1.label'), value: t('a27.liisa.documents.1.fields.1.value'), fact: 'avaldus.too' },
            { label: t('a27.liisa.documents.1.fields.2.label'), value: t('a27.liisa.documents.1.fields.2.value'), fact: 'avaldus.kohulahtisus' },
          ],
        },
      ],
      exam: {
        kraadiklaas: { result: t('a27.liisa.exam.kraadiklaas.result'), fact: 'exam.temp' },
        vererohk: { result: t('a27.liisa.exam.vererohk.result') },
      },
      discrepancies: [
        { facts: ['liisa.kohuviirus', 'avaldus.kohulahtisus'], question: t('a27.liisa.discrepancies.0.question'), answer: t('a27.liisa.discrepancies.0.answer') },
      ],
      correct: ['keeldu'],
      followUps: [
        { question: t('a27.liisa.followUps.0.question'), answer: t('a27.liisa.followUps.0.answer'), value: 'abi' },
        { question: t('a27.liisa.followUps.1.question'), answer: t('a27.liisa.followUps.1.answer'), value: 'tühi' },
        { question: t('a27.liisa.followUps.2.question'), answer: t('a27.liisa.followUps.2.answer'), value: 'halb', effects: { burnout: 2 } },
      ],
      wrongReason: t('a27.liisa.wrongReason'),
      onCorrect: { money: 15 },
      onWrong: { auditRisk: 10 },
      reply: { keeldu: t('a27.liisa.reply.keeldu') },
    },
  ],
  28: [
    {
      id: 'alt28-heino',
      alternateOf: 'd28-hilja',
      name: 'Valdur Pung',
      look: HEINO,
      wants: t('a28.heino.wants'),
      lines: [{ text: t('a28.heino.lines.0.text') }, { text: t('a28.heino.lines.1.text') }],
      documents: [
        idCard({ name: 'Valdur Pung', sex: 'M', born: '1952-09-14', expires: '14.09.2028', photo: photoOf(HEINO) }),
        {
          kind: 'retsept',
          title: t('a28.heino.documents.1.title'),
          fields: [
            { label: t('a28.heino.documents.1.fields.0.label'), value: 'Valdur Pung', fact: 'avaldus.nimi' },
            { label: t('a28.heino.documents.1.fields.1.label'), value: t('a28.heino.documents.1.fields.1.value'), fact: 'retsept.ravim' },
            { label: t('a28.heino.documents.1.fields.2.label'), value: t('a28.heino.documents.1.fields.2.value') },
            { label: t('a28.heino.documents.1.fields.3.label'), value: t('a28.heino.documents.1.fields.3.value') },
          ],
        },
      ],
      digilugu: [
        { date: '2026-10-07', text: t('a28.heino.digilugu.0.text'), fact: 'dl.zopiklon' },
        { date: '2026-12-29', text: t('a28.heino.digilugu.1.text') },
      ],
      exam: {
        vererohk: { result: t('a28.heino.exam.vererohk.result') },
        kraadiklaas: { result: t('a28.heino.exam.kraadiklaas.result') },
      },
      correct: ['keeldu'],
      followUps: [
        { question: t('a28.heino.followUps.0.question'), answer: t('a28.heino.followUps.0.answer'), value: 'abi' },
        { question: t('a28.heino.followUps.1.question'), answer: t('a28.heino.followUps.1.answer'), value: 'tühi' },
        { question: t('a28.heino.followUps.2.question'), answer: t('a28.heino.followUps.2.answer'), value: 'tühi' },
      ],
      ai: { text: t('a28.heino.ai'), stamp: 'keeldu' },
      wrongReason: t('a28.heino.wrongReason'),
      onWrong: { auditRisk: 10, listSize: -5 },
      reply: { keeldu: t('a28.heino.reply.keeldu') },
    },
  ],
  29: [
    {
      id: 'alt29-grete',
      alternateOf: 'd29-janar',
      name: 'Kirke Toomsalu',
      look: GRETE,
      wants: t('a29.grete.wants'),
      lines: [{ text: t('a29.grete.lines.0.text') }, { text: t('a29.grete.lines.1.text') }],
      documents: [
        idCard({ name: 'Kirke Toomsalu', sex: 'N', born: '1998-02-26', expires: '26.02.2032', photo: photoOf(GRETE) }),
        {
          kind: 'saatekiri_soov',
          title: t('a29.grete.documents.1.title'),
          fields: [
            { label: t('a29.grete.documents.1.fields.0.label'), value: 'Kirke Toomsalu', fact: 'avaldus.nimi' },
            { label: t('a29.grete.documents.1.fields.1.label'), value: t('a29.grete.documents.1.fields.1.value'), fact: 'saatekiri.eriarst' },
            { label: t('a29.grete.documents.1.fields.2.label'), value: t('a29.grete.documents.1.fields.2.value') },
          ],
        },
      ],
      exam: {
        kraadiklaas: { result: t('a29.grete.exam.kraadiklaas.result') },
        vererohk: { result: t('a29.grete.exam.vererohk.result') },
      },
      correct: ['keeldu'],
      followUps: [
        { question: t('a29.grete.followUps.0.question'), answer: t('a29.grete.followUps.0.answer'), value: 'abi' },
        { question: t('a29.grete.followUps.1.question'), answer: t('a29.grete.followUps.1.answer'), value: 'tühi' },
        { question: t('a29.grete.followUps.2.question'), answer: t('a29.grete.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('a29.grete.wrongReason'),
      onWrong: { auditRisk: 4 },
      reply: { keeldu: t('a29.grete.reply.keeldu') },
    },
  ],
};
