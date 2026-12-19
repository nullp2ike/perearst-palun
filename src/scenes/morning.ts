import type { DayContent } from '../content/types';
import { sfx } from '../audio';
import { el, esc, fmtDate, isMobile, pager } from '../ui';
import { DAYS } from '../content/days';
import { t } from '../i18n';
import type { Poll } from '../rules/forecast';

const WHY_MAX = 3;
const signed = (n: number) => (n > 0 ? `+${n}` : `−${-n}`);

/**
 * Lehe häältelugeja: mitu häält oleks omandipiirangu säilitamise poolt, kui hääletus oleks täna, kui palju on
 * enamusest puudu ja mis seisu eelmise lehega võrreldes muutis.
 */
function pollBox(p: Poll): string {
  const pct = (n: number) => `${((100 * n) / p.seats).toFixed(2)}%`;
  const short = p.need - p.against;
  const delta =
    p.delta === undefined ? '' : `<span class="poll-delta ${p.delta > 0 ? 'up' : p.delta < 0 ? 'down' : ''}">${esc(p.delta ? t(p.delta > 0 ? 'poll.up' : 'poll.down', { n: Math.abs(p.delta) }) : t('poll.same'))}</span>`;
  const why = p.why.slice(0, WHY_MAX).map((w) => `<li><b class="${w.votes > 0 ? 'up' : 'down'}">${signed(w.votes)}</b><span>${esc(w.reason)}</span></li>`);
  if (p.why.length > WHY_MAX) why.push(`<li class="poll-more">${esc(t('poll.more', { n: p.why.length - WHY_MAX }))}</li>`);
  return `
    <div class="poll ${short > 0 ? 'short' : 'enough'}">
      <div class="poll-head"><b>${esc(t('poll.title'))}</b><span>${esc(t('poll.sub'))}</span></div>
      <div class="poll-body"><div class="poll-main">
      <div class="poll-nums"><span><b>${p.against}</b> ${esc(t('poll.keep'))}</span><span>${esc(t('poll.lift'))} <b>${p.for}</b></span></div>
      <div class="poll-bar" role="img" aria-label="${esc(t('poll.bar', { against: p.against, seats: p.seats, need: p.need }))}"><i class="poll-keep" style="width:${pct(p.against)}"></i><i class="poll-need" style="left:${pct(p.need)}"><em>${p.need}</em></i></div>
      <p class="poll-say">${esc(short > 0 ? t('poll.short', { need: p.need, n: short }) : t('poll.enough', { need: p.need }))} ${delta}</p>
      </div>${why.length ? `<ul class="poll-why">${why.join('')}</ul>` : ''}</div>
      <p class="poll-note">${esc(t('poll.note'))}</p>
    </div>`;
}

/** `poll`: häältelugeja seis (puudub eelvaadetes, kus mängu seisu pole). */
export function runMorning(root: HTMLElement, day: DayContent, poll?: Poll): Promise<void> {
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
          ${poll ? pollBox(poll) : ''}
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
