import { patientSvg } from '../art/patient';
import { DIAGNOSIS_CHART, DIAGNOSIS_LABEL, ID_CODE_HELP, STAMP_LABEL, STAMP_MARK, TOOL_LABEL } from '../content/reference';
import type { DayContent, Diagnosis, Document, PatientCase, PhoneCall, Stamp, Tool } from '../content/types';
import { citationFine, evaluate, findDiscrepancy } from '../rules/evaluate';
import { applyEffects, type GameState } from '../state/gameState';
import { bringToFront, el, esc, fmtClock, fmtDate, isMobile, makeDraggable, modal } from '../ui';
import { t } from '../i18n';

export interface Citation {
  name: string;
  reason: string;
  fine: number;
}

export interface DayResult {
  visitFees: number;
  fines: number;
  citations: Citation[];
  unseen: number;
  seen: number;
  log: string[]; // olulised sündmused õhtuks
}

/** Mängu-minuteid reaalajas sekundis. 480 min / 1.6 ≈ 5 min päev. */
const CLOCK_SPEED = 1.6;
const DAY_LENGTH = 480;
const COST = { question: 4, tool: 3, evidence: 3, phone: 10 };

export function runDesk(root: HTMLElement, s: GameState, day: DayContent, getScale: () => number): Promise<DayResult> {
  return new Promise((resolve) => {
    const result: DayResult = { visitFees: 0, fines: 0, citations: [], unseen: 0, seen: 0, log: [] };
    const calls = day.calls.filter((c) => !c.ifFlag || s.flags.includes(c.ifFlag));
    const queue = day.patients.filter(
      (p) => (!p.ifFlag || s.flags.includes(p.ifFlag)) && (!p.ifNotFlag || !s.flags.includes(p.ifNotFlag)),
    );
    let minute = 0;
    let paused = false;
    let closed = false;
    let current: PatientCase | null = null;
    let busy = false; // animatsioon käib
    let inspect = false;
    let picked: { key: string; label: string; node: HTMLElement } | null = null;
    let chosenDx: Diagnosis | '' = '';
    const found = new Set<string>();
    const usedTools = new Set<Tool>();
    const doneCalls = new Set<PhoneCall>();
    let ringing: { call: PhoneCall; until: number } | null = null;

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
      clockEl.textContent = fmtClock(Math.min(minute, DAY_LENGTH));
      clockEl.classList.toggle('late', minute > DAY_LENGTH - 60);
      queueEl.textContent = String(queue.length);
      listEl.textContent = String(s.listSize);
      if (budgetEl) {
        budgetEl.textContent = `${s.budget} €`;
        budgetEl.classList.toggle('neg', s.budget < 0);
      }
      crowd.innerHTML = Array.from({ length: Math.min(queue.length, 9) }, (_, i) => `<span class="sil" style="left:${8 + i * 10}%"></span>`).join('');
      if (!current && !busy) {
        if (closed || queue.length === 0) nextBtn.textContent = closed ? t('desk.closedEnd') : t('desk.emptyEnd');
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

    function spend(min: number) {
      minute += min;
      hud();
    }

    // ---------- Kell ----------
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      if (!paused) {
        minute += dt * CLOCK_SPEED;
        if (minute >= DAY_LENGTH && !closed) {
          closed = true;
          say('maie', t('desk.closing'));
        }
        checkCalls();
      }
      hud();
      if (!finished) raf = requestAnimationFrame(tick);
    };
    let finished = false;
    let raf = requestAnimationFrame(tick);

    // ---------- Telefon ----------
    function checkCalls() {
      if (ringing) {
        if (minute > ringing.until) {
          const call = ringing.call;
          ringing = null;
          phone.classList.remove('ringing');
          applyEffects(s, call.ignore.effects);
          result.log.push(call.ignore.note);
          say('süsteem', t('desk.missedCall', { caller: call.caller }));
        }
        return;
      }
      const due = calls.find((c) => !doneCalls.has(c) && minute >= c.atMinute);
      if (due) {
        doneCalls.add(due);
        ringing = { call: due, until: minute + 40 };
        phone.classList.add('ringing');
      }
    }

    phone.addEventListener('click', () => {
      if (!ringing) return;
      const call = ringing.call;
      ringing = null;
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
          const o = call.options[Number(b.dataset.i)];
          applyEffects(s, o.effects);
          if (o.ending) s.pendingEnding = o.ending;
          const box = m.box.querySelector('.call-opts')!;
          box.innerHTML = `<p class="call-reply">${esc(o.reply)}</p><button class="btn btn-hang">${esc(t('desk.hangUp'))}</button>`;
          box.querySelector('.btn-hang')!.addEventListener('click', () => {
            m.close();
            paused = false;
            spend(call.cost ?? COST.phone);
            result.log.push(`${call.caller}: ${o.label}`);
          });
        }),
      );
    });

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
        const d = current ? findDiscrepancy(current, a.key, key) : undefined;
        f.classList.add('picked');
        setTimeout(() => {
          f.classList.remove('picked');
          setInspect(false);
          inspectBar.querySelector('.ib-text')!.textContent = t('desk.inspectBar');
        }, 350);
        if (d) {
          const k = [a.key, key].sort().join('|');
          if (found.has(k)) return;
          found.add(k);
          say('arst', d.question);
          say('patsient', d.answer, undefined, undefined, current?.companion);
          applyEffects(s, d.onFound);
          spend(COST.question);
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
      if (!current || usedTools.has(tool)) return;
      usedTools.add(tool);
      const r = current.exam?.[tool];
      const tl = TOOL_LABEL[tool];
      say('süsteem', `${tl.icon} ${tl.name}: ${r ? r.result : t('desk.toolNothing')}`, r?.fact, r ? `${tl.name}: ${r.result}` : undefined);
      spend(COST.tool);
    }

    // ---------- Patsiendi tsükkel ----------
    nextBtn.addEventListener('click', () => {
      if (current || busy) return;
      if (closed || queue.length === 0) {
        if (ringing) return flash(scene, t('desk.phoneRinging'), 'neutral');
        // Lõpetad varem? Päeva pooleli jäänud kõned tulevad ikkagi läbi.
        const pending = calls.filter((c) => !doneCalls.has(c)).sort((a, b) => a.atMinute - b.atMinute)[0];
        if (pending) {
          minute = Math.max(minute, pending.atMinute);
          checkCalls();
          say('maie', t('desk.callBeforeLeave'));
          return;
        }
        return finish();
      }
      callNext();
    });

    function callNext() {
      current = queue.shift()!;
      found.clear();
      usedTools.clear();
      chosenDx = '';
      if (dxSel) dxSel.value = '';
      busy = true;
      portrait.innerHTML = patientSvg(current.look);
      portrait.classList.remove('leave');
      portrait.classList.add('enter');
      const seenKey = `nahtud:${current.name}`;
      const returning = !!current.recurring && s.flags.includes(seenKey);
      if (current.recurring && !returning) s.flags.push(seenKey);
      nameplate.innerHTML = `${returning ? `<span class="badge-return">${esc(t('desk.returning'))}</span> ` : ''}${esc(current.companion ? t('desk.withCompanion', { name: current.name, companion: current.companion, wants: current.wants }) : t('desk.wants', { name: current.name, wants: current.wants }))}`;
      applyEffects(s, current.onArrive);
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
        busy = false;
        stampBtns.forEach((b) => (b.disabled = false));
        hud();
      }, 500);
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
        applyEffects(s, { evidence: 1 });
        evBtn.disabled = true;
        evBtn.textContent = t('desk.copied');
        spend(COST.evidence);
        result.log.push(t('desk.evidenceLog', { title: d.title }));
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
        applyEffects(s, b.accept);
        (e.target as HTMLButtonElement).replaceWith(el(`<em>${esc(t('desk.bribeTaken'))}</em>`));
        result.log.push(t('desk.bribeLog', { item: b.item }));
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
      const v = evaluate(c, { stamp, diagnosis: chosenDx || undefined }, day.diagnosis);
      v.effects.forEach((fx) => applyEffects(s, fx));
      if (stamp === 'saatekiri' && s.budget < 0) {
        applyEffects(s, { auditRisk: 15 });
        result.log.push(t('desk.overBudgetLog'));
        flash(scene, t('desk.overBudget'), 'neutral');
      }
      result.visitFees += v.fee;
      result.seen++;
      s.stats.seen++;
      if (v.correct) s.stats.correct++;
      else s.stats.wrong++;

      // Tempel dokumendile
      const target = surface.querySelector('.doc-avaldus, .doc-retsept, .doc-saatekiri_soov, .doc-kliinik, .doc-muu') as HTMLElement | null;
      const mark = el(`<div class="stamp-mark mark-${stamp}">${esc(STAMP_MARK[stamp])}</div>`);
      (target ?? surface).appendChild(mark);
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
          if (!v.correct) citation(c.name, v.reason ?? t('desk.violation'));
          hud();
        }, 450);
      }, 1100);
    }

    function citation(name: string, reason: string) {
      const fine = citationFine(result.citations.length);
      result.citations.push({ name, reason, fine });
      result.fines += fine;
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
      if (ringing) {
        applyEffects(s, ringing.call.ignore.effects);
        result.log.push(ringing.call.ignore.note);
      }
      result.unseen = queue.length;
      if (queue.length) {
        applyEffects(s, { listSize: -10 * queue.length });
        result.log.push(t('desk.unseenLog', { n: queue.length }));
      }
      scene.remove();
      resolve(result);
    }

    hud();
    say('maie', day.day === 1 ? t('desk.welcome') : t('desk.morning'));
  });
}

function flash(root: HTMLElement, text: string, kind: 'good' | 'neutral') {
  const n = el(`<div class="flash flash-${kind}">${esc(text)}</div>`);
  root.appendChild(n);
  setTimeout(() => n.remove(), 1600);
}
