// Testija nupp 🚩: mängimise ajal saab märkida tekste, mis vajavad parandamist. Laaditakse ainult testija brauseris (main.ts).
// Märkimise ajal mäng seisab ja puudutused mänguni ei jõua. Rühma koodiga testija märked lähevad serverisse (marksSync.ts),
// koodita jäävad need sellesse brauserisse, kuni testija need kopeerib.
import './marks.css';
import { getLocale, LOCALES, t, type TKey } from '../i18n';
import { load } from '../state/gameState';
import { el, esc } from '../ui';
import { marksCode } from './access';
import { keyFinder, plain, type KeyFinder } from './findKeys';
import { marking } from './marking';
import { gameLine, marksReport, REASONS, type Mark, type Reason } from './marksReport';
import { SERVER, startSync, type MarksSync } from './marksSync';

const KEY = 'perearst-palun.margid';
const POS_KEY = 'perearst-palun.margi-nupp';
/** Testija on lugenud, mida serverisse saadetakse. Enne seda ei saadeta midagi. */
const AGREED_KEY = 'perearst-palun.margi-luba';

function read<T>(key: string, empty: T): T {
  try {
    return (JSON.parse(localStorage.getItem(key) ?? 'null') as T) ?? empty;
  } catch {
    return empty;
  }
}
function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* salvestusruumi pole: märked püsivad lehe laadimiseni */
  }
}

/** Kus testija on: lahtine aken või stseen, koos pealkirjaga. */
function place(stage: HTMLElement): string {
  const top = [...stage.querySelectorAll('.modal')].pop() ?? [...stage.querySelectorAll('.scene')].pop();
  if (!top) return '';
  const name = [...top.classList].join(' ');
  const title = plain(top.querySelector('h1, h2, h3')?.textContent ?? '').slice(0, 60);
  return title ? `${name} · ${title}` : name;
}

interface Spot {
  el: Element;
  nodes: Text[];
  box: { left: number; top: number; right: number; bottom: number };
}

/** Lõikab kasti nende ümbriste järgi, mis kerivad või lõikavad; `undefined`, kui midagi ei jää näha. */
function clip(box: Spot['box'], from: Element, stage: HTMLElement): Spot['box'] | undefined {
  const b = { ...box };
  for (let e: Element | null = from; e && e !== stage.parentElement; e = e.parentElement) {
    const o = getComputedStyle(e);
    if (o.overflowX === 'visible' && o.overflowY === 'visible') continue;
    const r = e.getBoundingClientRect();
    b.left = Math.max(b.left, r.left);
    b.right = Math.min(b.right, r.right);
    b.top = Math.max(b.top, r.top);
    b.bottom = Math.min(b.bottom, r.bottom);
  }
  return b.right - b.left > 3 && b.bottom - b.top > 3 ? b : undefined;
}

