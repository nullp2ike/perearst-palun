import type { DayContent } from '../content/types';
import { sfx } from '../audio';
import { el, esc, fmtDate, isMobile, pager } from '../ui';
import { DAYS } from '../content/days';
import { t } from '../i18n';
import { withAuditLimit } from '../rules/audit';
import { TWIST } from '../rules/twist';
import type { GameState } from '../state/gameState';
import type { Twist } from '../content/types';

/** Erilise päeva selgitus hommikuses teates (numbrid tulevad reeglitest). */
export function twistText(tw: Twist): string {
  if (tw === 'elekter') return t('twist.elekter.text', { min: TWIST.paperCard });
  if (tw === 'ode_haige') return t('twist.ode_haige.text', { fee: TWIST.agencyFee });
  if (tw === 'resident' || tw === 'resident_tagasi') return t(`twist.${tw}.text`, { calm: -TWIST.residentCalm, risk: TWIST.residentRisk });
  return t('twist.kontroll.text', { fine: TWIST.inspectorFine, risk: TWIST.inspectorRisk, clean: -TWIST.cleanAudit });
}

export function runMorning(root: HTMLElement, day: DayContent, s: Pick<GameState, 'persona' | 'investments'>): Promise<void> {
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
          <ul>${day.memo.map((m) => `<li>${esc(withAuditLimit(m, s))}</li>`).join('')}</ul>
          ${day.twist ? `<div class="memo-twist tw-${day.twist}"><div class="mt-kicker">${esc(t('twist.today'))}</div><div class="mt-title">${esc(t(`twist.${day.twist}.title`))}</div><p>${esc(twistText(day.twist))}</p></div>` : ''}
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
