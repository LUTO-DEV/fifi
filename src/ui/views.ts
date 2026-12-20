import {
  motto,
  credit,
  title,
  outfits,
  notes,
  prices,
  profile,
  encouragement,
} from "../game/config";
import type { Run } from "../game/run";
const icons = {
  trophy:
    '<path d="M7 4h10v6q0 6-5 6t-5-6zM7 6H3q0 6 5 6m9-6h4q0 6-5 6M12 16v4m-4 1h8"/>',
  chip: '<g transform="rotate(16 12 12)" stroke-width="1.3"><rect x="3" y="3" width="18" height="18" rx="3" fill="#ffae16"/><path d="M7 5v14m3-14v14m4-14v14m3-14v14"/></g>',
  sound: '<path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14"/>',
  mute: '<path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6"/>',
  gear: '<path d="M10 2h4l.8 3 2 .9 3-1 2 3.6-2.3 2v3l2.3 2-2 3.6-3-1-2 .9-.8 3h-4l-.8-3-2-.9-3 1-2-3.6 2.3-2v-3l-2.3-2 2-3.6 3 1 2-.9z"/><circle cx="12" cy="12" r="3"/>',
  hanger: '<path d="M9 6a3 3 0 1 1 3 3v2L2 18q-1 2 1 2h18q2 0 1-2l-10-7"/>',
  note: '<rect x="2" y="5" width="20" height="15" rx="3" fill="#ffdb93"/><path d="m3 7 9 6 9-6" stroke="#cc7466"/><path fill="#ff5270" stroke-width="1" d="M12 17c-10-6-3-10 0-7 3-3 10 1 0 7Z"/>',
  play: '<path d="M6 4q0-2 2-1l13 8q1 1 0 2L8 21q-2 1-2-1Z" fill="currentColor"/>',
  pause: '<path d="M8 5v14M16 5v14" stroke-width="4"/>',
  back: '<path d="M20 12H4m7-7-7 7 7 7"/>',
  home: '<path d="M2 11 12 3l10 8m-17-2v12h5v-7h4v7h5V9"/>',
  left: '<path d="m15 5-7 7 7 7"/>',
  right: '<path d="m9 5 7 7-7 7"/>',
  heart: '<path fill="#ff647d" d="M12 21C-8 8 6-2 12 6c6-8 20 2 0 15Z"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V6a4 4 0 0 1 8 0v4"/>',
};
type Icon = keyof typeof icons;
const icon = (i: Icon) =>
  `<svg class="${i}" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[i]}</svg>`;
const btn = (action: string, label: string, i?: Icon, cls = "") =>
  `<button class="${cls}" data-action="${action}" aria-label="${label || action}">${i ? icon(i) : ""}${label}</button>`;
const play = (label = "Play") => btn("play", label, "play", "primary");
const wardrobe = btn("wardrobe", "Wardrobe", "hanger");
const app = document.querySelector("main")!;
export type Screen =
  | "home"
  | "run"
  | "pause"
  | "end"
  | "wardrobe"
  | "notes"
  | "settings"
  | "crash";
