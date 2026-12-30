import assert from "node:assert/strict";
import test from "node:test";
import { machinesFor, sizeUnit } from "../src/sizing-model.js";

const STUDY = { ops: 4, stu: 1.5, fill: 0.8, steam: 60, wash: 40, hours: 7 };

test("the expected activity of the study needs 69.5 baskets, 3 sterilizers and 2 washers", () => {
  const r = sizeUnit(STUDY);
  assert.equal(r.need, 69.5);
  assert.equal(r.sterilizers, 3);
  assert.equal(r.washers, 2);
});

// The table "How many machines it needs" in the README.
for (const [level, baskets, sterilizers, washers] of [["low", 35, 2, 2], ["expected", 69.5, 3, 2], ["high", 114, 4, 3]]) {
  test(`README, ${level} activity: ${baskets} baskets a day`, () => {
    const r = machinesFor(baskets, STUDY);
    assert.deepEqual([r.sterilizers, r.washers], [sterilizers, washers]);
  });
}

test("a partly filled last cycle still counts as a cycle", () => {
  assert.equal(machinesFor(8, { ...STUDY, fill: 1 }).steamCycles, 1);
  assert.equal(machinesFor(8.5, { ...STUDY, fill: 1 }).steamCycles, 2);
});

test("more operations never need fewer machines", () => {
  let last = { sterilizers: 0, washers: 0 };
  for (let ops = 2; ops <= 6; ops += 0.5) {
    const r = sizeUnit({ ...STUDY, ops });
    assert.ok(r.sterilizers >= last.sterilizers && r.washers >= last.washers);
    last = r;
  }
});
