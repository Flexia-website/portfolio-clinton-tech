import * as THREE from "three";
import { buildChiron3D } from "./vehicles/chiron3d.js";
import { route, along } from "./route.js";
import { buildFaceted } from "./characters/faceted.js";
import { buildPleasurePark } from "./places/pleasurepark/world.js";

const canvas = document.getElementById("ride");
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
const camera = new THREE.PerspectiveCamera(55, 1, .1, 700);
const pointer = { x: 0, y: 0 };
addEventListener("pointermove", e => { pointer.x = e.clientX / innerWidth - .5; pointer.y = e.clientY / innerHeight - .5; });
let w, h, driving = false;

// the flat: scrolling through #flat walks from the front door through the rooms
const section = document.getElementById("flat");
const eye = new THREE.PerspectiveCamera(70, 1, .05, 200);
let flat;
import("./places/lagosflat/interior.js").then(async m => { flat = await m.buildInterior({ renderer }); desk(flat.three); plan();  });
const path = [[[0,1.9,11],[-4,1.3,4]], [[-2,2.3,-1],[-5,.8,-11]], [[-3.6,2.1,-2.4],[-6,.85,-.4]], [[2,2.3,-2],[8,.8,-10]]]
  .map(pair => pair.map(v => new THREE.Vector3(...v)));
const look = new THREE.Vector3();
let legs;
function plan() {
  const chair = stand[2], side = new THREE.Vector3(-4.9, 0, -1);
  const boxes = [...window.__flat.colliders, { minX: chair.x - .8, maxX: chair.x + .8, minZ: chair.z - .4, maxZ: chair.z + 1.1 }];
  legs = [route(stand[0], stand[1], boxes), [...route(stand[1], side, boxes), chair], [chair, ...route(side, stand[3], boxes)]];
  window.__legs = legs;
}
const part = (parent, geometry, color, x, y, z, glow) => {
  const m = new THREE.Mesh(geometry, glow ? new THREE.MeshBasicMaterial({ color }) : new THREE.MeshLambertMaterial({ color }));
  m.position.set(x, y, z); parent.add(m); return m;
};
const cube = (w, h, d) => new THREE.BoxGeometry(w, h, d), rod = (r, h) => new THREE.CylinderGeometry(r, r, h, 16);
let headset;
function desk(room) {
  const g = new THREE.Group(); g.position.copy(stand[2]); room.add(g);
  // chair
  part(g, cube(.56, .09, .54), 0x1b1d24, 0, .49, -.04); part(g, cube(.54, .8, .08), 0x1b1d24, 0, .98, -.34);
  part(g, cube(.08, .7, .02), 0x2b3dff, 0, .98, -.385); part(g, rod(.04, .4), 0x8a8f99, 0, .25, -.04); part(g, rod(.3, .05), 0x1b1d24, 0, .05, -.04);
  // desk
  part(g, cube(1.6, .06, .7), 0x8a5a33, 0, .76, .72);
  for (const x of [-.74, .74]) part(g, cube(.06, .74, .62), 0x22252e, x, .37, .72);
  // laptop, mouse, mug
  part(g, cube(.46, .025, .31), 0xb9bec8, 0, .805, .6);
  const lid = new THREE.Group(); lid.position.set(0, .81, .76); lid.rotation.x = .22; g.add(lid);
  part(lid, cube(.46, .31, .018), 0x22252e, 0, .155, 0); part(lid, cube(.42, .27, .004), 0x0b1030, 0, .155, -.012, true);
  [[.24, 0xffc61a], [.31, 0x9fb0ff], [.18, 0x5be0a0], [.27, 0x9fb0ff]].forEach(([w, c], i) => part(lid, cube(w, .018, .002), c, .18 - w / 2, .25 - i * .055, -.016, true));
  part(g, cube(.07, .035, .11), 0x15171d, -.38, .808, .55);
  part(g, rod(.05, .11), 0xffc61a, .62, .845, .55);
  // microphone on its stand
  part(g, rod(.08, .025), 0x15171d, .42, .8, .78); part(g, rod(.012, .28), 0x8a8f99, .42, .94, .78);
  part(g, rod(.045, .14), 0x15171d, .42, 1.12, .78);
  // headset, worn on the head joint
  headset = new THREE.Group(); driver.rig.head.add(headset); headset.position.y = .13;
  part(headset, new THREE.TorusGeometry(.15, .018, 8, 24, Math.PI), 0x2b3dff, 0, 0, 0);
  for (const x of [-.15, .15]) part(headset, cube(.05, .11, .09), 0x15171d, x, -.01, 0);
  headset.visible = false;
}
function sit(on) {
  const { legL, legR, armL, armR } = driver.rig;
  if (headset) headset.visible = on;
  if (!on) return;
  for (const arm of [armL, armR]) arm.elbow.rotation.x = -1.1;
  for (const leg of [legL, legR]) if (leg.ankle) leg.ankle.rotation.x = 0;
  driver.root.position.y = -.36; driver.root.rotation.y = 0;
  for (const leg of [legL, legR]) { leg.hip.rotation.x = -1.5; leg.knee.rotation.x = 1.5; }
  for (const arm of [armL, armR]) arm.shoulder.rotation.x = -.45;
}
const stand = [[-1.6, 0, 7], [-3.2, 0, -4.2], [-6, 0, -1], [4.6, 0, -5.6]].map(v => new THREE.Vector3(...v));
const caption = document.getElementById("room");
const rooms = [
  "Welcome in. I'm Clinton, a software developer and technical graphic designer building under the Clinton Tech brand.",
  "What I cook up: websites, brand identities and the deployment behind them, from first sketch to live domain.",
  "This is where the work happens: laptop open, headset on, mic ready. Tell me what you want built.",
  "After hours: Python and JavaScript, automation in Termux, vector artwork in CorelDRAW, and 3D worlds like this one."
];
// progress through #flat: 0-.45 park, step out and walk to the door; then inside
const progress = () => {
  const r = section.getBoundingClientRect();
  if (driving || r.top > 0 || r.bottom < innerHeight * .6) return -1;
  return THREE.MathUtils.clamp(-r.top / (r.height - innerHeight), 0, 1);
};
const fade = document.getElementById("fade");
function renderFlat(p) {
  if (!flat || p < .5) return false;
  const s = THREE.MathUtils.clamp((p - .55) / .45, 0, 1) * (path.length - 1);
  const i = Math.min(path.length - 2, s | 0), f = s - i;
  eye.position.lerpVectors(path[i][0], path[i + 1][0], f);
  look.lerpVectors(path[i][1], path[i + 1][1], f);
  look.x += pointer.x * 4; look.y -= pointer.y * 2;
  eye.lookAt(look);
  // the character walks room to room and stops to face the visitor
  const me = driver.root, t = THREE.MathUtils.clamp((f - .28) / .44, 0, 1);
  const from = stand[i], to = stand[i + 1], moving = t > 0 && t < 1;
  if (me.parent !== flat.three) flat.three.add(me);
  me.visible = true;
  const heading = along(legs[i], t, me.position);
  me.rotation.y = moving ? heading : Math.atan2(eye.position.x - me.position.x, eye.position.z - me.position.z);
  stride();
  sit(!moving && me.position.distanceTo(stand[2]) < .1);
  const text = rooms[Math.round(s)];
  if (caption.textContent !== text) caption.textContent = text;
  eye.aspect = w / h; eye.fov = w < h ? 85 : 65; eye.updateProjectionMatrix();
  renderer.render(flat.three, eye);
  return true;
}

