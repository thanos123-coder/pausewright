export const example = {
  gaps: [
    {
      gap: "Hideout",
      start: 18000,
      end: 22000,
    },
  ],
  events: [
    {
      event: "Key",
      gap: "Hideout",
      priority: 8,
    },
    {
      event: "Reaction",
      gap: "Hideout",
      priority: 5,
    },
    {
      event: "Clock",
      gap: "Hideout",
      priority: 2,
    },
  ],
  takes: [
    {
      take: "Key A",
      event: "Key",
      duration: 3000,
      text: "A brass key turns in the lock.",
    },
    {
      take: "Key B",
      event: "Key",
      duration: 2000,
      text: "The key turns.",
    },
    {
      take: "Reaction A",
      event: "Reaction",
      duration: 2000,
      text: "Jo flinches.",
    },
    {
      take: "Clock A",
      event: "Clock",
      duration: 1500,
      text: "Midnight.",
    },
  ],
};

function check(ok, message) {
  if (!ok) throw new Error(message);
}

function ids(rows, key) {
  const map = new Map();
  for (const row of rows) {
    fields(row, key);
    check(!map.has(row[key]), "Duplicate " + key + " " + row[key]);
    map.set(row[key], row);
  }
  return map;
}

function lookup(map, key, label) {
  check(map.has(key), "Unknown " + label + " " + key);
  return map.get(key);
}

function group(rows, key) {
  const out = new Map();
  for (const row of rows) {
    const k = key(row);
    if (!out.has(k)) out.set(k, []);
    out.get(k).push(row);
  }
  return out;
}

function period(row, start = "startMs", end = "endMs") {
  whole(row[start], start);
  whole(row[end], end);
  check(row[end] > row[start], end + " must be greater than " + start);
}

function fields(row, names) {
  for (const key of names.split(" ")) check(row[key].trim().length > 0, "Enter a nonblank " + key);
}

function whole(value, label, min = 0, max = 1e12) {
  check(
    Number.isSafeInteger(value) && value >= min && value <= max,
    label + " must be a whole number between " + min + " and " + max,
  );
}

