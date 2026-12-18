import type { DayContent } from '../content/types';
import { sfx } from '../audio';
import { el, esc, fmtDate, isMobile, pager } from '../ui';
import { DAYS } from '../content/days';
import { t } from '../i18n';

export function runMorning(root: HTMLElement, day: DayContent): Promise<void> {
  return new Promise((resolve) => {
    const n = day.newspaper;
    const scene = el(`
      <div class="scene morning">
        <div class="paper">
          <div class="paper-mast">${esc(n.masthead)}</div>
          <div class="paper-date">${esc(t('morning.paperDate', { weekday: day.weekday, date: fmtDate(day.date) }))}</div>
          <h1>${esc(n.headline)}</h1>
          <p class="paper-sub">${esc(n.sub)}</p>
          <div class="paper-cols">${n.side.map((x) => `<p>${esc(x)}</p>`).join('')}</div>
        </div>
        <div class="memo">
          <div class="memo-head">${esc(day.memoTitle)}</div>
          <ul>${day.memo.map((m) => `<li>${esc(m)}</li>`).join('')}</ul>
          <div class="memo-foot">${esc(t('morning.dayOf', { day: day.day, total: DAYS.length }))}</div>
          <button class="btn btn-big btn-open">${esc(t('morning.open'))}</button>
        </div>
      </div>`);
    root.appendChild(scene);
    sfx('paper');
    // Telefonis leht ja Tervisekassa teade ükshaaval, nagu õhtul.
    if (isMobile()) {
      const cards = [...scene.querySelectorAll<HTMLElement>('.paper, .memo')];
      pager(scene, cards, scene.querySelector<HTMLButtonElement>('.btn-open')!);
    }
    scene.querySelector('.btn-open')!.addEventListener('click', () => {
      scene.remove();
      resolve();
    });
  });
}
