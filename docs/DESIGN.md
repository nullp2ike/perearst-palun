# „Mis mureks?" — mängu disain ja vertikaalse lõigu plaan

## Context
A Papers Please–style desk game, in Estonian, about being a small independent family doctor (perearst). It is satire with a heart: the player handles patients under a ticking clock while a corporate clinic chain lobbies to scrap the **ownership restriction (omandipiirang)** and take over patient lists (nimistud) and Tervisekassa money. The project folder is empty (greenfield). First goal: a **5-day vertical slice** that proves the loop is fun, before writing the full ~30-day campaign.

Real-world grounding: under current law only a family doctor or a local government may own a primary-care company. Private chains publicly argue the list system is outdated and the restriction should go. Defenders say it protects doctors' independence from owners who steer patients toward their own clinics and pharmacies. **The game uses generic archetypes only, with no real people or companies.**

How lists actually change hands (Tervisekassa): a list is never sold. A vacated list (vabanenud nimistu) or a new list right goes to a public competition (konkurss) run by Tervisekassa in three rounds — documents, interview, evaluation. The interview panel has a Perearstide Selts representative, a local-government representative, a Tervisekassa specialist and the committee chair. Admission needs a family-medicine certificate and an opened practice location in the service area. A doctor leaving files a waiver (nimistust loobumise avaldus) ideally ≥6 months ahead; Tervisekassa arranges temporary substitutes (asendusnimistu, often companies) until a competition succeeds — ~10% of lists ran on substitutes in 2025. MegaKliinik's satirical strategy therefore: lobby to lift the ownership restriction, and meanwhile make lists *vacant* so its substitute doctors take them over „temporarily".

## Decisions already made
| Area | Choice |
|---|---|
| Role | Perearst behind the desk |
| Verbs | Approve or deny requests, spot lies, diagnose, triage |
| Pressures | Appointment clock, the uuringufond (test fund) and audits, personal life and money, reputation and list size |
| Tone | Dark satire with heart; medicine is absurd and simplified |
| Protagonist | Fresh resident who took a bank loan to buy a small list |
| Antagonist | **MegaKliinik AS** (clinic, pharmacy and lab chain) + **„Oligarh"** (owner of the empire and a newspaper) — generic, no real names |
| Rules | One new rule or tool per day |
| Endings | ~12–15 endings |
| Tech | Web: Vite + TypeScript, DOM/SVG, flat vector art |
| Language | Estonian only |

## Main loop

