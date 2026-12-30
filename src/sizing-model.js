// The equations of the study: activity -> cycles -> machines. No page code, so they can be tested.
export const THEATRES = 10; // operating rooms counted per day; the robotic one is in OTHER_STU
export const OTHER_STU = 9.5; // robotic surgery 4, intensive care 2, angiography 1.5, bone marrow transplants 1, others 1

// ops: operations a day per room, stu: baskets per operation, fill: how full the machines are (0 to 1),
// steam and wash: minutes per cycle, hours: working hours a day.
export function sizeUnit({ ops, stu, fill, steam, wash, hours }) {
  const theatres = THEATRES * ops * stu, need = theatres + OTHER_STU;
  return { theatres, need, ...machinesFor(need, { fill, steam, wash, hours }) };
}

// A sterilizer takes 8 baskets and a washer 18 half baskets. One machine of each kind is a backup.
export function machinesFor(need, { fill, steam, wash, hours }) {
  const steamCycles = Math.ceil(need / (8 * fill)), washCycles = Math.ceil((2 * need) / (18 * fill));
  return {
    steamCycles, washCycles,
    sterilizers: Math.ceil((steamCycles * steam) / 60 / hours) + 1,
    washers: Math.ceil((washCycles * wash) / 60 / hours) + 1,
  };
}
