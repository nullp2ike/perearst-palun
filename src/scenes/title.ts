import { alliesOf } from '../rules/allies';
import { patientSvg } from '../art/patient';
import { suggestCalm } from '../rules/difficulty';
import { retryDay } from '../rules/retry';
import { runIntro } from './intro';
import { runEndingFilm } from './endingFilm';
import { openSettings } from './sound';
import { galleryButton } from './gallery';
import { installButton } from '../install';
import { collectionCounts, unlockedDoctors, type Found } from '../collection';
import { ENDINGS, endingText } from '../content/endings';
import { resolveFates } from '../content/fates';
import type { GameState } from '../state/gameState';
import { el, esc, fmtMoney, growCard, isMobile, modal, pager } from '../ui';
import { t } from '../i18n';
import { languageButton } from './language';
import { monthHtml, wireMonth } from './monthChart';
import { testerMode } from '../debug/access';
import type { DebugStart } from '../debug/types';
import { childLook, doctorInfo, DOCTORS, partnerLook } from '../content/doctor';
import type { Look } from '../content/types';
import type { DoctorId } from '../rules/doctors';
import type { Difficulty } from '../rules/difficulty';

/** Uus mäng valitud arstiga. */
export interface NewGame {
  kind: 'new';
  doctor: DoctorId;
  /** Arsti nimi: vaikimisi või mängija oma. */
  name: string;
  difficulty: Difficulty;
}