export function show(
  mode: Screen,
  p: ReturnType<typeof profile>,
  run: Run,
  index: number,
  record: boolean,
) {
  const stat = (i: Icon, label: string, value: number) =>
    `<div class="pill">${icon(i)}<span>${label ? `<small>${label}</small>` : ""}${value.toLocaleString("en-US")}</span></div>`;
  const stats = stat("trophy", "Best", p.best) + stat("chip", "", p.bank);
  const back = btn("back", "", "back");
  const sound = btn("sound", "", p.mute ? "mute" : "sound");
  let view = "";
  switch (mode) {
    case "home":
      view = `<header>${stats}<i></i>${sound}${btn("settings", "", "gear")}</header>
 <section class="brand"><h1 aria-label="${title}"><span><b>✦</b> Fifi’s <b>✦</b></span><em>Golden Run</em></h1>
 <p>${motto}</p></section>
 <section class="actions">${play()}<div class="row">${wardrobe}${btn("notes", "Love Notes", "note")}</div><footer>${credit}</footer></section>`;
      break;
    case "wardrobe": {
      const owned = p.owned[index],
        active = index === p.equipped;
      view = `<header>${back}<i></i>${stat("chip", "", p.bank)}</header>
 <h2 class="heading">Wardrobe</h2>
 <section class="dressing"><small>Drag to rotate</small>
 <div class="row">${btn("prev", "", "left")}<strong>${outfits[index]}</strong>${btn("next", "", "right")}</div>
 <div class="dots">${prices.map((_, i) => (i === index ? "◆" : "◇")).join(" ")}</div>
 ${btn("equip", active ? "Equipped" : owned ? "Equip" : "Unlock • " + prices[index].toLocaleString("en-US"), owned ? undefined : "chip", "primary")}
 </section>`;
      break;
    }
    case "notes":
      view = `<article><h2>Love Notes</h2>${notes.map(([d, msg]) => `<div class="letter">${icon(p.far >= d ? "heart" : "lock")}<div><small>${d.toLocaleString("en-US")} m</small>${p.far >= d ? msg : "Keep running to unlock"}</div></div>`).join("")}${btn("back", "Back", "back")}</article>`;
      break;
    case "settings":
      view = `<article><h2>Settings</h2>${btn("sound", "Sound • " + (p.mute ? "Off" : "On"), p.mute ? "mute" : "sound")}${btn("graphics", "Graphics • " + (p.smooth ? "Smooth" : "High"), "gear")}<p>Swipe or use the arrow keys / WASD to move, jump or slide. Space jumps. P or Esc pauses.</p>${btn("back", "Back", "back")}</article>`;
      break;
    case "run":
    case "crash":
      view = `<header><div class="pill"><span><b id="meters">0 m</b><small id="score">Score 0</small></span></div><div class="pill">${icon("chip")}<span id="count">0</span></div><i></i>${btn("pause", "", "pause")}</header><aside></aside><div id="hint"></div>`;
      break;
    case "pause":
      view = `<article><h2>Paused</h2>${btn("resume", "Resume", "play", "primary")}${sound}${btn("home", "Home", "home")}</article>`;
      break;
    case "end":
      view = `<article><h2>${record ? "New best!" : "Run complete"}</h2><p>${encouragement[Math.floor(Math.random() * encouragement.length)]}</p>
 <strong>${Math.floor(run.m)} m</strong><small>Score ${run.score}</small>
 <div class="row">${stat("chip", "Earned", run.earned)}${stat("trophy", "Best", p.best)}</div>
 ${play("Restart")}<div class="row">${wardrobe}${btn("home", "Home", "home")}</div></article>`;
      break;
  }
  app.className = mode;
  app.innerHTML = view + '<output aria-live="polite"></output>';
}
export function hud(r: Run, hint: string) {
  const set = (s: string, v: string) => {
    const el = app.querySelector(s)!;
    if (el.textContent !== v) el.textContent = v;
  };
  set("#meters", Math.floor(r.m) + " m");
  set("#score", "Score " + r.score);
  set("#count", String(r.earned));
  set(
    "aside",
    (r.shield ? "♥ Shield  " : "") +
      (r.magnet ? "Magnet " + Math.ceil(r.magnet) + "s  " : "") +
      (r.double ? "2× " + Math.ceil(r.double) + "s" : ""),
  );
  set("#hint", hint);
}
export function toast(message: string) {
  const el = app.querySelector("output")!;
  el.textContent = message;
  el.animate(
    [
      { opacity: 0, transform: "translateY(12px)" },
      { opacity: 1, offset: 0.1 },
      { opacity: 1, offset: 0.83 },
      { opacity: 0 },
    ],
    { duration: 2900 },
  );
}
