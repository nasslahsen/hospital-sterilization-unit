import { T } from "./text.js";
// Texts of the website. Areas, positions and sizes come from
// public/data/floor-plan.json; technical data from the manufacturers' documents.

export const PROJECT = {
  team: [
    { name: "Oumayma Nasslahsen", role: "Biomedical engineering student" },
    { name: "Frédy-Guélor Mve Oyono", role: "Biomedical engineering student" },
    { name: "Pr. Younes El Ouahabi", role: "Supervisor" },
  ],
  school: "École Supérieure Mohammed VI d’Ingénieurs en Sciences de la Santé, Rabat",
};

export const ZONES = {
  dirty: { name: "Dirty area", color: "#F7CFC9" },
  clean: { name: "Clean area", color: "#C4D7EE" },
  sterile: { name: "Sterile area", color: "#C2E0CF" },
  technical: { name: "Technical rooms", color: "#D4D4D4" },
  staff: { name: "Staff", color: "#F2EEE6" },
};

// What each room is for, and the design rule behind it.
export const ROOMS = {
  1: ["Closed trolleys arrive from the operating rooms by the dirty lift. Staff sort the instruments, check the pre-cleaning and register them in the tracking system.", "Used instruments have an entrance of their own (HBN 13)."],
  2: ["Pre-washing at the sinks, ultrasonic bath, then three washers with two doors. There is 2.31 m of free space on the clean side to empty the trays.", ""],
  3: ["Transport trolleys are washed in two pass-through 9120E washers.", ""],
  4: ["Instruments with a risk of prion contamination are treated here, with their own sink and worktop.", "A separate room for the prion procedure (SF2S guide)."],
  5: ["Endoscopes are pre-treated, then loaded into the two-door Aquadis 56 washer.", ""],
  6: ["Cleaning equipment of the dirty area.", ""],
  7: ["Medical and household waste of the dirty area, with a door straight to the outside.", "Waste never crosses another area (Moroccan decree 2-09-139)."],
  8: ["Detergents and disinfectants on spill trays, delivered from the corridor through a hatch.", "Products are delivered without entering the dirty area (HBN 13, § 4.46)."],
  9: ["Staff enter the washing room here and put on the clothing of the area. The hand basin is in the corridor, just before.", ""],
  10: ["Instruments are checked, put back in their sets, wrapped and sealed: ten stations with a tracking screen, and two rooflights for daylight.", "The air pressure is higher than in the washing room. Aisles between the stations are 2 m wide."],
  11: ["Endoscopes come out of their washer and dry in two EDS8+ cabinets.", "A washed endoscope never goes back to the dirty side (EN 16442)."],
  12: ["Clean trolleys come out of the 9120E washers and wait here.", ""],
  13: ["Clean linen for wrapping and clothing.", ""],
  14: ["Staff enter the packing room here: clothing and hand washing.", ""],
  15: ["Wraps, pouches, indicators and clean linen are unpacked, then passed to the packing room through a hatch.", ""],
  16: ["Cleaning equipment of the clean area.", ""],
  17: ["Waste of the clean and sterile areas arrives through a hatch and leaves by the corridor.", ""],
  18: ["Loads are prepared on trolleys in front of the steam sterilizers and the low-temperature sterilizer.", ""],
  19: ["Steam, water and drains of the sterilizers. There is one machine every 3.75 m, with a 2.85 m maintenance bay between two machines.", "HBN 13 asks for 7.5 m² of technical space per sterilizer. Access panels are locked."],
  20: ["Clean trolleys pass from the clean area to the sterile area.", ""],
  21: ["Staff enter the sterile area here: clothing and hand washing, 8 m².", "An airlock separates the clean and sterile areas (HBN 13: 5.5 to 8 m²)."],
  22: ["Loads come out, cool down on racks and are released once their indicators are checked.", ""],
  23: ["Sterile instruments are kept on three double rows of stainless steel shelves, with 1.5 m aisles and no window.", "Washable shelves, with a raised first level (HBN 13, § 4.156 to 4.159)."],
  24: ["Orders are prepared, placed in closed trolleys and sent to the operating rooms by the clean lift.", ""],
  25: ["Instruments put on hold after a fault or a batch recall wait here for a decision. The room is locked.", ""],
  26: ["Water treatment, compressors, air handling units on the roof, and an outside door for maintenance.", ""],
  27: ["Main switchboard and uninterruptible power supply.", ""],
  28: ["The corridor links the changing rooms to the airlocks, with an emergency exit at each end.", ""],
  29: ["Men’s changing room with toilets and shower, entered from outside.", ""],
  30: ["Women’s changing room with toilets and shower, entered from outside.", ""],
  31: ["Deliveries arrive here and are taken out of their boxes.", ""],
  32: ["Staff training on procedures and new instruments.", ""],
  33: ["Office of the unit’s manager.", ""],
  34: ["Passage to the east emergency exit of the corridor.", "The corridor is not a dead end. Moroccan decree 2-14-499: 40 m at most to a staircase, 30 m in a dead end; the longest route of the unit to an outside door is 20 m."],
  35: ["Break room with daylight.", ""],
  36: ["Administration, and archives of sterilization and qualification records.", ""],
  37: ["Quality follow-up, tracking and release records.", ""],
  38: ["Empty loading trolleys return from unloading to loading.", ""],
  39: ["Cleaning equipment of the sterile area.", ""],
};

