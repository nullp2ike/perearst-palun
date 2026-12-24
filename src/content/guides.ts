// Päris ravijuhendid (ravijuhend.ee), riigiasutuste ja haigla lehed ning seadused: mille järgi perearst päriselt otsustab. Pärast otsust näeb mängija linki
// patsiendi haiguse juhendile; õhtul on päeva juhendid koos ja käsiraamatus kõik, mida tema patsientidel vaja läks.
// Kõik lingid avanesid 22.12.2026. Juhendi uuendamisel muutub aadressis number: kontrolli enne lisamist (docs/GUIDES.md).
import { getLocale, t, type TKey } from '../i18n';
import type { DecisionRecord } from '../state/gameState';
import { CASE_NHS, DIAGNOSIS_NHS, GUIDE_NHS, LAW_EN, nhsLink, type NhsId, type SourceLink } from './englishLinks';
import type { Diagnosis, PatientCase } from './types';

const PATHS = {
  hingamis: 'tervishoiuvarav/juhendid-gp/32/sagedasemate-hingamis-ja-kuseteede-infektsioonide-ambulatoorne-diagnostika-ja-ravi',
  viirus: 'patsiendivarav/juhendid/287/age-hingamisteede-infektsioon',
  nahk: 'tervishoiuvarav/juhendid-gp/48/sagedasemate-naha-ja-pehmete-kudede-ning-seedetrakti-infektsioonide-ambulatoorne-diagnostika-ja-ravi',
  koht: 'patsiendivarav/juhendid/288/juhised-oksendamise-javoi-kohulahtisusega-kulgeva-ageda-haigestumise-korral',
  selg: 'tervishoiuvarav/juhendid/197/alaseljavalu-diagnostika-ja-ravi-esmatasandil',
  rohk: 'tervishoiuvarav/juhendid/280/taiskasvanute-korgvererohktove-kasitlus-esmatasandil-ajakohastatud',
  diabeet: 'tervishoiuvarav/juhendid/154/2-tuupi-diabeedi-diagnostika-ja-ravi',
  astma: 'tervishoiuvarav/juhendid/221/taiskasvanute-astma-kasitlus-esmatasandil',
  kok: 'tervishoiuvarav/juhendid/167/kroonilise-obstruktiivse-kopsuhaiguse-kasitlus',
  migreen: 'tervishoiuvarav/juhendid-gp/22/migreeni-esmane-diagnostika-ja-farmakoteraapia-taiskasvanutel',
  arevus: 'tervishoiuvarav/juhendid/220/generaliseerunud-arevushaire-ja-paanikahaire-agorafoobiaga-voi-ilma-kasitlus-perearstiabis',
  uni: 'tervishoiuvarav/juhendid/193/taiskasvanute-unehairete-esmane-diagnostika',
  malu: 'tervishoiuvarav/juhendid/202/alzheimeri-tove-diagnostika-ja-ravi',
  kaal: 'tervishoiuvarav/juhendid/277/ulekaalu-voi-rasvumisega-patsiendi-kasitlus-esmatasandil-ajakohastatud',
  sunnimark: 'tervishoiuvarav/juhendid-gp/35/healoomuliste-ja-ebaselge-loomusega-nahamoodustiste-kasitlus',
  kontroll: 'tervishoiuvarav/juhendid-gp/25/40-65-aastase-taiskasvanu-tervise-jalgimise-ja-haiguste-ennetamise-juhend',
  liiges: 'tervishoiuvarav/juhendid/180/poletikulise-liigeshaigusega-patsiendi-kasitlus-esmatasandil',
  taastus: 'tervishoiuvarav/juhendid-gp/44/sudamehaige-kompleksne-taastusravi',
  alkohol: 'tervishoiuvarav/juhendid/149/alkoholitarvitamise-hairega-patsiendi-kasitlus',
  virvendus: 'tervishoiuvarav/juhendid/263/kodade-virvendusarutmia-ravi-ja-kasitlusjuhend-ajakohastatud',
  sydapuudu: 'tervishoiuvarav/juhendid-gp/18/kroonilise-sudamepuudulikkusega-taiskasvanud-patsiendi-kasitlus-esmatasandil',
  // Ägeda insuldi kinnitatud juhendit ravijuhend.ee-s ei ole: Tervisekassa enda leht.
  insult: 'https://tervisekassa.ee/blogi/insult-nouab-kiirreageerimist',
  tubakas: 'tervishoiuvarav/juhendid/178/tubaka-voi-nikotiinitoodetest-loobumise-noustamine',
  luud: 'tervishoiuvarav/juhendid-gp/36/osteoporoosi-kasitlus-esmatasandil',
  // Haigused, millel kinnitatud ravijuhendit ei ole: riigiasutuse või haigla enda leht.
  infarkt: 'https://tervisekassa.ee/blogi/iga-infarkt-jatab-jalje-kogu-eluks',
  verevedeldi: 'patsiendivarav/juhendid/291/kodade-virvendusarutmiaga-kva-patsiendi-meelespea',
  ohatis: 'https://www.terviseamet.ee/nakkushaigused/vootohatis',
  raud: 'https://www.kliinikum.ee/patsiendiinfo-andmebaas/rauavaegusaneemia',
  kopsuvahk: 'https://www.kliinikum.ee/patsiendiinfo-andmebaas/kopsuvahk',
  sapikivid: 'https://www.kliinikum.ee/patsiendiinfo-andmebaas/sapipoie-eemaldamine',
  pimesool: 'https://www.kliinikum.ee/patsiendiinfo-andmebaas/pimesoole-eemaldamine',
  pearinglus: 'https://www.kliinikum.ee/patsiendiinfo-andmebaas/harjutused-pearingluse-korral',
  kilpnaare: 'https://www.kliinikum.ee/yhendlabor/kasiraamat/hormoonid-jm-immuunuuringud/kilpnaaret-stimuleeriv-hormoon-sp-tsh',
  pillid: 'https://seksuaaltervis.ee/rasestumisvastased-vahendid/pillid',
  ving: 'https://kodutuleohutuks.ee/mida-teha-kui-vingugaasiandur-hakkab-toole-2',
  // Tõendid: Riigi Teataja lühiaadress avab alati seaduse kehtiva sõnastuse õige paragrahvi juurest.
  juhiluba: 'https://www.riigiteataja.ee/akt/LS#para101',
  relvaluba: 'https://www.riigiteataja.ee/akt/RelvS#para35b1',
  toidukaitleja: 'https://www.riigiteataja.ee/akt/NETS#para13',
  sepsis: 'patsiendivarav/juhendid/264/sepsise-veremurgistuse-ohumargid',
} as const;