// the open world
const park = await buildPleasurePark({ renderer });
const scene = park.three;
const model = buildChiron3D("#2b3dff");
const bounds = new THREE.Box3().setFromObject(model), dim = bounds.getSize(new THREE.Vector3());
const k = 5 / Math.max(dim.x, dim.z);
model.scale.multiplyScalar(k); model.position.y -= bounds.min.y * k;
const car = new THREE.Group(); car.add(model); scene.add(car);

// the driver, and the house that leads into the flat
const driver = buildFaceted({ body: "male", skin: "#6b4026", hair: "short", hairColor: "#15100c", top: "hoodie", topColor: "#1f8a4c", bottomColor: "#20263a", shoeColor: "#eeeeee" });
driver.root.visible = false; scene.add(driver.root);
const DOOR = new THREE.Vector3(0, 0, 128);
const block = (bw, bh, bd, color, x, y, z, glow) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), glow ? new THREE.MeshBasicMaterial({ color }) : new THREE.MeshLambertMaterial({ color }));
  m.position.set(x, y, z); scene.add(m); return m;
};
block(14, 7, 7, 0xe8d3a8, 0, 3.5, 132); block(15, .6, 8, 0x8a3b22, 0, 7.3, 132);
block(2.4, 3.4, .2, 0xffc61a, 0, 1.7, 128.45, true);
for (const x of [-4.5, 4.5]) block(2.6, 2, .2, 0x9fd4ff, x, 3.4, 128.45, true);
block(3, .08, 16, 0xc9b28c, 0, .14, 120);
const sign = document.createElement("canvas"); sign.width = 512; sign.height = 96;
const ink = sign.getContext("2d"); ink.fillStyle = "#0b1030"; ink.fillRect(0, 0, 512, 96);
ink.fillStyle = "#ffc61a"; ink.font = "700 56px sans-serif"; ink.textAlign = "center"; ink.fillText("MY LAGOS FLAT", 256, 68);
const board = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sign) }));
board.position.set(0, 5.2, 128.3); board.rotation.y = Math.PI; scene.add(board);

