# Pausewright

Fit approved audio-description takes into dialogue gaps, showing which priority descriptions still require a pause or rewrite.

As a description editor, you have a four-second pause before the next line. A three-second description of a key competes with a two-second reaction. An approved two-second version of the key line lets both fit. Use your spotting sheet and measured takes to decide what to record again.

## Compare shorter and extended narration

Compare a shorter narration schedule with the current plan and the time needed to include every recorded event. In Hideout, Key B and Clock A leave 500 ms free at 10 points. Keeping all three events takes 1,500 extra ms.

Each comparison now lists the selected takes in playback order with their event IDs and timing offsets.

![Pausewright offline decision workspace](preview.png)

## Try it locally

Download and extract the source. Open [index.html](index.html) directly in a modern desktop browser. The example runs immediately. It needs no account, server or package installation.

1. Choose **Set baseline** below the inputs. Change one value in the sample and press **Calculate**. Compare the rows in each result tab.
2. Use **Open JSON** for a whole case, or replace individual tables with **Import CSV**. Choose **Paste cells** for tab-separated rows copied from a spreadsheet. Use the displayed headers or uncheck the header box and keep the exact order. The arrow buttons move rows when sequence or tie-breaking matters. Export CSV headers from the selected input tab. Match the displayed column names and the example’s cell types. Boolean fields use true or false. An imported table replaces the whole active table.
3. If your headers differ, choose **Match columns**. Load a comma, tab or semicolon file. Assign each field once using the preview of the first row. Extra columns are ignored. Press **Replace table** to apply the mapping. Undo and Redo step through up to twelve edits.
4. Save a workspace before closing the page. A results download contains computed tables only. Use JSON for exact values, or filter a table and export matches as CSV. Formula-like text in CSV receives a protective apostrophe. Direct printing includes all result tables up to 10,000 rows, 60,000 cells and four million text characters. Use a file export for larger runs.

## Read the decision

Select `comparison` in Results. Compare the current selection with the best shorter option to see how much priority you can retain while freeing time. The full set uses the shortest approved take for each recorded event. Check unrecorded events separately.

Filter comparisonTakes by gap and option to check the timing of each line, even when a name contains an arrow or pipe.

The shorter option needs an existing selection to shorten. Unrecorded events have no estimated duration. Offsets start at the beginning of each gap. Full plans may extend beyond it.

Click a result header once to sort, again to reverse, and a third time to restore the calculated order. With a baseline set, use the row menu to inspect additions, removals or the previous table. CSV exports follow the selected view and include matches across all pages. **Save HTML report** writes a script-free, printable copy of the complete current results, up to 50,000 rows and 24 million characters of table body markup. Results can contain private values. Check the report before sharing.

## Compare two cases

**The clock becomes more important** — Raising Clock to six points puts it ahead of Reaction. Key B and Clock A now score 14 points together, with 500 ms left in the gap.

Choose **Compare examples** to load the second case and inspect `schedule`. The [scenario file](scenario.json) includes the changed input and expected rows. **Undo** brings your previous input back. **Start blank** clears all tables and removes the baseline. For a printable handoff choose **Save text report**. The report includes all results and limits. It can contain private information.

Decimal priorities are compared using the full decimal spelling of each stored number. Equal totals favor more events, then more time left in the gap.

## Input reference

- **`gaps`** · Give each usable pause a unique gap, start and end in whole milliseconds on the program clock. Exclude breathing room. Gaps cannot overlap.
  
  Headers — `gap`, `start`, `end`
- **`events`** · Each unique event names one gap and carries positive priority points. Row order is speaking order within a pause.
  
  Headers — `event`, `gap`, `priority`
- **`takes`** · Each unique take references an event and has positive whole milliseconds duration and a text script.
  
  Headers — `take`, `event`, `duration`, `text`

The shared reader accepts up to 20,000 rows per table and 20,000 characters per text field. Imports and saved workspaces are limited to 8,000,000 bytes in UTF-8. Use a smaller case if a save fails. Results have a separate conservative limit of 64 million UTF-16 code units of indented JSON, with up to eight million per value. Product limits may be tighter. Start from [example.json](example.json). Keep personal data outside this repository.

## Example result

- `schedule` · 2 sample rows
- `alternatives` · 4 sample rows
- `pauses` · 1 sample rows
- `comparison` · 3 sample rows
- `comparisonTakes` · 7 sample rows

First row of `comparison` from the included example

```json
{
  "gap": "Hideout",
  "option": "Current",
  "capacityMs": 4000,
  "priority": 13,
  "durationMs": 4000,
  "spareMs": 0,
  "extraMs": 0,
  "takeOrder": "Key B → Reaction A",
  "unrecorded": "",
  "action": "Fits the original gap"
}
```

The director checks schedule against picture. The alternatives table gives every take’s selection status, remaining slack and extra time required to include it while keeping other selected events. Try lowering the reaction priority or widening its assigned gap.

## Command line

Node.js 22 or newer is sufficient. There are no package dependencies.

```sh
node cli.mjs example.json
node cli.mjs --scenario --text
node cli.mjs --demo --csv comparison
node cli.mjs --scenario --compare --demo
node cli.mjs --demo --html > results.html
node cli.mjs --example > my-case.json
node cli.mjs my-case.json --replace gaps=records.csv
npm test
```

Use `node cli.mjs revised.json --compare original.json` for row differences between saved cases. The last data command expects your own matching CSV file. Substitute `-` for the workspace path to read JSON from standard input. Use `--scenario --input` for the alternate workspace. Add `--input` to save a type-checked combined input instead of the results. For an optional local command, run `npm install --global .` in a trusted, extracted copy and use `pausewright --demo`. Remove it with `npm uninstall --global pausewright`.

## Method and limits

For each gap, keep the shortest approved take per event. Equal choices retain input order. For up to 100 events and a 60-second gap, use a duration table to maximize total priority, then number of events, then spare time. Place selected takes consecutively from the gap start.

A measured fit cannot judge dramatic timing, descriptive value or pauses inside speech.

Read the [product report](REPORT.md) for examples, adjacent projects and acceptance cases. This is an early local release. Validate recommendations independently.

## Development

Edit the decision logic in engine.mjs. The workspace module handles types, CSV and result validation. The CLI and standalone page share that calculation. Regenerate index.html and example.json with `npm run build`. The tests check generated artifacts and calculation behavior.

[Contributing](CONTRIBUTING.md) · [Conduct](CODE_OF_CONDUCT.md) · [Security](SECURITY.md) · [Support](SUPPORT.md) · [MIT license](LICENSE)
