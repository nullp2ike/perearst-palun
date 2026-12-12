import type { DayContent } from '../content/types';
import { applyFamily, dailyExpenses, dailyIncome, type EveningChoice } from '../rules/economy';
import { applyEffects, type GameState } from '../state/gameState';
import { el, esc, fmtMoney } from '../ui';
import type { DayResult } from './desk';

/** Lugude tagajärjed, mis jõuavad sinuni õhtul (üks kord). */
const FLAG_NOTES: Record<string, string> = {
  urmas_suri: 'Õhtul helistati haiglast: Urmas Kivi toodi kiirabiga sisse liiga hilja. Infarkt. Ta palus ju ainult üht päeva lehte.',
  urmas_paastetud: 'Haiglast helistati: Urmas Kivi infarkt avastati õigel ajal. Ta jääb ellu. Tema naine tõi kabineti ukse taha lilled.',
  hilda_suunamata: 'Helju rääkis raamatukogus, et uus doktor ei saatnud Hilda Tamme kardioloogi juurde. Hilda ise ei räägi midagi. Ta lihtsalt ootab.',
  mia_unustatud: 'Mia ootas lasteaia väravas tund aega. Kai ei räägi sinuga terve õhtu.',
  hilda_paastetud: 'Kiirabi viis Hilda Tamme otse kardioloogiasse. „Veel tund ja oleks hilja olnud," ütles kiirabiarst telefonis.',
  hilda_suri: 'Helju helistas õhtul nuttes. Hilda Tamm suri kodus. Moosipurk on ikka veel su aknalaual.',
  endel_ravile: 'Maie: „Endel helistas valukliinikusse ise. Esimest korda kahe aasta jooksul ütles ta, et tal on vaja abi."',
  endel_spiraal: 'Maie vaatab sind kaua. „Kolmapäeval oli ta EMO-s. Te teate seda, eks?"',
  kevin_paljastatud: 'Maie: „#tänudoktor. Uskumatu. Ma panin selle postituse välja printima — kunagi võib vaja minna."',
  ants_kopsud_ravimata: 'Naaber helistas: Ants viidi õhtul traktoriga haiglasse. Ta ei saanud enam hingata.',
  spioon_nahtud: 'Maie: „See Villem on ka doktor Kuuse juures käinud. Samasugune ülikond, samad küsimused."',
};

