import './fonts.css';
import './style.css';
import { runIntro } from './scenes/intro';
import { runEndingFilm } from './scenes/endingFilm';
import { holidayBefore } from './content/holidays';
import { runHolidayFilm } from './scenes/holidayFilm';
import { DAYS } from './content/days';
import { checkEnding } from './rules/economy';
import { runDesk } from './scenes/desk';
import { runEvening } from './scenes/evening';
import { runMorning } from './scenes/morning';
import { runEnding, runTitle } from './scenes/title';
import { recordEnding } from './collection';
import { runAudit } from './scenes/audit';
import { runHearing } from './scenes/hearing';
import { difficultyOf } from './rules/difficulty';
import { withDoctor } from './rules/doctors';
import { needsAudit } from './rules/audit';
import { HEARING_DAY } from './rules/hearing';
import { clearSave, clearSnapshots, load, newGame, randomSeed, restoreSnapshot, save, saveSnapshot, snapshotDays, type GameState } from './state/gameState';
import { hasChosenLocale, localeTag, t } from './i18n';
import { runLanguagePick } from './scenes/language';
import { readTesterLink, testerMode } from './debug/access';
import { marking } from './debug/marking';
import type { DebugStart } from './debug/types';
import { dayCall, setTestCalls } from './debug/testCall';
import { dayStyle, initAudio, music, sfx } from './audio';
import { ENDINGS } from './content/endings';
import { applyTextSize } from './textSize';
import { initInstall, isIos, standalone } from './install';
import { setGameSaved } from './leave';

const DESKTOP = { w: 1280, h: 760 };
const MOBILE_W = 420;
const stage = document.getElementById('stage')!;
document.documentElement.lang = localeTag();
document.title = t('app.title');
document.getElementById('rotate')!.textContent = t('app.rotate');
let scale = 1;

// iPhone'i avaekraanilt avatud mängus peab ülaservas olema paks ühevärviline riba, muidu hägustab iOS mängu ülaosa
// (vt #safe-top style.css-is).
document.documentElement.classList.toggle('ios-app', isIos() && standalone());

/** Püstine telefon → kitsas „mobile" lava; muidu laud 1280×760. */
function fit() {
  const vw = window.innerWidth;
  // iPhone: ülaserva riba (ja ohutu ala, kui brauser selle annab) jääb lavast välja (vt #safe-top style.css-is).
  const safe = getComputedStyle(document.getElementById('safe-probe')!);
  const top = parseFloat(safe.paddingTop) || 0;
  const vh = window.innerHeight - top - (parseFloat(safe.paddingBottom) || 0);
  // Kitsas ja püstine ekraan (telefon, ka tahvel püsti) saab püstise lava; laiad ekraanid laua.
  const mobile = (vw < 760 && vh >= vw) || vh > vw * 1.15;
  const changed = stage.classList.contains('mobile') !== mobile;
  stage.classList.toggle('mobile', mobile);
  let w = DESKTOP.w;
  let h = DESKTOP.h;
  if (mobile) {
    w = MOBILE_W;
    h = Math.round(Math.min(960, Math.max(680, (MOBILE_W * vh) / vw)));
  }
  stage.style.width = `${w}px`;
  stage.style.height = `${h}px`;
  scale = Math.min(vw / w, vh / h);
  stage.style.top = `${top + vh / 2}px`;
  stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
  // Lava kuju muutus (aken kitsamaks, tahvel pööratud): laud paigutab paberid ümber.
  window.dispatchEvent(new CustomEvent('stage-resize', { detail: { layoutChanged: changed } }));
}
window.addEventListener('resize', fit);
window.addEventListener('orientationchange', fit);
fit();
applyTextSize();
const getScale = () => scale;

// Heli: lubatakse esimese puudutusega. Iga nupp teeb vaikse klõpsu (templitel ja vahenditel on oma heli).
initAudio();
// Paigalduse pakkumine võib tulla enne tiitlit: kuulame seda kohe.
initInstall();
document.addEventListener(
  'click',
  (e) => {
    const b = (e.target as Element | null)?.closest?.('button');
    if (b && !b.disabled && !b.matches('.stamp, .tool, .btn-sleep, [data-nosfx]')) sfx('click');
  },
  true,
);