// A row of decisions per event supports tracing back the winning combination.
// Descending budgets keep each event out of its own alternatives.
function choose(rows, capacity, gap, comparison, comparisonTakes) {
  // Use the full decimal spelling of each input, including scientific notation.
  // Fast integer sums in Float64 are exact up to MAX_SAFE_INTEGER.
  let places = 0;
  for (const row of rows) {
    const [digits, exponent = "0"] = String(row.priority).split("e");
    row.places = (digits.split(".")[1]?.length ?? 0) - Number(exponent);
    row.weight = BigInt(digits.replace(".", ""));
    places = Math.max(places, row.places);
  }
  let max = 0n;
  for (const row of rows) {
    row.weight *= 10n ** BigInt(places - row.places);
    max += row.weight;
  }
  const small = max <= BigInt(Number.MAX_SAFE_INTEGER);
  if (small) for (const row of rows) row.weight = Number(row.weight);
  const points = small ? new Float64Array(capacity + 1) : Array(capacity + 1).fill(0n),
    count = new Uint8Array(capacity + 1),
    used = new Uint32Array(capacity + 1);
  const decisions = rows.map(({ weight, shortest }) => {
    const keep = new Uint8Array(capacity + 1);
    if (shortest)
      for (let t = capacity; t >= shortest.duration; t--) {
        const before = t - shortest.duration,
          p = points[before] + weight,
          n = count[before] + 1,
          ms = used[before] + shortest.duration;
        if (p > points[t] || (p === points[t] && (n > count[t] || (n === count[t] && ms < used[t])))) {
          points[t] = p;
          count[t] = n;
          used[t] = ms;
          keep[t] = 1;
        }
      }
    return keep;
  });

  function trace(budget) {
    const picked = [];
    for (let i = rows.length - 1; i >= 0; i--)
      if (decisions[i][budget]) {
        picked.push(rows[i]);
        budget -= rows[i].shortest.duration;
      }
    return picked.reverse();
  }
  const picked = trace(capacity);
  for (const row of picked) row.selected = row.shortest;
  const missing = rows.filter((r) => !r.shortest).map((r) => r.event);
  const number = (score) => Number(String(score) + "e-" + places);
  // Read smaller budgets from the same exact table. The full set can exceed it.
  function show(option, chosen) {
    const durationMs = chosen.reduce((n, r) => n + r.shortest.duration, 0);
    const score = chosen.reduce((n, r) => n + BigInt(r.weight), 0n);
    let offsetMs = 0;
    for (const [i, { event, shortest }] of chosen.entries()) {
      comparisonTakes.push({
        gap,
        option,
        position: i + 1,
        event,
        take: shortest.take,
        offsetMs,
        durationMs: shortest.duration,
        endOffsetMs: offsetMs + shortest.duration,
      });
      offsetMs += shortest.duration;
    }
    comparison.push({
      gap,
      option,
      capacityMs: capacity,
      priority: number(score),
      durationMs,
      spareMs: Math.max(0, capacity - durationMs),
      extraMs: Math.max(0, durationMs - capacity),
      takeOrder: chosen.map((r) => r.shortest.take).join(" → "),
      unrecorded: missing.join(" | "),
      action: !chosen.length
        ? "No narration"
        : durationMs > capacity
          ? "Review picture extension"
          : "Fits the original gap",
    });
  }
  show("Current", picked);
  if (used[capacity]) show("Best shorter", trace(used[capacity] - 1));
  show(
    "All recorded events",
    rows.filter((r) => r.shortest),
  );
  return { slackMs: capacity - used[capacity], total: number(points[capacity]) };
}
export function analyze(input) {
  const { gaps, events, takes } = input,
    times = ids(gaps, "gap"),
    byEvent = ids(events, "event");
  ids(takes, "take");
  const scripts = group(takes, (x) => x.event),
    assignments = group(events, (x) => x.gap);
  for (const e of events) {
    lookup(times, e.gap, "gap");
    check(
      Number.isFinite(e.priority) && e.priority > 0 && e.priority <= 1e9,
      "Priority must be positive and at most one billion",
    );
  }
  for (const t of takes) {
    lookup(byEvent, t.event, "event");
    whole(t.duration, "duration", 1);
    fields(t, "text");
  }
  const schedule = [],
    alternatives = [],
    pauses = [],
    comparison = [],
    comparisonTakes = [];
  let lastEnd = 0,
    work = 0;
  for (const g of [...gaps].sort((a, b) => a.start - b.start)) {
    period(g, "start", "end");
    const capacity = g.end - g.start;
    check(g.start >= lastEnd, "Gaps cannot overlap");
    lastEnd = g.end;
    const rows = (assignments.get(g.gap) ?? []).map((e) => {
      const options = scripts.get(e.event) ?? [];
      return {
        ...e,
        options,
        shortest: options.reduce((a, b) => (!a || a.duration > b.duration ? b : a), null),
      };
    });
    check(
      capacity <= 60000 && rows.length <= 100,
      "Use gaps of at most 60 seconds with at most 100 events each",
    );
    work += capacity * rows.length;
    check(work <= 30000000, "Split this program into smaller batches of gaps");
    if (!rows.length) {
      pauses.push({ gap: g.gap, capacity, slackMs: capacity, priority: 0 });
      comparison.push({
        gap: g.gap,
        option: "Current",
        capacityMs: capacity,
        priority: 0,
        durationMs: 0,
        spareMs: capacity,
        extraMs: 0,
        takeOrder: "",
        unrecorded: "",
        action: "No events assigned",
      });
      continue;
    }
    const { slackMs, total } = choose(rows, capacity, g.gap, comparison, comparisonTakes);
    let cursor = g.start;
    for (const { event, gap, options, selected, priority } of rows) {
      if (selected) {
        schedule.push({
          gap,
          event,
          priority,
          take: selected.take,
          startMs: cursor,
          endMs: cursor + selected.duration,
          text: selected.text,
        });
        cursor += selected.duration;
      }
      if (!options.length)
        alternatives.push({
          gap,
          event,
          take: "",
          text: "",
          duration: "",
          status: "No approved take",
          slackMs,
          extraMs: "",
        });
      for (const t of options)
        alternatives.push({
          gap,
          ...t,
          status: t === selected ? "Selected" : selected ? "Alternative" : "Deferred",
          slackMs,
          extraMs: Math.max(0, t.duration - (selected?.duration ?? 0) - slackMs),
        });
    }
    pauses.push({ gap: g.gap, capacity, slackMs, priority: total });
  }
  return { schedule, alternatives, pauses, comparison, comparisonTakes };
}
