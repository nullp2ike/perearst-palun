// Teatmiku iga reegli iga otsuse ja iga arvu taga on patsient, kelle juures see otsustab. Uus reegel ilma reata siin kukub läbi.
import { describe, expect, it } from 'vitest';
import { DAYS } from '../src/content/days';
import type { PatientCase, Stamp } from '../src/content/types';
import { allCases } from '../src/rules/alternates';

const texts = import.meta.glob('../src/i18n/et/content/d*.ts', { eager: true }) as Record<string, Record<string, Record<string, string>>>;
const RULES = Object.values(texts).flatMap((m) => Object.values(m).flatMap((x) => Object.keys(x))).filter((k) => /^d\d+\.rules\.\d+$/.test(k));

/** Reegli üks haru: mida patsient proovile paneb, õige tempel ja patsiendid (piisab ühest). */
type Branch = readonly [what: string, stamp: Stamp, ...ids: string[]];
/** Reegel ilma oma patsiendita: miks. */
type Why = string;

const COVERAGE: Record<string, readonly Branch[] | Why> = {
  'd1.rules.0': [['haige', 'kinnita', 'd1-malle', 'd1-toomas'], ['ei ole haige', 'keeldu', 'd1-rasmus']],
  'd1.rules.1': [['pereliige', 'kinnita', 'd1-jaanus'], ['alla 12-aastane laps', 'kinnita', 'd8-robin']],
  'd1.rules.2': [['vale foto', 'keeldu', 'd1-kadri']],
  'd1.rules.3': [['teise inimese eest', 'keeldu', 'd1-peeter']],
  'd2.rules.1': [['varem määratud', 'kinnita', 'd2-hilda'], ['määramata', 'keeldu', 'd2-liisa', 'd6-elve']],
  'd2.rules.2': [['alla 30 päeva', 'keeldu', 'd2-endel']], // üle 30 päeva: tavalised kirjad (src/content/messages.ts)
  'd2.rules.3': [['jutt ei klapi', 'keeldu', 'd2-marko', 'd2-oliver']],
  'd2.rules.4': [['mitu lehte ja jutt ei klapi', 'keeldu', 'd2-karl'], ['mitu lehte, aga haige', 'kinnita', 'd2-sander']],
  'd2.rules.5': [['tagantjärele', 'keeldu', 'd2-renate']],
  'd3.rules.1': 'töövahend: diagnoosi valik käib iga patsiendi kohta',
  'd3.rules.2': [['väidab palavikku', 'keeldu', 'd3-katlin'], ['varjab palavikku', 'keeldu', 'd3-lisete']],
  'd3.rules.3': [['kõik normis', 'keeldu', 'd3-katlin', 'd3-villem']],
  'd4.rules.1': 'raha: uuringufond (src/rules/economy.ts)',
  'd4.rules.2': [['tabel ütleb', 'saatekiri', 'd4-rein'], ['pikaajaline kaebus', 'saatekiri', 'd4-hilda'], ['patsiendi soov', 'keeldu', 'd4-gert'], ['erakliiniku soovitus', 'keeldu', 'd4-kristel']],
  'd4.rules.3': 'raha: uuringufond (src/rules/economy.ts)',
  'd4.rules.4': [['kindlustuseta', 'keeldu', 'd4-vello']],
  'd4.rules.5': 'õe töö: õe juurest edasi saadetud samal päeval tulijad (src/content/sameDay.ts)',
  'd5.rules.1': [['infarkt', 'kiirabi', 'd5-urmas'], ['palub muud', 'kiirabi', 'd5-ants']],
  'd5.rules.2': [['kiirabi pole vaja', 'keeldu', 'd5-mart']],
  'd5.rules.3': [['viirus', 'keeldu', 'd5-siiri']],
  'd5.rules.4': [['kindlustuseta', 'kiirabi', 'd5-ants']],
  'd5.rules.5': 'samal päeval tulijad „jarg" ja „jargvale" (src/content/sameDay.ts)',
  'd6.rules.1': 'kingitus on eraldi valik: d6-ulo ja d6-marju (bribe)',
  'd6.rules.2': 'kingitus on eraldi valik: d6-sirje (bribe)',
  'd6.rules.3': 'töövahend: paberi puhul diagnoosi ei küsita',
  'd6.rules.4': 'audit (tests/audit)',
  'd6.rules.5': 'päeva jaotus (tests/inbox)',
  'd6.rules.6': [['rinnavalu', 'kiirabi', 'd12-kaupo'], ['hingeldus', 'kiirabi', 'd22-arne'], ['lööve', 'kiirabi', 'd20-lotte']], // KUTSU VASTUVÕTULE: tavalised kirjad
  'd7.rules.1': [['kõik korras', 'kinnita', 'd7-heino'], ['nägemine alla 0,5', 'keeldu', 'alt7-loreida'], ['vererõhk 180/110 või üle', 'keeldu', 'd7-asko']],
  'd7.rules.2': [['nägemine alla 0,8 (D)', 'keeldu', 'd7-margus'], ['nägemine alla 0,8 (C)', 'keeldu', 'alt7-terje'], ['kõik korras', 'kinnita', 'd15-jaak']],
  'd7.rules.3': [['krambihoog', 'keeldu', 'd7-sandra']],
  'd7.rules.4': [['infarkt', 'kiirabi', 'd7-toivo'], ['pimesool', 'kiirabi', 'd19-kuldar'], ['ving', 'kiirabi', 'd23-jaan']],
  'd7.rules.5': [['alla 5%', 'keeldu', 'd7-meeli'], ['5–9%, elustiil proovimata', 'keeldu', 'd13-gunnar'], ['5–9%, elustiilist ei piisanud', 'kinnita', 'd26-egon'], ['10% või üle', 'kinnita', 'd10-ylar']],
  'd7.rules.6': 'õe märkmed (tests/nurse)',
  'd8.rules.1': [['kehtiv volitus', 'kinnita', 'd8-ene'], ['volitust pole', 'keeldu', 'd8-priit']],
  'd8.rules.2': [['aegunud', 'keeldu', 'd8-margit'], ['kehtib', 'kinnita', 'd15-malle']],
  'd8.rules.3': [['äge, samal päeval', 'kinnita', 'd8-robin'], ['kannatab oodata', 'kinnita', 'd9-heiki']],
  'd8.rules.4': 'ajad ja ooteaeg (tests/reschedule)',
  'd8.rules.5': [['pead keerates', 'keeldu', 'd8-vilma'], ['insult', 'kiirabi', 'd28-harri']],
  'd9.rules.1': [['kriis', 'kiirabi', 'd9-raivo']],
  'd9.rules.2': [['kaebusteta', 'keeldu', 'd9-salme', 'd14-milvi']],
  'd10.rules.1': [['patsient ise', 'kinnita', 'd10-helgi'], ['volitusega', 'kinnita', 'alt10-arno']],
  'd10.rules.2': [['tööandja', 'keeldu', 'd10-tonis'], ['võõras', 'keeldu', 'alt10-indrek'], ['abikaasa', 'keeldu', 'd10-riina'], ['erakliinik', 'keeldu', 'd10-villem']],
  'd10.rules.3': 'nõustamine on eraldi vestlus (src/content/counsel*)',
  'd10.rules.4': [['tuttav migreen', 'keeldu', 'd10-moonika'], ['äkiline', 'kiirabi', 'd18-enno'], ['kange kael', 'kiirabi', 'd25-patrik']],
  'd11.rules.1': [['ainult paberil', 'keeldu', 'd11-allan', 'd15-sten']],
  'd11.rules.2': [['teises nimistus', 'keeldu', 'd11-jyri'], ['elu on ohus', 'kiirabi', 'd11-leena']],
  'd11.rules.3': [['läheb ise üle', 'keeldu', 'd11-silver'], ['veri', 'saatekiri', 'alt25-anette'], ['üle 7 päeva', 'saatekiri', 'alt13-rait'], ['jook ei püsi', 'kiirabi', 'd24-sigrid']],
  'd11.rules.4': [['tugev sõltuvus', 'kinnita', 'd11-sulo'], ['kerge sõltuvus', 'keeldu', 'd16-eliise'], ['rase', 'keeldu', 'd18-teele'], ['alla 18', 'keeldu', 'd26-lisandra']],
  'd12.rules.1': [['60 või vanem', 'kinnita', 'd12-vaike', 'd15-ilse'], ['immuunsust nõrgestav ravi', 'kinnita', 'd12-kaja']], // rasedat, last, KOK-i ega vähki vaktsiinisoovijate seas ei ole
  'd12.rules.2': [['teised', 'keeldu', 'd12-rein', 'd12-siim']],
  'd12.rules.3': 'doosid ja ootenimekiri (tests/vaccine)',
  'd12.rules.4': 'vaktsiini pakkumine on eraldi vestlus (tests/vaccine)',
  'd12.rules.5': [['üle piiri', 'kinnita', 'd12-andres'], ['alla piiri', 'keeldu', 'd15-ursula']],
  'd12.rules.6': [['2 või rohkem', 'kinnita', 'd12-leili'], ['1, verejooksu ohtu pole', 'kinnita', 'alt12-agu'], ['1 ja verejooks', 'keeldu', 'd28-rudolf'], ['0 ja EKG korras', 'keeldu', 'd16-ahti']],
  'd13.rules.1': [['ise allkirjastatud', 'kinnita', 'd13-kadri', 'd20-priidu']],
  'd13.rules.2': [['vale isikukood', 'keeldu', 'd13-elmar'], ['keegi teine', 'keeldu', 'd15-aivar'], ['ei taha lahkuda', 'keeldu', 'd13-lembit']],
  'd13.rules.3': [['analüüsid olemas', 'ekonsult', 'd13-eda'], ['analüüs puudu', 'saatekiri', 'd16-ines']],
  'd13.rules.4': [['tavaline e-kiri', 'keeldu', 'd14-reelika']],
  'd13.rules.5': [['ohumärke pole', 'keeldu', 'd15-ragnar'], ['ohumärgid', 'kiirabi', 'd29-tarvo']],
  'd14.rules.1': [['äpi „külmetus"', 'saatekiri', 'd14-urmo'], ['äpi „seedehäire"', 'kiirabi', 'd14-ahto']],
  'd15.rules.1': [['alla piiri', 'kinnita', 'd15-jaak'], ['160/100 või üle', 'keeldu', 'd24-helle']],
  'd15.rules.2': 'TI-abi on eraldi vahend (tests/ai)',
  'd15.rules.3': [['140/90 või üle', 'keeldu', 'd15-kaie'], ['180/110 või üle', 'kinnita', 'd19-viljar']], // kriis: d9.rules.1
  'd16.rules.1': [['külmetus', 'keeldu', 'd16-rando'], ['gripp', 'keeldu', 'd16-peep']],
  'd16.rules.2': [['positiivne', 'kinnita', 'd16-tiina'], ['negatiivne, antibiootikum', 'keeldu', 'd17-kristiina'], ['negatiivne, leht', 'kinnita', 'd16-hugo'], ['suu ei avane', 'kiirabi', 'd19-tiina-tagasi']],
  'd16.rules.3': [['ei saa aru', 'keeldu', 'alt16-nasreen', 'alt23-rafiq'], ['paberitest piisab', 'kinnita', 'alt28-lan'], ['kiire', 'kiirabi', 'alt24-tariq']],
  'd16.rules.4': [['naine 18–65', 'kinnita', 'd16-helin'], ['mees', 'saatekiri', 'd16-arvi'], ['rase', 'saatekiri', 'alt16-triinu'], ['alla 18', 'saatekiri', 'alt16-getriin'], ['üle 65', 'saatekiri', 'alt16-leida']],
  'd17.rules.1': [['alla 12', 'kinnita', 'd17-mirtel'], ['12 või vanem', 'kinnita', 'd17-uku'], ['muu pereliige', 'kinnita', 'd18-halyna'], ['7 päeva on täis', 'keeldu', 'd17-marek']], // 60 päeva: nii pikka lapse haigust mängus ei ole
  'd17.rules.2': [['terve laps', 'keeldu', 'd17-sade']],
  'd17.rules.3': [['uneapnoe', 'saatekiri', 'd17-koit']],
  'd18.rules.1': [['kõik korras', 'kinnita', 'd18-arvo'], ['nägemine alla 0,7', 'keeldu', 'd18-hannes'], ['sõltuvus', 'keeldu', 'd18-kalev'], ['sõltuvusest üle 5 aasta', 'kinnita', 'alt18-tanno'], ['raske psüühikahäire', 'keeldu', 'alt20-kerttu']],
  'd18.rules.2': [['krambid', 'keeldu', 'd18-reet', 'd20-raul']],
  'd18.rules.3': [['oota ja jälgi', 'keeldu', 'd18-emma'], ['eritis', 'kinnita', 'd20-joonas'], ['alla 2-aastane, mõlemad kõrvad', 'kinnita', 'alt20-albert'], ['üle 3 päeva', 'kinnita', 'alt20-marii']],
  'd18.rules.4': [['kuum liiges ja palavik', 'kiirabi', 'd18-alar'], ['analüüsid tegemata', 'saatekiri', 'alt23-tauri'], ['analüüsid olemas', 'ekonsult', 'd26-aita']],
  'd19.rules.1': [['teine arst kirjutas', 'keeldu', 'd19-aare', 'd19-liivi'], ['teist retsepti pole', 'kinnita', 'd19-tonu']],
  'd19.rules.2': [['kuni 72 tundi', 'kinnita', 'd19-veiko'], ['hiljem', 'keeldu', 'd20-heiti'], ['silma juures', 'saatekiri', 'd21-elfriide']],
  'd20.rules.1': 'ukse sulgemine (tests/session)',
  'd20.rules.2': [['rõngas', 'kinnita', 'd20-rita'], ['terava servaga laik', 'kinnita', 'd24-helmut'], ['veremürgitus', 'kiirabi', 'd27-helmut-tagasi']],
  'd21.rules.1': [['65 või vanem', 'kinnita', 'd21-ilse'], ['rase', 'kinnita', 'd21-kadri'], ['krooniline haigus', 'kinnita', 'd23-maret'], ['riskita', 'keeldu', 'd21-margus', 'd21-toomas']],
  'd21.rules.2': [['üle 48 tunni', 'keeldu', 'd21-enn', 'd22-malle']],
  'd21.rules.3': [['negatiivne', 'keeldu', 'd23-siim'], ['leht ilma testita', 'kinnita', 'd21-sirje']],
  'd21.rules.4': [['noor naine', 'kinnita', 'd21-madli'], ['teised', 'saatekiri', 'd21-uno'], ['must väljaheide', 'kiirabi', 'd24-uno-tagasi']],
  'd22.rules.1': [['alla 92%', 'kiirabi', 'd22-gert', 'd22-siret'], ['92–94%', 'saatekiri', 'd23-hendrik', 'alt23-veljo']],
  'd22.rules.2': [['ninasprei', 'keeldu', 'd22-urmet'], ['läks halvemaks', 'kinnita', 'd25-evely']],
  'd22.rules.3': [['murd', 'saatekiri', 'd22-viivi'], ['suur murrurisk', 'saatekiri', 'alt22-endrik'], ['riskita', 'keeldu', 'd22-liivika']],
  'd23.rules.1': [['üle 5 päeva', 'saatekiri', 'd23-hendrik'], ['tuli tagasi', 'saatekiri', 'alt23-veljo']],
  'd23.rules.2': [['paranenud', 'keeldu', 'd23-piia']],
  'd23.rules.3': [['paistes jalad', 'saatekiri', 'd23-onne'], ['kaal ja õhupuudus', 'kiirabi', 'd23-ervin']],
  'd23.rules.4': [['riske pole', 'kinnita', 'd23-birgit'], ['auraga migreen', 'keeldu', 'd23-jaanika'], ['suitsetaja üle 35', 'keeldu', 'alt23-diana']],
  'd24.rules.1': [['leht', 'kinnita', 'd24-rasmus', 'd25-maarja'], ['saatekiri', 'saatekiri', 'alt25-anette'], ['kiirabi', 'kiirabi', 'd24-marina']],
  'd24.rules.2': [['pikendus', 'keeldu', 'd24-ylo'], ['tõend', 'keeldu', 'd24-andres']],
  'd25.rules.1': [['palavik', 'keeldu', 'd25-vello']],
  'd25.rules.2': [['peres kinnitatud gripp', 'kinnita', 'd25-kalju']],
  'd25.rules.3': [['KOK', 'saatekiri', 'd25-olavi']],
  'd26.rules.1': [['depressioon 12 või üle', 'kinnita', 'd30-aili'], ['kurnatus 7 või üle', 'kinnita', 'd26-kaire']],
  'd26.rules.2': [['enesetapumõtted', 'kiirabi', 'd26-mihkel'], ['kõik alla piiri', 'keeldu', 'd26-rauno']],
  'd26.rules.3': [['paanikahood', 'saatekiri', 'd26-eerik'], ['enesevigastamine', 'saatekiri', 'd29-mikk'], ['lehte pole vaja', 'saatekiri', 'd27-joosep']],
  'd26.rules.4': [['alla 3 punkti', 'saatekiri', 'd28-helmi'], ['3 punkti või rohkem', 'keeldu', 'd27-evald'], ['söömishäire', 'saatekiri', 'd28-hanna'], ['psühhoos', 'kiirabi', 'd27-aleks']],
  'd27.rules.1': [['kõhutõbi', 'keeldu', 'd27-anneli'], ['soolenakkus', 'keeldu', 'd27-sander'], ['mädane haav', 'keeldu', 'd27-raimo']],
  'd27.rules.2': [['kõik korras (kaks negatiivset analüüsi)', 'kinnita', 'd27-gretel']],
  'd27.rules.3': [['sügav hammustus', 'kinnita', 'd27-mairi'], ['nahk on terve', 'keeldu', 'd27-meinhard']],
  'd28.rules.1': [['varfariin ja valuvaigisti', 'keeldu', 'd28-hilja', 'd29-peeter']],
  'd28.rules.2': [['kaks opioidi', 'keeldu', 'd28-endel'], ['opioid ja unerohi', 'keeldu', 'd28-valter', 'd30-edgar'], ['ohutu', 'kinnita', 'd28-toivo']],
  'd28.rules.3': [['kaalu langetamiseks', 'keeldu', 'd28-tiia'], ['diabeet', 'kinnita', 'alt28-guido']],
  'd29.rules.1': [['psühhiaater', 'keeldu', 'd29-liis'], ['günekoloog', 'keeldu', 'd29-marge'], ['silmaarst', 'keeldu', 'd29-kalle'], ['nahaarst', 'keeldu', 'd29-janar']],
  'd29.rules.2': [['ainult hooravim', 'keeldu', 'd29-silja'], ['hoog', 'kiirabi', 'd30-priidik']],
  'd30.rules.1': 'päeva jaotus (tests/session)',
};