/** Lõpu muusika: hea või halb. */
const endingMusic = (end: string) => music(ENDINGS[end]?.good ? 'good' : 'bad', 0);

/**
 * Kui eelmise õhtu auditirisk ületas piiri, tuleb Tervisekassa. Tagastab lõpu, kui audit (või trahv) mängu lõpetas.
 * Iga vastus ja tulemus salvestatakse kohe; kui audit mängu lõpetab, kustutatakse salvestus kohe — lehe uuesti
 * laadimine ei too tegevusluba tagasi.
 */
async function auditIfNeeded(s: GameState, store: (s: GameState) => void): Promise<string | undefined> {
  if (!needsAudit(s)) return undefined;
  music('audit', 0);
  await runAudit(stage, s, (st) => store(withEnding(st, checkEnding(st))));
  return checkEnding(s);
}

/** Mäng lõppes: salvestus jääb alles, kuni mängija on lõpu ära näinud (uuesti laadimine näitab sama lõppu). */
function withEnding(s: GameState, end: string | undefined): GameState {
  return end ? { ...s, shownEnding: end } : s;
}

/** Lõpuekraanil valiti „Uus mäng": tiitel avab kohe arsti valiku. */
let startNew = false;

/**
 * `persist: false` (eelvaated) ei kirjuta ega kustuta salvestust. `collect`: lõpp ja saatused lähevad lõppude
 * kogusse (ainult päris mängus, mitte eelvaates ega testija valikutega).
 */
async function play(s: GameState, persist = true, collect = persist && !s.tester) {
  setGameSaved(persist);
  const store = persist ? save : () => {};
  const forget = persist ? clearSave : () => {};
  /** Lõpp ekraanile; salvestus kustutatakse alles siis, kui mängija on lõpust edasi läinud. */
  const finish = async (end: string, seen = false): Promise<void> => {
    store(withEnding(s, end));
    endingMusic(end);
    // Lõpufilm üks kord: uuesti laadides tuleb kohe lõpukaart (filmi saab sealt uuesti vaadata).
    const found = collect ? recordEnding(end, s.flags, s.stats, !!s.hearingEnding) : undefined;
    if (!seen) await runEndingFilm(stage, end, s.flags);
    const back = await runEnding(stage, end, s, persist ? snapshotDays() : [], found);
    forget();
    // Mängija valis varasema päeva: mäng jätkub selle päeva hommikust.
    const restored = back ? restoreSnapshot(back.day) : null;
    // Aeg sai otsa ja mängija valis rahuliku tempo: sama hommik, aeglasem kell. Varem valitud rahulik tempo jääb
    // kehtima ka siis, kui ta läheb nüüd tagasi hommikusse, mis salvestati enne seda valikut.
    if (restored && (back?.calm || difficultyOf(s) === 'rahulik')) restored.difficulty = 'rahulik';
    startNew = !restored;
    if (restored) {
      store(restored);
      return play(restored, persist, collect);
    }
  };
  if (s.shownEnding) {
    s.day = Math.min(s.day, DAYS.length); // pärast kuulamist on salvestuses päev 31
    return finish(s.shownEnding, true);
  }
  if (persist) marking.game = s;
  while (s.day <= DAYS.length) {
    marking.day = s.day;
    const day = DAYS[s.day - 1];
    // Lõpetatud päev, mille õhtu jäi pooleli (leht laeti õhtuekraanil uuesti): päeva ei mängita uuesti.
    let result = s.pendingEvening;
    delete s.pendingEvening;
    if (!result) {
      // Pooleli vastuvõtt (`midday`) jätkub otse laua tagant: hommik ja audit on juba olnud.
      if (!s.midday) {
        if (persist) saveSnapshot(s);
        // Päeva algus salvestatakse kohe: ka esimesel päeval saab pärast lehe uuesti laadimist jätkata.
        store(s);
        // Pühad jäävad tööpäevade vahele: nende film tuleb enne järgmise tööpäeva hommikut.
        const holiday = holidayBefore(s.day);
        if (holiday && !s.films?.includes(holiday.id)) {
          music(holiday.id === 'joulud' ? 'holiday' : 'winter', 0);
          await runHolidayFilm(stage, holiday, s);
          s.films = [...(s.films ?? []), holiday.id];
          store(s);
        }
        // Igal päeval oma lugu (stiil loo etapi järgi); laua taga vaiksemalt, et tekst jääks põhiliseks.
        music(dayStyle(day.day), day.day, 0.85);
        await runMorning(stage, day, s);
        const audited = await auditIfNeeded(s, store);
        if (audited) return finish(audited);
      }
      music(dayStyle(day.day), day.day, 0.6);
      result = await runDesk(stage, s, day, getScale, persist ? store : undefined);
      marking.patient = undefined;
      // Päev on läbi: õhtuekraanil lehe uuesti laadimine näitab sama õhtut, mitte sama päeva uuesti.
      store({ ...s, pendingEvening: result });
    }
    music('evening', day.day, 0.9);
    // Õhtu tulemus salvestatakse kohe (järgmise päeva algusena või lõpuna):
    // lehe uuesti laadimine ööekraanil ei lase päeva uuesti mängida.
    await runEvening(stage, s, day, result, (st) => {
      const e = checkEnding(st);
      store(e ? withEnding(st, e) : { ...st, day: st.day + 1 });
    });
    const end = checkEnding(s);
    if (end) return finish(end);
    s.day++;
    store(s);
  }
  s.day = DAYS.length;
  // Kuulamise ja viimase auditi ajal salvestatakse „kampaania läbi" seisuna (päev 31), et uuesti laadimine ei
  // kordaks viimast tööpäeva; kuulamise vastused ja hääletuse tulemus jäävad salvestusse.
  const storeAfter = (st: GameState) => store({ ...st, day: DAYS.length + 1 });
  // Kampaania lõpus (päev HEARING_DAY) otsustavad kuulamine ja hääletus lõpu. Kuulamine on viimase päeva
  // pärastlõunal, enne järgmise hommiku auditit: komisjon näeb auditiriski sellisena, nagu see päeva lõpus oli.
  if (!s.hearingEnding) music('hearing', 0);
  const end = s.hearingEnding ?? (DAYS.length >= HEARING_DAY ? await runHearing(stage, s, storeAfter) : 'jatkub');
  const audited = await auditIfNeeded(s, storeAfter);
  return finish(audited ?? end);
}