export function runEvening(root: HTMLElement, s: GameState, day: DayContent, r: DayResult): Promise<void> {
  return new Promise((resolve) => {
    for (const [flag, note] of Object.entries(FLAG_NOTES)) {
      if (s.flags.includes(flag) && !s.flags.includes(`teatatud:${flag}`)) {
        r.log.unshift(note);
        s.flags.push(`teatatud:${flag}`);
      }
    }
    const income = dailyIncome(s, r.visitFees, r.fines);
    const expenses = dailyExpenses(s);
    const choice: EveningChoice = { kute: true, toit: true, rohud: true };
    const chosenActions = new Set<string>();
    const actions = day.resistance ?? [];

    const scene = el(`
      <div class="scene evening">
        <div class="ledger">
          <h2>Päev ${day.day} — õhtu</h2>
          <div class="ledger-sub">Vastu võetud: ${r.seen} · vigu: ${r.citations.length} · ootama jäi: ${r.unseen}</div>
          <div class="ledger-lines"></div>
          <div class="ledger-total"></div>
          ${r.citations.length ? `<div class="ledger-cites"><h3>Tervisekassa märkused</h3>${r.citations.map((c) => `<div class="lc">• ${esc(c.name)}: ${esc(c.reason)} ${c.fine ? `<b>(${c.fine} €)</b>` : '<i>(hoiatus)</i>'}</div>`).join('')}</div>` : ''}
        </div>
        <div class="side">
          <div class="family card">
            <h3>Kodu</h3>
            <div class="fam-status"></div>
          </div>
          <div class="resist card">
            <h3>Perearstide vastupanu</h3>
            <div class="res-stats"></div>
            ${actions.length ? `<div class="res-actions">${actions.map((a) => `<label class="ra"><input type="checkbox" data-a="${a.id}"> <b>${esc(a.label)}</b>${a.cost ? ` (${a.cost} €)` : ''}<br><small>${esc(a.desc)}</small></label>`).join('')}</div>` : '<p class="muted">Täna õhtul pole kellelegi helistada.</p>'}
          </div>
          ${r.log.length || day.eveningNote ? `<div class="card log"><h3>Päeva sündmused</h3>${day.eveningNote ? `<p>${esc(day.eveningNote)}</p>` : ''}${r.log.map((l) => `<p>• ${esc(l)}</p>`).join('')}</div>` : ''}
          <button class="btn btn-big btn-sleep">Mine magama →</button>
        </div>
      </div>`);
    root.appendChild(scene);

    const linesEl = scene.querySelector('.ledger-lines')!;
    const totalEl = scene.querySelector('.ledger-total')!;
    const famEl = scene.querySelector('.fam-status')!;
    const resEl = scene.querySelector('.res-stats')!;

    function render() {
      const opt = (id: string) => (id === 'kute' ? choice.kute : id === 'toit' ? choice.toit : id === 'rohud' ? choice.rohud : true);
      const actionCost = actions.filter((a) => chosenActions.has(a.id)).reduce((t, a) => t + (a.cost ?? 0), 0);
      linesEl.innerHTML =
        `<div class="ll ll-head">Säästud</div><div class="ll"><span>Algsaldo</span><span>${fmtMoney(s.money)}</span></div>` +
        income.map((l) => `<div class="ll"><span>${esc(l.label)}</span><span class="${l.amount < 0 ? 'neg' : 'pos'}">${fmtMoney(l.amount)}</span></div>`).join('') +
        expenses
          .map(
            (l) =>
              `<div class="ll ${l.optional && !opt(l.id) ? 'off' : ''}"><span>${l.optional ? `<label><input type="checkbox" data-opt="${l.id}" ${opt(l.id) ? 'checked' : ''}> ` : ''}${esc(l.label)}${l.optional ? '</label>' : ''}</span><span class="neg">${fmtMoney(l.amount)}</span></div>`,
          )
          .join('') +
        (actionCost ? `<div class="ll"><span>Vastupanu kulud</span><span class="neg">${fmtMoney(-actionCost)}</span></div>` : '');
      const total =
        s.money +
        income.reduce((t, l) => t + l.amount, 0) +
        expenses.filter((l) => !l.optional || opt(l.id)).reduce((t, l) => t + l.amount, 0) -
        actionCost;
      totalEl.innerHTML = `<span>Lõppsaldo</span><span class="${total < 0 ? 'neg' : 'pos'}">${fmtMoney(total)}</span>`;
      linesEl.querySelectorAll<HTMLInputElement>('[data-opt]').forEach((cb) =>
        cb.addEventListener('change', () => {
          (choice as unknown as Record<string, boolean>)[cb.dataset.opt!] = cb.checked;
          render();
        }),
      );
      const f = s.family;
      famEl.innerHTML = [
        `<div>Partner Kai: ${f.hungry ? '😟 näljane' : '🙂 korras'}</div>`,
        `<div>Laps Mia: ${f.childSick ? '🤒 haige' : f.cold ? '🥶 külmetab' : '🙂 korras'}</div>`,
        `<div>Sinu läbipõlemine: <meter min="0" max="100" low="50" high="80" optimum="0" value="${s.burnout}"></meter> ${s.burnout}%</div>`,
      ].join('');
      resEl.innerHTML = `<div>📁 Tõendid: <b>${s.evidence}</b></div><div>🤝 Liitlased: <b>${s.allies}</b></div><div>👥 Nimistu: <b>${s.listSize}</b></div><div>⚠️ Auditirisk: <b>${s.auditRisk}%</b></div>`;
      return total;
    }
    render();

    scene.querySelectorAll<HTMLInputElement>('[data-a]').forEach((cb) =>
      cb.addEventListener('change', () => {
        if (cb.checked) chosenActions.add(cb.dataset.a!);
        else chosenActions.delete(cb.dataset.a!);
        render();
      }),
    );

    scene.querySelector('.btn-sleep')!.addEventListener('click', () => {
      const total = render();
      s.money = total;
      for (const a of actions) if (chosenActions.has(a.id)) applyEffects(s, a.effects);
      const notes = applyFamily(s, choice);
      scene.remove();
      if (notes.length) {
        const n = el(`<div class="scene night"><div class="night-box">${notes.map((x) => `<p>${esc(x)}</p>`).join('')}<button class="btn btn-big">Uus päev →</button></div></div>`);
        root.appendChild(n);
        n.querySelector('button')!.addEventListener('click', () => {
          n.remove();
          resolve();
        });
      } else resolve();
    });
  });
}
