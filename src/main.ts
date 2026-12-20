import * as T from "three";
import "./ui/style.css";
import { show, hud, toast, type Screen } from "./ui/views";
import { enable, playSound } from "./utils/audio";
import {
  profile,
  equip,
  storageKey,
  notes,
  prices,
  realms,
} from "./game/config";
import { Run } from "./game/run";
import { landscape } from "./scene/land";
import { heroine } from "./scene/hero";
import { objects } from "./scene/objects";
import { haze, mesh } from "./scene/shape";

let p = profile();
try {
  p = profile(localStorage.getItem(storageKey) ?? "");
} catch {}
const canvas = document.querySelector("canvas")!;
const renderer = new T.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: false,
  powerPreference: "high-performance",
});
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.outputColorSpace = T.SRGBColorSpace;
renderer.shadowMap.type = T.PCFSoftShadowMap;
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(48, 1, 0.08, 125);
const land = landscape(scene),
  items = objects(scene);
const models = new Map<number, ReturnType<typeof heroine>>();
let screen: Screen = "home",
  from: Screen = "home",
  preview = p.equipped;
let angle = 0,
  drag = false,
  release = 0,
  time = 0,
  phase = 0,
  death = 0,
  record = false,
  shake = 0,
  lag = 0;
let startX = 0,
  startY = 0,
  swiped = false,
  continued = 0,
  paid = 0,
  lastSaved = 0,
  ratio = 1,
  wide = false;
function sound(k: string) {
  if (!p.mute) playSound(k);
}
let anticipation = 0,
  festival = 0;