/** Harud, kuhu jõuab ainult see, kelle eelmine otsus seda patsienti puudutas (üldjuhul mängija enda viga). */
const ONLY_AFTER_CHOICE = ['d10.rules.2 tööandja', 'd12.rules.5 üle piiri', 'd16.rules.2 suu ei avane', 'd20.rules.2 veremürgitus', 'd21.rules.4 must väljaheide', 'd28.rules.2 kaks opioidi'];

const found = new Map<string, { day: number; c: PatientCase }>();
for (const d of DAYS) for (const c of allCases(d)) found.set(c.id, { day: d.day, c });
const branches = Object.entries(COVERAGE).flatMap(([rule, x]) => (typeof x === 'string' ? [] : x.map((b) => ({ rule, b }))));

describe('igal reeglil on patsient', () => {
  it('tabelis on täpselt teatmiku reeglid', () => {
    expect(Object.keys(COVERAGE).sort()).toEqual([...new Set(RULES)].sort());
  });

  it.each(branches.map(({ rule, b }) => [`${rule} ${b[0]}`, rule, b] as const))('%s', (_name, rule, [, stamp, ...ids]) => {
    const day = Number(rule.match(/^d(\d+)/)![1]);
    expect(ids.length).toBeGreaterThan(0);
    for (const id of ids) {
      const hit = found.get(id);
      expect(hit, id).toBeDefined();
      expect(hit!.c.correct, id).toContain(stamp);
      expect(hit!.day, `${id} tuleb enne reeglit`).toBeGreaterThanOrEqual(day);
    }
  });

  it('haru, mis sõltub mängija varasemast valikust, on kirjas', () => {
    const dependent = branches.filter(({ b }) => b.slice(2).every((id) => found.get(id)?.c.ifFlag)).map(({ rule, b }) => `${rule} ${b[0]}`);
    expect(dependent.sort()).toEqual([...ONLY_AFTER_CHOICE].sort());
  });
});
