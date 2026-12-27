// The 3D model of the unit, its floor plan, the guided tour and the information panel.
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { CSS2DRenderer, CSS2DObject } from "three/examples/jsm/renderers/CSS2DRenderer.js";
import { $, $$, html, num, PLAN, LIST, ROOM, area, box, inside, shortName, roomLabel, plain } from "./shared.js";
import { ZONES, ROOMS, EQUIPMENT, TOUR } from "./content.js";
import { equipment as allEquipment, W, H, planSvg, dimensionedSvg } from "./floor-plan.js";
import { buildNetworks, moveNetworks, NET_KEYS, netColor, netLabel } from "./networks.js";
import { buildServices, SERVICE_COLORS } from "./services.js";
import { T } from "./text.js";
const X = T.explore;
// Texts of the toolbar and of the other fixed parts of index.html.
for (const [sel, key] of [['[data-view="3d"]', "view3d"], ['[data-view="plan"]', "plan"], ['[data-view="dimensions"]', "dimensions"], ["#b-tour", "tour"], ["#b-inside", "inside"], ["#b-gear", "gear"], ["#hint", matchMedia("(hover: hover)").matches ? "hintClick" : "hint"], ["#loading", "loading"], ['#layers .g-flow h4', "flows"], ['#layers .g-3d h4', "services"], ['#layers .g-3d:last-child h4', "display"]]) {
  const el = document.querySelector(sel); if (el) el.textContent = X[key];
}
for (const [sel, key] of [['#layers [data-flow="instruments"]', "instruments"], ['#layers [data-flow="trolley"]', "trolley"], ['#layers [data-flow="staff"]', "staff"], ["#b-labels", "labels"], ["#b-walls", "walls"]]) {
  const el = document.querySelector(sel); if (el) el.lastChild.textContent = X[key];
}
for (const [sel, text] of [["#b-net", T.nets.title], ["#b-air", T.nets.air2]]) {
  const el = document.querySelector(sel); if (el) el.lastChild.textContent = text;
}
document.querySelector("#b-layers").firstChild.textContent = X.layers;
for (const [sel, key] of [["#b-overview", "overview"], ["#b-above", "above"]]) { const el = document.querySelector(sel); el.title = X[key]; el.setAttribute("aria-label", X[key]); }
for (const b of document.querySelectorAll(".close[aria-label]")) b.setAttribute("aria-label", X.close);
// Toilets and showers stay in the study and the equipment list, but not in the 3D model.
const HIDDEN = new Set(["WC", "SW"]);
const equipment = allEquipment.filter((it) => !HIDDEN.has(it.code));
import { nameOf, picture } from "./equipment.js";
import { KEPT, keptModel } from "./compare.js";
import { lighting, furnish } from "./furniture.js";
import { showImage } from "./viewer.js";

let view = "3d";
const wideScreen = matchMedia("(min-width: 1200px)");

// ---------------------------------------------------------------- 3D scene
const P = (x, y, z = 0) => new THREE.Vector3(x - W / 2, z, H / 2 - y); // plan (x, y) to 3D
const host = $("#scene");
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, matchMedia("(pointer: coarse)").matches ? 1.5 : 2));
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 0.98;
renderer.shadowMap.enabled = true;
// Shadows only change with the ceiling and the height of the walls.
renderer.shadowMap.autoUpdate = false;
renderer.shadowMap.type = THREE.PCFShadowMap;
host.append(renderer.domElement);
const labels = new CSS2DRenderer();
labels.domElement.style.cssText = "position:absolute;inset:0;pointer-events:none;overflow:hidden";
host.append(labels.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 400);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.maxPolarAngle = Math.PI * 0.42;
controls.dampingFactor = 0.08;
controls.minDistance = 3;
controls.maxDistance = 170; // a phone held upright needs to step far back to see the whole width
controls.screenSpacePanning = false;

const floorGrain = lighting(scene, renderer);
// light seen from outside, then inside the rooms
const DAY = { ambient: 0.95, sun: 2.1, env: 0.42 }, INDOORS = { ambient: 0.8, env: 0.62 };
scene.environmentIntensity = DAY.env;
const ambient = new THREE.HemisphereLight(0xffffff, 0xb9c4d2, DAY.ambient);
scene.add(ambient);
const sun = new THREE.DirectionalLight(0xfff4e6, DAY.sun);
sun.position.set(-20, 38, 16);
sun.shadow.intensity = 0.55;
sun.shadow.radius = 3;
sun.shadow.normalBias = 0.015;
sun.castShadow = true;
sun.shadow.mapSize.set(4096, 4096);
Object.assign(sun.shadow.camera, { left: -28, right: 28, top: 24, bottom: -24, far: 110 });
scene.add(sun);

// the ground only shows the shadow, so the page background stays visible
const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.ShadowMaterial({ opacity: 0.2 }));
ground.rotation.x = -Math.PI / 2; ground.position.y = -0.3; ground.receiveShadow = true;
scene.add(ground);
// slab under the building
const slabMaterial = new THREE.MeshStandardMaterial({ color: 0x8c99a8, roughness: 0.9 });
for (const r of [...PLAN.rooms, ...PLAN.lifts]) {
  const g = new THREE.ExtrudeGeometry(new THREE.Shape(r.poly.map(([x, y]) => new THREE.Vector2(x - W / 2, y - H / 2))), { depth: 0.28, bevelEnabled: false });
  g.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(g, slabMaterial);
  m.position.y = -0.29; m.castShadow = true;
  scene.add(m);
}

// floor of each room, in the colour of its area
// pressure [Pa] and air changes per hour of each room, 3 m high
const PRESSURE = (n) => n <= 9 ? -15 : n === 10 ? 30 : [11, 12, 13, 14, 16, 18, 20, 21, 22, 23, 25, 38].includes(n) ? 15 : [24, 28, 39].includes(n) ? 0 : null;
const AIR_CHANGES = (n) => [10, 11, 12, 14, 18, 20, 21, 22, 23, 25, 38].includes(n) ? 20 : n <= 9 || [13, 16, 24, 39].includes(n) ? 10 : null;
const floors = [];
for (const r of PLAN.rooms) {
  const s = new THREE.Shape(r.poly.map(([x, y]) => new THREE.Vector2(x - W / 2, y - H / 2)));
  const geo = new THREE.ShapeGeometry(s);
  geo.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: new THREE.Color(r.color), map: floorGrain, roughness: 0.32 }));
  m.position.y = 0.005; m.receiveShadow = true;
  m.userData = { num: r.num };
  scene.add(m); floors.push(m);
  const [cx, cy] = PLAN.place[r.num];
  const name = roomLabel(r);
  const pa = PRESSURE(r.num);
  const tag = pa === null ? "" : `<em class="pa ${pa > 0 ? "plus" : pa < 0 ? "minus" : ""}">${pa > 0 ? "+" : pa < 0 ? "−" : ""}${Math.abs(pa)} Pa</em>`;
  const e = new CSS2DObject(html(`<div class="label room">${r.num}<span>${name}</span>${tag}</div>`));
  e.element.dataset.num = r.num;
  e.position.copy(P(cx, cy, 0.1));
  m.add(e);
}