export type GuideId = keyof typeof PATHS;
export interface Guide {
  id: GuideId;
  label: string;
  url: string;
}

export const GUIDES = Object.fromEntries(
  (Object.keys(PATHS) as GuideId[]).map((id) => [id, { id, label: t(`guide.${id}` as TKey), url: PATHS[id].startsWith('https://') ? PATHS[id] : `https://ravijuhend.ee/${PATHS[id]}` }]),
) as Record<GuideId, Guide>;

/** Juhend, mis sobib igale selle diagnoosiga patsiendile. Teistel diagnoosidel ühist lehte ei ole. */
const BY_DIAGNOSIS: Partial<Record<Diagnosis, GuideId>> = { viirus: 'viirus', gripp: 'viirus', kopsupoletik: 'hingamis', angiin: 'hingamis', kriis: 'rohk', infarkt: 'infarkt', arevus: 'arevus' };

/** Patsiendid, kelle haigus ei selgu diagnoosist (tõendid, retseptid, keeldumised, uued haigused). */
export const CASE_GUIDES: Record<string, GuideId[]> = {
  'd1-helju': ['viirus'], 'd1-kadri': ['viirus'], 'd1-malle': ['viirus'], 'd1-peeter': ['viirus'], 'd1-toomas': ['koht'],
  'd2-endel': ['selg'], 'd2-hilda': ['rohk'], 'd2-karl': ['selg'], 'd2-liisa': ['kaal'], 'd2-marko': ['migreen'], 'd2-oliver': ['selg'], 'd2-renate': ['viirus'], 'd2-sander': ['viirus'], 'alt2-kaisa': ['viirus'],
  'd4-endel-abi': ['selg'], 'd4-endel-uuesti': ['selg'], 'd4-jaanus-a': ['selg'],
  'd5-lisete-hooldus': ['hingamis'], 'd5-siiri': ['viirus'],
  'd6-elve': ['uni'], 'd6-igor': ['selg'], 'd6-raivo': ['selg'], 'd6-tiiu': ['kontroll'], 'd6-ulo': ['rohk'],
  'd7-meeli': ['kontroll'], 'd7-asko': ['rohk', 'juhiluba'], 'd7-kevin': ['selg'], 'd7-heino': ['juhiluba'], 'd7-margus': ['juhiluba'], 'd7-sandra': ['juhiluba'], 'alt7-terje': ['juhiluba'], 'alt7-loreida': ['juhiluba'],
  'd8-asta': ['rohk'], 'd8-ene': ['diabeet'], 'd8-gerda': ['selg'], 'd8-priit': ['uni'], 'alt8-aivo': ['rohk'], 'd8-vilma': ['pearinglus'],
  'd9-andres': ['diabeet'], 'd9-salme': ['rohk'], 'd9-urmas': ['taastus'], 'd9-heiki': ['juhiluba'],
  'd10-moonika': ['migreen'], 'd10-ylar': ['kontroll'], 'd10-hilda': ['taastus'], 'd10-eha': ['kopsuvahk'],
  'd11-sulo': ['tubakas'], 'd11-aime': ['rohk'], 'd11-allan': ['kontroll'], 'd11-jyri': ['viirus'], 'd11-silver': ['koht'], 'alt11-merilin': ['viirus'], 'd11-merike': ['sapikivid'],
  'd12-leili': ['virvendus'], 'd12-andres': ['diabeet'], 'd12-kaja': ['diabeet'], 'd12-siim': ['astma'], 'alt12-agu': ['virvendus'],
  'd13-leo': ['rohk'], 'd13-viive': ['nahk'], 'd13-eda': ['kilpnaare'], 'alt13-rait': ['koht'], 'd13-gunnar': ['kontroll'],
  'd14-milvi': ['rohk'], 'd14-raido': ['sunnimark'],
  'd15-ragnar': ['selg'], 'd15-kaie': ['rohk'], 'd15-triin': ['astma'], 'd15-jaak': ['juhiluba'], 'd15-eda': ['kilpnaare'], 'd15-ursula': ['diabeet'],
  'd16-ahti': ['virvendus'], 'd16-arvi': ['hingamis'], 'd16-helin': ['hingamis'], 'd16-kerli': ['viirus'], 'd16-peep': ['viirus'], 'd16-rando': ['viirus'], 'alt16-ardo': ['viirus'], 'd16-ines': ['kilpnaare'], 'alt16-triinu': ['hingamis'], 'alt16-leida': ['hingamis'], 'alt16-getriin': ['hingamis'], 'd16-eliise': ['tubakas'],
  'd17-koit': ['uni'], 'd17-kristiina': ['hingamis'], 'd17-maret': ['astma'], 'd17-raido': ['sunnimark'], 'd17-sulev': ['nahk'], 'alt17-elif': ['hingamis'],
  'd18-teele': ['tubakas'], 'd18-alar': ['liiges'], 'd18-enno': ['migreen'], 'd18-emma': ['hingamis'], 'd18-kalev': ['alkohol', 'relvaluba'], 'd18-arvo': ['relvaluba'], 'd18-hannes': ['relvaluba'], 'd18-reet': ['relvaluba'], 'alt18-reet': ['relvaluba'], 'alt18-tanno': ['alkohol', 'relvaluba'],
  'd19-aare': ['uni'], 'd19-elmar': ['diabeet'], 'd19-heldur': ['rohk'], 'd19-irja': ['uni'], 'd19-tonu': ['uni'], 'd19-viljar': ['rohk'], 'd19-veiko': ['ohatis'], 'd19-kuldar': ['pimesool'],
  'd20-rita': ['nahk'], 'd20-eve': ['viirus'], 'd20-joonas': ['hingamis'], 'd20-lotte': ['sepsis'], 'd20-raul': ['relvaluba'], 'alt20-kerttu': ['relvaluba'], 'alt20-albert': ['hingamis'], 'alt20-marii': ['hingamis'], 'd20-heiti': ['ohatis'],
  'd21-enn': ['kok', 'viirus'], 'd21-margus': ['viirus'], 'd21-toomas': ['viirus'], 'alt21-annely': ['viirus'], 'd21-elfriide': ['ohatis'], 'd21-uno': ['raud'], 'd21-madli': ['raud'],
  'd22-liivika': ['luud'], 'd22-viivi': ['luud'], 'd22-urmet': ['hingamis'], 'd22-malle': ['viirus'], 'alt22-endrik': ['luud'],
  'd23-ervin': ['sydapuudu'], 'd23-onne': ['sydapuudu'], 'd23-maret': ['astma', 'viirus'], 'd23-piia': ['viirus'], 'd23-siim': ['viirus'], 'alt23-joosep': ['viirus'], 'd23-jaanika': ['pillid'], 'd23-birgit': ['pillid'], 'd23-jaan': ['ving'], 'alt23-diana': ['pillid'], 'alt23-tauri': ['liiges'],
  'd13-moonika-tagasi': ['migreen'], 'd15-silver-tagasi': ['koht'], 'd19-tiina-tagasi': ['hingamis'], 'd20-koit-tagasi': ['uni'], 'd24-uno-tagasi': ['raud'], 'd25-urmet-tagasi': ['hingamis'], 'd27-helmut-tagasi': ['sepsis'],
  'd24-helmut': ['nahk'], 'd24-helle': ['juhiluba', 'rohk'], 'd24-sigrid': ['koht'], 'd24-ylo': ['rohk'], 'alt24-kart': ['juhiluba'], 'd24-andres': ['relvaluba'],
  'd25-olavi': ['kok'], 'd25-evely': ['hingamis'], 'd25-lembit': ['uni'], 'alt25-anette': ['koht'], 'd25-patrik': ['sepsis'],
  'd26-aita': ['liiges'], 'd26-egon': ['kontroll'], 'd26-urmas': ['taastus'], 'd26-lisandra': ['tubakas'],
  'd27-meinhard': ['nahk'], 'd27-mairi': ['nahk'], 'd27-anneli': ['koht', 'toidukaitleja'], 'd27-raimo': ['nahk', 'toidukaitleja'], 'd27-sander': ['koht', 'toidukaitleja'], 'd27-oliver': ['toidukaitleja'], 'd27-gretel': ['toidukaitleja'], 'd27-egle': ['toidukaitleja'], 'alt27-liisa': ['toidukaitleja'], 'd27-evald': ['malu'],
  'd28-harri': ['insult'], 'd28-rudolf': ['virvendus'], 'd28-endel': ['selg'], 'd28-helmi': ['malu'], 'd28-tiia': ['kaal'], 'd28-toivo': ['verevedeldi'], 'd28-valter': ['viirus'], 'alt28-heino': ['selg'], 'd28-kersti': ['toidukaitleja'], 'alt28-lan': ['toidukaitleja'], 'd28-hilja': ['verevedeldi'], 'alt28-guido': ['diabeet'],
  'd29-silja': ['astma'], 'd29-janar': ['sunnimark'], 'd29-tarvo': ['selg'], 'd29-peeter': ['verevedeldi'],
  'd30-priidik': ['astma'], 'd30-edgar': ['selg'], 'd30-raivo': ['rohk'],
};

