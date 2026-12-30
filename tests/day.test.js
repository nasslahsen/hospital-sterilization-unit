import assert from "node:assert/strict";
import test from "node:test";
import { DAY, arrivals, manyDays, simulateDay } from "../src/day-model.js";
import { sizeUnit } from "../src/sizing-model.js";

const STUDY = { ops: 4, stu: 1.5, fill: 0.8, steam: 60, wash: 40, hours: 7, sterilizers: 3, washers: 3 };
const close = (a, b, message) => assert.ok(Math.abs(a - b) < 1e-6, message ?? `${a} is not ${b}`);
const loads = (day, kind) => day.machines[kind].flatMap((m) => m.loads);
const KINDS = ["washer", "sterilizer"];
const DAYS = [null, ...KINDS.flatMap((kind) => [9, 12, 14.5, 18].map((h) => ({ kind, at: h * 60 })))];

test("the day brings the same number of baskets as the calculator", () => {
  for (let ops = 2; ops <= 6; ops += 0.5) for (const stu of [0.75, 1.5, 2.5])
    close(arrivals({ ops, stu }).reduce((s, [, a]) => s + a, 0), sizeUnit({ ...STUDY, ops, stu }).need);
});

test("every basket ends up sterile, with or without a breakdown", () => {
  for (const stop of DAYS) for (let seed = 1; seed <= 20; seed++) {
    const r = simulateDay(STUDY, { seed, stop });
    close(r.sterile, r.need);
  }
});

test("a machine never runs two loads at once, takes too much, or works after it stops", () => {
  for (const stop of DAYS) {
    const r = simulateDay(STUDY, { stop });
    for (const kind of KINDS) for (const m of r.machines[kind]) m.loads.forEach((l, i) => {
      assert.ok(l.amount <= (kind === "washer" ? 9 : 8) * STUDY.fill + 1e-6);
      if (!l.lost) close(l.end - l.start, kind === "washer" ? STUDY.wash : STUDY.steam);
      if (i) assert.ok(l.start >= m.loads[i - 1].end);
      if (m.stopped !== undefined) assert.ok(l.end <= m.stopped);
    });
    assert.equal(KINDS.flatMap((k) => r.machines[k]).filter((m) => m.stopped !== undefined).length, stop ? 1 : 0);
  }
});

test("a basket alone takes the sum of its steps", () => {
  // enough machines and people for nobody to wait
  const alone = { ...DAY, spread: 0, washWait: 0, steamWait: 0, stations: 1000 };
  const r = simulateDay({ ...STUDY, sterilizers: 50, washers: 50 }, { day: alone });
  close(r.slowest, DAY.reception + STUDY.wash + DAY.packTray + STUDY.steam);
});

test("there are never fewer cycles than in the calculator", () => {
  const r = simulateDay(STUDY), c = sizeUnit(STUDY);
  assert.ok(loads(r, "sterilizer").length >= c.steamCycles && loads(r, "washer").length >= c.washCycles);
});

test("without any sterilizer left, nothing is finished", () => {
  assert.equal(simulateDay({ ...STUDY, sterilizers: 1 }, { stop: { kind: "sterilizer", at: 0 } }).end, Infinity);
});

// What the README says about the day.
test("README: when the day ends", () => {
  const clock = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
  const end = (input, options) => clock(manyDays({ ...STUDY, ...input }, options, 100).end[0]);
  assert.equal(end(), "20:40");
  assert.equal(end({}, { stop: { kind: "sterilizer", at: 14 * 60 } }), "20:34");
  assert.equal(end({}, { stop: { kind: "washer", at: 14 * 60 } }), "20:41");
  assert.equal(end({ sterilizers: 1 }), "22:50");
  assert.equal(end({}, { day: { ...DAY, stations: 6 } }), "24:03");
  assert.equal(end({}, { day: { ...DAY, packTray: 15 } }), "20:02");
});