// Main equipment. Values come from the manufacturers' documents.
export const EQUIPMENT = {
  ST: {
    name: "Steam sterilizer", model: "Getinge GSS67H-6713", quantity: "3 + 1 reserved place", rooms: [18, 19, 22],
    summary: "Eight sterilization units per cycle and two doors: loaded on the clean side, unloaded on the sterile side.",
    specs: [
      ["Chamber", "660 × 700 × 1,300 mm, 609 L, 8 StU"],
      ["Size", "900 × 1,650 × 1,980 mm"],
      ["Weight", "1,050 kg with its built-in steam generator"],
      ["Process time, instruments", "43 min empty, 49 min half full, 52 min full"],
      ["Loading height", "800 mm"],
      ["Noise", "65 dBA at most"],
    ],
    supplies: [
      ["Electricity (built-in steam generator, option G2101)", "400 V, 3 phases, 90 A, 52.5 kW at most, 10.9 kWh per full cycle"],
      ["Purified water for the generator", "15.5 L per full cycle, peak 600 L/h"],
      ["Softened water", "3 to 6 bar, 228 L per full cycle, peak 2,000 L/h"],
      ["Control air", "6 to 8 bar, peak 4 Nm³/h"],
      ["Drain", "244 L per full cycle, peak 3,000 L/h, below 70 °C, DN40"],
      ["Heat released", "3.6 kW, doors closed"],
    ],
    standards: ["EN 285", "EN ISO 17665-1", "Pressure equipment directive 2014/68/EU"],
    upkeep: "Built-in test programs (Bowie-Dick, air leak, prion). Installation, operational and performance qualification at start-up, then regular requalification (EN ISO 17665-1).",
  },
  WD: {
    name: "Washer-disinfector", model: "Getinge S-8668", quantity: "3", rooms: [2, 10],
    summary: "Washes and heat-disinfects 18 DIN trays per load, with one door on the dirty side and one on the clean side.",
    specs: [
      ["Capacity", "18 DIN 1/1 trays (480 × 250 × 50 mm)"],
      ["Chamber", "650 × 810 × 667 mm, 351 L"],
      ["Size", "1,110 × 990 × 1,960 mm"],
      ["Weight in use", "687 kg"],
      ["Noise", "57 to 62 dB"],
    ],
    supplies: [
      ["Electricity (electric heating)", "400 V, 3 phases, 50 Hz, 32.2 A, up to 7.5 kWh per load"],
      ["Cold, hot and treated water", "200 to 600 kPa, 30 L/min, 37 L per phase"],
      ["Drain", "40 L/min at 90 °C, or 70 L/min at 60 °C with cooling (asked for by the study); building drain 100 mm recommended, 50 mm at least"],
      ["Exhaust air", "250 m³/h while drying, 90 °C"],
      ["Heat released", "1.5 kW"],
    ],
    standards: ["EN ISO 15883-1 and -2", "IEC 61010"],
    upkeep: "Qualified with EN ISO 15883-1 (temperature, washing pressure, soil tests). The cycle time is not published: the study assumes 40 min.",
  },
  EW: {
    name: "Endoscope washer", model: "Getinge Aquadis 56", quantity: "1", rooms: [5, 11],
    summary: "Washes and disinfects flexible endoscopes and keyhole surgery instruments, with two doors.",
    specs: [
      ["Chamber", "555 × 618 × 667 mm, 229 L"],
      ["Capacity", "12 DIN trays"],
      ["Size", "650 × 760 × 1,950 mm"],
    ],
    supplies: [],
    standards: ["EN ISO 15883-1 and -4"],
    upkeep: "Qualified with EN ISO 15883-4. Water, steam and power needs are not published and have to be asked from the supplier.",
  },
  LT: {
    name: "Low-temperature sterilizer", model: "Getinge Poladus 150", quantity: "1", rooms: [18, 19, 22],
    summary: "Uses hydrogen peroxide vapour for instruments that cannot stand steam, such as optics and robotic arms.",
    specs: [
      ["Chamber", "475 × 421 × 769 mm, 152 L"],
      ["Size", "785 × 920 × 1,790 mm"],
      ["Weight", "386 kg"],
      ["Cycle time", "29 min (no lumen), 42 min (flexible lumen), 60 min (rigid lumen)"],
      ["Loading height", "1,008 and 1,198 mm"],
    ],
    supplies: [
      ["Energy per cycle", "680 to 1,050 Wh"],
      ["Hydrogen peroxide", "14 mL per cycle"],
    ],
    standards: ["EN ISO 22441"],
    upkeep: "Chemical and biological indicators with each load, and qualification at start-up. Connections have to be confirmed by the supplier.",
  },
  TW: {
    name: "Trolley washer", model: "Getinge 9120E", quantity: "2", rooms: [3, 12],
    summary: "Washes and disinfects transport trolleys, which come out on the clean side.",
    specs: [
      ["Chamber", "960 × 2,000 × 2,000 mm"],
      ["Trolley length", "700, 1,300 or 2,000 mm"],
      ["Space reserved", "2,500 × 2,540 mm, 2.58 m high (assumption)"],
      ["Cycle time", "up to 10 min in economy mode"],
    ],
    supplies: [],
    standards: ["EN ISO 15883-1"],
    upkeep: "Qualified with EN ISO 15883-1. Water, steam and power needs have to be asked from the supplier.",
  },
  US: {
    name: "Ultrasonic bath", model: "Elma Elmasonic MED 64 L", quantity: "1", rooms: [2],
    summary: "Loosens dirt from hinged and hollow instruments before the washer.",
    specs: [["Tank", "600 × 500 × 285 mm, 63.7 L"], ["Size", "870 × 595 × 505 mm"], ["Weight", "43.4 kg"]],
    supplies: [["Electricity", "2,960 W"]],
    standards: ["EN 61010-1"], upkeep: "Regular test of the ultrasound.",
  },
  EC: {
    name: "Endoscope drying cabinet", model: "Getinge EDS8+", quantity: "2", rooms: [11],
    summary: "Dries and stores endoscopes after their washer.",
    specs: [["Size", "702 × 805 × 1,830 mm"]], supplies: [], standards: ["EN 16442"], upkeep: "",
  },
  PK: {
    name: "Packing station", model: "Getinge 1600", quantity: "10", rooms: [10],
    summary: "Instruments are checked, put back in sets and wrapped here, with a lit magnifier, a tracking screen and a sealer.",
    specs: [["Length", "1,600 mm"], ["Height", "795 to 1,295 mm, electric"], ["Depth", "800 mm (assumption)"]],
    supplies: [["Electricity", "230 V"]], standards: ["EN ISO 11607-2 (sealer)"], upkeep: "",
  },
  SH: {
    name: "Sterile store shelving", model: "Getinge stainless steel wire", quantity: "19", rooms: [23, 25],
    summary: "Washable shelves with five levels and a raised first level.",
    specs: [["Depth", "455 mm"], ["Height", "1,895 mm, 5 levels"], ["Width", "610 to 1,830 mm"]],
    supplies: [], standards: ["HBN 13, § 4.156 to 4.159", "SF2S guide"], upkeep: "",
  },
  TR: {
    name: "Sterilizer loading trolley", model: "Getinge Smart FHT", quantity: "11", rooms: [18, 22],
    summary: "Carries the load to the chamber, then from the chamber to the cooling area.",
    specs: [["Length", "1,450 mm"], ["Load", "225 kg"]], supplies: [], standards: ["EN 285 accessory"], upkeep: "",
  },
};

