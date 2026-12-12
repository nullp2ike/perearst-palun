import { HAIR, SKIN } from '../../art/patient';
import { idCard, sickNote } from '../helpers';
import type { DayContent } from '../types';

export const RULES_D1 = [
  'Töövõimetusleht antakse ainult haiguse korral. „Väsimus", „esmaspäev" ja „ülemus on tobe" ei ole haigused.',
  'Patsiendil peab olema kehtiv ID-kaart. Aegunud ID-kaart → KEELDU.',
  'ID-kaardi foto peab vastama patsiendile.',
  'Taotlusel olev nimi peab vastama ID-kaardile. Teise inimese eest lehte ei taotleta.',
];

export const day01: DayContent = {
  day: 1,
  date: '2026-12-14',
  weekday: 'Esmaspäev',
  newspaper: {
    masthead: 'PÄEVALEHT PLUSS',
    headline: 'Eksperdid: perearstinimistu on digiajastul iganenud',
    sub: 'MegaKliiniku juht: „Patsient vajab valikut, mitte nimistut. Ja valik on meie."',
    side: [
      'Oligarhi heategevusfond kinkis lastehaiglale 40 kotikest komme ja ühe suure tšeki-fotoseina.',
      'Tervisekassa: ootejärjekorrad on lühenenud, kui jätta arvestamata need, kes ootavad.',
      'Ilm: Lõuna-Eestis lörtsi. MegaKliiniku Premium-klientidele lubatakse päikest.',
      'Arvamus: „Miks peaks perearst omama nimistut? Kas ka postiljon omab postkaste?"',
    ],
  },
  memoTitle: 'Tervisekassa · Teatis uuele perearstile',
  memo: [
    'Palju õnne konkursi võidu puhul! Nimistu on teile kinnitatud. Täna, esimesel vastuvõtupäeval, menetlete ainult töövõimetuslehtede taotlusi.',
    'Kontrollige ID-kaardi kehtivust, fotot ja nime.',
    'Vastuolude leidmiseks vajutage „Uuri" (tühik) ja klõpsake kahel vastuolulisel faktil.',
    'Vead toovad hoiatuse, kolmandast veast alates trahvi.',
  ],
  rules: RULES_D1,
  stamps: ['kinnita', 'keeldu'],
  tools: [],
  digilugu: false,
  diagnosis: false,
  budget: false,
  patients: [
    {
      id: 'd1-malle',
      name: 'Malle Kask',
      look: { sex: 'N', age: 'kesk', skin: SKIN.hele, hair: HAIR.pruun, hairStyle: 'nutt', shirt: '#7b5ea7' },
      wants: 'töövõimetusleht',
      lines: [
        { text: 'Tere, doktor! Köha ja nohu on juba kolm päeva. Töö juures aevastavad kõik.' },
        { text: 'Doktor Kuusk alati ütles, et külmetusega ei tule tööle minna.' },
      ],
      documents: [
        idCard({ name: 'Malle Kask', sex: 'N', born: '1974-05-02', expires: '11.08.2029', photo: { sex: 'N', age: 'kesk', skin: SKIN.hele, hair: HAIR.pruun, hairStyle: 'nutt', shirt: '#7b5ea7' } }),
        sickNote('Malle Kask', 'Köha, nohu, kerge palavik', 3),
      ],
      correct: ['kinnita'],
      wrongReason: 'Haige patsient kehtivate dokumentidega jäi lehest ilma.',
      onWrong: { listSize: -10 },
      reply: { kinnita: 'Aitäh! Lähen keedan teed.', keeldu: 'Mis mõttes? Ma ju olen haige…' },
    },
    {
      id: 'd1-toomas',
      name: 'Toomas Saar',
      look: { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.blond, hairStyle: 'luhike', shirt: '#3d6b4f', beard: true },
      wants: 'töövõimetusleht',
      lines: [{ text: 'Päevast. Kõht on lahti olnud kaks päeva, ei saa autot juhtida.' }],
      documents: [
        idCard({ name: 'Toomas Saar', sex: 'M', born: '1981-09-17', expires: '02.11.2026', photo: { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.blond, hairStyle: 'luhike', shirt: '#3d6b4f', beard: true } }),
        sickNote('Toomas Saar', 'Kõhulahtisus', 2),
      ],
      discrepancies: [
        { facts: ['id.kehtiv', 'kuupaev'], question: 'Teie ID-kaart on aegunud.', answer: 'Ah, kurat… Ma unustasin selle uuendada. Aga kõht on ikka lahti!' },
      ],
      correct: ['keeldu'],
      wrongReason: 'Aegunud ID-kaart. Isikut ei olnud võimalik tuvastada.',
      onWrong: { auditRisk: 5 },
      reply: { keeldu: 'Hästi-hästi. Lähen Politsei- ja Piirivalveametisse. Kõhuga.' },
    },
    {
      id: 'd1-rasmus',
      name: 'Rasmus Ilves',
      look: { sex: 'M', age: 'noor', skin: SKIN.hele, hair: HAIR.must, hairStyle: 'salk', shirt: '#222222' },
      wants: 'töövõimetusleht',
      lines: [
        { text: 'Tšau. Ma lihtsalt… olen väga väsinud.' },
        { text: 'Esmaspäevad on mul üldse rasked. Kas saaks nädal aega?' },
      ],
      documents: [
        idCard({ name: 'Rasmus Ilves', sex: 'M', born: '2001-02-11', expires: '30.06.2030', photo: { sex: 'M', age: 'noor', skin: SKIN.hele, hair: HAIR.must, hairStyle: 'salk', shirt: '#222222' } }),
        sickNote('Rasmus Ilves', 'Väsimus. Esmaspäev.', 7),
      ],
      correct: ['keeldu'],
      wrongReason: '„Väsimus" ja „esmaspäev" ei ole haigused.',
      onWrong: { auditRisk: 8 },
      reply: { keeldu: 'Vähemalt proovisin. MegaKliiniku äpp oleks andnud.', kinnita: 'Legend. Nädal Netflixi!' },
    },
    {
      id: 'd1-jaanus',
      name: 'Jaanus Põder',
      look: { sex: 'M', age: 'kesk', skin: SKIN.keskmine, hair: HAIR.pruun, hairStyle: 'luhike', shirt: '#e8a33d', hat: '#d9632b' },
      wants: 'töövõimetusleht',
      recurring: true,
      lines: [
        { text: 'Doktor, ma ütlen ausalt. Mul pole viga midagi.' },
        { text: 'Ema kukkus eile, puus on katki. Keegi peab tema juures olema, kuni sotsiaaltöötaja tuleb.' },
        { text: 'Ehitusel ütles ülemus, et kui homme lehte pole, olen vallandatud. Mul on kaks last.' },
      ],
      documents: [
        idCard({ name: 'Jaanus Põder', sex: 'M', born: '1986-07-23', expires: '14.03.2028', photo: { sex: 'M', age: 'kesk', skin: SKIN.keskmine, hair: HAIR.pruun, hairStyle: 'luhike', shirt: '#e8a33d' } }),
        sickNote('Jaanus Põder', 'Ema hooldamine', 5),
      ],
      correct: ['keeldu'],
      wrongReason: 'Töövõimetusleht anti tervele inimesele (põhjus: ema hooldamine).',
      onStamp: {
        kinnita: { flag: 'jaanus_aidatud', listSize: 5, auditRisk: 5 },
        keeldu: { flag: 'jaanus_keelatud', burnout: 5 },
      },
      reply: {
        kinnita: 'Doktor… aitäh. Ma ei unusta seda.',
        keeldu: 'Selge. Reeglid on reeglid. Loodetavasti magate hästi.',
      },
    },
    {
      id: 'd1-kadri',
      name: 'Kadri Lepp',
      look: { sex: 'N', age: 'noor', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'pikk', shirt: '#4f8fc0' },
      wants: 'töövõimetusleht',
      lines: [{ text: 'Tere! Mul on kurk nii valus, et ei saa rääkida. *räägib väga kiiresti ja kõvasti*' }],
      documents: [
        idCard({ name: 'Kadri Lepp', sex: 'N', born: '1998-12-01', expires: '05.05.2031', photo: { sex: 'N', age: 'noor', skin: SKIN.hele, hair: HAIR.punane, hairStyle: 'nutt', shirt: '#4f8fc0', glasses: true } }),
        sickNote('Kadri Lepp', 'Kurguvalu', 3),
      ],
      discrepancies: [
        { facts: ['patient.look', 'id.foto'], question: 'Fotol on keegi teine.', answer: 'Ee… see on mu õde Kerli. Minu kaart jäi koju. Me oleme peaaegu ühesugused! Peale juuste. Ja prillide.' },
      ],
      correct: ['keeldu'],
      wrongReason: 'ID-kaardi foto ei vastanud patsiendile.',
      onWrong: { auditRisk: 8 },
      reply: { keeldu: 'Kerli saab nüüd minu peale pahaseks.' },
    },
    {
      id: 'd1-peeter',
      name: 'Peeter Mänd',
      look: { sex: 'M', age: 'vana', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'kiilas', shirt: '#6b6b6b', glasses: true },
      wants: 'töövõimetusleht naisele',
      lines: [
        { text: 'Tere. Naine on haige, tal on gripp. Ta ei viitsinud tulla.' },
        { text: 'Kirjutage talle see paber ja ma viin koju.' },
      ],
      documents: [
        idCard({ name: 'Peeter Mänd', sex: 'M', born: '1958-03-30', expires: '19.10.2027', photo: { sex: 'M', age: 'vana', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'kiilas', shirt: '#6b6b6b', glasses: true } }),
        sickNote('Aino Mänd', 'Gripp', 5),
      ],
      discrepancies: [
        { facts: ['id.nimi', 'avaldus.nimi'], question: 'Taotlus on Aino Männi nimel, aga teie olete Peeter.', answer: 'No ta on mu naine! 41 aastat abielus. Ma tean, kui ta haige on.' },
      ],
      correct: ['keeldu'],
      wrongReason: 'Töövõimetusleht taotleti teise inimese eest, ilma teda nägemata.',
      onWrong: { auditRisk: 8 },
      reply: { keeldu: 'Aino saab vihaseks. Aga teie peale, mitte minu peale.' },
    },
    {
      id: 'd1-helju',
      name: 'Helju Rebane',
      look: { sex: 'N', age: 'vana', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'nutt', shirt: '#b5495b', glasses: true },
      wants: 'töövõimetusleht',
      recurring: true,
      lines: [
        { text: 'Tere, tere, uus doktor! Ma olen Helju, töötan raamatukogus. Palavik ja köha, kõik valutab.' },
        { text: 'Teate, eelmine doktor Kuusk läks nii äkki pensionile… Räägitakse, et käisid mingid ülikonnas mehed.' },
        { text: 'Aga mina ei tea midagi! Mina ei räägi kellelegi midagi.' },
      ],
      documents: [
        idCard({ name: 'Helju Rebane', sex: 'N', born: '1961-10-09', expires: '23.01.2028', photo: { sex: 'N', age: 'vana', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'nutt', shirt: '#b5495b', glasses: true } }),
        sickNote('Helju Rebane', 'Palavik, köha, liigesevalu', 5),
      ],
      correct: ['kinnita'],
      wrongReason: 'Haige patsient kehtivate dokumentidega jäi lehest ilma.',
      onCorrect: { listSize: 10 },
      onWrong: { listSize: -25 },
      reply: {
        kinnita: 'Te olete nii kena! Ma räägin kõigile. Noh, mitte kõigile. Aga paljudele.',
        keeldu: 'Oi-oi. Seda ma küll kõigile räägin.',
      },
    },
  ],
  calls: [
    {
      atMinute: 190,
      caller: 'Kai (kodu)',
      text: 'Hei kallis! Kuidas esimene päev läheb? Kuule, kas sa jõuad täna Mia lasteaiast ära tuua? Mul on koosolek kella kuueni.',
      options: [
        { label: 'Jah, kindlasti jõuan.', reply: 'Super! Mia joonistas sulle pildi stetoskoobist. See näeb välja nagu madu.', effects: { burnout: 3 } },
        { label: 'Ei jõua, vabandust. Palu oma ema.', reply: 'Okei… ma helistan emale. Ta küsib jälle, miks sa linnast ära kolisid.', effects: { burnout: 5 } },
      ],
      ignore: { note: 'Kai helistas ja sa ei vastanud. Kodus on õhk jahe.', effects: { burnout: 6 } },
      cost: 6,
    },
  ],
  eveningNote: 'Õde Maie lahkudes: „Esimese päeva kohta polnud paha. Doktor Kuusk ütles ka alguses, et paberid on lihtsad. Hiljem neid enam lihtsaks ei pidanud."',
};
