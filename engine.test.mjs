import { test } from "node:test";
import assert from "node:assert/strict";
import { analyze, example } from "./engine.mjs";

test("Short version fits beside the reaction", () => {
  const input = structuredClone(example);
  const r = analyze(input);
  assert.deepEqual(
    r.schedule.map((s) => s.take),
    ["Key B", "Reaction A"],
  );
  assert.equal(r.schedule[1].endMs, 22000);
  assert.equal(r.alternatives[0].extraMs, 1000);
  assert.equal(r.pauses[0].priority, 13);
});

test("Priority and unavailable takes", () => {
  const input = structuredClone(example);
  input.gaps[0].end = 21000;
  input.takes.pop();
  const r = analyze(input);
  assert.deepEqual(
    r.schedule.map((s) => s.event),
    ["Key"],
  );
  assert.equal(r.alternatives.at(-1).status, "No approved take");
});

test("Prevent overlapping narration", () => {
  const input = structuredClone(example);
  input.gaps.push({ gap: "Other", start: 21000, end: 23000 });
  assert.throws(() => analyze(input), /overlap/);
});

test("Equal priority favors two shorter events", () => {
  const input = structuredClone(example);
  input.events[0].priority = 7;
  input.takes[1].duration = 3000;
  assert.deepEqual(
    analyze(input).schedule.map((s) => s.event),
    ["Reaction", "Clock"],
  );
});

test("Equal decimal totals favor more events, including at a very fine scale", () => {
  const x = structuredClone(example);
  x.takes[1].duration = 3000;
  for (const [a, b, c] of [
    [0.8, 0.7, 0.1],
    [1, 0.9999999999999999, 1e-16],
    [8e-8, 7e-8, 1e-8],
  ]) {
    x.events.forEach((e, i) => (e.priority = [a, b, c][i]));
    const result = analyze(x);
    assert.deepEqual(
      result.schedule.map((s) => s.event),
      ["Reaction", "Clock"],
    );
    assert.equal(result.pauses[0].priority, a);
    assert.equal(result.pauses[0].slackMs, 500);
  }
});
test("A small genuine difference in total priority still outranks event count", () => {
  const x = structuredClone(example);
  x.takes[1].duration = 3000;
  x.events.forEach((e, i) => (e.priority = [1, 0.9999999999999999, 9e-17][i]));
  assert.equal(analyze(x).schedule[0].event, "Key");
});

test("The best shorter take set can bring a different event back", () => {
  const [now, short, full] = analyze(example).comparison;
  assert.deepEqual(
    [now.priority, short.priority, short.spareMs, short.takeOrder, full.extraMs, full.priority],
    [13, 10, 500, "Key B → Clock A", 1500, 15],
  );
});
test("Missing and oversized takes do not masquerade as usable recordings", () => {
  const x = structuredClone(example);
  x.takes = x.takes.slice(2);
  x.gaps[0].end = 18001;
  const r = analyze(x).comparison;
  assert.equal(r.length, 2);
  assert.equal(r[0].action, "No narration");
  assert.equal(r[1].unrecorded, "Key");
  assert.equal(r[1].extraMs, 3499);
  x.events = [];
  x.takes = [];
  assert.equal(analyze(x).comparison[0].spareMs, 1);
});
test("Every tighter optimum agrees with an exhaustive subset search", () => {
  const x = structuredClone(example);
  for (let cap = 1500; cap < 6000; cap += 137) {
    x.gaps[0].end = 18000 + cap;
    const [now, short] = analyze(x).comparison;
    const scores = Array.from({ length: 8 }, (_, m) => ({
      d: (m & 1 ? 2000 : 0) + (m & 2 ? 2000 : 0) + (m & 4 ? 1500 : 0),
      p: (m & 1 ? 8 : 0) + (m & 2 ? 5 : 0) + (m & 4 ? 2 : 0),
    }));
    assert.equal(short.priority, Math.max(...scores.filter((s) => s.d < now.durationMs).map((s) => s.p)));
  }
});
test("Full and shorter scores preserve fine decimal totals", () => {
  const x = structuredClone(example);
  x.events.forEach((e, i) => (e.priority = [1, 0.9999999999999999, 1e-16][i]));
  const [now, short, full] = analyze(x).comparison;
  assert.equal(short.takeOrder, "Key B → Clock A");
  assert.equal(now.priority, 2);
  assert.equal(full.priority, 2);
});

test("Comparison rows preserve literal event and take names and offsets past the gap", () => {
  const x = structuredClone(example);
  x.events[0].event = x.takes[0].event = x.takes[1].event = "Key | lock";
  x.takes[1].take = "Brass → Key";
  const r = analyze(x).comparisonTakes;
  assert.deepEqual(
    r
      .filter((t) => t.option === "Best shorter")
      .map((t) => [t.position, t.event, t.take, t.offsetMs, t.endOffsetMs]),
    [
      [1, "Key | lock", "Brass → Key", 0, 2000],
      [2, "Clock", "Clock A", 2000, 3500],
    ],
  );
  assert.equal(r.at(-1).endOffsetMs, 5500);
  x.takes = [];
  assert.deepEqual(analyze(x).comparisonTakes, []);
});