// Guided tour: rooms to frame, equipment to highlight, text.
export const TOUR = [
  { title: "1. Used instruments arrive", rooms: [1], codes: [],
    text: "Closed trolleys come from the operating rooms by the dirty lift. Staff register and sort the instruments." },
  { title: "2. Washing", rooms: [2, 5], codes: ["US", "EW"],
    text: "Pre-washing at the sinks, with an ultrasonic bath when needed. Endoscopes have their own room and washer." },
  { title: "3. Washers with two doors", rooms: [2, 10], codes: ["WD", "TW"],
    text: "The three washers are built into the wall: loaded on the dirty side, emptied on the clean side. Trolleys go through two washers of their own." },
  { title: "4. Packing", rooms: [10, 11], codes: ["PK", "EC"],
    text: "At ten stations, instruments are checked, put back in sets and wrapped. Endoscopes dry in their cabinets." },
  { title: "5. Loading", rooms: [18], codes: ["TR"],
    text: "Loads wait on trolleys in front of three steam sterilizers and one low-temperature sterilizer. A fourth place is reserved." },
  { title: "6. Sterilizing", rooms: [19], codes: ["ST", "LT"],
    text: "One machine every 3.75 m, with a 2.85 m bay between two machines so that technicians can reach them." },
  { title: "7. Unloading", rooms: [22], codes: [],
    text: "Loads cool down on racks before they are released. Empty trolleys go back through airlock 38." },
  { title: "8. Sterile store", rooms: [23], codes: ["SH"],
    text: "Stainless steel shelves, 1.5 m aisles and no window. Batches on hold stay in quarantine (room 25)." },
  { title: "9. Back to the operating rooms", rooms: [24], codes: [],
    text: "Orders leave by the clean lift, on the east side, far from where used instruments arrive." },
];

