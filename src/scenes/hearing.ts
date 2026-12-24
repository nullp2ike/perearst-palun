import { patientSvg } from '../art/patient';
import { babble, hush, sfx, voiceFor } from '../audio';
import { SPEAKERS, speaker, type Claim, type Speaker, unanswerable } from '../content/hearing';
import { t } from '../i18n';
import { HearingSession, type Answer } from '../rules/hearing';
import { recordLines, tallyVote, voteEnding, voteReasons, VOTE, type VoteTally } from '../rules/vote';
import { gratefulPatients, witnessReply } from '../content/hearing/evidence';
import type { GameState } from '../state/gameState';
import { autoGrow, el, esc, growCard, isMobile } from '../ui';

/** Väite liik häälte muutuse sõnastamiseks. */
const kindOf = (c: Claim): '' | 'attack' | 'counter' => (c.attack ? 'attack' : c.counter ? 'counter' : '');
const signed = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '±0');
const pct = (n: number) => `${((100 * n) / VOTE.seats).toFixed(2)}%`;

/**
 * Mis selle vastusega häältes muutus ja miks: hääletuse ridade vahe enne ja pärast vastust. Ühe vastusega muutub
 * kõige rohkem üks rida (ümber lükatud väide, vastuseta rünnak, vale tõend või vale tunnistaja); ilma muutuseta vastusel on oma lause.
 */
function changeLine(before: VoteTally, after: VoteTally, held: '' | 'attack' | 'counter'): { votes: number; reason: string } {
  const old = new Map(before.lines.map((l) => [l.key, l.votes]));
  const moved = after.lines.find((l) => l.votes !== (old.get(l.key) ?? 0));
  const votes = after.against - before.against;
  if (!moved) return { votes, reason: t(held === 'counter' ? 'hearing.count.counterHeld' : held === 'attack' ? 'hearing.count.attackHeld' : 'hearing.count.none') };
  const reason = moved.key === 'wrongEvidence' ? t('hearing.count.wrong') : moved.key === 'wrongWitness' ? t('hearing.count.wrongWitness') : moved.reason;
  return { votes, reason };
}

/** Riigikogu kuulamine ja hääletus. Tagastab lõpu id. */
/** Komisjoni liikme hääl: nimest ja välimusest, nagu patsientidel. */
const voiceOf = (sp: Speaker) => voiceFor(sp.name, sp.look);