/** Selle patsiendi haiguse juhendid. Tühi: usaldusväärset lehte pole või ei ole jutt haigusest ega tõendist. */
export function guidesFor(c: Pick<PatientCase, 'id' | 'diagnosis'>): Guide[] {
  const own = CASE_GUIDES[c.id] ?? (c.diagnosis && BY_DIAGNOSIS[c.diagnosis] ? [BY_DIAGNOSIS[c.diagnosis]!] : []);
  return own.map((id) => GUIDES[id]);
}

/** Patsiendi haigusele vastavad NHS-i lehed: täpne haigus enne juhendi üldist teemat. */
export function nhsFor(c: Pick<PatientCase, 'id' | 'diagnosis'>, guide: GuideId): NhsId[] {
  const general = GUIDE_NHS[guide];
  if (LAW_EN[guide]) return [];
  if (CASE_NHS[c.id]) return [CASE_NHS[c.id]];
  const dx = c.diagnosis && BY_DIAGNOSIS[c.diagnosis] === guide ? DIAGNOSIS_NHS[c.diagnosis] : undefined;
  return dx ? [dx] : general;
}

/** Lingid mängija keeles. Inglise keeles NHS-i leht ja selle kõrval Eesti allikas; seadusel ametlik tõlge. */
export function guideLinks(guide: Guide, nhs: NhsId[]): SourceLink[] {
  if (getLocale() !== 'en') return [guide];
  const law = LAW_EN[guide.id];
  if (law) return [{ url: law, label: guide.label }];
  return [...nhs.map(nhsLink), { url: guide.url, label: t('guide.inEstonian', { label: guide.label }) }];
}

