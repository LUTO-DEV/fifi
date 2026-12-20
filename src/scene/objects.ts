import * as T from "three";
import {
  group,
  mesh,
  canvasMap,
  bake,
  emblem,
  box,
  cyl,
  gold,
  glow,
  light,
  puff,
} from "./shape";
import { obstacles, prizes, type Kind, type Run } from "../game/run";
function chip() {
  const plane = new T.PlaneGeometry(0.62, 0.62, 38, 10),
    p = plane.attributes.position;
  for (let j = 0; j < p.count; j++) {
    const x = p.getX(j),
      y = p.getY(j);
    p.setXYZ(
      j,
      x * (1 + 0.055 * Math.sin(y * 16)),
      y * (1 + 0.024 * Math.sin(x * 91)),
      Math.sin(x * 89) * 0.022 + 0.81 * x * x - 0.51 * y * y,
    );
  }
  plane.computeVertexNormals();
  const tex = canvasMap(128, (c) => {
    c.fillStyle = "#ffb315";
    c.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 720; i++) {
      c.fillStyle = ["#ffdc74", "#ee8816", "#8f351c", "#ff9b1d"][
        Math.floor(Math.random() * 4)
      ];
      c.fillRect(
        Math.random() * 128,
        Math.random() * 128,
        1 + Math.random() * 2,
        1.68,
      );
    }
  });
  return new T.Mesh(
    plane,
    new T.MeshStandardMaterial({
      map: tex,
      bumpMap: tex,
      bumpScale: 0.026,
      roughnessMap: tex,
      side: T.DoubleSide,
      emissive: 0x7a3100,
    }),
  );
}
function build(k: Kind) {
  const g = group(),
    red = "#f63854",
    brown = "#823828",
    pearl = "#fff3cc",
    blue = "#1b9eed";
  switch (k) {
    case "bag": {
      const map = canvasMap(256, (c) => {
        c.fillStyle = "#e64d14";
        c.fillRect(0, 0, 256, 256);
        c.fillStyle = "#ffb909";
        c.beginPath();
        c.arc(128, 118, 90, 0, 7);
        c.fill();
        c.font = "bold italic 53px Georgia";
        c.textAlign = "center";
        c.fillStyle = "white";
        c.shadowColor = "#772510";
        c.shadowBlur = 8;
        c.fillText("Sun", 122, 114);
        c.fillText("Chips", 128, 158);
      });
      const geo = new T.PlaneGeometry(0.86, 1.05, 10, 10),
        v = geo.attributes.position;
      for (let j = 0; j < v.count; j++)
        v.setZ(j, 0.16 * Math.cos(v.getX(j) * 3.65) * Math.cos(v.getY(j) * 3));
      mesh(g, geo, new T.MeshStandardMaterial({ map, side: T.DoubleSide }));
      for (const s of [-1, 1])
        box(g, gold, 0, s * 0.506, 0, 0.87, 0.066, 0.051);
      return g;
    }
    case "double": {
      const map = canvasMap(128, (c) => {
        c.fillStyle = "#9b31cd";
        c.fillRect(0, 0, 128, 128);
        c.fillStyle = "white";
        c.font = "bold 70px sans-serif";
        c.fillText("2×", 20, 89);
      });
      cyl(g, gold, 0, 0, 0, 0.54, 0.54, 0.18, 28).rotation.x = Math.PI / 2;
      mesh(
        g,
        new T.CircleGeometry(0.48, 32),
        new T.MeshBasicMaterial({ map }),
        0,
        0,
        0.1,
      );
      return g;
    }
    case "shield":
      cyl(g, blue, 0, 0, 0, 0.59, 0.59, 0.21, 6).rotation.x = Math.PI / 2;
      emblem(g, pearl, 0, 0, 0.12, 0.342);
      break;
    case "heart":
      emblem(g, red, 0, 0, 0, 0.43);
      break;
    case "magnet":
      mesh(
        g,
        new T.TorusGeometry(0.31, 0.138, 10, 22, Math.PI),
        red,
        0,
        0,
        0,
      ).rotation.z = Math.PI;
      for (const s of [-1, 1]) {
        cyl(g, red, s * 0.31, 0.147, 0, 0.139, 0.139, 0.295);
        cyl(g, pearl, s * 0.31, 0.34, 0, 0.139, 0.139, 0.14);
      }
      break;
    case "crystal":
      for (let j = -1; j <= 1; j++) {
        const h = j ? 1.55 : 2.26;
        cyl(g, j ? "#81349c" : "#48116c", j * 0.55, h / 2, 0, 0.35, 0.46, h, 6);
        cyl(g, "#f2308c", j * 0.55, h + 0.4, 0, 0, 0.35, 0.8, 6);
      }
      break;
    case "moving":
      box(g, "#762043", 0, 1.15, 0, 1.7, 2.3, 1.24);
      for (const s of [-1, 1])
        for (const f of [-1, 1])
          box(
            g,
            "#ffcc28",
            s * 0.47,
            1.24 + f * 0.16,
            0.64,
            0.46,
            0.156,
            0.11,
          ).rotation.z = -s * f * 0.78;
      for (const y of [0.16, 2.14]) box(g, red, 0, y, 0, 1.81, 0.23, 1.35);
      break;
    case "log":
      cyl(g, brown, 0, 0.38, 0, 0.38, 0.38, 1.97, 12).rotation.z = Math.PI / 2;
      for (const s of [-1, 1]) {
        cyl(g, "#ffad3c", s * 0.86, 0.38, 0, 0.4, 0.4, 0.127).rotation.z =
          Math.PI / 2;
        cyl(g, pearl, s * 0.99, 0.38, 0, 0.305, 0.305, 0.044).rotation.z =
          Math.PI / 2;
      }
      break;
    case "barrier":
      for (const s of [-1, 1])
        box(g, brown, s * 0.79, 0.42, 0, 0.18, 0.84, 0.35);
      box(g, red, 0, 0.695, 0, 2, 0.61, 0.33);
      for (let j = -2; j <= 2; j++)
        box(g, pearl, j * 0.37, 0.695, 0.18, 0.18, 0.55, 0.044).rotation.z =
          -0.45;
      break;
    case "arch":
    case "hanging":
      for (const s of [-1, 1]) {
        cyl(g, gold, s * 0.967, 1.59, 0, 0.103, 0.115, 3.18);
        box(g, red, s * 0.19, 1.98, 0.31, 0.53, 0.16, 0.115).rotation.z =
          s * 0.64;
      }
      box(g, "#64204d", 0, 2.17, 0, 2.19, 1.52, 0.61);
      box(g, gold, 0, 1.395, 0, 2.17, 0.13, 0.68);
      if (k === "arch") puff(g, red, 0, 2.94, 0, 1.147, 0.53, 0.44);
      else
        for (let j = -2; j <= 2; j++)
          cyl(g, "#ff739c", j * 0.4, 2.73, 0.34, 0.18, 0, 0.74, 5);
      break;
  }
  bake(g);
  return g;
}
export function objects(scene: T.Scene) {
  const model = chip(),
    chips = new T.InstancedMesh(model.geometry, model.material, 144);
  chips.frustumCulled = false;
  scene.add(chips);
  const pools = new Map<
    Kind,
    { base: T.Group; list: T.Group[]; used: number }
  >();
  for (const k of [...obstacles, ...prizes])
    if (k !== "gap" && k !== "chip")
      pools.set(k, { base: build(k), list: [], used: 0 });
  const dummy = new T.Object3D();
  const sparks = Array.from({ length: 64 }, (_, i) => {
    const m = emblem(
      scene,
      light(i % 2 ? "#ffffac" : "#ff4265"),
      0,
      0,
      0,
      0.083,
      i % 2 === 0,
    );
    m.visible = false;
    return { m, life: 0, x: 0, y: 0, z: 0 };
  });
  let id = 0;
  function burst(x: number, y: number, z: number, n = 7, hearts = false) {
    for (let j = 0; j < n; j++) {
      const s = sparks[(id++ % 32) * 2 + (hearts ? 1 : 0)];
      s.m.position.set(x, y, z);
      s.life = hearts ? 1.64 : 0.54;
      s.x = (Math.random() - 0.5) * (hearts ? 12 : 4);
      s.y = Math.random() * 5 + 2;
      s.z = Math.random() * 3 - 2;
    }
  }
  const halos = Array.from({ length: 32 }, () => glow(scene, 0, 0, 0, 1));
  const warnings = Array.from({ length: 5 }, () => {
    const g = group(scene);
    for (let j = -1; j <= 1; j++)
      box(g, light("#ff3428"), 0, 0.028, j * 0.59, 3.94, 0.03, 0.14);
    return g;
  });
  function update(run: Run, t: number, dt: number, menu: boolean) {
    for (const p of pools.values()) p.used = 0;
    let count = 0,
      h = 0,
      w = 0;
    if (!menu)
      for (const o of run.items) {
        if (!o.active || o.kind === "gap") continue;
        const z = run.m - o.d,
          k = o.kind;
        if (z > 5 || z < -77) continue;
        const pickup = (prizes as readonly string[]).includes(k);
        const y = o.y + (pickup ? 0.068 * Math.sin(t * 4 + o.d) : 0);
        if (k === "chip") {
          dummy.position.set(o.x, y, z);
          dummy.rotation.set(-0.21, 0.96 * Math.sin(t * 2 + o.d * 0.15), 0.28);
          dummy.updateMatrix();
          chips.setMatrixAt(count++, dummy.matrix);
        } else {
          const pool = pools.get(k)!;
          let m = pool.list[pool.used++];
          if (!m) {
            m = pool.base.clone();
            scene.add(m);
            pool.list.push(m);
          }
          m.visible = true;
          m.position.set(o.x, y, z);
          if (pickup) m.rotation.y = 0.43 * Math.sin(t * 3);
          if (k === "moving" && w < warnings.length) {
            const b = warnings[w++];
            b.visible = true;
            b.position.set(o.side * 1.125, 0, z + 1.62);
          }
        }
        if (pickup && h < halos.length && z > -38) {
          const a = halos[h++];
          a.visible = true;
          a.position.set(o.x, y, z - 0.08);
          a.scale.setScalar(k === "chip" ? 1.28 : 2.4);
        }
      }
    for (const p of pools.values())
      for (let j = p.used; j < p.list.length; j++) p.list[j].visible = false;
    for (; h < halos.length; h++) halos[h].visible = false;
    for (; w < warnings.length; w++) warnings[w].visible = false;
    chips.count = count;
    chips.instanceMatrix.needsUpdate = true;
    for (const s of sparks) {
      s.life -= dt;
      s.m.visible = s.life > 0;
      if (!s.m.visible) continue;
      s.m.position.x += s.x * dt;
      s.m.position.y += s.y * dt;
      s.y -= 8 * dt;
      s.m.position.z += s.z * dt;
      s.m.scale.setScalar(Math.min(0.14, s.life * 0.18));
      s.m.rotation.z += dt * 3;
    }
  }
  return { update, burst };
}