/** `pickNow`: mängija vajutas lõpuekraanil „Uus mäng", seega avaneb kohe arsti ja tempo valik. */
export function runTitle(root: HTMLElement, hasSave: boolean, pickNow = false): Promise<NewGame | 'continue' | DebugStart> {
  return new Promise((resolve) => {
    const scene = el(`
      <div class="scene title">
        <div class="title-box">
          <div class="logo">${t('title.logo_html')}</div>
          <p class="tagline">${esc(t('title.tagline'))}</p>
          <p class="credit">${esc(t('title.credit'))}</p>
          <div class="title-btns">
            ${hasSave ? `<button class="btn btn-big btn-cont">${esc(t('title.continue'))}</button>` : ''}
            <button class="btn btn-big btn-new">${esc(t('title.new'))}</button>
          </div>
          <div class="title-opts">
            <button type="button" class="btn btn-small btn-intro">${esc(t('intro.replay'))}</button>
            <button type="button" class="btn btn-small btn-settings" aria-haspopup="dialog">${esc(t('title.settings'))}</button>
            <div class="lang-slot"></div>
          </div>
          <p class="muted small">${esc(t('title.disclaimer'))}</p>
          ${testerMode() ? `<details class="debug-panel"><summary>${esc(t('debug.title'))}</summary><div class="debug-body muted small">${esc(t('debug.loading'))}</div></details>` : ''}
        </div>
      </div>`);
    root.appendChild(scene);
    scene.querySelector('.lang-slot')!.replaceWith(languageButton());
    scene.querySelector('.title-opts')!.append(installButton(scene));
    const gallery = galleryButton(scene);
    if (gallery) scene.querySelector('.btn-intro')!.after(gallery);
    scene.querySelector('.btn-settings')!.addEventListener('click', () => openSettings(scene));
    growCard(scene, scene.querySelector<HTMLElement>('.title-box')!);
    scene.querySelector('.btn-intro')!.addEventListener('click', () => void runIntro(root));
    /**
     * Uue mängu alguses valib mängija tempo (rules/difficulty.ts) ja arsti (rules/doctors.ts): tugevus, nõrkus ja nimi.
     * Lukus arstid on siluetina näha ja ütlevad, kuidas nad avanevad. „Tagasi" jääb tiitlisse.
     */
    const start = () => {
      let difficulty: Difficulty = 'tavaline';
      const pace = (d: Difficulty) =>
        `<button type="button" class="btn pace-pick" data-pace="${d}" aria-pressed="${d === difficulty}"><b>${esc(t(`title.pace.${d}`))}</b><small>${esc(t(`title.pace.${d}Desc`))}</small></button>`;
      const open = unlockedDoctors();
      const m = modal(
        scene,
        `<h2 class="look-head">${esc(t('title.paceTitle'))}</h2>
         <div class="pace-grid" role="group" aria-label="${esc(t('title.paceTitle'))}">${pace('rahulik')}${pace('tavaline')}</div>
         <h2 class="look-head">${esc(t('title.lookTitle'))}</h2>
         <div class="look-grid" role="group" aria-label="${esc(t('title.lookTitle'))}">${DOCTORS.map((d) => {
           const locked = !open.includes(d.id);
           return `<button type="button" class="btn look-pick${locked ? ' locked' : ''}" data-doctor="${d.id}" aria-pressed="false" aria-label="${esc(locked ? t('title.lookLocked', { title: d.title }) : `${d.name}, ${d.title}`)}">${patientSvg(d.look)}<span>${locked ? '🔒' : esc(d.name.split(' ')[0])}</span></button>`;
         }).join('')}</div>
         <div class="look-info" aria-live="polite"></div>
         <button type="button" class="btn btn-big look-start">${esc(t('title.lookStart'))}</button>
         <button class="btn btn-small look-back">${esc(t('title.lookBack'))}</button>`,
        'look-modal',
      );
      const paces = [...m.box.querySelectorAll<HTMLButtonElement>('.pace-pick')];
      paces.forEach((b) =>
        b.addEventListener('click', () => {
          difficulty = b.dataset.pace as Difficulty;
          paces.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        }),
      );
      const info = m.box.querySelector<HTMLElement>('.look-info')!;
      const go = m.box.querySelector<HTMLButtonElement>('.look-start')!;
      const picks = [...m.box.querySelectorAll<HTMLButtonElement>('.look-pick')];
      /** Mängija pandud nimed: arsti vahetades ja tagasi tulles jäävad alles. */
      const names = new Map<DoctorId, string>();
      let doctor = DOCTORS[0];
      const show = (id: DoctorId) => {
        doctor = doctorInfo(id)!;
        const locked = !open.includes(id);
        picks.forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.doctor === id)));
        go.disabled = locked;
        info.innerHTML = `${
          locked
            ? `<p class="look-unlock">🔒 ${esc(doctor.unlock!)}</p>`
            : `<label class="look-name">${esc(t('title.lookName'))} <input type="text" maxlength="24" autocomplete="off" spellcheck="false" value="${esc(names.get(id) ?? doctor.name)}"></label>`
        }<p><b>${esc(doctor.title)}.</b> ${esc(doctor.bio)}</p><p class="look-perk">➕ ${esc(doctor.perk)}</p><p class="look-con">➖ ${esc(doctor.con)}</p>`;
        info.querySelector('input')?.addEventListener('input', (e) => names.set(id, (e.target as HTMLInputElement).value));
      };
      picks.forEach((b) => b.addEventListener('click', () => show(b.dataset.doctor as DoctorId)));
      show(doctor.id);
      go.addEventListener('click', () => {
        const name = names.get(doctor.id)?.trim().replace(/\s+/g, ' ').replace(/^dr\.? /i, '') || doctor.name;
        scene.remove();
        resolve({ kind: 'new', doctor: doctor.id, name, difficulty });
      });
      m.box.querySelector('.look-back')!.addEventListener('click', m.close);
    };
    if (pickNow && !hasSave) start();
    // Topeltklõpsu teine klõps (nt lõpuekraani „Uus mäng" järelt) ei tohi vajutada „Uus mäng".
    scene.querySelector('.btn-new')!.addEventListener('click', (e) => {
      if ((e as MouseEvent).detail > 1) return;
      if (!hasSave) return start();
      // Uus mäng kustutab salvestuse: kogemata vajutus ei tohi viia päeva 22 mängu minema.
      const m = modal(scene, `<p>${esc(t('title.confirmNew'))}</p><div class="title-btns"><button class="btn btn-big btn-confirm-new">${esc(t('title.confirmNewYes'))}</button><button class="btn btn-big btn-cancel-new">${esc(t('title.confirmNewNo'))}</button></div>`);
      m.box.querySelector('.btn-confirm-new')!.addEventListener('click', () => {
        m.close();
        start();
      });
      m.box.querySelector('.btn-cancel-new')!.addEventListener('click', m.close);
    });
    // Testija valikud (ainult `?testija` lingiga, debug/access.ts): simulaator ja lipuloend laaditakse alles paneeli avamisel (mängija jaoks ei lae midagi lisaks).
    const dbg = scene.querySelector<HTMLDetailsElement>('.debug-panel');
    dbg?.addEventListener('toggle', async () => {
      if (!dbg.open || dbg.dataset.ready) return;
      dbg.dataset.ready = '1';
      const { renderDebugPanel } = await import('../debug/panel');
      renderDebugPanel(dbg.querySelector('.debug-body')!, (o) => {
        const go = () => {
          scene.remove();
          resolve(o);
        };
        if (!o.save || !hasSave) return go();
        const m = modal(scene, `<p>${esc(t('title.confirmNew'))}</p><div class="title-btns"><button class="btn btn-big btn-confirm-new">${esc(t('title.confirmNewYes'))}</button><button class="btn btn-big btn-cancel-new">${esc(t('title.confirmNewNo'))}</button></div>`);
        m.box.querySelector('.btn-confirm-new')!.addEventListener('click', go);
        m.box.querySelector('.btn-cancel-new')!.addEventListener('click', m.close);
      });
    });
    scene.querySelector('.btn-cont')?.addEventListener('click', (e) => {
      if ((e as MouseEvent).detail > 1) return;
      scene.remove();
      resolve('continue');
    });
  });
}