// The walls of the plan already stop at the doors. Windows and pass-through
// machines are cut out of them here.
const FULL = 3, CUT = 1.2;
const walls = new THREE.Group();
scene.add(walls);
const wallMaterial = new THREE.MeshStandardMaterial({ color: 0xe9edf1, roughness: 0.85 });
const cutMaterial = new THREE.MeshStandardMaterial({ color: 0x35425a, roughness: 0.7 }); // top of the cut walls, dark as on a plan
const glass = new THREE.MeshStandardMaterial({ color: 0xa9d6e8, roughness: .09, metalness: .12, transparent: true, opacity: 0.32, depthWrite: false });
const passThrough = new Set(["WD", "EW", "TW", "ST", "LT", "HB", "HM", "HD", "HC"]);
const openings = PLAN.windows.map(([x, y, u, v]) => ({
  horizontal: y === v, axis: y === v ? y : x, start: y === v ? x : y,
  end: y === v ? u : v, low: 1, high: 2.2, glazed: true,
}));
for (const it of equipment) {
  if (!passThrough.has(it.code) || it.reserved) continue;
  const horizontal = ["HM", "HC", "HD"].includes(it.code);
  const middle = horizontal ? it.x : it.y, width = horizontal ? it.w : it.l;
  // Trolley washers sit against the wall. Sterilizers cross both walls of room 19.
  const axes = ["ST", "LT"].includes(it.code) ? [...new Set(ROOM[19].poly.map(p => p[0]))]
    : [horizontal ? it.y : it.code === "TW" ? it.x + it.w / 2 : it.x];
  for (const axis of axes) openings.push({ horizontal, axis, start: middle - width / 2, end: middle + width / 2, low: 0, high: it.high });
}
function addWall(horizontal, axis, thick, a, b, low, high, mat = wallMaterial) {
  if (b - a < 1e-6 || high <= low) return;
  const middle = (a + b) / 2;
  const geo = new THREE.BoxGeometry(horizontal ? b-a : thick, 1, horizontal ? thick : b-a);
  const m = new THREE.Mesh(geo, mat);
  m.position.copy(horizontal ? P(middle, axis) : P(axis, middle));
  m.userData = { low, high };
  m.castShadow = m.receiveShadow = mat === wallMaterial;
  walls.add(m);
}
for (const [x, y, u, v] of PLAN.walls) {
  const h = u-x > v-y, axis = h ? (y+v)/2 : (x+u)/2;
  const thick = Math.min(u-x, v-y), end = h ? u : v;
  let a = h ? x : y;
  const gaps = openings.filter(b => b.horizontal === h && Math.abs(b.axis-axis) < 1e-6 && b.end > a && b.start < end);
  for (const b of gaps.sort((p,q) => p.start-q.start)) {
    const start = Math.max(a, b.start), stop = Math.min(end, b.end);
    addWall(h, axis, thick, a, start, 0, FULL);
    addWall(h, axis, thick, start, stop, 0, b.low);
    addWall(h, axis, thick, start, stop, b.high, FULL);
    if (b.glazed) addWall(h, axis, 0.04, start, stop, b.low, b.high, glass);
    a = stop;
  }
  addWall(h, axis, thick, a, end, 0, FULL);
}
for (const {x,y,d,w} of PLAN.doors) {
  const h = d === "h", a = h ? x : y;
  const isIndoors = (s) => PLAN.rooms.some(r => inside(h ? [x+w/2,y+s] : [x+s,y+w/2], r.poly));
  addWall(h, h ? y : x, isIndoors(-0.1) && isIndoors(0.1) ? PLAN.T_INT : PLAN.T_EXT, a, a+w, 2.1, FULL);
}
// The separate wall parts are only used to find what is under the pointer.
walls.visible = false;
const wallBatches = [wallMaterial, glass].map(mat => {
  const parts = walls.children.filter(m => m.material === mat);
  const geo = new THREE.BoxGeometry();
  const batch = new THREE.InstancedMesh(geo, mat, parts.length);
  batch.castShadow = batch.receiveShadow = mat === wallMaterial;
  scene.add(batch);
  return {batch, parts};
});
const cutBatch = new THREE.InstancedMesh(new THREE.BoxGeometry(), cutMaterial, wallBatches[0].parts.length);
scene.add(cutBatch);
function setWallHeight(z) {
  renderer.shadowMap.needsUpdate = true;
  for (const m of walls.children) {
    const { low, high } = m.userData;
    m.visible = z > low;
    m.scale.y = Math.max(0, Math.min(z, high) - low);
    m.position.y = low + m.scale.y / 2;
  }
  const matrix = new THREE.Matrix4();
  for (const {batch,parts} of wallBatches) {
    batch.count = 0;
    for (const m of parts) {
      if (!m.visible) continue;
      const {width,depth} = m.geometry.parameters;
      matrix.makeScale(width,m.scale.y,depth).setPosition(m.position);
      batch.setMatrixAt(batch.count++,matrix);
    }
    batch.instanceMatrix.needsUpdate = true;
    batch.computeBoundingSphere();
  }
  cutBatch.count = 0;
  for (const m of wallBatches[0].parts) {
    if (!m.visible || m.userData.high < z) continue;
    const { width, depth } = m.geometry.parameters;
    matrix.makeScale(width + 0.004, 0.03, depth + 0.004).setPosition(m.position.x, z + 0.012, m.position.z);
    cutBatch.setMatrixAt(cutBatch.count++, matrix);
  }
  cutBatch.instanceMatrix.needsUpdate = true;
  cutBatch.computeBoundingSphere();
}
setWallHeight(CUT);


// lifts
for (const l of PLAN.lifts) {
  const xs = l.poly.map((p) => p[0]), ys = l.poly.map((p) => p[1]);
  const m = new THREE.Mesh(new THREE.BoxGeometry(Math.max(...xs) - Math.min(...xs), 0.05, Math.max(...ys) - Math.min(...ys)),
    new THREE.MeshStandardMaterial({ color: l.name.includes("Dirty") ? 0xe07c71 : 0x64a583 }));
  m.position.copy(P((Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2, 0.03));
  scene.add(m);
  const e = new CSS2DObject(html(`<div class="label lift">${X.lifts?.[l.name] || l.name}</div>`));
  e.position.set(0, 0.4, 0); m.add(e);
}

// One box per item of equipment. Steel casings extend the sterilizers up to
// the walls of the service zone. The steel has a fine horizontal grain.
const grain = new Uint8Array(256 * 4);
for (let i = 0; i < 256; i++) {
  const grey = Math.round(230 + 15*Math.sin(i*13.7) + 10*Math.cos(i*3.2));
  grain.set([grey, grey, grey, 255], i*4);
}
const brushed = new THREE.DataTexture(grain, 1, 256);
brushed.generateMipmaps = true;
brushed.minFilter = THREE.LinearMipmapLinearFilter;
brushed.needsUpdate = true;
const steelMaterial = new THREE.MeshStandardMaterial({ color: 0xe3e8ec, roughnessMap: brushed, metalness: 0.38, roughness: 0.42 });
const furnitureMaterial = new THREE.MeshStandardMaterial({ color: 0xe0e4e8, roughness: 0.8 });
const reservedMaterial = new THREE.MeshStandardMaterial({ color: 0xf08f55, transparent: true, opacity: 0.3, depthWrite: false });

const objects = [];
const casings = [];
for (const it of equipment) {
  const { x, y, w, l, high, code, reserved, overhead } = it;
  const mat = reserved ? reservedMaterial : overhead ? glass.clone() : passThrough.has(code) ? steelMaterial.clone() : furnitureMaterial.clone();
  if (overhead) mat.opacity = 0.2;
  // The reserved place is only drawn on the floor.
  const shownHeight = reserved ? .014 : high;
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, shownHeight, l), mat);
  m.position.copy(P(x, y, (overhead ? FULL : 0) + shownHeight/2));
  m.castShadow = !reserved && !overhead;
  m.receiveShadow = true;
  m.userData = { code, reserved, overhead };
  if (reserved || overhead) {
    m.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry),
      new THREE.LineBasicMaterial({ color: reserved ? 0xdf782e : 0x6292ac, transparent: true, opacity: 0.7 })));
  } else if (passThrough.has(code)) {
    const horizontal = ["HM", "HD", "HC"].includes(code);
    const width = horizontal ? w : l;
    for (const side of [-1, 1]) {
      const face = new THREE.Group();
      face.rotation.y = horizontal ? (side > 0 ? 0 : Math.PI) : side * Math.PI/2;
      const depth = (horizontal ? l : w)/2;
      let extension = 0;
      if (["ST", "LT"].includes(code)) extension = box(ROOM[19].poly)[2]/2 - depth + PLAN.T_INT/2;
      if (code === "TW" && side > 0) extension = PLAN.T_INT/2;
      if (extension) {
        const casing = new THREE.Mesh(new THREE.BoxGeometry(width, high, extension), mat);
        casing.position.z = depth + extension/2;
        // Seen at an angle, the pointer often meets the casing before the machine.
        casing.userData = m.userData;
        casings.push(casing);
        face.add(casing);
      }
      face.userData = { depth: depth + extension, width };
      m.add(face);
    }
  }
  // Air handling units and rooflights only show when they are selected.
  if (overhead) { m.userData.shell = true; m.visible = false; }
  scene.add(m);
  objects.push(m);
  if (passThrough.has(code) || overhead) {
    const e = new CSS2DObject(html(`<div class="label code">${reserved ? X.reserved : code}</div>`));
    e.position.set(0, high - shownHeight/2 + 0.05, 0);
    m.add(e);
  }
}


