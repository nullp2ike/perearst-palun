import { patientSvg } from '../art/patient';
import { ENDINGS, endingText } from '../content/endings';
import { resolveFates } from '../content/fates';
import type { GameState } from '../state/gameState';
import { el, esc, fmtMoney } from '../ui';
import { t } from '../i18n';

export function runTitle(root: HTMLElement, hasSave: boolean): Promise<'new' | 'continue'> {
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
          <p class="muted small">${esc(t('title.disclaimer'))}</p>
        </div>
      </div>`);
    root.appendChild(scene);
    scene.querySelector('.btn-new')!.addEventListener('click', () => {
      scene.remove();
      resolve('new');
    });
    scene.querySelector('.btn-cont')?.addEventListener('click', () => {
      scene.remove();
      resolve('continue');
    });
  });
}

export function runEnding(root: HTMLElement, id: string, s: GameState): Promise<void> {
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
          <button class="btn btn-big btn-again">${esc(t('ending.again'))}</button>
          <p class="ending-help">${esc(t('mh.endingHelp'))} <a href="https://peaasi.ee/" target="_blank" rel="noopener noreferrer">peaasi.ee</a></p>
        </div>
      </div>`);
    root.appendChild(scene);
    scene.querySelector('.btn-again')!.addEventListener('click', () => {
      scene.remove();
      resolve();
    });
  });
}