/**
 * „Mis neist sai?": üks tegelane korraga, libistades vasakule-paremale (CSS scroll-snap; järgmine kaart paistab servast).
 * All on nooled, täpid (värv = saatuse toon) ja loendur. Klaviatuuril nooleklahvid.
 */
function swipeFates(scene: HTMLElement): void {
  const track = scene.querySelector<HTMLElement>('.fates-track');
  const nav = scene.querySelector<HTMLElement>('.fates-nav');
  if (!track || !nav) return;
  const cards = [...track.children] as HTMLElement[];
  const dots = [...nav.querySelectorAll<HTMLElement>('.fates-dots i')];
  const count = nav.querySelector<HTMLElement>('.fates-count')!;
  const prev = nav.querySelector<HTMLButtonElement>('.fates-prev')!;
  const next = nav.querySelector<HTMLButtonElement>('.fates-next')!;
  let at = -1;
  /** Noolega liikudes keritakse sujuvalt: vahepealsed kerimisasendid ei tohi täppe tagasi viia. */
  let moving: ReturnType<typeof setTimeout> | undefined;
  const show = (i: number) => {
    if (i === at) return;
    at = i;
    dots.forEach((d, k) => d.classList.toggle('on', k === i));
    count.textContent = t('ending.fateCount', { n: i + 1, total: cards.length });
    prev.disabled = i === 0;
    next.disabled = i === cards.length - 1;
  };
  /** Kaart, mis on praegu ees: lähim vasak serv; lõppu keritud rajal viimane. */
  const nearest = () => {
    if (track.scrollLeft >= track.scrollWidth - track.clientWidth - 2) return cards.length - 1;
    let best = 0;
    cards.forEach((c, k) => {
      if (Math.abs(c.offsetLeft - track.scrollLeft) < Math.abs(cards[best].offsetLeft - track.scrollLeft)) best = k;
    });
    return best;
  };
  const go = (i: number) => {
    const n = Math.max(0, Math.min(cards.length - 1, i));
    show(n);
    clearTimeout(moving);
    moving = setTimeout(() => (moving = undefined), 600);
    const calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    track.scrollTo?.({ left: cards[n].offsetLeft, behavior: calm ? 'auto' : 'smooth' });
  };
  track.addEventListener('scroll', () => {
    if (!moving) show(nearest());
  });
  prev.addEventListener('click', () => go(at - 1));
  next.addEventListener('click', () => go(at + 1));
  dots.forEach((d, k) => d.addEventListener('click', () => go(k)));
  track.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    go(at + (e.key === 'ArrowRight' ? 1 : -1));
  });
  show(0);
}

/** „🏆 Uus lõpp kogus!" / „Uusi saatusi: 3": lõpukaardil, kui mäng lisas lõppude kogusse midagi uut. */
function foundLine(found: Found): string {
  const n = collectionCounts();
  const parts = [found.ending ? t('ending.newEnding', { n: n.endings, total: n.endingsTotal }) : '', found.fates ? t('ending.newFates', { n: found.fates }) : '', ...(found.doctors ?? []).map((id) => t('ending.newDoctor', { name: doctorInfo(id)!.name }))];
  return parts.filter(Boolean).join(' ');
}