// steps follow the distance actually covered, and settle to a stand when he stops
let phase = 0, gait = 0;
const before = new THREE.Vector3();
function stride() {
  const me = driver.root.position, moved = Math.hypot(me.x - before.x, me.z - before.z);
  before.copy(me);
  if (moved < 1.5) phase += moved * 4.4;
  gait += ((moved > .002 ? 1 : 0) - gait) * .18;
  const { legL, legR, armL, armR } = driver.rig;
  for (const [leg, arm, offset] of [[legL, armL, 0], [legR, armR, Math.PI]]) {
    const a = phase + offset, swing = Math.sin(a) * gait;
    leg.hip.rotation.x = -swing * .5;
    leg.knee.rotation.x = (Math.max(0, Math.cos(a)) * .95 + .06) * gait;   // bends while the foot swings through
    if (leg.ankle) leg.ankle.rotation.x = -Math.sin(a - .6) * .22 * gait;
    arm.shoulder.rotation.x = swing * .42;
    arm.elbow.rotation.x = -(.18 + Math.max(0, -swing) * .45) * gait;
  }
  me.y += Math.abs(Math.cos(phase)) * .045 * gait;
}
const folk = [
  [{ body: "female", skin: "#7a4a2c", hair: "bun", top: "tee", topColor: "#e0533d", bottomColor: "#22304f" }, -.5, 119],
  [{ body: "male", skin: "#5a3620", hair: "afro", top: "tee", topColor: "#ffc61a", bottomColor: "#333844" }, .7, 123],
  [{ body: "female", skin: "#8a5536", hair: "braids", top: "hoodie", topColor: "#2b3dff", bottomColor: "#1d1f27" }, 4.2, 120]
].map(([look, x, z]) => {
  const who = buildFaceted(look); who.root.position.set(x, .15, z); scene.add(who.root); return who;
});
folk[0].root.rotation.y = Math.PI / 2; folk[1].root.rotation.y = -Math.PI / 2;
let toDoor;
function stroll(now) {   // the third person walks up and down beside the path
  const who = folk[2], a = now / 3200;
  who.root.position.z = 120 + Math.sin(a) * 5;
  who.root.rotation.y = Math.cos(a) > 0 ? 0 : Math.PI;
  for (const [leg, arm, side] of [[who.rig.legL, who.rig.armL, 1], [who.rig.legR, who.rig.armR, -1]]) {
    const swing = Math.sin(now / 170) * side * Math.min(1, Math.abs(Math.cos(a)) * 3);
    leg.hip.rotation.x = -swing * .4; leg.knee.rotation.x = Math.max(0, -swing) * .7; arm.shoulder.rotation.x = swing * .35;
  }
}
function arrive(p, dt) {
  sit(false);
  if (driver.root.parent !== scene) scene.add(driver.root);
  car.position.set(0, window.__park._groundInfo(0, 112).y + .1, 112); car.rotation.y = heading = Math.PI;
  const out = THREE.MathUtils.smoothstep(p, .06, .14), walk = THREE.MathUtils.clamp((p - .14) / .34, 0, 1);
  const me = driver.root;
  me.visible = p > .06 && walk < 1;
  const start = new THREE.Vector3(0, 0, 114.2);
  toDoor ||= route(start, DOOR, [...window.__world.colliders, ...folk.slice(0, 2).map(({ root: r }) => ({ minX: r.position.x - .4, maxX: r.position.x + .4, minZ: r.position.z - .4, maxZ: r.position.z + .4 }))], .7);
  if (walk > 0) me.rotation.y = along(toDoor, walk, me.position);
  else { me.position.set(0, 0, 112.6 + out * 1.6); me.rotation.y = 0; }
  me.position.y = .15;
  stride();
  goal.set(5, 3, me.position.z - 3.5);
  camera.position.lerp(goal, calm ? 1 : .1);
  camera.lookAt(0, 1.3, me.position.z + .3);
  stroll(calm ? 0 : performance.now());
  park.update(dt);
  renderer.render(scene, camera);
}

