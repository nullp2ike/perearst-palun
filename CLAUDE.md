# Mis mureks?

Content rules are in `docs/CONTENT.md`, translations in `docs/I18N.md`, design in `docs/DESIGN.md`, testers' marks and their server in `docs/MARKS.md`.

## Deploy changes yourself

Pushing to `main` deploys the live game to GitHub Pages. Once a change is finished, push it to `main` without asking, but only after:

- the tests pass (`npm test`);
- the smoke test passes (`npm run test:smoke`, 10 seconds: the real page goes from scene to scene, saves and resumes);
- if it changes what players see: you have looked at the change in the browser.

Do not run the full layout check locally before pushing: the user wants to try the live version as soon as possible. The deploy workflow publishes after the build, unit and smoke tests, and runs the slow layout checks at the same time without holding up the deploy.

`npm run test:layout` opens every screen in a real browser, in several phone shapes, on desktop and in both languages, and fails on clipped, overlapping or unreachable text. It needs Chromium: `npx playwright install chromium`, or set `CHROMIUM_PATH` to a browser that is already installed. `npm run test:layout:quick` skips the every-patient, claim and finding walks and checks the calls only on desktop and the shortest phone: it takes a few minutes, so use it only for a change that is likely to break the layout. `LAYOUT_SHARD=1/2` runs half of the checks. The deploy workflow runs all of them on 16 machines (Chromium on 6; WebKit, the iPhone's engine, with three phone shapes on 10) and can find a WebKit-only problem you can't see locally: read the failed job's log and re-run only the failing check (`-t '<name>'`). To try a branch in WebKit without deploying, run the "Layout checks in WebKit" workflow on it. When you add a screen, add it to `tests/layout/screens.layout.ts`. Every phone call, every patient's papers, every hearing claim and every audit finding are checked automatically (the papers, claims and findings on desktop and the shortest phone). `LAYOUT_SHOTS=<folder>` saves a screenshot of each failing screen; `LAYOUT_PATIENTS=d18-kalev,d24-rasmus` checks only those patients. To see a call yourself, open `?paev=N&kone=K` (the K-th call of day N rings at once).

Push by fast-forward only: `git fetch origin main && git merge-base --is-ancestor origin/main HEAD && git push origin HEAD:main`. Tell the user as soon as the `deploy` job has finished, so they can try it, then keep watching until the `layout` jobs finish too. If they find a problem, fix it and push again without asking, until the whole run is green. If a job fails because of infrastructure (a lost machine, network, browser install, GitHub Pages), the "Retry deploy after infrastructure failure" workflow re-runs only the failed jobs, up to 3 attempts: wait for it. If a test, the build or a layout check fails, it is a real problem and is never retried: fix it. The one exception is inside the layout checks: when the browser itself crashes, that check runs once more in a new browser and the log shows a warning.

## Notify the user when a task finishes

When a task is finished, or you are stuck and need a decision, send a notification to the user's phone with the `PushNotification` tool (load it with ToolSearch if needed). Send it once, at the very end: for a change to the game, after the whole deploy run is green and the story map is updated. One line under 200 characters, starting with the result, e.g. "Live: the oligarch's 8 seats. All checks passed." Don't send one for a quick answer or for progress along the way. If the session doesn't have the tool, skip it.

## Keep the story map up to date

The story map is a private artifact titled "Story map", built from the game's content by `src/report/`. Update it yourself, without asking, as the last step of any task that changes what it shows. Do this once the change is pushed to `main`, so the map matches the live game.

It needs an update when a change touches:

- patients, arcs, flags, fates, calls, evening actions, days, rules or memos (`src/content/`, `src/i18n/et/`)
- the hearing, evidence, witnesses or endings
- the numbers or mechanics it lists (`src/rules/`, starting state in `src/state/gameState.ts`)
- character art or moods (`src/art/patient.ts`, `src/content/moods.ts`)
- the map itself (`src/report/`, `report.html`)

Skip it for changes the map doesn't show, such as scene layout, tests or docs.

How:

1. If you added a new mechanic, add it to `src/report/main.ts` first. The map only shows what that file reads. Include it in the same commit as the mechanic.
2. `rm -rf dist-report && npm run report`
3. Find the artifact by its title and get its current version. If someone else changed it since the last update, read it before replacing it.
4. Replace its files: `dist-report/report.html` as `index.html`, plus everything in `dist-report/assets/` as `assets/…`. Update the existing artifact, never create a second one, and leave its sharing as it is.
5. Tell the user it's updated, with the link.

If the session has no artifact tools, say that the story map is out of date.