const run = new Run((k, o) => {
  if (k === "jump") anticipation = 0.09;
  sound(k);
  if (o) items.burst(o.x, o.y, 0, k === "heart" ? 22 : 7, k === "heart");
  if (k === "crash" || k === "hit") shake = 0.32;
  if (k === "crash") death = 0.64;
});
const shadow = mesh(
  scene,
  new T.PlaneGeometry(1.85, 1.14),
  new T.MeshBasicMaterial({
    map: haze,
    color: 0x481b3e,
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
  }),
  0,
  0.018,
  0,
);
shadow.rotation.x = -Math.PI / 2;
const bubble = mesh(
  scene,
  new T.SphereGeometry(1.34, 24, 16),
  new T.MeshBasicMaterial({
    color: 0x4efeff,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
    side: T.BackSide,
  }),
);
function select(i: number) {
  preview = i;
  let model = models.get(i);
  if (!model) {
    model = heroine(i);
    models.set(i, model);
    scene.add(model.root);
  }
  for (const hero of models.values()) hero.root.visible = hero === model;
  return model;
}
let hero = select(preview);
function resize() {
  camera.aspect = innerWidth / innerHeight;
  wide = innerHeight <= 570 && camera.aspect > 1;
  renderer.shadowMap.enabled = !p.smooth;
  renderer.setPixelRatio(
    Math.min(devicePixelRatio, p.smooth ? 1.25 : 2) * ratio,
  );
  renderer.setSize(innerWidth, innerHeight, false);
}
resize();
addEventListener("resize", resize);
function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(p));
  } catch {
    toast("Storage unavailable • progress is temporary");
  }
}
function bank() {
  p.bank += run.earned - paid;
  paid = run.earned;
  p.best = Math.max(p.best, run.score);
  p.far = Math.max(p.far, Math.floor(run.m));
  lastSaved = run.m;
  save();
}
function open(mode: Screen) {
  screen = mode;
  drag = false;
  show(screen, p, run, preview, record);
}
function start() {
  run.reset();
  festival = anticipation = paid = lastSaved = phase = lag = shake = 0;
  record = false;
  continued = p.best;
  hero = select(p.equipped);
  open("run");
}
function pause() {
  if (screen === "run") {
    bank();
    open("pause");
  }
}
function home() {
  angle = 0;
  hero = select(p.equipped);
  open("home");
}
function back() {
  if (screen === "run") pause();
  else if (screen === "pause") open("run");
  else if (screen === "wardrobe" && from === "end") {
    hero = select(p.equipped);
    open("end");
  } else if (screen !== "crash") home();
}
document.addEventListener("click", (e) => {
  const a = (e.target as Element).closest("button")?.dataset.action;
  if (!a) return;
  enable();
  if (a !== "sound") sound("click");
  switch (a) {
    case "play":
      start();
      break;
    case "sound":
      p.mute = !p.mute;
      save();
      sound("click");
      open(screen);
      break;
    case "graphics":
      p.smooth = !p.smooth;
      ratio = 1;
      resize();
      save();
      open(screen);
      break;
    case "settings":
    case "notes":
      open(a);
      break;
    case "wardrobe":
      from = screen;
      angle = 0;
      release = time;
      open("wardrobe");
      break;
    case "prev":
    case "next":
      hero = select((preview + (a === "next" ? 1 : 3)) % 4);
      open("wardrobe");
      break;
    case "equip":
      if (preview === p.equipped) return;
      if (equip(p, preview)) {
        save();
        sound("party");
        open("wardrobe");
        items.burst(0, 1, 0, 26, true);
      } else toast("Collect " + (prices[preview] - p.bank) + " more SunChips");
      break;
    case "home":
      home();
      break;
    case "pause":
      pause();
      break;
    case "resume":
    case "back":
      back();
      break;
  }
});
const keys: Record<string, string> = {
  ArrowLeft: "left",
  KeyA: "left",
  ArrowRight: "right",
  KeyD: "right",
  ArrowUp: "up",
  KeyW: "up",
  Space: "up",
  ArrowDown: "down",
  KeyS: "down",
};
addEventListener("keydown", (e) => {
  if (e.repeat) return;
  if (e.code === "Escape" || e.code === "KeyP") {
    back();
    return;
  }
  if (keys[e.code] && screen === "run") {
    e.preventDefault();
    run.input(keys[e.code]);
  } else if (e.code === "Space" && screen === "home") {
    e.preventDefault();
    enable();
    start();
  }
});
canvas.onpointerdown = (e) => {
  if (!e.isPrimary) return;
  enable();
  drag = true;
  swiped = false;
  startX = e.clientX;
  startY = e.clientY;
  canvas.setPointerCapture(e.pointerId);
};
function move(e: PointerEvent) {
  if (!drag || !e.isPrimary) return;
  const x = e.clientX - startX,
    y = e.clientY - startY;
  if (
    screen === "run" &&
    !swiped &&
    Math.max(Math.abs(x), Math.abs(y)) > Math.min(30, innerWidth * 0.054)
  ) {
    swiped = true;
    run.input(
      Math.abs(x) > Math.abs(y)
        ? x > 0
          ? "right"
          : "left"
        : y > 0
          ? "down"
          : "up",
    );
  } else if (screen === "home" || screen === "wardrobe") {
    angle += x * 0.014;
    startX = e.clientX;
    release = time;
  }
}
canvas.onpointermove = move;
canvas.onpointerup = (e) => {
  move(e);
  drag = false;
};
canvas.onpointercancel = () => (drag = false);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pause();
});
addEventListener("pagehide", () => {
  if (screen === "run" || screen === "crash") bank();
});
function update(dt: number) {
  if (screen === "crash") {
    death -= dt;
    if (death <= 0) {
      record = run.score > continued;
      bank();
      open("end");
      if (record) {
        sound("party");
        items.burst(0, 1, 0, 32, true);
      }
    }
    return;
  }
  if (screen !== "run") return;
  const old = run.m;
  // Bound each simulation step independently of display refresh rate.
  for (let left = dt; left > 0; left -= 1 / 120)
    run.step(Math.min(1 / 120, left));
  if (run.dead) {
    bank();
    open("crash");
    hud(run, "");
    return;
  }
  if (run.m > lastSaved + 45) bank();
  for (const [d, msg] of notes)
    if (old < d && run.m >= d) {
      bank();
      toast("♥  " + msg);
      sound("party");
      items.burst(run.x, 1, 0, d === 1000 ? 32 : 11, true);
      if (d === 1000) {
        festival = 3;
        items.burst(-3, 2, -2, 30);
        items.burst(3, 2, -2, 30);
      }
    }
  if (festival > 0) {
    if (Math.floor(festival * 6) !== Math.floor((festival - dt) * 6)) {
      const side = Math.cos(festival * 14) > 0 ? 1 : -1;
      items.burst(side * 3.2, 1.8, -4, 6, true);
    }
    festival -= dt;
  }
  if (Math.floor(old / 400) !== Math.floor(run.m / 400))
    toast(realms[Math.floor(run.m / 400) % 3]);
  let hint = "";
  if (!p.taught) {
    const touch = matchMedia("(pointer: coarse)").matches;
    if (run.m < 25)
      hint = touch
        ? "Swipe right  →  Follow the chips"
        : "→   Move right to follow the chips";
    else if (run.m < 59)
      hint = touch ? "Swipe up  ↑  Jump" : "↑   Jump over low obstacles";
    else if (run.m < 91)
      hint = touch ? "Swipe down  ↓  Slide" : "↓   Slide under arches";
    else {
      p.taught = true;
      save();
    }
  }
  hud(run, hint);
}
let then = performance.now(),
  samples = 0,
  elapsed = 0;
