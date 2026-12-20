import { test } from "node:test";
import assert from "node:assert/strict";
import { Run, lane, obstacles, speedAt } from "../src/game/run.ts";
import { equip, profile } from "../src/game/config.ts";
const advance = (r, t) => {
  for (let i = 0; i < Math.round(t * 120); i++) r.step(1 / 120);
};
function track(k, d = 3) {
  const r = new Run();
  r.next = 1000;
  r.add(k, 0, d, 0.9);
  return r;
}
test("unprotected runner collides with each stationary obstacle", () => {
  for (const k of obstacles.slice(0, -1)) {
    const r = track(k);
    advance(r, 0.75);
    assert.ok(r.dead, k);
  }
});
test("spring settles, slide and jump clear matching barriers", () => {
  for (const [k, key] of [
    ["crystal", "left"],
    ["gap", "up"],
    ["log", "up"],
    ["barrier", "up"],
    ["arch", "down"],
    ["hanging", "down"],
  ]) {
    const r = track(k, 4);
    r.input(key);
    advance(r, 0.9);
    assert.equal(r.dead, false, k);
    if (key === "left") assert.ok(Math.abs(r.x + lane) < 0.01);
  }
});
test("late jump, buffered jump and fast drop", () => {
  const r = track("gap");
  advance(r, 0.17);
  assert.ok(r.y < 0);
  r.input("up");
  advance(r, 0.74);
  r.input("up");
  advance(r, 0.23);
  assert.ok(r.y > 0.5 && !r.dead);
  r.input("down");
  advance(r, 0.27);
  assert.equal(r.y, 0);
});
test("timed powerups, heart, bag, shield and reset", () => {
  const r = track("double", 0.5);
  r.add("magnet", 0, 1, 0.9);
  r.add("bag", 1, 6, 0.9);
  r.add("heart", 1, 8, 0.9);
  r.add("chip", -1, 5, 0.9);
  r.add("shield", 0, 1, 0.9);
  r.add("log", 0, 5);
  advance(r, 0.9);
  assert.equal(r.earned, 52);
  assert.ok(!r.dead && !r.shield && r.grace > 0);
  assert.ok(r.double > 9 && r.magnet > 7);
  advance(r, 7.3);
  assert.ok(!r.magnet && r.double > 0);
  advance(r, 2);
  assert.equal(r.double, 0);
  r.add("crystal", 0, r.m + 2);
  advance(r, 0.5);
  assert.ok(r.dead);
  r.reset();
  assert.equal(r.m + r.earned, 0);
  assert.ok(!r.dead && !r.items.some((o) => o.active));
});
test("purchases are durable and cannot charge twice or go negative", () => {
  let p = profile("bad");
  assert.ok(!equip(p, 1));
  p.bank = 850;
  assert.ok(equip(p, 1) && equip(p, 1) && equip(p, 2));
  assert.equal(p.bank, 0);
  p = profile(JSON.stringify(p));
  assert.equal(p.equipped, 2);
  assert.ok(!equip(p, 3));
  assert.ok(equip(p, 1));
  assert.equal(p.bank, 0);
  assert.ok(!equip(p, 4));
});
test("10,000 gates have a reachable continuous route, including swept walls", () => {
  const r = new Run();
  for (let i = 0; i < 10000; i++) {
    const d = r.next,
      l = r.route;
    r.generate();
    assert.ok(Math.abs(l - r.route) <= 1);
    assert.ok((r.next - d - 4) / speedAt(r.next) > 2);
    for (const o of r.items)
      if (o.active) {
        if (obstacles.includes(o.kind)) {
          assert.notEqual(o.x, r.route * lane);
          if (o.kind === "moving") assert.notEqual(o.side, r.route);
        }
        o.active = false;
      }
  }
});
test("a lane-only runner can follow the chips through all realms without shields", () => {
  const r = new Run();
  for (let i = 0; i < 30000; i++) {
    r.shield = false;
    r.magnet = 0;
    for (const o of r.items)
      if (
        o.active &&
        o.kind === "chip" &&
        o.y === 0.9 &&
        o.d - r.m > 0 &&
        o.d - r.m < 3
      )
        r.target = Math.round(o.x / lane);
    r.step(1 / 120);
    assert.ok(!r.dead, "failed at " + r.m);
  }
  assert.ok(r.m > 3000);
});
