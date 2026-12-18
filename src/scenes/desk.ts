import { backWallSvg, blotterSvg, cabinetDoorSvg, cabinetWindowSvg, deskPhoneSvg, deskPropsSvg, deskTopSvg, diplomaSvg } from '../art/cabinet';
import { patientSvg } from '../art/patient';
import { moodOf, reactionTo } from '../content/moods';
import { DIAGNOSIS_CHART, DIAGNOSIS_LABEL, ID_CODE_HELP, STAMP_LABEL, STAMP_MARK, TOOL_LABEL } from '../content/reference';
import type { CounselTopic, DayContent, Diagnosis, Document, PatientCase, Stamp, Tool } from '../content/types';
import { type Citation, COST, COUNSEL_FEE, DaySession, type DayResult } from '../rules/session';
import type { NoShow } from '../rules/noShow';
import { VACCINE_FROM_DAY } from '../rules/vaccine';
import { RESCHEDULE_FROM_DAY } from '../rules/reschedule';
import { LATE_BURNOUT } from '../rules/inbox';
import type { GameState } from '../state/gameState';
import { bringToFront, el, esc, fmtClock, fmtDate, isMobile, makeDraggable, modal } from '../ui';
import { t } from '../i18n';
import { CONDITIONS, type ConditionId } from '../content/mentalHealth';
import { openConditionCard } from './infoCard';

