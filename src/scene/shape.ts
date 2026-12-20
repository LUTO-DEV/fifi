import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
type Parent = T.Object3D;
export type Paint = string | T.Material;
const paints = new Map<string, T.Material>();
export function mat(c: Paint) {
  if (typeof c !== "string") return c;
  if (!paints.has(c))
    paints.set(c, new T.MeshStandardMaterial({ color: c, roughness: 0.72 }));
  return paints.get(c)!;
}
export function group(p?: Parent, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  p?.add(g);
  g.position.set(x, y, z);
  return g;
}
const tiny = new T.IcosahedronGeometry(1, 0),
  sphere = new T.SphereGeometry(1, 16, 12),
  cube = new T.BoxGeometry(),
  low = new T.IcosahedronGeometry(1, 1);
export function mesh(
  p: Parent,
  geo: T.BufferGeometry,
  c: Paint,
  x = 0,
  y = 0,
  z = 0,
  w = 1,
  h = 1,
  d = 1,
) {
  const m = new T.Mesh(geo, mat(c));
  p.add(m);
  m.position.set(x, y, z);
  m.scale.set(w, h, d);
  return m;
}
export function ball(
  p: Parent,
  c: Paint,
  x: number,
  y: number,
  z: number,
  w: number,
  h = w,
  d = w,
) {
  return mesh(p, sphere, c, x, y, z, w, h, d);
}
export function puff(
  p: Parent,
  c: Paint,
  x: number,
  y: number,
  z: number,
  w: number,
  h = w,
  d = w,
) {
  return mesh(p, w < 0.6 ? tiny : low, c, x, y, z, w, h, d);
}
export function box(
  p: Parent,
  c: Paint,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
) {
  return mesh(p, cube, c, x, y, z, w, h, d);
}
const cylinders = new Map<string, T.CylinderGeometry>();
export function cyl(
  p: Parent,
  c: Paint,
  x: number,
  y: number,
  z: number,
  r: number,
  b: number,
  h: number,
  n = 16,
) {
  const id = [r, b, h, n].join();
  if (!cylinders.has(id)) cylinders.set(id, new T.CylinderGeometry(r, b, h, n));
  return mesh(p, cylinders.get(id)!, c, x, y, z);
}
export function profile(p: Parent, c: Paint, points: number[][], depth = 1) {
  return mesh(
    p,
    new T.LatheGeometry(
      points.map(([r, y]) => new T.Vector2(r, y)),
      24,
    ),
    c,
    0,
    0,
    0,
    1,
    1,
    depth,
  );
}
export function line(p: Parent, c: Paint, r: number, ...points: number[][]) {
  const path = new T.CatmullRomCurve3(points.map((v) => new T.Vector3(...v)));
  return mesh(p, new T.TubeGeometry(path, 12, r, 7, false), c);
}
export const gold = new T.MeshStandardMaterial({
  color: 0xffb73b,
  metalness: 0.28,
  roughness: 0.3,
  emissive: 0x552000,
});
export const light = (color: string) =>
  new T.MeshBasicMaterial({ color, toneMapped: false });
export function emblem(
  p: Parent,
  c: Paint,
  x: number,
  y: number,
  z: number,
  r: number,
  star = false,
) {
  const a = new T.Shape();
  if (star) {
    for (let i = 0; i < 10; i++) {
      const t = (Math.PI * i) / 5,
        l = i % 2 ? 0.45 : 1;
      a[i ? "lineTo" : "moveTo"](Math.sin(t) * l, Math.cos(t) * l);
    }
  } else {
    a.moveTo(0, -0.9);
    a.bezierCurveTo(-2, 0.45, -0.5, 1.5, 0, 0.48);
    a.bezierCurveTo(0.5, 1.5, 2, 0.45, 0, -0.9);
  }
  return mesh(
    p,
    new T.ExtrudeGeometry(a, {
      depth: 0.17,
      bevelSize: 0.07,
      bevelThickness: 0.07,
      bevelSegments: 2,
    }),
    c,
    x,
    y,
    z,
    r,
    r,
    r,
  );
}
const vertexMat = new T.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.78,
});
// Bake solid colors and local transforms once per rigid assembly.
export function bake(g: T.Group, shade = vertexMat) {
  const parts: T.BufferGeometry[] = [];
  g.updateWorldMatrix(true, true);
  const inv = g.matrixWorld.clone().invert();
  g.traverse((o) => {
    if (!(o instanceof T.Mesh)) return;
    const geo: T.BufferGeometry = o.geometry.index
      ? o.geometry.toNonIndexed()
      : o.geometry.clone();
    geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    const colors = new Float32Array(geo.attributes.position.count * 3);
    for (let i = 0; i < colors.length; i += 3)
      o.material.color.toArray(colors, i);
    geo.setAttribute("color", new T.BufferAttribute(colors, 3));
    parts.push(geo);
  });
  const m = new T.Mesh(mergeGeometries(parts), shade);
  g.clear();
  g.add(m);
  return m;
}
export function canvasMap(
  size: number,
  draw: (c: CanvasRenderingContext2D) => void,
) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  draw(canvas.getContext("2d")!);
  const t = new T.CanvasTexture(canvas);
  t.colorSpace = T.SRGBColorSpace;
  return t;
}
export const haze = canvasMap(64, (c) => {
  const grad = c.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "white");
  grad.addColorStop(0.32, "#ffffff88");
  grad.addColorStop(1, "#ffffff00");
  c.fillStyle = grad;
  c.fillRect(0, 0, 64, 64);
});
const halos = new Map<string, T.SpriteMaterial>();
export function glow(
  p: Parent,
  x: number,
  y: number,
  z: number,
  r: number,
  color = "#ff8b26",
) {
  if (!halos.has(color))
    halos.set(
      color,
      new T.SpriteMaterial({
        map: haze,
        color,
        blending: T.AdditiveBlending,
        opacity: 0.6,
        depthWrite: false,
      }),
    );
  const s = new T.Sprite(halos.get(color));
  p.add(s);
  s.position.set(x, y, z);
  s.scale.setScalar(r);
  return s;
}
