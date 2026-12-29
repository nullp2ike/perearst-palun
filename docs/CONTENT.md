# Writing content

## Where things live

```
src/content/
  days/day01.ts … day30.ts   day settings (memo, newspaper, rules, stamps, tools)
                             + one-off patients and general phone calls
  arcs/<id>/index.ts         one recurring character: all visits, calls,
                             evening notes and end-screen fates
  arcs/<id>/et.ts            that character's Estonian text
  arcs/index.ts, arcs/et.ts  registries (add new arcs to both)
  maie/index.ts, et.ts, en.ts  coffee talks, hints and help texts for Nurse Maie
  helpers.ts                 idCard, sickNote, rxRenewal, referralRequest, megaNote, photoOf
```

`src/content/days/index.ts` builds each day: the day file's patients, with every
arc visit for that day inserted at its `slot` (queue position, 0 = first;
omitted = end of the day), plus arc calls for that day.

## Adding a one-off patient

Add a `PatientCase` to the day's `patients` and its text to
`src/i18n/et/content/d<N>.ts`. Use `t('d<N>.<name>.…')` for every visible string.

### Reasons for refusing
After every REFUSE stamp the player picks a reason (`src/content/refusals.ts`). It is asked after wrong refusals too, so the question never gives the answer away.
- Every case where `keeldu` is correct needs an entry in `REFUSALS`: the main reason first, then any other reason a careful doctor could defend. Be generous: if two reasons fit, list both. `tests/refusals.test.ts` checks that none is missing.
- Reasons join with their rules (`REFUSAL_FROM_DAY`): two on day 1, four from day 2, another doctor's list on day 11, an interpreter on day 16. A case may only use reasons its day offers.
- A right refusal with the wrong reason is still correct: no fine, but audit risk rises by `REFUSAL_RISK` and the evening explains the right one.

### Prescription or not
- A patient asks for a prescription only for a medicine an Estonian pharmacy won't sell without one. Pack size and strength decide it as much as the name.
- **Over the counter:** ibuprofen up to 400 mg, paracetamol (500 mg and 1 g, big packs too), aspirin, iron tablets, diclofenac gel, vitamin D up to 4000 IU, cough syrups and throat sprays, and small packs of omeprazole 20 mg (up to 14) and loperamide 2 mg (6–10).
- **Prescription only:** ibuprofen 600 mg, diclofenac 50 and 75 mg tablets, omeprazole 20 mg in packs of 28, loperamide in packs of 20, everything with codeine, steroid creams such as mometasone, iron into a vein, antibiotics, antivirals, sleeping pills, opioids and long-term medicines.
- Write the strength or the pack on the paper ("Ibuprofeen 600 mg", "Loperamiid 2 mg, 20 tk") and let the patient say why the pharmacy's own medicine isn't enough.
- A patient may still ask whether to take an over-the-counter medicine (Madli's iron tablets, day 21): then they ask for advice and there is no prescription paper.
- `tests/prescriptionOnly.test.ts` checks every paper and message. To check a new medicine, look at its Estonian leaflet or a pharmacy page ("käsimüügiravim" or "retseptiravim").

### Treatment guides
Every patient with an illness links to its approved guide on ravijuhend.ee or, if there is none, to an official Estonian or hospital page. Driver’s, firearms and food handler’s certificates link to the law (`src/content/guides.ts`). The link comes only after the decision, at the end of the conversation, because the guide's name would give the illness away. The evening lists the day's guides and the handbook (In real life) all met so far.
- A heart attack, viral infection, flu, pneumonia, tonsillitis, blood pressure crisis or anxiety gets its guide from the diagnosis. Add any other illness to `CASE_GUIDES`, also when the right decision is REFUSE.
- Leave out patients whose story isn't about an illness or a certificate, and illnesses without a page we could open and check (allergies, Egle's throat on day 15). Mental health has its own cards.
- Link laws by their short name (`riigiteataja.ee/akt/LS#para101`): it always opens the version in force. Never link a numbered version, it goes out of date.
- **English version** (`src/content/englishLinks.ts`): the NHS page comes first, with the Estonian source beside it marked "in Estonian". Certificates open the official translation of the law (`/consolide/current` is always the version in force). Give a patient their own page in `CASE_NHS` when the guide covers several illnesses. The handbook and mental health cards use the site's own English page where there is one. NHS advice is British, so never take a game rule from it, and on the suicide and self-harm cards the Estonian help comes first. `tests/english-links.test.ts` checks all this.
- `tests/guides.test.ts` checks the links and ids. It doesn't open the pages: check them by hand (`docs/GUIDES.md`).

## Adding a rule

Add it to the day's `RULES_D<N>` and its text to `src/i18n/et/content/d<N>.ts`. Then give its key one or more topics in
`src/content/ruleTopics.ts`, so the rulebook's topic filters show it (`tests/ruleTopics.test.ts` fails otherwise).
New rules appear under „Täna uus" on their day by themselves. If the rule has an official source, add the page to
`src/content/realLife.ts` (only pages you have opened and checked).

Every decision and every number in a rule needs a patient it decides: "under 18 → REFUSE" needs someone of 17. Give each part a row in
`tests/ruleCoverage.test.ts` (rule key, what the patient tests, the right stamp, patient ids); the test fails for a rule without one.
If a rule is about a tool, money or the timetable, write there where it's tested instead. To add a patient without making the day longer, use an
alternate, a message (it replaces a routine one) or `STANDBY`.

## Adding a recurring character (arc)

1. Copy an existing folder, e.g. `src/content/arcs/lisete/`.
2. Declare the arc's flags once:
   ```ts
   export const F = arcFlags('mari', ['aidatud', 'keelatud'] as const);
   ```
   Use `F.aidatud` everywhere (it becomes the string `'mari_aidatud'`); a typo is
   a type error. Other arcs can import `F` to react to this one.