// auto ride follows the park's perimeter loop; drive mode lets the visitor steer
let angle = Math.PI / 2, heading = 0, speed = 0, last = scrollY, t0 = performance.now();
const held = new Set();
const keys = { ArrowUp: "gas", ArrowDown: "back", ArrowLeft: "left", ArrowRight: "right", w: "gas", s: "back", a: "left", d: "right" };
addEventListener("keydown", e => { if (driving && keys[e.key]) { held.add(keys[e.key]); e.preventDefault(); } if (e.key === "Escape") setDriving(false); });
addEventListener("keyup", e => held.delete(keys[e.key]));
for (const b of document.querySelectorAll("[data-key]")) {
  b.onpointerdown = e => { b.setPointerCapture(e.pointerId); held.add(b.dataset.key); };
  b.onpointerup = b.onpointercancel = () => held.delete(b.dataset.key);
}
const driveButton = document.getElementById("drive");
function setDriving(on) {
  driving = on; held.clear(); speed = 0;
  camera.position.set(0, 0, 0);

  document.body.classList.toggle("driving", on);
  driveButton.textContent = on ? "Exit drive" : "Drive";
  resize();
}
driveButton.onclick = () => setDriving(!driving);
let audio;
document.getElementById("honk").onclick = () => {
  audio ||= new AudioContext();
  for (const f of [392, 494]) {
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = "square"; o.frequency.value = f; g.gain.value = .04;
    o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + .35);
  }
};
const blocked = (x, z) => Math.hypot(x, z) > 148 ||
  window.__world.colliders.some(c => x > c.minX - 1.5 && x < c.maxX + 1.5 && z > c.minZ - 1.5 && z < c.maxZ + 1.5);

function resize() {
  w = canvas.clientWidth; h = canvas.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.fov = w < h ? 68 : 52;
  if (driving) camera.clearViewOffset();
  else camera.setViewOffset(w, h, w < 900 ? 0 : -w * .22, h * (w < 900 ? .27 : -.04), w, h);   // keep the car clear of the panels
  camera.updateProjectionMatrix();
}
const goal = new THREE.Vector3(), target = new THREE.Vector3();
function frame(dt) {
  const p = progress();
  caption.hidden = p < .55;
  fade.style.opacity = p < 0 ? 0 : Math.max(0, 1 - Math.abs(p - .52) / .07, 1 - p / .05);
  document.getElementById("rideBar").hidden = p >= 0;
  if (renderFlat(p)) return;
  if (p >= 0) return arrive(p, dt);
  driver.root.visible = false;
  let moved;
  if (driving) {
    speed += ((held.has("gas") ? 1 : 0) - (held.has("back") ? 1 : 0)) * 18 * dt;
    speed = THREE.MathUtils.clamp(speed * (1 - .7 * dt), -8, 24);
    heading += ((held.has("left") ? 1 : 0) - (held.has("right") ? 1 : 0)) * 1.8 * dt * THREE.MathUtils.clamp(speed / 7, -1, 1);
    moved = speed * dt;
    const x = car.position.x + Math.cos(heading) * moved, z = car.position.z - Math.sin(heading) * moved;
    if (blocked(x, z) && !blocked(car.position.x, car.position.z)) { speed *= -.3; moved = 0; }
    else car.position.set(x, 0, z);
  } else {
    moved = (calm ? 0 : dt * 6) + Math.abs(scrollY - last) * .025;
    angle += moved / 112;
    car.position.set(Math.cos(angle) * 112, 0, Math.sin(angle) * 112);
    heading = Math.atan2(-Math.cos(angle), -Math.sin(angle));
  }
  last = scrollY;
  car.position.y = window.__park._groundInfo(car.position.x, car.position.z).y + .1;
  car.rotation.y = heading;
  for (const wheel of model.userData.wheels || []) if (wheel.spin) wheel.spin.rotation[wheel.spinZ ? "z" : "x"] += (wheel.spinZ ? -moved : moved) * 2;
  park.update(dt);
  if (driving && Math.hypot(car.position.x - DOOR.x, car.position.z - DOOR.z) < 13) { setDriving(false); section.scrollIntoView(); }
  // chase camera; scrolling swings it around the car
  const swing = driving ? 0 : -1.15 + Math.sin(scrollY / innerHeight) * .45 + pointer.x * .5;
  const back = heading + Math.PI + swing;
  goal.set(car.position.x + Math.cos(back) * 11, car.position.y + 4.5, car.position.z - Math.sin(back) * 11);
  camera.position.lerp(goal, camera.position.lengthSq() ? .12 : 1);
  target.copy(car.position).y += 1.5;
  camera.lookAt(target);
  renderer.render(scene, camera);
}
addEventListener("resize", resize); resize();
document.getElementById("rideBar").hidden = false;
renderer.setAnimationLoop(now => { const dt = Math.min(.05, (now - t0) / 1000); t0 = now; frame(dt); });
if (!calm) for (const card of document.querySelectorAll(".proj,.skill")) {
  card.onpointermove = e => {
    const r = card.getBoundingClientRect();
    card.style.setProperty("--ry", ((e.clientX - r.left) / r.width - .5) * 10 + "deg");
    card.style.setProperty("--rx", (.5 - (e.clientY - r.top) / r.height) * 10 + "deg");
  };
  card.onpointerleave = () => card.removeAttribute("style");
}