/** Peidetud eelvaade `?kuulamine`: simuleeritud aktivisti 5 päeva lõppseis → kuulamine → lõpp. Salvestust ei puututa. */
async function previewHearing() {
  const { simulate, STRATEGIES } = await import('./sim/simulate');
  const s = simulate(STRATEGIES.find((x) => x.name.startsWith('perfect, activist'))!).hearingState;
  music('hearing', 0);
  const end = await runHearing(stage, s);
  endingMusic(end);
  await runEndingFilm(stage, end, s.flags);
  await runEnding(stage, end, s);
  history.replaceState(null, '', location.pathname);
}

/** `?audit`: Tervisekassa audit mündiviskaja 5 päeva otsuste peal (salvestust ei puuduta). */
async function previewAudit() {
  const { simulate, STRATEGIES } = await import('./sim/simulate');
  const s = simulate(STRATEGIES.find((x) => x.name.startsWith('coin-flipper'))!, 1, { audits: false }).state;
  s.auditRisk = Math.max(s.auditRisk, 50);
  music('audit', 0);
  await runAudit(stage, s);
  if (s.pendingEnding) {
    await runEndingFilm(stage, s.pendingEnding, s.flags);
    await runEnding(stage, s.pendingEnding, s);
  }
  history.replaceState(null, '', location.pathname);
}

/**
 * `?paev=N`: hoolika mängija simuleeritud seis päevade 1…N−1 järel, mäng jätkub päevast N. Salvestust ei puututa.
 * `&kone=K`: päeva K-s kõne heliseb kohe laua avamisel (kellaajast ja tingimustest hoolimata).
 */
async function previewDay(n: number, call?: number) {
  const ring = call !== undefined ? dayCall(DAYS[n - 1].calls, call) : undefined;
  if (ring) setTestCalls([ring]);
  const { simulate, STRATEGIES } = await import('./sim/simulate');
  const s = simulate(STRATEGIES.find((x) => x.name.startsWith('perfect, activist'))!, 1, { days: n - 1 }).state;
  s.day = n;
  history.replaceState(null, '', location.pathname);
  await play(s, false);
}