**Morning (30 s):** a newspaper front page (the Oligarch's paper, „Päevaleht Plus") + Tervisekassa/ministry memo with **today's new rule** + phone messages.

**Workday (~8–10 min of real time, game clock 08:00–16:00):**
1. Patient enters → greeting, complaint as a speech bubble.
2. Documents slide onto the desk: **ID card**, request (sick note, prescription renewal, referral, certificate), possibly a note from a chain clinic.
3. Tools (unlocked by day): **digilugu terminal**, **examination tools** (thermometer, stethoscope, blood-pressure cuff, spatula, lamp), **rulebook** (the memos).
4. **Spotting lies** (the Papers Please core): the player compares what the patient says with the papers, digilugu and exam results. There is no separate inspect mode (it took time and added clicks). After the right decision the doctor names the contradiction and the patient admits it, if the doctor saw both sides (an exam result only if that tool was used, a follow-up answer only if asked). Examples: „I can't bend down" from a patient who just picked up a phone; digilugu already has 3 sick notes this month; patient says „no fever", thermometer shows 39.
5. **Decision stamp**: APPROVE / DENY / DIAGNOSIS X / REFERRAL / AMBULANCE.
6. The game clock runs in real time (`CLOCK_SPEED`, ~4 real minutes for the day) and every action costs game minutes, so a careful visit takes 45–75 game minutes. Whoever isn't seen by 16:00 gets a new time and comes back first next day, so a slow day makes tomorrow longer. Acute patients can't wait: leaving one unseen is a violation. A doctor who gets ahead of schedule doesn't go home early: nurse Maie fills the free time with same-day callers (`src/rules/sameDay.ts`, see CONTENT.md „Same-day callers"), so a quick doctor also works until close to four. A slow doctor gets none.
7. **The phone rings** mid-appointment: MegaKliinik recruiter, partner, Tervisekassa auditor, a panicked patient. Answer (costs time) or ignore (has consequences).

**Evening (Papers Please–style ledger):**
- Income: **capitation fee** × list size + a base fee + separately billed services + the monthly quality bonus + (optional) bribes. No fee per visit, as in Estonia.
- Expenses: loan payment, rent, nurse's salary, heating, food, child's needs.
- Family status: partner, child (illness, attention), **burnout** meter.
- **Resistance board** (meta-game, see below).
- Mistakes → citations from Tervisekassa (fine/warning) like Papers Please.

## Resources and pressures
- **Raha** (money) — falls below zero → debt collector → ending.
- **Läbipõlemine** (burnout, 0–100) — overtime, ignoring family, tough cases raise it; a day off/family evening lowers it. Every free day between workdays (weekend, holidays) takes off `REST_PER_DAY_OFF` (8, in `src/rules/economy.ts`).
- **Nimistu suurus** (list size) = patient trust. Good visits keep patients; mistakes and long waits push them toward MegaKliinik's „Premium" offer. Size sets capitation income.
- **Uuringufond** (test fund) — monthly share for X-rays, MRI, lab work and e-konsultatsioon, scaled by list size; past it the practice pays part itself. Specialist referrals don't use it.
- **Auditirisk** (audit risk) — rule-bending and bribes build it up; an audit can find them.
- **Liitlased** (allies) and **tõendid** (evidence) — the resistance arc currency.

## Day-by-day rule unlocks
**Vertical slice (days 1–5):**
1. **Sick notes only.** Check the ID card (photo, name, validity date). Rule: a sick note only for an illness (not for „I'm tired"). Tutorial patients + one sympathetic rule-bender (a builder who gets fired without a note).
2. **Digilugu terminal + e-prescription renewals.** Cross-checking against history; a drug-seeker who already got a prescription from another doctor last week. **History-taking:** what the patient says has to match how they behave and what the record shows. (An ID-code gender check was dropped: real doctors don't do that.)
3. **Examination tools + diagnosis.** Drag a tool onto the patient → clue. A simplified diagnosis chart from the memo (absurd but logical). The first patient with a **MegaKliinik note** (upsold MRI for a cold) → the first piece of **evidence**.
4. **Referrals + the uuringufond.** Specialist queue 3–6 months, paid by Tervisekassa; tests come from the practice's fund, shown on screen. Dilemma: pneumonias keep coming and the fund is running out.
5. **Triage + emergency.** One patient in genuine danger amid a stream of malingerers → ambulance decision. **First phone call from MegaKliinik**: lists can't be sold, so they pay you (a „consulting fee" + buying your equipment, enough to erase the loan) to file a waiver (loobumisavaldus). The vacated list then needs a temporary substitute provider — MegaKliinik. Evening: the first resistance-board unlock.

**Full campaign outline (~30 days, written after the slice):**
- Days 6–10: Tervisekassa audit, bribe patients (smoked eel, Vana Tallinn, a „cousin" car mechanic), recurring patients come back with consequences of your past decisions.
- Days 11–18: MegaKliinik opens a branch across the street, the Oligarch's newspaper runs a smear piece, poaching of list patients, a GP association meeting.
- Day 6 onward: **computer work**. Visits end at 14:00 (15:00 in the epidemic), then the doctor answers PADI messages (renewals, photos, questions, an occasional emergency) or invites the patient in; from day 13 the **E-KONSULT** stamp asks a specialist without a waiting list. Overtime after 16:00 raises burnout (see CONTENT.md).
- Day 15 onward: the Tervisekassa **TI-abi** pilot (AI assistant): useful to a doctor who checks it, harmful to MegaKliinik's unqualified „health assistant" who confirms it blindly (see CONTENT.md).
- **Special days** break the routine once each: a power cut on day 9 (no health record until noon, paper files from the archive), Maie off sick on day 14 (agency nurse, slower rescheduling, extra cost), a trainee doctor on day 11 (proposes a stamp for every visitor, about half of them wrong), his return on day 25 (as good as you taught him) and a Tervisekassa inspector in the room on day 18 (every mistake fined at once, a clean day lowers audit risk). See CONTENT.md.
- **A hard choice every week** arrives by internal phone: three options, none wrong, no fine. The evening two days later shows what it meant for both people. See CONTENT.md.
- Days 19–25: Flu epidemic (volume), the whistleblower nurse arc, the Riigikogu committee hearing.
- Days 26–30: **Riigikogu vote** on lifting the ownership restriction — the outcome depends on allies + evidence + media + list size.

## Story and characters
- **Protagonist**: a young perearst who won the Tervisekassa konkurss for a vacated list in a small town (Lõuna-Eesti flavor). The bank loan paid for opening the practice location (premises, equipment) — an admission requirement. The old doctor, dr. Kuusk, „suddenly" filed a waiver (later: MegaKliinik paid/pressured him, then audits); MegaKliinik served the list as temporary substitute until the konkurss.
- **Nurse Maie**: a 30-year veteran, knows every villager's secrets, sardonic humor, the moral compass.
- **Partner + small child**: the family-vs-patients arc (the child gets sick on a day the waiting room is full).
- **MegaKliinik recruiter „Kristjan"**: a smiling startup-bro, KPI language, calls at the worst moments.
- **„Oligarh"**: never seen in person until the end; shows up only in the newspaper, on the phone, as a portrait in the Riigikogu.
- **Recurring patients (5–8 in the slice)**: the grandmother with a heart problem, the builder needing sick notes, a former doctor turned drug-seeker, the village gossip (spreads your reputation), the journalist (media arc), an Oligarch's spy patient.

## Trust with Nurse Maie
The doctor can get closer to Maie by having coffee with her, remembering what she said and respecting her work. Trust is hidden. It pays back in limited help (hints, one free measurement a day, one "what do you think?" a day) and an easier day 17. Coffee costs real clock time, and her help points, never decides, so hard days stay hard. Rules: docs/CONTENT.md "Nurse Maie: trust".

## Investments
The evening has one card, „Investeeri praksisesse". It lists all four purchases, also those the player can't afford yet, so there is something to save for. One purchase an evening, each with a lasting benefit and a lasting cost (see CONTENT.md). It makes money a choice instead of a score.

## Meta-game: GP resistance (evening board)
The evening card is called **Pärast tööd**. Leaving at 16:00 gives 4 free hours; every started hour of overtime takes one away (minimum 1; the first 5 minutes don't count), and the evening clinic takes 2 on Tuesdays and Thursdays (you leave work at 20:00). Each action costs 0–3 hours. When not everything fits, you choose between the fight, the family and rest. Unused hours lower burnout.
- **Allies network**: call other independent GPs; each one needs a favor (cover a shift → burnout).
- **Evidence file**: patient documents from chain clinics (upsold tests, prescriptions steered to the chain's pharmacy). They are kept in a folder.
- **Protecting the list**: a trust indicator for each patient segment.
- **Media and politics**: an interview with the journalist, a defense against the smear piece, the committee hearing (a dialogue-choice mini-game whose ammunition is your evidence).

## Intro and audio
- **Title screen** (`src/scenes/title.ts`): logo, tagline, „Jätka"/„Uus mäng" and one row of small buttons: replay the intro film, „⚙ Sätted" (settings window) and the current language (`languageButton` in `src/scenes/language.ts`), which opens the language choice. Once the player has reached an ending, the row also has „🏆 Lõpud n/9", and where the game can be installed, „📲 Paigalda". The story is told by the intro film, so the title has no story text.
- **Endings gallery** (`src/scenes/gallery.ts`, `src/collection.ts`): every ending and character fate the player has reached is remembered in the browser (`perearst-palun.collection`, kept apart from the save, so a new game keeps it). The gallery lists the nine endings (good in green, bad in red, the rest as „🔒 ???" with only "early" or "final" shown) and the 16 characters with the fates found so far, in the outcome colour, plus how many are still to discover. Fates count only from final endings, since early endings show none. The demo ending "jatkub" and games started from the tester options are not counted. The ending card says when an ending or fates are new. Fates are stored as `arc id:when flags`, so renaming a fate's `when` flags makes players lose it from the gallery.
- **Install and offline** (`src/install.ts`, `public/manifest.webmanifest`, `public/sw.js`): the game is a web app that can be added to the home screen, where it opens full screen. The service worker keeps the page, scripts, styles and fonts in the phone after the first visit, so the game also works without the internet (the page from the network when there is one, the rest from the cache, matched without `Vary`). „📲 Paigalda" on the title opens the browser's own install prompt where the browser offers one (Chrome, Android, desktop) and on iPhone and iPad explains Safari's Share → „Lisa avaekraanile". It is hidden when the game already runs from the home screen and when neither applies.
- **Link preview** (`index.html`, `public/preview.png`): the picture, title and description that chats and social media show for the game's link. The picture is 1200 × 630 px: the title card on the left, the intro film's practice on the right. The addresses in the tags must be complete, so they change if the game moves.
- **Intro film** (`src/scenes/intro.ts`, art in `src/art/intro.ts`): six animated SVG shots with captions before day 1 of a new game: moving to the small town, taking over Dr. Kuusk's practice with Maie, MegaKliinik and its Apteek, Kino and Äpp, practices across Estonia going to chains, the Riigikogu hearing on 29 January, and why this practice matters. Shots advance by themselves or on tap; "Jäta vahele" skips; the title screen can replay it.
- **Ending films** (`src/scenes/endingFilm.ts`, art in `src/art/ending.ts`): each ending plays a short film of three or four animated shots before the ending card, on the same player as the intro (`src/scenes/film.ts`: auto-advance, tap for the next shot, "Jäta vahele", "Edasi" on the last shot). A film follows the same flags as the ending text (`ENDINGS[id].variants`, same priority), so every text variant has its own shots and captions: no jam from Hilda if she died, the bribery headline after `audit_altkaemaks`, a pink sign on your own practice if you sold. The film plays once; reloading a finished game goes straight to the card, which has a "Vaata lõpufilmi" button. Captions are `endfilm.<ending>.<shot>[_variant]` in the endings dictionaries, labels inside pictures are `art.*`. Animation classes start with `en-` and run only on the visible shot. A new ending needs a film in `endingFilm()`; `tests/dom/endingFilm.test.ts` fails if an ending or a variant has none.
- **Hearing rules card** (`rulesCard` in `src/scenes/hearing.ts`): before the hearing starts the player gets the rules on one card of three sheets that swipe sideways (CSS scroll-snap, dots, ← and "Edasi →", arrow keys when the sheets have focus): 1. how the hearing works, the three ways to answer (evidence, witness, say nothing); 2. what costs votes: a wrong answer, an unanswered attack and MegaKliinik's closing counter-moves; 3. the vote: how many claims, documents and witnesses this game has and the vote numbers (seats, majority, starting votes and the lobbying taken off them, votes per refuted claim). The numbers come from `VOTE` and the player's own claims, never from the text. The first time, "Alusta kuulamist" takes the place of "Edasi →" on the last sheet, so the player has seen every sheet before starting. A "Reeglid" button in the hearing's header reopens the card; then "Tagasi kuulamisele" is always visible below the sheets. All sheets share the card's height; a sheet that does not fit scrolls on its own and the buttons stay visible.
- **Vote count in the hearing** (`renderCount` in `src/scenes/hearing.ts`): from the first claim the hearing shows how the Riigikogu vote stands: votes to keep the restriction against votes to lift it, a bar with the majority line (51) and how many votes are still missing, or that the majority is reached. The number is `tallyVote` on the answers so far: the base votes minus MegaKliinik's lobbying, allies, press, speech, folder, list size and audit risk (all known from the start), plus each refuted claim, minus each wrong document or witness (counted separately in the final breakdown) and each unanswered attack or counter-move. The hearing ends with two MegaKliinik counter-moves (pink edge, "MegaKliiniku vastukäik") that every player gets: unanswered they cost 5 votes each, so a player who spent every witness early can lose a vote that looked won. With the current weights the most active flawless player reaches the majority around claim 10 of 17 and ends near 63. After every answer the line under the reply shows the change with its reason ("+4 Ümber lükatud: „…"", "−2 Vale tõend" or "−2 Vale tunnistaja", "−5 Rünnak jäi õhku: „…""); the number bumps and the change floats up from it (no motion with reduced motion). The final vote is the same tally, so it equals the last count, and a reload mid-hearing shows the same count because `HearingSession` replays `hearingAnswers`. On desktop it is one row with the bar between the numbers; on phones the numbers and status are one line with a thin bar under it. The rules card says that the count changes after each answer. `forecastVote` (`src/rules/forecast.ts`, the tally of a flawless hearing on a given state) is only used by the story map.
- **Hearing hints in the evening** (`countsAtHearing` and `hearingOutlook` in `src/rules/forecast.ts`, shown in `src/scenes/evening.ts`): evening actions that win an ally, produce hearing evidence or a witness, or set a vote flag (`VOTE_FLAGS`: press, Kertu's second article, speech, evidence folder) carry a "🏛 Kuulamisel loeb" tag, and the hint line explains the mark. On the evenings of days 12, 19 and 25 (`HEARING_CHECKPOINTS`) nurse Maie says how the hearing looks, in words only: far (more than `HEARING_FAR` votes short), close, or majority reached. It uses `forecastVote`, the same tally a flawless hearing would give on that evening's state, so a player who skips the evening actions learns by day 12 that the hearing is slipping away, not on day 30.
- **Ending card, "Mis neist sai?"** (`swipeFates` in `src/scenes/title.ts`): the character results show one at a time in a row you swipe sideways (CSS scroll-snap, the next card peeks in from the edge). Below it are arrows, one dot per character in the colour of the outcome (green good, yellow neutral, red bad) and a counter. Arrow keys work when the row has focus. With one character there is no navigation.
- **Music and sound** (`src/audio/`): everything is synthesized with Web Audio, no audio files. `music.ts` composes each piece from a style and a seed: every day has its own melody in the style of its story phase, plus title, evening, audit, hearing and ending pieces. `sfx.ts` has the desk sounds (stamp, door, papers, phone, messages, four o'clock bell). Patients talk in a short synthesized babble (`src/audio/voice.ts`): one blip per vowel group of the line, shaped by that vowel's formants (Russian lines too), a pause at commas and full stops, a rise at a question mark and a fall at the end, at most 12 syllables a line, and the next line waits for the previous one. The voice comes from the person's name, age and sex (`voiceFor`): children high, old people with a wobble, each name a few semitones and a waveform of its own, so the same person sounds the same on every visit. The mood shifts it the way the face does (sad slower and lower, angry faster, glad higher, anxious trembling) and never shows more than the portrait. Companions get a voice from their name; phone callers too, by first name and through a narrow phone filter. Nurse Maie has her own fixed voice (the agency nurse another), and in the hearing each committee member speaks their claims and replies in their own voice (narrated lines stay silent). The babble stops when the patient leaves, the phone is put down, the day ends or the next claim comes. While anyone speaks the music drops to half (`duckMusic` in `engine.ts`, a separate gain after the music channel, so the volume sliders are untouched) and rises back after the last line; consecutive lines keep it down. At the desk the spoken lines (patients, companions, Maie) appear letter by letter at 70 characters a second (`Typewriter` in `src/typewriter.ts`), one line after the other, the voice starting with its line; the name and a paid translation show at once, a queued line stays hidden until its turn, and any tap or key shows everything immediately. Lines appear whole as before when voices are at 0 %, audio has not started yet, or the player prefers reduced motion. Music, effects and patient voices each have their own volume slider in the settings window (0–100 % in steps of 5, 0 % is off; the default is 70 %, so a player can turn a channel up as well as down; releasing the effects or voices slider plays a sample at the new volume; settings saved as on/off by older versions read as 70 % or off) ("⚙ Sätted" on the title screen, ⚙️ at the desk and in the evening, `openSettings` in `src/scenes/sound.ts`), together with large text; the choice is saved in the browser. Audio starts on the first tap, as browsers require. On iPhones the audio session is `ambient`, so the game plays along with the player's own podcast or music instead of stopping it; the silent switch then mutes the game too.
- **Saving and leaving:** the ⚙️ button on the desk and in the evening (`settingsButton` in `src/scenes/sound.ts`) opens the settings window with „💾 Salvesta ja välju" / “Save and exit”. The game also saves itself: at the start of each day, after every decision at the desk, when the page closes or goes to the background (`src/leave.ts`), and after the evening. A half-done working day is saved as the state at the start of the day plus the list of the doctor's actions (`midday`, `src/rules/midday.ts`); continuing replays them, because a day depends only on those two things. So nothing inside `DaySession` may use chance or the real clock, and a new method that changes the day must be added to `DAY_ACTIONS` (a test checks this). A patient without a decision stays at the desk: `openDay` returns the actions of that visit as `tail`, and `restore` in `desk.ts` plays them through the desk's own buttons, at once and silently, so the conversation, results, papers and phone replies are visible again (a new action with something to see needs a line there). Only a phone call picked up but not answered is not saved: it rings again. If a new game version makes the same actions lead to a different state, the day starts again from the morning.

## Endings (draft)
Victory (restriction preserved, GPs united) · Pyrrhic victory (won but burned out) · Filed the waiver for MegaKliinik's money, rich and empty · Became a MegaKliinik employee („KPI doctor") · Emigrated to Finland for triple the pay · Bankrupt/debt collector · License revoked after an audit · Bribery scandal in the newspaper · Family left · Became Minister of Health · Joined the GP association leadership · MegaKliinik buys the whole region, you're the last holdout · Secret ending: the Oligarch himself comes to your appointment as a patient.

## Technical architecture
**Stack:** Vite + TypeScript, DOM + inline SVG (flat vector suits DOM; drag & drop via pointer events), Vitest for the rules logic, localStorage saves. No framework at first (or Preact if the UI grows).

**Font:** the game ships its own copy of Inter (`src/fonts.css`, from `@fontsource-variable/inter`, OFL-1.1): Latin, extended Latin and Cyrillic. Without it every device used its own system font, text had a different width on each, and screens that fit on one phone were cut off on another. The newspaper (Georgia) and the clock and health record (monospace) still use system fonts.

**Tools on short phones:** from five tools (day 7) the tool bar would take two rows. On a phone stage up to 760 px tall the tools go into the left desk drawer instead (`TOOL_DRAWER_FROM`, container query in `src/style.css`): the drawer is a button that opens a list with each tool's time cost, a mark on tools already used for this patient and a „new" label on tools added today. The drawers get taller so they are easy to tap, and the bar's space goes to the papers. On a day with a new tool the drawer pulses and nurse Maie says where the tools are. Taller phones and desktop keep the one-tap bar.

**Large text:** the 🔠 toggle in the settings window, next to music and sound (`src/textSize.ts`, saved in the browser) puts the class `big-text` on the stage. Dialogue, the nameplate, follow-up questions, the health record and the papers get larger type (end of `src/style.css`, on short phones clamped to the screen height), and cards and pop-ups that grow to fit the screen start from `TEXT_ZOOM` (1.15) instead of 1, also on desktop, and only shrink back if they don't fit (`growToFit` in `src/ui.ts`). The stage keeps its size, so the layout stays the same. The layout checks run the main walk and every patient's papers in large text on desktop and the shortest phone.

**Layout checks:** `npm run test:layout` (`tests/layout/`) opens every screen in Chromium in seven stage shapes (desktop and six phone heights) and both languages, and fails when text or a button is clipped, spills out of its box, is partly or wholly under another element, or a scene scrolls sideways. Pop-ups that are meant to cover things (the phone health record, tester options, the hearing intro) are listed in `ALLOW` with a reason. The phone stage is always 420 wide and 680–960 tall, so only the screen's shape matters, not the device. `LAYOUT_BROWSER=webkit` runs the same checks in WebKit, the engine of every iPhone browser, and `LAYOUT_ONLY="715,909"` limits them to the shapes named. The game is published after the build, unit tests and `npm run test:smoke` (`flow.ts` only); the layout checks run alongside and report afterwards. They run Chromium in full on 6 machines and WebKit on three phone shapes on 10 (`LAYOUT_SHARD=1/10`; with the four fast jobs that is 20, GitHub's limit). Each check has a rough `cost` in seconds and goes to the machine with the least work, so split a long check into parts instead of letting it set the deploy time; The tests put the game straight into the state they check (`window.__mount` for one scene, a prepared save for transitions) and never play earlier days through the UI. `tests/layout/flow.ts` covers the moves from scene to scene in the real page (new game, day to evening to morning, audit, bankruptcy, hearing to ending, reload and continue at each point): add a short test there for every new transition. `npm run test:layout:quick` (`LAYOUT_QUICK`) skips the per-patient, claim and finding walks and most of the call walks for a faster local pass; the "Layout checks in WebKit" workflow runs every shape on a branch. The checks cannot see iOS-only behaviour such as the status bar and the home indicator. iOS 26 blurs whatever is drawn under the status bar, in Safari and from the home screen alike. From the home screen the blur also reaches about 38 px below the status bar. iOS leaves it out only when a solid `position: fixed` strip, at least 90% wide and more than 10 px tall, is on top at the page's upper edge, and then paints the status bar in the strip's colour (reported by other developers and confirmed on the user's iPhone; WebKit has no switch for it). So in the home-screen game on iPhone (`html.ios-app`) `#safe-top` is 12 px tall in the scene colour, above everything else, and `fit` in `src/main.ts` starts the stage below it. Do not add `viewport-fit=cover`: measured on an iPhone, without it the page fills the screen exactly from under the status bar (62) to the bottom (874), while with it iOS moves the page up under the status bar and cuts it off at 812. „📐 Ekraani mõõtmine" in the tester options draws a ruler and lists what the browser reports (screen and viewport sizes, safe areas, standalone, `viewport-fit` on or off), so a screenshot from the phone shows where the status bar really is.

```
doctor-please/
  index.html
  src/
    main.ts                 # boot, scene switching
    state/gameState.ts      # resources, day, flags, save/load
    rules/                  # pure logic, unit tested
      idCode.ts             # isikukood validation/parse
      rulebook.ts           # day → active rules
      evaluate.ts           # patient case + decision → correct/wrong + consequences
    content/
      days/day01.ts…day15.ts  # schedule, memo, phone calls
      patients/*.ts           # case data (docs, truth, lies, clues)
      characters.ts
      strings.et.ts           # all text in Estonian
    scenes/
      morning.ts  desk.ts  evening.ts  ending.ts
    desk/
      documents.ts  tools.ts  digilugu.ts  phone.ts  stamp.ts  clock.ts
    art/                    # SVG components (patients from parts: head/hair/clothes)
  tests/
```

**Key design principle:** patient cases are **data**, not code. A case = `{ claims, documents, hiddenTruth, clues[], correctDecision, consequences }`. The rules engine compares a decision against the active rules → mistake/citation. This lets content be written fast.

**Patient art:** modular SVG pieces (face, hair, glasses, clothes, colors) → lots of variety with little effort. Patients' clothes follow age and sex. Each of the six doctors has an outfit of their own that suits their character (`Look.outfit`, drawn in `outfitTrim`): cardigan, tracksuit top, striped shirt and scarf, emergency scrubs, suit jacket and tie, patterned jumper. Kai wears a hoodie at home.

## Vertical-slice build order
1. Vite+TS skeleton, scene system, state + save.
2. Desk scene: patient, documents, drag & drop, stamp, game clock.
3. Inspect mode (pick two facts → question/answer).
4. `idCode.ts` + rules engine + tests.
5. Digilugu terminal, examination tools, phone interruptions.
6. Evening ledger + family + resistance board stub.
7. Days 1–5 content (~30–40 patient cases, 5 memos, newspapers, phone calls).
8. Two placeholder slice endings (bankruptcy, burnout) + „to be continued".

## Verification
- `npm run test` — Vitest: ID code parsing, rules engine (each day's rules × example cases), resource arithmetic.
- `npm run dev` + browser pane: play days 1–5 start to finish; check that each day adds exactly one new rule, patients confess after the right call, phone interruptions work, evening ledger arithmetic is correct, save/load survives a reload.
- Playtest questions: is day 3 harder than day 1? Is the MegaKliinik offer on day 5 genuinely tempting given the loan pressure?
