import { patientSvg } from '../art/patient';
import { sfx } from '../audio';
import { SPEAKERS, speaker } from '../content/hearing';
import { t } from '../i18n';
import { HearingSession, type Answer } from '../rules/hearing';
import { tallyVote, voteEnding, VOTE } from '../rules/vote';
import type { GameState } from '../state/gameState';
import { autoGrow, el, esc, growCard } from '../ui';

/** Riigikogu kuulamine ja hääletus. Tagastab lõpu id. */
export function runHearing(root: HTMLElement, s: GameState, store: (s: GameState) => void = () => {}): Promise<string> {
  const ses = new HearingSession(s);
  return new Promise((resolve) => {
    const scene = el(`
      <div class="scene hearing">
        <div class="hr-head">
          <div class="hr-kicker">${esc(t('hearing.kicker'))}</div>
          <h2>${esc(t('hearing.title'))}</h2>
          <div class="hr-progress"></div>
          <button type="button" class="btn btn-small hr-help">${esc(t('hearing.rules'))}</button>
        </div>
        <div class="hr-bench">${SPEAKERS.map((sp) => `<div class="hr-sp" data-sp="${sp.id}"><div class="hr-face">${patientSvg(sp.look)}</div><small>${esc(sp.name)}</small></div>`).join('')}</div>
        <div class="hr-speech card"></div>
        <div class="hr-reply"></div>
        <div class="hr-answers">
          <div class="hr-col"><h3>${esc(t('hearing.folder'))}</h3><div class="hr-cards hr-ev"></div></div>
          <div class="hr-col"><h3>${esc(t('hearing.witnesses'))}</h3><div class="hr-cards hr-wit"></div></div>
        </div>
        <div class="hr-actions">
          <button class="btn hr-silent">${esc(t('hearing.silent'))}</button>
          <button class="btn btn-big hr-next hidden">${esc(t('hearing.next'))}</button>
        </div>
      </div>`);
    root.appendChild(scene);
    const $ = <T extends HTMLElement>(q: string) => scene.querySelector<T>(q)!;
    const speech = $('.hr-speech');
    const reply = $('.hr-reply');
    const evBox = $('.hr-ev');
    const witBox = $('.hr-wit');
    const answersBox = $('.hr-answers');
    const silentBtn = $<HTMLButtonElement>('.hr-silent');
    const nextBtn = $<HTMLButtonElement>('.hr-next');
    /** Selle väite juures juba valeks osutunud tõendid (ei saa sama viga kaks korda teha). */
    let tried = new Set<string>();
    let answered = false;
    /** Pärast valet vastust kaardid nihkuvad: lühike paus, et topeltklõps ei kulutaks järgmist kaarti. */
    let lockUntil = 0;

    function renderCards() {
      const lock = answered;
      evBox.innerHTML = ses.evidence.length
        ? ses.evidence
            .map((e) => `<button class="hr-card" data-ev="${e.id}" ${lock || tried.has(e.id) ? 'disabled' : ''}><b>📄 ${esc(e.title)}</b><small>${esc(e.desc)}</small></button>`)
            .join('')
        : `<p class="muted">${esc(t('hearing.noEvidence'))}</p>`;
      const wits = ses.availableWitnesses();
      witBox.innerHTML = wits.length
        ? wits.map((w) => `<button class="hr-card hr-card-w" data-w="${w.id}" ${lock ? 'disabled' : ''}><b>🙋 ${esc(w.name)}</b><small>${esc(w.desc)}</small></button>`).join('')
        : `<p class="muted">${esc(t('hearing.noWitnesses'))}</p>`;
      silentBtn.disabled = lock;
    }

    function renderClaim() {
      const c = ses.current!;
      const sp = speaker(c.speaker);
      tried = new Set(ses.triedNow);
      answered = false;
      scene.querySelectorAll('.hr-sp').forEach((n) => n.classList.toggle('on', (n as HTMLElement).dataset.sp === c.speaker));
      $('.hr-progress').textContent = t('hearing.progress', { n: ses.result().outcomes.length + 1, total: ses.claims.length });
      speech.classList.toggle('attack', !!c.attack);
      speech.innerHTML = `${c.attack ? `<div class="hr-attack">${esc(t('hearing.attack'))}</div>` : ''}<div class="hr-who"><b>${esc(sp.name)}</b> · ${esc(sp.role)}</div><p>${esc(c.text)}</p>`;
      reply.innerHTML = '';
      nextBtn.classList.add('hidden');
      renderCards();
      // Uus väide algab ülevalt: kaardid ja (mobiilis) kogu vaade keritakse algusesse.
      answersBox.scrollTop = 0;
      scene.scrollTop = 0;
    }

    function answer(a: Answer) {
      if (performance.now() < lockUntil) return;
      const c = ses.current!;
      const res = ses.present(a);
      s.hearingAnswers = [...(s.hearingAnswers ?? []), a];
      store(s);
      sfx(res.outcome === 'wrong' ? 'bad' : res.outcome === 'refuted' ? 'good' : 'paper');
      if (res.outcome === 'wrong') {
        if (a.kind === 'evidence') tried.add(a.id);
        lockUntil = performance.now() + 400;
        reply.innerHTML = `<div class="hr-wrong">${esc(t('hearing.wrong'))}</div>`;
        renderCards();
        return;
      }
      answered = true;
      const sp = speaker(c.speaker);
      reply.innerHTML = `<div class="hr-line ${res.outcome}"><b>${esc(sp.name)}:</b> ${esc(res.outcome === 'refuted' ? c.onRefuted : c.onSilent)}</div>`;
      renderCards();
      nextBtn.textContent = ses.done ? t('hearing.toVote') : t('hearing.next');
      nextBtn.classList.remove('hidden');
      nextBtn.focus({ preventScroll: true });
    }

    // Topeltklõpsu teine klõps („Alusta"/„Järgmine" järel) ei tohi tabada uut väidet: sama koha peale ilmub kaart või „Vaikin".
    const doubled = (e: MouseEvent) => e.detail === 2;
    evBox.addEventListener('click', (e) => {
      if (doubled(e)) return;
      const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-ev]');
      if (b && !b.disabled) answer({ kind: 'evidence', id: b.dataset.ev! });
    });
    witBox.addEventListener('click', (e) => {
      if (doubled(e)) return;
      const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-w]');
      if (b && !b.disabled) answer({ kind: 'witness', id: b.dataset.w! });
    });
    silentBtn.addEventListener('click', (e) => !doubled(e) && answer({ kind: 'silent' }));
    nextBtn.addEventListener('click', (e) => !doubled(e) && (ses.done ? showVote() : renderClaim()));

    function showVote() {
      const v = tallyVote(s, ses.result());
      sfx('gavel');
      const seats = Array.from({ length: VOTE.seats }, (_, i) => `<span class="seat ${i < v.against ? 'keep' : 'lift'}" style="animation-delay:${i * 18}ms"></span>`).join('');
      scene.innerHTML = `
        <div class="hr-vote card">
          <div class="hr-kicker">${esc(t('hearing.kicker'))}</div>
          <h2>${esc(t('vote.title'))}</h2>
          <div class="seats">${seats}</div>
          <h3 class="vote-result ${v.kept ? 'kept' : 'lifted'}">${esc(v.kept ? t('vote.kept', { against: v.against, for: v.for }) : t('vote.lifted', { against: v.against, for: v.for }))}</h3>
          <div class="vote-lines">${v.lines.map((l) => `<div class="vl"><span>${esc(l.reason)}</span><b class="${l.votes < 0 ? 'neg' : ''}">${l.votes > 0 && l !== v.lines[0] ? '+' : ''}${l.votes}</b></div>`).join('')}</div>
          <button class="btn btn-big vote-continue">${esc(t('vote.continue'))}</button>
        </div>`;
      scene.querySelector('.vote-continue')!.addEventListener('click', () => {
        scene.remove();
        s.hearingEnding = voteEnding(s, v);
        store(s);
        resolve(s.hearingEnding);
      });
    }

    /**
     * Reeglite kaart saali peal: enne kuulamist (nupp „Alusta kuulamist") ja hiljem nupu „Reeglid" alt (nupp „Tagasi").
     * Arvud tulevad hääletuse kaaludest ja selle mängija väidetest, mitte tekstist. Kui kaart ei mahu, kerib tekst
     * ja nupp jääb all nähtavale.
     */
    function rulesCard(first: boolean, close: () => void): void {
      const swings = ses.claims.filter((c) => !c.attack).map((c) => c.swing);
      const rule = (html: string, cls = '') => `<li class="${cls}">${html}</li>`;
      const intro = el(`<div class="hr-intro"><div class="card">
          <div class="hr-kicker">${esc(t('hearing.kicker'))}</div>
          <h2>${esc(t('hearing.title'))}</h2>
          <div class="hr-rules-body">
          ${first ? `<p>${esc(t('hearing.intro'))}</p>` : ''}
          <h3 class="hr-rules-title">${esc(t('hearing.rulesTitle'))}</h3>
          <p class="hr-rules-lead">${esc(t('hearing.rule.lead'))}</p>
          <ul class="hr-rules">
            ${rule(t('hearing.rule.evidence_html'))}
            ${rule(t('hearing.rule.witness_html'))}
            ${rule(t('hearing.rule.silent_html'))}
            ${rule(t('hearing.rule.wrong_html', { n: VOTE.perWrong }), 'hr-rule-wrong')}
            ${rule(t('hearing.rule.attack_html'), 'hr-rule-attack')}
          </ul>
          <p class="hr-rules-vote">${t('hearing.rule.vote_html', { seats: VOTE.seats, majority: VOTE.majority, base: VOTE.baseAgainst, min: Math.min(...swings), max: Math.max(...swings) })}</p>
          <div class="hr-have">${esc(t('hearing.have', { claims: ses.claims.length, evidence: ses.evidence.length, witnesses: ses.availableWitnesses().length }))}</div>
          </div>
          <button class="btn btn-big hr-start">${esc(t(first ? 'hearing.start' : 'hearing.rulesBack'))}</button>
        </div></div>`);
      scene.appendChild(intro);
      growCard(intro, intro.querySelector<HTMLElement>('.card')!, 0.94);
      const start = intro.querySelector<HTMLButtonElement>('.hr-start')!;
      start.addEventListener('click', () => {
        intro.remove();
        close();
      });
      if (!first) start.focus({ preventScroll: true });
    }

    $('.hr-help').addEventListener('click', () => {
      if (!scene.querySelector('.hr-intro')) rulesCard(false, () => {});
    });
    rulesCard(true, () => (ses.done ? showVote() : renderClaim()));
    growScene(scene);
  });
}

/**
 * Telefonis: kui kuulamise või auditi sisu ei täida ekraani, on see suurem. Iga väide on uus sisu, seega mõõdetakse
 * iga muutuse järel uuesti. Sissejuhatuse kaart katab stseeni ja kasvab eraldi.
 */
export function growScene(scene: HTMLElement): void {
  const parts = () => ([...scene.children] as HTMLElement[]).filter((c) => !c.classList.contains('hr-intro'));
  // Tõendite nimekiri kerib ise: kui see juba ei mahu, ei tohi teksti suurendada.
  const fits = () => scene.scrollHeight <= scene.clientHeight && [...scene.querySelectorAll('.hr-answers')].every((a) => a.scrollHeight <= a.clientHeight + 1);
  autoGrow(scene, parts, fits, { max: 1.3, regrow: true });
}
