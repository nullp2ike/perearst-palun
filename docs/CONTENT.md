# Writing content

## Where things live

```
src/content/
  days/day01.ts … day05.ts   day settings (memo, newspaper, rules, stamps, tools)
                             + one-off patients and general phone calls
  arcs/<id>/index.ts         one recurring character: all visits, calls,
                             evening notes and end-screen fates
  arcs/<id>/et.ts            that character's Estonian text
  arcs/index.ts, arcs/et.ts  registries (add new arcs to both)
  helpers.ts                 idCard, sickNote, rxRenewal, referralRequest, megaNote, photoOf
```

`src/content/days/index.ts` builds each day: the day file's patients, with every
arc visit for that day inserted at its `slot` (queue position, 0 = first;
omitted = end of the day), plus arc calls for that day.

## Adding a one-off patient

Add a `PatientCase` to the day's `patients` and its text to
`src/i18n/et/content/d<N>.ts`. Use `t('d<N>.<name>.…')` for every visible string.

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
   Set `recurring: true` so returning visits get the „🔁 Tuttav" badge.
4. Optional: `calls` (with `day` and usually `ifFlag`), `notes` (an evening
   message shown once when a flag is set).
5. `fates`: ordered outcomes for the end screen; the first whose `when` flags are
   all set wins.
6. Put text in `et.ts` with keys `<id>.d<day>[_variant].<field>`, and register
   the arc in `arcs/index.ts` and `arcs/et.ts`.

Patients who come with someone (a child with a parent) set `companion`
(e.g. `'isa Marek'`, capitalised automatically in dialogue): lines, replies and confessions are then spoken by the
companion, except lines marked `byPatient: true`.

Looks: `age` is `laps`, `teismeline`, `noor`, `kesk` or `vana`.

## What the tests check

`tests/content.test.ts` validates every case against its day (stamps, tools,
diagnoses, ID-code checksum and sex, expired IDs), checks that every branch and
fate flag can be set by an earlier day, that same-day variants of a character
exclude each other, that arc flags carry the arc's prefix, and that recurring
characters stay gender-balanced with at least one child and one teenager.
