import { HAIR, patientSvg, SKIN } from '../art/patient';
import { DAYS } from '../content/days';
import { STAMP_LABEL } from '../content/reference';
import type { Look } from '../content/types';
import { t, type TKey } from '../i18n';
import { applyAudit, AUDIT, AuditSession, bribePayback, type AuditResult, type Finding, type FindingOutcome } from '../rules/audit';
import { checkEnding } from '../rules/economy';
import { nurseAwayOn } from '../rules/nurse';
import type { AuditAnswer, GameState } from '../state/gameState';
import { el, esc, fmtMoney, growCard } from '../ui';
import { growScene } from './hearing';

const INSPECTOR: Look = { sex: 'N', age: 'vana', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'nutt', shirt: '#5d6470' };

/**
 * Tervisekassa audit hommikul enne tööpäeva. Rakendab tulemuse olekule ja tagastab selle.
 * `persist` kutsutakse pärast iga vastust ja kohe pärast tulemuse rakendamist, et lehe uuesti
 * laadimine ei laseks auditit korrata.
 */
export function runAudit(root: HTMLElement, s: GameState, persist: (s: GameState) => void = () => {}): Promise<AuditResult> {
  // Maie on ära (lahkus või on täna haige): kohvi toob asendusõde, kui üldse.
  const maieAway = nurseAwayOn(DAYS[Math.min(s.day, DAYS.length) - 1], s);
  const ses = new AuditSession(s);
  return new Promise((resolve) => {
    const scene = el(`
      <div class="scene hearing audit">
        <div class="hr-head">
          <div class="hr-kicker">${esc(t('audit.kicker'))}</div>
          <h2>${esc(t('audit.title'))}</h2>
          <div class="hr-progress"></div>
        </div>
        <div class="au-desk">
          <div class="au-face">${patientSvg(INSPECTOR)}<small>${esc(t('audit.inspector'))}</small></div>
          <div class="hr-speech card"></div>
        </div>
        <div class="hr-reply"></div>
        <div class="au-options"></div>
        <div class="hr-actions">
          <button class="btn btn-big hr-next hidden">${esc(t('audit.next'))}</button>
        </div>
      </div>`);
    root.appendChild(scene);
    const $ = <T extends HTMLElement>(q: string) => scene.querySelector<T>(q)!;
    const speech = $('.hr-speech');
    const reply = $('.hr-reply');
    const opts = $('.au-options');
    const nextBtn = $<HTMLButtonElement>('.hr-next');

    function renderFinding() {
      const f = ses.current!;
      $('.hr-progress').textContent = t('audit.progress', { n: ses.findings.indexOf(f) + 1, total: ses.findings.length });
      const rec = t('audit.record', { day: f.record.day, name: f.case.name, stamp: f.record.interrupted ? t('audit.interrupted') : STAMP_LABEL[f.record.stamp] });
      const ask = t(`audit.ask.${f.kind}` as TKey, { item: f.case.bribe?.item ?? '' });
      speech.innerHTML = `<div class="hr-who"><b>${esc(rec)}</b></div><p>${esc(ask)}</p>`;
      reply.textContent = '';
      reply.className = 'hr-reply';
      const justify = f.options.map((o, i) => `<button class="hr-card au-opt" data-i="${i}"><b>📋 ${esc(o)}</b></button>`).join('');
      opts.innerHTML =
        (f.options.length ? `<h3>${esc(t('audit.justify'))}</h3><div class="hr-cards">${justify}</div>` : '') +
        `<button class="btn au-admit">${esc(t(f.kind === 'altkaemaks' ? 'audit.admitBribe' : 'audit.admit'))}</button>`;
      nextBtn.classList.add('hidden');
    }

    // Kas see audit leiab altkäemaksu esimest korda (hoiatus) või on hoiatus juba tehtud.
    const warned = !!s.bribeWarned;
    function answered(outcome: FindingOutcome, f: Finding, ownEvidence = false) {
      const bribe = f.kind === 'altkaemaks';
      const key: TKey = outcome === 'dropped' ? 'audit.dropped' : outcome === 'false' ? (ownEvidence ? 'audit.falseOwn' : 'audit.false') : bribe ? (warned ? 'audit.admittedBribe' : 'audit.admittedBribeWarn') : 'audit.admitted';
      const payback = bribePayback(f);
      reply.textContent = payback ? `${t(key)} ${t('audit.payback', { n: payback })}` : t(key);
      reply.className = `hr-reply ${outcome === 'dropped' ? 'ok' : 'bad'}`;
      opts.querySelectorAll('button').forEach((b) => ((b as HTMLButtonElement).disabled = true));
      nextBtn.textContent = ses.done ? t('audit.finish') : t('audit.next');
      nextBtn.classList.remove('hidden');
    }

    opts.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest('button');
      // e.detail > 1: alustamise topeltklõpsu teine pool ei tohi valida vastust.
      if (!b || b.disabled || e.detail > 1) return;
      const f = ses.current!;
      const own = !b.classList.contains('au-admit') && Number(b.dataset.i) === f.real;
      const choice: AuditAnswer = b.classList.contains('au-admit') ? 'admit' : Number(b.dataset.i);
      const outcome = ses.answer(choice);
      (s.auditAnswers ??= []).push(choice);
      persist(s);
      answered(outcome, f, own);
    });

    function summary() {
      const r = ses.result();
      applyAudit(s, r);
      persist(s);
      const closing = r.revoked ? (maieAway ? 'audit.revokedAgency' : 'audit.revoked') : !ses.findings.length ? 'audit.none' : r.fines ? 'audit.withFines' : 'audit.clean';
      scene.innerHTML = `
        <div class="vote-card card au-summary">
          <div class="hr-kicker">${esc(t('audit.kicker'))}</div>
          <h2>${esc(t('audit.summary'))}</h2>
          <div class="vote-lines">
            <div class="vl"><span>${esc(t('audit.fines'))}</span><b class="${r.fines ? 'neg' : ''}">${esc(fmtMoney(-r.fines))}</b></div>
            <div class="vl"><span>${esc(t('audit.points'))}</span><b class="${r.points ? 'neg' : ''}">${r.points} / ${r.limit}</b></div>
          </div>
          ${r.limit < AUDIT.revokeAt ? `<p class="muted">${esc(t('audit.repeat'))}</p>` : ''}
          ${r.warning && !r.revoked ? `<p class="muted">${esc(t('audit.warning', { n: AUDIT.points.bribe }))}</p>` : ''}
          ${!r.revoked && s.history.some((x) => x.bribe && !x.audited) ? `<p class="muted">${esc(t('audit.openBribes'))}</p>` : ''}
          <p>${esc(t(closing))}</p>
          ${r.revoked ? '' : `<p class="muted">${esc(t('audit.riskAfter', { n: s.auditRisk }))}</p>`}
          <button class="btn btn-big au-continue">${esc(t(checkEnding(s) || s.hearingEnding ? 'audit.revokedContinue' : 'audit.continue'))}</button>
        </div>`;
      scene.querySelector<HTMLButtonElement>('.au-continue')!.addEventListener('click', () => {
        scene.remove();
        resolve(r);
      });
    }

    nextBtn.addEventListener('click', (e) => e.detail > 1 || (ses.done ? summary() : renderFinding()));

    const intro = el(`<div class="hr-intro"><div class="card"><div class="hr-kicker">${esc(t('audit.kicker'))}</div><h2>${esc(t('audit.title'))}</h2><p>${esc(t(maieAway ? 'audit.introAgency' : 'audit.intro'))}</p><button class="btn btn-big au-start">${esc(t('audit.start'))}</button></div></div>`);
    scene.appendChild(intro);
    growCard(intro, intro.querySelector<HTMLElement>('.card')!, 0.9);
    growScene(scene);
    intro.querySelector('button')!.addEventListener('click', () => {
      intro.remove();
      if (ses.done) summary();
      else renderFinding();
    });
  });
}