const { frames, ceiling } = furnish(scene, PLAN, P, equipment, objects, passThrough, walls, inside);
frames.visible = false;

// moving dots along the paths
const FLOWS = { instruments: 0xe0483b, trolley: 0xf08f55, staff: 0x0a57c4 };
const flowGroups = {};
for (const [k, color] of Object.entries(FLOWS)) {
  const g = new THREE.Group(); g.visible = false;
  const dots = [];
  for (const line of PLAN.flows[k]) {
    const pts = line.map(([x, y]) => P(x, y, 0.22));
    const curve = new THREE.CurvePath();
    for (let i = 1; i < pts.length; i++) curve.add(new THREE.LineCurve3(pts[i-1], pts[i]));
    const lineMaterial = new THREE.MeshBasicMaterial({ color: color });
    for (const segment of curve.curves) {
      g.add(new THREE.Mesh(new THREE.TubeGeometry(segment, 1, 0.035, 8), lineMaterial));
    }
    const n = Math.max(2, Math.round(curve.getLength() / 2.2));
    for (let i = 0; i < n; i++) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), new THREE.MeshBasicMaterial({ color: color }));
      b.userData = { curve, t: i / n };
      g.add(b); dots.push(b);
    }
    const end = pts.at(-1), previous = pts.at(-2);
    const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.38, 14), new THREE.MeshBasicMaterial({ color: color }));
    arrow.position.copy(end);
    arrow.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), end.clone().sub(previous).normalize());
    g.add(arrow);
  }
  scene.add(g);
  flowGroups[k] = { g, dots };
}

const zoneLegend = Object.values(ZONES).map((z) => `<span class="swatch"><i style="background:${z.color}"></i>${z.name}</span>`).join("")
  + `<span class="swatch"><i style="background:#f08f55;opacity:.5"></i>${X.reservedPlace}</span>`;
$("#legend").innerHTML = zoneLegend;

// Technical layers: "Fluids" (pipes and cables) and "Air and building" (ducts, room pressures,
// lights, fire detection, tracking sockets, badge readers, medical air). One button shows a layer,
// the legend then switches each part on or off. The building layer is built on first use.
const SERVICE_KEYS = ["supply", "extract", "pressure", "lights", "fire", "sockets", "badges", "medair"];
const layers = {
  net: { keys: NET_KEYS, color: netColor, label: netLabel, groups: buildNetworks(scene, P, equipment) },
  air: { keys: SERVICE_KEYS, color: (k) => "#" + SERVICE_COLORS[k].toString(16).padStart(6, "0"),
    label: (k) => T.nets?.[k] || k, groups: null },
};
for (const L of Object.values(layers)) L.on = new Set(L.keys);
// The building layer opens on the air: ducts and room pressures. The other parts are a click away.
layers.air.on = new Set(["supply", "extract", "pressure"]);
let layer = null;
function showLayer(name) {
  layer = name;
  if (name === "air" && !layers.air.groups) layers.air.groups = buildServices(scene, P, PLAN.rooms, equipment, PRESSURE, AIR_CHANGES);
  $("#b-net").classList.toggle("active", name === "net");
  $("#b-air").classList.toggle("active", name === "air");
  // The layers replace the flows of people and instruments, so the view stays readable.
  if (name) for (const b of document.querySelectorAll("#toolbar [data-flow].active")) b.click();
  for (const [n, L] of Object.entries(layers)) if (L.groups) for (const k of L.keys) L.groups[k].g.visible = n === name && L.on.has(k);
  const L = layers[name];
  $("#legend").classList.toggle("nets", !!name);
  $("#legend").innerHTML = name
    ? L.keys.map((k) => `<button class="net${L.on.has(k) ? " on" : ""}" data-net="${k}"><i style="background:${L.color(k)}"></i>${L.label(k)}</button>`).join("") + `<small>${T.nets?.note || ""}</small>`
    : zoneLegend;
  $("#explore").classList.toggle("pa", name === "air" && layers.air.on.has("pressure"));
  labelsDirty = true;
  wake(30);
}
$("#b-net").addEventListener("click", () => showLayer(layer === "net" ? null : "net"));
$("#b-air").addEventListener("click", () => showLayer(layer === "air" ? null : "air"));
$("#legend").addEventListener("click", (e) => {
  const b = e.target.closest("[data-net]");
  if (!b || !layer) return;
  const L = layers[layer], k = b.dataset.net;
  // With every part shown, a click keeps that one alone; then each click adds or removes one.
  if (L.on.size === L.keys.length) { L.on.clear(); L.on.add(k); }
  else if (L.on.has(k)) L.on.delete(k); else L.on.add(k);
  if (!L.on.size) L.keys.forEach((n) => L.on.add(n));
  showLayer(layer);
});
// Layers menu: one button opens it, the badge counts what is switched on.
const layersMenu = $("#layers"), layersButton = $("#b-layers");
function countLayers() {
  const n = [...layersMenu.querySelectorAll("button.active")].filter((b) => b.id !== "b-labels").length;
  layersButton.querySelector(".count").textContent = n || "";
}
layersButton.addEventListener("click", () => {
  layersMenu.hidden = !layersMenu.hidden;
  layersMenu.style.setProperty("--layers-top", `${$("#toolbar").getBoundingClientRect().bottom + 6}px`);
  layersButton.setAttribute("aria-expanded", !layersMenu.hidden);
});
document.addEventListener("pointerdown", (e) => {
  if (layersMenu.hidden || layersMenu.contains(e.target) || layersButton.contains(e.target)) return;
  layersMenu.hidden = true;
  layersButton.setAttribute("aria-expanded", "false");
});
layersMenu.addEventListener("click", () => requestAnimationFrame(countLayers));
requestAnimationFrame(countLayers);
const moveLayers = (dt) => moveNetworks(layers.net.groups, dt) | (layers.air.groups ? moveNetworks(layers.air.groups, dt) : false);

