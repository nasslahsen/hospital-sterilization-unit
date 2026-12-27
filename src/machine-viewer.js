// One machine of the unit in 3D, on its own, to turn with the mouse or a finger.
// It is built by the same code as the 3D model of the unit (furniture.js).
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { equipment } from "./floor-plan.js";
import { lighting, furnish } from "./furniture.js";

const PASS_THROUGH = new Set(["WD", "EW", "TW", "ST", "LT", "HB", "HM", "HD", "HC"]);
const P = (x, y, z = 0) => new THREE.Vector3(x, z, -y);
const EMPTY_PLAN = { rooms: [], doors: [], windows: [], lifts: [], T_INT: 0.1 };

const own = (e, code) => e.code === code && !e.reserved && (!e.overhead || code === "AHU" || code === "RL");
export const hasModel = (code) => equipment.some((it) => own(it, code));

function build(scene, code) {
  const it = { ...equipment.find((e) => own(e, code)), x: 0, y: 0 };
  const { w, l, high } = it;
  const pass = PASS_THROUGH.has(code);
  const body = new THREE.MeshStandardMaterial({ color: pass ? 0xe3e8ec : 0xe0e4e8, metalness: pass ? 0.38 : 0, roughness: pass ? 0.42 : 0.8 });
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, high, l), body);
  m.position.set(0, high / 2, 0);
  m.castShadow = true;
  if (pass) {
    // Two faces, one on each side of the wall, as in the unit.
    const horizontal = ["HM", "HD", "HC"].includes(code);
    for (const side of [-1, 1]) {
      const face = new THREE.Group();
      face.rotation.y = horizontal ? (side > 0 ? 0 : Math.PI) : side * Math.PI / 2;
      face.userData = { depth: (horizontal ? l : w) / 2, width: horizontal ? w : l };
      m.add(face);
    }
  }
  scene.add(m);
  if (pass && !["HM", "HD", "HC", "HB"].includes(code)) {
    // The side panels of a pass-through machine: plinth, cap, panel seams and a vent grille.
    const dark = new THREE.MeshStandardMaterial({ color: 0x2c3a46, roughness: 0.7 });
    const seam = new THREE.MeshStandardMaterial({ color: 0x9aa6b0, roughness: 0.5 });
    const add = (mat, x, y, z, sx, sy, sz) => { const b = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), mat); b.position.set(x, y, z); b.castShadow = true; scene.add(b); };
    add(dark, 0, 0.04, 0, w + 0.006, 0.08, l + 0.006);
    add(seam, 0, high + 0.008, 0, w + 0.01, 0.016, l + 0.01);
    for (const s of [-1, 1]) {
      for (const f of [-1 / 6, 1 / 6]) add(seam, f * w, high / 2 + 0.04, s * (l / 2 + 0.002), 0.006, high - 0.1, 0.004);
      for (let k = 0; k < 8; k++) add(dark, w / 3, high - 0.16 - k * 0.03, s * (l / 2 + 0.003), w * 0.22, 0.01, 0.004);
    }
  }
  furnish(scene, EMPTY_PLAN, P, [it], [m], PASS_THROUGH, new THREE.Group(), () => false);
  const door = pass && !["HM", "HD", "HC"].includes(code);
  // Where the front looks: the door side, or +x when the item is turned along its length.
  return { w, l, high, door, front: door || (!pass && l > w) ? Math.PI / 2 : 0 };
}

// The scene of one machine: lights, a soft contact shadow and the model, framed by a sphere.
// The live view and the start pictures use it, so both show the machine exactly alike.
function stage(renderer, code) {
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.02;
  const scene = new THREE.Scene();
  lighting(scene, renderer);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xb9c4d2, 1.1));
  const sun = new THREE.DirectionalLight(0xfff6ec, 1.6);
  sun.position.set(2, 10, 4);
  scene.add(sun);
  const { front } = build(scene, code);
  // The camera frames the sphere around the machine, whatever its shape.
  const bounds = new THREE.Box3();
  scene.traverse((o) => { if (o.isMesh) bounds.expandByObject(o); });
  // A soft contact shadow: a blurred patch under the base, never a hard cast shape.
  const blur = document.createElement("canvas");
  blur.width = blur.height = 256;
  const g = blur.getContext("2d"), grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  grad.addColorStop(0, "rgba(20,40,75,0.30)"); grad.addColorStop(0.55, "rgba(20,40,75,0.14)"); grad.addColorStop(1, "rgba(20,40,75,0)");
  g.fillStyle = grad; g.fillRect(0, 0, 256, 256);
  const foot = bounds.getSize(new THREE.Vector3()), mid = bounds.getCenter(new THREE.Vector3());
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(foot.x * 1.7 + 0.3, foot.z * 1.7 + 0.3), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(blur), transparent: true, depthWrite: false }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(mid.x, 0.002, mid.z);
  scene.add(floor);
  const sphere = bounds.getBoundingSphere(new THREE.Sphere());
  // Pass-through machines face the camera with a door; the others at three quarters.
  const angle = front + 0.55;
  const direction = new THREE.Vector3(Math.sin(angle), 0.42, Math.cos(angle)).normalize();
  return { scene, front, angle, sphere, direction };
}
// Where the camera starts: far enough for the sphere to fit the narrower side of the view.
function startDistance(camera, sphere) {
  const half = Math.min(THREE.MathUtils.degToRad(camera.fov / 2), Math.atan(Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect));
  return (sphere.radius * 1.12) / Math.sin(half);
}