3. Write `visits`, each with `day`, optional `slot`, and normal case fields.
   Branch with `ifFlag` / `ifNotFlag`; set flags with `onStamp`, `onCorrect`,
   `onWrong`, `onArrive`, `discrepancies[].onFound` or `bribe.accept`.
   A discrepancy is confessed only after the right decision, and only if the
   doctor saw both facts (an exam fact needs that tool, a follow-up fact needs
   that question), so `onFound` rewards checking and deciding well.
   Set `recurring: true` on returning visits (they are never no-shows). The desk does not say that a patient has been before: remembering is the player's skill.
   A `bribe` also needs `icon` (an emoji: the gift stays on the desk for the rest of the day once accepted) and `remark` (what the next ordinary patient says on seeing it; written by someone who doesn't know who brought it). `tests/gifts.test.ts` checks both.
4. Optional: `calls` (with `day` and usually `ifFlag`), `notes` (an evening
   message shown once when a flag is set).
5. `fates`: ordered outcomes for the end screen; the first whose `when` flags are
   all set wins. The endings gallery remembers a fate by its arc id and `when`
   flags, so don't rename them once released: players would lose that fate.
6. Put text in `et.ts` with keys `<id>.d<day>[_variant].<field>`, and register
   the arc in `arcs/index.ts` and `arcs/et.ts`.

Patients who come with someone (a child with a parent) set `companion`
(e.g. `'isa Marek'`, capitalised automatically in dialogue): lines, replies and confessions are then spoken by the
companion, except lines marked `byPatient: true`.

Every case has exactly three `followUps`: optional questions the player can ask.
They can pick `FOLLOWUP_LIMIT` (1) of them, at `COST.followUp` game minutes each
(both in `src/scenes/desk.ts`). Tag each with `value`; the player never sees it:
`'abi'` (the answer helps the decision), `'tühi'` (doesn't know, rambles) or
`'halb'` (backfires: it must have `effects`, e.g. `{ listSize: -5 }` or
`{ burnout: 4 }`). Vary them: sometimes all three help, sometimes none.
An answer can carry a `fact`, so the player can use it to catch a contradiction.

**Unclear patients.** About a dozen patients (days 7–27) can't be judged from what they say, their papers or the examination: only the answers show whether it is nothing, needs a test or is an emergency. Mark the two deciding answers `value: 'abi', key: true`; the third is `'tühi'`. The doctor may ask such a patient all three questions (each costs its usual time), so finding out never depends on picking the right one first; the header doesn't say so until one has been asked. Write them in pairs with the same complaint and a different truth („Kõht valutab": stocktaking on day 17, appendicitis on day 19), keep the readings normal, and don't let the first lines, the face or the question hint at it. `wrongReason` tells what asking would have shown. `tests/unclear.test.ts` checks them.

**Questions must not give away the check.** Players read all three questions before choosing one, so a question's wording must follow from what the patient *said* (their lines, their request), never point at what the player has to find on the documents or in digilugu. „Mis kuupäeval te sündisite?" for a wrong ID code, tells the player where to look for free. Put the hint in the *answer* instead: a natural question („Kuidas põlv teid tööl segab?") whose answer lets the truth slip („Praegu ma tööl ei käi. Saeveski pandi kevadel kinni.").

**The first lines don't decide the case after day 10.** Early patients may give themselves away: players are still learning, and it's funny. From day 11 most openings only say what hurts and what they want; the deciding fact (how long, blood, risk group, healthy after all, already in digilugu) comes from an answer, the examination or a paper, and should be reachable in more than one way because only one question is allowed. Blur some patients who are right to ask too, so a vague opening doesn't mean REFUSE. A few obvious ones stay for the joke.

**Only check what a real family doctor would.** Don't unmask a patient by the gender or a faked age in their ID code, and don't write schoolkids posing as adults. Catch a fake illness the way a doctor does: the story doesn't match how the patient moves, the exam or digilugu. Reading the birth date is fine when a rule depends on age (free vaccine at 65).

**Care leave (hooldusleht) follows the law** (Ravikindlustuse seadus § 51 lg 4, § 59 lg 1; checked December 2026). The carer doesn't have to be ill. A child under 12 (or a disabled person under 19) can be nursed for up to 60 days, and any other sick family member, such as a parent, spouse or older child, at home for up to 7. A healthy child whose kindergarten is closed doesn't qualify. There is also no monthly limit on sick notes: several in one month are a warning sign, so a refusal needs its own reason.

**Patients who don't speak Estonian.** About one patient every three days speaks another language (also in the English version, where English speakers don't count), or weak Estonian. Nobody is funny because of their language: the joke is on the translation app, the paperwork or the situation, and these patients are honest, ill or chancing it as often as anyone else.
- Set `language` (see `Language` in `types.ts`) and write what they say in that language (`text`, `answer`, `reply`), with the Estonian meaning in `translation` (`replyTranslation` for replies). The player sees only the original until they ask for a translation, which costs time: `COST.translate` with Maie (Russian, Finnish) or her grandchild (English), `COST.translatePhone` through the interpreting line for other languages, or for all of them if Maie has left. A new language also needs `LANG_CODE`, `desk.lang.*` and `LANGUAGE` in the report.
- Put something that matters in the speech, so translating is worth it, and keep at least one other way to reach the right decision.
- **No interpreter** (`NO_INTERPRETER` in `helpers.ts`: Urdu, Bengali, Vietnamese). The line has nobody, so the player never sees the meaning; write `translation` anyway for the story map. The right stamp must follow from the examination and the papers: REFUSE (a new appointment with an interpreter) if they say nothing and it isn't urgent, but APPROVE if the papers are enough and AMBULANCE if it is urgent. Keep all three in the game, so the language never gives the answer away. Give one follow-up that works with gestures: an answer between asterisks needs no translation.
- This follows Estonian practice (checked December 2026): an outpatient provider may send away a patient who doesn't speak Estonian and has no interpreter (Eesti Arst), but language must not get in the way of emergency care (Chancellor of Justice, news.err.ee/1609702968).
- `wants`, documents and the doctor's questions stay in Estonian. Lines without `translation` are Estonian, so a companion can speak Estonian while the patient doesn't.
- Weak Estonian needs no `language`: write it readable, with the mistakes a learner really makes.

Looks: `age` is `laps`, `teismeline`, `noor`, `kesk` or `vana`.

Moods: the face follows `src/content/moods.ts`. A patient with `pale: true` looks ill and everyone else calm, unless `MOODS` lists them. Only use what the patient *says*: never make a liar look nervous, or the face gives away the check. Paleness is a hint, not an answer: among sick-note requests about half of the pretenders are pale and many of the ill are not (`tests/patient-art.test.ts` checks the balance). After the stamp the patient looks happy (approved), sad (refused) or worried (ambulance); if their `reply` doesn't fit that, add them to `REACTIONS`.

## Saves
The game isn't released yet, so old saves aren't supported: don't write migrations, default values or refunds for them. `load()` accepts a save only if it has every field of `newGame()` in the right shape; otherwise the title offers a new game. A half-finished day is replayed from its actions (`src/rules/midday.ts`); if a new version of the game gives a different result, that day starts again from the morning.

## What the tests check

`tests/content.test.ts` validates every case against its day (stamps, tools,
diagnoses, ID-code checksum and sex, expired IDs), checks that every branch and
fate flag can be set by an earlier day, that same-day variants of a character
exclude each other, that arc flags carry the arc's prefix, and that recurring
characters stay gender-balanced with at least one child and one teenager.
The scene tests in `tests/dom/` play the real desk and evening scenes in happy-dom
(no browser, fake timers). Their shared helpers are in `tests/dom/play.ts`; the day-by-day run is split across
`scenes.days1–3.test.ts` and the 30-day playthrough is in `scenes.fullGame.test.ts`, so Vitest runs them in parallel. For every day, once with no flags and once per flag that a
visit depends on, it seats every patient and uses their tools, asks a helpful follow-up,
answers the phone and stamps correctly; every discrepancy whose two facts are on screen
must then show the doctor's question and the patient's confession. A wrong stamp must produce a citation, the evening ledger must react to
choices, and saves must round-trip. A full 5-day run through the real scenes must end
in exactly the same state as the simulator's fast perfect player. `tests/content.test.ts` checks
that both fact keys of every discrepancy exist in the case.

`tests/content.test.ts` also checks that every case has three follow-ups, that only `'halb'` ones
have effects, and that some cases have three helpful questions and some none.

`tests/content-checks.test.ts` catches three mistakes that reviews kept finding by hand. Each
failure says what to change in the case:

- **Urgent because of a date.** A recent date in the papers or digilugu makes a case acute by
  default, which once made certificates and repeat prescriptions urgent. Such a case must say
  `acute: true` or `acute: false` itself.
- **A flag on any wrong stamp.** When the right answer is KEELDU, a flag that means "it was
  issued" belongs in `onStamp: { kinnita: { flag } }`, not `onWrong`: SAATEKIRI, KIIRABI and
  E-KONSULT are wrong too, but they issue nothing. A flag that means "the patient didn't get the
  right thing" may stay in `onWrong`; add the case to `ANY_WRONG_STAMP` in the test with the reason.
- **Evidence that doesn't match its document.** For hearing evidence that comes from copying a
  document, every number and short quote in the description must be in what the player saw of
  that patient (a total may be the sum of the document's euro amounts), in both languages. If
  several patients' documents give the same evidence, the description must hold for each of
  them, so it can't quote one patient's name or signature. `COLLECTIVE` in the test lists
  evidence that describes a whole pile of documents.

## Story map

`npm run dev`, then open <http://localhost:5173/report.html>. It is a story map built from the live content: arc swimlanes, a flag index (set by / read by, unused hooks marked), day unlocks, every case with filters, endings and their triggers, economy numbers, and cast balance. It is not part of the game build. `npm run report` builds a static copy into `dist-report/`.

## Simulator and balance

The rules of a workday live in `src/rules/session.ts` (`DaySession`): who comes in,
the clock and phone, checks, follow-ups, stamps, fines, the budget, new times and patients not seen.
The evening settlement lives in `src/rules/evening.ts`. The desk and evening scenes only draw
them, so the game and the simulator always use the same rules. Balance numbers
(`COST`, `FOLLOWUP_LIMIT`, `DAY_LENGTH`, `CLOCK_SPEED`, `UNSEEN_PENALTY`, `OVER_FUND_SHARE`) are there too.

**Pace** (`src/rules/difficulty.ts`). A new game asks for a pace next to the doctor's look. Calm runs the clock at 0.75× (desk and inbox), gives three free warnings a day instead of two and has no same-day callers (`freeSlots`); Normal is the game as balanced. The inspector day still has no free warnings. Balance content for Normal: Calm only has to be easier.

When a Normal game ends in bankruptcy, a lost list or burnout and patients were left without care at least `CALM_HINT.perDay` (0.5) times a day and 8 times in all (`suggestCalm`; each day's count is in `DayLog.unseen`), the ending offers to continue from an earlier day on Calm: a checked "Continue on Calm" box under the day buttons. Survivors leave about 0.2 a day, the slow flawless player 0.7, and players who lose through mistakes about 0.1, so they don't get the offer.

**Your month** (`src/rules/month.ts`, `src/scenes/monthChart.ts`). Every evening settlement appends the day's closing money, burnout, list, fines and audit count to `GameState.log`. The ending screen draws them as three small charts on one day axis, with each game-over line, the special days and audit mornings, and the three costliest mistakes (`worstMistakes`: weighed by `onWrong` and `onStamp` effects, story flags and bribes). A case's `wrongReason` is what the player reads there, so it should make sense out of context.

`npm run sim` plays the whole game with scripted players (`src/sim/simulate.ts`):
perfect, slow, approves everything, refuses everything, skips food, takes bribes,
coin-flipper and so on. The first five days are lenient on purpose: the full game is longer
and difficulty should rise later, so judge balance per phase, not by whether players die early. It prints each day's money, burnout, list size and audit risk,
how many endings each player reaches over 300 runs, and how the characters' stories end.
Add a player to `STRATEGIES` to test a new idea.

To play from a given day, open the game with `?paev=N` (e.g. `?paev=8`): it starts from the simulated "perfect, activist" state after days 1…N−1 and never writes or clears the save. Add `&kone=K` to ring that day's K-th call (in `day.calls` order, from 1) as soon as the desk opens, whatever its time or flag conditions (`src/debug/testCall.ts`). The tester options on the title screen have the same choice for the chosen day.

The layout checks ring every call in the game, one after another, in every screen shape and both languages, and check the call and its longest reply (`walkCalls` in `tests/layout/screens.layout.ts`). Their answers have no effect there (`ringTestCalls(calls, true)`). A new call needs nothing extra.

For more control, use **🛠 Testija valikud** on the title screen (`src/debug/`, loaded only when opened). Players don't see it: open the game once with `?testija` and that browser remembers it, `?testija=0` hides it again (`src/debug/access.ts`). It starts from any day, from the hearing, or from any ending. You can pick which simulator strategy and seed play the earlier days, force a morning audit, override money, burnout, audit risk, list size, fund, evidence and vaccines, and add or remove flags (suggestions list every flag the content uses). Test games are not saved unless "Salvesta mäng" is ticked. The last choices are remembered in the browser. Two buttons at the top fill the form: **⭐ Kõik tõendid ja tunnistajad** (the hearing after the activist strategy, plus the flags for every document and witness it doesn't collect itself, some of which come from story branches no single game sees) and **↺ Vaikimisi** (day 1, default strategy, nothing changed; it also forgets the remembered choices). Above the start button the panel shows what the choices give: a red warning when the strategy ended the game before the chosen day ("lõppes mäng päeval 13: „Inkassaator koputab""; the test game still carries on from that state), and for the hearing how many documents and witnesses there are, the number of claims and the starting votes.

In tester mode the desk's top bar also has a **+1 h** button (`.btn-hour` in `src/scenes/desk.ts`): it moves the clock an hour in one jump, so a call due in that hour rings on arrival. A call that is already ringing is missed, as if you had waited. It stops at 23:00.

A **🚩 flag** sits at the edge of every screen in tester mode and with a group link `?margi=<code>` (`src/debug/marks.ts`, loaded only in a tester's browser; drag it if it is in the way). It stops the clock and the films and frames every text on the screen: tap one, pick what is wrong and add a comment or a better wording. "Whole screen" is for pictures and anything else that isn't text. "Copy all" gives a list to send on: each mark has the text, the language, the day, the patient and the translation keys the text came from (`src/debug/findKeys.ts`), and the top line has the day reached and the wrong decisions, without the doctor's name. Marks stay in that browser (`perearst-palun.margid`) unless it has a group code; then they also go to the marks server (`docs/MARKS.md`). To fix a pasted list, follow `docs/I18N.md`. Anything new that moves by itself on a timer must wait while `marking.on` (`src/debug/marking.ts`).

To see the Christmas and New Year films with any version of each picture, open `?filmid` (or **🎄 Pühade filmid** in the tester options; `src/debug/films.ts`). It doesn't touch the save.

`tests/balance.test.ts` sets limits that must hold: a perfect player survives with every
story ending well, careless players lose, and more mistakes mean fewer survivors. Known
balance problems are marked `it.fails`. When a change fixes one, the test starts
passing, which counts as a failure, so remove the `.fails`.

## Uuringufond (the test fund)

From day 4 the top bar shows the uuringufond. In Estonia a family doctor's tests (lab work, X-rays, MRI) are paid from a fund of 39% of the list's capitation a year (45% with the quality bonus), while a specialist on a referral is paid by Tervisekassa directly. Past the fund Tervisekassa pays at a lower rate and the practice covers the rest; unused money stays with Tervisekassa (Tervisekassa's family doctor handbook and its funding clarification, LUUP 2024; checked December 2026, exact rate not found).

- One SAATEKIRI stamp covers both. `referralKind` in `src/rules/evaluate.ts` decides who pays: a case with a referral request (`saatekiri_soov`) is a specialist referral and costs the practice nothing; anything else (the pneumonia X-rays) is a test and costs `TEST_COST` (60 €) from the fund. Set `referral: 'uuring' | 'eriarst'` on a case when the default is wrong (Kristel's MRI is a test).
- Past the fund the practice pays `OVER_FUND_SHARE` (a quarter) of the overspent part itself. It shows on the evening ledger. It is not a violation: no audit risk, and the auditor doesn't ask about it. An unnecessary test or referral is still a citation and an audit finding.
- The fund is monthly in the game (`FUND` in `src/rules/economy.ts`): 180 € at 1400 patients, scaled by list size at each new month (480 € for 1400 patients in January, when it also covers e-konsults). The real fund is yearly and far larger; at real scale the X-rays would never be a choice.
- A perfect player fits December's X-rays exactly; each extra test goes over.

## Walk-ins (ilma ajata tulijad)

From day 8 (`WALK_IN_FROM_DAY` in `src/rules/session.ts`; the rule and memo are in day 8), some patients come without an appointment. The rule is Estonia's real one (terviseportaal.ee, „Arstiabi ooteajad"; checked December 2026): an acute problem gets a GP visit the same day, anything else within five working days.

- A walk-in is a normal case with `walkIn: { atMinute, triage, sameDay, wrongReason, bookedReply, onBooked }`. It isn't in the morning queue: it reaches the waiting room at `atMinute`, and the nurse says so.
- Before the next patient is called, the nurse tells what they came with (`triage`): what the patient says and what she measured. The player decides from that alone, so it must hold the facts (when it started, temperature, pain), and may contain the patient's own wrong view („võib ka järgmisel nädalal tulla", „väga kiire").
- **See today:** they are called next, ahead of the booked patients, and play as a normal case. That time is taken from the booked patients (see Waiting times).
- **Book a time:** right for anything not acute (`sameDay: false`): they come back first thing the next working day as a booked patient, with `walkIn` removed, so the whole case must work as a normal visit too. For an acute illness or an emergency (`sameDay: true`) it is a citation with `wrongReason`, plus `onBooked`, and a waiting-time violation.
- Seeing a non-acute walk-in is allowed: it only costs time. An acute walk-in's `correct` must not be KEELDU.
- Walk-ins never no-show. Anyone still undecided at the end of the day is handled like any other waiting patient.
- `npm run sim` has players who see every walk-in and who book every walk-in. `tests/walk-in.test.ts` checks the rules and the content.

## The doctor's own calls

Tapping the silent phone lists who can be called today (`DaySession.contacts`). Maie is always there; Kai is on odd days and Mia on even days, with a new line each time (`outcall.kaiOk.N`, `outcall.miaOk.N`); a patient helped today can be called back. On even days there is one more person from `EXTRA_CALLS` in `src/content/outcalls.ts` (texts `eri.<id>.*` in `content/outcalls.ts`): two answers, each with its own minutes and effect, neither better in every way. The save's seed sets the order and nobody repeats in a game. When a reply mentions Maie, write `{Ode}` (start of a sentence) or `{ode}`: on day 14 and after she has left it becomes the agency nurse, and `trust` effects are skipped.

### Dates to remember (kuupäevakõned)

`src/content/dateCalls.ts` holds calls that only count on one day: a birthday, a result someone wants to hear from a person, a first day back at work. The evening of day `hint` mentions the date (`kp.<id>.hint`), and from the next morning the number is on the phone. The phone never says what the call is for or that today is the day: remembering is the player's skill. Calling early costs 2 minutes and changes nothing (`.early` must not repeat the date), the right day has the full effect (`.day`), one or two days late a smaller one (`.late`), and after that a forgotten call comes back as an evening note (`.missed`). `ifFlag` ties a call to an earlier decision. `tests/dateCalls.test.ts` checks that the weekday in the hint matches the calendar: update it when you move a call.

### Promises (lubadused)

When an answer on the phone says the doctor will do something later, it is a promise: give the option `promise: '<id>'` and add the id to `PROMISES` in `src/content/promises.ts`. No promise may stay without a check and an answer. Each has a deadline (`by`, or the same day), a check, and an effect and a text for both results: `promise.<id>.peetud` and `promise.<id>.murtud` in `content/promises.ts`. The text reminds the player what was promised, because the game gives no other reminder.

- Checked when the day ends: `leftBy` (left work by that minute), `acute` (nobody acutely ill left without help), `sickNotes` (no wrongly approved sick note since day `from`), `call` (answered the call that has `keeps: '<id>'`).
- Checked at bedtime: `free` (at least one evening hour left unused), `evidence` (has any), `action` (chose the evening action that has `keeps: '<id>'`). A promise with its own `action` adds that action to the evening list until the deadline, tagged 🤝.
- A broken promise costs more than an honest no would have.
- Don't let the reply on the phone tell how it went: that comes in the evening.
- If the call itself already leads to a later call or note either way (Mia's party, Maie's salary, the weekly hard choices), it needs no promise.

Leaving time counts work only: waiting at an empty desk after 16:00 doesn't make the doctor late.

## Investments (praksis)

In the evening the player can spend savings on the practice: four purchases, one an evening, no returns. There are no home purchases. Rules and numbers are in `src/rules/investments.ts`, texts are `inv.<id>.*` in `ui.ts` (name, desc, pro, con, night).

- The card shows every purchase still missing from day 2 on (`investmentList`), also those the player can't afford (tag "€26 short") and those that open later ("available from day 9"). Only `investmentOffers` can be bought.
- The coffee corner for Maie isn't offered once she has left (`maieLeft`); if it's already bought, the card says she's gone.
- Every investment needs a lasting benefit **and** a lasting cost: money each day (`upkeep`) or time (`smallTalk`, `coffee`). The card shows both with numbers, so the player can weigh them.
- It works from the next day. `perksOf` adds the effects to the doctor's own perks; `dailyExpenses`, `poachingLoss` and `DaySession` read the rest.
- A purchase must leave the closing balance at 0 € or more and fit into the free hours it needs that evening. Tomorrow's upkeep is the player's risk: buying everything early makes an imperfect player go bankrupt more often.
- `Strategy.invest` lets the simulator buy. The balance tests' players buy nothing, so the game must stay winnable without investments.

## Patients who remember (kaja)

- **Mistakes come back** (`src/content/returns.ts`, text `jalg.*` in `src/i18n/{et,en}/content/returns.ts`): after the listed wrong stamp the patient returns a few days later with a new complaint. `withReturns` adds the flag to the first visit's stamp and the second visit (`d<day>-<key>-tagasi`, `ifFlag`) to its day. The papers must show what is wrong without knowing about the first visit. Add the return to `CASE_GUIDES`, and to `REFUSALS` if the answer is REFUSE.
- **Familiar faces and word of mouth** (`src/content/echo.ts`, chosen by `src/rules/echo.ts`, text `kaja.*`): on even days an everyday patient returns with a new sick-note request; on odd days a PADI writer has heard of you from someone you have seen. The mood comes from the earlier stamp and must never hint at today's right answer. Lines can't mention the earlier illness, because any everyday patient may say them, and `{name}` is always in the nominative.
- **Workload stays level:** on the `ECHO.booked` days the returning patient takes the booked slot of the patient named there, who waits for a free slot.
- **No label anywhere** says that a patient has been before; remembering is the player's job.
- The id ends in `~<mood>~<earlier case id>`, so `findCase`, the audit and saves rebuild the same person. `tests/echo.test.ts` checks all this.

## Same-day callers (vabad ajad)

The booked queue is sized for a careful doctor. A quick one used to finish day 1 four hours early, so when the doctor gets ahead of schedule, nurse Maie calls in as many people as fit, all at once, from those who phoned that morning hoping for a free slot (`src/rules/sameDay.ts`). The desk and the simulator ask `DaySession.offerFreeSlot()` whenever the desk is free.

- **When:** at most `SAME_DAY.waiting` (1) person left in the waiting room (walk-ins still due count), and enough consulting time left for everyone waiting plus each newcomer at the doctor's own pace today: minutes so far per patient seen × `margin` (1.2), at least `minutes` (45) each. On inbox days the open and coming messages must also fit before 16:00 (`messageMinutes`, 18 each), so a same-day caller never pushes the inbox into overtime. Up to `max` (6) a day; none on Calm pace or on a short day (day 30).
- **Standby patients** (`src/content/standby.ts`): authored side patients with an ordinary problem who have no fixed time. Maie calls them in first, before the generated callers, on Calm too. Unseen, they cost nothing and don't come back. Never put a story character, a flag, an emergency or pneumonia there (`tests/standby.test.ts`). A day with fewer than `MIN_BOOKED` other visits books them as usual. Patients whose illness has a treatment guide are booked where possible, so that a careful player meets them too. A standby patient may carry hearing evidence only if a booked patient has the same document.
- **Reserve patients** (`reserve` in a day file): finished patients taken out of the game to make room, such as ordinary sick notes. They keep their texts in both languages. To bring one back, move the case into `patients`; a REFUSE case also needs its reason in `src/content/refusals.ts`.
- **Who:** routine sick-note visits that the save's seed assembles from parts (`src/content/sameDay.ts`, text in `src/i18n/{et,en}/content/sameDay.ts` and `nurse.ts`, keys `vaba.*`). About half are APPROVE, half REFUSE. Which kinds call depends on nurse Maie (`fillerModeOn`, see "Nurse Maie's own appointments"); the key's prefix says which mix it came from, so an id always rebuilds the same person:
  - `koik` (days 1–3, no prefix): half genuinely ill with a cough (APPROVE, „Viirusnakkus": fever or a red throat without coating, clear lungs, so never strep), a quarter asking for a sick note in a relative's name (REFUSE: half say so, half don't and the papers show it), a quarter with a reason that isn't illness (REFUSE).
  - `maie` (`m.`, Maie at work): a third ill people she sends on (`edasi`; those she examined bring her record), a sixth back from hospital with a discharge letter that is still valid (`jarg`, APPROVE), a sixth whose letter has expired (`jargvale`, REFUSE), a sixth relative's name, a sixth no illness. Letters start on day 5 with rule `d5.rules.5`.
  - `maieta` (`p.`, Maie sick or gone): three in five are ordinary colds who ask where she is.
- **Names** come from `FILLER_NAMES` (as many women as men): first names and surnames used nowhere else in the content (`tests/sameDay.test.ts` checks). Within a game nobody comes twice.
- **No repeats:** the seed decides which kind of visit each free slot gets; among a dozen candidates of that kind (up to 40 if a line would repeat) `sameDayPool` takes the one who repeats least: never a line another caller says that day, then lines heard in the last three days, first names, surnames, follow-up answers and thank-yous. Every part of a visit is picked separately. So keep enough variants of each opening line for six callers in one day (`tests/sameDay.test.ts`).
- **Faces and voices** are random: paleness doesn't depend on being ill, and the mood is the default, so neither gives away the check. Follow-up questions follow from what they said and rotate, so the helpful one isn't always first.
- **Left waiting** at the end of the day: Maie finds them a later time, with no citation, no rebooking and no list loss (they were never promised today). Rescheduling one from the waiting room is also free. The evening sums up the callers in one line (seen, left waiting, or both), so the log never says "ahead of schedule" and "couldn't be seen" side by side.
- The id (`vaba-<day>-<key>`) rebuilds the same person, so `findCase` and the audit find them. Adding a text variant: add the key in both languages and raise the count in `FILLER_VARIANTS`; the test fails if a key is never used. The layout check walks the longest variant of each opening line on day 22 (`fillerSamples`).

## Money: no visit fees

An Estonian family doctor isn't paid per visit, and patients don't pay for a visit to their own doctor (a home visit is at most 5 €). Tervisekassa pays every month: capitation for each patient on the list (age-weighted in reality), a base fee, the uuringufond, a distance allowance for remote practices, a quality-system bonus, and fees for a few separately billed services such as brief tobacco and alcohol counselling (Tervisekassa's family doctor funding guide 2026, Riigikontroll 2026, terviseportaal „Teenustasud ja omaosalus"; checked December 2026). In the game, in `src/rules/economy.ts`:

- **Every evening:** capitation (`CAPITATION_PER_PATIENT` × list) and the base fee (`BASE_FEE`). Seeing more patients pays nothing extra; keeping the list does.
- **Separately billed services:** lifestyle counselling (`COUNSEL_FEE`). Health certificates use `onCorrect: { money }`.
- **Quality bonus:** on the last working day of each month (days 10 and 30) the evening ledger has `qualityBonus(s.month)`: up to `QUALITY.max` by the share of right decisions that month (nothing below `QUALITY.minShare`), plus `perPrevention` for every vaccination and convinced counselling, minus `perViolation` for every waiting-time violation. `s.month` resets at the new month. The real bonus is yearly; the game makes it monthly so it matters.
- **Epidemic pay:** `DayContent.epidemicPay` is a flat Tervisekassa payment on that day's ledger (days 21–25: 40 €, 26–30: 25 €). This is invented.

## Waiting times and new times

Tervisekassa's rule (terviseportaal „Arstiabi ooteajad", Tervisekassa's waiting-list review; checked December 2026): an acute problem is seen the same day, anything else within five working days. Tervisekassa's trusted doctors check it. The rules are in `src/rules/reschedule.ts`.

- **Acute or not:** `isAcute` decides from the case: a sick note, a measured fever (`exam.kraadiklaas` shows 37.5 °C or more: a normal reading is not urgent), an emergency (`kiirabi`), an acute diagnosis (virus, flu, pneumonia, infarction, crisis, tonsillitis, exhaustion), or a date in the papers or digilugu from the last 10 days (the 30-day opioid rule, the 48-hour flu rule: the right answer would change tomorrow). A walk-in's `sameDay` decides for walk-ins. Set `acute: true | false` on a case when the guess is wrong (worried patients who want an ambulance, a child with a fever who wants antibiotics; `true` for a bladder infection, shingles, a bite or tarry stools without a fever), and always when a recent date is the only reason: `tests/content-checks.test.ts` fails until the case says so. `tests/reschedule.test.ts` checks the rules.
- **At 16:00:** non-acute patients still waiting get a new time from Maie and come first thing the next working day, with the same case. A sick note's start date moves to the new day. Acute patients left unseen: a citation, `UNSEEN_PENALTY` on the list and a violation.
- **Waiting room list (from day 8):** the 🪑 button lists who is waiting. Maie can give anyone a new time (`COST.triage`). For an acute patient that is a citation, `UNSEEN_PENALTY` and a violation.
- **Patience:** the first new time is free; each further one costs `POSTPONE_PENALTY`. Past `MAX_WAIT_DAYS` working days the patient leaves the list and complains (`WAITED_TOO_LONG`), a violation. The same happens to a held-back visit when that person's next visit (or message) is due today, so a recurring character never comes twice in one day.
- A case that can wait may come a day later than written. Don't make its story depend on the exact day, and keep dates in its papers more than 10 days back (or mark it `acute`).
- `npm run sim` has a careful player who reschedules when behind: used to save acute patients it helps (more money, a bigger list); used too eagerly, the backlog that comes back every morning sinks the player.

## Flu vaccine shortage

From day 12 (`VACCINE_FROM_DAY` in `src/rules/vaccine.ts`) the free flu vaccine for risk groups (60 or older, pregnant, a child up to 7, or an illness on the national list such as COPD, cancer or treatment that weakens the immune system; diabetes and ordinary asthma are not on the 18–59 list) comes in short, late batches. It follows the real 2026/27 season (ERR, Postimees, Ravimiamet via mu.ee; checked December 2026): the delivery was late and came in parts (October, mid-November, January, about 40% of it in January); in December risk-group stock ran out in many centres; on 10 December a special delivery of about 18,000 doses arrived in foreign-language packaging. The game moves these dates, and MegaApteek buying up the pharmacies' stock is invented.

- The top bar shows the doses in the cabinet (`GameState.vaccines`). A day delivers `vaccineDelivery` doses in the morning (days 12, 16 and 22). The waiting list (`vaccineWaiting`) is served first, and Maie says so.
- A case asking for the free vaccine has `vaccine: true`. KINNITA uses a dose. Given to someone not eligible it is wrong and the dose is wasted.
- **Waiting has a price** (`WAIT_FLU` in `src/rules/vaccine.ts`): on a delivery morning, the first person on the waiting list without a story flag (arc characters have their own vaccine story) caught the flu overnight. They go to hospital, leave the list, and the family moves to MegaKliinik (list −10). Maie says so before the delivery line. It happens once per game (`GameState.vaccineSick`); with the current days it's Ilse Varik (day 15) for a player who didn't buy.
- **MegaApteek's doses (day 14 call):** doses from a call (`effects.vaccines`) go straight to the waiting list (`serveWaiting`, `DaySession.courierServed`), and Maie says how many she called in. So buying is a real dilemma: €100 and a hearing attack (`vaktsiin_megalt`) against someone on the waiting list ending up in hospital.
- **Empty cabinet:** `vaccineCase` makes KEELDU the right stamp for an eligible patient: they go on the waiting list. KINNITA is a citation. The desk and the simulator both get the patient through `DaySession.next()`, so they always agree.
- **Hesitant patients** (`hesitant: { worry, options, flag }`): a risk-group patient who came for something else. The player may offer the vaccine (`COST.persuade`); the patient says what they fear and the player picks one of three replies. Exactly one is `veendunud` (it answers the real worry), one `arritatud` (it dismisses them; it must have effects, usually list −3 and a `<arc>_solvunud` flag) and one `neutraalne` (no effects). Put the convincing reply in different places. A convinced patient gets a dose now, or from the waiting list at the next delivery; either way `flag` is set.
- Leo, Maret and Elmar are the hesitant patients. If they aren't vaccinated they come back during the epidemic (days 21, 23, 24) with flu or pneumonia, and their fates follow.
- Day 14: MegaApteek offers 5 doses for 100 € from MegaKliinik's warehouse. Buying sets `vaktsiin_megalt` (a hearing attack); asking where they came from gives the evidence `vaktsiiniladu`, which refutes MegaKliinik's claim that it saved the vaccinations.
- `npm run sim` has players who never offer the vaccine and who buy MegaApteek's doses. `tests/vaccine.test.ts` checks the rules; `tests/content.test.ts` checks the replies.

## Lifestyle counselling

From day 10 (rule 3 and memo 3) a patient who came for something else can be counselled about smoking, alcohol, eating or exercise. It is a real family doctor service: since July 2022 Tervisekassa pays for tobacco cessation counselling, and the brief alcohol intervention (AUDIT test plus 15-minute counselling) is in the 2023 primary care guide (Tervisekassa, TAI; checked December 2026).

- It uses the same `hesitant` field as the vaccine, with `topic: 'suitsetamine' | 'alkohol' | 'toitumine' | 'liikumine'`. The desk shows a 💬 button; the doctor opens politely (`counsel.line.*`), the patient states an objection (`worry`), and the player picks one of three replies.
- The convincing reply follows motivational interviewing: it asks permission, asks the patient's own reasons, normalises failed attempts and agrees one small step the patient chooses. The irritating one lectures, scares, orders or threatens to tell a parent (list −3). The neutral one is an empty phrase („Suitsetamine on kahjulik, te teate ise").
- Counselling takes `COST.counsel` and earns `COUNSEL_FEE` (5 €, less than the real fee to keep balance) whatever the outcome. A convinced patient sets `flag`, and an evening note (`FLAG_NOTES`, `flagNote.*`) shows how they are doing. If the note says time has passed („kolm päeva"), list the flag in `NEXT_DAY_NOTES`.
- The counselling is never what the stamp depends on: decide the case by the usual rules.
- Cases: Urve (smoking, day 10), Allan (exercise, day 11), Kalev (alcohol, day 18), Mattias, 16 (vaping, day 20), Tiia (eating; she wants Ozempic on a subsidised prescription without diabetes, day 28).

## TI-abi: AI at the desk (from day 15)

The point: AI helps a doctor who checks it, and harms someone who can't. Estonia is really planning AI in healthcare. ERR (2025–2026) reported state plans for AI in primary care, with Tervisekassa noting unresolved data questions and the family doctors' society worried about data security and who is responsible (err.ee/1609996867). It also reported AI drafting epicrises (err.ee/1609776537) and hospital speech recognition, where patients must be told when a conversation is recorded (err.ee/1610166979). The Eesti.ai programme includes AI on the family doctors' platform. Checked December 2026.

- **Tervisekassa pilot „TI-abi"** (`src/rules/ai.ts`). Introduced in the day 15 memo and rule. The desk shows a 🤖 button, which costs `COST.ai` once per patient. TI-abi reads only the papers and digilugu. It never sees, hears or measures the patient.
- **Suggestions.** A case can carry `ai: { text, stamp, diagnosis? }`, TI-abi's suggestion. `aiRight(c)` checks it against `correct` and `diagnosis`.
  - Right suggestions are routine paper cases: an early renewal, a missing referral reason.
  - Wrong ones need something only an exam or follow-up question shows. Examples: low SpO₂ behind a „viral" paper, a red flag on the ID, a MegaKliinik printout it repeats.
  - Keep right suggestions in the majority, but with enough wrong ones (now 12 right, 8 wrong) that following blindly hurts. A case without `ai` gets a neutral summary of the papers and digilugu, with no suggestion.
- **Following a wrong suggestion.** If the player asked TI-abi and stamped what it suggested while that was wrong, the session sets `ti_pimesi`. That gives an evening note and the hearing attack `tipimesi`. The stamp itself is judged by the usual rules.
- **Tanel Lindmäe** (arc `tanel`): MegaKliinik's „terviseassistent" with a 2-week course, who confirms MegaDoc TI's decisions.
  - Day 16 call: may he confirm antibiotics for a 3-year-old? Warning him (`hoiatatud`) stops the harm. Telling him to trust the machine (`usub`) is a bad fate.
  - Day 22, unless warned: Siret Ojamaa brings a MegaDoc „viral infection 94%" confirmed by Tanel, but has pneumonia (SpO₂ 90%). Her printout is evidence `tihinnang`.
  - Day 26: Tanel himself comes, burnt out. His work instructions are evidence `tiprotokoll`.
  - Day 27, if he was helped: he can testify at the hearing (witness `tanel`) against MegaKliinik's claim `ti`.
- **Simulator.** `Strategy.ai` is `'follow'` (uses every suggestion) or `'expert'` (uses only suggestions that pass their own exam). `tests/balance.test.ts` checks that an 80%-right expert survives at least as often as without AI, and a follower clearly less often.

## Computer work: PADI messages and e-konsult (from day 6)

The point: an Estonian family doctor does much of the work without the patient in the room. Some of the day is visits; the rest is at the computer answering messages, renewing prescriptions and asking specialists through e-konsultatsioon. Many patients never need to come. Sources, checked December 2026:

- Tervisekassa, „E-konsultatsiooni tüüptingimused perearstidele" and „Perearstide infotund 20.04.2023": e-konsultatsioon is a GP's question to a specialist through the health information system, in about 30 specialties. The specialist answers with advice, takes the patient over, or rejects an incomplete request. It is not for emergencies. Service code 3039, 27.46 € in 2023; a rejected request is not paid. The specialty guides (e.g. endocrinology) list the tests that must already be in the record, such as TSH and fT4 for the thyroid.
- ERR (err.ee/557123): e-konsultatsioon shortens waiting lists because the patient does not have to queue for a visit.
- Tervisekassa, PADI requirements and terviseportaal „Perearstiabi digiplatvorm säästab aega": through PADI (perearstiabi digiplatvorm) patients send messages, photos, renewal and sick-leave requests to their own practice, signed in with an ID card.
- ERR (err.ee/1608846061): patients must still be able to reach their GP by phone. Tervisekassa (2020): no medical advice by ordinary e-mail, because the sender cannot be identified.

How it works in the game:

- **Split day** (`src/rules/inbox.ts`). From `INBOX_FROM_DAY` (6), visits end at `VISITS_END` (14:00); the doors close and walk-ins stop. The rest of the day is at the computer, where the clock runs at `INBOX_CLOCK_SPEED`. A day can override this with `visitsEnd` (the epidemic, days 21–25: visits until 15:00). Day 5's memo announces it, day 6 opens it with the rules.
- **Everyday messages** (`src/content/messages.ts`, texts `kiri.*`). The save's seed tops each day up to `messagesPerDay` with renewals, medicines that aren't in the record, Tramadol before and after 30 days, relatives with valid and expired authorisations, coughs that need a visit, emergencies and e-mails asking for someone's data. Authored messages count toward the number. Seed 0 (tests) gets none. A kind may only use rules already in force on its day (`FROM`). The digilugu decides, never the text.
- **Extra messages.** A doctor who has emptied the inbox gets one more at a time (up to `EXTRA_MESSAGES` a day) while `EXTRA_MESSAGE_TIME` is left. An unopened one costs nothing; Calm has none.
- **Messages.** A case with `remote: { text, channel?, atMinute?, correct?, wrongReason?, noInvite? }` never sits in the waiting room. Without `atMinute` it is in the inbox in the morning; with it, it arrives at that game minute (Maie mentions it). The 📨 button opens one between patients; after the last patient the next-button opens them in order.
  - The answer is judged by `remote.correct` (default: the case's `correct`) and `remote.wrongReason`. There are no exam tools. A wrong answer is a citation without a fine (it doesn't count toward the daily fines).
  - Channel `padi` (default), `epost` (plain e-mail: unverified sender, so health data → KEELDU) or `ekonsult` (a specialist's reply).
  - A message needs no ID card or follow-up questions. If it has follow-ups, give it an ID card too: it may come in person.
- **Invite in** (`vastuvott`). The doctor asks the patient to come tomorrow. They return as a booked visit, using the case without `remote` (`inPersonView`), and are decided then with exams. Make it the right answer (`remote.correct: ['vastuvott']`) when only an exam can decide: a sore throat that wants antibiotics. Inviting is allowed (not a mistake) for anything not acute, but costs tomorrow's visit time. It is not allowed for an emergency or with `noInvite` (an e-mail from someone who isn't the patient).
- **Answered correctly.** Each message solved correctly at a distance gives the list `ANSWERED_REWARD`: the patient didn't have to come in and tells others. The reward is list, not money. Inviting someone in gives nothing.
- **Unanswered at the end of the day.** A message is rebooked like a waiting patient and comes in person (`UNANSWERED_PENALTY`). An emergency message left unanswered is a citation, a violation and `UNSEEN_PENALTY`.
- **Overtime.** The workday ends at 16:00. Each message opened after that adds `LATE_BURNOUT`. „Go home" leaves the rest for tomorrow.
- **E-konsult** (stamp `ekonsult`, from day 13). Right for a non-acute question to a specialist when the needed tests are in the digilugu. It costs `EKONSULT_COST` from the uuringufond (rejected: free). Missing tests → SAATEKIRI for the test first (Ines, day 16). Use `referral: 'eriarst'` and `acute: false`. The specialist's answer comes a few days later as an `ifFlag` message on the `ekonsult` channel: Eda (endocrinologist: watch and recheck), Raido (dermatologist: takes him over in 10 days).
- **Balance.** The simulator's careful player opens mid-day messages between patients and answers the rest after visits. Strategies `inbox: 'ignore'` (never reads: loses the list), `inbox: 'invite'` (invites everything: the next days overflow and the list goes) and `lateMessages: 0` (goes home at four). Content: a full day has about 4–5 booked visits, a few standby patients (see Same-day callers) and 3–5 messages; an invited patient lands on the next day, so put them before a lighter day.

## Health insurance

Someone using another person's ID card has that person's name on it too. Never make the photo the only thing that doesn't match: the card's name (`id.nimi`) differs from the application or the patient as well, as with Kadri on day 1.

ID card expiry doesn't matter to a family doctor, so it is never a reason to refuse. What matters is health insurance (ravikindlustus). From day 2, digilugu shows it in its header: „Ravikindlustus: kehtib", or in red „PUUDUB (alates …)" for a case with `uninsuredSince: 'YYYY-MM-DD'`. The header is the fact `kindlustus`, so a patient's claim can contradict it (`discrepancies`).

Working people are insured, so uninsured cases are people outside work (a closed sawmill, a builder back from Finland). From day 4 an uninsured patient gets no Tervisekassa referral (KEELDU: they can pay the specialist themselves). From day 5 an emergency still gets KIIRABI: emergency care is for everyone. `tests/content.test.ts` checks that uninsured cases only appear on days with digilugu.

## Riigikogu hearing and vote

The campaign ends with a Riigikogu committee hearing on lifting the ownership restriction, followed by the vote. It runs on the afternoon of day 30 (`HEARING_DAY` in `src/rules/hearing.ts`), before the next morning's audit: the committee sees the audit risk as it was at the end of the day, and a failed audit afterwards still overrides the vote's ending. To try it without playing the month, open the game with `?kuulamine`: it plays the hearing on the end state of the simulated "perfect, activist" player and doesn't touch the save.

- **Evidence** (`src/content/hearing/evidence.ts`): named items, each granted by a flag.
  - A MegaKliinik document becomes evidence with `megaNote(title, fields, evidenceId)`. Copying it at the desk sets `toend:<id>`. Always give the id: without it the same paper could be copied twice when the patient comes back.
  - **The key line** (`proof` on the evidence item): copying a paper opens a window with something MegaKliinik claims (`hearing.ev.<id>.claim`), and the player underlines the line of the paper that disproves it. `lines` holds the right line numbers (from 0). A paper where other lines count too overrides them with `proof` on the document (the MegaÄpp printouts with a wrong diagnosis, Raivo's form). A wrong line sets `nork:<id>`: the evidence is weak. The claim must be about MegaKliinik, never about the patient, and only the lines that really contradict it may be right. If a harmless line could be argued for, reword the claim. The desk doesn't say whether the line was right, because that could hint at the patient's papers. The evening log does.
  - **Weak evidence** refutes the claim but brings half the votes, rounded down (`weakVotes`). Against a counter-move it saves only that half. The card in the hearing says "Nõrk tõend". Evidence that isn't copied from a paper is always strong.
  - Other items come from story flags (Dr. Kuusk's call sets `kuusk_raakis`, Maie spotting Villem sets `spioon_nahtud`).
- **Allies are the witnesses** (`WITNESSES` in the same file, rules in `src/rules/allies.ts`). There is no ally counter: an ally is a named person who comes to the hearing and answers one claim. The count in the evening is `alliesOf(s).length`. Each must be earned by a kept promise or by how the player treated someone; saying yes on the phone or paying a fee is never enough on its own.
  - `steps` lists the flags that earn an ally and `needed` how many of them it takes (default 1). `lost` takes the ally away for good.
  - Leida: the evening clinic you promised her (`leida_ohtu`), and no broken promise to her. Covering her Saturday clinic on day 5 makes up for one. Selts: membership and two joint efforts. The blog's readers: two posts. Kertu: the court statement you promised (`kertu_utlus`). Maie: trust of at least `TRUST_EARLY` on day 27. Triin: answer her call on day 21 (`triin_abi`), then stand by her on day 25. Tanel: his arc.
  - `hope` is the line in the allies window (tap the count in the evening): what matters to someone the player already knows, shown until day `until`. It must not give away how a patient should be treated, so Tanel has none.
  - An evening action shows "🤝 name" (with the steps, if there are several) when it brings an ally closer (`allyStep`). The night says who joined (`newAllyNotes`).
  - A broken promise to Leida (evening clinic), Kertu or Triin sets `sona_murtud`: MegaKliinik uses it at the hearing (claim `sona`), and nothing answers it.
  - **"Your patients"** (`patsiendid`) uses `need` instead of a flag: it comes when at least `PATIENTS_NEEDED` (8) story patients ended well (`gratefulPatients`: good-tone fates from the arcs, not Mia). It answers jarjekord, maal, kvaliteet, kysitlus, kohvimasin and megavaktsiin, and `witnessReply` gives it its own narrated reply naming the patients. The card shows their faces.
- **Conditions:** cases, calls and claims take `ifFlag` and `ifNotFlag`. Use `ifNotFlag` when a later choice overrides an earlier one (e.g. a later refusal of MegaKliinik's offer, `keeldus_loobumast`, beats an earlier "I'll think about it").
- **Claims** (`src/content/hearing/index.ts`, texts in `et.ts`):
  - Each claim lists the evidence (`refutedBy`) and witnesses that answer it, and the votes it moves (`swing`). Most claims take either; strong evidence and a witness bring the same votes. Evidence can be used again, a witness speaks once.
  - Every claim that can be answered has at least two answers, and every ally answers 3 to 6 claims, at least one of them not an attack (`tests/allies.test.ts`). An ally's own words for a claim are in `WITNESS_REPLIES` (`hearing.wit.<id>.<claim>`). Without one the claim's `refuted` text is used, so that text must fit everyone and every paper left: if it names one speaker, the others need their own reply.
  - A claim that nothing can answer (`unanswerable`: `sona`, `kaalumine`, `ymbrik`) says so on its card and locks the evidence and witnesses, so nobody is spent in vain. A claim the player merely has no answer for is not marked: working that out is the player's job.
  - Attacks (`attack: true`) only come with `ifFlag` or `ifAuditRisk`. Evidence can't refute them, but a witness can take them off.
  - MegaKliinik counter-moves (`counter: true`) come last, for every player, with no condition. Unanswered they cost `swing` votes; evidence or a witness fends them off and the votes stay. Each must be answerable by both evidence and a witness, so a player who spent every witness can still use a document.
  - Presenting a wrong item keeps the claim open and costs credibility.
- **Vote** (`src/rules/vote.ts`): the weights live in `VOTE`, including `lobby` (MegaKliinik's lobbying, taken off the party-line votes before the first claim) and `donorSeats` (8 seats of the party whose main donor is the oligarch: they always vote to lift the restriction, so nobody can get more than 93 votes). The rules card, the vote bar and the final seats show them.
- **Practice record** (`recordLines` in `src/rules/vote.ts`): the desk work counts on its own, shown to the player as a step after the rules card and before the first claim.
  - List size against MegaKliinik's forecast (`VOTE.listBase`, 1150): one vote per 25 patients above or below, at most ±3.
  - Accuracy (correct decisions out of all seen): 80 % +1, 90 % +2, 95 % +3.
  - Emergencies caught (correct ambulance calls in person, not remote): +1 per 5, at most +3.
  - Prevention (vaccinations and screenings, `addPrevention`): +1 per 5, at most +2.
  - Audit risk: −1 per 25. `tallyVote` returns the lines the vote board shows, and `voteEnding` picks `piirang_jaab`, `piirang_jaab_labipolenud` or `piirang_kaob`.
- **Evening actions** that bring an ally closer, set a hearing evidence flag, or set a `VOTE_FLAGS` flag get the "🏛 Istungil loeb" tag automatically (`countsAtHearing`); a new action needs nothing extra.
- **Kertu's reminder (day 10):** a call with `ifIdle: true` rings only while `hearingIdle` is true: the doctor has not yet picked a single 🏛 evening action. `settleEvening` sets `ohtu_kuulamisele` (`CAMPAIGN_FLAG`) the first time one is picked. Allies from phone calls don't count, because the reminder is about the evenings. Nurse Maie's checkpoint summaries (days 12, 19, 25) follow later for everyone.
- **Evening actions** can require a flag (`ifFlag`) or a number of pieces of evidence (`minEvidence`). For example, sending evidence to Kertu needs her number and at least one piece of evidence.
- Every evening action has `hours` (0–3) from the evening's free time (4 h, less after overtime). Family outings and Saturday shifts take 2–3, a post, letter or call 1, money-only gestures 0. A day's actions together should take more than 4 hours when the choice matters, so the player has to pick.

`tests/content.test.ts` checks that every evidence item, witness and attack condition has a source in the content, and that every normal claim can be answered. `npm run sim` prints the vote for each simulated player. There are several ways to win: flawless desk work plus copied documents and kept promises wins narrowly without other evening actions, evenings spent on the hearing win without copied documents, and the activist (both) wins comfortably. Desk work alone loses, and so do copied documents with the wrong lines underlined. `tests/balance.test.ts` checks that the activist starts the debate below the majority and ends at or below 80, that the careful desk player with documents wins by at most 4, and loses with three wrong answers or with broken promises, and that the evening campaign wins without documents. Two flags from the last week also add votes: `artikkel_teine` (Kertu's second article, `VOTE.media2`) and `kone_valmis` (the prepared speech, `VOTE.speech`).

## Memos and rules

`briefing` in `src/rules/briefing.ts` turns a memo or handbook rule into what is true for this player. Never write a number that depends on the doctor, a purchase or the difficulty; use a placeholder:

- `{audit}`: audit limit in %; `{questions}`: "ühe lisaküsimuse" / "kaks lisaküsimust"; `{warnings}`: warnings a day before fines; `{rapid}`: minutes for a rapid test.
- The two rules about Maie's own appointments and records change while she is ill or has left.
- A rule stays in the handbook to day 30, so don't write "today", "new" or "from today" in it (day 30's own rule may), and name the diagnosis exactly as on its button.
- When a rule changes what a diagnosis chart row says, add the new row to `CHART_LATER` in `src/content/reference.ts`.
- Say what to do on both sides of a limit („alla 5%", „5–9%", „10% või üle"), and at an alarming sign (→ KIIRABI). A patient who comes back sicker after a wrong decision (`…-tagasi`) must have their sign and stamp in a rule by that day. Take the limits from the guideline in `docs/GUIDES.md`.
- Before adding an alarming sign to a rule, search the patients' words for it: someone who only needs an antibiotic says that swallowing hurts, not that they can't swallow.
- When a later rule seems to forbid what an earlier one asks for (referral to an eye doctor, day 19 and day 29), say in the later one what still applies.
- `tests/briefing.test.ts` compares the memos and rules with the game's own numbers.

## Tervisekassa audit

When the evening audit risk reaches the doctor's limit (`perksOf(s).auditAt`: 50, but 35 or 65 for two of the doctors, and 15 more with the accountant), on the next working morning an inspector visits after the newspaper and before the first patient (`src/rules/audit.ts`, scene `src/scenes/audit.ts`, texts `src/content/audit/et.ts`). In memos and rules write the limit as `{audit}` (see "Memos and rules"). To try it, open the game with `?audit`. It doesn't touch the save.

- **What's reviewed:** every decision goes into `GameState.history`. The inspector looks only at spending:
  - accepted bribes (always first)
  - ambulance calls
  - wrong sick notes or referrals

  Wrong refusals don't count. The higher the risk, the more findings (`AUDIT.depth`: 2, 3 or 4).
- **Answering:** for each finding the player either justifies it by picking the fact that supported the decision, or admits it.
  - The fact (`supportOf`) is the first exam result with a fact, then the application's reason, then a digilugu entry with a fact. The two wrong options are facts from other patients, in the same format.
  - If the automatic pick doesn't fit, set `auditTool` on the case (for example Ants: the stethoscope).
  - A bribe can only be admitted.
- **Outcome:**
  - **Fines:** admitted 30 €, bribe 40 € plus the money the gift was worth (`bribe.accept.money`, paid back), false justification 60 €.
  - **Violation points:** admitted 1, false justification 2. A bribe is 1 point the first time an audit finds one (a warning, `GameState.bribeWarned`) and 2 points after that. The licence is revoked at 4, or at 3 on a repeat audit. This replaced the old "audit risk 100 ends the game" rule.
  - **Afterwards:** risk drops to 20 and the reviewed decisions aren't audited again. Bribes the auditor didn't get to stay open for the next audit.
- **Bribes add up** (`bribeRisk`): each bribe already taken adds `AUDIT.bribeHabit` (5) to the next one's audit risk. Small thank-yous don't count. The evening gift list shows the extra. So one or two bribes can go unnoticed, three on day 6 bring an audit with a warning, and taking every bribe loses the licence at the second audit (`tests/audit.test.ts` checks this).
- **The suitcase** (Rannar, day 19) is the exception: €2,000 in cash and +100 audit risk, so the auditor always comes the next morning and the money goes back with the fine. The doctor is rich for one evening. A bribe paid in cash sets `cash: true`, so the evening says it was received, not saved.
  - **Flags:** `auditeeritud`, plus `audit_puhas` or `audit_leiti`.

## Evening lines

The evening card „Päeva sündmused" shows three things (`eventsCard` in `src/scenes/evening.ts`):

1. **The day's fixed sentence** (`dN.eveningNote`). A plain quote from Maie („Õde Maie: „…"") or the note she left on the desk is shown on yellow paper with her signature; anything else is a line in italics.
2. **Stories**, one row each: an icon and the text, with the first name in bold (`src/content/names.ts` finds it). These are the story notes, promises, hints, missed calls, evidence and what happened to patients. Write them so that the name comes early.
3. **Messages, advice and vaccines as chips** (`dayChips` in `src/rules/dayLog.ts`, texts `chip.*`), bad ones first. Admission numbers (seen, free slots, mistakes, new appointments, no-shows, not seen) are not repeated here: they are together on the evening's first page (`admissionStats`, texts `evening.admit.*`).

**Leave out what the player did themselves a moment ago:** answered calls, the coffee break, a walk-in squeezed in. **If it's only a count, make it a chip,** not a sentence. A new note about home, MegaKliinik, the press, work or evidence gets its icon in `NOTE_ICONS` (`src/rules/evening.ts`); without one it's a patient's story (🩺). Hints for dated calls must keep the ordinary patient icon: remembering the date is up to the player.

The lines are read together, so no line may contradict another line, the numbers in the ledger or what the player did (`tests/eveningLines.test.ts` plays whole games and checks).

- **The fixed sentence is always true.** It appears whatever happened that day: no patient counts, no „you saw nine patients", no time you went home. Maie isn't in it from day 17 (she may have left), and on day 14 she phones from home.
- **One line per topic.** If two things can both happen, write one sentence that covers both.
- **Log what happened, not what was planned.**
- **Notes that say time has passed** („three days", „she came in at seven") go in `NEXT_DAY_NOTES`: they appear on the next working day's evening.
- **Not „tomorrow".** The next working day can be five days away: write „järgmisel tööpäeval".
- **Maie** is quoted only when she's at work (`nurseAway`). If a line can come after she has left, write it without her: patients leave a voice message, the postman brings the news about the hearing.

## After work card

The card „Pärast tööd" puts the time, the choices, a hint and four numbers next to each other, so they may not contradict each other either (`tests/afterWork.test.ts`).

- **The hint follows the list** (`eveningPlan` in `src/rules/evening.ts`): „Kõike ei jõua" only when the hours don't fit, „pole midagi erilist ette võtta" only when there's nothing to choose or buy.
- **The hours add up:** 4 h minus every red label beside the leaving time (overtime, evening clinic) is the free time. With the evening clinic you leave work at 20:00, not at 16:00.
- **An action's hours are spent tonight.** Write what happens tonight. If the work itself is on Saturday, say what tonight's hours are for and set `saturday: true`: the night note then doesn't say the weekend was free.
- **The four counts** (evidence, allies, list, audit risk) are buttons: what a count means is in the window that opens on tap (`evening.*Help`), so it doesn't take room on the card.
- **Tags show the real effect:** burnout and audit risk can't fall below 0.
- **A promise kept by a free hour** (check `free`) needs a reminder, `promise.<id>.meelde`, and a place in `FREE_PROMISES`.
- **Maie:** once she has left, nothing for her is offered. The action texts and `inv.*.night` don't show her at work unless the action is only there while she is.

## Every flag must lead somewhere

`tests/content.test.ts` ("iga lipp, mida sisu seab, viib kuhugi") fails if a flag that content sets is never read. The flag has to be used by at least one of:
- an evening note (`FLAG_NOTES` or an arc's `notes`)
- a later case, call or evening action (`ifFlag` / `ifNotFlag`)
- a hearing claim, evidence item or witness
- an ending variant
- a fate on the end screen

If you add a flag that code reads directly (like `toendid_ajakirjanikule` in the vote), add it to the test's list.

## MegaKliinik's branch: poaching

From day 11 the branch across the street takes patients from your list every evening. A day sets `poaching` (base loss); `poachingLoss` in `src/rules/economy.ts` adds `POACH_PER_UNSEEN` per acute patient left without care, or one who left after waiting too long, and subtracts the evening-hours flag `ohtune_vastuvott` (`EVENING_HOURS_SAVE`, but it costs `EVENING_HOURS_BURNOUT` every evening) and one patient per ally (up to `ALLY_SAVE_MAX`). The night screen shows how many left. The uuringufond (`FUND`) refills when the next workday is in a new month.

## No-shows
On about one day in five (never days 1–2), one patient is called but doesn't turn up. It costs 5 minutes, and nurse Maie says why. The numbers and reasons are in `src/rules/noShow.ts`.
- Only side characters can miss: no recurring patients, flags, gifts, evidence, allies or KIIRABI cases (`canMiss`). A one-off patient whose visit matters to the story needs one of these.
- The pick depends on the game's `seed`, so reloading doesn't change it. Seed 0 (the default in tests) turns no-shows off.

## Doctors
- Six doctors, each with one strength and one weakness. Numbers: `PERKS` in `src/rules/doctors.ts`; pictures and default names: `src/content/doctor.ts`; texts: `doctor.<id>.*` in `src/i18n/{et,en}/ui.ts`. Keep the numbers in the texts equal to `PERKS` (`tests/doctors.test.ts` checks it).
- Two are open from the start. The rest unlock from endings the browser remembers (`unlockedDoctors` in `src/collection.ts`).
- The texts never give the doctor's gender. The player can change the name, so always print it through `esc()`.
- A game without `persona` (most tests) has no strengths or weaknesses: `BASE`.

## Shuffled patients (alternates)
Every day from day 2 has at least one alternate patient, so a replay meets different people. The game's `seed` picks, per day, either the original side character or one of its alternates, each equally often; seed 0, the default in tests, always plays the original day. The code is in `src/rules/alternates.ts`, the patients in `src/content/alternates/` (`early.ts`, `mid.ts`, `late.ts`, and `foreign.ts` for other languages) with texts in `src/i18n/{et,en}/content/alt*.ts`.
- An alternate sets `alternateOf` to the id of one side character of the same day and mirrors it: the same correct stamps, diagnosis, referral kind and condition, the same day's rules and only that day's tools, a similar `onWrong`. Only the person and the story change.
- Both the alternate and its original must be side characters (`canMiss`): no walk-ins, messages, flags, evidence, allies or bribes. KIIRABI only replaces KIIRABI.
- Ids are `alt<day>-<name>`, text keys `a<day>.<name>.*`. Names must not repeat any patient or arc character, and avoid a surname that a recurring family already uses. Keep men and women balanced.
- Code that needs every case a day can show (lookups, the audit's distractors, tests) uses `allCases(day)`; the session queue uses `todaysCases(day, seed)`. `tests/alternates.test.ts` checks the rules above; the per-day scene test plays every alternate.

## Nurse Maie: trust
`GameState.trust` (0–100, starts at `TRUST_START`) is hidden. All numbers are in `src/rules/maie.ts`. Never show it as a meter: it shows in her morning greeting, the biscuit by the cup and the help she offers.
- **Coffee talks** (`src/content/maie/`): once a day while the desk is free, 10 game minutes. Each talk has a `tell` and, a few days later, a `recall` part. Each part has three replies: `hea`, `neutraalne`, `halb`. The good reply is listening (or remembering the exact detail), not flattery. Vary the order. The `recall` text must not repeat the detail the player should remember.
- **Hints** (`maieHint` on a case): what she saw in the waiting room, from level 1. True, but not the check or the stamp. Do not use it together with `maieNote`, which everyone hears.
- **Help**: level 2 measures one thing a day for free, level 3 answers "Maie, what do you think?" once a day. `secondLook` derives that from the case's discrepancies, so new cases need nothing extra.
- **Losing trust**: brushing her off, bribes, acute patients left without help. Use `effects.trust` for calls and evening actions.
- Nobody has to drink coffee: a good doctor who never does still keeps her on the normal terms (`tests/maie.test.ts`).

## Kai and Mia: the bond with the family
`GameState.bond` (0–100, starts at `BOND_START`) is hidden too. All numbers are in `src/rules/family.ts` (`BOND`, `COLD`). The player sees the bond only in Kai's and Mia's faces and words on the Kodu card and in what they do.
- **Everyday life keeps it, moments build it.** A free evening and a call home add a little, but only up to `BOND.ease`. Overtime, evenings filled with work, a cold house and hunger wear it down. For everything else use `effects.bond`: about +4 to +9 for being there, −2 or −3 for an honest no, −4 or more for silence, the most for a broken promise. An evening action with `effects.bond` above 0 counts as time with the family.
- **Close** (`BOND.levels[2]`): Kai takes over the bills, weekends rest more, and Kai buys the food when money is short. **Distant** (below `KAI_CALLS`): Kai stops calling, a call home doesn't calm you and weekends rest less. **Below `BOND.levels[0]`** Kai warns first (a suitcase in the hall, and what would help) and leaves only if nothing gets better in `BOND.patience` working days. Never let them leave without that warning.
- **Kai's calls** after day 8 have `minBond: KAI_CALLS` and a `silent` line for the evening log: what the player missed because Kai didn't call. Mia calls whatever the bond is.
- **Kai isn't always warm.** An evening line that shows Kai being tender needs a second version for a distant Kai (`flagNote.<flag>.kauge`, `DayContent.eveningNoteDistant`). Leave out Kai's gender: no "he" or "she" in English.
- **The Kodu card** (`homeFaces`) shows trouble first, then today, then the bond. A new moment with Mia that can go well or badly the same day belongs in `MIA_TODAY`, and a promise to her that is settled at night in `MIA_WAITS`.
- **An evening action nobody promised** can still have a price: `missed` (night line and effects) when it wasn't done, `note` when it was. A promise tells its own story instead.
- **At the end** the last evening sets `kodu_hea`, `kodu_tavaline` or `kodu_nork` (`HOME_FLAGS`). Kai's fate depends only on that. Mia's does when the bond is close or distant; in between it is the single moment she remembers.

## Nurse Maie's own appointments
In Estonia the family nurse sees patients independently: colds, fever, stomach bugs, blood pressure checks, vaccinations, chronic-disease checks. She involves the doctor when something worries her: a fever for more than 3 days, a long cough, breathlessness, crackles. The doctor answers for the sick note. Sources: Tervisekassa „Pereõenduse tegevusjuhend" (2021) and Terviseportaal (both linked in `REAL_LIFE` from day 4). The code is in `src/rules/nurse.ts` and `src/content/nurse.ts`.

- **Days 1–3:** Maie sends everyone to the doctor so the new doctor gets to know the list. Malle, the evening notes of days 1 and 3 and the call and rule of day 4 explain how it normally works.
- **From day 4** she sees the colds herself. An ordinary cold at the doctor's desk needs a reason in its opening lines: Maie sent them on, she's fully booked, it's her vaccination day, or they wanted to see the doctor.
- **`NURSE_CASES`:** authored colds that reach the doctor only when Maie isn't at work. While she is, the evening log names them. Never a character, a flag, a walk-in or a message. Their alternates follow the original.
- **When she's away:** on day 14 (sick) her regulars Lea and Ott come to the doctor and ask for her. After she leaves for MegaKliinik, at least `NURSE_SHIFT.colds` cold a day is booked with the doctor, and the same-day callers are mostly colds.
- **What she's worth:** `NURSE_SHIFT.list` patients stay on the list for every day she holds appointments. The evening log says how many she saw (day 4, every third day, and whenever it names someone).
- **Her records in PADI** (`nurseNote`, channel `ode`, id `ode-<day>-<seed>`): from day 7, on about half the days, one message is Maie's record of a patient she saw, and the doctor approves the sick note or invites the patient in (rule `d7.rules.6`). The text never says which: the numbers in the record do. Invite: fever for more than 3 days, a cough for more than a week, crackles (an X-ray referral is also right). Trap: a high fever on day 2 is fine to approve. Catching one that needs a visit earns her trust.
  - They arrive after visits (13:40 or later) and replace a message that would have come during the day.
  - An invited patient lands on the next morning, so those come only on `INVITE_DAYS`, before a lighter day. On other days patients with evidence or an emergency would be left out (`tests/balance.test.ts` notices). None on day 13, because day 14 is her sick day. Crackles come once per game, because the X-ray costs the fund.
- **Readings on paper:** a document with `readings` lists what Maie has already measured. The doctor may measure again, but needn't; the simulator doesn't.

## Nurse Maie: MegaKliinik's offer (days 16–17)
On day 17 MegaKliinik offers Maie a job. With high trust she tells the doctor on day 16 and stays for 30 € a day; with very low trust she asks for 45 € (`effects.nurseWage`). Matching the offer always sets `maie_palk`: normally her salary rises from 25 € to 35 € a day. Letting her go, or ignoring the knock, sets `maie_lahkus`: an agency nurse costs 30 € a day, adds +2 burnout every workday and never comments on patients (`maieNote` is hidden). The agency starts the next working day: on the day itself Maie still worked, so the evening pays her (`DayResult.agencyNurse`). The amounts are `NURSE` in `src/rules/economy.ts`.

Paid services: a health certificate (the gun-licence certificate from day 18) earns 15 € through `onCorrect: { money: 15 }` when the decision is right.

## Special days (days 9, 11, 14, 18 and 25)
A day can set `twist` in its `DayContent`. Each special day changes one familiar thing at the desk; the morning memo explains it in a box (`.memo-twist`), the top bar shows a badge (icon only on crowded days), and the numbers are `TWIST` in `src/rules/twist.ts`.
- `elekter` (day 9): power cut until 12:00. The health record is down; the doctor can fetch the seated patient's paper file from the archive (6 min, once per patient, not for messages). The paper file shows the entries but not insurance. At 12:00 `advance()` sends a `power` event (even while the phone rings), the desk lights up and the record works again. Discrepancies that use record facts only count once the doctor has seen the record (`recordVisible`).
- `ode_haige` (day 14): Maie is off sick and an agency nurse covers. It reuses the agency-nurse behaviour (`nurseAway`): no nurse hints, the phone interpreter, the agency texts. Giving a waiting patient a new appointment takes twice as long (walk-in decisions and measurements take their usual time), the agency charges 20 € (its own ledger line, `agencyFee`) and the day adds +2 burnout. The sick day must stay before day 17, when Maie can leave for MegaKliinik. It is deliberately light (one message fewer than on the days around it, because Maie's patients fill the waiting room): the best simulated player finishes day 14 just before 16:00, and anything that makes the day run late costs an evening hour and tips the activist into the burned-out ending (`tests/balance.test.ts` checks that the clean win stays reachable).
- `kontroll` (day 18): a Tervisekassa inspector sits in the room. Every visit mistake costs 20 € from the first one (no free warnings) and adds +5 audit risk; a day without a single visit mistake lowers audit risk by 15. Wrong answers to messages stay warnings.
- `resident` (day 11): Ats, a trainee doctor, sits in the corner and proposes a stamp with a reason for every visitor (`src/content/resident.ts`, texts `resident.<case id>`). About half are wrong, always the way a beginner slips: trusts a clinic printout, forgets whose list the patient is on, follows the list rule when a life is at risk. His reason must sound equally sure when he is wrong and never point at the check. Drop-ins and rebooked patients get a seeded guess. Only his stamp counts, not the diagnosis. Each corrected mistake gives -2 burnout (at most three), each signed one adds +4 audit risk on top of the normal mistake. A new patient on day 11 needs a line in `RESIDENT`; `tests/dilemma.test.ts` checks it.
- `resident_tagasi` (day 25): Ats comes back. At the end of day 11 `closeTwist` sets one flag: `ats_oppis` (at least two mistakes corrected and more than twice as many as signed), `ats_pimesi` (more signed than corrected) or `ats_poolik` (the rest, also old saves). It decides which patients he is wrong about (`BACK_WRONG`: 1, 5 or all but one), how good his guesses about drop-ins are, his greeting and his fate at the end. A well-taught Ats also measures patients in the waiting room, so examinations take half the time. He must be wrong about someone even at his best, or the player could stop checking. A new patient on day 25 needs a line in `BACK` and the texts `resident.tagasi.<case id>.oige/vale`; a good wrong reason is a lesson from day 11 applied where it doesn't fit.

A new special day needs: the value in `Twist`, its rules in `session.ts`, a `twist.<id>.*` text set in both `ui.ts` files, a line in `twistText` (`src/scenes/morning.ts`) and in `TWIST_SUMMARY` (`src/report/main.ts`), and a day in `tests/layout/screens.layout.ts`.

## Christmas and New Year

Working days skip the holidays: day 8 is 23 December, day 9 is 28 December, day 10 is 29 December, day 11 is 4 January. The holidays themselves are two short films in `src/content/holidays.ts`. Each shot is a list of versions: the first whose `when(state)` holds is shown, and the last has no condition.

- To add a version: add it to the shot (with `why`, in English, for the story map), add the text `holiday.<film>.<shot>.<version>` in both languages, handle its id in `src/art/holidays.ts`, and add a row to `SEEN` in `tests/dom/holidayFilm.test.ts`. The test fails if a version has no row.
- There is no snow on Christmas Eve (the day 8 paper says so). It snows right after Christmas, so the New Year film has snow.
- The films only show what already happened. They must not change numbers or set flags.
- Two flags exist only for the films: `joulud_kodus` (day 8 evening) and `kaardid_saadetud` (day 10 evening).
- Patients on days 6–13 may mention the holidays in passing. Keep it to a few words, and never let the holiday line hide the clue.

## A hard choice every week
`src/content/dilemmas.ts` holds one dilemma per game week, delivered as a phone call marked `dilemma: true` (the window says there is no right answer). Rules:
- Three options: help one, help the other, or help both and pay for it yourself (burnout or money). None is a mistake, none is fined, and the first two cost about the same.
- Both sides are medically safe to wait: never make the player choose who gets hurt.
- Every option has a `later` text, shown in the evening two days later (`DILEMMA_LATER`). It tells what happened to both sides, so there is always something to be glad about and something to regret.
- Keep the effects small and the call short (3 minutes): the first version added a few points of burnout per week and tipped the best player into the burned-out ending. Run `tests/balance.test.ts` after any change.
- From day 17 Maie may have left, so the front desk calls instead (`from: 'laud'`).

## Viral infections and flu
- **`terve` (healthy, a simulant) is always KEELDU.** The diagnosis picker opens only after an approving stamp, and it doesn't offer `terve`: approving a healthy person is wrong whatever the diagnosis.
- **Fever never identifies the virus.** Until day 20 the only viral diagnosis is `viirus` ("Viirusnakkus"), for a cold and a flu-like fever alike. Never write "38 °C = gripp". Patients, newspapers and old digilugu entries may still say "gripp".
- **From day 21** the rapid flu test (`kiirtest`, 8 minutes) and the diagnosis `gripp` exist. `gripp` is right only after a positive test. A sick note needs no test: `viirus` is enough, and `gripp` is also accepted if the player tested and the result was positive.
- **In a case:** put `kiirtest: FLU_POSITIVE` in `exam` (from `content/reference.ts`). Without it the test is negative. Use `diagnosis: 'gripp'` only for antiviral requests; sick notes use `viirus`.
- **Antivirals** need a risk group, under 48 hours and a positive test. Two cases test this: Siim (day 23) is negative and refused; Kalju (day 25) is negative, but his wife's flu is confirmed in digilugu, so he gets the drug (day 25 rule).

## Tonsillitis (from day 16)
- The rapid strep test (`streptotest`, 8 minutes) decides between `angiin` and a virus. White patches, fever and no cough are the reason to test, not the answer.
- **In a case:** put `streptotest: STREP_POSITIVE` or `STREP_NEGATIVE` after `spaatel` whenever the throat has white patches. Positive: KINNITA with `angiin`. Negative: a sick note is KINNITA with `viirus`, an antibiotic request is KEELDU. Never ask for both in one case, because then no stamp is right.
- Positive: Tiina (16), Lisete (17), Merle (19), Kaspar (19), Mattias (20). Negative: Hugo (16, sick note) and Kristiina (17, antibiotic).
- `angiin` and `gripp` share the "needs a positive test" rule: `CONFIRMED_BY` in `src/rules/evaluate.ts`.

## Flu epidemic (days 21–25)
- **New tool:** the oximeter (`pulsoks`) gives blood oxygen. Below 92% means KIIRABI.
- **Epidemic pay:** `DayContent.epidemicPay` is a flat Tervisekassa payment that day. It shows on the evening ledger as "Tervisekassa epideemia lisatasu". Days 21–25 use 40 €, days 26–30 25 €.
- **Epidemic money for the uuringufond:** on day 23 Tervisekassa adds 180 € to the fund, which also arrives by letter if the call is missed. It covers the January X-rays. This is invented: the real fund has no such top-up.
- **Hearing:** new evidence `ylekoormus` (Triin's anonymised schedule, day 23) and `gripiplaan` (MegaKliinik's epidemic memo, day 24). The witness `triin` comes from `triin_tunnistab`, set in Triin's day 25 call. Taking MegaKliinik's cash envelope on day 24 (`kart_ymbrik`) becomes a hearing attack.

## The last week (days 26–30)
- **New diagnosis:** `kurnatus` (depression or exhaustion). The EST-Q2 questionnaire (`estq(...)` in the generator; Estonian texts call it „EEK-2", English ones EST-Q2) gives depression, anxiety and exhaustion scores. Depression 12 or more, or exhaustion 7 or more (the most it can be is 16), means KINNITA with `kurnatus`; the anxiety cut-off is 12 (ravijuhend.ee, checked December 2026); suicidal thoughts mean KIIRABI.
- **New rules, one a day:** food-handler certificates (day 27, 15 € each), drug interactions (day 28: warfarin with a painkiller, or an opioid with another opioid or a sleeping pill, means KEELDU), and specialists who take patients without a referral (day 29: psychiatrist, gynaecologist, eye doctor, dermatologist mean KEELDU). January's budget is used up, so the last week has no case where a referral is the right answer.
- **Shorter day:** `DayContent.dayLength` (minutes) overrides the 8-hour day. Day 30 is 08:00–12:00 with three patients and Raivo, and the hearing runs straight after it.
- **Epidemic fee:** stays at 4 € a correct visit until the end of January.
- **Maie:** if she left on day 17, she can come back on day 27 (`maie_tagasi`: from the next working day, for her old salary as she offers, no agency burnout). If her salary was raised, she offers to testify (`maie_tunnistab` gives the `maie` witness against the new `personal` claim).
- **Arc finales:** Urmas (day 26, post-infarct depression), Oliver (day 27, a bakery job), Endel (day 28, Tramadol on top of his buprenorphine treatment) and Raivo (day 30, on his way to Toompea). Each sets a flag that picks the arc's first fate.

## Mental health (days 26–30, 📘 Teatmik)

Players learn about real conditions and where to get help. The data is in `src/content/mentalHealth.ts`, the text in `src/i18n/et/content/mh.ts`.

- A case with `condition` shows a 📘 button after the decision, never before, because it would give the answer away. The card says what the condition is, what signs to notice and where to get help, with links to real sources and the help lines. Every condition met goes into the evening Teatmik. The ending screen shows 116 123, 116 111, 112 and peaasi.ee.
- `referral: 'vaimne'`: SAATEKIRI to a mental health nurse or psychologist. It is free (no uuringufond). Use it for anxiety and panic attacks, self-harm without suicidal thoughts, and depression when no sick leave is needed (pensioner, parent at home, pupil).
- Suicidal thoughts or psychosis → KIIRABI. Memory disorder → neurologist. Eating disorder signs → eating-disorder treatment, and no fitness certificate.
- Safe messaging: no method details, no blame, and every card points to help. Never invent a phone number or link.
- Every link must be https and on a host in `tests/mentalHealth.test.ts`. Every condition must be used by at least one case.

Sources, checked 17.12.2026 (update `CHECKED` when you recheck):

- Terviseportaal, „Spetsialistid ja abivõimalused" (https://www.terviseportaal.ee/arstiabi/vaimne-tervis/spetsialistid-ja-abivimalused). The family doctor assesses and refers to a mental health nurse, psychologist-counsellor, clinical psychologist or psychiatrist. A mental health nurse can be seen without a referral. 1220 is 24/7, in Estonian and Russian. 112 is for emergencies.
- Palun abi (https://www.palunabi.ee/): 116 123 counsellors 10–24 and chaplains 16–02 daily; 116 006 victim support 24/7 (Estonian, Russian, English).
- Peaasi.ee „Suitsiid": Eluliin 655 8088 (Estonian) and 655 5688 (Russian), daily 19–07. Topic pages for depression, anxiety, postpartum depression, eating disorders, self-harm, psychosis, addiction, burnout, loneliness and the crisis plan. Free counselling for ages 12–26 (https://peaasi.ee/noustamisteenused/).
- Lasteabi (https://www.lasteabi.ee/): 116 111, 24/7, free.
- MTÜ Elu Dementsusega (https://eludementsusega.ee/): support for people with dementia and their families.