// ---------------------------------------------------------------- camera
const HOME_VIEW = { target: [W/2, H/2, 0], cam: [] };
let fromAbove = false;
function fitView() {
  // Smallest distance that shows the whole building, with room for the toolbar.
  const angle = fromAbove ? 0.00001 : Math.PI / 4.4;
  const sin = Math.sin(angle), cos = Math.cos(angle);
  const slope = Math.tan(THREE.MathUtils.degToRad(camera.fov/2));
  const margin = Math.max(0.35, 1 - 2 * ($("#toolbar").offsetHeight + 24) / host.clientHeight) * (1 - margins.b / (host.clientHeight || 1));
  const free = 1 - margins.d / (host.clientWidth || 1); // width left by an open panel
  let d = 0;
  for (const r of [...PLAN.rooms, ...PLAN.lifts]) {
    for (const [x,y] of r.poly) for (const z of [0, CUT]) {
      const p = P(x,y,z);
      d = Math.max(d, p.z*sin + z*cos + Math.max(
        Math.abs(p.x) / (camera.aspect * 0.9 * free), Math.abs(z*sin - p.z*cos) / margin
      ) / slope);
    }
  }
  HOME_VIEW.cam = [W/2, H/2 - d*sin, d*cos];
  HOME_VIEW.target = [W/2, H/2, 0];
  // Centre the drawn building between the toolbar and the legend, not the floor plan's middle.
  const probe = camera.clone();
  probe.position.copy(P(...HOME_VIEW.cam)); probe.lookAt(P(...HOME_VIEW.target)); probe.updateMatrixWorld(); probe.updateProjectionMatrix();
  let lo = Infinity, hi = -Infinity;
  for (const r of PLAN.rooms) for (const [x,y] of r.poly) for (const z of [0, CUT]) {
    const s = P(x,y,z).project(probe).y; lo = Math.min(lo, s); hi = Math.max(hi, s);
  }
  const hh = host.clientHeight || 1;
  const top = 1 - 2 * ($("#toolbar").offsetHeight + 28) / hh, bottom = -1 + 2 * 64 / hh;
  const shift = ((hi + lo) / 2 - (top + bottom) / 2) * d * slope; // in metres, along the screen's up direction
  const up = new THREE.Vector3().setFromMatrixColumn(probe.matrixWorld, 1).multiplyScalar(shift);
  const move = ([x, y, z]) => { const v = P(x, y, z).add(up); return [v.x + W/2, H/2 - v.z, v.y]; };
  HOME_VIEW.cam = move(HOME_VIEW.cam); HOME_VIEW.target = move(HOME_VIEW.target);
}
let anim = null;
function flyTo(cam, target, duration = 1400) {
  leaveInside();
  anim = { t0: performance.now(), duration, p0: camera.position.clone(), c0: controls.target.clone(), p1: P(...cam), c1: P(...target) };
}
function overview(plan) {
  closePanel();
  goToStep(-1);
  fromAbove = plan;
  fitView();
  flyTo(HOME_VIEW.cam, HOME_VIEW.target);
}
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

// ---------------------------------------------------------------- selection
let selection = [];
const hsl = {};
function highlight(list) {
  for (const m of selection) {
    if (m.userData.num) m.material.color.set(ROOM[m.userData.num].color); else m.material.emissive.setHex(0);
    if (m.userData.shell) m.visible = false;
  }
  selection = list;
  for (const m of selection) {
    // room: same colour, stronger; machine: blue glow
    if (m.userData.num) { m.material.emissive.setHex(0); m.material.color.set(ROOM[m.userData.num].color).getHSL(hsl); m.material.color.setHSL(hsl.h, Math.min(1, hsl.s * 1.15), hsl.l * 0.8); }
    else m.material.emissive.setHex(m.userData.shell ? 0x1f4585 : 0x10264d); // the machine keeps its details
    if (m.userData.shell) m.visible = true;
  }
}
// The panel (right) and the tour (bottom, on small screens) cover the scene, so the
// centre of the view moves to keep the subject in the visible part.
const margins = { d: 0, b: 0 }, offset = { d: 0, b: 0 };
function updateMargins() {
  const open = !panel.classList.contains("closed"), v = $("#tour"), touring = !v.classList.contains("closed");
  const zone = host.getBoundingClientRect();
  margins.d = open && zone.width ? Math.max(0, zone.right - panel.getBoundingClientRect().right + panel.offsetWidth) : 0;
  const sheet = panel.offsetWidth >= zone.width; // phones: the panel opens at the bottom
  if (sheet) margins.d = 0;
  margins.b = open && sheet ? panel.offsetHeight : touring && !wideScreen.matches ? v.offsetHeight + 18 : 0;
  wake();
}
function applyOffset(dt) {
  let moving = false;
  for (const k of ["d", "b"]) {
    const e = margins[k] - offset[k];
    if (Math.abs(e) > 0.5) { offset[k] += e * Math.min(1, dt * 7); moving = true; } else offset[k] = margins[k];
  }
  const { clientWidth: w, clientHeight: hh } = host;
  if (offset.d || offset.b) camera.setViewOffset(w, hh, offset.d / 2, offset.b / 2, w, hh); else if (camera.view) camera.clearViewOffset();
  return moving;
}
// flies to a rectangle of the plan
function frameArea(x, y, width, depth = width, { a = 0.86, az = 0.42, near = 13, z = 0.8 } = {}) {
  updateMargins();
  const { clientWidth: w, clientHeight: hh } = host, t = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const c = Math.cos(az), q = Math.sin(az); // three-quarter view, to see the machines from the front
  const L = width * c + depth * q, D = width * q + depth * c;
  const lw = Math.max(0.3, (w - margins.d - 60) / w), lh = Math.max(0.3, (hh - margins.b - $("#toolbar").offsetHeight - 50) / hh);
  const d = THREE.MathUtils.clamp(Math.max((L + 2) / (t * camera.aspect * lw), (D * Math.cos(a) + 3.5) / (t * lh)), near, 60);
  flyTo([x - d * Math.sin(a) * q, y - d * Math.sin(a) * c, d * Math.cos(a) + z - 0.8], [x, y, z]);
}

const panel = $("#panel");
function closePanel() { panel.classList.add("closed"); showPins([]); highlight([]); markPlan(); updateMargins(); }
function markPlan(type, id) {
  $$("#rooms [data-room]").forEach((b) => {
    const on = type === "num" && +b.dataset.room === +id;
    b.classList.toggle("active", on);
    if (on) b.scrollIntoView({ block: "nearest" });
  });
  const t = document.querySelector("#flat .canvas");
  if (!t) return;
  t.querySelectorAll(".marked").forEach((x) => x.classList.remove("marked"));
  if (type) t.querySelectorAll(`[data-${type}="${id}"]`).forEach((x) => x.classList.add("marked"));
  if (view === "3d") return;
  if (!wideScreen.matches) { if (type) requestAnimationFrame(centerPlan); return; }
  // wide screens: the whole plan moves into the free width
  requestAnimationFrame(() => { if (!drawing) return; drawing.style.transition = "transform .3s ease"; fitPlan(); setTimeout(() => drawing && (drawing.style.transition = ""), 330); });
}

// A machine as a card: photo of the model kept in the study (or our picture), name, model, number in the unit.
const chosen = Object.fromEntries(KEPT.map((c) => [c, keptModel(c)]));
const gearCard = (c) => { const m = chosen[c], src = m?.photo || picture(c) || `img/machines/start/${c}.webp`; return `<button class="gear" data-code="${c}"><img src="${src}" alt="" loading="lazy"><span><b>${nameOf(c)}</b>${m ? `<em>${m.name}</em>` : ""}<small>${T.home.inUnit(LIST[c].quantity)}</small></span></button>`; };
const gearCards = (codes) => `<div class="gears">${[...codes].sort((a, b) => !!chosen[b] - !!chosen[a]).map(gearCard).join("")}</div>`;
// One photo per chosen machine, standing at its place in the 3D model while the list is open.
const placed = [];
const pins = Object.fromEntries(KEPT.map((c) => {
  // Where a machine stands in several places, the one farthest from the photos already placed.
  const gap = (o) => Math.min(...placed.map((q) => q.distanceTo(o.position)), 99);
  const o = objects.filter((m) => m.userData.code === c && !m.userData.reserved).sort((a, b) => gap(b) - gap(a))[0];
  if (!o) return [c, null];
  placed.push(o.position);
  const e = new CSS2DObject(html(`<button class="pin" data-pin="${c}" aria-label="${nameOf(c)}, ${chosen[c].name}"><img src="${chosen[c].photo || picture(c)}" alt=""></button>`));
  e.userData.of = o; e.position.copy(o.position); e.position.y = 2.6; e.center.set(0.5, 1); e.visible = false;
  e.element.addEventListener("click", () => selectEquipment(c, true));
  e.element.addEventListener("pointerenter", (ev) => ev.pointerType === "mouse" && placeBubble(nameUnder({ code: c }), ev));
  e.element.addEventListener("pointerleave", () => (bubble.hidden = true));
  scene.add(e);
  return [c, e];
}));
function showPins(codes) {
  for (const [c, e] of Object.entries(pins)) if (e) e.visible = codes.includes(c);
  host.classList.toggle("pinned", codes.length > 1);
  $("#b-gear").classList.toggle("active", codes.length > 1);
  bubble.hidden = true;
  wake();
}
export function showGear() {
  if (view === "dimensions") setView("plan");
  goToStep(-1);
  panel.innerHTML = `<div class="head"><button class="close" aria-label="${X.close}">✕</button><h2>${X.gearTitle}</h2><span>${X.gearCount(KEPT.length)}</span></div>
    <div class="body">${gearCards(KEPT)}</div>`;
  highlight([]); markPlan();
  openPanel();
  if (view === "3d") { fromAbove = false; fitView(); flyTo(HOME_VIEW.cam, HOME_VIEW.target); }
  showPins(KEPT);
}
$("#b-gear").addEventListener("click", () => ($("#b-gear").classList.contains("active") ? closePanel() : showGear()));

