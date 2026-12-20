import * as T from "three";
import {
  group,
  puff,
  box,
  cyl,
  bake,
  canvasMap,
  mesh,
  emblem,
  glow,
} from "./shape";
import { lane, type Run } from "../game/run";

const palettes = [
  [
    "#6941a3",
    "#ff92a0",
    "#ffda91",
    "#ffe3ae",
    "#ffaec7",
    "#ffd2ec",
    "#96b749",
    "#ae5080",
    "#fff1c4",
  ],
  [
    "#130f47",
    "#452b92",
    "#c780df",
    "#9156cc",
    "#985cf9",
    "#ff92de",
    "#398f92",
    "#512bb3",
    "#94beff",
  ],
  [
    "#2154ac",
    "#49bbf1",
    "#f1ecff",
    "#aed8ff",
    "#b6fafa",
    "#fffaff",
    "#29d1d6",
    "#2889d2",
    "#ebffff",
  ],
].map((a) => a.map((c) => new T.Color(c)));
const cream = "#ffedcb",
  gold = "#ffad30",
  plum = "#663056",
  coral = "#ff4766";
function road() {
  const tex = canvasMap(512, (c) => {
    c.fillStyle = "#ad655f";
    c.fillRect(0, 0, 512, 512);
    for (let j = 0; j < 4; j++) {
      for (let i = -1; i < 3; i++) {
        const x = i * 256 + (j % 2) * 128,
          y = 128 * j;
        c.fillStyle = ["#ebaa85", "#f8c294", "#f8c49c", "#f1af95"][
          Math.floor(Math.random() * 4)
        ];
        c.beginPath();
        c.roundRect(x + 2, y + 2, 252, 125, 15);
        c.fill();
        c.strokeStyle = "#ffdea9";
        c.lineWidth = 4;
        c.stroke();
      }
    }
    for (let i = 0; i < 22000; i++) {
      c.fillStyle = Math.random() < 0.5 ? "#9124500e" : "#fff8bb26";
      c.fillRect(
        Math.random() * 512,
        Math.random() * 512,
        Math.random() * 6,
        3,
      );
    }
    for (const x of [5, 507]) {
      c.fillStyle = "#af685e";
      c.fillRect(x - 4, 0, 8, 512);
      c.fillStyle = "#ffdb88";
      c.fillRect(x - 2, 0, 4, 512);
    }
    c.translate(256, 256);
    c.scale(1, 0.5625);
    c.rotate(Math.PI / 4);
    for (const r of [49, 31, 12]) {
      c.strokeStyle = "#cb785e88";
      c.lineWidth = 5;
      c.strokeRect(-r, -r, r * 2, r * 2);
    }
  });
  tex.anisotropy = 4;
  return new T.MeshStandardMaterial({
    map: tex,
    bumpMap: tex,
    bumpScale: 0.035,
    roughnessMap: tex,
    roughness: 0.93,
  });
}
function starTexture() {
  return canvasMap(32, (c) => {
    c.fillStyle = "white";
    c.beginPath();
    c.moveTo(16, 0);
    for (let i = 0; i < 4; i++) {
      c.quadraticCurveTo(
        16,
        16,
        16 + Math.cos((i * Math.PI) / 2) * 16,
        16 + Math.sin((i * Math.PI) / 2) * 16,
      );
    }
    c.fill();
  });
}
function sky(scene: T.Scene, colors: T.Color[]) {
  const uniforms = {
    topC: { value: colors[0] },
    middle: { value: colors[1] },
    bottom: { value: colors[2] },
    h: { value: 0.5 },
    aspect: { value: 1 },
    night: { value: 0 },
    time: { value: 0 },
  };
  const shader = new T.ShaderMaterial({
    depthWrite: false,
    depthTest: false,
    uniforms,
    vertexShader:
      "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}",
    fragmentShader: `
 varying vec2 v;
 uniform vec3 topC,middle,bottom;uniform float h,aspect,time,night;
 float hill(float x){return .033*sin(x*17.)+.013*cos(x*54.)+.006*sin(x*93.)+.052*sin(9.*x);}
 void main(){
 float y=(v.y-h)/max(.21,1.-h);
 float x=(v.x-.5)*aspect;
 vec3 c=mix(bottom,middle,smoothstep(0.,.67,y));
 c=mix(c,topC,smoothstep(.42,1.1,y));
 float r=length(vec2(x+min(.176,aspect*.31),v.y-h-.137));
 c+=mix(vec3(1.,.68,.26),vec3(.26,.3,.7),night)*exp(-r*8.)*1.3;
 c=mix(c,mix(vec3(1.,.995,.8),vec3(.71,.89,1.),night),1.-smoothstep(.054,.057,r));
 for(int i=0;i<3;i++){
 float f=float(i);
 float m=hill(x+f*5.)+.052-.055*f;
 c=mix(c,mix(middle,topC,.38+.14*f),.44*(1.-smoothstep(m,m+.003,v.y-h)));
 }
 float a=sin(19.*x+time*.08)*.016+.019*sin(x*34.);
 c=mix(c,mix(bottom,vec3(1.),.36),1.-smoothstep(-.15+a,.01+a,v.y-h));
 c=mix(c,topC,.63*smoothstep(.09,.72,h-v.y));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`,
  });
  const plane = mesh(scene, new T.PlaneGeometry(2, 2), shader);
  plane.frustumCulled = false;
  plane.renderOrder = -1000;
  return uniforms;
}
function island(g: T.Group, castle = false) {
  for (let i = 0; i < 10; i++) {
    const a = i * 2.4,
      r = i ? 2.95 : 0,
      x = r * Math.cos(a),
      z = r * Math.sin(a);
    cyl(g, "#78467b", x, -2, z, 1.91, 0.24, 4 + Math.sin(i) * 2, 6);
    puff(g, "#88b168", x, 0, z, 2, 0.69, 1.83);
    if (i % 2 === 0) cyl(g, "#316263", x, 1, z, 0.04, 0.61, 2 + i * 0.21, 7);
  }
  cyl(g, "#85ecff", -0.93, -4, 4.52, 0.61, 0.45, 8);
  cyl(g, "#eefeff", -1.6, -3, 4.6, 0.13, 0.15, 6);
  if (!castle) return;
  for (let i = 0; i < 9; i++) {
    const x = [0, -2, 2, 0, 3, -3, 1.5, -1.3, 0.6][i],
      z = i === 0 ? -1 : (i % 3) + 1;
    const h = [8, 5, 6, 4, 3, 3.5, 3, 3, 2][i],
      r = i ? 0.71 : 1.26;
    cyl(g, cream, x, h / 2, z, r, r * 1.08, h, 12);
    cyl(g, gold, x, h, z, r * 1.25, r * 1.14, 0.31);
    cyl(g, i % 2 ? "#e13c72" : "#613197", x, h + 1.5, z, 0, r * 1.32, 3, 12);
    cyl(g, gold, x, h + 3.48, z, 0.043, 0.055, 1);
    puff(g, coral, x + 0.39, h + 3.76, z, 0.49, 0.19, 0.1);
    for (let j = 0; j < 3; j++)
      box(g, plum, x, h - 1 - j * 1.6, z + r, 0.23, 0.72, 0.1);
  }
}
function tree(g: T.Group) {
  cyl(g, "#843944", 0, 1.6, 0, 0.147, 0.33, 3.4, 8);
  for (let i = 0; i < 8; i++) {
    const a = i * 2.4,
      l = i ? 0.98 : 0,
      x = l * Math.cos(a),
      z = l * Math.sin(a),
      y = i ? 3.5 + 0.46 * Math.sin(4 * i) : 4.85;
    const b = cyl(g, "#81374a", x * 0.48, 2.4, z * 0.48, 0.086, 0.173, 2.36, 7);
    b.rotation.z = -x * 0.58;
    b.rotation.x = z * 0.58;
    for (let j = 0; j < 6; j++)
      puff(
        g,
        ["#ac3863", "#e1568a", "#f387be", "#ffb7cd", "#ffedd6", "#ff90aa"][j],
        x + 0.53 * Math.sin(5 * j),
        y + j * 0.167,
        z + 0.51 * Math.cos(5 * j),
        j ? 0.77 : 1.03,
        j ? 0.61 : 0.89,
        j ? 0.8 : 1,
      );
  }
}
function rail(g: T.Group) {
  box(g, "#ac6160", 0, -0.12, 0, 0.45, 0.34, 4);
  box(g, cream, 0, 0.047, 0, 0.42, 0.111, 4);
  for (const y of [0.27, 0.705]) box(g, gold, 0, y, 0, 0.111, 0.088, 4);
  cyl(g, cream, 0, 0.43, 0, 0.117, 0.182, 0.86, 8);
  for (const y of [0.17, 0.75, 0.91]) box(g, gold, 0, y, 0, 0.39, 0.113, 0.39);
  puff(g, gold, 0, 1.08, 0, 0.138, 0.196, 0.138);
  for (const z of [-1, 1])
    box(g, gold, 0, 0.49, z, 0.066, 0.36, 0.066).rotation.x = 0.76;
}
function shrubs(g: T.Group) {
  for (let j = 0; j < 10; j++) {
    const x = Math.random(),
      z = Math.random() * 4 - 2,
      y = Math.random() * 0.42;
    puff(g, j % 2 ? "#579347" : "#8ecd45", x, y, z, 0.51, 0.62, 0.51);
    cyl(g, "#68bd46", x - 0.3, y + 0.54, z, 0.01, 0.11, 0.79, 4).rotation.z =
      Math.sin(j) * 0.5;
    const blossom = [cream, coral, gold][j % 3];
    for (let k = 0; k < 5; k++)
      puff(
        g,
        blossom,
        x - 0.23 + 0.083 * Math.cos(k * 1.257),
        y + 0.86 + 0.083 * Math.sin(k * 1.257),
        z,
        0.078,
      );
    puff(g, "#ffcc37", x - 0.23, y + 0.86, z + 0.076, 0.055);
  }
}
function gems(g: T.Group) {
  for (let i = -2; i < 3; i++) {
    const b = group(g, i * 0.33, 0, Math.cos(i));
    b.rotation.z = -i * 0.24;
    const h = 3 - Math.abs(i);
    cyl(b, i % 2 ? "#37d9ff" : "#838bff", 0, h / 2, 0, 0.42, 0.31, h, 5);
    cyl(b, "#b5ffff", 0, h + 0.43, 0, 0.01, 0.42, 0.86, 5);
  }
}
// One draw per recurring scenery type. Updating the parent scrolls every instance.
function batch(scene: T.Scene, count: number, make: (g: T.Group) => void) {
  const g = group(),
    mats = new T.MeshStandardMaterial({
      vertexColors: true,
      flatShading: true,
    });
  make(g);
  const model = bake(g, mats);
  const batch = new T.InstancedMesh(model.geometry, mats, count);
  batch.frustumCulled = false;
  scene.add(batch);
  return batch;
}
const pos = new T.Object3D();
function put(
  b: T.InstancedMesh,
  i: number,
  x: number,
  y: number,
  z: number,
  r = 1,
  a = 0,
) {
  pos.position.set(x, y, z);
  pos.scale.setScalar(r);
  pos.rotation.y = a;
  pos.updateMatrix();
  b.setMatrixAt(i, pos.matrix);
}
export function landscape(scene: T.Scene) {
  const colors = palettes[0].map((c) => c.clone()),
    uniforms = sky(scene, colors);
  const fog = new T.FogExp2(colors[3], 0.014);
  scene.fog = fog;
  const fill = new T.HemisphereLight("#ffedff", "#ed9981", 1.74),
    sun = new T.DirectionalLight("#ffe7b8", 2.25);
  sun.position.set(-5, 9, 5);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, {
    left: -6,
    right: 6,
    top: 8,
    bottom: -8,
    near: 0.1,
    far: 26,
  });
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.normalBias = 0.017;
  const rim = new T.DirectionalLight("#ffbd87", 3.2);
  rim.position.set(2, 4, -6);
  scene.add(fill, sun, rim);
  const castle = group(scene);
  island(castle, true);
  bake(castle);
  const islands = batch(scene, 16, island),
    rails = batch(scene, 52, rail),
    trees = batch(scene, 18, tree),
    bush = batch(scene, 52, shrubs),
    ice = batch(scene, 16, gems);
  const pavement = new T.InstancedMesh(
    new T.BoxGeometry(lane, 0.65, 4),
    road(),
    78,
  );
  pavement.receiveShadow = true;
  pavement.frustumCulled = false;
  scene.add(pavement);
  const lamp = batch(scene, 32, (g) => {
    cyl(g, plum, 0, 1.38, 0, 0.05, 0.107, 2.8, 8);
    cyl(g, gold, 0, 2.66, 0, 0.29, 0.18, 0.17, 6);
    cyl(g, "#ffed89", 0, 3, 0, 0.29, 0.24, 0.59, 6);
    cyl(g, plum, 0, 3.51, 0, 0, 0.43, 0.42, 6);
    puff(g, gold, 0, 3.78, 0, 0.083, 0.168, 0.083);
  });
  const lights = Array.from({ length: 18 }, () => glow(scene, 0, 0, 0, 2.6));
  const lantern = batch(scene, 40, (g) => {
    cyl(g, "#ffae26", 0, 0, 0, 0.22, 0.205, 0.6, 6);
    cyl(g, "#ff4257", 0, -0.32, 0, 0.16, 0.12, 0.12);
    emblem(g, "#fffbc4", 0, 0, 0.22, 0.108);
  });
  const clouds = batch(scene, 64, (g) => {
    for (let j = 0; j < 7; j++)
      puff(
        g,
        j % 2 ? "#ffe1ed" : "#fff5df",
        j - 3,
        Math.sin(j * 8) * 0.6,
        0,
        1.79,
        1.4,
        1.7,
      );
  });
  const dustGeo = new T.BufferGeometry(),
    dust = new Float32Array(3 * 430);
  for (let i = 0; i < dust.length; i += 3) {
    dust[i] = Math.random() * 32 - 16;
    dust[i + 1] = Math.random() * 14;
    dust[i + 2] = Math.random() * -40;
  }
  dustGeo.setAttribute("position", new T.BufferAttribute(dust, 3));
  const stars = new T.Points(
    dustGeo,
    new T.PointsMaterial({
      map: starTexture(),
      size: 0.18,
      color: 0xfff5b9,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  );
  scene.add(stars);
  const petals = batch(scene, 78, (g) =>
    puff(g, "#ff79ab", 0, 0, 0, 0.074, 0.027, 0.049),
  );
  let last = -999,
    previous = false;
  return (
    run: Run,
    t: number,
    menu: boolean,
    aspect: number,
    horizon: number,
    smooth: boolean,
  ) => {
    const d = menu ? 0 : run.m,
      zone = Math.floor(d / 400) % 3,
      u = T.MathUtils.smoothstep(d % 400, 314, 400);
    for (let i = 0; i < colors.length; i++)
      colors[i].lerpColors(palettes[zone][i], palettes[(zone + 1) % 3][i], u);
    uniforms.h.value = horizon;
    uniforms.aspect.value = aspect;
    uniforms.time.value = t;
    fog.color.copy(colors[3]);
    fill.color.copy(colors[8]);
    sun.color.copy(colors[8]);
    const night = zone === 1 ? 1 - u : zone === 0 ? u : 0;
    uniforms.night.value = night;
    sun.intensity = 2.35 - 1.25 * night;
    fill.groundColor.set("#ed9981").lerp(colors[0], 0.82 * night);
    stars.material.size = 0.18 + 0.22 * night;
    for (const s of lights) s.scale.setScalar(2.6 + 1.55 * night);
    rim.color.copy(colors[2]);
    trees.material.color
      .copy(colors[4])
      .lerp(colors[5], 0.55)
      .multiplyScalar(1.85);
    pavement.material.color.copy(colors[8]);
    const frost = zone === 2 ? 1 - u : zone === 1 ? u : 0;
    castle.position.set(
      Math.min(8.3, aspect * 11.95),
      (menu ? 2.15 : 5.2) + 0.31 * Math.sin(0.57 * t),
      -31,
    );
    castle.scale.setScalar(Math.min(menu ? 0.655 : 0.78, aspect * 0.87));
    const base = Math.floor(d / 4) * 4;
    if (base !== last || menu !== previous) {
      last = base;
      previous = menu;
      let floor = 0;
      for (let j = 0; j < 26; j++) {
        const k = base / 4 + j - 2;
        for (let l = -1; l <= 1; l++) {
          let hole = false;
          if (!menu)
            for (const o of run.items)
              if (
                o.active &&
                o.kind === "gap" &&
                o.x === l * lane &&
                o.d === 4 * k
              ) {
                hole = true;
                break;
              }
          if (!hole) put(pavement, floor++, l * lane, -0.333, -4 * k);
        }
        for (let f = 0; f < 2; f++) {
          const s = f ? 1 : -1,
            i = j * 2 + f;
          put(rails, i, s * 3.49, 0, -k * 4);
          put(bush, i, s * 4.02, -0.24, -k * 4, 1, f ? 0 : Math.PI);
          if (j < 16) {
            const lampZ = -8 * (Math.floor(base / 8) + j - 1) - 2;
            put(lamp, i, s * 3.94, 0, lampZ);
            if (i < 18) lights[i].position.set(s * 3.94, 3, lampZ);
          }
        }
      }
      pavement.count = floor;
      for (const b of [pavement, rails, bush, lamp])
        b.instanceMatrix.needsUpdate = true;
    }
    for (const b of [pavement, rails, bush, lamp]) b.position.z = d;
    for (let j = 0; j < 18; j++)
      lights[j].position.z =
        -8 * (Math.floor(base / 8) + Math.floor(j / 2) - 1) - 2 + d;
    for (let j = 0; j < 18; j++) {
      const s = j % 2 ? 1 : -1,
        k = Math.floor((d - 4) / 12) + Math.floor(j / 2);
      const z = d - 12 * k + 5 - (s === 1 ? 2 : 0);
      put(
        trees,
        j,
        s * (6.21 + 0.72 * Math.sin(k * 7 + s) + (k % 3 === 2 ? 2.1 : 0)),
        -0.73,
        z,
        (k % 4 === 2 ? 0.49 : 1.03 + 0.18 * Math.sin(k * 2 + s)) - 0.32 * frost,
        k,
      );
      if (j < 16) {
        put(ice, j, s * 4.8, 0, z - 5, 0.04 + frost * 1.22, k);
        put(
          islands,
          j,
          s * (11 + 6 * Math.sin(k * 4) * 0.6 + (j % 4)),
          -3 + 3 * Math.sin(k * 2.36 + s),
          z - 6,
          0.82 + 0.18 * Math.cos(k * 23),
          k,
        );
      }
    }
    for (let j = 0; j < 64; j++) {
      const z = 6 - ((j * 7.18 - ((d * 0.32) % 74) + 74) % 74);
      put(
        clouds,
        j,
        (j % 2 ? 1 : -1) * (7 + 8 * Math.sin(j * 43) + (j % 8)),
        -6 + 2 * Math.sin(j * 13 + t * 0.2),
        z,
        1.4 + Math.sin(j * 7) * 0.6,
      );
      if (j < 40)
        put(
          lantern,
          j,
          (j % 2 ? 1 : -1) * (5 + (j % 14)),
          2.7 + (j % 9) + Math.sin(t + j) * 0.5,
          5 - ((j * 7.23 + 60 - ((d * 0.53) % 60)) % 60),
          0.67 + (j % 5) * 0.12,
        );
    }
    for (let i = 0; i < 78; i++)
      put(
        petals,
        i,
        Math.sin(74 * i) * 7 + Math.sin(t + i),
        8 - ((i * 3.41 + t * 0.71) % 8),
        4 - ((i * 8.79 + 28 - (d % 28)) % 28),
        1,
        t * 2 + i,
      );
    for (const b of [trees, ice, islands, clouds, lantern, petals])
      b.instanceMatrix.needsUpdate = true;
    ice.visible = frost > 0.02;
    trees.count = smooth ? 10 : 14;
    clouds.count = smooth ? 16 : 36;
    bush.count = smooth ? 14 : 24;
    islands.count = smooth ? 6 : 10;
    rails.count = smooth ? 28 : 42;
    stars.position.set(
      Math.sin(t),
      0.5 * Math.cos(t),
      3 + ((t * 0.8 + d) % 16),
    );
  };
}
