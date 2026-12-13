import { HAIR, SKIN } from '../art/patient';
import type { Look } from './types';
import { HILDA } from './days/day02';

export interface FateOutcome {
  /** Kõik lipud peavad olema seatud. Esimene sobiv võidab. */
  when: string[];
  text: string;
  tone: 'good' | 'bad' | 'neutral';
}

export interface Fate {
  who: string;
  look: Look;
  outcomes: FateOutcome[];
}

/** „Mis neist sai?" — kuvatakse lõpus nende kohta, kellega kohtusid. */
export const FATES: Fate[] = [
  {
    who: 'Hilda Tamm',
    look: HILDA,
    outcomes: [
      { when: ['hilda_suri'], tone: 'bad', text: 'Hilda Tamm suri reede õhtul kodus. Moosipurk jäi su kabineti aknalauale. Helju ei tule enam raamatukogu juttudega.' },
      { when: ['hilda_paastetud'], tone: 'neutral', text: 'Hilda pääses napilt: kiirabi jõudis õigel ajal ja kardioloog pani talle stendi. „Oleks võinud ju varem," ütles kardioloog. Hilda ei kurtnud. Hilda ei kurda kunagi.' },
      { when: ['hilda_suunatud', 'hilda_solvatud'], tone: 'neutral', text: 'Hilda sai lõpuks saatekirja ja oma rohud tagasi. Kardioloog leidis ahenenud pärgarteri. Kaks rohuta päeva ei läinud talle odavalt maksma, aga ta elab.' },
      { when: ['hilda_suunatud'], tone: 'good', text: 'Hilda kardioloogi aeg tuli neli kuud hiljem. Leiti ahenenud pärgarter, pandi stent. Ta toob sulle igal kuul moosi. Sa ei jõua seda kõike ära süüa.' },
    ],
  },
  {
    who: 'Endel Mets',
    look: { sex: 'M', age: 'vana', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'salk', shirt: '#2f3e58', beard: true },
    outcomes: [
      { when: ['endel_spiraal'], tone: 'bad', text: 'Endel Mets leiti jaanuaris oma korterist. Tema kõrvalt leiti retseptipakend sinu nimega. Terviseamet alustas menetlust.' },
      { when: ['endel_ravile'], tone: 'good', text: 'Endel läbis valukliiniku ja sõltuvusravi. Kevadel hakkas ta ülikoolis noori kirurge juhendama. Esimeses loengus rääkis ta valust. Mitte selle lõikamisest, vaid selle elamisest.' },
      { when: ['endel_hylatud'], tone: 'bad', text: 'Endel palus abi ja sai eitava vastuse. Ta leidis uue arsti Tartus, siis veel ühe Võrus. Digilugu täitub retseptidega.' },
      { when: ['endel_teine_ei', 'endel_vastamisi'], tone: 'neutral', text: 'Pärast teist keeldumist ja otsest küsimust EMO kohta Endel kadus. Märtsis tuli kiri: „Olen kliinikus. Te ütlesite kaks korda ei. Teine kord oli õige."' },
      { when: ['endel_teine_ei'], tone: 'neutral', text: 'Teisel korral sa keeldusid, kuid ei küsinud, mis juhtus. Endel kolis linna. Sa ei tea, kuidas tal läheb.' },
      { when: ['endel_keelatud'], tone: 'neutral', text: 'Endel lahkus vihasena ega tulnud tagasi. Maie ütleb, et teda nähti apteegi juures Tartus.' },
    ],
  },
  {
    who: 'Jaanus Põder',
    look: { sex: 'M', age: 'kesk', skin: SKIN.keskmine, hair: HAIR.pruun, hairStyle: 'luhike', shirt: '#e8a33d', hat: '#d9632b' },
    outcomes: [
      { when: ['jaanus_teine_leht', 'altkaemaks_angerjas'], tone: 'bad', text: 'Jaanus rääkis külapoes, et „uue doktori juurest saab lehe angerja eest". Tervisekassa audit leidis kaks põhjendamatut lehte ja ühe kalalõhna.' },
      { when: ['jaanus_teine_leht'], tone: 'neutral', text: 'Jaanus sai kaks lehte järjest ja jäi tööle. Ehitusfirma juht hakkas imestama, miks just tema töötajad nii tihti haiged on.' },
      { when: ['jaanus_aidatud'], tone: 'good', text: 'Jaanuse ema paranes ja Jaanus jäi tööle. Teist korda ta enam lehte ei küsinud. Kevadel parandas ta tasuta su praksise katuse.' },
      { when: ['jaanus_b_ravitud'], tone: 'good', text: 'Jaanus andis MegaApteegi sisememo ajakirjanikule. Teda vallandati jälle. Nüüd töötab ta kohaliku ehitusühistu juures ja ütleb sulle tänaval tere.' },
      { when: ['jaanus_keelatud'], tone: 'bad', text: 'Jaanus kaotas töö ja kolis Soome ehitustele. Ema jäi üksi külla.' },
    ],
  },
  {
    who: 'Kevin Raud',
    look: { sex: 'M', age: 'noor', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'salk', shirt: '#c43b3b' },
    outcomes: [
      { when: ['kevin_leht2'], tone: 'bad', text: 'Kevini postitus #tänudoktor läks viraalseks. Oligarhi ajaleht kirjutas: „Väikepraksise arst jagab haiguslehti nagu festivalipaela." Tervisekassa helistas.' },
      { when: ['kevin_umbusk'], tone: 'bad', text: 'Seekord oli Kevin päriselt haige ja sa ei mõõtnud. Ta põdes gripi läbi tööl ja nakatas pool kontorit. „Poiss, kes hüüdis hunti" — aga hunt tuli.' },
      { when: ['kevin_ravitud'], tone: 'good', text: 'Kevin oli päriselt haige ja sa mõõtsid, selle asemel et teda mineviku pärast hukka mõista. Ta ei ole sulle enam kordagi valetanud.' },
      { when: ['kevin_lopuks_ei'], tone: 'neutral', text: 'Teine leht jäi saamata. Kevin kustutas oma #tänudoktor postituse. Peaaegu.' },
      { when: ['kevin_keelatud'], tone: 'neutral', text: 'Kevin läks Riiga ilma leheta ja võttis puhkusepäeva. Täiesti võimalik oli see algusest peale.' },
      { when: ['kevin_leht'], tone: 'neutral', text: 'Kevin käis Riias kontserdil, sinu allkirjaga haiguslehe ajal.' },
    ],
  },
  {
    who: 'Ants Kägu',
    look: { sex: 'M', age: 'vana', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'luhike', shirt: '#5b6e3a', beard: true, hat: '#3b4a2a' },
    outcomes: [
      { when: ['ants_kopsud_ravimata'], tone: 'bad', text: 'Ants viidi lõpuks naabri traktoriga otse haiglasse. Kopsupõletik oli nii raske, et ta veetis jõulud intensiivis. Lehmad müüdi.' },
      { when: ['ants_kopsud_ravitud'], tone: 'neutral', text: 'Ravimata gripp läks kopsupõletikuks, aga röntgen ja antibiootikumid aitasid. Ants on terve. Naaber võlgneb talle nüüd vähem.' },
      { when: ['ants_ravitud'], tone: 'good', text: 'Ants jäi seitsmeks päevaks koju, naaber lüpsis. Jõulude ajal tõi Ants sulle kolm liitrit piima ja ütles, et see on „ametlik tasu".' },
      { when: ['ants_haige'], tone: 'bad', text: 'Ants läks palavikuga tagasi lauta. Sa ei tea, mis temast sai. Keegi ei tea. Ants ei helista kunagi.' },
    ],
  },
  {
    who: 'Urmas Kivi',
    look: { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'kiilas', shirt: '#7a3b2e', beard: true },
    outcomes: [
      { when: ['urmas_suri'], tone: 'bad', text: 'Urmas palus üht päeva lehte. Ta suri samal õhtul kodus diivanil. Tema naine kirjutas Tervisekassale kaebuse.' },
      { when: ['urmas_paastetud'], tone: 'good', text: 'Urmas Kivi elab. Ta alustas lõpuks kolesteroolirohuga ja kõnnib iga päev viis kilomeetrit. „Tüli tegemine päästis mu elu," ütleb ta.' },
    ],
  },
  {
    who: 'Rene Sepp',
    look: { sex: 'M', age: 'kesk', skin: SKIN.keskmine, hair: HAIR.must, hairStyle: 'luhike', shirt: '#2e8b9a' },
    outcomes: [
      { when: ['rene_tagantjarele'], tone: 'bad', text: 'Rene tagantjärele haigusleht ja Tenerife pildid jõudsid Tervisekassasse. Tööandja nõudis haigushüvitise tagasi, Tervisekassa küsis sinult seletuskirja. Rene küsib nüüd, kas saaks ka jaanuari eest.' },
      { when: ['rene_keelatud', 'rene_tenerife'], tone: 'good', text: 'Rene võttis kolm päeva palgata puhkust ja tunnistas ülemusele Tenerife üles. Ülemus naeris ja andis järgmiseks reisiks soovituse: „Osta tühistamiskindlustus."' },
      { when: ['rene_keelatud'], tone: 'neutral', text: 'Rene vormistas eelmise nädala palgata puhkuseks. Päevitus kulus maha, ülemuse kahtlus mitte.' },
    ],
  },
  {
    who: 'Oliver Raudsepp',
    look: { sex: 'M', age: 'noor', skin: SKIN.hele, hair: HAIR.punane, hairStyle: 'salk', shirt: '#5a3f8a' },
    outcomes: [
      { when: ['oliver_leht'], tone: 'bad', text: 'Oliver jättis kontrolltöö vahele. Järgmisel nädalal tuli su vastuvõtule viis koolipoissi „seljavaluga". Kõik olid 19.' },
      { when: ['oliver_keelatud'], tone: 'good', text: 'Oliver tegi murdarvude kontrolltöö ära. Sai „4". Ta ei ütle seda kunagi, aga ta on uhke.' },
    ],
  },
];

export function resolveFates(flags: string[]): { fate: Fate; outcome: FateOutcome }[] {
  const out: { fate: Fate; outcome: FateOutcome }[] = [];
  for (const fate of FATES) {
    const outcome = fate.outcomes.find((o) => o.when.every((f) => flags.includes(f)));
    if (outcome) out.push({ fate, outcome });
  }
  return out;
}