const specs = (rows) => `<table class="specs">${rows.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join("")}</table>`;
function showRoom(n) {
  const r = ROOM[n];
  const [text, rule] = ROOMS[n];
  const z = ZONES[r.zone];
  const codes = [...new Set(allEquipment.filter(it => !it.reserved &&
    (inside([it.x,it.y], r.poly) || EQUIPMENT[it.code]?.rooms.includes(n) ||
      (passThrough.has(it.code) && it.poly.some(p => inside(p, r.poly))))).map(it => it.code))];
  const pressure = PRESSURE(n), changes = AIR_CHANGES(n);
  panel.innerHTML = `<div class="head"><button class="close" aria-label="${X.close}">✕</button>
      <span class="badge" style="background:${z.color}">${z.name}</span><h2>${r.num}. ${r.name}</h2><span>${num(area(r.poly), 1)} m²</span></div>
    <div class="body"><p>${text}</p>${rule ? `<div class="rule">${rule}</div>` : ""}
      ${changes ? specs([[X.pressure, `${pressure > 0 ? "+" : pressure < 0 ? "−" : ""}${Math.abs(pressure)} Pa`], [X.airSupplied, `${num(area(r.poly) * 3 * changes)} m³/h, ${changes} ${X.changes}`]]) : ""}
      ${codes.length ? `<h3>${X.inRoom}</h3>${gearCards(codes)}` : ""}
    </div>`;
  openPanel();
  markPlan("num", n);
  showPins([]);
  highlight(floors.filter((s) => s.userData.num === n));
}
function showEquipment(code) {
  const e = EQUIPMENT[code], l = LIST[code];
  const head = (text) => `<div class="head"><button class="close" aria-label="${X.close}">✕</button><h2>${nameOf(code)}</h2><span>${text}</span></div>`;
  const kept = chosen[code];
  const image = kept ? `<figure class="kept"><img src="${kept.photo || picture(code)}" alt="${kept.name}"><figcaption><em>${T.equip.kept}</em><b>${kept.name}</b></figcaption></figure>`
    : picture(code) ? `<img src="${picture(code)}" alt="${nameOf(code)}">` : "";
  const more = `<div class="more"><button class="cta" data-machine="${code}">${X.gearPage}</button><button class="cta second" data-gear>${X.gearAll}</button></div>`;
  if (!e) {
    const rows = [[X.quantity, l.quantity], [X.size, /\d/.test(l.size_mm) ? `${l.size_mm.replace(/\s*x\s*/g, " × ")} mm` : ""], [X.height, l.height_mm ? `${num(+l.height_mm)} mm` : ""], [X.reference, l.standard]];
    panel.innerHTML = `${head(`${X.code} ${code}`)}<div class="body">${image}${T.names?.[code] || l.name === nameOf(code) ? "" : `<p>${l.name}.</p>`}${specs(rows.filter((r) => r[1]))}${more}</div>`;
  } else {
    panel.innerHTML = `${head(e.model)}<div class="body">${image}<p>${e.summary}</p>
        <h3>${X.data}</h3>${specs([[X.quantity, e.quantity], ...e.specs])}
        ${e.supplies.length ? `<h3>${X.connections}</h3>${specs(e.supplies)}` : ""}
        <h3>${X.standards}</h3><p>${e.standards.join(", ")}</p>
        ${e.upkeep ? `<h3>${X.qualification}</h3><p>${e.upkeep}</p>` : ""}
        <h3>${X.rooms}</h3><div class="links">${e.rooms.map((n) => `<button data-num="${n}">${n}. ${ROOM[n].name}</button>`).join("")}</div>${more}</div>`;
  }
  openPanel();
  markPlan("code", code);
  showPins([code]);
}
function openPanel() {
  panel.classList.remove("closed"); panel.scrollTop = 0;
  updateMargins();
  $(".close", panel).onclick = closePanel;
  const all = $("[data-gear]", panel); if (all) all.onclick = showGear;
  $$("[data-code]", panel).forEach((b) => (b.onclick = () => selectEquipment(b.dataset.code, true)));
  $$("[data-num]", panel).forEach((b) => (b.onclick = () => selectRoom(+b.dataset.num, true)));
  $("#hint").style.opacity = 0;
}
export function selectRoom(num, center) {
  showRoom(num);
  if (center) { const [x, y, w, hh] = box(ROOM[num].poly); frameArea(x, y, w, hh); }
}
export function selectEquipment(code, center) {
  showEquipment(code);
  const list = objects.filter((o) => o.userData.code === code && !o.userData.reserved);
  highlight(list);
  if (center && list.length) {
    // A chosen machine that crosses a wall is seen close, from its loading side; the others from above.
    const pinned = passThrough.has(code) && pins[code]?.userData.of;
    if (pinned) { const p = pinned.position; return frameArea(p.x + W / 2, H / 2 - p.z, 4, 4, { a: 1.02, az: 1.15, near: margins.b ? 11 : 8, z: 1.4 }); }
    const b = new THREE.Box3(); list.forEach((o) => b.expandByObject(o));
    const c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3());
    frameArea(c.x + W / 2, H / 2 - c.z, Math.max(s.x, 4), Math.max(s.z, 4));
  }
}