function frame(now: number) {
  const raw = (now - then) * 0.001;
  then = now;
  const dt = screen === "pause" ? 0 : Math.min(0.08, raw);
  time += dt;
  update(dt);
  const play = screen === "run" || screen === "pause" || screen === "crash",
    crash = screen === "crash";
  const factor = crash ? 0.2 : 1;
  if (play) phase += dt * run.speed * 1.51 * factor;
  else if (!drag && time - release > 0.65) {
    if (screen === "wardrobe") angle += dt * 0.38;
    else {
      angle %= Math.PI * 2;
      if (angle > Math.PI) angle -= 2 * Math.PI;
      if (angle < -Math.PI) angle += 2 * Math.PI;
      angle *= Math.exp(-dt * 3);
    }
  }
  const x = play ? run.x : 0,
    y = play ? run.y : 0;
  const ending = screen === "end",
    portraitEnd = ending && camera.aspect < 1;
  anticipation = Math.max(0, anticipation - dt);
  const bankAngle = play ? run.vx * 0.018 : 0;
  const aspect = camera.aspect;
  hero.root.position.set(x, y, 0);
  hero.root.rotation.y = play ? Math.PI - bankAngle : ending ? 0 : angle;
  hero.root.scale.y = 1 - anticipation * 1.23;
  if (crash) hero.root.rotation.z = -0.65 * (1 - death / 0.64);
  else hero.root.rotation.z = 0;
  hero.animate(
    time,
    phase,
    play,
    Math.min(1, y * 2),
    play && !!run.slide,
    bankAngle,
    play ? run.landing / 0.14 : 0,
    ending && record,
    dt * factor,
  );
  shadow.position.x = x;
  shadow.material.opacity = 0.78 - 0.19 * y;
  shadow.visible = !play || !run.late;
  bubble.visible = play && run.shield;
  bubble.position.set(x, 1.1 + y, 0);
  lag = T.MathUtils.damp(lag, x, 6, dt);
  shake = Math.max(0, shake - dt);
  camera.fov = play
    ? Math.max(51, Math.min(74, 39 + 12 / aspect)) + (run.speed - 9) * 0.45
    : 47;
  const half = Math.tan((camera.fov * Math.PI) / 360);
  const tilt = play ? 0.21 : portraitEnd ? 0.24 : 0.004;
  const dist = portraitEnd
    ? 10.5
    : play
      ? Math.max(6.6, 2.48 / aspect / half)
      : screen === "wardrobe"
        ? 8.05
        : 7.56;
  camera.position.set(
    play
      ? lag * 0.45 + shake * 0.22 * Math.sin(98 * time)
      : (wide && !ending) || (ending && !portraitEnd)
        ? -dist * half * aspect * 0.52
        : 0,
    portraitEnd ? 1.16 : play ? dist * 0.59 + Math.max(0, y) * 0.14 : 1.29,
    dist,
  );
  camera.rotation.set(-tilt, 0, -bankAngle * 0.057);
  camera.updateProjectionMatrix();
  land(run, time, !play, aspect, 0.5 + (Math.tan(tilt) / half) * 0.5, p.smooth);
  items.update(run, time, dt, !play);
  renderer.render(scene, camera);
  if (raw < 1 && dt > 0) {
    samples++;
    elapsed += raw;
    if (elapsed > 2) {
      if (samples / elapsed < 43 && ratio > 0.58) {
        ratio = Math.max(0.58, ratio - 0.12);
        resize();
      } else if (samples / elapsed > 58 && ratio < 1) {
        ratio = Math.min(1, ratio + 0.04);
        resize();
      }
      elapsed = samples = 0;
    }
  }
  requestAnimationFrame(frame);
}
home();
requestAnimationFrame(frame);
