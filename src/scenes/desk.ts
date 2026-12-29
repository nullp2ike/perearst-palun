import { evidenceOf } from '../content/hearing/evidence';
import { lightVars, weatherView } from '../art/weather';
import { type Weather, weatherAt } from '../content/weather';
import { backWallSvg, blotterSvg, cabinetDoorSvg, cabinetWindowSvg, deskPhoneSvg, deskPropsSvg, deskTopSvg, diplomaSvg } from '../art/cabinet';
import { takeTestCalls } from '../debug/testCall';
import { settingsButton } from './sound';
import { testerMode } from '../debug/access';
import { marking } from '../debug/marking';
import { patientSvg } from '../art/patient';
import { inspectorSvg, residentSvg, RESIDENT_LOOK } from '../art/inspector';
import { giftArt } from '../art/gifts';
import { AGENCY_NURSE_VOICE, babble, callerName, getBuses, hush, MAIE_VOICE, setRinging, sfx as playSfx, voiceFor, voiceOn, type Voice } from '../audio';
import { Typewriter, typingAllowed } from '../typewriter';
import { moodOf, reactionTo } from '../content/moods';
import { chartOn, DIAGNOSIS_LABEL, ID_CODE_HELP, STAMP_LABEL, STAMP_MARK, TOOL_LABEL } from '../content/reference';
import type { CounselTopic, DayContent, Diagnosis, RefusalReason, Document, Mood, PatientCase, PhoneCall, Stamp, Tool } from '../content/types';
import { briefing } from '../rules/briefing';
import { DayRecorder, openDay, replay } from '../rules/midday';
import { onLeave } from '../leave';
import { type Citation, COUNSEL_FEE, dateCallOf, type DaySession, type DayResult, type Gift, type OutCallTo, TOOL_DRAWER_FROM } from '../rules/session';
import { DATE_CALL_IDS, dateCall, dateCallWho } from '../content/dateCalls';
import type { NoShow } from '../rules/noShow';
import { VACCINE_FROM_DAY } from '../rules/vaccine';
import { RESCHEDULE_FROM_DAY } from '../rules/reschedule';
import { LATE_BURNOUT } from '../rules/inbox';
import { AI_FEE, AI_FROM_DAY } from '../rules/ai';
import { isResidentDay, TWIST_ICON } from '../rules/twist';
import { realLifeFor } from '../content/realLife';
import { DAYS, findCase } from '../content/days';
import { caseLinks, guideLinks, guidesMet } from '../content/guides';
import { REFUSAL_LABEL, refusalChoices } from '../content/refusals';
import { foreignLanguage, LANG_CODE, NO_INTERPRETER, RTL } from '../content/helpers';
import { type RuleTopic, TOPIC_ORDER, topicLabel, topicsOf } from '../content/ruleTopics';
import type { GameState } from '../state/gameState';
import { bringToFront, clockWords, el, esc, fmtClock, fmtMoney, fmtDate, isMobile, makeDraggable, modal, SIDEWAYS_QUERY, sourceLink } from '../ui';
import { getLocale, t } from '../i18n';
import { bigText } from '../textSize';
import { CONDITIONS, type ConditionId } from '../content/mentalHealth';
import { openConditionCard } from './infoCard';

/** Testija „+1 h" ei vii kella kaugemale kui 23 (minutid alates kella 8-st). */
const LAST_TEST_MINUTE = 15 * 60;
/** Käsiraamatu viimane filter: jääb meelde päevast päeva (mängu sees). */
let rulebookFilter = 'tana';