export function runHearing(root: HTMLElement, s: GameState, store: (s: GameState) => void = () => {}): Promise<string> {
  const ses = new HearingSession(s);
  // Telefonis on liikmete näod päise real (nimi on väite juures), et väitele ja vastustele jääks ruumi.
  const bench = `<div class="hr-bench">${SPEAKERS.map((sp) => `<div class="hr-sp" data-sp="${sp.id}"><div class="hr-face">${patientSvg(sp.look)}</div><small>${esc(sp.name)}</small></div>`).join('')}</div>`;
  return new Promise((resolve) => {
    const scene = el(`
      <div class="scene hearing hr-hall">
        <div class="hr-head">
          <div class="hr-kicker">${esc(t('hearing.kicker'))}</div>
          <h2>${esc(t('hearing.title'))}</h2>
          ${isMobile() ? bench : ''}
          <div class="hr-progress"></div>
          <button type="button" class="btn btn-small hr-help">${esc(t('hearing.rules'))}</button>
        </div>
        ${isMobile() ? '' : bench}
        <div class="hr-count" role="status">
          <div class="hr-c-keep"><b class="hr-c-n"></b><span>${esc(t('hearing.count.keep'))}</span></div>
          <div class="hr-c-bar" role="img"><i class="hr-c-fill"></i><i class="hr-c-donor" style="width:${pct(VOTE.donorSeats)}"></i><i class="hr-c-need" style="left:${pct(VOTE.majority)}"></i></div>
          <div class="hr-c-lift"><span>${esc(t('hearing.count.lift'))}</span><b></b></div>
          <div class="hr-c-say"></div>
        </div>
        <div class="hr-speech card"></div>
        <div class="hr-reply"></div>
        <div class="hr-tabs" role="tablist">
          <button type="button" class="hr-tab" role="tab" data-tab="ev"></button>
          <button type="button" class="hr-tab" role="tab" data-tab="wit"></button>
        </div>
        <div class="hr-answers" data-tab="ev">
          <div class="hr-col hr-col-ev"><h3>${esc(t('hearing.folder'))}</h3><div class="hr-cards hr-ev"></div></div>
          <div class="hr-col hr-col-wit"><h3>${esc(t('hearing.witnesses'))}</h3><div class="hr-cards hr-wit"></div></div>
        </div>
        <div class="hr-actions">
          <button class="btn hr-silent">${esc(t('hearing.silent'))}</button>
          <button class="btn hr-present" disabled></button>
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
    const presentBtn = $<HTMLButtonElement>('.hr-present');
    const tabs = [...scene.querySelectorAll<HTMLButtonElement>('.hr-tab')];
    /** Selle väite juures juba valeks osutunud tõendid (ei saa sama viga kaks korda teha). */
    let tried = new Set<string>();
    let answered = false;
    /** Pärast valet vastust kaardid nihkuvad: lühike paus, et topeltklõps ei kulutaks järgmist kaarti. */
    let lockUntil = 0;
    /** Häältelugeja seis: sama arvutus, mis lõpuhääletusel, seni antud vastuste peal. */
    let tally = tallyVote(s, ses.result());
    /** Rõdul istuvate patsientide näod tunnistaja kaardil (kuni kuus). */
    const patientFaces = `<span class="hr-faces" aria-hidden="true">${gratefulPatients(s)
      .slice(0, 6)
      .map((f) => `<i>${patientSvg(f.fate.look, { mood: 'roomus' })}</i>`)
      .join('')}</span>`;

    /** Häältelugeja: säilitamise ja kaotamise hääled, riba enamuse joonega ja kas hääli on juba piisavalt. */
    function renderCount(change?: number) {
      const box = $('.hr-count');
      const short = VOTE.majority - tally.against;
      box.classList.toggle('enough', short <= 0);
      const n = $('.hr-c-n');
      n.textContent = String(tally.against);
      $('.hr-c-lift b').textContent = String(tally.for);
      $('.hr-c-fill').style.width = pct(tally.against);
      $('.hr-c-say').textContent = short > 0 ? t('hearing.count.short', { need: VOTE.majority, n: short }) : t('hearing.count.enough', { need: VOTE.majority });
      $('.hr-c-bar').setAttribute('aria-label', t('hearing.count.bar', { against: tally.against, seats: VOTE.seats, need: VOTE.majority, donor: VOTE.donorSeats }));
      if (!change) return;
      // Arv põrkab ja muutus lendab arvu kohalt üles (vähendatud liikumisega ainult värv).
      n.classList.remove('up', 'down');
      void n.offsetWidth;
      n.classList.add(change > 0 ? 'up' : 'down');
      box.querySelector('.hr-c-fly')?.remove();
      if (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const fly = el(`<i class="hr-c-fly ${change > 0 ? 'up' : 'down'}" aria-hidden="true">${signed(change)}</i>`);
      fly.addEventListener('animationend', () => fly.remove());
      box.querySelector('.hr-c-keep')!.appendChild(fly);
    }

    /** Vastuse mõju häältele koos põhjusega; vastuse rea alla. */
    function countChange(before: VoteTally, held: '' | 'attack' | 'counter'): string {
      const c = changeLine(before, tally, held);
      renderCount(c.votes);
      const cls = c.votes > 0 ? 'up' : c.votes < 0 ? 'down' : '';
      return `<div class="hr-delta ${cls}"><b>${signed(c.votes)}</b> ${esc(c.reason)}</div>`;
    }

    /**
     * Telefonis on tõendid ja tunnistajad kahel lehel, igaüks ühel real. Puudutus avab rea (kirjeldus), all olev nupp
     * esitab selle: vale vastus maksab hääli, seega ei tohi see minna teele kerimise ajal. Laual vastab klõps kaardil kohe.
     */
    function pick(card: HTMLElement | null) {
      scene.querySelectorAll('.hr-card').forEach((c) => {
        c.classList.toggle('picked', c === card);
        if (isMobile()) c.setAttribute('aria-expanded', String(c === card));
      });
      presentBtn.disabled = !card;
      card?.scrollIntoView?.({ block: 'nearest' });
    }
    function showTab(tab: string) {
      answersBox.dataset.tab = tab;
      const n = { ev: ses.evidence.length, wit: ses.availableWitnesses().length };
      for (const b of tabs) {
        const ev = b.dataset.tab === 'ev';
        b.textContent = `${ev ? '📄' : '🙋'} ${t(ev ? 'hearing.folder' : 'hearing.witnesses')} (${ev ? n.ev : n.wit})`;
        b.setAttribute('aria-selected', String(b.dataset.tab === tab));
      }
      presentBtn.textContent = t(tab === 'ev' ? 'hearing.showEvidence' : 'hearing.callWitness');
      pick(null);
    }

    function renderCards() {
      const lock = answered || (!ses.done && unanswerable(ses.current!));
      scene.classList.toggle('answered', answered);
      evBox.innerHTML = ses.evidence.length
        ? ses.evidence
            .map((e) => `<button class="hr-card" data-ev="${e.id}" ${lock || tried.has(e.id) ? 'disabled' : ''}><b>📄 ${esc(e.title)}</b>${ses.weak.has(e.id) ? `<em class="hr-weak">${esc(t('hearing.weak'))}</em>` : ''}<small>${esc(e.desc)}</small></button>`)
            .join('')
        : `<p class="muted">${esc(t('hearing.noEvidence'))}</p>`;
      const wits = ses.availableWitnesses();
      witBox.innerHTML = wits.length
        ? wits.map((w) => `<button class="hr-card hr-card-w" data-w="${w.id}" ${lock ? 'disabled' : ''}><b>🙋 ${esc(w.name)}</b>${w.id === 'patsiendid' ? patientFaces : ''}<small>${esc(w.desc)}</small></button>`).join('')
        : `<p class="muted">${esc(t('hearing.noWitnesses'))}</p>`;
      silentBtn.disabled = answered;
      showTab(answersBox.dataset.tab!);
    }

    function renderClaim() {
      const c = ses.current!;
      const sp = speaker(c.speaker);
      tried = new Set(ses.triedNow);
      answered = false;
      scene.querySelectorAll('.hr-sp').forEach((n) => n.classList.toggle('on', (n as HTMLElement).dataset.sp === c.speaker));
      $('.hr-progress').textContent = t('hearing.progress', { n: ses.result().outcomes.length + 1, total: ses.claims.length });
      // Kui miski ei aita, on kaardid lukus ja mäng ütleb seda: muidu raiskab mängija asjata tunnistajaid ja hääli.
      const hopeless = unanswerable(c);
      scene.classList.toggle('nothing', hopeless);
      silentBtn.textContent = t(hopeless ? 'hearing.hearOut' : 'hearing.silent');
      speech.classList.toggle('attack', !!c.attack);
      speech.classList.toggle('counter', !!c.counter);
      const banner = c.attack ? `<div class="hr-attack">${esc(t('hearing.attack'))}</div>` : c.counter ? `<div class="hr-counter">${esc(t('hearing.counter'))}</div>` : '';
      speech.innerHTML = `${banner}<div class="hr-who"><b>${esc(sp.name)}</b> · ${esc(sp.role)}</div><p>${esc(c.text)}</p>${hopeless ? `<p class="hr-nothing">${esc(t('hearing.nothing'))}</p>` : ''}`;
      hush();
      babble(c.text, voiceOf(sp));
      reply.innerHTML = '';
      nextBtn.classList.add('hidden');
      silentBtn.classList.remove('hidden');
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
      const before = tally;
      tally = tallyVote(s, ses.result());
      sfx(res.outcome === 'wrong' ? 'bad' : res.outcome === 'refuted' ? 'good' : 'paper');
      if (res.outcome === 'wrong') {
        if (a.kind === 'evidence') tried.add(a.id);
        lockUntil = performance.now() + 400;
        reply.innerHTML = `<div class="hr-wrong">${esc(t('hearing.wrong'))}</div>${countChange(before, kindOf(c))}`;
        renderCards();
        return;
      }
      answered = true;
      const sp = speaker(c.speaker);
      // Tunnistajal võib selle väite kohta olla oma lugu (nt rõdul püsti tõusvad patsiendid).
      const own = res.outcome === 'refuted' && a.kind === 'witness' ? witnessReply(a.id, c.id, s) : undefined;
      const narrated = own !== undefined || !!c.narrated;
      const said = esc(own ?? (res.outcome === 'refuted' ? c.onRefuted : c.onSilent));
      hush();
      // Jutustaja (nt rõdul tõusvad patsiendid) ei räägi; muidu vastab väite esitaja ise.
      if (!narrated) babble(own ?? (res.outcome === 'refuted' ? c.onRefuted : c.onSilent), voiceOf(sp));
      reply.innerHTML = `<div class="hr-line ${res.outcome}${narrated ? ' narrated' : ''}">${narrated ? said : `<b>${esc(sp.name)}:</b> ${said}`}</div>${countChange(before, kindOf(c))}`;
      renderCards();
      nextBtn.textContent = ses.done ? t('hearing.toVote') : t('hearing.next');
      nextBtn.classList.remove('hidden');
      // Telefonis on „Järgmine" seal, kus oli „Esita": kiire teine puudutus ei tohi vastust vahele jätta.
      if (isMobile()) {
        nextBtn.disabled = true;
        setTimeout(() => (nextBtn.disabled = false), 400);
      } else nextBtn.focus({ preventScroll: true });
    }

    // Topeltklõpsu teine klõps („Alusta"/„Järgmine" järel) ei tohi tabada uut väidet: sama koha peale ilmub kaart või „Vaikin".
    const doubled = (e: MouseEvent) => e.detail === 2;
    const give = (b: HTMLElement) => answer(b.dataset.ev ? { kind: 'evidence', id: b.dataset.ev } : { kind: 'witness', id: b.dataset.w! });
    const choose = (b: HTMLElement) => (isMobile() ? pick(b.classList.contains('picked') ? null : b) : give(b));
    evBox.addEventListener('click', (e) => {
      if (doubled(e)) return;
      const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-ev]');
      if (b && !b.disabled) choose(b);
    });
    witBox.addEventListener('click', (e) => {
      if (doubled(e)) return;
      const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-w]');
      if (b && !b.disabled) choose(b);
    });
    presentBtn.addEventListener('click', () => {
      const b = scene.querySelector<HTMLElement>('.hr-card.picked');
      if (b) give(b);
    });
    tabs.forEach((b) =>
      b.addEventListener('click', () => {
        showTab(b.dataset.tab!);
        answersBox.scrollTop = 0;
      }),
    );
    silentBtn.addEventListener('click', (e) => !doubled(e) && answer({ kind: 'silent' }));
    nextBtn.addEventListener('click', (e) => !doubled(e) && (ses.done ? showVote() : renderClaim()));

    function showVote() {
      hush();
      // Sama arv, mis häältelugejal viimase vastuse järel.
      const v = tallyVote(s, ses.result());
      sfx('gavel');
      const seats = Array.from({ length: VOTE.seats }, (_, i) => `<span class="seat ${i < v.against ? 'keep' : 'lift'}${i >= VOTE.seats - VOTE.donorSeats ? ' donor' : ''}" style="animation-delay:${i * 18}ms"></span>`).join('');
      scene.innerHTML = `
        <div class="hr-vote card">
          <div class="hr-kicker">${esc(t('hearing.kicker'))}</div>
          <h2>${esc(t('vote.title'))}</h2>
          <div class="seats">${seats}</div>
          <p class="vote-donor"><span class="seat lift donor" aria-hidden="true"></span>${esc(t('vote.donor', { n: VOTE.donorSeats }))}</p>
          <h3 class="vote-result ${v.kept ? 'kept' : 'lifted'}">${esc(v.kept ? t('vote.kept', { against: v.against, for: v.for }) : t('vote.lifted', { against: v.against, for: v.for }))}</h3>
          <h4 class="vote-top">${esc(t('vote.top'))}</h4>
          <div class="vote-lines" data-fit></div>
          <button type="button" class="btn btn-small vote-all" aria-expanded="false"></button>
          <button class="btn btn-big vote-continue">${esc(t('vote.continue'))}</button>
        </div>`;
      // Kõigepealt kolm suurimat mõjutajat, terve arvestus nupu taga.
      const card = $('.hr-vote');
      const allBtn = $<HTMLButtonElement>('.vote-all');
      const list = (all: boolean) => {
        const lines = all ? v.lines : voteReasons(v);
        $('.vote-lines').innerHTML = lines.map((l) => `<div class="vl"><span>${esc(l.reason)}</span><b class="${l.votes < 0 ? 'neg' : ''}">${l.votes > 0 && l !== v.lines[0] ? '+' : ''}${String(l.votes).replace('-', '−')}</b></div>`).join('');
        $('.vote-lines').scrollTop = 0;
        card.classList.toggle('all', all);
        $('.vote-top').classList.toggle('hidden', all);
        allBtn.textContent = t(all ? 'vote.less' : 'vote.all');
        allBtn.setAttribute('aria-expanded', String(all));
      };
      list(false);
      allBtn.addEventListener('click', () => list(!card.classList.contains('all')));
      growCard(scene, card, 0.97);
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
      const swings = ses.claims.filter((c) => !c.attack && !c.counter).map((c) => c.swing);
      const counters = ses.claims.filter((c) => c.counter).map((c) => c.swing);
      const rule = (html: string, cls = '') => `<li class="${cls}">${html}</li>`;
      // Kolm lehte (kerivad küljele nagu lõpuekraani tegelased): kuidas vastata, mis võtab hääli, hääletus.
      const sheets = [
        `${first ? `<p class="hr-rules-intro">${esc(t('hearing.intro'))}</p>` : ''}
         <h3 class="hr-rules-title">${esc(t('hearing.rulesTitle'))}</h3>
         <p class="hr-rules-lead">${esc(t('hearing.rule.lead'))}</p>
         <ul class="hr-rules">
           ${rule(t('hearing.rule.evidence_html'))}
           ${rule(t('hearing.rule.witness_html'))}
           ${rule(t('hearing.rule.silent_html'))}
         </ul>`,
        `<h3 class="hr-rules-title">${esc(t('hearing.sheet.costs'))}</h3>
         <ul class="hr-rules">
           ${rule(t('hearing.rule.wrong_html', { n: VOTE.perWrong }), 'hr-rule-wrong')}
           ${rule(t('hearing.rule.attack_html'), 'hr-rule-attack')}
           ${counters.length ? rule(t('hearing.rule.counter_html', { n: counters.length, max: Math.max(...counters) }), 'hr-rule-counter') : ''}
         </ul>`,
        `<h3 class="hr-rules-title">${esc(t('hearing.sheet.vote'))}</h3>
         <div class="hr-have">${esc(t('hearing.have', { claims: ses.claims.length, evidence: ses.evidence.length, witnesses: ses.availableWitnesses().length }))}</div>
         <p class="hr-rules-vote">${t('hearing.rule.vote_html', { seats: VOTE.seats, majority: VOTE.majority, base: VOTE.baseAgainst, lobby: VOTE.lobby, donor: VOTE.donorSeats, min: Math.min(...swings), max: Math.max(...swings) })} ${esc(t('hearing.rule.count'))}</p>`,
      ];
      const intro = el(`<div class="hr-intro"><div class="card">
          <div class="hr-kicker">${esc(t('hearing.kicker'))}</div>
          <h2>${esc(t('hearing.title'))}</h2>
          <div class="hr-sheets" tabindex="0" aria-roledescription="${esc(t('hearing.sheet.role'))}">
            ${sheets.map((h, i) => `<section class="hr-sheet" aria-label="${i + 1}/${sheets.length}">${h}</section>`).join('')}
          </div>
          <div class="hr-sheet-dots" aria-hidden="true">${sheets.map(() => '<i></i>').join('')}</div>
          <div class="hr-sheet-nav">
            <button type="button" class="btn btn-small hr-sheet-back" aria-label="${esc(t('hearing.sheet.back'))}">←</button>
            <button type="button" class="btn btn-small hr-sheet-next">${esc(t('hearing.sheet.next'))}</button>
          </div>
          <button class="btn btn-big hr-start">${esc(t(first ? 'hearing.start' : 'hearing.rulesBack'))}</button>
        </div></div>`);
      scene.appendChild(intro);
      growCard(intro, intro.querySelector<HTMLElement>('.card')!, 0.94);
      const track = intro.querySelector<HTMLElement>('.hr-sheets')!;
      const back = intro.querySelector<HTMLButtonElement>('.hr-sheet-back')!;
      const next = intro.querySelector<HTMLButtonElement>('.hr-sheet-next')!;
      const dots = [...intro.querySelectorAll<HTMLElement>('.hr-sheet-dots i')];
      const start = intro.querySelector<HTMLButtonElement>('.hr-start')!;
      // Esimesel korral on „Alusta kuulamist" viimasel lehel „Edasi" asemel (kaart ei muuda kõrgust); „Reeglid" nupust
      // avatuna on „Tagasi kuulamisele" kõigil lehtedel all.
      if (first) intro.querySelector('.hr-sheet-nav')!.appendChild(start);
      let page = 0;
      const show = (i: number) => {
        page = Math.max(0, Math.min(sheets.length - 1, i));
        const last = page === sheets.length - 1;
        back.classList.toggle('invisible', page === 0);
        dots.forEach((d, k) => d.classList.toggle('on', k === page));
        if (first) {
          next.classList.toggle('hidden', last);
          start.classList.toggle('hidden', !last);
        } else next.classList.toggle('invisible', last);
      };
      const go = (i: number) => {
        show(i);
        const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        track.scrollTo({ left: page * track.clientWidth, behavior: reduce ? 'auto' : 'smooth' });
        if (page === sheets.length - 1 && first) start.focus({ preventScroll: true });
      };
      track.addEventListener('scroll', () => {
        if (track.clientWidth) show(Math.round(track.scrollLeft / track.clientWidth));
      });
      track.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') go(page + 1);
        else if (e.key === 'ArrowLeft') go(page - 1);
      });
      back.addEventListener('click', () => go(page - 1));
      next.addEventListener('click', () => go(page + 1));
      show(0);
      start.addEventListener('click', () => {
        intro.remove();
        close();
      });
      (first ? next : start).focus({ preventScroll: true });
    }

    $('.hr-help').addEventListener('click', () => {
      if (!scene.querySelector('.hr-intro')) rulesCard(false, () => {});
    });
    /**
     * Enne esimest väidet loeb esimees ette praksise andmed: need read on häältelugejas juba sees, siin on näha, kust
     * need tulid. Pooleli kuulamisel (leht laaditi uuesti) jääb see vahele.
     */
    function renderRecord() {
      const chair = SPEAKERS.find((x) => x.id === 'esimees')!;
      const lines = recordLines(s);
      scene.querySelectorAll('.hr-sp').forEach((n) => n.classList.toggle('on', (n as HTMLElement).dataset.sp === chair.id));
      $('.hr-progress').textContent = '';
      speech.classList.remove('attack', 'counter');
      speech.innerHTML = `<div class="hr-who"><b>${esc(chair.name)}</b> · ${esc(chair.role)}</div><p>${esc(t('hearing.record.text'))} ${esc(t('hearing.record.forecast', { n: VOTE.listBase }))}</p>`;
      babble(t('hearing.record.text'), voiceOf(chair));
      reply.innerHTML = lines.length
        ? `<div class="hr-record">${lines.map((l) => `<div class="hr-delta ${l.votes > 0 ? 'up' : 'down'}"><b>${signed(l.votes)}</b> ${esc(l.reason)}</div>`).join('')}</div>`
        : `<div class="hr-record"><div class="hr-delta">${esc(t('hearing.record.empty'))}</div></div>`;
      answered = true;
      renderCards();
      silentBtn.classList.add('hidden');
      nextBtn.textContent = t('hearing.record.start');
      nextBtn.classList.remove('hidden');
      nextBtn.focus({ preventScroll: true });
    }
    const fresh = !ses.result().outcomes.length && !ses.wrong;

    renderCount();
    rulesCard(true, () => (ses.done ? showVote() : fresh ? renderRecord() : renderClaim()));
    // Telefonis kasvab ainult hääletuse kaart: vastuste nimekiri täidab ülejäänud ruumi ja tekst ei muuda väite kaupa suurust.
    growScene(scene, 1);
  });
}

/**
 * Telefonis: kui auditi sisu ei täida ekraani, on see suurem. Iga väide on uus sisu, seega mõõdetakse
 * iga muutuse järel uuesti. Sissejuhatuse kaart katab stseeni ja kasvab eraldi.
 */
export function growScene(scene: HTMLElement, max = 1.3): void {
  const parts = () => ([...scene.children] as HTMLElement[]).filter((c) => !c.classList.contains('hr-intro') && !c.classList.contains('hr-vote'));
  // Tõendite nimekiri kerib ise: kui see juba ei mahu, ei tohi teksti suurendada.
  const fits = () => scene.scrollHeight <= scene.clientHeight && [...scene.querySelectorAll('.hr-answers')].every((a) => a.scrollHeight <= a.clientHeight + 1);
  autoGrow(scene, parts, fits, { max, regrow: true });
}
