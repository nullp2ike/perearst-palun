import { patientSvg } from '../art/patient';
import { DIAGNOSIS_CHART, DIAGNOSIS_LABEL, ID_CODE_HELP, STAMP_LABEL, STAMP_MARK, TOOL_LABEL } from '../content/reference';
import type { DayContent, Diagnosis, Document, PatientCase, Stamp, Tool } from '../content/types';
import { type Citation, CLOCK_SPEED, COST, DAY_LENGTH, DaySession, type DayResult } from '../rules/session';
import type { GameState } from '../state/gameState';
import { bringToFront, el, esc, fmtClock, fmtDate, isMobile, makeDraggable, modal } from '../ui';
import { t } from '../i18n';

export function runDesk(root: HTMLElement, s: GameState, day: DayContent, getScale: () => number): Promise<DayResult> {
  return new Promise((resolve) => {
    const ses = new DaySession(s, day);
    const { queue } = ses;
    let paused = false;
    let current: PatientCase | null = null;
    let busy = false; // animatsioon käib
    let inspect = false;
    let picked: { key: string; label: string; node: HTMLElement } | null = null;
    let chosenDx: Diagnosis | '' = '';

    const scene = el(`
      <div class="scene desk-scene">
        <header class="topbar">
          <div class="tb-day">${esc(t('desk.day', { day: day.day }))} · <span class="fact" data-fact="kuupaev" data-label="${esc(t('desk.todayLabel'))}"><span class="m-hide">${day.weekday} </span>${fmtDate(day.date)}</span></div>
          <div class="tb-clock">08:00</div>
          <div class="tb-item">${esc(t('desk.queue'))}: <b class="tb-queue"></b></div>
          <div class="tb-item">${esc(t('desk.list'))}: <b class="tb-list"></b></div>
          ${day.budget ? `<div class="tb-item"><span class="m-hide">${esc(t('desk.budgetLong'))}</span><span class="m-show">${esc(t('desk.budgetShort'))}</span>: <b class="tb-budget"></b></div>` : ''}
          <div class="tb-spacer"></div>
          <button class="btn btn-inspect" title="${esc(t('desk.inspectTitle'))}">🔍<span class="m-hide"> ${esc(t('desk.inspect'))} <kbd>${esc(t('desk.spaceKey'))}</kbd></span></button>
          <button class="btn btn-rules" title="${esc(t('desk.rules'))}">📖<span class="m-hide"> ${esc(t('desk.rules'))}</span></button>
        </header>
        <section class="booth">
          <div class="window">
            <div class="crowd"></div>
            <div class="portrait fact" data-fact="patient.look" data-label="${esc(t('desk.lookLabel'))}"></div>
            <div class="drop-hint">${esc(t('desk.dropHint'))}</div>
          </div>
          <div class="nameplate">${esc(t('desk.free'))}</div>
          <div class="dialog"></div>
          <div class="followups hidden"></div>
          <button class="btn btn-next">${esc(t('desk.next'))}</button>
        </section>
        <section class="desk">
          <div class="desk-surface"></div>
          <div class="phone" title="${esc(t('desk.phone'))}">☎</div>
          ${day.digilugu ? `<button class="btn dl-toggle">${esc(t('desk.digilugu'))}</button>` : ''}
          ${day.digilugu ? `<div class="digilugu"><div class="dl-head">${esc(t('desk.dlHead'))}</div><div class="dl-body"><div class="dl-empty">${esc(t('desk.dlWaiting'))}</div></div></div>` : ''}
          <div class="tools">${day.tools.map((tl) => `<button class="tool" data-tool="${tl}" title="${esc(TOOL_LABEL[tl].name)}">${TOOL_LABEL[tl].icon}<span>${esc(TOOL_LABEL[tl].name)}</span></button>`).join('')}</div>
          <div class="stampbar">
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
    const stampBtns = [...scene.querySelectorAll<HTMLButtonElement>('.stamp')];

    // ---------- HUD ----------
    function hud() {
      clockEl.textContent = fmtClock(Math.min(ses.minute, DAY_LENGTH));
      clockEl.classList.toggle('late', ses.minute > DAY_LENGTH - 60);
      queueEl.textContent = String(queue.length);
      listEl.textContent = String(s.listSize);
      if (budgetEl) {
        budgetEl.textContent = `${s.budget} €`;
        budgetEl.classList.toggle('neg', s.budget < 0);
      }
      crowd.innerHTML = Array.from({ length: Math.min(queue.length, 9) }, (_, i) => `<span class="sil" style="left:${8 + i * 10}%"></span>`).join('');
      if (!current && !busy) {
        if (ses.closed || queue.length === 0) nextBtn.textContent = ses.closed ? t('desk.closedEnd') : t('desk.emptyEnd');
        else nextBtn.textContent = t('desk.next');
        nextBtn.disabled = false;
      } else nextBtn.disabled = true;
    }

    function say(who: 'arst' | 'patsient' | 'süsteem' | 'maie', text: string, fact?: string, factLabel?: string, speaker?: string) {
      const label = speaker && speaker[0].toUpperCase() + speaker.slice(1);
      const name = label ?? { arst: t('desk.you'), patsient: current?.name.split(' ')[0] ?? t('desk.patient'), süsteem: '', maie: t('desk.nurse') }[who];
      const inner = fact ? `<span class="fact" data-fact="${fact}" data-label="${esc(factLabel ?? text)}">${esc(text)}</span>` : esc(text);
      const line = el(`<div class="line line-${who}">${name ? `<b>${esc(name)}:</b> ` : ''}${inner}</div>`);
      dialog.appendChild(line);
      dialog.scrollTop = dialog.scrollHeight;
    }

    /** Pärast sessiooni tegevust (mis võttis aega): uuenda kella jm. */
    const spent = () => hud();

    // ---------- Kell ----------
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      if (!paused) handle(ses.advance(dt * CLOCK_SPEED));
      hud();
      if (!finished) raf = requestAnimationFrame(tick);
    };
    let finished = false;
    let raf = requestAnimationFrame(tick);

    // ---------- Telefon ----------
    function handle(events: ReturnType<DaySession['advance']>) {
      for (const ev of events) {
        if (ev.kind === 'closed') say('maie', t('desk.closing'));
        else if (ev.kind === 'ring') phone.classList.add('ringing');
        else {
          phone.classList.remove('ringing');
          say('süsteem', t('desk.missedCall', { caller: ev.call.caller }));
        }
      }
    }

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
      setInspect(false);
      stampBtns.forEach((x) => (x.disabled = true));
      followBox.classList.add('hidden');
      surface.innerHTML = '';
      portrait.innerHTML = '';
      nameplate.textContent = t('desk.free');
      current = null;
      busy = false;
      renderDigilugu();
      say('maie', t('desk.leftEarly'));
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
      m.box.querySelector('.btn-close')!.addEventListener('click', m.close);
    });

    // ---------- Uurimisrežiim ----------
    function setInspect(on: boolean) {
      inspect = on && !!current;
      scene.classList.toggle('inspecting', inspect);
      inspectBar.classList.toggle('hidden', !inspect);
      if (picked) picked.node.classList.remove('picked');
      picked = null;
    }
    $('.btn-inspect').addEventListener('click', () => setInspect(!inspect));
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !(e.target instanceof HTMLSelectElement)) {
        e.preventDefault();
        setInspect(!inspect);
      }
    };
    window.addEventListener('keydown', onKey);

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
          say('patsient', d.answer, undefined, undefined, current?.companion);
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
      btn.addEventListener('pointerdown', (ev) => {
        if (!current || busy) return;
        ev.preventDefault();
        const tool = btn.dataset.tool as Tool;
        const ghost = el(`<div class="tool-ghost">${TOOL_LABEL[tool].icon}</div>`);
        document.body.appendChild(ghost);
        const place = (e: PointerEvent) => {
          ghost.style.left = `${e.clientX}px`;
          ghost.style.top = `${e.clientY}px`;
        };
        place(ev);
        scene.classList.add('tool-drag');
        const startX = ev.clientX;
        const startY = ev.clientY;
        const up = (e: PointerEvent) => {
          window.removeEventListener('pointermove', place);
          window.removeEventListener('pointerup', up);
          ghost.remove();
          scene.classList.remove('tool-drag');
          const r = portrait.getBoundingClientRect();
          const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
          const clicked = Math.hypot(e.clientX - startX, e.clientY - startY) < 6;
          if (inside || clicked) useTool(tool);
        };
        window.addEventListener('pointermove', place);
        window.addEventListener('pointerup', up);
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
      if (ses.closed || queue.length === 0) {
        if (ses.ringing) return flash(scene, t('desk.phoneRinging'), 'neutral');
        // Lõpetad varem? Päeva pooleli jäänud kõned tulevad ikkagi läbi.
        const pending = ses.nextPendingCall();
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

    function callNext() {
      const arrival = ses.next()!;
      current = arrival.patient;
      followBox.classList.add('hidden');
      chosenDx = '';
      if (dxSel) dxSel.value = '';
      busy = true;
      portrait.innerHTML = patientSvg(current.look);
      portrait.classList.remove('leave');
      portrait.classList.add('enter');
      const { returning } = arrival;
      nameplate.innerHTML = `${returning ? `<span class="badge-return">${esc(t('desk.returning'))}</span> ` : ''}${esc(current.companion ? t('desk.withCompanion', { name: current.name, companion: current.companion, wants: current.wants }) : t('desk.wants', { name: current.name, wants: current.wants }))}`;
      dialog.innerHTML = '';
      hud();
      setTimeout(() => {
        if (!current) return;
        if (current.maieNote) say('maie', current.maieNote);
        current.lines.forEach((l, i) =>
          setTimeout(() => current && say('patsient', l.text, l.fact, l.factLabel, current.companion && !l.byPatient ? current.companion : undefined), 350 * i),
        );
        current.documents.forEach((d, i) => setTimeout(() => current && placeDoc(d, i), 250 + i * 220));
        if (current.bribe) setTimeout(() => current?.bribe && placeBribe(current), 900);
        renderDigilugu();
        renderFollowUps();
        busy = false;
        stampBtns.forEach((b) => (b.disabled = false));
        hud();
      }, 500);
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
          say('patsient', f.answer, f.fact, f.factLabel ?? f.answer, current.companion && !f.byPatient ? current.companion : undefined);
          spent();
          if (f.effects?.listSize && f.effects.listSize < 0) flash(scene, t('desk.followUpOffended'), 'bad');
          renderFollowUps();
        }),
      );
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
      const code = idDoc?.fields.find((f) => f.fact === 'id.kood')?.value ?? '—';
      const entries = current.digilugu ?? [];
      if (dlToggle) {
        dlToggle.classList.remove('ping');
        void dlToggle.offsetWidth;
        dlToggle.classList.add('ping');
      }
      dlBody.innerHTML = `<div class="dl-q">${esc(t('desk.dlQuery', { code }))}</div>${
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

    function placeDoc(d: Document, i: number) {
      const node = el(`<div class="doc doc-${d.kind}">
        <div class="doc-title">${esc(d.title)}</div>
        ${d.photo ? `<div class="doc-photo fact" data-fact="id.foto" data-label="${esc(t('desk.photoLabel'))}">${patientSvg(d.photo, { small: true })}</div>` : ''}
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
      if (isMobile()) {
        node.style.left = `${6 + (i % 2) * 196 + Math.floor(i / 2) * 20}px`;
        node.style.top = `${62 + Math.floor(i / 2) * 150 + (i % 2) * 14}px`;
      } else {
        node.style.left = `${24 + (i % 2) * 290 + Math.floor(i / 2) * 40}px`;
        node.style.top = `${24 + Math.floor(i / 2) * 200 + (i % 2) * 20}px`;
      }
      surface.appendChild(node);
      bringToFront(node);
      makeDraggable(node, surface, getScale);
      node.addEventListener('pointerdown', () => bringToFront(node));
      const evBtn = node.querySelector('.btn-evidence') as HTMLButtonElement | null;
      evBtn?.addEventListener('click', () => {
        ses.collectEvidence(d.title);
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
      node.style.top = isMobile() ? '250px' : '230px';
      surface.appendChild(node);
      makeDraggable(node, surface, getScale);
      node.querySelector('.btn-take')!.addEventListener('click', (e) => {
        if (ses.current !== c) return; // otsus on tehtud, patsient lahkub — kinki enam ei võeta
        ses.takeBribe();
        (e.target as HTMLButtonElement).replaceWith(el(`<em>${esc(t('desk.bribeTaken'))}</em>`));
      });
    }

    dxSel?.addEventListener('change', () => (chosenDx = dxSel.value as Diagnosis | ''));

    stampBtns.forEach((b) =>
      b.addEventListener('click', () => {
        if (!current || busy) return;
        const stamp = b.dataset.stamp as Stamp;
        if (day.diagnosis && current.diagnosis && stamp !== 'keeldu' && !chosenDx) {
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
      busy = true;
      setInspect(false);
      stampBtns.forEach((x) => (x.disabled = true));
      const { overBudget, citation: cite } = ses.decide(stamp, chosenDx || undefined);
      if (overBudget) flash(scene, t('desk.overBudget'), 'neutral');

      // Tempel dokumendile
      const target = surface.querySelector('.doc-avaldus, .doc-retsept, .doc-saatekiri_soov, .doc-kliinik, .doc-muu') as HTMLElement | null;
      const mark = el(`<div class="stamp-mark mark-${stamp}">${esc(STAMP_MARK[stamp])}</div>`);
      (target ?? surface).appendChild(mark);
      followBox.classList.add('hidden');
      const reply = c.reply?.[stamp];
      if (reply) say('patsient', reply, undefined, undefined, c.companion);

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
          chosenDx = '';
          if (dxSel) dxSel.value = '';
          renderDigilugu();
          if (cite) citation(cite);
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

    function finish() {
      finished = true;
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKey);
      const result = ses.finish();
      scene.remove();
      resolve(result);
    }

    hud();
    say('maie', day.day === 1 ? t('desk.welcome') : t('desk.morning'));
  });
}

function flash(root: HTMLElement, text: string, kind: 'good' | 'neutral' | 'bad') {
  const n = el(`<div class="flash flash-${kind}">${esc(text)}</div>`);
  root.appendChild(n);
  setTimeout(() => n.remove(), 1600);
}
