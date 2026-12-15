# Pausewright

Creative production · Product report · Version 0.2.0 · 15 December 2026

**Fit approved audio-description takes into dialogue gaps, showing which priority descriptions still require a pause or rewrite.**

## Who would open it

As a description editor, you have a four-second pause before the next line. A three-second description of a key competes with a two-second reaction. An approved two-second version of the key line lets both fit. Use your spotting sheet and measured takes to decide what to record again.

## Compare shorter and extended narration

If a sound effect needs more room, which shorter set of lines preserves the most editorial value? Pausewright fills each gap with the highest scoring combination and gives the extra time for each alternative in isolation. Those deficits do not reveal the next shorter combination or how much the picture must pause to carry the complete set.

Compare a shorter narration schedule with the current plan and the time needed to include every recorded event.

Select `comparison` in **Results**. Compare the current selection with the best shorter option to see how much priority you can retain while freeing time. The full set uses the shortest approved take for each recorded event. Check unrecorded events separately.

**Worked example** — In Hideout, Key B and Clock A leave 500 ms free at 10 points. Keeping all three events takes 1,500 extra ms.

## Research and comparison

* [Netflix audio description style guide](https://partnerhelp.netflixstudios.com/hc/en-us/articles/215510667-Audio-Description-Style-Guide-v2-5) — The guide prioritizes meaningful action while leaving room for dialogue, music, effects and intentional silence. A shorter schedule can serve the scene even if the longest feasible one scores higher.

* [W3C on extended audio description](https://www.w3.org/WAI/WCAG22/Understanding/extended-audio-description-prerecorded.html) — When natural gaps are insufficient, an extended presentation can interrupt playback for description. Measure that extra duration separately from unused time in the existing cut.

The W3C example adds a pause to explain a visual. The existing optimizer assumes a fixed picture. An editor needs to price both options with the same measured takes.

## Design and verification for version 0.2

Add a gap comparison showing the best tighter schedule, the current selection and the shortest version containing every recorded event. Give ordered takes, duration, points, spare or extra milliseconds and missing recordings.

Trace the duration table again with a budget one millisecond shorter than the selected recordings. This retrieves the best strictly shorter set using the same exact priorities and tie rules. Sum the shortest takes for the extended case without allocating a larger duration table. Label an empty choice explicitly and keep events lacking takes unresolved.

**Check this case** — Hideout fits Key B and Reaction A in 4,000 ms for 13 points. Key B and Clock A take 3,500 ms for 10. All three require 1,500 extra ms. Remove both Key recordings and the extended option must still mark Key as unrecorded.

A timing comparison cannot identify a meaningful silence or decide whether a freeze would interrupt the scene.

**Implementation limits** — The shorter option needs an existing selection to shorten. Unrecorded events have no estimated duration.

## Follow-up review

Each comparison now lists the selected takes in playback order with their event IDs and timing offsets.

Filter comparisonTakes by gap and option to check the timing of each line, even when a name contains an arrow or pipe.

**Regression case** — An event named Key | lock keeps its literal take name Brass → Key. The shorter plan ends at 3,500 ms and the full plan at 5,500 ms.

Offsets start at the beginning of each gap. Full plans may extend beyond it.

## Alternate example · The clock becomes more important

Raising Clock to six points puts it ahead of Reaction. Key B and Clock A now score 14 points together, with 500 ms left in the gap.

Choose **Compare examples** in the app. It sets the built-in example as a baseline, loads the alternate inputs and selects the `schedule` result. Review the changed rows. Use Undo to return to the previous input or Restore example to start over.

**Review tip** — Decimal priorities are compared using the full decimal spelling of each stored number. Equal totals favor more events, then more time left in the gap.

## Why build a separate tool

Select one of several timed human takes per event under a shared gap budget and explain the displaced alternatives.

Try that task with [microsoft/ai-audio-descriptions](https://github.com/microsoft/ai-audio-descriptions) or your existing workflow as a benchmark. Include preparation time in the comparison. The specific question is whether the resulting decision is useful enough to repeat.

The GitHub screen used two queries. [`audio description stars:>=1000`](https://github.com/search?type=repositories&q=audio+description+stars%3A%3E%3D1000) returned 2 of up to 12 leads. [`audio description in:name,description,topics stars:1..999`](https://github.com/search?type=repositories&q=audio+description+in%3Aname%2Cdescription%2Ctopics+stars%3A1..999) returned 5 of up to 5 leads. The counts include unrelated results and may change. The comparison project was selected separately. Similar work may exist elsewhere.

## What to bring

* **`gaps`** — Give each usable pause a unique gap, start and end in whole milliseconds on the program clock. Exclude breathing room. Gaps cannot overlap.

* **`events`** — Each unique event names one gap and carries positive priority points. Row order is speaking order within a pause.

* **`takes`** — Each unique take references an event and has positive whole milliseconds duration and a text script.

Start with one small case that you can check by hand. Keep identifiers as text where the example uses text, including leading zeroes. Use consistent units throughout a case. Replace sample tables together so that references stay meaningful. Use aliases for personal records. When possible, work on copies with sensitive columns removed.

## How the decision works

For each gap, keep the shortest approved take per event. Equal choices retain input order. For up to 100 events and a 60-second gap, use a duration table to maximize total priority, then number of events, then spare time. Place selected takes consecutively from the gap start.

## What to do with the result

The director checks schedule against picture. The alternatives table gives every take’s selection status, remaining slack and extra time required to include it while keeping other selected events. Try lowering the reaction priority or widening its assigned gap.

Keep a baseline before changing assumptions. Compare the rows affected by a single change and retain the original input with the decision. A reviewer should be able to reproduce the conclusion and point to the records behind it.

## Data reference

Input headers and cell types follow the bundled example.

* **`gaps`** — `gap` (string), `start` (number), `end` (number)

* **`events`** — `event` (string), `gap` (string), `priority` (number)

* **`takes`** — `take` (string), `event` (string), `duration` (number), `text` (string)

The counts below compare the original example with the alternate case, in that order. Columns are those observed in the two runs. Other inputs can reveal additional diagnostics.

* **`schedule`** · 2 → 2 rows. `gap`, `event`, `priority`, `take`, `startMs`, `endMs`, `text`.

* **`alternatives`** · 4 → 4 rows. `gap`, `take`, `event`, `duration`, `text`, `status`, `slackMs`, `extraMs`.

* **`pauses`** · 1 → 1 rows. `gap`, `capacity`, `slackMs`, `priority`.

* **`comparison`** · 3 → 3 rows. `gap`, `option`, `capacityMs`, `priority`, `durationMs`, `spareMs`, `extraMs`, `takeOrder`, `unrecorded`, `action`.

* **`comparisonTakes`** · 7 → 6 rows. `gap`, `option`, `position`, `event`, `take`, `offsetMs`, `durationMs`, `endOffsetMs`.

## Components and data flow

1. **Workspace.** An offline page opens with editable sample data. The table editor handles adding, duplicating and removing records. Whole-workspace JSON preserves data types and supports a repeatable handoff. Load a table from a matching CSV or paste cells copied from a spreadsheet. Use Match columns to map renamed headers, semicolon exports or tab-delimited data and skip unused columns. When pasting without a header, follow the displayed column order.
2. **Input checks.** The example defines table names, required columns and cell types. A shared validator rejects malformed records before the product rules run. The decision engine applies the domain rules above. Errors must leave the input available for correction.
3. **Calculation.** A standalone JavaScript module consumes the supplied records. It makes no calls to remote services. The same calculation powers the command line and the browser edition so the example can become an automated regression check.
4. **Review.** Output tables retain detail for inspection. Filter the rows to investigate a particular case. Select a result header to sort, reverse or reset its order. Set a baseline and review the added and removed rows before acting. An empty table may mean no matching evidence, so interpret it alongside the other results and the stated limitations.
5. **Handoff.** Save the source workspace separately from the result. JSON preserves the calculated values. A CSV supplies a single result table for a spreadsheet. Direct printing includes all result tables together, up to 10,000 rows, 60,000 cells and four million text characters. Larger cases need a file export. The plain-text and static HTML reports include every current output table with the limitations. HTML export supports up to 50,000 rows and 24 million characters of table body markup. Anyone receiving those files can read their contents.
6. **Recovery.** The browser works in memory. An explicit workspace download provides a checkpoint that survives closing the page. A file must fit within 8 MB in UTF-8. Oversized saves are blocked. Results have a separate conservative budget of 64 million UTF-16 code units for indented JSON, with a limit of eight million per value. Split calculations that exceed it. Store it privately. Edits to the working copy do not change the external source files.

## Boundaries and failure modes

A measured fit cannot judge dramatic timing, descriptive value or pauses inside speech.

## Acceptance cases

Two two-second takes fit exactly in four seconds. With just three seconds, only the higher-priority event fits. No approved take leaves the event explicitly unresolved.

Also check a malformed import, compare a repeated run with identical data and verify the saved result independently of screen formatting. Treat the cases above as a test specification. The automated test files define the checks actually run.

Product checks in `engine.test.mjs` include the following cases.

* Short version fits beside the reaction
* Priority and unavailable takes
* Prevent overlapping narration
* Equal priority favors two shorter events
* Equal decimal totals favor more events, including at a very fine scale
* A small genuine difference in total priority still outranks event count
* The best shorter take set can bring a different event back
* Missing and oversized takes do not masquerade as usable recordings
* Every tighter optimum agrees with an exhaustive subset search
* Full and shorter scores preserve fine decimal totals
* Comparison rows preserve literal event and take names and offsets past the gap

## Pilot before broader release

Compare one reel with a manual spotting pass. Measure missed priority actions and rewrites after listening.

Record setup time as well as time spent interpreting results. Ask a second person to work from the export without coaching. If the incumbent catches the same issues faster or the preparation cost exceeds the benefit, revisit the workflow before promotion. No pilot, adoption figure or future star count is implied.
