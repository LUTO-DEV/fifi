import { reward, bonusScore } from "./config.ts";
export const lane = 2.25;
export const obstacles = [
  "log",
  "barrier",
  "arch",
  "hanging",
  "gap",
  "crystal",
  "moving",
] as const;
export const prizes = [
  "chip",
  "bag",
  "magnet",
  "shield",
  "double",
  "heart",
] as const;
export type Prize = (typeof prizes)[number];
export type Kind = (typeof obstacles)[number] | Prize;
export type Item = {
  kind: Kind;
  x: number;
  y: number;
  d: number;
  active: boolean;
  side: number;
};
export const speedAt = (m: number) => 9 + 9 * (1 - Math.exp(-m / 820));
const pick = (n: number) => Math.floor(Math.random() * n);
const gravity = 24,
  launch = 10;
// Each gate leaves a clear lane. Its moving wall reserves BOTH swept lanes.
// Two switches (0.6s), a jump (0.84s) and reaction time fit between gates.
export class Run {
  items: Item[] = Array.from({ length: 144 }, () => ({
    kind: "chip",
    x: 0,
    y: 0,
    d: 0,
    active: false,
    side: 0,
  }));
  x = 0;
  vx = 0;
  y = 0;
  vy = 0;
  target = 0;
  slide = 0;
  buffer = 0;
  late = 0;
  landing = 0;
  m = 0;
  earned = 0;
  magnet = 0;
  double = 0;
  shield = false;
  grace = 0;
  dead = false;
  speed = 9;
  next = 28;
  route = 0;
  row = 0;
  get score() {
    return Math.floor(this.m) + this.earned * bonusScore;
  }
  event: (
    k: Kind | "jump" | "hit" | "crash" | "slide" | "turn",
    item?: Item,
  ) => void;
  constructor(event: Run["event"] = () => {}) {
    this.event = event;
  }
  reset() {
    this.x =
      this.y =
      this.vx =
      this.vy =
      this.target =
      this.slide =
      this.buffer =
      this.late =
      this.landing =
        0;
    this.m =
      this.earned =
      this.magnet =
      this.double =
      this.grace =
      this.row =
      this.route =
        0;
    this.shield = this.dead = false;
    this.next = 28;
    this.speed = 9;
    for (const i of this.items) i.active = false;
  }
  add(kind: Kind, l: number, d: number, y = 0, side = 0) {
    for (const i of this.items)
      if (!i.active) {
        i.active = true;
        i.kind = kind;
        i.x = l * lane;
        i.y = y;
        i.d = d;
        i.side = side;
        return i;
      }
    throw new Error("Track capacity exceeded");
  }
  generate() {
    const d = this.next,
      n = this.row++,
      s = speedAt(d);
    const prev = this.route;
    let safe = n === 0 ? 1 : n === 1 ? 0 : pick(3) - 1;
    if (Math.abs(safe - prev) > 1) safe = 0;
    this.route = safe;
    let arc = false;
    if (n > 7 && safe !== 0 && Math.random() < 0.22)
      this.add("moving", 0, d, 0, -safe);
    else {
      for (let l = -1; l <= 1; l++)
        if (l !== safe) {
          if ((n === 0 && l !== 0) || (n < 3 && l !== prev)) continue;
          const kind =
            n === 0
              ? "log"
              : n === 1
                ? "barrier"
                : n === 2
                  ? "arch"
                  : obstacles[pick(n < 5 ? 4 : n < 7 ? 5 : 6)];
          this.add(kind, l, d);
          if (
            (kind === "log" || kind === "barrier" || kind === "gap") &&
            l === prev &&
            n % 2 === 1
          ) {
            arc = true;
            for (let j = -2; j <= 2; j++)
              this.add(
                "chip",
                l,
                d + j * 0.16 * s,
                0.85 + 2.05 - 12 * (j * 0.16) ** 2,
              );
          }
        }
    }
    const count = n === 0 ? 9 : 7;
    for (let j = 0; j < count; j++) {
      const r = Math.random();
      const prize: Prize =
        j === count - 2 && !arc
          ? n === 1
            ? "magnet"
            : n === 2
              ? "shield"
              : n === 3
                ? "double"
                : r < 0.15
                  ? "bag"
                  : r < 0.27
                    ? "shield"
                    : r < 0.39
                      ? "magnet"
                      : r < 0.51
                        ? "double"
                        : r < 0.59
                          ? "heart"
                          : "chip"
          : "chip";
      const t = Math.min(1, j / 3);
      this.add(
        prize,
        prev + (safe - prev) * t,
        d - (count - 1 - j) * s * 0.23,
        0.9,
      );
    }
    this.next +=
      4 * Math.ceil((s * (2.25 + 0.55 * Math.exp(-d / 500)) + 4) / 4);
  }
  input(key: string) {
    if (this.dead) return;
    if (key === "left" || key === "right") {
      this.target = Math.max(
        -1,
        Math.min(1, this.target + (key === "left" ? -1 : 1)),
      );
      this.event("turn");
    } else if (key === "up") {
      this.buffer = 0.16;
    } else if (key === "down") {
      this.buffer = 0;
      if (this.y > 0.01) this.vy = -16;
      else {
        this.slide = 0.78;
        this.event("slide");
      }
    }
  }
  hit() {
    if (this.grace > 0) return;
    if (this.shield) {
      this.shield = false;
      this.grace = 1;
      this.event("hit");
    } else {
      this.dead = true;
      this.event("crash");
    }
  }
  step(dt: number) {
    if (this.dead) return;
    this.speed = speedAt(this.m);
    this.m += dt * this.speed;
    while (this.next < this.m + 108) this.generate();
    const delta = this.target * lane - this.x;
    this.vx += (delta * 400 - this.vx * 37) * dt;
    this.x += this.vx * dt;
    this.slide = Math.max(0, this.slide - dt);
    this.landing = Math.max(0, this.landing - dt);
    this.double = Math.max(0, this.double - dt);
    this.magnet = Math.max(0, this.magnet - dt);
    this.grace = Math.max(0, this.grace - dt);
    if (this.buffer > 0 && this.y <= 0 && this.late < 0.105) {
      this.vy = launch;
      this.y = 0;
      this.slide = this.buffer = this.late = 0;
      this.event("jump");
    }
    this.buffer -= dt;
    this.vy -= gravity * dt;
    this.y += this.vy * dt;
    let gap = false;
    for (const i of this.items) {
      if (!i.active) continue;
      const z = i.d - this.m,
        k = i.kind;
      if (z < -10) {
        i.active = false;
        continue;
      }
      if (k === "moving")
        i.x = i.side * lane * (0.5 + 0.5 * Math.sin(z * 0.37));
      const dx = Math.abs(i.x - this.x);
      if ((prizes as readonly string[]).includes(k)) {
        if (this.magnet > 0 && z < 11 && z > -2) {
          const a = Math.min(1, dt * 10);
          i.x += (this.x - i.x) * a;
          i.d -= z * a;
          i.y += (this.y + 0.85 - i.y) * a;
        }
        if (
          Math.abs(z) < 0.85 &&
          dx < 0.84 &&
          i.y > this.y - 0.4 &&
          i.y < this.y + (this.slide ? 1.2 : 2.35)
        ) {
          i.active = false;
          if (k === "magnet") this.magnet = 8;
          else if (k === "shield") this.shield = true;
          else if (k === "double") this.double = 10;
          else
            this.earned +=
              reward[k as keyof typeof reward] * (this.double ? 2 : 1);
          this.event(k, i);
        }
      } else if (k === "gap") {
        if (Math.abs(z) < 2 && dx <= lane / 2) gap = true;
      } else if (
        Math.abs(z) < (k === "crystal" || k === "moving" ? 1 : 0.62) &&
        dx < (k === "moving" ? 1.13 : 1.3)
      ) {
        const low = k === "log" || k === "barrier",
          high = k === "arch" || k === "hanging";
        if (
          low
            ? this.y < (k === "log" ? 0.77 : 1)
            : high
              ? this.slide <= 0 || this.y > 0.12
              : true
        )
          this.hit();
        if (this.dead) return;
      }
    }
    if (this.y <= 0) {
      if (gap && this.grace <= 0) {
        this.late += dt;
        if (this.late >= 0.105) this.hit();
      } else {
        if (this.vy < -3) this.landing = 0.14;
        this.y = this.vy = this.late = 0;
      }
    }
  }
}