/** Mängija valik lõpus: varasema päeva hommik (soovi korral rahulikus tempos) või `undefined` = uus mäng. */
export type EndingChoice = { day: number; calm: boolean } | undefined;

/** Kai ja Mia on lõpus samad inimesed mis kodu kaardil: nende välimus sõltub arstist. */
const FAMILY_LOOKS: Record<string, ((doctor: number | undefined) => Look) | undefined> = { kai: partnerLook, mia: (i) => childLook(i) };

/** `found`: mida see lõpp lõppude kogusse lisas (vt collection.ts); `undefined` eelvaates ja testija valikutes. */
/**
 * Aken „Mis päevast alustad?": soovitatud päev on valitud, teised on suurte nuppudena kõrval. Hilisemad hommikud
 * kustuvad alles siis, kui mängija valiku kinnitab.
 */
function openRetry(scene: HTMLElement, days: number[], suggested: number, calm: number | undefined, done: (c: { day: number; calm: boolean }) => void): void {
  let day = suggested;
  const m = modal(
    scene,
    `<h2>${esc(t('ending.resumeTitle'))}</h2>
     <p class="resume-hint">${esc(t('ending.resumeHint'))}</p>
     <div class="resume-body" data-fit>
     ${calm !== undefined ? `<div class="resume-calm"><b>${esc(t('ending.calmTitle'))}</b><p>${esc(t('ending.calmText', { n: calm }))}</p><label class="resume-calm-pick"><input type="checkbox" checked> ${esc(t('ending.calmPick'))}</label></div>` : ''}
     <div class="resume-days" role="group" aria-label="${esc(t('ending.resumeTitle'))}">${days.map((d) => `<button type="button" class="btn resume-day" data-day="${d}" aria-label="${esc(t('ending.resumeDay', { n: d }))}" aria-pressed="${d === day}">${d}</button>`).join('')}</div>
     </div>
     <div class="resume-foot">
       <button type="button" class="btn btn-big btn-resume-go">${esc(t('ending.resumeGo', { n: day }))}</button>
       <button type="button" class="btn btn-resume-back">${esc(t('title.lookBack'))}</button>
     </div>`,
    'resume-modal',
  );
  const go = m.box.querySelector<HTMLButtonElement>('.btn-resume-go')!;
  const picks = [...m.box.querySelectorAll<HTMLButtonElement>('.resume-day')];
  picks.forEach((b) =>
    b.addEventListener('click', () => {
      day = Number(b.dataset.day);
      picks.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      go.textContent = t('ending.resumeGo', { n: day });
    }),
  );
  // Topeltklõpsu teine klõps (nupu „Proovi uuesti" järelt) ei tohi valikut kinnitada.
  go.addEventListener('click', (e) => {
    if (e.detail > 1) return;
    const pick = m.box.querySelector<HTMLInputElement>('.resume-calm-pick input');
    m.close();
    done({ day, calm: !!pick?.checked });
  });
  m.box.querySelector('.btn-resume-back')!.addEventListener('click', m.close);
  picks.find((b) => Number(b.dataset.day) === day)?.scrollIntoView?.({ block: 'nearest' });
  go.focus({ preventScroll: true });
}

/**
 * Lõpuekraan: lugu, kuu graafikud, tegelased ja „Mis edasi?". Telefonis on need lehed nagu õhtul (ui.ts `pager`), laual
 * üks keritav kaart; põhinupp on alati all. Pärast kaotust on see „Proovi uuesti", muidu „Uus mäng".
 */