export function runDesk(root: HTMLElement, s: GameState, day: DayContent, getScale: () => number): Promise<DayResult> {
  return new Promise((resolve) => {
    const ses = new DaySession(s, day);
    const { queue, inbox } = ses;
    let paused = false;
    let current: PatientCase | null = null;
    let busy = false; // animatsioon käib
    let inspect = false;
    let picked: { key: string; label: string; node: HTMLElement } | null = null;
    let chosenDx: Diagnosis | '' = '';
    /** Kasvab iga patsiendi saabumisel ja lahkumisel: viivitusega read ja paberid kontrollivad, et sama visiit veel käib. */
    let visitSeq = 0;
    /** Mobiilis katavad hoiatus ja teatmiku nupp järgmise patsiendi nupud: uus patsient koristab need ära. */
    const clearSlips = () => scene.querySelectorAll('.citation, .mh-slip').forEach((n) => n.remove());

    const scene = el(`
      <div class="scene desk-scene">
        <header class="topbar">
          <div class="tb-day">${esc(t('desk.day', { day: day.day }))} · <span class="fact" data-fact="kuupaev" data-label="${esc(t('desk.todayLabel'))}"><span class="m-hide">${day.weekday} </span>${fmtDate(day.date)}</span></div>
          <div class="tb-clock">08:00</div>
          <div class="tb-item">${esc(t('desk.queue'))}: <b class="tb-queue"></b></div>
          <div class="tb-item">${esc(t('desk.list'))}: <b class="tb-list"></b></div>
          ${day.budget ? `<div class="tb-item"><span class="m-hide">${esc(t('desk.budgetLong'))}</span><span class="m-show">${esc(t('desk.budgetShort'))}</span>: <b class="tb-budget"></b></div>` : ''}
          ${day.day >= VACCINE_FROM_DAY ? `<div class="tb-item" title="${esc(t('vaccine.stock'))}">💉 <b class="tb-vaccines"></b></div>` : ''}
          ${ses.hasInbox ? `<button class="btn tb-inbox-item" title="${esc(t('inbox.counter'))}">📨 <b class="tb-inbox"></b><span class="m-hide"> ${esc(t('inbox.title'))}</span></button>` : ''}
          <div class="tb-spacer"></div>
          <button class="btn btn-inspect" title="${esc(t('desk.inspectTitle'))}">🔍<span class="m-hide"> ${esc(t('desk.inspect'))} <kbd>${esc(t('desk.spaceKey'))}</kbd></span></button>
          ${day.day >= RESCHEDULE_FROM_DAY ? `<button class="btn btn-waiting" title="${esc(t('reschedule.title'))}">🪑<span class="m-hide"> ${esc(t('reschedule.title'))}</span></button>` : ''}
          <button class="btn btn-rules" title="${esc(t('desk.rules'))}">📖<span class="m-hide"> ${esc(t('desk.rules'))}</span></button>
        </header>
        <section class="booth">
          <div class="window">
            <div class="cab-left">${cabinetWindowSvg()}</div>
            <div class="cab-diploma">${diplomaSvg()}</div>
            <div class="cab-door"><div class="crowd"></div>${cabinetDoorSvg()}</div>
            <div class="portrait fact" data-fact="patient.look" data-label="${esc(t('desk.lookLabel'))}"></div>
          </div>
          <div class="nameplate">${esc(t('desk.free'))}</div>
          <div class="dialog"></div>
          <div class="followups hidden"></div>
          <div class="vaccine-offer hidden"></div>
          <button class="btn btn-ai hidden">${esc(t('ai.button', { min: COST.ai }))}</button>
          <button class="btn btn-next">${esc(t('desk.next'))}</button>
          <button class="btn btn-home hidden">${esc(t('inbox.goHome'))}</button>
        </section>
        <section class="desk">
          <div class="back-wall" aria-hidden="true">${backWallSvg()}</div>
          <div class="desk-top" aria-hidden="true">${deskTopSvg()}</div>
          <div class="blotter" aria-hidden="true">${blotterSvg()}</div>
          <div class="desk-props" aria-hidden="true">${deskPropsSvg()}</div>
          <div class="desk-sign" aria-hidden="true"><span>${esc(t('desk.deskSign'))}</span></div>
          ${day.digilugu ? '' : '<div class="monitor monitor-off" aria-hidden="true"></div>'}
          <div class="desk-surface"></div>
          <div class="phone" role="button" tabindex="0" aria-label="${esc(t('desk.phone'))}" title="${esc(t('desk.phone'))}">${deskPhoneSvg()}</div>
          ${day.digilugu ? `<button class="btn dl-toggle">${esc(t('desk.digilugu'))}</button>` : ''}
          ${day.digilugu ? `<div class="digilugu monitor"><div class="dl-head">${esc(t('desk.dlHead'))}</div><div class="dl-body"><div class="dl-empty">${esc(t('desk.dlWaiting'))}</div></div></div>` : ''}
          <div class="remote-bar hidden"><span class="rb-note">${esc(t('inbox.noExam'))}</span><button class="btn btn-invite">${esc(t('inbox.invite'))}</button></div>
          <div class="tools">${day.tools.map((tl) => `<button class="tool" data-tool="${tl}" title="${esc(TOOL_LABEL[tl].name)}">${TOOL_LABEL[tl].icon}<span>${esc(TOOL_LABEL[tl].name)}</span></button>`).join('')}</div>
          <div class="stampbar">
            <div class="inkpad" aria-hidden="true"></div>
            ${day.diagnosis ? `<select class="dx"><option value="">${esc(t('desk.dxPlaceholder'))}</option>${(day.diagnoses ?? (Object.keys(DIAGNOSIS_LABEL) as Diagnosis[])).map((d) => `<option value="${d}">${esc(DIAGNOSIS_LABEL[d])}</option>`).join('')}</select>` : ''}
            ${day.stamps.map((st) => `<button class="stamp stamp-${st}" data-stamp="${st}" disabled>${esc(STAMP_LABEL[st])}</button>`).join('')}
          </div>
        </section>
        <div class="inspect-bar hidden"><span class="ib-text">${esc(t('desk.inspectBar'))}</span></div>
      </div>`);
    root.appendChild(scene);

    const $ = <T extends HTMLElement = HTMLElement>(sel: string) => scene.querySelector(sel) as T;
    const clockEl = $('.tb-clock');
    const queueEl = $('.tb-queue');
    const listEl = $('.tb-list');
    const budgetEl = scene.querySelector('.tb-budget') as HTMLElement | null;
    const portrait = $('.portrait');
    const crowd = $('.crowd');
    const nameplate = $('.nameplate');
    const dialog = $('.dialog');
    const followBox = $('.followups');
    const vacBox = $('.vaccine-offer');
    const aiBtn = $<HTMLButtonElement>('.btn-ai');
    // TI-abi loeb paberid; vastus tuleb vestlusse nagu kellegi teise jutt.
    aiBtn.addEventListener('click', () => {
      const text = ses.askAi();
      if (!text) return;
      say('süsteem', text, undefined, undefined, t('ai.speaker'));
      aiBtn.classList.add('hidden');
      spent();
    });
    const vaccinesEl = scene.querySelector('.tb-vaccines') as HTMLElement | null;
    const inboxEl = scene.querySelector('.tb-inbox') as HTMLElement | null;
    const homeBtn = $<HTMLButtonElement>('.btn-home');
    const remoteBar = $('.remote-bar');
    const toolsBar = $('.tools');
    const inviteBtn = $<HTMLButtonElement>('.btn-invite');
    /** Laual on kiri: läbivaatuse vahendid asenduvad vastuvõtule kutsumisega. */
    function setRemote(on: boolean) {
      scene.classList.toggle('at-computer', on);
      remoteBar.classList.toggle('hidden', !on);
      toolsBar.classList.toggle('hidden', on);
    }
    inviteBtn.addEventListener('click', () => {
      if (!current || busy || !ses.isMessage) return;
      decide('vastuvott');
    });
    // Postkast: kirjad saab avada ka patsientide vahel (kiire kiri ei oota kella kolmeni).
    scene.querySelector('.tb-inbox-item')?.addEventListener('click', () => {
      if (current || busy || !ses.canOpenMessage) return;
      const wasPaused = paused;
      paused = true;
      const m = modal(
        scene,
        `<div class="waiting-room"><h2>${esc(t('inbox.title'))}</h2>
          <p class="rb-sub">${esc(t('inbox.intro'))}</p>
          <ol class="wr-list">${inbox
            .map((p, i) => `<li><div class="wr-row"><span class="wr-who">${esc(t(`inbox.badge.${p.remote?.channel ?? 'padi'}`))} <b>${esc(p.name)}</b> · ${esc(p.wants)}${p.remote?.atMinute ? ` <span class="badge-return">${esc(fmtClock(p.remote.atMinute))}</span>` : ''}</span>
              <button class="btn btn-small" data-i="${i}">${esc(t('inbox.open'))}</button></div></li>`)
            .join('')}</ol>
          <button class="btn btn-close">${esc(t('reschedule.close'))}</button></div>`,
        'rules-modal',
      );
      m.box.querySelectorAll<HTMLButtonElement>('[data-i]').forEach((b) =>
        b.addEventListener('click', () => {
          m.close();
          paused = wasPaused;
          openMessage(Number(b.dataset.i));
        }),
      );
      m.box.querySelector('.btn-close')!.addEventListener('click', () => {
        paused = wasPaused;
        m.close();
      });
    });
    homeBtn.addEventListener('click', () => {
      if (current || busy) return;
      finish();
    });
    const nextBtn = $<HTMLButtonElement>('.btn-next');
    const surface = $('.desk-surface');
    const phone = $('.phone');
    const dlBody = scene.querySelector('.dl-body') as HTMLElement | null;
    const dxSel = scene.querySelector('.dx') as HTMLSelectElement | null;
    const inspectBar = $('.inspect-bar');
    const dlPanel = scene.querySelector('.digilugu') as HTMLElement | null;
    const dlToggle = scene.querySelector('.dl-toggle') as HTMLButtonElement | null;
    dlToggle?.addEventListener('click', () => {
      dlPanel?.classList.toggle('open');
      dlToggle.classList.toggle('on', !!dlPanel?.classList.contains('open'));
    });
    const waitingBtn = scene.querySelector('.btn-waiting') as HTMLButtonElement | null;
    const stampBtns = [...scene.querySelectorAll<HTMLButtonElement>('.stamp')];

    // ---------- HUD ----------
    function hud() {
      // Arvutis võib jääda hiljaks: siis näitab kell päris aega.
      clockEl.textContent = fmtClock(ses.hasInbox ? ses.minute : Math.min(ses.minute, ses.dayLength));
      clockEl.classList.toggle('late', ses.visitsClosed ? ses.minute > ses.dayLength - 30 : ses.minute > ses.visitsEnd - 60);
      clockEl.classList.toggle('overtime', ses.closed && ses.hasInbox);
      queueEl.textContent = String(ses.visitsClosed ? 0 : queue.length);
      if (inboxEl) {
        inboxEl.textContent = String(inbox.length);
        inboxEl.parentElement!.toggleAttribute('disabled', !ses.canOpenMessage || !!current || busy);
      }
      waitingBtn?.toggleAttribute('disabled', !ses.canReschedule);
      listEl.textContent = String(s.listSize);
      if (budgetEl) {
        budgetEl.textContent = `${s.budget} €`;
        budgetEl.classList.toggle('neg', s.budget < 0);
      }
      if (vaccinesEl) {
        vaccinesEl.textContent = String(s.vaccines);
        vaccinesEl.classList.toggle('neg', s.vaccines === 0);
      }
      crowd.innerHTML = Array.from({ length: Math.min(queue.length, 9) }, (_, i) => `<span class="sil" style="left:${-6 + i * 10}%;height:${54 + ((i * 7) % 3) * 7}%"></span>`).join('');
      if (!current && !busy) {
        if (ses.walkInWaiting) nextBtn.textContent = t('walkin.next');
          else if (ses.canCallNext) nextBtn.textContent = t('desk.next');
        else if (ses.canOpenMessage) nextBtn.textContent = ses.closed ? t('inbox.nextLate', { n: inbox.length, b: LATE_BURNOUT }) : t('inbox.next', { n: inbox.length });
        else nextBtn.textContent = ses.closed || ses.visitsClosed ? t('desk.closedEnd') : t('desk.emptyEnd');
        nextBtn.disabled = false;
      } else nextBtn.disabled = true;
      homeBtn.classList.toggle('hidden', !(ses.closed && inbox.length > 0 && !current && !busy));
    }

    /** Õde Maie läks MegaKliinikusse: agentuuri õde ei tunne patsiente ega räägi neist. */
    const maieLeft = ses.maieLeft;
    function say(who: 'arst' | 'patsient' | 'süsteem' | 'maie', text: string, fact?: string, factLabel?: string, speaker?: string, translation?: string) {
      const label = speaker && speaker[0].toUpperCase() + speaker.slice(1);
      const name = label ?? { arst: t('desk.you'), patsient: current?.name.split(' ')[0] ?? t('desk.patient'), süsteem: '', maie: maieLeft ? t('desk.agencyNurse') : t('desk.nurse') }[who];
      // Võõrkeelse rea silt on originaalkeeles: eestikeelne silt reedaks tähenduse enne tõlkimist.
      const inner = fact ? `<span class="fact" data-fact="${fact}" data-label="${esc(translation ? text : (factLabel ?? text))}">${esc(text)}</span>` : esc(text);
      const foreign = translation ? ` lang="${current?.language === 'vene' ? 'ru' : 'en'}"` : '';
      const line = el(`<div class="line line-${who}">${name ? `<b>${esc(name)}:</b> ` : ''}${translation ? `<span${foreign}>${inner}</span><div class="tr">${esc(translation)}</div>` : inner}</div>`);
      dialog.appendChild(line);
      // Tõlkenupp püsib vestluse lõpus, kuni seda on vaja.
      const ask = dialog.querySelector('.btn-translate');
      if (ask) dialog.appendChild(ask);
      dialog.scrollTop = dialog.scrollHeight;
    }

    /** Tõlkeabi: seni näeb mängija võõrkeelset juttu ainult originaalis. */
    function offerTranslation() {
      const by = ses.translator;
      if (!by || !ses.canTranslate) return;
      const b = el(`<button class="btn btn-translate">🗣 ${esc(t(`desk.translate.${by}`, { min: ses.translateCost }))}</button>`);
      b.addEventListener('click', () => {
        if (!current || busy || !ses.translate()) return;
        b.remove();
        dialog.classList.add('translated');
        if (by !== 'telefon') say('maie', t(`desk.translated.${by}`));
        else say('süsteem', t('desk.translated.telefon'));
        // Kitsal ekraanil lükkaks viimane rida tõlke vaateväljast välja: keri esimese tõlgitud rea juurde.
        const first = dialog.querySelector<HTMLElement>('.tr')?.parentElement;
        if (first) dialog.scrollTop = first.offsetTop - dialog.offsetTop - 6;
        spent();
      });
      dialog.appendChild(b);
      dialog.scrollTop = dialog.scrollHeight;
    }

    /** Pärast sessiooni tegevust (mis võttis aega): uuenda kella jm. */
    const spent = () => hud();

    // ---------- Kell ----------
    let last = performance.now();
    const tick = (now: number) => {
      // Taustakaardil peatub requestAnimationFrame: tagasi tulles ei hüppa kell edasi.
      const dt = Math.min((now - last) / 1000, 0.25);
      last = now;
      if (!paused) handle(ses.advance(dt * ses.clockSpeed));
      hud();
      if (!finished) raf = requestAnimationFrame(tick);
    };
    let finished = false;
    let raf = requestAnimationFrame(tick);

    /** Uus kiri: postkasti loendur vilgub. */
    function pingInbox() {
      const box = inboxEl?.parentElement;
      if (!box) return;
      box.classList.remove('ping');
      void box.offsetWidth;
      box.classList.add('ping');
    }

    // ---------- Telefon ----------
    function handle(events: ReturnType<DaySession['advance']>) {
      for (const ev of events) {
        if (ev.kind === 'closed') say('maie', ses.hasInbox ? t(inbox.length ? 'inbox.closingLate' : 'inbox.closing', { n: inbox.length }) : t('desk.closing'));
        else if (ev.kind === 'visitsClosed') say('maie', queue.length ? t('inbox.visitsClosedLeft', { n: inbox.length, left: queue.length }) : t('inbox.visitsClosed', { n: inbox.length }));
        else if (ev.kind === 'message') {
          pingInbox();
          if (!ses.visitsClosed) say('maie', t('inbox.arrived', { name: ev.patient.name, wants: ev.patient.wants }));
        }
        else if (ev.kind === 'ring') phone.classList.add('ringing');
        else if (ev.kind === 'walkin') say('maie', t(maieLeft ? 'walkin.arrivedAgency' : 'walkin.arrived', { name: ev.patient.name }));
        else {
          phone.classList.remove('ringing');
          say('süsteem', t('desk.missedCall', { caller: ev.call.caller }));
        }
      }
    }

    phone.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        e.stopPropagation();
        phone.click();
      }
    });
    phone.addEventListener('click', () => {
      const call = ses.pickUp();
      if (!call) return;
      phone.classList.remove('ringing');
      paused = true;
      const m = modal(
        scene,
        `<div class="call"><div class="call-head">☎ ${esc(call.caller)}</div>
         <p class="call-text">${esc(call.text)}</p>
         <div class="call-opts">${call.options.map((o, i) => `<button class="btn" data-i="${i}">${esc(o.label)}</button>`).join('')}</div></div>`,
        'phone-modal',
      );
      m.box.querySelectorAll<HTMLButtonElement>('[data-i]').forEach((b) =>
        b.addEventListener('click', () => {
          const i = Number(b.dataset.i);
          const o = call.options[i];
          const box = m.box.querySelector('.call-opts')!;
          box.innerHTML = `<p class="call-reply">${esc(o.reply)}</p><button class="btn btn-hang">${esc(t('desk.hangUp'))}</button>`;
          box.querySelector('.btn-hang')!.addEventListener('click', () => {
            m.close();
            paused = false;
            ses.answer(call, i);
            if (o.endsDay) leaveEarly();
            spent();
          });
        }),
      );
    });

    /** Arst läks ära: patsient lahkub vastu võtmata, laud tühjaks. */
    function leaveEarly() {
      visitSeq++;
      setInspect(false);
      setRemote(false);
      stampBtns.forEach((x) => (x.disabled = true));
      followBox.classList.add('hidden');
      vacBox.classList.add('hidden');
      dialog.querySelector('.btn-translate')?.remove();
      aiBtn.classList.add('hidden');
      surface.innerHTML = '';
      portrait.innerHTML = '';
      nameplate.textContent = t('desk.free');
      current = null;
      busy = false;
      renderDigilugu();
      say('maie', t(maieLeft ? 'desk.leftEarlyAgency' : 'desk.leftEarly'));
    }

    // ---------- Reeglid ----------
    $('.btn-rules').addEventListener('click', () => {
      const m = modal(
        scene,
        `<div class="rulebook"><h2>${esc(t('desk.rulebookTitle'))}</h2>
          <p class="rb-sub">${esc(t('desk.rulebookSub', { date: fmtDate(day.date) }))}</p>
          <ol>${day.rules.map((r) => `<li>${esc(r)}</li>`).join('')}</ol>
          ${day.digilugu ? `<h3>${esc(t('desk.idCodeTitle'))}</h3><ul>${ID_CODE_HELP.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>` : ''}
          ${day.diagnosis ? `<h3>${esc(t('desk.dxChartTitle'))}</h3><table>${DIAGNOSIS_CHART.filter((r) => !day.diagnoses || day.diagnoses.includes(r.dx)).map((r) => `<tr><th>${esc(DIAGNOSIS_LABEL[r.dx])}</th><td>${esc(r.signs)}</td><td>${esc(r.action)}</td></tr>`).join('')}</table>` : ''}
          <button class="btn btn-close">${esc(t('desk.close'))}</button></div>`,
        'rules-modal',
      );
      // Reeglite lugemise ajal kell seisab (muidu heliseks telefon kinnikaetud laual välja).
      const wasPaused = paused;
      paused = true;
      m.box.querySelector('.btn-close')!.addEventListener('click', () => {
        paused = wasPaused;
        m.close();
      });
    });

    // ---------- Ootesaal: uus aeg ----------
    waitingBtn?.addEventListener('click', () => {
      if (!ses.canReschedule) return;
      const wasPaused = paused;
      paused = true;
      const m = modal(
        scene,
        `<div class="waiting-room"><h2>${esc(t('reschedule.title'))}</h2>
          <p class="rb-sub">${esc(t('reschedule.intro', { min: COST.triage }))}</p>
          <ol class="wr-list"></ol>
          <button class="btn btn-close">${esc(t('reschedule.close'))}</button></div>`,
        'rules-modal',
      );
      const list = m.box.querySelector('.wr-list') as HTMLElement;
      const render = () => {
        list.innerHTML = queue
          .map((p, i) => {
            const waited = ses.waitedDays(p);
            return `<li><div class="wr-row"><span class="wr-who"><b>${esc(p.name)}</b> · ${esc(p.wants)}${waited ? ` <span class="badge-return">${esc(t('reschedule.waited', { n: waited }))}</span>` : ''}</span>
              <button class="btn btn-small" data-i="${i}" ${ses.canReschedule ? '' : 'disabled'}>${esc(t('reschedule.button'))}</button></div></li>`;
          })
          .join('');
        list.querySelectorAll<HTMLButtonElement>('[data-i]').forEach((b) =>
          b.addEventListener('click', () => {
            const r = ses.reschedule(Number(b.dataset.i));
            if (!r) return;
            if (r.citation) citation(r.citation);
            else say(maieLeft ? 'süsteem' : 'maie', t(r.left ? 'reschedule.leftDone' : 'reschedule.done', { name: r.patient.name }));
            render();
            hud();
          }),
        );
      };
      render();
      m.box.querySelector('.btn-close')!.addEventListener('click', () => {
        paused = wasPaused;
        m.close();
        spent();
      });
    });

    // ---------- Uurimisrežiim ----------
    function setInspect(on: boolean) {
      inspect = on && !!current && !busy;
      scene.classList.toggle('inspecting', inspect);
      inspectBar.classList.toggle('hidden', !inspect);
      if (picked) picked.node.classList.remove('picked');
      picked = null;
    }
    $('.btn-inspect').addEventListener('click', () => setInspect(!inspect));
    const onKey = (e: KeyboardEvent) => {
      // Avatud aknas (reeglid, kõne…) vajutab tühik nuppu, mitte ei lülita laua taga uurimisrežiimi.
      if (scene.querySelector('.modal-backdrop') || e.target instanceof HTMLButtonElement || e.target instanceof HTMLAnchorElement) return;
      if (e.code === 'Space' && !(e.target instanceof HTMLSelectElement)) {
        e.preventDefault();
        setInspect(!inspect);
      }
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('stage-resize', onStageResize);

    scene.addEventListener(
      'click',
      (e) => {
        if (!inspect) return;
        const f = (e.target as HTMLElement).closest('.fact') as HTMLElement | null;
        if (!f) return;
        e.stopPropagation();
        e.preventDefault();
        const key = f.dataset.fact!;
        const label = f.dataset.label ?? f.textContent ?? key;
        if (!picked) {
          picked = { key, label, node: f };
          f.classList.add('picked');
          inspectBar.querySelector('.ib-text')!.textContent = t('desk.inspectPicked', { label });
          return;
        }
        if (picked.key === key) return;
        const a = picked;
        const r = ses.inspect(a.key, key);
        f.classList.add('picked');
        setTimeout(() => {
          f.classList.remove('picked');
          setInspect(false);
          inspectBar.querySelector('.ib-text')!.textContent = t('desk.inspectBar');
        }, 350);
        if (r.kind === 'already') return;
        if (r.kind === 'found') {
          const d = r.discrepancy;
          say('arst', d.question);
          say('patsient', d.answer, undefined, undefined, current?.companion, d.translation);
          spent();
          flash(scene, t('desk.found'), 'good');
        } else {
          flash(scene, t('desk.notFound'), 'neutral');
        }
      },
      true,
    );

    // ---------- Vahendid ----------
    scene.querySelectorAll<HTMLButtonElement>('.tool').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!current || busy) return;
        useTool(btn.dataset.tool as Tool);
      });
    });

    function useTool(tool: Tool) {
      const used = ses.useTool(tool);
      if (!used) return;
      const r = used.result;
      const tl = TOOL_LABEL[tool];
      say('süsteem', `${tl.icon} ${tl.name}: ${r ? r.result : t('desk.toolNothing')}`, r?.fact, r ? `${tl.name}: ${r.result}` : undefined);
      spent();
    }

    // ---------- Patsiendi tsükkel ----------
    nextBtn.addEventListener('click', () => {
      if (current || busy) return;
      if (ses.walkInWaiting) return triage(ses.walkInWaiting);
      if (!ses.canCallNext && ses.canOpenMessage) return openMessage();
      if (!ses.canCallNext) {
        if (ses.ringing) return flash(scene, t('desk.phoneRinging'), 'neutral');
        // Lõpetad varem? Päeva pooleli jäänud kõned, ilma ajata tulijad ja kirjad tulevad ikkagi läbi.
        const pending = ses.nextPendingCall();
        const walkInAt = ses.nextWalkInAt;
        const messageAt = ses.nextMessageAt;
        if (walkInAt !== undefined && (!pending || walkInAt <= pending.atMinute) && (messageAt === undefined || walkInAt <= messageAt)) {
          say('maie', t('walkin.beforeLeave'));
          handle(ses.advance(Math.max(0, walkInAt - ses.minute)));
          hud();
          return;
        }
        if (messageAt !== undefined && (!pending || messageAt <= pending.atMinute)) {
          say('maie', t('inbox.beforeLeave'));
          handle(ses.advance(Math.max(0, messageAt - ses.minute)));
          hud();
          return;
        }
        if (pending) {
          handle(ses.advance(Math.max(0, pending.atMinute - ses.minute)));
          hud();
          say('maie', t('desk.callBeforeLeave'));
          return;
        }
        return finish();
      }
      callNext();
    });

    /** Ilma ajata tulija: õde räägib, mida ta ootesaalis kuulis; arst võtab vahele või annab aja. Kell seisab. */
    function triage(p: PatientCase) {
      const w = p.walkIn!;
      paused = true;
      const nurse = maieLeft ? t('desk.agencyNurse') : t('desk.nurse');
      const m = modal(
        scene,
        `<div class="walkin"><div class="call-head">🚪 ${esc(t('walkin.head', { name: p.name }))}</div>
         <div class="walkin-body"><div class="walkin-face">${patientSvg(p.look, { mood: moodOf(p) })}</div>
         <div><div class="walkin-who">${esc(t('walkin.nurseSays', { nurse }))}</div><p class="call-text">${esc(w.triage)}</p></div></div>
         <p class="walkin-status">${esc(t('walkin.status', { clock: fmtClock(ses.minute), n: queue.length }))}</p>
         <div class="call-opts"><button class="btn" data-c="vastu">${esc(t('walkin.accept', { min: COST.triage }))}</button><button class="btn" data-c="aeg">${esc(t('walkin.book'))}</button></div></div>`,
        'phone-modal walkin-modal',
      );
      m.box.querySelectorAll<HTMLButtonElement>('[data-c]').forEach((b) =>
        b.addEventListener('click', () => {
          const choice = b.dataset.c as 'vastu' | 'aeg';
          const r = ses.triage(choice);
          if (!r) return m.close();
          const done = () => {
            m.close();
            paused = false;
            if (r.citation) citation(r.citation);
            hud();
          };
          if (choice === 'vastu') {
            say('maie', t('walkin.accepted'));
            return done();
          }
          const box = m.box.querySelector('.call-opts')!;
          box.innerHTML = `<p class="call-reply">${esc(p.name.split(' ')[0])}: ${esc(w.bookedReply)}</p><button class="btn btn-walkin-close">${esc(t('walkin.close'))}</button>`;
          box.querySelector('.btn-walkin-close')!.addEventListener('click', done);
        }),
      );
    }

    /** Kutsutud, aga kedagi ei tule: õde selgitab ja järjekord liigub edasi. */
    function noShow({ patient, reason }: NoShow) {
      busy = true;
      dialog.innerHTML = '';
      nameplate.textContent = t('noshow.nameplate', { name: patient.name });
      say('süsteem', t('noshow.nobody', { name: patient.name }));
      hud();
      setTimeout(() => {
        say('maie', reason.text);
        busy = false;
        hud();
      }, 1200);
    }

    function callNext() {
      const missing = ses.takeNoShow();
      if (missing) return noShow(missing);
      const arrival = ses.next()!;
      current = arrival.patient;
      setRemote(false);
      followBox.classList.add('hidden');
      vacBox.classList.add('hidden');
      aiBtn.classList.add('hidden');
      chosenDx = '';
      if (dxSel) dxSel.value = '';
      busy = true;
      portrait.innerHTML = patientSvg(current.look, { mood: moodOf(current), animate: true });
      portrait.classList.remove('leave');
      portrait.classList.add('enter');
      const { returning } = arrival;
      const rebooked = ses.waitedDays(current) > 0;
      nameplate.innerHTML = `${current.walkIn ? `<span class="badge-walkin">${esc(t('walkin.badge'))}</span> ` : ''}${rebooked ? `<span class="badge-walkin">${esc(t('reschedule.badge'))}</span> ` : ''}${returning ? `<span class="badge-return">${esc(t('desk.returning'))}</span> ` : ''}${esc(current.companion ? t('desk.withCompanion', { name: current.name, companion: current.companion, wants: current.wants }) : t('desk.wants', { name: current.name, wants: current.wants }))}${current.language ? ` <span class="badge-lang">${esc(t(`desk.lang.${current.language}`))}</span>` : ''}`;
      dialog.innerHTML = '';
      dialog.classList.remove('translated');
      hud();
      clearSlips();
      const visit = ++visitSeq;
      const live = () => visit === visitSeq && !!current;
      setTimeout(() => {
        if (!live() || !current) return;
        if (rebooked && !maieLeft) say('maie', t('reschedule.maieNote'));
        if (current.maieNote && !maieLeft) say('maie', current.maieNote);
        current.lines.forEach((l, i) =>
          setTimeout(() => live() && current && say('patsient', l.text, l.fact, l.factLabel, current.companion && !l.byPatient ? current.companion : undefined, l.translation), 350 * i),
        );
        offerTranslation();
        current.documents.forEach((d, i) => setTimeout(() => live() && placeDoc(d, i), 250 + i * 220));
        if (current.bribe) setTimeout(() => live() && current?.bribe && placeBribe(current), 900);
        renderDigilugu();
        renderFollowUps();
        renderVaccineOffer();
        aiBtn.classList.toggle('hidden', !ses.canAskAi);
        busy = false;
        stampBtns.forEach((b) => (b.disabled = false));
        hud();
      }, 500);
    }

    // ---------- Arvutitöö: kiri ----------
    /** Kiri arvutis: ekraanil saatja ja tekst, manused laual, läbi vaadata ei saa. */
    function openMessage(index = 0) {
      const opened = ses.openMessage(index);
      if (!opened) return;
      const m = opened.patient;
      current = m;
      setRemote(true);
      followBox.classList.add('hidden');
      vacBox.classList.add('hidden');
      aiBtn.classList.add('hidden');
      chosenDx = '';
      if (dxSel) dxSel.value = '';
      busy = true;
      const channel = m.remote?.channel ?? 'padi';
      portrait.classList.remove('leave', 'enter');
      portrait.innerHTML = `<div class="padi-screen padi-${channel}"><div class="padi-bar">${esc(t(`inbox.channel.${channel}`))}</div>
        <div class="padi-body"><div class="padi-avatar">${channel === 'ekonsult' ? '🩺' : patientSvg(m.look, { mood: moodOf(m) })}</div>
        <div class="padi-from"><b>${esc(m.name)}</b><br><span>${esc(m.wants)}</span></div></div></div>`;
      nameplate.innerHTML = `<span class="badge-walkin">${esc(t(`inbox.badge.${channel}`))}</span> ${esc(t('desk.wants', { name: m.name, wants: m.wants }))}`;
      dialog.innerHTML = '';
      dialog.classList.remove('translated');
      if (opened.late) say('maie', t('inbox.lateNote', { b: LATE_BURNOUT }));
      say('patsient', m.remote!.text, undefined, undefined, m.name);
      hud();
      clearSlips();
      const visit = ++visitSeq;
      const live = () => visit === visitSeq && !!current;
      setTimeout(() => {
        if (!live() || !current) return;
        current.documents.forEach((d, i) => setTimeout(() => live() && placeDoc(d, i), 100 + i * 180));
        renderDigilugu();
        renderFollowUps();
        aiBtn.classList.toggle('hidden', !ses.canAskAi);
        busy = false;
        stampBtns.forEach((b) => (b.disabled = false));
        hud();
      }, 250);
    }

    // ---------- Lisaküsimused ----------
    function renderFollowUps() {
      const fus = current?.followUps ?? [];
      followBox.classList.toggle('hidden', !ses.canAskFollowUp);
      if (!fus.length) return (followBox.innerHTML = '');
      followBox.innerHTML = `<div class="fu-head">${esc(t('desk.followUpHead', { min: COST.followUp }))}</div>${fus
        .map((f, i) => `<button class="btn fu" data-i="${i}">${esc(f.question)}</button>`)
        .join('')}`;
      followBox.querySelectorAll<HTMLButtonElement>('.fu').forEach((b) =>
        b.addEventListener('click', () => {
          if (!current || busy) return;
          const f = ses.askFollowUp(Number(b.dataset.i));
          if (!f) return;
          say('arst', f.question);
          say('patsient', f.answer, f.fact, f.factLabel ?? f.answer, current.companion && !f.byPatient ? current.companion : undefined, f.translation);
          spent();
          if (f.effects?.listSize && f.effects.listSize < 0) flash(scene, t('desk.followUpOffended'), 'bad');
          renderFollowUps();
        }),
      );
    }

    // ---------- Vaktsiini pakkumine ----------
    /** Vaktsiin või eluviis: arst võtab teema üles, kuulab vastuväite ära ja valib vastuse. */
    function renderVaccineOffer() {
      const h = current?.hesitant;
      vacBox.classList.toggle('hidden', !h || !ses.canPersuade);
      if (!h) return (vacBox.innerHTML = '');
      const vaccine = h.topic === 'vaktsiin';
      const topic = h.topic as Exclude<CounselTopic, 'vaktsiin'>;
      const offer = vaccine ? t('vaccine.offer', { min: COST.persuade }) : t(`counsel.offer.${topic}`, { min: COST.counsel });
      vacBox.innerHTML = `<button class="btn btn-offer">${esc(offer)}</button>`;
      vacBox.querySelector('.btn-offer')!.addEventListener('click', () => {
        if (!current || busy) return;
        say('arst', vaccine ? t('vaccine.offerLine') : t(`counsel.line.${topic}`));
        say('patsient', h.worry, undefined, undefined, current.companion);
        // Vastusevariantide ajaks lisaküsimused peitu: muidu surutakse dialoog (ja patsiendi mure) üherealiseks.
        followBox.classList.add('hidden');
        vacBox.innerHTML = `<div class="fu-head">${esc(t('vaccine.head'))}</div>${h.options.map((o, i) => `<button class="btn fu vo" data-i="${i}">${esc(o.text)}</button>`).join('')}<button class="btn fu vo-back">${esc(t('vaccine.back'))}</button>`;
        // Tagasi: vastust ei valitud (aega ei kulunud), lisaküsimused tulevad tagasi.
        vacBox.querySelector('.vo-back')!.addEventListener('click', () => {
          if (!current || busy) return;
          renderVaccineOffer();
          followBox.classList.toggle('hidden', !ses.canAskFollowUp || !current.followUps?.length);
        });
        vacBox.querySelectorAll<HTMLButtonElement>('.vo').forEach((b) =>
          b.addEventListener('click', () => {
            if (!current || busy) return;
            const r = ses.persuade(Number(b.dataset.i));
            if (!r) return;
            const c = current;
            say('arst', r.option.text);
            say('patsient', r.option.reply, undefined, undefined, c.companion);
            const res = r.option.result;
            portrait.innerHTML = patientSvg(c.look, { mood: res === 'veendunud' ? 'roomus' : res === 'arritatud' ? 'vihane' : moodOf(c) });
            if (r.vaccinated && !maieLeft) say('maie', t(r.vaccinated === 'now' ? 'vaccine.givenNow' : 'vaccine.givenWaiting'));
            flash(scene, vaccine ? t(res === 'veendunud' ? 'vaccine.convinced' : res === 'arritatud' ? 'vaccine.irritated' : 'vaccine.neutral') : t(`counsel.flash.${res}`, { fee: COUNSEL_FEE }), res === 'veendunud' ? 'good' : res === 'arritatud' ? 'bad' : 'neutral');
            vacBox.classList.add('hidden');
            followBox.classList.toggle('hidden', !ses.canAskFollowUp || !c.followUps?.length);
            spent();
          }),
        );
      });
    }

    function renderDigilugu() {
      if (!dlBody) return;
      if (!current) {
        dlPanel?.classList.remove('open');
        dlToggle?.classList.remove('on');
        dlBody.innerHTML = `<div class="dl-empty">${esc(t('desk.dlWaiting'))}</div>`;
        return;
      }
      const idDoc = current.documents.find((d) => d.kind === 'id');
      const code = current.dlSubject ? `${current.dlSubject.code} (${current.dlSubject.name})` : (idDoc?.fields.find((f) => f.fact === 'id.kood')?.value ?? '—');
      const entries = current.digilugu ?? [];
      if (dlToggle) {
        dlToggle.classList.remove('ping');
        void dlToggle.offsetWidth;
        dlToggle.classList.add('ping');
      }
      const ins = current.uninsuredSince ? t('desk.dlUninsured', { date: fmtDate(current.uninsuredSince) }) : t('desk.dlInsured');
      const insRow = `<div class="dl-ins ${current.uninsuredSince ? 'dl-ins-no' : ''}"><span class="fact" data-fact="kindlustus" data-label="${esc(ins)}">${esc(ins)}</span></div>`;
      dlBody.innerHTML = `<div class="dl-q">${esc(t('desk.dlQuery', { code }))}</div>${insRow}${
        entries.length
          ? entries
              .map((e) => {
                const txt = `${fmtDate(e.date)} — ${e.text}`;
                return `<div class="dl-row">${e.fact ? `<span class="fact" data-fact="${e.fact}" data-label="${esc(txt)}">${esc(txt)}</span>` : esc(txt)}</div>`;
              })
              .join('')
          : `<div class="dl-empty">${esc(t('desk.dlEmpty'))}</div>`
      }`;
    }

    /** Paberi algkoht: mobiilis virn vasakul, laual kaks veergu. */
    function docSpot(i: number): { left: number; top: number } {
      return isMobile()
        ? { left: 6 + i * 18, top: 4 + i * 22 }
        : { left: 24 + (i % 2) * 290 + Math.floor(i / 2) * 40, top: 158 + Math.floor(i / 2) * 190 + (i % 2) * 18 };
    }

    /** Lava kuju muutus: paigutuse vahetusel laotakse paberid uuesti, muidu tuuakse laualt välja jäänud tagasi. */
    function onStageResize(e: Event) {
      const changed = (e as CustomEvent<{ layoutChanged: boolean }>).detail?.layoutChanged;
      surface.querySelectorAll<HTMLElement>('.doc').forEach((node, i) => {
        if (changed) {
          const p = docSpot(i);
          node.style.left = `${p.left}px`;
          node.style.top = `${p.top}px`;
        }
        node.style.left = `${Math.max(0, Math.min(surface.clientWidth - 60, node.offsetLeft))}px`;
        node.style.top = `${Math.max(0, Math.min(surface.clientHeight - 40, node.offsetTop))}px`;
      });
    }

    function placeDoc(d: Document, i: number) {
      const node = el(`<div class="doc doc-${d.kind}">
        <div class="doc-title">${esc(d.title)}</div>
        ${d.photo ? `<div class="doc-photo fact" data-fact="id.foto" data-label="${esc(t('desk.photoLabel'))}">${patientSvg(d.photo)}</div>` : ''}
        <div class="doc-fields">${d.fields
          .map(
            (f) =>
              `<div class="df"><span class="df-l">${esc(f.label)}</span> ${
                f.fact ? `<span class="fact df-v" data-fact="${f.fact}" data-label="${esc(`${f.label}: ${f.value}`)}">${esc(f.value)}</span>` : `<span class="df-v">${esc(f.value)}</span>`
              }</div>`,
          )
          .join('')}</div>
        ${d.evidence ? `<button class="btn btn-evidence">${esc(t('desk.copyEvidence'))}</button>` : ''}
      </div>`);
      // Kitsas laud: paberid virnas vasakul (paremal on digilugu ja telefon), tööriistad jäävad nende peale.
      const spot = docSpot(i);
      node.style.left = `${spot.left}px`;
      node.style.top = `${spot.top}px`;
      surface.appendChild(node);
      bringToFront(node);
      makeDraggable(node, surface, getScale);
      node.addEventListener('pointerdown', () => bringToFront(node));
      const evBtn = node.querySelector('.btn-evidence') as HTMLButtonElement | null;
      evBtn?.addEventListener('click', () => {
        // Lahkumise animatsiooni ajal (otsus tehtud) või järgmise patsiendi ajal ei saa enam kopeerida.
        if (busy || !current || !current.documents.includes(d)) return;
        ses.collectEvidence(d.title, d.evidenceId);
        evBtn.disabled = true;
        evBtn.textContent = t('desk.copied');
        spent();
        flash(scene, t('desk.evidenceAdded'), 'good');
      });
    }

    function placeBribe(c: PatientCase) {
      const b = c.bribe!;
      const node = el(`<div class="doc doc-bribe"><div class="doc-title">🎁 ${esc(b.item)}</div><p>${esc(b.text)}</p><button class="btn btn-take">${esc(t('desk.takeBribe'))}</button></div>`);
      node.style.left = isMobile() ? '120px' : '420px';
      node.style.top = isMobile() ? '250px' : '300px';
      surface.appendChild(node);
      bringToFront(node);
      makeDraggable(node, surface, getScale);
      node.querySelector('.btn-take')!.addEventListener('click', (e) => {
        if (ses.current !== c) return; // otsus on tehtud, patsient lahkub — kinki enam ei võeta
        ses.takeBribe();
        (e.target as HTMLButtonElement).replaceWith(el(`<em>${esc(t(maieLeft ? 'desk.bribeTakenAgency' : 'desk.bribeTaken'))}</em>`));
      });
    }

    dxSel?.addEventListener('change', () => (chosenDx = dxSel.value as Diagnosis | ''));

    stampBtns.forEach((b) =>
      b.addEventListener('click', () => {
        if (!current || busy) return;
        const stamp = b.dataset.stamp as Stamp;
        if (day.diagnosis && current.diagnosis && stamp !== 'keeldu' && stamp !== 'ekonsult' && !chosenDx) {
          dxSel?.classList.add('shake');
          setTimeout(() => dxSel?.classList.remove('shake'), 500);
          flash(scene, t('desk.pickDx'), 'neutral');
          return;
        }
        decide(stamp);
      }),
    );

    function decide(stamp: Stamp) {
      const c = current!;
      visitSeq++; // patsient lahkub: tema hilinenud read ja paberid ei tule enam
      busy = true;
      setInspect(false);
      stampBtns.forEach((x) => (x.disabled = true));
      const wasMessage = ses.isMessage;
      const { overBudget, ownCost, vaccine, citation: cite, invited, condition } = ses.decide(stamp, chosenDx || undefined);
      if (invited) flash(scene, t('inbox.invited'), 'neutral');
      if (overBudget) flash(scene, t('desk.overBudget', { n: ownCost }), 'neutral');
      if (vaccine === 'wasted') flash(scene, t('vaccine.wasted'), 'bad');
      if (vaccine === 'waiting') flash(scene, t('vaccine.waiting'), 'neutral');

      // Tempel dokumendile
      const target = surface.querySelector('.doc-avaldus, .doc-retsept, .doc-saatekiri_soov, .doc-kliinik, .doc-muu') as HTMLElement | null;
      const mark = el(`<div class="stamp-mark mark-${stamp}">${esc(STAMP_MARK[stamp])}</div>`);
      (target ?? surface).appendChild(mark);
      followBox.classList.add('hidden');
      vacBox.classList.add('hidden');
      aiBtn.classList.add('hidden');
      // Pärast otsust pole enam midagi varjata: hüvastijätt tuleb alati koos tõlkega.
      dialog.querySelector('.btn-translate')?.remove();
      const reply = invited ? t('inbox.invitedReply') : c.reply?.[stamp];
      if (reply) {
        say('patsient', reply, undefined, undefined, c.companion, c.replyTranslation?.[stamp]);
        dialog.lastElementChild?.classList.add('tr-show');
      }
      if (!wasMessage) portrait.innerHTML = patientSvg(c.look, { mood: reactionTo(stamp, c), animate: true });

      setTimeout(() => {
        portrait.classList.remove('enter');
        portrait.classList.add('leave');
        surface.querySelectorAll('.doc').forEach((d) => d.classList.add('doc-out'));
        setTimeout(() => {
          surface.innerHTML = '';
          portrait.innerHTML = '';
          nameplate.textContent = t('desk.free');
          current = null;
          busy = false;
          setInspect(false);
          setRemote(false);
          chosenDx = '';
          if (dxSel) dxSel.value = '';
          renderDigilugu();
          if (cite) citation(cite);
          if (condition) infoSlip(condition);
          hud();
        }, 450);
      }, 1100);
    }

    function citation({ name, reason, fine }: Citation) {
      const slip = el(`<div class="citation"><div class="ct-head">${esc(t('desk.citeHead', { kind: fine ? t('desk.citeFine') : t('desk.citeWarning') }))}</div>
        <div class="ct-body">${esc(t('desk.citePatient', { name }))}<br>${esc(reason)}</div>
        <div class="ct-foot">${esc(fine ? t('desk.citeFineAmount', { fine }) : t('desk.citeWarningText'))}</div></div>`);
      scene.appendChild(slip);
      const kill = () => slip.remove();
      slip.addEventListener('click', kill);
      setTimeout(kill, 7000);
    }

    /** Vaimse tervise teema: pärast otsust saab lugeda, mis haigus see oli ja kust päriselt abi saab. */
    function infoSlip(id: ConditionId) {
      scene.querySelector('.mh-slip')?.remove();
      const slip = el(`<div class="mh-slip"><button class="btn btn-mh">${esc(t('mh.button', { title: CONDITIONS[id].title }))}</button><button class="btn btn-small btn-mh-x" aria-label="×">×</button></div>`);
      scene.appendChild(slip);
      const timer = setTimeout(() => slip.remove(), 15000);
      slip.querySelector('.btn-mh-x')!.addEventListener('click', () => {
        clearTimeout(timer);
        slip.remove();
      });
      slip.querySelector('.btn-mh')!.addEventListener('click', () => {
        clearTimeout(timer);
        slip.remove();
        const wasPaused = paused;
        paused = true;
        openConditionCard(scene, id, () => (paused = wasPaused));
      });
    }

    function finish() {
      finished = true;
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('stage-resize', onStageResize);
      const result = ses.finish();
      scene.remove();
      resolve(result);
    }

    hud();
    say('maie', day.day === 1 ? t('desk.welcome') : t('desk.morning'));
    const back = queue.filter((p) => ses.waitedDays(p) > 0).length;
    if (back) say('maie', t('reschedule.backLog', { n: back }));
    const dv = ses.delivery;
    if (dv) say('maie', t('vaccine.morning', { n: dv.doses, served: dv.served.length ? t('vaccine.morningServed', { n: dv.served.length }) : t('vaccine.morningNone') }));
  });
}

function flash(root: HTMLElement, text: string, kind: 'good' | 'neutral' | 'bad') {
  const n = el(`<div class="flash flash-${kind}">${esc(text)}</div>`);
  root.appendChild(n);
  setTimeout(() => n.remove(), 1600);
}
