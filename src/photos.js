// Real photos of each kind of equipment, shown on its page and listed on the credits page.
// Owner keys: see OWNERS. Files are in public/img/real/.
import { allowed } from "./shared.js";
export const OWNERS = {
  g: ["Getinge", "https://www.getinge.com/"],
  // Public-domain photos (U.S. government, via DVIDS and Wikimedia Commons): one entry each, with its Commons file page.
  pg1: ["Clien Lester Guico (U.S. Navy)", "https://commons.wikimedia.org/wiki/File:Sterile_processing_technician_in_washroom.webp"],
  pg2: ["Clien Lester Guico (U.S. Navy)", "https://commons.wikimedia.org/wiki/File:Sterile_Processing_-_Inspection_and_Assembly.webp"],
  pe1: ["Jason W. Edwards (Brooke Army Medical Center)", "https://commons.wikimedia.org/wiki/File:Sterile_Processing_-_STERRAD_sterilizaiton.webp"],
  pe2: ["Jason W. Edwards (Brooke Army Medical Center)", "https://commons.wikimedia.org/wiki/File:Sterile_processing_-_unloading_autoclave.webp"],
  pt: ["Tristin English (U.S. Army)", "https://commons.wikimedia.org/wiki/File:Sterile_Processing_-_rinsing.webp"],
  n: ["U.S. Navy (Navy Medicine)", ""],
  k: ["KEN Hygiene Systems", "https://ken.dk/"],
  h: ["Hupfer", "https://www.hupfer.com/"],
  w: ["Whitewater", ""],
  s: ["hawo", "https://www.hawo.com/"],
  // Free-licence photos from Wikimedia Commons: author, file page, licence and its text (resized for the site).
  c1: ["Danieljl", "https://commons.wikimedia.org/wiki/File:NLIskylight.jpg", "CC0", "https://creativecommons.org/publicdomain/zero/1.0/deed.en"],
  c2: ["Roman Bozhko", "https://commons.wikimedia.org/wiki/File:Clean_minimalist_office_(Unsplash).jpg", "CC0", "https://creativecommons.org/publicdomain/zero/1.0/deed.en"],
  c3: ["Gogerr", "https://commons.wikimedia.org/wiki/File:Staff_Lounge_at_Huron.jpg", "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0"],
  c4: ["Famartin", "https://commons.wikimedia.org/wiki/File:2015-04-28_19_09_10_Employee_break_room_at_the_National_Weather_Service_Weather_Forecast_Office_in_Elko,_Nevada_(NWS_WFO_LKN).jpg", "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0"],
  c5: ["DaraDaraDara", "https://commons.wikimedia.org/wiki/File:A_personal_cupboard_in_polymer_science_lab.jpg", "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0"],
  pw: ["W.carter", "https://commons.wikimedia.org/wiki/File:Locker_room_-_lockers_closed.jpg"],
  c6: ["John Hewat", "https://commons.wikimedia.org/wiki/File:Lockers_in_modern_change_room.JPG", "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0"],
  c7: ["Acabashi", "https://commons.wikimedia.org/wiki/File:Charlecote_Park_disabled_toilet_Warwickshire_England.jpg", "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0"],
  c8: ["W.carter", "https://commons.wikimedia.org/wiki/File:Sink_and_taps_in_the_men%27s_locker_room_3_BW.jpg", "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0"],
  c9: ["Matt @ PEK", "https://commons.wikimedia.org/wiki/File:Shower_room_(5169158241).jpg", "CC BY-SA 2.0", "https://creativecommons.org/licenses/by-sa/2.0"],
};
// Photos of the process (project page and path of the instruments), same form as OWNERS.
export const SCENES = {
  "operating-room": ["Marcel Scholte", "https://unsplash.com/photos/LPurJnihmQI", "Unsplash License", "https://unsplash.com/license"],
  "surgeon": ["Artur Tumasjan", "https://unsplash.com/photos/qLzWvcQq-V8", "Unsplash License", "https://unsplash.com/license"],
  "used-instruments": ["Jonathan Borba", "https://unsplash.com/photos/zNmTJzKdark", "Unsplash License", "https://unsplash.com/license"],
  "plan-drawing": ["Sven Mieke", "https://unsplash.com/photos/fteR0e2BzKo", "Unsplash License", "https://unsplash.com/license"],
  "plan-review": ["ThisisEngineering", "https://unsplash.com/photos/xYCBw1uIP_M", "Unsplash License", "https://unsplash.com/license"],
  "steel-pipes": ["Crystal Kwok", "https://unsplash.com/photos/xD5SWy7hMbw", "Unsplash License", "https://unsplash.com/license"],
  "building-site": ["Ray Donnelly", "https://unsplash.com/photos/YybYC5zC1Mk", "Unsplash License", "https://unsplash.com/license"],
};
const ALL = {
  ST: [["autoclave-gss67h-ambiance", "g"], ["autoclave-gss67h-scene", "g"], ["autoclave-chargement", "n", "loading"], ["dechargement-autoclave", "pe2", "unloading"], ["autoclave-gss610h-fermeture-porte", "g", "gss610h"], ["autoclave-gss610h-ecran", "g", "gss610h"]],
  WD: [["laveur-86-ambiance", "g"], ["amb-mur-laveurs", "g"], ["laveur-86-chargement", "g"], ["laveur-86-3", "g"], ["lavage-technicien", "pg1", "washing"]],
  EW: [["le-aquadis-56", "g"], ["le-aquadis-56-double", "g"]],
  LT: [["bt-poladus-150", "g"], ["bt-poladus-150-chargement", "g"], ["sterrad-chargement", "pe1", "lowtemp"]],
  TW: [["laveur-chariots-9100", "g"], ["amb-chariot-laveur-charge", "g"]],
  US: [["ultrasons-elmasonic-ambiance", "g"], ["ultrasons-elmasonic", "g"]],
  EC: [["ae-eds8-plus", "g"]],
  PK: [["table-conditionnement", "g"], ["inspection-assemblage", "pg2", "inspect"], ["soudeuse-hawo-hm850", "s"], ["tracabilite-tdoc-scan-bloc", "g"], ["tracabilite-tdoc-inspection", "g"], ["amb-cssd-vertical", "g"]],
  TR: [["chariot-chargement-autoclave", "g"]],
  WL: [["chariot-chargement-laveur", "g"], ["chariot-chargement-ken", "k"]],
  SH: [["rayonnage-inox-hupfer", "h"], ["amb-sterile", "g"]],
  SK: [["rincage", "pt", "rinsing"]],
  BI: [["indicateur-biologique", "g"], ["test-helix", "g"]],
  RO: [["osmoseur-thermosan-c-duplex", "w"]],
  RL: [["rooflight-commons", "c1"]],
  DK: [["desk-commons", "c2"]],
  TA: [["break-table-commons", "c3"]],
  KI: [["kitchenette-commons", "c4"]],
  CB: [["cupboard-commons", "c5"]],
  LK: [["lockers-commons", "pw"]],
  BN: [["bench-commons", "c6"]],
  WC: [["accessible-toilet-commons", "c7"]],
  BA: [["washbasin-commons", "c8"]],
  SW: [["shower-commons", "c9"]],
};
export const PD = (o) => o === "n" || o.startsWith("p");
export const GALLERY = Object.fromEntries(Object.entries(ALL).map(([c, l]) => [c, l.filter(([f]) => allowed(`img/real/${f}.webp`))]).filter(([, l]) => l.length));
export const WHITE = new Set(["ae-eds8-plus", "autoclave-gss67h-scene", "chariot-chargement-autoclave", "chariot-chargement-laveur", "indicateur-biologique", "le-aquadis-56", "rayonnage-inox-hupfer", "table-conditionnement", "test-helix", "ultrasons-elmasonic-ambiance", "ultrasons-elmasonic"]);
export const gallery = (code, title) => GALLERY[code] ? `<section id="m-photos"><h2>${title}</h2><div class="m-gallery n${Math.min(GALLERY[code].length, 3)}">${GALLERY[code].map(([f]) => `<img${WHITE.has(f) ? ' class="fit"' : ""} src="img/real/${f}.webp" alt="" loading="lazy">`).join("")}</div></section>` : "";