// What is under the pointer: a machine, a room or nothing. Walls block the view.
const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
const toPlan = (p) => [p.x + W / 2, H / 2 - p.z];
function under(e) {
  const r = renderer.domElement.getBoundingClientRect();
  mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(mouse, indoors ? eyes : camera);
  const t = ray.intersectObjects([...objects.filter((o) => !o.userData.reserved && !o.userData.overhead), ...casings, ...floors, ...walls.children.filter((m) => m.visible && m.material === wallMaterial)], false)[0];
  if (!t) return null;
  const u = t.object.userData;
  if (u.code) return { code: u.code, object: t.object };
  if (u.num) return { num: u.num, object: t.object };
  if (indoors) return null;
  // wall: the room just behind it
  const v = ray.ray.direction.clone().setY(0).normalize().multiplyScalar(0.3).add(t.point), loc = PLAN.rooms.find((q) => inside(toPlan(v), q.poly));
  return loc ? { num: loc.num, object: floors.find((q) => q.userData.num === loc.num) } : null;
}
const nameUnder = (c) => (c.num ? `${c.num}. ${shortName(ROOM[c.num].name)}` : nameOf(c.code) + (chosen[c.code] ? `, ${chosen[c.code].name}` : ""));
let press = null;
renderer.domElement.addEventListener("pointerdown", (e) => { press = { x: e.clientX, y: e.clientY, t: performance.now() }; hover(null); });
renderer.domElement.addEventListener("pointerup", (e) => {
  if (!press || Math.hypot(e.clientX - press.x, e.clientY - press.y) > 8 || performance.now() - press.t > 500) return;
  const c = under(e);
  if (!c) return closePanel();
  if (c.code) selectEquipment(c.code, false); else selectRoom(c.num, false);
});
// mouse: name and highlight of what is under it
const bubble = html('<div id="bubble" hidden></div>');
document.body.append(bubble);
let hovered = null, waitingHover = null;
function hover(c, e) {
  if (hovered && hovered !== c?.object && !selection.includes(hovered)) hovered.material.emissive?.setHex(0);
  hovered = c?.object || null;
  if (hovered && !selection.includes(hovered) && hovered.visible) hovered.material.emissive?.setHex(0x16263f);
  renderer.domElement.style.cursor = c ? "pointer" : "";
  bubble.hidden = !c || !e;
  if (c && e) placeBubble(nameUnder(c), e);
  wake();
}
function placeBubble(text, e) {
  bubble.hidden = false; bubble.textContent = text;
  bubble.style.left = `${Math.min(e.clientX + 14, innerWidth - bubble.offsetWidth - 8)}px`;
  bubble.style.top = `${Math.max(8, e.clientY - 38)}px`;
}
renderer.domElement.addEventListener("pointermove", (e) => {
  if (e.pointerType !== "mouse" || e.buttons || (indoors && showPicture)) return;
  if (!waitingHover) requestAnimationFrame(() => { hover(under(waitingHover), waitingHover); waitingHover = null; });
  waitingHover = e;
});
renderer.domElement.addEventListener("pointerleave", () => hover(null));

// ---------------------------------------------------------------- toolbar
$$("#toolbar [data-flow]").forEach((b) => b.addEventListener("click", () => {
  b.classList.toggle("active");
  flowGroups[b.dataset.flow].g.visible = b.classList.contains("active");
}));
$("#b-walls").addEventListener("click", (e) => { const on = e.currentTarget.classList.toggle("active"); frames.visible = on; setWallHeight(on ? FULL : CUT); });
$("#b-labels").addEventListener("click", (e) => { labels.domElement.style.display = e.currentTarget.classList.toggle("active") ? "" : "none"; });
$("#b-overview").addEventListener("click", () => overview(false));
$("#b-above").onclick = () => overview(true);

// Views at eye height. Dragging looks around.
const eyes = new THREE.PerspectiveCamera(66, 1, .035, 100);
eyes.rotation.order = "YXZ";
let indoors = false;
const VIEWPOINTS = [
  [X.viewpoints[0], [10.52,15.63,1.51], [13.6,12.29,1.14], "washing"],
  [X.viewpoints[1], [15.12,9.47,1.62], [19.44,13.45,1.12], "packing"],
  [X.viewpoints[2], [24.25,29.15,1.6], [27.94,24.1,1.14], "sterilizing"],
  [X.viewpoints[3], [38.72,22.55,1.55], [38.56,14,1.03], "sterile-store"],
];
const roomBar = html('<div id="room-bar" hidden></div>');
const still = html('<img id="picture" hidden alt="">');
const modeButton = html(`<button id="b-mode" hidden>${X.lookAround}</button>`);
$("#b-inside").after(modeButton);
$("#explore").append(still, roomBar);
let showPicture = true;
function updateMode() {
  still.hidden = !showPicture;
  modeButton.title = showPicture ? X.lookTitle : X.pictureTitle;
  modeButton.textContent = showPicture ? X.lookAround : X.picture;
}
modeButton.onclick = () => {
  showPicture = !showPicture;
  closePanel();
  updateMode();
};
still.onclick = () => showImage(still.src, still.alt);
still.onerror = () => {
  showPicture = false;
  updateMode();
};
for (const [i,[name]] of VIEWPOINTS.entries()) {
  const b = html(`<button>${name}</button>`);
  b.onclick = () => goInside(i);
  roomBar.append(b);
}
function goInside(i) {
  closePanel();
  goToStep(-1);
  anim = null;
  indoors = ceiling.visible = true;
  controls.enabled = false;
  roomBar.hidden = modeButton.hidden = false;
  still.alt = VIEWPOINTS[i][0];
  still.src = "img/" + VIEWPOINTS[i][3] + ".webp";
  updateMode();
  $("#b-inside").classList.add("active");
  $("#legend").hidden = true;
  $("#legend").style.display = "none";
  $("#hint").style.opacity = 0;
  labels.domElement.style.display = "none";
  frames.visible = true;
  setWallHeight(FULL);
  sun.intensity = 0;
  renderer.shadowMap.enabled = false;
  ambient.intensity = INDOORS.ambient;
  scene.environmentIntensity = INDOORS.env;
  for (const ground of floors) ground.material.color.setHex(0xb4bdc5);
  wallMaterial.color.setHex(0xdfe4e8); cutBatch.visible = false;
  for (const {g} of Object.values(flowGroups)) g.visible = false;
  for (const b of $$("#toolbar [data-flow], #b-walls, #b-labels, #b-net, #b-air, #b-layers, #b-gear, #cam button")) b.hidden = true;
  $("#layers").hidden = true;
  const [,position,target] = VIEWPOINTS[i];
  eyes.position.copy(P(...position));
  eyes.lookAt(P(...target));
  eyes.fov = eyes.aspect < 1 ? 78 : 59;
  eyes.updateProjectionMatrix();
  $$("#room-bar button").forEach((b,j)=>b.classList.toggle("active",i===j));
}
function leaveInside() {
  if (!indoors) return;
  indoors = ceiling.visible = false;
  controls.enabled = true;
  roomBar.hidden = still.hidden = modeButton.hidden = true;
  $("#b-inside").classList.remove("active");
  $("#legend").hidden = false;
  $("#legend").style.display = step < 0 ? "" : "none";
  for (const b of $$("#toolbar [data-flow], #b-walls, #b-labels, #b-net, #b-air, #b-layers, #b-gear, #cam button")) b.hidden = false;
  for (const b of $$("#toolbar [data-flow]")) flowGroups[b.dataset.flow].g.visible = b.classList.contains("active");
  labels.domElement.style.display = $("#b-labels").classList.contains("active") ? "" : "none";
  frames.visible = $("#b-walls").classList.contains("active");
  setWallHeight(frames.visible ? FULL : CUT);
  sun.intensity = DAY.sun;
  renderer.shadowMap.enabled = true;
  ambient.intensity = DAY.ambient;
  scene.environmentIntensity = DAY.env;
  wallMaterial.color.setHex(0xe9edf1); cutBatch.visible = true;
  for (const ground of floors) ground.material.color.set(ROOM[ground.userData.num].color);
  labelsDirty = true;
}
$("#b-inside").onclick = () => indoors ? leaveInside() : goInside(1);
renderer.domElement.addEventListener("pointermove", e => {
  if (!indoors || showPicture || !e.buttons) return;
  eyes.rotation.y -= e.movementX * .003;
  eyes.rotation.x = THREE.MathUtils.clamp(eyes.rotation.x - e.movementY * .003, -1.35, 1.35);
});
renderer.domElement.addEventListener("wheel", e => {
  if (!indoors) return;
  eyes.fov = THREE.MathUtils.clamp(eyes.fov + e.deltaY * .03, 30, 85);
  eyes.updateProjectionMatrix();
});

