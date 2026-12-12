import type { DayContent } from '../content/types';
import { el, esc, fmtDate } from '../ui';

export function runMorning(root: HTMLElement, day: DayContent): Promise<void> {
  return new Promise((resolve) => {
    const n = day.newspaper;
    const scene = el(`
      <div class="scene morning">
        <div class="paper">
          <div class="paper-mast">${esc(n.masthead)}</div>
          <div class="paper-date">${day.weekday}, ${fmtDate(day.date)} · Hind 3,90 € · Tellijatele tasuta MegaKliiniku Premium-paketiga</div>
          <h1>${esc(n.headline)}</h1>
          <p class="paper-sub">${esc(n.sub)}</p>
          <div class="paper-cols">${n.side.map((x) => `<p>${esc(x)}</p>`).join('')}</div>
        </div>
        <div class="memo">
          <div class="memo-head">${esc(day.memoTitle)}</div>
          <ul>${day.memo.map((m) => `<li>${esc(m)}</li>`).join('')}</ul>
          <div class="memo-foot">Päev ${day.day} / 5</div>
          <button class="btn btn-big btn-open">Ava vastuvõtt →</button>
        </div>
      </div>`);
    root.appendChild(scene);
    scene.querySelector('.btn-open')!.addEventListener('click', () => {
      scene.remove();
      resolve();
    });
  });
}
