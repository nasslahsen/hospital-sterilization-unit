// One day of the unit, load by load: operations end, then instruments are washed, packed and sterilized.
// Same capacities and cycle times as the calculator (sizing-model.js), but with the hour of each arrival.
// Times are minutes after midnight, amounts are baskets (StU). No page code, so it can be tested.
import { THEATRES, OTHER_STU } from "./sizing-model.js";

export const DAY = {
  start: 8 * 60, theatreHours: 8, // operations are spread evenly from 08:00 to 16:00
  spread: 30,                     // each one ends up to 30 minutes early or late
  reception: 30,                  // transport, sorting and pre-washing
  washWait: 30, steamWait: 60,    // a machine starts when it is full, or when its oldest basket has waited this long
  stations: 10,                   // packing stations of the plan, all staffed
  packTray: 30,                   // minutes to check and pack a tray; two trays per basket
};
const WASHER = 9, STERILIZER = 8, TRAY = 0.5, EPS = 1e-9;

// Repeatable random numbers (mulberry32): the same day number always gives the same day.
export function random(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// The baskets of the day: [minute, amount], in order of arrival. They add up to the need of the calculator.
export function arrivals({ ops, stu }, seed = 1, day = DAY) {
  const rnd = random(seed), late = () => (rnd() * 2 - 1) * day.spread, list = [];
  const total = Math.round(THEATRES * ops);
  for (let room = 0, left = total; room < THEATRES; room++) {
    const n = Math.ceil(left / (THEATRES - room)); left -= n;
    for (let i = 1; i <= n; i++) list.push([day.start + (i * day.theatreHours * 60) / n + late(), stu * ((THEATRES * ops) / total)]);
  }
  // robotic surgery, intensive care, angiography, transplants and the others: one basket or less each time, over the day
  for (let left = OTHER_STU, i = 0; left > EPS; i++, left -= 1) list.push([day.start + ((i + 1) * day.theatreHours * 60) / Math.ceil(OTHER_STU) + late(), Math.min(1, left)]);
  return list.sort((a, b) => a[0] - b[0]);
}

// input: sliders of the calculator, plus the number of sterilizers and washers.
// stop: { kind: "sterilizer" | "washer", at: minute }, one machine of this kind stops until the next day.
export function simulateDay(input, { seed = 1, stop = null, day = DAY } = {}) {
  const events = []; // [minute, order, action], earliest first
  let order = 0, now = 0;
  const at = (t, action) => { events.push([t, order++, action]); };
  const queue = { wash: [], pack: [], steam: [] }; // lots waiting: { amount, arrived, since }
  const machines = {
    washer: Array.from({ length: input.washers }, () => ({ loads: [] })),
    sterilizer: Array.from({ length: input.sterilizers }, () => ({ loads: [] })),
  };
  const RULES = {
    washer: { queue: "wash", room: WASHER * input.fill, minutes: input.wash, wait: day.washWait, done: toPacking, lost: "wash" },
    sterilizer: { queue: "steam", room: STERILIZER * input.fill, minutes: input.steam, wait: day.steamWait, done: (lots) => done.push(...lots.map((l) => ({ ...l, sterile: now }))), lost: "pack" },
  };
  const done = [], waiting = [];
  let packing = 0;

  const trays = (lots) => lots.flatMap((l) => { const out = []; for (let left = l.amount; left > EPS; left -= TRAY) out.push({ ...l, amount: Math.min(TRAY, left) }); return out; });
  const put = (name, lots) => { queue[name].push(...lots.map((l) => ({ ...l, since: now }))); if (name !== "pack") at(now + (name === "wash" ? day.washWait : day.steamWait), () => {}); };
  function toPacking(lots) { put("pack", trays(lots)); }

  function start() {
    for (const kind of ["washer", "sterilizer"]) {
      const r = RULES[kind], q = queue[r.queue];
      for (const m of machines[kind]) {
        if (m.busy || m.stopped !== undefined || !q.length) continue;
        const ready = q.reduce((s, l) => s + l.amount, 0);
        if (ready < r.room - EPS && now - q[0].since < r.wait - EPS) break;
        const lots = [];
        for (let room = r.room; room > EPS && q.length; ) {
          const take = Math.min(room, q[0].amount);
          lots.push({ ...q[0], amount: take }); q[0].amount -= take; room -= take;
          if (q[0].amount < EPS) q.shift();
        }
        const load = { start: now, end: now + r.minutes, amount: lots.reduce((s, l) => s + l.amount, 0), lots };
        m.busy = load; m.loads.push(load);
        at(load.end, () => { if (m.busy !== load) return; m.busy = null; r.done(lots); });
      }
    }
    while (packing < day.stations && queue.pack.length) {
      const tray = queue.pack.shift(); packing++;
      at(now + day.packTray * (tray.amount / TRAY), () => { packing--; put("steam", [tray]); });
    }
  }

  const come = arrivals(input, seed, day);
  for (const [t, amount] of come) at(t + day.reception, () => put("wash", [{ amount, arrived: t }]));
  if (stop) at(stop.at, () => {
    const all = machines[stop.kind], m = all.find((x) => x.busy) ?? all[0];
    if (!m) return;
    m.stopped = now;
    if (!m.busy) return;
    // The load is lost: washed again, or packed again, because an unfinished cycle proves nothing.
    const { lots } = m.busy; m.busy.end = now; m.busy.lost = true; m.busy = null;
    if (RULES[stop.kind].lost === "pack") toPacking(lots); else put("wash", lots);
  });

  for (let guard = 0; events.length && guard < 1e5; guard++) {
    let k = 0;
    for (let i = 1; i < events.length; i++) if (events[i][0] < events[k][0] - EPS || (Math.abs(events[i][0] - events[k][0]) <= EPS && events[i][1] < events[k][1])) k = i;
    const [t, , action] = events.splice(k, 1)[0];
    now = t; action(); start();
    waiting.push([now, ...["wash", "pack", "steam"].map((n) => queue[n].reduce((s, l) => s + l.amount, 0))]);
  }

  const sterile = done.reduce((s, l) => s + l.amount, 0), need = come.reduce((s, [, a]) => s + a, 0);
  const slowest = Math.max(...done.map((l) => l.sterile - l.arrived));
  return {
    need, sterile, machines, waiting, slowest,
    end: sterile > need - 1e-6 ? Math.max(...done.map((l) => l.sterile)) : Infinity, // when the last basket is sterile
    mean: done.reduce((s, l) => s + l.amount * (l.sterile - l.arrived), 0) / sterile,
  };
}

// The same day played many times with other delays: [middle value, value that 9 days in 10 stay under].
export function manyDays(input, options = {}, days = 200) {
  const runs = Array.from({ length: days }, (_, i) => simulateDay(input, { ...options, seed: i + 1 }));
  const at = (k, p) => runs.map((r) => r[k]).sort((a, b) => a - b)[Math.ceil(p * days) - 1];
  return Object.fromEntries(["end", "slowest", "mean"].map((k) => [k, [at(k, 0.5), at(k, 0.9)]]));
}