// ---------------------------------------------------------------- guided tour
const tourBox = $("#tour");
let step = -1;
let flowBefore = false;
export function startTour() { closePanel(); $("#hint").style.opacity = 0; flowBefore = flowGroups.instruments.g.visible; goToStep(0); }
// The team's render of the room for each tour step, in the order of TOUR.
const TOUR_PICS = ["reception", "washing", "washing", "packing", "sterilizers", "service-zone", "unloading", "sterile-store", "distribution"];
function goToStep(i) {
  step = i;
  $("#legend").style.display = i >= 0 && i < TOUR.length ? "none" : "";
  $("#b-tour").classList.toggle("active", i >= 0 && i < TOUR.length);
  if (i < 0 || i >= TOUR.length) {
    if (!tourBox.classList.contains("closed") && !flowBefore && flowGroups.instruments.g.visible) $('#toolbar [data-flow="instruments"]').click();
    tourBox.classList.add("closed"); highlight([]); step = -1; updateMargins(); return;
  }
  const v = TOUR[i];
  if (!flowGroups.instruments.g.visible) $('#toolbar [data-flow="instruments"]').click();
  highlight([...floors.filter((s) => v.rooms.includes(s.userData.num)), ...objects.filter((o) => v.codes.includes(o.userData.code) && !o.userData.reserved)]);
  tourBox.innerHTML = `${TOUR_PICS[i] ? `<img class="t-pic" src="img/rooms/${TOUR_PICS[i]}.webp" alt="">` : ""}<h3>${v.title}</h3><p>${v.text}</p>
    ${v.codes.length ? `<div class="links">${v.codes.map((c) => `<button data-code="${c}">${EQUIPMENT[c].name}</button>`).join("")}</div>` : ""}
    <div class="bar"><button data-p${i ? "" : " disabled"}>${X.back}</button><div class="steps">${TOUR.map((_, k) => `<i class="${k <= i ? "done" : ""}"></i>`).join("")}</div>
    <button class="strong" data-n>${i === TOUR.length - 1 ? X.finish : X.next}</button><button data-q>${X.leave}<span>${X.leaveTail}</span></button></div>`;
  tourBox.classList.remove("closed");
  const pts = v.codes.includes("WD") ? PLAN.items.filter((it) => it.code === "WD").flatMap((it) => it.poly) : v.rooms.flatMap((n) => ROOM[n].poly);
  const [cx, cy, w, hh] = box(pts);
  frameArea(cx, cy, w, hh);
  $("[data-p]", tourBox).onclick = () => goToStep(Math.max(0, i - 1));
  $("[data-n]", tourBox).onclick = () => { if (i === TOUR.length - 1) { overview(false); } else goToStep(i + 1); };
  $("[data-q]", tourBox).onclick = () => goToStep(-1);
  $$("[data-code]", tourBox).forEach((b) => (b.onclick = () => showEquipment(b.dataset.code)));
}
$("#b-tour").addEventListener("click", startTour);

// ---------------------------------------------------------------- drawing loop
function resize() {
  const { clientWidth: w, clientHeight: hh } = host;
  if (!w) return;
  labelsDirty = true;
  renderer.setSize(w, hh); labels.setSize(w, hh);
  eyes.aspect = w / hh; eyes.updateProjectionMatrix();
  camera.aspect = w / hh; camera.updateProjectionMatrix();
  fitView(); updateMargins();
  if (step < 0 && panel.classList.contains("closed")) {
    anim = null;
    camera.position.copy(P(...HOME_VIEW.cam));
    controls.target.copy(P(...HOME_VIEW.target));
  }
}
let lastZoom = 0;
function adaptLabels() {
  const zoom = host.clientHeight / (2 * Math.tan(camera.fov*Math.PI/360) * controls.getDistance());
  if (Math.abs(zoom - lastZoom) < 0.3) return;
  lastZoom = zoom;
  host.classList.toggle("far", zoom < 11);
  host.classList.toggle("near", zoom > 34);
  // the name shows as soon as it fits in the room
  for (const el of $$(".room", host)) {
    const width = box(ROOM[+el.dataset.num].poly)[2];
    el.classList.toggle("named", zoom * width > el.textContent.length * 6.4 + 22);
  }
}
addEventListener("resize", resize);
// Hides the labels that overlap; rooms come first, then machines.
let labelsDirty = true;
controls.addEventListener("change", () => { labelsDirty = true; });
function spaceLabels() {
  const taken = [];
  const elements = [...$$(".lift", host), ...$$(".room", host), ...$$(".code", host)];
  const rects = elements.map(el => el.getBoundingClientRect());
  elements.forEach((el, i) => {
    const r = rects[i];
    const margin = el.classList.contains("room") ? 0 : 1;
    const covered = taken.some(b => r.left < b.right + 2 && r.right > b.left - 2 &&
      r.top < b.bottom + margin && r.bottom > b.top - margin);
    el.style.opacity = covered ? "0" : "1";
    if (!covered) taken.push(r);
  });
  labelsDirty = false;
}
// frames left to draw before the 3D pauses
let previous = performance.now(), framesLeft = 120;
function wake(n = 45) { framesLeft = Math.max(framesLeft, n); }
for (const ev of ["pointerdown", "pointerup", "wheel", "click", "keydown", "input"]) addEventListener(ev, () => wake(), { passive: true });
controls.addEventListener("change", () => wake(12));
renderer.setAnimationLoop((t) => {
  if (!$("#explore").classList.contains("active") || view !== "3d") return;
  const dt = Math.max(0, Math.min(0.05, (t - previous) / 1000)); previous = t;
  if (anim) {
    const k = Math.min(1, (t - anim.t0) / anim.duration), e = ease(k);
    camera.position.lerpVectors(anim.p0, anim.p1, e);
    controls.target.lerpVectors(anim.c0, anim.c1, e);
    if (k >= 1) anim = null;
  }
  for (const { g, dots } of Object.values(flowGroups)) {
    if (!g.visible) continue;
    for (const b of dots) { const u = b.userData; u.t = (u.t + dt * (1.6 / u.curve.getLength())) % 1; b.position.copy(u.curve.getPoint(u.t)); }
  }
  const piping = moveLayers(dt);
  const moving = applyOffset(dt);
  if (!anim && !moving && !piping && framesLeft-- <= 0 && !Object.values(flowGroups).some((f) => f.g.visible)) return;
  if (moving) labelsDirty = true;
  if (indoors) {
    if (!showPicture) renderer.render(scene, eyes);
    return;
  }
  controls.update();
  adaptLabels();
  renderer.render(scene, camera);
  labels.render(scene, camera);
  if (labelsDirty && labels.domElement.style.display !== "none") spaceLabels();
});