/** Ühe patsiendi lingid, iga aadress üks kord. */
export function caseLinks(c: Pick<PatientCase, 'id' | 'diagnosis'>): SourceLink[] {
  const all = guidesFor(c).flatMap((g) => guideLinks(g, nhsFor(c, g.id)));
  return all.filter((l, i) => all.findIndex((x) => x.url === l.url) === i);
}

/** Juhendid ja patsiendid, kelle juures neid vaja läks, otsuste järjekorras. `day` puudub: kogu mäng. */
export function guidesMet(history: DecisionRecord[], find: (id: string) => PatientCase | undefined, day?: number): { guide: Guide; names: string[]; nhs: NhsId[] }[] {
  const out = new Map<GuideId, { guide: Guide; names: string[]; nhs: NhsId[] }>();
  for (const h of history) {
    if (day !== undefined && h.day !== day) continue;
    if (h.interrupted) continue; // otsust ei jõutud teha
    const c = find(h.caseId);
    for (const guide of c ? guidesFor(c) : []) {
      const row = out.get(guide.id) ?? { guide, names: [], nhs: [] };
      const name = c!.name.split(' ')[0];
      if (!row.names.includes(name)) row.names.push(name);
      for (const x of nhsFor(c!, guide.id)) if (!row.nhs.includes(x)) row.nhs.push(x);
      out.set(guide.id, row);
    }
  }
  return [...out.values()];
}