/** Testija valikud uue mängu ekraanilt: simuleeritud ajalugu, siis valitud päev, kuulamine või lõpp. */
async function playDebug(o: DebugStart) {
  const { buildDebugState } = await import('./debug/build');
  const { state: s, ended } = buildDebugState(o);
  if (ended) console.info(`[testija] mängustiil „${o.strategy}" jõudis päeval ${ended.day} lõpuni „${ended.ending}"; seis jätkub sellest hoolimata.`);
  if (o.save && o.mode !== 'ending') {
    clearSave();
    clearSnapshots();
  }
  if (o.mode === 'ending') {
    endingMusic(o.ending ?? 'jatkub');
    await runEndingFilm(stage, o.ending ?? 'jatkub', s.flags);
    return runEnding(stage, o.ending ?? 'jatkub', s);
  }
  if (o.mode === 'hearing') s.day = DAYS.length + 1;
  const ring = o.mode === 'day' && o.call ? dayCall(DAYS[s.day - 1].calls, o.call) : undefined;
  if (ring) setTestCalls([ring]);
  // Testija valikutega mängitud lõpud ei lähe lõppude kogusse, ka salvestusest jätkates.
  s.tester = true;
  await play(s, o.save, false);
}

/**
 * Mängu kiri (fonts.css) peab olema kohal enne esimest stseeni: paigutus mõõdetakse teksti järgi. Aeglase võrguga
 * ei oodata üle hetke; hiljem saabunud kiri (ka š/ž ja kirillitsa osad) paneb stseenid end uuesti mõõtma.
 */
async function fontsReady(): Promise<void> {
  const fonts = document.fonts;
  if (!fonts?.load) return;
  const refit = () => window.dispatchEvent(new CustomEvent('stage-resize', { detail: { layoutChanged: false } }));
  fonts.addEventListener?.('loadingdone', refit);
  const wanted = ['400 16px "Inter Variable"', '700 16px "Inter Variable"', 'italic 700 16px "Inter Variable"'];
  await Promise.race([Promise.all(wanted.map((f) => fonts.load(f))).catch(() => {}), new Promise((r) => setTimeout(r, 1500))]);
}

async function main() {
  await fontsReady();
  const params = new URLSearchParams(location.search);
  readTesterLink();
  // Testija nupp 🚩: tekstide märkimine mängu ajal (mängija brauser seda ei laadi).
  if (testerMode()) void import('./debug/marks').then((m) => m.startMarks(stage));
  if (params.has('kuulamine')) await previewHearing();
  if (params.has('audit')) await previewAudit();
  const day = Number(params.get('paev'));
  if (day >= 1 && day <= DAYS.length) await previewDay(day, params.has('kone') ? Number(params.get('kone')) : undefined);
  // Esimesel käivitusel küsitakse keelt (vahetus laeb lehe uuesti, siis seda enam ei küsita).
  if (!hasChosenLocale()) await runLanguagePick(stage);
  // Testija link `?filmid`: pühade filmid, iga kaadri variant valitav (debug/films.ts).
  if (params.has('filmid')) {
    history.replaceState(null, '', location.pathname);
    await (await import('./debug/films')).openFilmPicker(stage);
  }
  for (;;) {
    marking.day = undefined;
    const saved = load();
    music('intro', 0);
    const choice = await runTitle(stage, !!saved, startNew);
    startNew = false;
    if (typeof choice === 'object' && choice.kind === 'debug') {
      await playDebug(choice);
      continue;
    }
    // Uus mäng asendab vana salvestuse kohe (muidu pakuks uuesti laadimine esimesel päeval vana mängu jätkamist).
    if (choice !== 'continue') {
      clearSave();
      clearSnapshots();
      // Uue mängu alguses: lühike film, mis seab loo üles (saab vahele jätta).
      await runIntro(stage);
    }
    await play(choice === 'continue' && saved ? saved : choice === 'continue' ? newGame(randomSeed()) : { ...withDoctor(newGame(randomSeed()), choice.doctor, choice.name), difficulty: choice.difficulty });
  }
}

main();

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      /* nt artefakti liivakastis pole service worker lubatud */
    });
  });
}