// ---------------------------------------------------------------- floor plan and dimensioned plan
const planBox = html(`<div id="flat" hidden><div class="canvas"></div></div>`);
$("#explore").append(planBox);
const canvas = $(".canvas", planBox);
let drawing = null, drawingSize = [1, 1], pan2 = { s: 1, x: 0, y: 0 };
const applyPan = () => drawing && (drawing.style.transform = `translate(${pan2.x}px,${pan2.y}px) scale(${pan2.s})`);
function fitPlan() {
  if (!drawing || planBox.hidden || !planBox.clientWidth) return;
  const high = $("#toolbar").offsetHeight + 20, low = 76;
  const [nw, nh] = drawingSize, cw = planBox.clientWidth, ch = planBox.clientHeight - high - low;
  const s = Math.min(cw / nw, ch / nh) * 0.97;
  pan2 = { s, x: (cw - nw * s) / 2, y: high + (ch - nh * s) / 2 };
  applyPan();
}
// keeps the selection visible, left of the panel
function centerPlan() {
  const marked = [...canvas.querySelectorAll(".marked")];
  if (!marked.length || panel.classList.contains("closed")) return;
  const zone = planBox.getBoundingClientRect(), free = zone.width - panel.offsetWidth - 24;
  const r = marked.map((x) => x.getBoundingClientRect());
  const cx = (Math.min(...r.map((b) => b.left)) + Math.max(...r.map((b) => b.right))) / 2 - zone.left;
  const cy = (Math.min(...r.map((b) => b.top)) + Math.max(...r.map((b) => b.bottom))) / 2 - zone.top;
  const high = $("#toolbar").offsetHeight + 20;
  if (cx > 40 && cx < free - 40 && cy > high && cy < zone.height - 60) return;
  pan2.x += free / 2 - cx; pan2.y += (high + zone.height - 60) / 2 - cy;
  drawing.style.transition = "transform .35s ease"; applyPan();
  setTimeout(() => drawing && (drawing.style.transition = ""), 380);
}
export function setView(v) {
  if (v === view && (v === "3d" || drawing)) return;
  view = v;
  const flat = v !== "3d";
  $("#explore").classList.toggle("v2d", flat);
  $("#explore").classList.toggle("measured", v === "dimensions");
  $$("#g-view button").forEach((b) => b.classList.toggle("active", b.dataset.view === v));
  closePanel();
  planBox.hidden = !flat;
  if (!flat) { resize(); return; }
  leaveInside(); goToStep(-1);
  canvas.innerHTML = v === "plan" ? planSvg() : dimensionedSvg();
  drawing = canvas.firstElementChild;
  drawingSize = [+drawing.getAttribute("width"), +drawing.getAttribute("height")];
  fitPlan();
  if (v === "plan") {
    $$("[data-flow]", $("#toolbar")).forEach((b) => $(`g[data-flow="${b.dataset.flow}"]`, canvas)?.setAttribute("display", b.classList.contains("active") ? "" : "none"));
  }
}
$$("#g-view button").forEach((b) => (b.onclick = () => setView(b.dataset.view)));
$$("#toolbar [data-flow]").forEach((b) => b.addEventListener("click", () => $(`g[data-flow="${b.dataset.flow}"]`, canvas)?.setAttribute("display", b.classList.contains("active") ? "" : "none")));
addEventListener("resize", fitPlan);
// drag, pinch or wheel; a short press opens the panel
const fingers = new Map(); let pinch = null, planPress = null;
planBox.addEventListener("pointerdown", (e) => {
  bubble.hidden = true;
  planBox.setPointerCapture(e.pointerId); fingers.set(e.pointerId, [e.clientX, e.clientY]); pinch = null;
  planPress = fingers.size === 1 ? { x: e.clientX, y: e.clientY, t: performance.now() } : null;
});
planBox.addEventListener("pointermove", (e) => {
  if (!fingers.has(e.pointerId)) return;
  const [px, py] = fingers.get(e.pointerId);
  fingers.set(e.pointerId, [e.clientX, e.clientY]);
  if (fingers.size === 1) { pan2.x += e.clientX - px; pan2.y += e.clientY - py; }
  else if (fingers.size === 2) {
    const [a, b] = [...fingers.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), r = planBox.getBoundingClientRect();
    if (pinch) zoomPlan(d / pinch, [(a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top]);
    pinch = d;
  }
  applyPan();
});
const release = (e) => {
  fingers.delete(e.pointerId); pinch = null;
  if (e.type !== "pointerup" || !planPress || view === "3d") return;
  const short = Math.hypot(e.clientX - planPress.x, e.clientY - planPress.y) < 8 && performance.now() - planPress.t < 500;
  planPress = null;
  if (!short) return;
  const el = document.elementFromPoint(e.clientX, e.clientY);
  const c = el?.closest?.("[data-code]"), l = el?.closest?.("[data-num]");
  if (c && canvas.contains(c)) showEquipment(c.dataset.code);
  else if (l && canvas.contains(l)) showRoom(+l.dataset.num);
  else closePanel();
};
planBox.addEventListener("pointerup", release); planBox.addEventListener("pointercancel", release);
planBox.addEventListener("wheel", (e) => { e.preventDefault(); const r = planBox.getBoundingClientRect(); zoomPlan(Math.exp(-e.deltaY * 0.0015), [e.clientX - r.left, e.clientY - r.top]); applyPan(); }, { passive: false });
function zoomPlan(f, [mx, my]) {
  const s = Math.min(6, Math.max(0.05, pan2.s * f)); f = s / pan2.s;
  pan2.x = mx - (mx - pan2.x) * f; pan2.y = my - (my - pan2.y) * f; pan2.s = s;
}


// ---------------------------------------------------------------- list of rooms, on wide screens
const list = html(`<aside id="rooms">
  <input class="search" type="search" placeholder="${X.findRoom}" aria-label="${X.findRoom}">
  <div>${Object.entries(ZONES).map(([k, z]) => `<section><h3><i style="background:${z.color}"></i>${z.name}</h3>${PLAN.rooms.filter((r) => r.zone === k).sort((a, b) => a.num - b.num)
    .map((r) => `<button data-room="${r.num}"><span>${r.num}</span>${shortName(r.name)}</button>`).join("")}</section>`).join("")}</div>
</aside>`);
$("#explore").prepend(list);
// A room is also found by the equipment standing in it ("autoclave" finds the sterilizer rooms).
const roomWords = Object.fromEntries(PLAN.rooms.map((r) => {
  const codes = new Set(allEquipment.filter((it) => !it.overhead && inside([it.x, it.y], r.poly)).map((it) => it.code));
  for (const [c, e] of Object.entries(EQUIPMENT)) if (e.rooms?.includes(r.num)) codes.add(c);
  return [r.num, plain([r.num, r.name, ...[...codes].map((c) => `${nameOf(c)} ${T.aliases?.[c] || ""}`)].join(" "))];
}));
list.append(html(`<p class="empty" hidden>${T.noRoom}</p>`));
$(".search", list).addEventListener("input", (e) => {
  const q = plain(e.target.value.trim());
  $$("section", list).forEach((sec) => {
    $$("button", sec).forEach((b) => (b.hidden = !roomWords[b.dataset.room].includes(q)));
    sec.hidden = $$("button:not([hidden])", sec).length === 0;
  });
  $(".empty", list).hidden = $$("section:not([hidden])", list).length > 0;
});
list.addEventListener("click", (e) => {
  const b = e.target.closest("[data-room]");
  if (!b) return;
  if (view === "3d") selectRoom(+b.dataset.room, true); else showRoom(+b.dataset.room);
});
list.addEventListener("pointerover", (e) => {
  const n = +e.target.closest("[data-room]")?.dataset.room;
  hover(n ? { num: n, object: floors.find((q) => q.userData.num === n) } : null);
  $$(".aimed", canvas).forEach((x) => x.classList.remove("aimed"));
  if (n) $(`.p-room[data-num="${n}"]`, canvas)?.classList.add("aimed");
});
list.addEventListener("pointerleave", () => { hover(null); $$(".aimed", canvas).forEach((x) => x.classList.remove("aimed")); });
// name under the mouse on the plan
planBox.addEventListener("pointermove", (e) => {
  if (e.pointerType !== "mouse" || e.buttons || view === "3d") return void (bubble.hidden = true);
  const el = document.elementFromPoint(e.clientX, e.clientY)?.closest?.("[data-code], [data-num]");
  if (el && canvas.contains(el)) placeBubble(nameUnder(el.dataset.code ? { code: el.dataset.code } : { num: +el.dataset.num }), e); else bubble.hidden = true;
});
planBox.addEventListener("pointerleave", () => (bubble.hidden = true));

export function show() { if (view === "3d") resize(); else fitPlan(); }
export function closeTop() { // Escape: closes the Layers menu, the panel, the tour, then leaves the inside view
  if (!layersMenu.hidden) { layersMenu.hidden = true; layersButton.setAttribute("aria-expanded", "false"); }
  else if (!panel.classList.contains("closed")) closePanel(); else if (step >= 0) goToStep(-1); else if (indoors) $("#b-inside").click();
}
export function moveTour(by) { if (step >= 0) $(by > 0 ? "[data-n]" : "[data-p]", tourBox).click(); }
export { goInside };
// The hint sits above the legend, whose height changes with the layer shown.
new ResizeObserver(() => $("#explore").style.setProperty("--legend-h", $("#legend").offsetHeight + "px")).observe($("#legend"));
resize();
$('#toolbar [data-flow="instruments"]').click();