export function runDesk(root: HTMLElement, s: GameState, day: DayContent, getScale: () => number, store?: (s: GameState) => void): Promise<DayResult> {
  return new Promise((resolve) => {
    const { ses, start, done, tail, resumed } = openDay(s, day);
    const test = takeTestCalls();
    if (test) ses.ringTestCalls(test.calls, test.harmless);
    // Pooleli päev salvestatakse iga otsuse järel ja lahkudes (testkõnedega päeva ei saa korrata).
    const keep = () => store?.({ ...start, midday: recorder!.save() });
    let recorder: DayRecorder | undefined;
    let stopKeeping = () => {};
    /** Pooleli päeva taastamine: samad sammud mis mängides, aga kohe, vaikselt ja ilma välgatusteta. */
    let restoring = false;
    const later = (f: () => void, ms: number) => void (restoring ? f() : setTimeout(f, ms));
    const sfx: typeof playSfx = (...args) => (restoring ? undefined : playSfx(...args));
    const flash: typeof showFlash = (...args) => (restoring ? undefined : showFlash(...args));
    const { queue, inbox } = ses;
    let paused = false;
    let current: PatientCase | null = null;
    let busy = false; // animatsioon käib
    /** Kasvab iga patsiendi saabumisel ja lahkumisel: viivitusega read ja paberid kontrollivad, et sama visiit veel käib. */
    let visitSeq = 0;
    /** Mobiilis katavad hoiatus ja teatmiku nupp järgmise patsiendi nupud: uus patsient koristab need ära. */
    const clearSlips = () => scene.querySelectorAll('.citation, .mh-slip').forEach((n) => n.remove());

    const scene = el(`
      <div class="scene desk-scene${ses.powerOut ? ' power-out' : ''}">
        <header class="topbar">
          <div class="tb-day">${esc(t('desk.day', { day: day.day }))} · <span class="fact" data-fact="kuupaev" data-label="${esc(t('desk.todayLabel'))}"><span class="m-hide">${day.weekday} </span>${fmtDate(day.date)}</span></div>
          <div class="tb-clock">08:00</div>
          <div class="tb-item">${esc(t('desk.queue'))}: <b class="tb-queue"></b></div>
          <div class="tb-item">${esc(t('desk.list'))}: <b class="tb-list"></b></div>
          ${day.budget ? `<div class="tb-item"><span class="m-hide">${esc(t('desk.budgetLong'))}</span><span class="m-show">${esc(t('desk.budgetShort'))}</span>: <b class="tb-budget"></b></div>` : ''}
          ${day.day >= VACCINE_FROM_DAY ? `<div class="tb-item" title="${esc(t('vaccine.stock'))}">💉 <b class="tb-vaccines"></b></div>` : ''}
          ${day.twist ? `<div class="tb-item tb-twist tw-${day.twist}" role="button" tabindex="0" title="${esc(t(`twist.${day.twist}.badge`))}" aria-label="${esc(t(`twist.${day.twist}.badge`))}">${TWIST_ICON[day.twist]}<span class="m-hide tw-long"> ${esc(t(`twist.${day.twist}.badge`))}</span></div>` : ''}
          <div class="tb-btns">
            ${testerMode() ? `<button class="btn btn-hour" title="${esc(t('debug.hourTitle'))}" aria-label="${esc(t('debug.hourTitle'))}">${esc(t('debug.hour'))}</button>` : ''}
            ${ses.hasInbox ? `<button class="btn tb-inbox-item" title="${esc(t('inbox.counter'))}">📨 <b class="tb-inbox"></b><span class="m-hide"> ${esc(t('inbox.title'))}</span></button>` : ''}
            ${day.day >= AI_FROM_DAY ? `<button class="btn btn-ai" disabled title="${esc(t('ai.title', { fee: AI_FEE }))}" aria-label="${esc(t('ai.title', { fee: AI_FEE }))}">🤖<span class="m-hide"> ${esc(t('ai.short'))}</span></button>` : ''}
            ${day.day >= RESCHEDULE_FROM_DAY ? `<button class="btn btn-waiting" title="${esc(t('reschedule.title'))}">🪑<span class="m-hide"> ${esc(t('reschedule.title'))}</span></button>` : ''}
            <button class="btn btn-rules" title="${esc(t('desk.rules'))}">📖<span class="m-hide"> ${esc(t('desk.rules'))}</span></button>
          </div>
        </header>
        <section class="booth">
          <div class="window">
            <div class="cab-left"><div class="cab-view" aria-hidden="true"></div>${cabinetWindowSvg(day.day)}</div>
            <div class="cab-diploma">${diplomaSvg()}</div>
            <div class="cab-door"><div class="crowd"></div>${cabinetDoorSvg()}</div>
            ${day.twist === 'kontroll' ? `<div class="inspector" aria-hidden="true">${inspectorSvg()}</div>` : ''}
            ${isResidentDay(day.twist) ? `<div class="inspector trainee" aria-hidden="true">${residentSvg()}</div>` : ''}
            <div class="portrait fact" data-fact="patient.look" data-label="${esc(t('desk.lookLabel'))}"></div>
          </div>
          <div class="nameplate">${esc(t('desk.free'))}</div>
          <div class="dialog"></div>
          <div class="followups hidden"></div>
          <div class="vaccine-offer hidden"></div>
        </section>
        <section class="desk">
          <div class="back-wall" aria-hidden="true">${backWallSvg()}</div>
          <div class="desk-top" aria-hidden="true">${deskTopSvg()}</div>
          <div class="blotter" aria-hidden="true">${blotterSvg()}</div>
          <div class="desk-props" aria-hidden="true">${deskPropsSvg(ses.maie >= 2)}</div>
          <div class="desk-sign" aria-hidden="true"><span>${esc(s.doctorName ? t('doctor.dr', { name: s.doctorName }) : t('desk.deskSign'))}</span></div>
          ${day.digilugu ? '' : '<div class="monitor monitor-off" aria-hidden="true"></div>'}
          <div class="desk-surface"></div>
          <div class="phone" role="button" tabindex="0" aria-label="${esc(t('desk.phone'))}" title="${esc(t('desk.phone'))}">${deskPhoneSvg()}</div>
          ${day.digilugu ? `<button class="btn dl-toggle">${esc(t('desk.digilugu'))}</button>` : ''}
          ${day.digilugu ? `<div class="digilugu monitor"><div class="dl-head">${esc(t('desk.dlHead'))}</div><div class="dl-body"><div class="dl-empty">${esc(t('desk.dlWaiting'))}</div></div></div>` : ''}
          <div class="remote-bar hidden"><span class="rb-note">${esc(t('inbox.noExam'))}</span><button class="btn btn-invite">${esc(t('inbox.invite'))}</button></div>
          <div class="tools">${day.tools.map((tl) => `<button class="tool" data-tool="${tl}" title="${esc(TOOL_LABEL[tl].name)}">${TOOL_LABEL[tl].icon}<span>${esc(TOOL_LABEL[tl].name)}</span></button>`).join('')}</div>
          <div class="stampbar">
            <div class="inkpad" aria-hidden="true"></div>
            ${day.stamps.map((st) => `<button class="stamp stamp-${st}" data-stamp="${st}" disabled>${esc(STAMP_LABEL[st])}</button>`).join('')}
            <button class="btn btn-next">${esc(t('desk.next'))}</button>
            <button class="btn btn-home hidden">${esc(t('inbox.goHome'))}</button>
            ${day.tools.length >= TOOL_DRAWER_FROM ? `<button class="tool-drawer" disabled>🧰 <span>${esc(t('desk.toolDrawer'))}</span> <b>${day.tools.length}</b></button>` : ''}
          </div>
        </section>
      </div>`);
    root.appendChild(scene);

    const $ = <T extends HTMLElement = HTMLElement>(sel: string) => scene.querySelector(sel) as T;
    const clockEl = $('.tb-clock');
    const queueEl = $('.tb-queue');
    const listEl = $('.tb-list');
    const budgetEl = scene.querySelector('.tb-budget') as HTMLElement | null;
    const portrait = $('.portrait');
    const crowd = $('.crowd');
    const nameplate = $('.nameplate');
    const dialog = $('.dialog');
    const followBox = $('.followups');
    const vacBox = $('.vaccine-offer');
    const aiBtn = scene.querySelector<HTMLButtonElement>('.btn-ai');
    // Telefonis on päeva eripära ülaribal ainult ikoon: puudutus ütleb, mis päev see on.
    const twistBadge = scene.querySelector<HTMLElement>('.tb-twist');
    const sayTwist = () => day.twist && say('süsteem', `${TWIST_ICON[day.twist]} ${t(`twist.${day.twist}.badge`)}`);
    twistBadge?.addEventListener('click', sayTwist);
    twistBadge?.addEventListener('keydown', (e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), sayTwist()));
    /** TI-abi nupp on ülaribal alati samas kohas; hall, kui selle patsiendi kohta ei saa (enam) küsida. */
    const aiReady = (on: boolean) => aiBtn && (aiBtn.disabled = !on);
    // TI-abi loeb paberid; vastus tuleb vestlusse nagu kellegi teise jutt.
    aiBtn?.addEventListener('click', () => {
      const text = ses.askAi();
      if (!text) return;
      say('süsteem', text, undefined, undefined, t('ai.speaker'));
      aiReady(false);
      spent();
    });
    const vaccinesEl = scene.querySelector('.tb-vaccines') as HTMLElement | null;
    const inboxEl = scene.querySelector('.tb-inbox') as HTMLElement | null;
    const homeBtn = $<HTMLButtonElement>('.btn-home');
    const remoteBar = $('.remote-bar');
    const toolsBar = $('.tools');
    // Madalas telefonis on vahendid (alates viiest) vasakus sahtlis: nupp avab nimekirja ja paberitele jääb ruumi.
    const drawerBtn = scene.querySelector<HTMLButtonElement>('.tool-drawer');
    const prevTools = DAYS[day.day - 2]?.tools ?? [];
    const freshTools = day.tools.filter((tl) => !prevTools.includes(tl));
    const inviteBtn = $<HTMLButtonElement>('.btn-invite');
    /** Laual on kiri: läbivaatuse vahendid asenduvad vastuvõtule kutsumisega. */
    function setRemote(on: boolean) {
      scene.classList.toggle('at-computer', on);
      remoteBar.classList.toggle('hidden', !on);
      toolsBar.classList.toggle('hidden', on);
      if (drawerBtn) drawerBtn.disabled = true;
    }
    inviteBtn.addEventListener('click', () => {
      if (!current || busy || !ses.isMessage) return;
      decide('vastuvott');
    });
    // Postkast: kirjad saab avada ka patsientide vahel (kiire kiri ei oota vastuvõtu lõppu).
    scene.querySelector('.tb-inbox-item')?.addEventListener('click', () => {
      if (current || busy || !ses.canOpenMessage) return;
      const wasPaused = paused;
      paused = true;
      const m = modal(
        scene,
        `<div class="waiting-room"><h2>${esc(t('inbox.title'))}</h2>
          <p class="rb-sub">${esc(t('inbox.intro'))}</p>
          <ol class="wr-list">${inbox
            .map((p, i) => `<li><div class="wr-row"><span class="wr-who">${esc(t(`inbox.badge.${p.remote?.channel ?? 'padi'}`))} <b>${esc(p.name)}</b> · ${esc(p.wants)}${p.remote?.atMinute ? ` <span class="badge-return">${esc(fmtClock(p.remote.atMinute))}</span>` : ''}</span>
              <button class="btn btn-small" data-i="${i}">${esc(t('inbox.open'))}</button></div></li>`)
            .join('')}</ol>
          <button class="btn btn-close">${esc(t('reschedule.close'))}</button></div>`,
        'rules-modal',
      );
      m.box.querySelectorAll<HTMLButtonElement>('[data-i]').forEach((b) =>
        b.addEventListener('click', () => {
          m.close();
          paused = wasPaused;
          openMessage(Number(b.dataset.i));
        }),
      );
      m.box.querySelector('.btn-close')!.addEventListener('click', () => {
        paused = wasPaused;
        m.close();
      });
    });
    homeBtn.addEventListener('click', () => {
      if (current || busy) return;
      finish();
    });
    const nextBtn = $<HTMLButtonElement>('.btn-next');
    const surface = $('.desk-surface');
    const phone = $('.phone');
    const dlBody = scene.querySelector('.dl-body') as HTMLElement | null;
    const dlPanel = scene.querySelector('.digilugu') as HTMLElement | null;
    const dlToggle = scene.querySelector('.dl-toggle') as HTMLButtonElement | null;
    dlToggle?.addEventListener('click', () => {
      dlPanel?.classList.toggle('open');
      dlToggle.classList.toggle('on', !!dlPanel?.classList.contains('open'));
    });
    const waitingBtn = scene.querySelector('.btn-waiting') as HTMLButtonElement | null;
    const stampBtns = [...scene.querySelectorAll<HTMLButtonElement>('.stamp')];

    // ---------- Aken ----------
    const windowEl = scene.querySelector('.cab-left') as HTMLElement;
    const viewEl = scene.querySelector('.cab-view') as HTMLElement;
    let weather: Weather | undefined;
    let lightStep = -1;
    /** Ilm ja valgus akna taga käivad kella järgi: valgus iga viie mänguminuti järel, ilm siis, kui see päeva jooksul muutub. */
    function lookOut() {
      const step = Math.floor(ses.minute / 5);
      if (step === lightStep) return;
      lightStep = step;
      for (const [k, v] of Object.entries(lightVars(day.date, step * 5))) windowEl.style.setProperty(k, v);
      const now = weatherAt(day.day, ses.minute);
      if (now === weather) return;
      weather = now;
      const old = [...viewEl.children];
      viewEl.insertAdjacentHTML('beforeend', weatherView(now));
      if (!old.length) return;
      viewEl.lastElementChild!.classList.add('cw-in');
      setTimeout(() => old.forEach((x) => x.remove()), 4000);
    }

    // ---------- HUD ----------
    /** Seis kirjutatakse üle ainult siis, kui see muutus: `hud` käib iga kaadriga ja iga kirjutamine joonistaks koha uuesti. */
    const write = (el: Element, text: string) => {
      if (el.textContent !== text) el.textContent = text;
    };
    function hud() {
      lookOut();
      // Arvutis võib jääda hiljaks: siis näitab kell päris aega.
      write(clockEl, fmtClock(ses.hasInbox ? ses.minute : Math.min(ses.minute, ses.dayLength)));
      clockEl.classList.toggle('late', ses.visitsClosed ? ses.minute > ses.dayLength - 30 : ses.minute > ses.visitsEnd - 60);
      clockEl.classList.toggle('overtime', ses.closed && ses.hasInbox);
      write(queueEl, String(ses.visitsClosed ? 0 : queue.length + ses.walkInsWaiting));
      if (inboxEl) {
        write(inboxEl, String(inbox.length));
        inboxEl.parentElement!.toggleAttribute('disabled', !ses.canOpenMessage || !!current || busy);
      }
      maieButton();
      waitingBtn?.toggleAttribute('disabled', !ses.canReschedule);
      if (drawerBtn) drawerBtn.disabled = !current || busy || scene.classList.contains('at-computer');
      write(listEl, String(s.listSize));
      if (budgetEl) {
        write(budgetEl, fmtMoney(s.budget));
        budgetEl.classList.toggle('neg', s.budget < 0);
      }
      if (vaccinesEl) {
        write(vaccinesEl, String(s.vaccines));
        vaccinesEl.classList.toggle('neg', s.vaccines === 0);
      }
      const waiting = Math.min(queue.length + ses.walkInsWaiting, 9);
      if (crowd.childElementCount !== waiting) crowd.innerHTML = Array.from({ length: waiting }, (_, i) => `<span class="sil" style="left:${-6 + i * 10}%;height:${54 + ((i * 7) % 3) * 7}%"></span>`).join('');
      if (!current && !busy) {
        if (ses.walkInWaiting) write(nextBtn, t('walkin.next'));
          else if (ses.canCallNext) write(nextBtn, t('desk.next'));
        else if (ses.canOpenMessage) write(nextBtn, ses.closed ? t('inbox.nextLate', { n: inbox.length, b: LATE_BURNOUT }) : t('inbox.next', { n: inbox.length }));
        else write(nextBtn, ses.closed || ses.visitsClosed ? t('desk.closedEnd') : t('desk.emptyEnd'));
        nextBtn.disabled = false;
      } else nextBtn.disabled = true;
      homeBtn.classList.toggle('hidden', !(ses.closed && inbox.length > 0 && !current && !busy));
    }

    /** Maie pole tööl (läks MegaKliinikusse või on täna haige): agentuuri õde ei tunne patsiente ega räägi neist. */
    const maieLeft = ses.nurseAway;
    /** Praeguse jutuvooru esimene rida (uus patsient, arsti küsimus, vastus templile): see jääb nähtavale ülaserva. */
    let turnTop: HTMLElement | null = null;
    let lastWho: string | null = null;
    /** Patsiendi meeleolu jutu ajal: saabudes nagu portreel, pärast otsust reaktsioon otsusele. */
    let talkMood: Mood | undefined;
    const newTurn = () => (turnTop = null);
    /** Elemendi ülaserv vestlusakna sisu suhtes (aken on `position: relative`; ei sõltu lava skaalast ega kerimisest). */
    const topIn = (x: HTMLElement) => x.offsetTop;
    /** Keri nii, et uus rida paistab, aga vooru algus ei kao üles: pikk jutt jääb algusest loetavaks. */
    function reveal(line: HTMLElement) {
      const bottom = topIn(line) + line.offsetHeight - dialog.clientHeight + 6;
      const cap = turnTop && dialog.contains(turnTop) ? topIn(turnTop) - 6 : bottom;
      dialog.scrollTop = Math.max(dialog.scrollTop, Math.min(bottom, cap));
    }
    /** Rääkijate jutt tähthaaval; puudutus või klahv näitab kogu jutu kohe. */
    const speech = new Typewriter();
    scene.addEventListener('pointerdown', () => speech.finish(), true);
    scene.addEventListener('keydown', () => speech.finish(), true);
    /** Jutt katkeb (patsient lahkub, päev lõpeb): hääl vaikib, pooleli read on kohe täies pikkuses. */
    const stopTalk = () => {
      speech.finish();
      hush();
    };
    function say(who: 'arst' | 'patsient' | 'süsteem' | 'maie' | 'resident', text: string, fact?: string, factLabel?: string, speaker?: string, translation?: string) {
      const label = speaker && speaker[0].toUpperCase() + speaker.slice(1);
      const name = label ?? { arst: t('desk.you'), patsient: current?.name.split(' ')[0] ?? t('desk.patient'), süsteem: '', maie: maieLeft ? t('desk.agencyNurse') : t('desk.nurse'), resident: t('twist.resident.name') }[who];
      // Võõrkeelse rea silt on originaalkeeles: eestikeelne silt reedaks tähenduse enne tõlkimist.
      const inner = fact ? `<span class="fact" data-fact="${fact}" data-label="${esc(translation ? text : (factLabel ?? text))}">${esc(text)}</span>` : esc(text);
      const lang = translation ? foreignLanguage(current) : undefined;
      const foreign = lang ? `<span lang="${LANG_CODE[lang]}"${RTL.includes(lang) ? ' dir="rtl"' : ''}>${inner}</span>` : inner;
      // Tõlki ei ole: tähendust ei näe mängija kunagi.
      const line = el(`<div class="line line-${who}">${name ? `<b>${esc(name)}:</b> ` : ''}${foreign}${lang && !NO_INTERPRETER.includes(lang) ? `<div class="tr">${esc(translation!)}</div>` : ''}</div>`);
      dialog.appendChild(line);
      // Uus voor: arsti küsimus, tööriista või TI-abi tulemus, Maie teade patsiendi jutu järel. Järjestikused
      // õe/süsteemi read (nt Maie märkused enne patsiendi juttu) on üks voor.
      const fresh = !turnTop || !dialog.contains(turnTop);
      if (fresh || who === 'arst' || (who !== 'patsient' && lastWho === 'patsient')) turnTop = line;
      lastWho = who;
      // Tõlkenupp püsib vestluse lõpus, kuni seda on vaja; ka see peab paistma.
      const ask = dialog.querySelector<HTMLElement>('.btn-translate');
      const maie = dialog.querySelector<HTMLElement>('.btn-maie');
      if (maie) dialog.appendChild(maie);
      if (ask) dialog.appendChild(ask);
      reveal(ask ?? maie ?? line);
      // Patsient (või saatja) ja õde räägivad oma häälega: pobin teksti täishäälikute järgi.
      const voice: Voice | undefined =
        who === 'patsient' && current ? (speaker ? voiceFor(speaker) : voiceFor(current.name, current.look, talkMood ?? moodOf(current)))
        : who === 'resident' ? voiceFor(t('twist.resident.name'), RESIDENT_LOOK, 'rahulik')
        : who === 'maie' ? (maieLeft ? AGENCY_NURSE_VOICE() : MAIE_VOICE())
        : undefined;
      if (!voice || restoring) return;
      // Kui hääled kõlavad, ilmub rääkija jutt tähthaaval ja hääl algab koos reaga; read tulevad järjest.
      if (!typingAllowed(voiceOn() && !!getBuses())) return babble(text, voice);
      const follow = () => reveal(dialog.querySelector<HTMLElement>('.btn-translate') ?? dialog.querySelector<HTMLElement>('.btn-maie') ?? line);
      speech.add(line, { skip: 'b, .tr', onStart: () => babble(text, voice), onStep: follow, onDone: follow });
    }

    /** Tõlkeabi: seni näeb mängija võõrkeelset juttu ainult originaalis. */
    function offerTranslation() {
      const by = ses.translator;
      // Arst räägib seda keelt ise: tõlge on kohe näha ja aega ei kulu.
      if (by === 'ise') {
        if (!dialog.classList.contains('translated')) say('süsteem', t('desk.translated.ise'));
        dialog.classList.add('translated');
        return;
      }
      if (!by || !ses.canTranslate) return;
      const b = el(`<button class="btn btn-translate">🗣 ${esc(t(`desk.translate.${by === 'puudub' ? 'telefon' : by}`))}</button>`);
      b.addEventListener('click', () => {
        if (!current || busy || !ses.translate()) return;
        b.remove();
        if (by === 'puudub') {
          say('süsteem', t('desk.translated.puudub'));
          spent();
          return;
        }
        dialog.classList.add('translated');
        if (by === 'maie' && current.language === 'soome') say('maie', t('desk.translated.maieSoome'));
        else if (by !== 'telefon') say('maie', t(`desk.translated.${by}`));
        else say('süsteem', t('desk.translated.telefon'));
        // Kitsal ekraanil lükkaks viimane rida tõlke vaateväljast välja: keri esimese tõlgitud rea juurde.
        const first = dialog.querySelector<HTMLElement>('.tr')?.parentElement;
        if (first) dialog.scrollTop = first.offsetTop - 6;
        spent();
      });
      dialog.appendChild(b);
      reveal(b);
    }

    // ---------- Maie ----------
    /** Üks nupp vestluse lõpus: vaba laua ajal kohvipaus, patsiendi ajal Maie abi (ainult siis, kui seda on). */
    function maieButton() {
      const old = dialog.querySelector<HTMLElement>('.btn-maie');
      const want = busy || finished || ses.ringing ? '' : !current ? (ses.coffee ? 'coffee' : '') : ses.nurseTools.length || ses.canAskMaie ? 'help' : '';
      // Kõne või hetkeks kinnine laud ei vii patsiendi ajal nuppu ära (vestlus ei hüpleks).
      if ((old?.dataset.kind ?? '') === want || (old && current && !want && ses.ringing)) return;
      old?.remove();
      if (!want) return;
      const b = el(`<button class="btn btn-maie" data-kind="${want}">${want === 'coffee' ? `☕ ${esc(t('maie.coffee'))}` : `👩‍⚕️ ${esc(t('maie.help'))}`}</button>`);
      b.addEventListener('click', want === 'coffee' ? coffeeBreak : askForHelp);
      dialog.insertBefore(b, dialog.querySelector('.btn-translate'));
      if (!dialog.querySelector('.btn-translate')) reveal(b);
    }

    /** Kohvipaus: Maie räägib, arst vastab. Kell seisab valiku ajal; paus ise võtab mänguaega. */
    function coffeeBreak() {
      const c = ses.coffee;
      if (current || busy || !c) return;
      const wasPaused = paused;
      paused = true;
      const m = modal(
        scene,
        `<div class="call coffee"><div class="call-head">☕ ${esc(t('maie.coffeeHead'))}</div>
         <p class="call-text">${esc(c.part.text)}</p>
         <div class="call-opts">${c.part.options.map((o, i) => `<button class="btn" data-i="${i}">${esc(o.text)}</button>`).join('')}<button class="btn btn-small btn-coffee-later">${esc(t('maie.coffeeLater'))}</button></div></div>`,
        'phone-modal coffee-modal',
      );
      if (!c.recall) babble(c.part.text, MAIE_VOICE());
      const close = () => {
        hush();
        m.close();
        paused = wasPaused;
      };
      m.box.querySelector('.btn-coffee-later')!.addEventListener('click', close);
      m.box.querySelectorAll<HTMLButtonElement>('[data-i]').forEach((b) =>
        b.addEventListener('click', () => {
          hush();
          const reply = drinkCoffee(Number(b.dataset.i));
          if (reply === undefined) return close();
          const box = m.box.querySelector('.call-opts')!;
          box.innerHTML = `<p class="call-reply">${esc(reply)}</p><button class="btn btn-coffee-back">${esc(t('maie.coffeeBack'))}</button>`;
          box.querySelector('.btn-coffee-back')!.addEventListener('click', close);
        }),
      );
    }
    function drinkCoffee(i: number): string | undefined {
      const reply = ses.drinkCoffee(i);
      if (reply === undefined) return undefined;
      say('süsteem', `☕ ${reply}`);
      spent();
      return reply;
    }

    /** Maie abi praeguse patsiendi juures: üks mõõtmine või tema arvamus. */
    function askForHelp() {
      if (!current || busy) return;
      const wasPaused = paused;
      paused = true;
      const tools = ses.nurseTools;
      const m = modal(
        scene,
        `<div class="call maie-help"><div class="call-head">👩‍⚕️ ${esc(t('maie.helpHead'))}</div>
         ${tools.length ? `<p class="call-text">${esc(t('maie.helpMeasure'))}</p>` : ''}
         <div class="call-opts">${tools.map((x) => `<button class="btn" data-measure="${x}">${TOOL_LABEL[x].icon} ${esc(TOOL_LABEL[x].name)}</button>`).join('')}${ses.canAskMaie ? `<button class="btn btn-think">💬 ${esc(t('maie.helpThink'))}</button>` : ''}<button class="btn btn-small btn-help-close">${esc(t('maie.helpClose'))}</button></div></div>`,
        'phone-modal maie-modal',
      );
      const close = () => {
        m.close();
        paused = wasPaused;
      };
      m.box.querySelector('.btn-help-close')!.addEventListener('click', close);
      m.box.querySelector('.btn-think')?.addEventListener('click', () => {
        close();
        askMaie();
      });
      m.box.querySelectorAll<HTMLButtonElement>('[data-measure]').forEach((b) =>
        b.addEventListener('click', () => {
          close();
          useTool(b.dataset.measure as Tool, true);
        }),
      );
    }
    function askMaie() {
      const text = ses.askMaie();
      if (!text) return;
      say('maie', text);
      spent();
    }

    /** Pärast sessiooni tegevust (mis võttis aega): uuenda kella jm. */
    const spent = () => hud();

    // ---------- Kell ----------
    let last = performance.now();
    // Külili telefonis katab mängu „keera telefon püsti" (style.css #rotate): kell seisab, kuni mängu ei näe.
    const sideways = typeof matchMedia === 'function' ? matchMedia(SIDEWAYS_QUERY) : undefined;
    const tick = (now: number) => {
      // Taustakaardil peatub requestAnimationFrame: tagasi tulles ei hüppa kell edasi.
      const dt = Math.min((now - last) / 1000, 0.25);
      last = now;
      if (!paused && !marking.on && !sideways?.matches) handle(ses.advance(dt * ses.clockSpeed));
      hud();
      setRinging(!finished && !marking.on && phone.classList.contains('ringing'));
      if (!finished) raf = requestAnimationFrame(tick);
    };
    let finished = false;
    marking.patient = () => (finished ? undefined : current?.id);
    let raf = requestAnimationFrame(tick);
    // Testija nupp „+1 h" (ainult `?testija` brauseris): üks hüpe, et vahepeal alanud kõne heliseks kohal, mitte ei jääks vastamata.
    scene.querySelector('.btn-hour')?.addEventListener('click', () => {
      if (paused || finished) return;
      handle(ses.advance(Math.max(0, Math.min(60, LAST_TEST_MINUTE - ses.minute))));
      hud();
    });

    /** Uus kiri: postkasti loendur vilgub. */
    function pingInbox() {
      const box = inboxEl?.parentElement;
      if (!box) return;
      box.classList.remove('ping');
      void box.offsetWidth;
      box.classList.add('ping');
    }

    // ---------- Telefon ----------
    function handle(events: ReturnType<DaySession['advance']>) {
      for (const ev of events) {
        if (ev.kind === 'closed') {
          sfx('closing');
          // Kell ütleb päeva tegeliku lõpu (viimasel päeval kell 12, mitte neli).
          const time = clockWords(ses.dayLength);
          say('maie', ses.hasInbox ? t(inbox.length ? 'inbox.closingLate' : 'inbox.closing', { n: inbox.length, time }) : t('desk.closing', { time }));
        } else if (ev.kind === 'visitsClosed') {
          const time = clockWords(ses.visitsEnd);
          say('maie', queue.length ? t('inbox.visitsClosedLeft', { n: inbox.length, left: queue.length, time }) : t('inbox.visitsClosed', { n: inbox.length, time }));
        }
        else if (ev.kind === 'message') {
          sfx('message');
          pingInbox();
          if (!ses.visitsClosed) say('maie', t('inbox.arrived', { name: ev.patient.name, wants: ev.patient.wants }));
        } else if (ev.kind === 'ring') phone.classList.add('ringing');
        else if (ev.kind === 'walkin') {
          sfx('knock');
          say('maie', t(maieLeft ? 'walkin.arrivedAgency' : 'walkin.arrived', { name: ev.patient.name }));
        } else if (ev.kind === 'power') {
          // Tuled vilguvad paar korda ja jäävad põlema.
          // Seina taust (power-out) jääb hämaraks kuni viimase süttimiseni (34 % animatsioonist, style.css).
          scene.classList.add('power-flicker');
          setTimeout(() => scene.classList.remove('power-out'), 440);
          setTimeout(() => scene.classList.remove('power-flicker'), 1400);
          scene.querySelector('.tb-twist')?.remove();
          sfx('power');
          say('süsteem', t('twist.elekter.back'));
          renderDigilugu();
        } else {
          phone.classList.remove('ringing');
          say('süsteem', t('desk.missedCall', { caller: ev.call.caller }));
        }
      }
    }

    phone.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        e.stopPropagation();
        phone.click();
      }
    });
    phone.addEventListener('click', () => {
      const call = ses.pickUp();
      if (!call) {
        if (ses.canCallOut) dialOut();
        return;
      }
      phone.classList.remove('ringing');
      paused = true;
      const m = modal(
        scene,
        `<div class="call"><div class="call-head">☎ ${esc(call.caller)}</div>${call.dilemma ? `<div class="call-dilemma">${esc(t('dilemma.kicker'))}</div>` : ''}
         <p class="call-text">${esc(call.text)}</p>
         <div class="call-opts">${call.options.map((o, i) => `<button class="btn" data-i="${i}">${esc(o.label)}</button>`).join('')}</div></div>`,
        'phone-modal',
      );
      // Hääl tuleb helistaja eesnimest („Kai (kodu)", „Kertu Ploom, Lõuna Kaja" → Kai, Kertu): sama inimene kõlab igal kõnel samamoodi.
      // Mia on laps, ka siis, kui ta ise helistab.
      const who = callerName(call.caller);
      const callerVoice = { ...voiceFor(who, who === 'Mia' ? { age: 'laps', sex: 'N' } : undefined), phone: true };
      babble(call.text, callerVoice);
      m.box.querySelectorAll<HTMLButtonElement>('[data-i]').forEach((b) =>
        b.addEventListener('click', () => {
          const i = Number(b.dataset.i);
          const o = call.options[i];
          const box = m.box.querySelector('.call-opts')!;
          box.innerHTML = `<p class="call-reply">${esc(o.reply)}</p><button class="btn btn-hang">${esc(t('desk.hangUp'))}</button>`;
          hush();
          babble(o.reply, callerVoice);
          box.querySelector('.btn-hang')!.addEventListener('click', () => {
            hush();
            m.close();
            paused = false;
            answerCall(call, i);
            if (o.endsDay) leaveEarly();
            spent();
          });
        }),
      );
    });

    /** Vastus kõnele. Kulleriga tulnud doosid teevad laua taga ootava vaktsiinisoovija õigeks otsuseks jälle KINNITA. */
    function answerCall(call: PhoneCall, option: number) {
      ses.answer(call, option);
      if (current && ses.current) current = ses.current;
      if (ses.courierServed.length) say('maie', t('vaccine.courier', { n: ses.courierServed.length }));
    }

    /** Arsti enda kõne. Vastus jääb ka vestlusse, et seda saaks pärast toru ärapanekut (ja jätkates) lugeda. */
    function callOut(to: OutCallTo, p?: PatientCase | number): string | undefined {
      const reply = ses.callOut(to, p);
      if (reply === undefined) return undefined;
      say('süsteem', `☎ ${to === 'eri' ? `${ses.extraCall!.who}: ` : ''}${reply}`);
      spent();
      return reply;
    }

    /** Telefon ei helise: arst helistab ise (õele, koju või täna käinud patsiendile). Kell seisab valiku ajal. */
    function dialOut() {
      const wasPaused = paused;
      paused = true;
      const extra = ses.extraCall;
      const all: { to: OutCallTo; label: string }[] = [
        { to: 'maie', label: t(maieLeft ? 'desk.agencyNurse' : 'desk.nurse') },
        { to: 'kai', label: t('outcall.kai') },
        { to: 'mia', label: t('outcall.mia') },
        { to: 'patsient', label: t('outcall.patient') },
        ...(extra ? [{ to: 'eri' as const, label: extra.who }] : []),
        ...DATE_CALL_IDS.map((id) => ({ to: `kp:${id}` as const, label: dateCallWho(id) })),
      ];
      const contacts = ses.contacts.map((to) => all.find((c) => c.to === to)!);
      const list = () =>
        `<div class="call-opts out-list">${contacts
          .map((c) => `<button class="btn out-pick" data-to="${c.to}" ${ses.callable(c.to) ? '' : 'disabled'}>${esc(c.label)}${ses.callable(c.to) ? '' : ` <small>· ${esc(t('outcall.done'))}</small>`}</button>`)
          .join('')}<button class="btn btn-out-cancel">${esc(t('outcall.cancel'))}</button></div>`;
      const m = modal(scene, `<div class="call"><div class="call-head">☎ ${esc(t('outcall.title'))}</div><div class="out-body">${list()}</div></div>`, 'phone-modal');
      const body = m.box.querySelector<HTMLElement>('.out-body')!;
      const close = () => {
        hush();
        m.close();
        paused = wasPaused;
      };
      const talk = (to: OutCallTo, p?: PatientCase | number) => {
        const reply = callOut(to, p);
        if (reply === undefined) return close();
        const date = dateCallOf(to);
        const voice = date ? voiceFor(dateCallWho(date), dateCall(date).voice) : to === 'eri' ? voiceFor(extra!.who) : typeof p === 'object' ? voiceFor(p.name, p.look) : to === 'mia' ? voiceFor('Mia', { age: 'laps', sex: 'N' }) : to === 'maie' ? voiceFor('Maie', { age: 'kesk', sex: 'N' }) : voiceFor('Kai');
        babble(reply, { ...voice, phone: true });
        body.innerHTML = `<p class="call-reply">${esc(reply)}</p><div class="call-opts"><button class="btn btn-hang">${esc(t('desk.hangUp'))}</button></div>`;
        body.querySelector('.btn-hang')!.addEventListener('click', close);
      };
      const wire = () => {
        body.querySelector('.btn-out-cancel')?.addEventListener('click', close);
        body.querySelectorAll<HTMLButtonElement>('.out-pick').forEach((b) =>
          b.addEventListener('click', () => {
            const to = b.dataset.to as OutCallTo;
            if (to === 'eri') {
              // Toru on võetud: siit tagasi ei saa, tuleb midagi vastata.
              m.box.querySelector('.call-head')!.textContent = `☎ ${extra!.who}`;
              babble(extra!.text, { ...voiceFor(extra!.who), phone: true });
              body.innerHTML = `<p class="call-text">${esc(extra!.text)}</p><div class="call-opts">${extra!.options
                .map((o, i) => `<button class="btn out-answer" data-i="${i}">${esc(o.label)}</button>`)
                .join('')}</div>`;
              body.querySelectorAll<HTMLButtonElement>('.out-answer').forEach((x) => x.addEventListener('click', (e) => e.detail > 1 || talk('eri', Number(x.dataset.i))));
              return;
            }
            if (to !== 'patsient') return talk(to);
            body.innerHTML = `<p class="call-text">${esc(t('outcall.pickPatient'))}</p><div class="call-opts">${ses.seenToday
              .map((p, i) => `<button class="btn out-patient" data-i="${i}">${esc(p.name)} <small>· ${esc(p.wants)}</small></button>`)
              .join('')}<button class="btn btn-out-back">${esc(t('outcall.back'))}</button></div>`;
            body.querySelectorAll<HTMLButtonElement>('.out-patient').forEach((x) => x.addEventListener('click', (e) => e.detail > 1 || talk('patsient', ses.seenToday[Number(x.dataset.i)])));
            body.querySelector('.btn-out-back')!.addEventListener('click', () => {
              body.innerHTML = list();
              wire();
            });
          }),
        );
      };
      wire();
    }

    /** Arst läks ära: patsient lahkub vastu võtmata, laud tühjaks. */
    function leaveEarly() {
      visitSeq++;
      setRemote(false);
      stampBtns.forEach((x) => (x.disabled = true));
      followBox.classList.add('hidden');
      vacBox.classList.add('hidden');
      dialog.querySelector('.btn-translate')?.remove();
      aiReady(false);
      clearDesk();
      portrait.innerHTML = '';
      nameplate.textContent = t('desk.free');
      current = null;
      busy = false;
      renderDigilugu();
      say('maie', t(maieLeft ? 'desk.leftEarlyAgency' : 'desk.leftEarly'));
    }

    // Sätted: kell seisab, kuni aken on lahti.
    let pausedBeforeSound = false;
    $('.btn-rules').after(
      settingsButton(t('exit.desk'), '', {
        open: () => {
          pausedBeforeSound = paused;
          paused = true;
        },
        close: () => (paused = pausedBeforeSound),
      }),
    );

    // ---------- Reeglid ----------
    $('.btn-rules').addEventListener('click', () => {
      // Filtrid: täna lisandunud reeglid, kõik, teemad (reeglid võivad olla mitmes) ja päris juhised. Otsing vaatab kõike.
      const prevCount = DAYS.find((d) => d.day === day.day - 1)?.rules.length ?? 0;
      const rules = day.rules.map((text, i) => ({ text: briefing(text, s, day), n: i + 1, fresh: i >= prevCount, topics: topicsOf(text) }));
      const topics = TOPIC_ORDER.filter((x) => rules.some((r) => r.topics.includes(x)));
      const filters = ['tana', 'koik', ...topics, 'real'];
      const chipLabel = (f: string) => (f === 'tana' ? t('rb.today') : f === 'koik' ? t('rb.all') : f === 'real' ? t('reallife.title') : topicLabel(f as RuleTopic));
      let filter = filters.includes(rulebookFilter) ? rulebookFilter : 'tana';
      const dxRows = chartOn(day);
      const links = realLifeFor(day.day);
      const met = guidesMet(s.history, findCase);
      const m = modal(
        scene,
        `<div class="rulebook"><h2>${esc(t('desk.rulebookTitle'))}</h2>
          <p class="rb-sub">${esc(t('desk.rulebookSub', { date: fmtDate(day.date) }))}</p>
          <div class="rb-chips-wrap"><div class="rb-chips">${filters.map((f) => `<button class="btn rb-chip" data-f="${f}">${esc(chipLabel(f))}</button>`).join('')}</div><button class="rb-more rb-more-l" aria-label="${esc(t('rb.moreLeft'))}" tabindex="-1">‹</button><button class="rb-more rb-more-r" aria-label="${esc(t('rb.moreRight'))}" tabindex="-1">›</button></div>
          <input class="rb-search" type="search" placeholder="${esc(t('rb.search'))}" aria-label="${esc(t('rb.searchLabel'))}">
          <div class="rb-body"></div>
          <button class="btn btn-close">${esc(t('desk.close'))}</button></div>`,
        'rules-modal',
      );
      const body = m.box.querySelector<HTMLElement>('.rb-body')!;
      const search = m.box.querySelector<HTMLInputElement>('.rb-search')!;
      const chips = [...m.box.querySelectorAll<HTMLButtonElement>('.rb-chip')];
      const render = () => {
        const q = search.value.trim().toLowerCase();
        const hit = (...s: string[]) => !q || s.some((x) => x.toLowerCase().includes(q));
        // Otsides vaadatakse kõike, filtrist sõltumata.
        const f = q ? 'koik' : filter;
        chips.forEach((c) => c.classList.toggle('on', !q && c.dataset.f === filter));
        const shownRules = rules.filter((r) => (f === 'koik' || (f === 'tana' ? r.fresh : r.topics.includes(f as RuleTopic))) && f !== 'real' && hit(r.text));
        const idHelp = day.digilugu && (f === 'koik' || f === 'tana' || f === 'dok') ? ID_CODE_HELP.filter((r) => hit(r)) : [];
        const dx = f === 'koik' || f === 'tana' || f === 'dx' ? dxRows.filter((r) => hit(DIAGNOSIS_LABEL[r.dx], r.signs, r.action)) : [];
        const real = f === 'koik' || f === 'real' ? links.filter((l) => hit(l.label)) : [];
        const own = f === 'koik' || f === 'real' ? met.filter((g) => hit(g.guide.label, ...g.names, ...guideLinks(g.guide, g.nhs).map((l) => l.label))) : [];
        const html = [
          shownRules.length ? `<ol class="rb-rules">${shownRules.map((r) => `<li value="${r.n}">${r.fresh && f !== 'tana' ? `<span class="rb-new">${esc(t('rb.new'))}</span> ` : ''}${esc(r.text)}</li>`).join('')}</ol>` : '',
          idHelp.length ? `<h3>${esc(t('desk.idCodeTitle'))}</h3><ul>${idHelp.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>` : '',
          dx.length ? `<h3>${esc(t('desk.dxChartTitle'))}</h3><table>${dx.map((r) => `<tr><th>${esc(DIAGNOSIS_LABEL[r.dx])}</th><td>${esc(r.signs)}</td><td>${esc(r.action)}</td></tr>`).join('')}</table>` : '',
          own.length ? `<h3>${esc(t('guide.handbook'))}</h3><ul class="rb-real rb-guides">${own.map((g) => `<li>${guideLinks(g.guide, g.nhs).map(sourceLink).join(' · ')}</li>`).join('')}</ul>${getLocale() === 'en' ? `<p class="rb-real-note">${esc(t('guide.nhsNote'))}</p>` : ''}` : '',
          real.length ? `<h3>${esc(t('reallife.title'))}</h3><p class="rb-real-note">${esc(t('reallife.note'))}</p><ul class="rb-real">${real.map((l) => `<li><a href="${esc(l.url)}" target="_blank" rel="noopener noreferrer">${esc(l.label)}</a></li>`).join('')}</ul>` : '',
        ].join('');
        body.innerHTML = html || `<p class="rb-empty">${esc(t('rb.empty'))}</p>`;
      };
      chips.forEach((c) =>
        c.addEventListener('click', () => {
          filter = rulebookFilter = c.dataset.f!;
          search.value = '';
          render();
        }),
      );
      search.addEventListener('input', render);
      render();
      // Telefonis on filtrid ühes keritavas reas: serv tuhmub ja nool näitab, et kõrval on veel.
      const row = m.box.querySelector<HTMLElement>('.rb-chips')!;
      const wrap = row.parentElement!;
      const edges = () => {
        wrap.classList.toggle('more-l', row.scrollLeft > 4);
        wrap.classList.toggle('more-r', row.scrollLeft + row.clientWidth < row.scrollWidth - 4);
      };
      row.addEventListener('scroll', edges, { passive: true });
      wrap.querySelectorAll<HTMLButtonElement>('.rb-more').forEach((b) =>
        b.addEventListener('click', () => row.scrollBy({ left: (b.classList.contains('rb-more-l') ? -0.7 : 0.7) * row.clientWidth, behavior: 'smooth' })),
      );
      // Valitud filter rea keskele (ainult real endal: scrollIntoView keriks ka lava ja stseeni).
      const on = chips.find((c) => c.dataset.f === filter);
      if (on && row.scrollWidth > row.clientWidth) row.scrollLeft = on.offsetLeft - row.offsetLeft - (row.clientWidth - on.offsetWidth) / 2;
      edges();
      // Reeglite lugemise ajal kell seisab (muidu heliseks telefon kinnikaetud laual välja).
      const wasPaused = paused;
      paused = true;
      m.box.querySelector('.btn-close')!.addEventListener('click', () => {
        paused = wasPaused;
        m.close();
      });
    });

    // ---------- Ootesaal: uus aeg ----------
    /** Uus aeg ootesaalis istujale; Maie kinnitus jääb vestlusse (ka jätkates). */
    function moveToLater(i: number): boolean {
      const r = ses.reschedule(i);
      if (!r) return false;
      if (!r.citation) say(maieLeft ? 'süsteem' : 'maie', t(r.left ? 'reschedule.leftDone' : r.later ? 'sameDay.moved' : 'reschedule.done', { name: r.patient.name }));
      else if (!restoring) citation(r.citation);
      return true;
    }

    waitingBtn?.addEventListener('click', () => {
      if (!ses.canReschedule) return;
      const wasPaused = paused;
      paused = true;
      const m = modal(
        scene,
        `<div class="waiting-room"><h2>${esc(t('reschedule.title'))}</h2>
          <p class="rb-sub">${esc(t('reschedule.intro'))}</p>
          <ol class="wr-list"></ol>
          <button class="btn btn-close">${esc(t('reschedule.close'))}</button></div>`,
        'rules-modal',
      );
      const list = m.box.querySelector('.wr-list') as HTMLElement;
      const render = () => {
        list.innerHTML = queue
          .map((p, i) => {
            const waited = ses.waitedDays(p);
            return `<li><div class="wr-row"><span class="wr-who"><b>${esc(p.name)}</b> · ${esc(p.wants)}${waited ? ` <span class="badge-return">${esc(t('reschedule.waited', { n: waited }))}</span>` : ''}</span>
              <button class="btn btn-small" data-i="${i}" ${ses.canReschedule ? '' : 'disabled'}>${esc(t('reschedule.button'))}</button></div></li>`;
          })
          .join('');
        list.querySelectorAll<HTMLButtonElement>('[data-i]').forEach((b) =>
          b.addEventListener('click', (e) => {
            // Topeltklõpsu teine pool maanduks ümberjoonistatud nimekirjas järgmise patsiendi nupul.
            if (e.detail > 1) return;
            if (!moveToLater(Number(b.dataset.i))) return;
            render();
            hud();
          }),
        );
      };
      render();
      m.box.querySelector('.btn-close')!.addEventListener('click', () => {
        paused = wasPaused;
        m.close();
        spent();
      });
    });

    window.addEventListener('stage-resize', onStageResize);

    // ---------- Vahendid ----------
    scene.querySelectorAll<HTMLButtonElement>('.tool').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!current || busy) return;
        useTool(btn.dataset.tool as Tool);
      });
    });

    drawerBtn?.addEventListener('click', () => {
      if (!current || busy) return;
      const wasPaused = paused;
      paused = true;
      const m = modal(
        scene,
        `<div class="tools-sheet"><h2>🧰 ${esc(t('desk.toolsTitle'))}</h2>
          <div class="ts-list">${day.tools
            .map((tl) => {
              const used = ses.hasUsedTool(tl);
              return `<button class="btn ts-tool${used ? ' used' : ''}" data-tool="${tl}" ${used ? 'disabled' : ''}><span class="ts-icon">${TOOL_LABEL[tl].icon}</span><span class="ts-name">${esc(TOOL_LABEL[tl].name)}${freshTools.includes(tl) ? ` <i class="ts-new">${esc(t('desk.toolNew'))}</i>` : ''}</span>${used ? '<small>✓</small>' : ''}</button>`;
            })
            .join('')}</div>
          <button class="btn btn-close">${esc(t('reschedule.close'))}</button></div>`,
        'rules-modal tools-modal',
      );
      const close = () => {
        paused = wasPaused;
        m.close();
      };
      m.box.querySelectorAll<HTMLButtonElement>('[data-tool]').forEach((b) =>
        b.addEventListener('click', () => {
          close();
          useTool(b.dataset.tool as Tool);
        }),
      );
      m.box.querySelector('.btn-close')!.addEventListener('click', close);
    });
    // Esimesel päeval, kui vahendid on sahtlis, ja iga uue vahendi päeval ütleb õde, kus need on.
    if (drawerBtn && isMobile() && getComputedStyle(drawerBtn).display !== 'none' && freshTools.length) {
      drawerBtn.classList.add('ping');
      say('maie', t('desk.toolDrawerNote', { tools: freshTools.map((tl) => TOOL_LABEL[tl].name).join(', ') }));
    }

    function useTool(tool: Tool, byMaie = false) {
      const used = byMaie ? ses.nurseMeasure(tool) : ses.useTool(tool);
      if (!used) return;
      sfx('tool');
      const r = used.result;
      const tl = TOOL_LABEL[tool];
      say('süsteem', `${tl.icon} ${byMaie ? t('maie.measured', { tool: tl.name }) : tl.name}: ${r ? r.result : t('desk.toolNothing')}`, r?.fact, r ? `${tl.name}: ${r.result}` : undefined);
      spent();
    }

    // ---------- Patsiendi tsükkel ----------
    nextBtn.addEventListener('click', () => {
      if (current || busy) return;
      if (freeSlot()) return;
      if (ses.walkInWaiting) return triage(ses.walkInWaiting);
      if (!ses.canCallNext && ses.canOpenMessage) return openMessage();
      if (!ses.canCallNext) {
        if (ses.ringing) return flash(scene, t('desk.phoneRinging'), 'neutral');
        // Lõpetad varem? Päeva pooleli jäänud kõned, ilma ajata tulijad ja kirjad tulevad ikkagi läbi.
        const pending = ses.nextPendingCall();
        const walkInAt = ses.nextWalkInAt;
        const messageAt = ses.nextMessageAt;
        if (walkInAt !== undefined && (!pending || walkInAt <= pending.atMinute) && (messageAt === undefined || walkInAt <= messageAt)) {
          say('maie', t('walkin.beforeLeave'));
          handle(ses.advance(Math.max(0, walkInAt - ses.minute)));
          hud();
          return;
        }
        if (messageAt !== undefined && (!pending || messageAt <= pending.atMinute)) {
          say('maie', t('inbox.beforeLeave'));
          handle(ses.advance(Math.max(0, messageAt - ses.minute)));
          hud();
          return;
        }
        if (pending) {
          handle(ses.advance(Math.max(0, pending.atMinute - ses.minute)));
          hud();
          say('maie', t('desk.callBeforeLeave'));
          return;
        }
        return finish();
      }
      callNext();
    });

    /** Ilma ajata tulija: õde räägib, mida ta ootesaalis kuulis; arst võtab vahele või annab aja. Kell seisab. */
    function triage(p: PatientCase) {
      const w = p.walkIn!;
      paused = true;
      const nurse = maieLeft ? t('desk.agencyNurse') : t('desk.nurse');
      const m = modal(
        scene,
        `<div class="walkin"><div class="call-head">🚪 ${esc(t('walkin.head', { name: p.name }))}</div>
         <div class="walkin-body"><div class="walkin-face">${patientSvg(p.look, { mood: moodOf(p) })}</div>
         <div><div class="walkin-who">${esc(t('walkin.nurseSays', { nurse }))}</div><p class="call-text">${esc(w.triage)}</p></div></div>
         <p class="walkin-status">${esc(t('walkin.status', { clock: fmtClock(ses.minute), n: queue.length }))}</p>
         <div class="call-opts"><button class="btn" data-c="vastu">${esc(t('walkin.accept'))}</button><button class="btn" data-c="aeg">${esc(t('walkin.book'))}</button></div></div>`,
        'phone-modal walkin-modal',
      );
      m.box.querySelectorAll<HTMLButtonElement>('[data-c]').forEach((b) =>
        b.addEventListener('click', () => {
          const choice = b.dataset.c as 'vastu' | 'aeg';
          const r = ses.triage(choice);
          if (!r) return m.close();
          const done = () => {
            m.close();
            paused = false;
            if (r.citation) citation(r.citation);
            hud();
          };
          if (choice === 'vastu') {
            say('maie', t('walkin.accepted'));
            return done();
          }
          const box = m.box.querySelector('.call-opts')!;
          box.innerHTML = `<p class="call-reply">${esc(p.name.split(' ')[0])}: ${esc(w.bookedReply)}</p><button class="btn btn-walkin-close">${esc(t('walkin.close'))}</button>`;
          box.querySelector('.btn-walkin-close')!.addEventListener('click', done);
        }),
      );
    }

    /** Laud vabanes: kui arst on graafikust ees, kutsub Maie vabale ajale hommikul helistanuid (src/rules/sameDay.ts). */
    function freeSlot(): boolean {
      if (current || busy || finished) return false;
      const added = ses.offerFreeSlot();
      if (!added.length) return false;
      const key = added.length > 1 ? (maieLeft ? 'sameDay.addedManyAgency' : 'sameDay.addedMany') : maieLeft ? 'sameDay.addedAgency' : 'sameDay.added';
      newTurn();
      say('maie', t(key, { name: added[0].name, n: added.length }));
      hud();
      return true;
    }

    /** Kutsutud, aga kedagi ei tule: õde selgitab ja järjekord liigub edasi. */
    function noShow({ patient, reason }: NoShow) {
      busy = true;
      stopTalk();
      dialog.innerHTML = '';
      nameplate.textContent = t('noshow.nameplate', { name: patient.name });
      say('süsteem', t('noshow.nobody', { name: patient.name }));
      hud();
      setTimeout(() => {
        say('maie', reason.text);
        busy = false;
        if (!freeSlot()) hud();
      }, 1200);
    }

    function callNext() {
      const missing = ses.takeNoShow();
      if (missing) return noShow(missing);
      const arrival = ses.next()!;
      current = arrival.patient;
      stopTalk();
      talkMood = undefined;
      setRemote(false);
      followBox.classList.add('hidden');
      vacBox.classList.add('hidden');
      aiReady(false);
      busy = true;
      sfx('door');
      later(() => sfx('paper'), 450);
      portrait.innerHTML = patientSvg(current.look, { mood: moodOf(current), animate: true });
      portrait.classList.remove('leave');
      portrait.classList.add('enter');
      const rebooked = ses.waitedDays(current) > 0;
      nameplate.innerHTML = `${current.walkIn ? `<span class="badge-walkin">${esc(t('walkin.badge'))}</span> ` : ''}${rebooked ? `<span class="badge-walkin">${esc(t('reschedule.badge'))}</span> ` : ''}${esc(current.companion ? t('desk.withCompanion', { name: current.name, companion: current.companion, wants: current.wants }) : t('desk.wants', { name: current.name, wants: current.wants }))}${foreignLanguage(current) ? ` <span class="badge-lang">${esc(t(`desk.lang.${current.language!}`))}</span>` : ''}`;
      dialog.innerHTML = '';
      dialog.classList.remove('translated');
      hud();
      clearSlips();
      const visit = ++visitSeq;
      const live = () => visit === visitSeq && !!current;
      later(() => {
        if (!live() || !current) return;
        if (ses.leftWaiting(current) && !maieLeft) say('maie', t('reschedule.maieNote'));
        if (current.maieNote && !maieLeft) say('maie', current.maieNote);
        if (ses.maieHint) say('maie', ses.maieHint);
        current.lines.forEach((l, i) =>
          later(() => live() && current && say('patsient', l.text, l.fact, l.factLabel, current.companion && !l.byPatient ? current.companion : undefined, l.translation), 350 * i),
        );
        const his = ses.resident;
        if (his) later(() => live() && current && say('resident', his.text), 350 * current.lines.length);
        offerTranslation();
        // Kui laual on kink, mainib patsient seda oma jutu lõpus.
        if (!restoring) remarkOnGift(live);
        current.documents.forEach((d, i) => later(() => live() && placeDoc(d, i), 250 + i * 220));
        if (current.bribe) later(() => live() && current?.bribe && placeBribe(current), 900);
        renderDigilugu();
        renderFollowUps();
        renderVaccineOffer();
        aiReady(ses.canAskAi);
        busy = false;
        stampBtns.forEach((b) => (b.disabled = false));
        hud();
      }, 500);
    }

    function remarkOnGift(live = () => true) {
      const remark = ses.giftRemark();
      if (remark && current) later(() => live() && current && say('patsient', remark), 350 * current.lines.length);
    }

    // ---------- Arvutitöö: kiri ----------
    /** Kiri arvutis: ekraanil saatja ja tekst, manused laual, läbi vaadata ei saa. */
    function openMessage(index = 0) {
      const opened = ses.openMessage(index);
      if (!opened) return;
      const m = opened.patient;
      current = m;
      setRemote(true);
      followBox.classList.add('hidden');
      vacBox.classList.add('hidden');
      aiReady(false);
      busy = true;
      const channel = m.remote?.channel ?? 'padi';
      portrait.classList.remove('leave', 'enter');
      portrait.innerHTML = `<div class="padi-screen padi-${channel}"><div class="padi-bar">${esc(t(`inbox.channel.${channel}`))}</div>
        <div class="padi-body"><div class="padi-avatar">${channel === 'ekonsult' ? '🩺' : patientSvg(m.look, { mood: moodOf(m) })}</div>
        <div class="padi-from"><b>${esc(m.name)}</b><br><span>${esc(m.wants)}</span></div></div></div>`;
      nameplate.innerHTML = `<span class="badge-walkin">${esc(t(`inbox.badge.${channel}`))}</span> ${esc(t('desk.wants', { name: m.name, wants: m.wants }))}`;
      dialog.innerHTML = '';
      dialog.classList.remove('translated');
      if (opened.late) say('maie', t('inbox.lateNote', { b: LATE_BURNOUT }));
      if (channel === 'ode') say('maie', m.remote!.text);
      else say('patsient', m.remote!.text, undefined, undefined, m.name);
      hud();
      clearSlips();
      const visit = ++visitSeq;
      const live = () => visit === visitSeq && !!current;
      later(() => {
        if (!live() || !current) return;
        current.documents.forEach((d, i) => later(() => live() && placeDoc(d, i), 100 + i * 180));
        renderDigilugu();
        renderFollowUps();
        aiReady(ses.canAskAi);
        busy = false;
        stampBtns.forEach((b) => (b.disabled = false));
        hud();
      }, 250);
    }

    // ---------- Lisaküsimused ----------
    function renderFollowUps() {
      const fus = current?.followUps ?? [];
      followBox.classList.toggle('hidden', !ses.canAskFollowUp);
      if (!fus.length) return (followBox.innerHTML = '');
      followBox.innerHTML = fus
        .map((f, i) => (ses.hasAsked(i) ? '' : `<button class="btn fu" data-i="${i}">${esc(f.question)}</button>`))
        .join('');
      followBox.querySelectorAll<HTMLButtonElement>('.fu').forEach((b) =>
        b.addEventListener('click', () => {
          if (!current || busy) return;
          const f = ses.askFollowUp(Number(b.dataset.i));
          if (!f) return;
          say('arst', f.question);
          say('patsient', f.answer, f.fact, f.factLabel ?? f.answer, current.companion && !f.byPatient ? current.companion : undefined, f.translation);
          spent();
          if (f.effects?.listSize && f.effects.listSize < 0) flash(scene, t('desk.followUpOffended'), 'bad');
          renderFollowUps();
        }),
      );
    }

    // ---------- Vaktsiini pakkumine ----------
    /** Vaktsiin või eluviis: arst võtab teema üles, kuulab vastuväite ära ja valib vastuse. */
    function renderVaccineOffer() {
      const h = current?.hesitant;
      vacBox.classList.toggle('hidden', !h || !ses.canPersuade);
      if (!h) return (vacBox.innerHTML = '');
      const vaccine = h.topic === 'vaktsiin';
      const topic = h.topic as Exclude<CounselTopic, 'vaktsiin'>;
      const offer = vaccine ? t('vaccine.offer') : t(`counsel.offer.${topic}`);
      vacBox.innerHTML = `<button class="btn btn-offer">${esc(offer)}</button>`;
      vacBox.querySelector('.btn-offer')!.addEventListener('click', () => {
        if (!current || busy) return;
        say('arst', vaccine ? t('vaccine.offerLine') : t(`counsel.line.${topic}`));
        say('patsient', h.worry, undefined, undefined, current.companion);
        // Vastusevariantide ajaks lisaküsimused peitu: muidu surutakse dialoog (ja patsiendi mure) üherealiseks.
        followBox.classList.add('hidden');
        vacBox.innerHTML = `<div class="fu-head">${esc(t('vaccine.head'))}</div>${h.options.map((o, i) => `<button class="btn fu vo" data-i="${i}">${esc(o.text)}</button>`).join('')}<button class="btn fu vo-back">${esc(t('vaccine.back'))}</button>`;
        // Tagasi: vastust ei valitud (aega ei kulunud), lisaküsimused tulevad tagasi.
        vacBox.querySelector('.vo-back')!.addEventListener('click', () => {
          if (!current || busy) return;
          renderVaccineOffer();
          followBox.classList.toggle('hidden', !ses.canAskFollowUp || !current.followUps?.length);
        });
        vacBox.querySelectorAll<HTMLButtonElement>('.vo').forEach((b) =>
          b.addEventListener('click', (e) => {
            if (!current || busy || e.detail > 1) return;
            const r = ses.persuade(Number(b.dataset.i));
            if (!r) return;
            const c = current;
            say('arst', r.option.text);
            say('patsient', r.option.reply, undefined, undefined, c.companion);
            const res = r.option.result;
            portrait.innerHTML = patientSvg(c.look, { mood: res === 'veendunud' ? 'roomus' : res === 'arritatud' ? 'vihane' : moodOf(c) });
            if (r.vaccinated && !maieLeft) say('maie', t(r.vaccinated === 'now' ? 'vaccine.givenNow' : 'vaccine.givenWaiting'));
            flash(scene, vaccine ? t(res === 'veendunud' ? 'vaccine.convinced' : res === 'arritatud' ? 'vaccine.irritated' : 'vaccine.neutral') : t(`counsel.flash.${res}`, { fee: COUNSEL_FEE }), res === 'veendunud' ? 'good' : res === 'arritatud' ? 'bad' : 'neutral');
            vacBox.classList.add('hidden');
            followBox.classList.toggle('hidden', !ses.canAskFollowUp || !c.followUps?.length);
            spent();
          }),
        );
      });
    }

    function renderDigilugu() {
      if (!dlBody) return;
      if (!current) {
        dlPanel?.classList.remove('open');
        dlToggle?.classList.remove('on');
        dlBody.innerHTML = `<div class="dl-empty">${esc(t('desk.dlWaiting'))}</div>`;
        return;
      }
      const idDoc = current.documents.find((d) => d.kind === 'id');
      const code = current.dlSubject ? `${current.dlSubject.code} (${current.dlSubject.name})` : (idDoc?.fields.find((f) => f.fact === 'id.kood')?.value ?? '–');
      const entries = current.digilugu ?? [];
      if (dlToggle) {
        dlToggle.classList.remove('ping');
        void dlToggle.offsetWidth;
        dlToggle.classList.add('ping');
      }
      if (!ses.recordVisible) {
        // Elektrikatkestus: digilugu ei tööta, paberkaardi saab arhiivist tuua (kirjal paberkaarti pole).
        dlBody.innerHTML = `<div class="dl-empty dl-power">⚡ ${esc(t('desk.dlPowerOut'))}</div>${
          ses.canFetchPaperCard ? `<button class="btn dl-paper">${esc(t('desk.paperCard'))}</button>` : ''
        }`;
        dlBody.querySelector('.dl-paper')?.addEventListener('click', () => {
          if (busy || !ses.fetchPaperCard()) return;
          sfx('paper');
          renderDigilugu();
          spent();
        });
        return;
      }
      const paper = ses.powerOut;
      const ins = current.uninsuredSince ? t('desk.dlUninsured', { date: fmtDate(current.uninsuredSince) }) : t('desk.dlInsured');
      const insRow = paper
        ? `<div class="dl-ins dl-ins-paper">${esc(t('desk.dlPaperIns'))}</div>`
        : `<div class="dl-ins ${current.uninsuredSince ? 'dl-ins-no' : ''}"><span class="fact" data-fact="kindlustus" data-label="${esc(ins)}">${esc(ins)}</span></div>`;
      dlBody.innerHTML = `<div class="dl-q">${esc(paper ? t('desk.dlPaper', { name: current.name }) : t('desk.dlQuery', { code }))}</div>${insRow}${
        entries.length
          ? entries
              .map((e) => {
                const txt = t('desk.dlRow', { date: fmtDate(e.date), text: e.text });
                return `<div class="dl-row">${e.fact ? `<span class="fact" data-fact="${e.fact}" data-label="${esc(txt)}">${esc(txt)}</span>` : esc(txt)}</div>`;
              })
              .join('')
          : `<div class="dl-empty">${esc(t('desk.dlEmpty'))}</div>`
      }`;
    }

    /** Paberi algkoht: mobiilis virn vasakul, laual kaks veergu. */
    function docSpot(i: number): { left: number; top: number } {
      if (isMobile()) {
        // Kitsas laud: 2×2 ruudustik (parem veerg algab telefoni ja digiloo nupu alt); viies ja edasi lähevad
        // nihkega samade kohtade peale.
        const col = i % 2;
        const row = Math.floor((i % 4) / 2);
        const layer = Math.floor(i / 4);
        const w = surface.clientWidth || 390;
        const h = surface.clientHeight || 340;
        const rowH = Math.max(56, Math.floor((h - 52) / 2));
        return { left: (col ? Math.floor(w / 2) + 2 : 4) + layer * 12, top: (col ? 56 : 4) + row * rowH + layer * 16 };
      }
      return { left: 24 + (i % 2) * 290 + Math.floor(i / 2) * 40, top: 158 + Math.floor(i / 2) * 190 + (i % 2) * 18 };
    }

    /**
     * Paber ei tohi algul jääda vahendite, templite või kirja riba alla: neid ei saa klõpsuga ette tuua (teise paberi
     * saab). Liiga madalale jääv paber tõuseb, kuni mahub riba kohale (võib siis teist paberit osaliselt katta).
     */
    function fitAboveTray(node: HTMLElement) {
      const k = getScale() || 1;
      const top0 = surface.getBoundingClientRect().top;
      const bars = ['.tools', '.remote-bar', '.stampbar']
        .map((sel) => scene.querySelector<HTMLElement>(sel))
        .filter((b): b is HTMLElement => !!b && !b.classList.contains('hidden') && b.offsetHeight > 0);
      if (!bars.length) return;
      const limit = Math.min(...bars.map((b) => (b.getBoundingClientRect().top - top0) / k)) - 6;
      // Telefonis on parema veeru kohal telefon ja digiloo nupp (vt docSpot).
      const minTop = isMobile() && node.offsetLeft > surface.clientWidth / 2 - 10 ? 56 : 4;
      // Väga madal laud (320 px telefon): paber, mis riba kohale ei mahu, läheb tihedamaks (silt ja väärtus ühel real).
      node.classList.remove('doc-tight', 'doc-plain');
      if (node.offsetHeight > limit - minTop) node.classList.add('doc-tight');
      // Suur kiri: paber, mis ka tihedana ei mahu, saab tavalise suurusega kirja (vt style.css „Suur kiri").
      if (node.offsetHeight > limit - minTop && bigText()) node.classList.add('doc-plain');
      if (node.offsetTop + node.offsetHeight > limit) node.style.top = `${Math.max(minTop, Math.floor(limit - node.offsetHeight))}px`;
    }

    /** Lava kuju muutus: paigutuse vahetusel laotakse paberid uuesti, muidu tuuakse laualt välja jäänud tagasi. */
    function onStageResize(e: Event) {
      const changed = (e as CustomEvent<{ layoutChanged: boolean }>).detail?.layoutChanged;
      surface.querySelectorAll<HTMLElement>('.doc').forEach((node, i) => {
        if (changed) {
          const p = docSpot(i);
          node.style.left = `${p.left}px`;
          node.style.top = `${p.top}px`;
          fitAboveTray(node);
        }
        node.style.left = `${Math.max(0, Math.min(surface.clientWidth - 60, node.offsetLeft))}px`;
        node.style.top = `${Math.max(0, Math.min(surface.clientHeight - 40, node.offsetTop))}px`;
      });
      // Kingid: paigutus muutus (arvuti ↔ telefon) → algkohale; muidu ainult laua piiridesse.
      giftNodes.forEach((node, i) => {
        if (changed) {
          const p = giftSpot(i);
          node.style.left = `${p.left}px`;
          node.style.top = `${p.top}px`;
        }
        node.style.left = `${Math.max(0, Math.min(surface.clientWidth - node.offsetWidth, node.offsetLeft))}px`;
        node.style.top = `${Math.max(0, Math.min(surface.clientHeight - node.offsetHeight, node.offsetTop))}px`;
      });
    }

    /** Laual oleva paberi kopeerimine ilma aknata (jätkates korratakse tegevused üle). */
    const copyPaper = new Map<string, (line: number) => void>();
    function placeDoc(d: Document, i: number) {
      const node = el(`<div class="doc doc-${d.kind}">
        <div class="doc-title">${esc(d.title)}</div>
        ${d.photo ? `<div class="doc-photo fact" data-fact="id.foto" data-label="${esc(t('desk.photoLabel'))}">${patientSvg(d.photo)}</div>` : ''}
        <div class="doc-fields">${d.fields
          .map(
            (f) =>
              `<div class="df"><span class="df-l">${esc(f.label)}</span> ${
                f.fact ? `<span class="fact df-v" data-fact="${f.fact}" data-label="${esc(`${f.label}: ${f.value}`)}">${esc(f.value)}</span>` : `<span class="df-v">${esc(f.value)}</span>`
              }</div>`,
          )
          .join('')}</div>
        ${d.evidence ? (ses.hasEvidence(d.evidenceId) ? `<button class="btn btn-evidence" data-doc="${esc(d.title)}" disabled>${esc(t('desk.alreadyCopied'))}</button>` : `<button class="btn btn-evidence" data-doc="${esc(d.title)}">${esc(t('desk.copyEvidence'))}</button>`) : ''}
      </div>`);
      const spot = docSpot(i);
      node.style.left = `${spot.left}px`;
      node.style.top = `${spot.top}px`;
      surface.appendChild(node);
      fitAboveTray(node);
      bringToFront(node);
      makeDraggable(node, surface, getScale);
      node.addEventListener('pointerdown', () => bringToFront(node));
      const evBtn = node.querySelector('.btn-evidence') as HTMLButtonElement | null;
      evBtn?.addEventListener('click', () => {
        // Lahkumise animatsiooni ajal (otsus tehtud) või järgmise patsiendi ajal ei saa enam kopeerida.
        if (busy || !current || !current.documents.includes(d) || ses.hasEvidence(d.evidenceId)) return;
        // Mängija joonib alla rea, mis MegaKliiniku väite ümber lükkab. Kas see oli õige, selgub õhtul.
        const lines = d.fields.map((f, k) => `<button class="btn dx-pick" data-dx="${k}"><small>${esc(f.label)}</small><b>${esc(f.value)}</b></button>`).join('');
        const claim = evidenceOf(d)!.proof!.claim;
        pickAfter(
          `${esc(t('desk.proofHead'))}<p class="proof-claim">${esc(t('desk.proofClaim', { claim }))}</p><p class="proof-hint">${esc(t('desk.proofHint'))}</p>`,
          lines,
          'dx-proof',
          (line) => copy(Number(line)),
        );
      });
      function copy(line: number) {
        ses.collectEvidence(d.title, d.evidenceId!, line);
        node.querySelectorAll('.df')[line]?.classList.add('underlined');
        evBtn!.disabled = true;
        evBtn!.textContent = t('desk.copied');
        spent();
        flash(scene, t('desk.evidenceAdded'), 'good');
      }
      if (d.evidenceId) copyPaper.set(d.evidenceId, copy);
    }

    /**
     * Kingid laual: samal pinnal mis paberid, nii et puudutus toob ette kas kingi või paberi. Päeva lõpuni: laua
     * tühjendamisel pannakse need tagasi. Telefonis telefoni all, arvutis paberite ja ekraani vahel (alanurgas jääksid
     * need vahendite riba alla); lohistatavad.
     */
    const giftNodes: HTMLElement[] = [];
    function giftSpot(n: number) {
      const size = isMobile() ? 48 : 76;
      const left = isMobile() ? surface.clientWidth - size - 4 - Math.floor(n / 3) * (size + 4) : 522 - Math.floor(n / 4) * (size + 4);
      const top = isMobile() ? 54 + (n % 3) * (size + 2) : 160 + (n % 4) * (size + 2);
      return { left: Math.max(0, left), top: Math.max(0, top) };
    }
    function placeGift(gift: Gift) {
      const node = el(`<div class="gift" role="img" title="${esc(gift.item)}" aria-label="${esc(gift.item)}">${giftArt(gift.icon)}</div>`);
      const spot = giftSpot(giftNodes.length);
      node.style.left = `${spot.left}px`;
      node.style.top = `${spot.top}px`;
      giftNodes.push(node);
      surface.appendChild(node);
      bringToFront(node);
      makeDraggable(node, surface, getScale, true);
    }
    /** Laud tühjaks (paberid ära), kingid jäävad. */
    function clearDesk() {
      surface.innerHTML = '';
      giftNodes.forEach((g) => surface.appendChild(g));
    }

    function placeBribe(c: PatientCase) {
      const b = c.bribe!;
      const node = el(`<div class="doc doc-bribe"><div class="doc-title">🎁 ${esc(b.item)}</div><p>${esc(b.text)}</p><button class="btn btn-take">${esc(t('desk.takeBribe'))}</button></div>`);
      // Telefonis läheb kink paberite ruudustikku järgmisele vabale kohale.
      const spot = isMobile() ? docSpot(c.documents.length) : { left: 354, top: 340 };
      node.style.left = `${spot.left}px`;
      node.style.top = `${spot.top}px`;
      surface.appendChild(node);
      bringToFront(node);
      if (!isMobile()) fitAboveTray(node);
      makeDraggable(node, surface, getScale);
      node.querySelector('.btn-take')!.addEventListener('click', (e) => {
        if (ses.current !== c) return; // otsus on tehtud, patsient lahkub — kinki enam ei võeta
        const gift = ses.takeBribe();
        // Vastu võetud kink jääb päeva lõpuni lauale: järgmised patsiendid näevad seda.
        if (gift) {
          sfx('gift');
          placeGift(gift);
        }
        (e.target as HTMLButtonElement).replaceWith(el(`<em>${esc(t(maieLeft ? 'desk.bribeTakenAgency' : 'desk.bribeTaken'))}</em>`));
      });
    }


    stampBtns.forEach((b) =>
      b.addEventListener('click', () => {
        if (!current || busy) return;
        const stamp = b.dataset.stamp as Stamp;
        if (stamp === 'keeldu' && ses.needsRefusal) return pickRefusal();
        // Haige inimese otsus vajab diagnoosi: see valitakse pärast templit. E-konsultatsioon ja paber ei vaja.
        if (day.diagnosis && current.diagnosis && stamp !== 'keeldu' && stamp !== 'ekonsult') return pickDx(stamp);
        decide(stamp);
      }),
    );

    /** Valik templi järel. „Tagasi" jätab otsuse tegemata. Kell seisab, kuni aken on lahti. */
    function pickAfter(head: string, options: string, cls: string, pick: (id: string) => void) {
      const wasPaused = paused;
      paused = true;
      const m = modal(
        scene,
        `<div class="dx-head">${head}</div>
         <div class="dx-list">${options}</div>
         <button class="btn btn-small dx-back">${esc(t('desk.dxBack'))}</button>`,
        `dx-modal ${cls}`,
      );
      const close = () => {
        m.close();
        paused = wasPaused;
      };
      m.box.querySelectorAll<HTMLButtonElement>('.dx-pick').forEach((b) =>
        b.addEventListener('click', () => {
          close();
          if (current && !busy) pick(b.dataset.dx!);
        }),
      );
      m.box.querySelector('.dx-back')!.addEventListener('click', close);
    }

    function pickDx(stamp: Stamp) {
      // „Terve (simulant)" ei sobi kinnitava otsuse juurde: terve inimese õige otsus on KEELDU, mis diagnoosi ei küsi.
      const list = (day.diagnoses ?? (Object.keys(DIAGNOSIS_LABEL) as Diagnosis[])).filter((d) => d !== 'terve');
      const options = list.map((d) => `<button class="btn dx-pick" data-dx="${d}">${esc(DIAGNOSIS_LABEL[d])}</button>`).join('');
      pickAfter(esc(t('desk.dxHead', { stamp: STAMP_LABEL[stamp] })), options, 'dx-diagnosis', (d) => decide(stamp, d as Diagnosis));
    }

    /** Küsitakse iga keeldumise järel, ka vale: muidu reedaks küsimus, kas otsus oli õige. */
    function pickRefusal() {
      const options = refusalChoices(day.day)
        .map((r) => `<button class="btn dx-pick" data-dx="${r}"><b>${esc(REFUSAL_LABEL[r])}</b><small>${esc(t(`refusal.${r}.hint`))}</small></button>`)
        .join('');
      pickAfter(esc(t('refusal.head', { stamp: STAMP_LABEL.keeldu })), options, 'dx-refusal', (r) => decide('keeldu', undefined, r as RefusalReason));
    }

    function decide(stamp: Stamp, dx?: Diagnosis, refusal?: RefusalReason) {
      const c = current!;
      visitSeq++; // patsient lahkub: tema hilinenud read ja paberid ei tule enam
      busy = true;
      stampBtns.forEach((x) => (x.disabled = true));
      const wasMessage = ses.isMessage;
      sfx('stamp');
      // Pooleli jutt katkeb: patsient vastab otsusele oma reaktsiooniga.
      stopTalk();
      talkMood = reactionTo(stamp, c);
      const { overBudget, ownCost, vaccine, citation: cite, invited, condition, confessions = [], resident } = ses.decide(stamp, dx, refusal);
      if (invited) flash(scene, t('inbox.invited'), 'neutral');
      if (overBudget) flash(scene, t('desk.overBudget', { n: ownCost }), 'neutral');
      if (vaccine === 'wasted') flash(scene, t('vaccine.wasted'), 'bad');
      if (vaccine === 'waiting') flash(scene, t('vaccine.waiting'), 'neutral');

      // Tempel dokumendile
      const target = surface.querySelector('.doc-avaldus, .doc-retsept, .doc-saatekiri_soov, .doc-kliinik, .doc-muu') as HTMLElement | null;
      const mark = el(`<div class="stamp-mark mark-${stamp}">${esc(STAMP_MARK[stamp])}</div>`);
      (target ?? surface).appendChild(mark);
      followBox.classList.add('hidden');
      vacBox.classList.add('hidden');
      aiReady(false);
      // Pärast otsust pole enam midagi varjata: hüvastijätt tuleb alati koos tõlkega.
      dialog.querySelector('.btn-translate')?.remove();
      newTurn();
      // Õige otsuse järel ütleb arst välja, mis ei klappinud, ja patsient tunnistab.
      for (const d of confessions) {
        say('arst', d.question);
        say('patsient', d.answer, undefined, undefined, c.companion, d.translation);
        dialog.lastElementChild?.classList.add('tr-show');
      }
      const reply = invited ? (c.reply?.vastuvott ?? t('inbox.invitedReply')) : c.reply?.[stamp];
      if (reply) {
        say(c.remote?.channel === 'ode' ? 'maie' : 'patsient', reply, undefined, undefined, c.companion, c.replyTranslation?.[stamp]);
        dialog.lastElementChild?.classList.add('tr-show');
      }
      // Alles pärast otsust: enne reedaks juhend, mis haigus see on. Kutsutu tuleb homme, tema juhtum on veel lahtine.
      const guides = invited ? [] : caseLinks(c);
      if (guides.length) {
        say('süsteem', `📘 ${t('guide.after')} `);
        const line = dialog.lastElementChild as HTMLElement;
        line.classList.add('line-guide');
        line.insertAdjacentHTML('beforeend', guides.map(sourceLink).join(' · '));
        reveal(line);
      }
      if (!wasMessage) portrait.innerHTML = patientSvg(c.look, { mood: reactionTo(stamp, c), animate: true });

      setTimeout(() => {
        portrait.classList.remove('enter');
        portrait.classList.add('leave');
        surface.querySelectorAll('.doc').forEach((d) => d.classList.add('doc-out'));
        setTimeout(() => {
          clearDesk();
          portrait.innerHTML = '';
          nameplate.textContent = t('desk.free');
          current = null;
          busy = false;
          setRemote(false);
          renderDigilugu();
          if (resident) say('resident', t(`twist.resident.${resident}`));
          if (cite) citation(cite);
          if (condition) infoSlip(condition);
          if (!freeSlot()) hud();
        }, 450);
      }, 1100 + confessions.length * 1800);
    }

    function citation({ name, reason, fine, warningsLeft }: Citation) {
      if (day.twist === 'kontroll' && fine) {
        say('süsteem', t('twist.kontroll.noted'));
        const insp = scene.querySelector<HTMLElement>('.inspector');
        if (insp) {
          insp.classList.remove('writing');
          void insp.offsetWidth;
          insp.classList.add('writing');
        }
      }
      const slip = el(`<div class="citation"><div class="ct-head">${esc(t('desk.citeHead', { kind: fine ? t('desk.citeFine') : t('desk.citeWarning') }))}</div>
        <div class="ct-body">${esc(t('desk.citePatient', { name }))}<br>${esc(reason)}</div>
        <div class="ct-foot">${esc(fine ? t('desk.citeFineAmount', { fine }) : warningsLeft === undefined ? t('desk.citeMessageWarningText') : warningsLeft ? t('desk.citeWarningsLeftText', { n: warningsLeft }) : t('desk.citeWarningText'))}</div></div>`);
      scene.appendChild(slip);
      const kill = () => slip.remove();
      slip.addEventListener('click', kill);
      setTimeout(kill, 7000);
    }

    /** Vaimse tervise teema: pärast otsust saab lugeda, mis haigus see oli ja kust päriselt abi saab. */
    function infoSlip(id: ConditionId) {
      scene.querySelector('.mh-slip')?.remove();
      const slip = el(`<div class="mh-slip"><button class="btn btn-mh">${esc(t('mh.button', { title: CONDITIONS[id].title }))}</button><button class="btn btn-small btn-mh-x" aria-label="×">×</button></div>`);
      scene.appendChild(slip);
      const timer = setTimeout(() => slip.remove(), 15000);
      slip.querySelector('.btn-mh-x')!.addEventListener('click', () => {
        clearTimeout(timer);
        slip.remove();
      });
      slip.querySelector('.btn-mh')!.addEventListener('click', () => {
        clearTimeout(timer);
        slip.remove();
        const wasPaused = paused;
        paused = true;
        openConditionCard(scene, id, () => (paused = wasPaused));
      });
    }

    function finish() {
      finished = true;
      setRinging(false);
      stopTalk();
      cancelAnimationFrame(raf);
      window.removeEventListener('stage-resize', onStageResize);
      stopKeeping();
      const result = ses.finish();
      scene.remove();
      resolve(result);
    }

    /** Teeb pooleli visiidi tegevused laua nuppudega uuesti läbi: jutt, paberid ja tulemused on nagu enne lahkumist. */
    function restore() {
      restoring = true;
      if (day.twist === 'elekter' && !ses.powerOut) twistBadge?.remove();
      ses.result.gifts?.forEach(placeGift);
      say('maie', t('desk.resumed', { time: fmtClock(ses.minute) }));
      const press = (box: ParentNode | null, sel: string) => box?.querySelector<HTMLButtonElement>(sel)?.click();
      let remarked = false;
      // Kõne vahele võib jääda muud: templi järel leiab Maie vaba aja ka siis, kui arst juba telefonis on.
      let call: PhoneCall | undefined;
      for (const action of tail) {
        const [name, a, b] = action;
        if (name === 'advance') {
          ses.minute = a as number;
          handle(ses.advance(0));
        } else if (name === 'next') callNext();
        else if (name === 'openMessage') openMessage((a as number) ?? 0);
        else if (name === 'offerFreeSlot') freeSlot();
        else if (name === 'reschedule') moveToLater(a as number);
        else if (name === 'giftRemark') {
          remarked = true;
          remarkOnGift();
        } else if (name === 'askFollowUp') press(followBox, `[data-i="${a}"]`);
        else if (name === 'useTool') useTool(a as Tool);
        else if (name === 'nurseMeasure') useTool(a as Tool, true);
        else if (name === 'askMaie') askMaie();
        else if (name === 'drinkCoffee') drinkCoffee(a as number);
        else if (name === 'translate') press(dialog, '.btn-translate');
        else if (name === 'askAi') aiBtn?.click();
        else if (name === 'fetchPaperCard') press(dlBody, '.dl-paper');
        else if (name === 'takeBribe') press(surface, '.btn-take');
        else if (name === 'collectEvidence') copyPaper.get(b as string)?.(action[3] as number);
        else if (name === 'persuade') {
          press(vacBox, '.btn-offer');
          press(vacBox, `.vo[data-i="${a}"]`);
        } else if (name === 'callOut') callOut(a as OutCallTo, typeof b !== 'number' ? undefined : a === 'eri' ? b : ses.seenToday[b]);
        else if (name === 'pickUp') call = ses.pickUp();
        else if (name === 'answer') answerCall(call!, a as number);
        else replay(ses, [action]);
      }
      phone.classList.toggle('ringing', !!ses.ringing);
      dlToggle?.classList.remove('ping');
      restoring = false;
      hud();
      return remarked;
    }

    const remarked = resumed && restore();
    if (store && !test) {
      recorder = new DayRecorder(ses, done, keep);
      stopKeeping = onLeave(keep);
    }
    hud();
    if (resumed) {
      // Salvestati enne, kui patsient jõudis rääkima hakata.
      if (!remarked && current && !ses.isMessage) remarkOnGift();
      return;
    }
    say('maie', day.day === 1 ? (s.doctorName ? t('desk.welcomeName', { name: s.doctorName }) : t('desk.welcome')) : ses.maie ? t(`maie.morning.${ses.maie}`) : t('desk.morning'));
    if (ses.newHelp) say('maie', t(`maie.new.${ses.newHelp}`));
    if (ses.taught) say('resident', t(`twist.resident_tagasi.${ses.taught}`));
    const back = queue.filter((p) => ses.waitedDays(p) > 0).length;
    if (back) say('maie', t('reschedule.back', { n: back }));
    const dv = ses.delivery;
    if (dv?.sick) say('maie', t('vaccine.sick', { name: dv.sick }));
    if (dv) say('maie', t('vaccine.morning', { n: dv.doses, served: dv.served.length ? t('vaccine.morningServed', { n: dv.served.length }) : t('vaccine.morningNone') }));
  });
}

function showFlash(root: HTMLElement, text: string, kind: 'good' | 'neutral' | 'bad') {
  if (kind !== 'neutral') playSfx(kind);
  const n = el(`<div class="flash flash-${kind}">${esc(text)}</div>`);
  root.appendChild(n);
  setTimeout(() => n.remove(), 1600);
}