// The first frame of the live view, square, as a picture. A square picture shown with
// object-fit: contain matches the live view on any screen, wide or tall, because the
// machine is framed on the narrower side. Used to make public/img/machines/start/*.webp.
export function startPicture(code, size = 1200) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(size, size, false);
  const { scene, sphere, direction } = stage(renderer, code);
  const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 60);
  camera.position.copy(sphere.center).addScaledVector(direction, startDistance(camera, sphere));
  camera.lookAt(sphere.center);
  renderer.render(scene, camera);
  const url = renderer.domElement.toDataURL("image/webp", 0.86);
  renderer.dispose();
  renderer.forceContextLoss();
  return url;
}

// Shows the machine in `host` and returns a function that frees the GPU when the page closes.
export function showMachine(host, code) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  host.append(renderer.domElement);
  const { scene, front, angle, sphere, direction } = stage(renderer, code);
  const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 60);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.copy(sphere.center);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.maxPolarAngle = Math.PI * 0.49;
  controls.minPolarAngle = Math.PI * 0.2;
  // The back of a machine is a plain box: the view stays on the front and sides.
  controls.minAzimuthAngle = front - 1.1;
  controls.maxAzimuthAngle = front + 1.1;
  // No zoom with the wheel, so the page scrolls over the view.
  controls.enableZoom = false;
  // One rule for every machine: a slow swing across the front, paused while it is dragged
  // and taken up again 3 s after release, from where it was left. Nothing swings when the
  // system asks for reduced motion.
  const motion = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  const PERIOD = 4200, PAUSE = 3000, BLEND = 1200;
  let sway = motion, moved = false, resumeAt = 0, from = null, blendStart = 0;
  let t0 = performance.now();
  controls.addEventListener("start", () => { sway = false; moved = true; resumeAt = 0; });
  controls.addEventListener("end", () => { if (motion) resumeAt = performance.now() + PAUSE; });

  const resize = () => {
    const { width, height } = host.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    renderer.domElement.style.cssText = "width:100%;height:100%;display:block;touch-action:pan-y";
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    const distance = startDistance(camera, sphere);
    controls.minDistance = distance * 0.5;
    controls.maxDistance = distance * 1.8;
    if (!moved) camera.position.copy(sphere.center).addScaledVector(direction, distance);
  };
  const watch = new ResizeObserver(resize);
  watch.observe(host);
  resize();
  let frame = 0;
  const offset = new THREE.Vector3();
  const loop = (now) => {
    frame = requestAnimationFrame(loop);
    if (!sway && resumeAt && now > resumeAt) {
      // Take the swing up at the phase nearest the current angle, and ease into it.
      const az = controls.getAzimuthalAngle();
      t0 = now - Math.acos(THREE.MathUtils.clamp((az - front) / (angle - front), -1, 1)) * PERIOD;
      from = az; blendStart = now; resumeAt = 0; sway = true;
    }
    if (sway && now) {
      // A slow swing from one side to the other, never round the back.
      let a = front + (angle - front) * Math.cos((now - t0) / PERIOD);
      if (from !== null) {
        const k = Math.min(1, (now - blendStart) / BLEND);
        a = from + (a - from) * k * k * (3 - 2 * k);
        if (k === 1) from = null;
      }
      offset.copy(camera.position).sub(controls.target);
      const r = Math.hypot(offset.x, offset.z);
      camera.position.set(controls.target.x + r * Math.sin(a), camera.position.y, controls.target.z + r * Math.cos(a));
    }
    controls.update();
    renderer.render(scene, camera);
  };
  loop();
  return () => {
    cancelAnimationFrame(frame);
    watch.disconnect();
    controls.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    renderer.domElement.remove();
  };
}

// Still picture of a machine, for the cards of the equipment list. One small renderer is shared.
let still = null;
const stills = new Map();
export function snapshot(code) {
  if (stills.has(code)) return stills.get(code);
  if (!hasModel(code)) return null;
  still ??= (() => {
    const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    r.setPixelRatio(1);
    r.setSize(560, 560, false);
    r.toneMapping = THREE.NeutralToneMapping;
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFSoftShadowMap;
    return r;
  })();
  const scene = new THREE.Scene();
  lighting(scene, still);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xb9c4d2, 1.1));
  const sun = new THREE.DirectionalLight(0xfff6ec, 1.6);
  sun.position.set(3, 6, 4);
  sun.castShadow = true;
  scene.add(sun);
  const { w, l, high, front } = build(scene, code);
  const size = Math.max(w, l, high);
  const box = new THREE.Box3().setFromObject(scene);
  const centre = box.getCenter(new THREE.Vector3());
  const camera = new THREE.PerspectiveCamera(28, 1, 0.05, 60);
  const angle = front + 0.6, distance = size * 2.6 + 0.4;
  camera.position.set(centre.x + Math.sin(angle) * distance, high * 0.7 + size * 0.45, centre.z + Math.cos(angle) * distance);
  camera.lookAt(centre.x, high * 0.46, centre.z);
  still.render(scene, camera);
  const url = still.domElement.toDataURL("image/webp", 0.9);
  stills.set(code, url);
  return url;
}