// Families of the equipment list, and the family of each code.
export const FAMILIES = [
  ["Washing and sterilizing", ["ST", "LT", "WD", "EW", "TW", "US", "EC", "DR", "DC", "BI"]],
  ["Packing", ["PK", "OP"]],
  ["Transport and storage", ["WL", "TR", "TT", "CR", "SH"]],
  ["Sinks, tables and hatches", ["SK", "TB", "HB", "HC", "HM", "HD"]],
  ["Water, air and power", ["RO", "WT", "SO", "CP", "SB", "AHU", "RL"]],
  ["Hygiene and safety", ["HW", "CL", "EY", "SS", "SU", "GC", "WA"]],
  ["Offices and changing rooms", ["DK", "TA", "KI", "CB", "LK", "BN", "WC", "BA", "SW"]],
];

// The other language: names of the areas, room texts and tour steps from src/text/fr.js.
for (const k of Object.keys(ZONES)) if (T.zones?.[k]) ZONES[k].name = T.zones[k];
// Same for the machines, so that the 3D plan and the machine pages say the same thing.
for (const [c, e] of Object.entries(EQUIPMENT)) Object.assign(e, T.machinesText?.[c], T.names?.[c] ? { name: T.names[c] } : null);
if (T.roomText) for (const [n, t] of Object.entries(T.roomText)) ROOMS[n] = t;
if (T.tour) T.tour.forEach(([title, text], i) => Object.assign(TOUR[i], { title, text }));