export function runEnding(root: HTMLElement, id: string, s: GameState, days: number[] = [], found?: Found): Promise<EndingChoice> {
  // Aeg sai otsa (palju abita jäänud patsiente): pakutakse jätkamist rahulikus tempos.
  const calm = days.length ? suggestCalm(s, id) : undefined;
  const e = ENDINGS[id] ?? ENDINGS.jatkub;
  // Saatused eeldavad, et arst jäi praksisesse: varajase lõpu järel neid ei näidata.
  const fates = e.early ? [] : resolveFates(s.flags);
  const lost = !e.good && days.length > 0;
  const day = days.length ? retryDay(s, id, days, calm !== undefined) : 0;
  return new Promise((resolve) => {
    const month = monthHtml(s);
    const again = (cls: string) => `<button type="button" class="btn ${cls} btn-again">${esc(t('ending.again'))}</button>`;
    const scene = el(`
      <div class="scene ending ${e.good ? 'good' : 'bad'}">
        <div class="ending-box">
          <div class="ending-scroll">
            <section class="end-card end-story">
              <div class="ending-kicker">${esc(t('ending.kicker'))}</div>
              <h1>${esc(e.title)}</h1>
              <p>${esc(endingText(e, s.flags))}</p>
              <div class="ending-stats">
                <div>${t('ending.days', { n: s.day })}</div>
                <div>${t('ending.patients', { seen: s.stats.seen, correct: s.stats.correct, wrong: s.stats.wrong })}</div>
                <div>${t('ending.listMoney', { list: s.listSize, money: fmtMoney(s.money) })}</div>
                <div>${t('ending.evidenceAllies', { evidence: s.evidence, allies: alliesOf(s).length })}</div>
              </div>
              ${found && (found.ending || found.fates || found.doctors) ? `<p class="ending-new">${esc(foundLine(found))}</p>` : ''}
            </section>
            ${month ? `<section class="end-card end-month">${month}</section>` : ''}
            ${fates.length ? `<section class="end-card end-fates"><h2 class="fates-title">${esc(t('ending.fatesTitle'))}</h2>
            <div class="fates${fates.length === 1 ? ' single' : ''}">
              <div class="fates-track" tabindex="0" role="group" aria-label="${esc(t('ending.fatesTitle'))}">${fates
                .map(
                  ({ fate, outcome }) => `<div class="fate fate-${outcome.tone}"><div class="fate-face">${patientSvg(FAMILY_LOOKS[fate.id]?.(s.doctor) ?? fate.look)}</div><div><b>${esc(fate.who)}</b><p>${esc(outcome.text)}</p></div></div>`,
                )
                .join('')}</div>
              ${fates.length > 1 ? `<div class="fates-nav">
                <button type="button" class="btn fates-arrow fates-prev" aria-label="${esc(t('ending.fatePrev'))}">‹</button>
                <div class="fates-mid"><div class="fates-dots">${fates.map(({ outcome }) => `<i class="${outcome.tone}"></i>`).join('')}</div><div class="fates-count" aria-live="polite"></div></div>
                <button type="button" class="btn fates-arrow fates-next" aria-label="${esc(t('ending.fateNext'))}">›</button>
              </div>` : ''}
            </div></section>` : ''}
            <section class="end-card end-next">
              <h2>${esc(t('ending.nextTitle'))}</h2>
              <div class="end-btns">
                ${lost ? again('') : days.length ? `<button type="button" class="btn btn-retry" aria-haspopup="dialog">${esc(t('ending.earlier'))}</button>` : ''}
                <button type="button" class="btn btn-film">${esc(t('endfilm.replay'))}</button>
              </div>
              <p class="ending-help">${esc(t('mh.endingHelp'))} <a href="https://peaasi.ee/" target="_blank" rel="noopener noreferrer">peaasi.ee</a></p>
            </section>
          </div>
          <div class="ending-foot">${lost ? `<button type="button" class="btn btn-big btn-retry end-main" aria-haspopup="dialog">${esc(t('ending.retry', { n: day }))}</button>` : again('btn-big end-main')}</div>
        </div>
      </div>`);
    root.appendChild(scene);
    // Graafikud enne lehtedeks jagamist: tühjad joonised oleksid kõrgemad ja lehe tekst ei kasvaks.
    wireMonth(scene, s);
    if (isMobile()) pager(scene, [...scene.querySelectorAll<HTMLElement>('.end-card')], scene.querySelector<HTMLButtonElement>('.end-main')!, null, lost);
    else growCard(scene, scene.querySelector<HTMLElement>('.ending-box')!, 0.96);
    swipeFates(scene);
    const leave = (choice: EndingChoice) => {
      scene.remove();
      resolve(choice);
    };
    scene.querySelector('.btn-film')!.addEventListener('click', () => void runEndingFilm(root, id, s.flags));
    // Topeltklõpsu teine klõps (filmi lõpunupu või „Edasi" järelt) ei tohi lõpuekraani sulgeda.
    scene.querySelector('.btn-again')!.addEventListener('click', (ev) => (ev as MouseEvent).detail > 1 || leave(undefined));
    scene.querySelector('.btn-retry')?.addEventListener('click', () => openRetry(scene, days, day, calm, leave));
  });
}