/** Kõik tekstid, mida praegu näeb: üks kast ploki kohta (rida, nupp, silt). */
function spots(stage: HTMLElement): Spot[] {
  const blocks = new Map<Element, Text[]>();
  const walker = document.createTreeWalker(stage, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode() as Text | null; n; n = walker.nextNode() as Text | null) {
    if (!/\p{L}/u.test(n.data) || !n.parentElement || n.parentElement.closest('style, script, option')) continue;
    let block: Element = n.parentElement;
    while (block.parentElement && block.parentElement !== stage && getComputedStyle(block).display === 'inline') block = block.parentElement;
    blocks.set(block, [...(blocks.get(block) ?? []), n]);
  }
  const out: Spot[] = [];
  const range = document.createRange();
  for (const [e, nodes] of blocks) {
    if (e.checkVisibility && !e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue;
    const box = { left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity };
    for (const n of nodes) {
      range.selectNodeContents(n);
      for (const r of range.getClientRects()) {
        if (r.width < 1) continue;
        box.left = Math.min(box.left, r.left);
        box.top = Math.min(box.top, r.top);
        box.right = Math.max(box.right, r.right);
        box.bottom = Math.max(box.bottom, r.bottom);
      }
    }
    const seen = clip(box, e, stage);
    if (!seen) continue;
    // Akna või paberi all olevat teksti testija ei näe.
    const over = document.elementFromPoint((seen.left + seen.right) / 2, (seen.top + seen.bottom) / 2);
    if (!over || !(over === e || over.contains(e) || e.contains(over))) continue;
    out.push({ el: e, nodes, box: seen });
  }
  return out;
}

const area = (b: Spot['box']) => (b.right - b.left) * (b.bottom - b.top);

export function startMarks(stage: HTMLElement): void {
  if (document.querySelector('.mk')) return;
  let marks = read<Mark[]>(KEY, []);
  const pos = read(POS_KEY, { right: false, y: 0.22 });
  let finder: KeyFinder | undefined;
  const find = () => (finder ??= keyFinder(LOCALES[getLocale()].dict));

  const ui = el(`<div class="mk">
      <div class="mk-boxes" aria-hidden="true"></div>
      <button type="button" class="mk-flag" data-mk="toggle" data-nosfx aria-label="${esc(t('marks.flag'))}" title="${esc(t('marks.flag'))}">🚩<b></b></button>
      <div class="mk-bar" hidden>
        <p class="mk-tip" role="status"></p>
        <div class="mk-btns">
          <button type="button" class="btn" data-mk="screen">${esc(t('marks.screen'))}</button>
          <button type="button" class="btn" data-mk="list"></button>
          <button type="button" class="btn" data-mk="move" aria-label="${esc(t('marks.move'))}" title="${esc(t('marks.move'))}">↕</button>
          <button type="button" class="btn mk-main" data-mk="toggle">${esc(t('marks.done'))}</button>
        </div>
      </div>
      <div class="mk-shade" hidden></div>
    </div>`);
  document.body.appendChild(ui);
  const $ = <T extends HTMLElement = HTMLElement>(sel: string) => ui.querySelector<T>(sel)!;
  const boxes = $('.mk-boxes');
  const flag = $('.mk-flag');
  const bar = $('.mk-bar');
  const shade = $('.mk-shade');

  const placeFlag = () => {
    flag.classList.toggle('right', pos.right);
    flag.style.top = `${Math.round(pos.y * 100)}%`;
  };
  const tip = (key: TKey) => ($('.mk-tip').textContent = t(key));
  const counts = () => {
    $('.mk-flag b').textContent = marks.length ? String(marks.length) : '';
    $('[data-mk="list"]').textContent = t('marks.list', { n: marks.length });
  };
  const store = (ids: number[]) => {
    write(KEY, marks);
    sync?.changed(ids);
    counts();
    draw();
  };

  // ---------- Saatmine ----------
  const game = () => marking.game ?? load();
  const code = SERVER ? marksCode() : '';
  let agreed = !code || read(AGREED_KEY, false);
  let sync: MarksSync | undefined;
  const connect = () => {
    if (code) sync = startSync({ server: SERVER, code, marks: () => marks, game: () => gameLine(game()), read, write, onChange: () => $('.mk-state')?.replaceChildren(state()) });
  };
  const state = (): string => {
    if (!sync) return t('marks.local');
    const s = sync.state();
    return s === 'waiting' ? t('marks.waiting', { n: sync.waiting() }) : t(s === 'refused' ? 'marks.refused' : 'marks.sent');
  };

  /** Kastid tekstide ümber; märgitud tekstil on punane kast. */
  const isMarked = (text: string) => marks.some((m) => m.text && m.lang === getLocale() && (m.text === text || (m.text.length >= 8 && text.includes(m.text))));
  function draw(): void {
    if (!marking.on || !shade.hidden) return;
    boxes.innerHTML = spots(stage)
      .map(({ el: e, box }) => `<i class="${isMarked(plain(e.textContent ?? '')) ? 'on' : ''}" style="left:${box.left - 2}px;top:${box.top - 1}px;width:${box.right - box.left + 4}px;height:${box.bottom - box.top + 2}px"></i>`)
      .join('');
  }

  let timer: ReturnType<typeof setInterval> | undefined;
  const toggle = (on: boolean) => {
    marking.on = on;
    document.documentElement.classList.toggle('marking', on);
    bar.hidden = !on;
    clearInterval(timer);
    boxes.innerHTML = '';
    if (!on) return closeSheet();
    (document.activeElement as HTMLElement | null)?.blur?.();
    tip('marks.tip');
    if (!agreed) ask();
    draw();
    // Jutt võib alles ilmuda ja leht kerida: kastid käivad kaasa.
    timer = setInterval(draw, 400);
  };

  // ---------- Aken: ühe teksti märge või kõigi märgete nimekiri ----------
  let draft: Mark | undefined;
  const closeSheet = () => {
    draft = undefined;
    shade.hidden = true;
    shade.innerHTML = '';
    draw();
  };
  const sheet = (html: string) => {
    shade.innerHTML = `<div class="mk-sheet" role="dialog" aria-modal="true">${html}</div>`;
    shade.hidden = false;
    boxes.innerHTML = '';
  };
  function ask(): void {
    sheet(`<h3>${esc(t('marks.askTitle'))}</h3>
      <p class="mk-msg">${esc(t('marks.ask'))}</p>
      <p class="mk-msg">${esc(t('marks.askCare'))}</p>
      <div class="mk-btns">
        <button type="button" class="btn" data-mk="toggle">${esc(t('marks.askNo'))}</button>
        <button type="button" class="btn mk-main" data-mk="agree">${esc(t('marks.askYes'))}</button>
      </div>`);
  }
  function edit(m: Mark): void {
    draft = { ...m };
    const saved = marks.some((x) => x.id === m.id);
    sheet(`<h3>${esc(t(m.text ? 'marks.what' : 'marks.whatScreen'))}</h3>
      ${m.text ? `<blockquote>${esc(m.text)}</blockquote>` : ''}
      <div class="mk-why">${REASONS.map((r) => `<button type="button" class="btn" data-mk="why" data-why="${r}" aria-pressed="${r === m.why}">${esc(t(`marks.why.${r}` as TKey))}</button>`).join('')}</div>
      <label class="mk-note">${esc(t('marks.note'))}<textarea rows="3" maxlength="600">${esc(m.note)}</textarea></label>
      <div class="mk-btns">
        ${saved ? `<button type="button" class="btn" data-mk="remove" data-id="${m.id}">${esc(t('marks.remove'))}</button>` : ''}
        <button type="button" class="btn" data-mk="close">${esc(t('marks.cancel'))}</button>
        <button type="button" class="btn mk-main" data-mk="save">${esc(t('marks.save'))}</button>
      </div>`);
  }
  let sure = false;
  function list(message = ''): void {
    draft = undefined;
    sheet(`<h3>${esc(t('marks.title'))}</h3>
      ${marks.length ? '' : `<p>${esc(t('marks.empty'))}</p>`}
      <ol class="mk-list">${marks
        .map((m) => `<li><button type="button" data-mk="edit" data-id="${m.id}"><b>${esc(t(`marks.why.${m.why}` as TKey))}</b> ${esc(m.text || t('marks.screen'))}${m.note ? `<em>${esc(m.note)}</em>` : ''}</button></li>`)
        .join('')}</ol>
      ${message ? `<p class="mk-msg" role="status">${esc(message)}</p>` : `<p class="mk-msg mk-state" role="status">${esc(state())}</p>`}
      <div class="mk-btns">
        ${marks.length ? `<button type="button" class="btn" data-mk="clear">${esc(sure ? t('marks.clearSure', { n: marks.length }) : t('marks.clear'))}</button>` : ''}
        <button type="button" class="btn" data-mk="close">${esc(t('marks.close'))}</button>
        ${marks.length ? `<button type="button" class="btn mk-main" data-mk="copy">${esc(t('marks.copy'))}</button>` : ''}
      </div>`);
  }

  async function copy(): Promise<void> {
    const text = marksReport(marks, game());
    try {
      await navigator.clipboard.writeText(text);
      list(t('marks.copied'));
    } catch {
      // Brauser ei luba lõikelauale kirjutada: testija kopeerib ise.
      list(t('marks.copyFail'));
      const area = el<HTMLTextAreaElement>(`<textarea class="mk-raw" readonly rows="6"></textarea>`);
      area.value = text;
      $('.mk-msg').after(area);
      area.select();
    }
  }

  const fresh = (text: string, keys: string[]): Mark => ({
    id: marks.reduce((n, m) => Math.max(n, m.id), 0) + 1,
    text, keys, why: 'imelik', note: '', lang: getLocale(), day: marking.day, patient: marking.patient?.(), place: place(stage),
  });

  /** Tekst puudutuse all: terve plokk, kui see on üks tekst, muidu see osa plokist, mida puudutati. */
  function pick(x: number, y: number): void {
    const here = spots(stage)
      .filter(({ box: b }) => x >= b.left - 6 && x <= b.right + 6 && y >= b.top - 6 && y <= b.bottom + 6)
      .sort((a, b) => area(a.box) - area(b.box))[0];
    if (!here) return void tip('marks.none');
    let text = plain(here.el.textContent ?? '');
    if (!find().exact(text).length) {
      const range = document.createRange();
      const node = here.nodes.find((n) => {
        range.selectNodeContents(n);
        return [...range.getClientRects()].some((r) => x >= r.left - 2 && x <= r.right + 2 && y >= r.top - 2 && y <= r.bottom + 2);
      });
      if (node && find().exact(node.data).length) text = plain(node.data);
    }
    tip('marks.tip');
    edit(marks.find((m) => m.text === text && m.lang === getLocale()) ?? fresh(text, find().find(text, marking.patient?.())));
  }

  function act(b: HTMLElement): void {
    const what = b.dataset.mk;
    if (what !== 'clear') sure = false;
    if (what === 'toggle') toggle(!marking.on);
    else if (what === 'screen') edit(fresh('', []));
    else if (what === 'list') list();
    else if (what === 'move') bar.classList.toggle('top');
    else if (what === 'close') closeSheet();
    else if (what === 'agree') {
      write(AGREED_KEY, (agreed = true));
      connect();
      // Enne luba tehtud märked lähevad ka teele.
      if (marks.length) sync?.changed(marks.map((m) => m.id));
      closeSheet();
    }
    else if (what === 'edit') edit(marks.find((m) => m.id === Number(b.dataset.id))!);
    else if (what === 'copy') void copy();
    else if (what === 'why' && draft) {
      draft.why = b.dataset.why as Reason;
      ui.querySelectorAll('[data-why]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    } else if (what === 'save' && draft) {
      const m = { ...draft, note: $<HTMLTextAreaElement>('.mk-note textarea').value.trim() };
      marks = marks.some((x) => x.id === m.id) ? marks.map((x) => (x.id === m.id ? m : x)) : [...marks, m];
      closeSheet();
      store([m.id]);
    } else if (what === 'remove') {
      const id = Number(b.dataset.id);
      marks = marks.filter((m) => m.id !== id);
      closeSheet();
      store([id]);
    } else if (what === 'clear') {
      const gone = sure ? marks.map((m) => m.id) : [];
      if (sure) marks = [];
      sure = !sure;
      if (gone.length) store(gone);
      list();
    }
  }

  // ---------- Puudutused: enne mängu (aknal, püüdmise faasis) ----------
  let drag: { x: number; y: number; moved: boolean } | undefined;
  const inside = (e: Event) => e.target instanceof Node && ui.contains(e.target);
  const onPointer = (e: PointerEvent) => {
    if (!inside(e) && !drag) return void (marking.on && e.stopImmediatePropagation());
    e.stopImmediatePropagation();
    if (e.type === 'pointerdown') {
      if ((e.target as Element).closest('.mk-flag')) drag = { x: e.clientX, y: e.clientY, moved: false };
    } else if (e.type === 'pointermove' && drag) {
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 10) drag.moved = true;
      if (!drag.moved) return;
      pos.right = e.clientX > innerWidth / 2;
      pos.y = Math.min(0.92, Math.max(0.04, e.clientY / innerHeight));
      placeFlag();
    } else if (e.type !== 'pointermove' && drag) {
      if (drag.moved) write(POS_KEY, pos);
      // Lohistamise järel tulev klõps ei ava märkimist.
      const d = drag;
      setTimeout(() => drag === d && (drag = undefined));
    }
  };
  for (const type of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel'] as const) window.addEventListener(type, onPointer, true);
  for (const type of ['mousedown', 'mouseup', 'touchstart', 'touchend', 'dblclick'])
    window.addEventListener(type, (e) => {
      if (inside(e)) return e.stopImmediatePropagation();
      if (!marking.on) return;
      e.stopImmediatePropagation();
      if (e.type === 'mousedown') e.preventDefault();
    }, true);
  window.addEventListener('click', (e) => {
    if (inside(e)) {
      e.stopImmediatePropagation();
      const b = (e.target as Element).closest<HTMLElement>('[data-mk]');
      if (b && !(drag?.moved && b === flag)) act(b);
      drag = undefined;
    } else if (marking.on) {
      e.stopImmediatePropagation();
      e.preventDefault();
      pick(e.clientX, e.clientY);
    }
  }, true);
  for (const type of ['keydown', 'keyup'] as const)
    window.addEventListener(type, (e) => {
      if (!inside(e) && !marking.on) return;
      e.stopImmediatePropagation();
      if (!inside(e) && e.key !== 'Tab') e.preventDefault();
      if (e.type === 'keydown' && e.key === 'Escape' && marking.on) shade.hidden || !agreed ? toggle(false) : closeSheet();
    }, true);
  window.addEventListener('scroll', () => draw(), true);
  window.addEventListener('stage-resize', () => draw());

  placeFlag();
  counts();
  if (agreed) connect();
}
