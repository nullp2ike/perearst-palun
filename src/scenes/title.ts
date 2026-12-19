import { patientSvg } from '../art/patient';
import { runIntro } from './intro';
import { runEndingFilm } from './endingFilm';
import { soundToggles } from './sound';
import { ENDINGS, endingText } from '../content/endings';
import { resolveFates } from '../content/fates';
import type { GameState } from '../state/gameState';
import { el, esc, fmtMoney, growCard, modal } from '../ui';
import { t } from '../i18n';
import { languageSwitch } from './language';
import type { DebugStart } from '../debug/types';
import { DOCTOR_LOOKS } from '../content/doctor';

/** Uus mäng valitud välimusega (`DOCTOR_LOOKS` indeks). */
export interface NewGame {
  kind: 'new';
  doctor: number;
}

export function runTitle(root: HTMLElement, hasSave: boolean): Promise<NewGame | 'continue' | DebugStart> {
  return new Promise((resolve) => {
    const scene = el(`
      <div class="scene title">
        <div class="title-box">
          <div class="logo">${t('title.logo_html')}</div>
          <p class="tagline">${esc(t('title.tagline'))}</p>
          <div class="intro">
            <p>${esc(t('title.intro1'))}</p>
            <p>${esc(t('title.intro2'))}</p>
            <p>${esc(t('title.intro3'))}</p>
            <p>${t('title.intro4_html')}</p>
          </div>
          <div class="title-btns">
            ${hasSave ? `<button class="btn btn-big btn-cont">${esc(t('title.continue'))}</button>` : ''}
            <button class="btn btn-big btn-new">${esc(t('title.new'))}</button>
          </div>
          <div class="title-opts">
            <div class="snd-slot"></div>
            <div class="lang-slot"></div>
            <button type="button" class="btn btn-small btn-intro">${esc(t('intro.replay'))}</button>
          </div>
          <p class="muted small">${esc(t('title.disclaimer'))}</p>
          <details class="debug-panel"><summary>${esc(t('debug.title'))}</summary><div class="debug-body muted small">${esc(t('debug.loading'))}</div></details>
        </div>
      </div>`);
    root.appendChild(scene);
    scene.querySelector('.snd-slot')!.replaceWith(soundToggles());
    scene.querySelector('.lang-slot')!.replaceWith(languageSwitch());
    growCard(scene, scene.querySelector<HTMLElement>('.title-box')!);
    scene.querySelector('.btn-intro')!.addEventListener('click', () => void runIntro(root));
    /** Uue mängu alguses valib mängija, milline arst välja näeb (pilt õhtul kodus). „Tagasi" jääb tiitlisse. */
    const start = () => {
      const m = modal(
        scene,
        `<h2 class="look-head">${esc(t('title.lookTitle'))}</h2><p class="muted small">${esc(t('title.lookHint'))}</p>
         <div class="look-grid">${DOCTOR_LOOKS.map((l, i) => `<button class="btn look-pick" data-look="${i}" aria-label="${esc(t('title.lookOption', { n: i + 1 }))}">${patientSvg(l)}</button>`).join('')}</div>
         <button class="btn btn-small look-back">${esc(t('title.lookBack'))}</button>`,
        'look-modal',
      );
      m.box.querySelectorAll<HTMLButtonElement>('.look-pick').forEach((b) =>
        b.addEventListener('click', () => {
          scene.remove();
          resolve({ kind: 'new', doctor: Number(b.dataset.look) });
        }),
      );
      m.box.querySelector('.look-back')!.addEventListener('click', m.close);
    };
    // Topeltklõpsu teine klõps (nt lõpuekraani „Mängi uuesti" järelt) ei tohi vajutada „Uus mäng".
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
    // Testija valikud: simulaator ja lipuloend laaditakse alles paneeli avamisel (mängija jaoks ei lae midagi lisaks).
    const dbg = scene.querySelector<HTMLDetailsElement>('.debug-panel')!;
    dbg.addEventListener('toggle', async () => {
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

/** Lõpuekraan. `days`: päevad, mille hommikust saab uuesti proovida; tagastab valitud päeva (või `undefined`: uus algus). */
export function runEnding(root: HTMLElement, id: string, s: GameState, days: number[] = []): Promise<number | undefined> {
  const e = ENDINGS[id] ?? ENDINGS.jatkub;
  const fates = resolveFates(s.flags);
  return new Promise((resolve) => {
    const scene = el(`
      <div class="scene ending ${e.good ? 'good' : 'bad'}">
        <div class="ending-box">
          <div class="ending-kicker">${esc(t('ending.kicker'))}</div>
          <h1>${esc(e.title)}</h1>
          <p>${esc(endingText(e, s.flags))}</p>
          <div class="ending-stats">
            <div>${t('ending.days', { n: s.day })}</div>
            <div>${t('ending.patients', { seen: s.stats.seen, correct: s.stats.correct, wrong: s.stats.wrong })}</div>
            <div>${t('ending.listMoney', { list: s.listSize, money: fmtMoney(s.money) })}</div>
            <div>${t('ending.evidenceAllies', { evidence: s.evidence, allies: s.allies })}</div>
          </div>
          ${fates.length ? `<h2 class="fates-title">${esc(t('ending.fatesTitle'))}</h2><div class="fates">${fates
            .map(
              ({ fate, outcome }) => `<div class="fate fate-${outcome.tone}"><div class="fate-face">${patientSvg(fate.look)}</div><div><b>${esc(fate.who)}</b><p>${esc(outcome.text)}</p></div></div>`,
            )
            .join('')}</div>` : ''}
          ${days.length ? `<div class="ending-resume"><h2>${esc(t('ending.resumeTitle'))}</h2><p>${esc(t('ending.resumeHint'))}</p><div class="resume-days">${days.map((d) => `<button class="btn resume-day" data-day="${d}">${esc(t('ending.resumeDay', { n: d }))}</button>`).join('')}</div></div>` : ''}
          <button class="btn btn-big btn-again">${esc(t('ending.again'))}</button>
          <div><button type="button" class="btn btn-small btn-film">${esc(t('endfilm.replay'))}</button></div>
          <p class="ending-help">${esc(t('mh.endingHelp'))} <a href="https://peaasi.ee/" target="_blank" rel="noopener noreferrer">peaasi.ee</a></p>
        </div>
      </div>`);
    root.appendChild(scene);
    growCard(scene, scene.querySelector<HTMLElement>('.ending-box')!, 0.96);
    scene.querySelector('.btn-film')!.addEventListener('click', () => void runEndingFilm(root, id, s.flags));
    scene.querySelector('.btn-again')!.addEventListener('click', () => {
      scene.remove();
      resolve(undefined);
    });
    scene.querySelectorAll<HTMLButtonElement>('.resume-day').forEach((b) =>
      b.addEventListener('click', () => {
        scene.remove();
        resolve(Number(b.dataset.day));
      }),
    );
  });
}
