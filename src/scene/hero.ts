import * as T from "three";
import {
  group,
  ball,
  line,
  cyl,
  profile,
  gold,
  emblem,
  light,
  bake,
  mesh,
} from "./shape";
const skin = "#ffc29e",
  hair = "#361a24",
  shine = "#672d2b",
  dark = "#211322",
  milk = "#fff6da";
const crystal = light("#83faff");
export function heroine(index: number) {
  const cozy = index === 0,
    royal = index === 2,
    night = index === 3;
  const coat = [milk, "#f74342", "#d9faff", "#211e46"][index],
    trim = ["#c16a32", "#ffb32c", "#42c7fb", "#5682ff"][index],
    pants = ["#804438", "#592537", "#509aba", "#141329"][index];
  const root = group(),
    hip = group(root, 0, 0.93),
    torso = group(hip),
    body = group(torso);
  profile(
    body,
    coat,
    [
      [0, -0.08],
      [0.29, -0.065],
      [cozy ? 0.345 : 0.295, 0.03],
      [0.26, 0.32],
      [0.31, 0.48],
      [0.29, 0.56],
      [0.18, 0.62],
      [0, 0.62],
    ],
    0.81,
  );
  profile(
    body,
    trim,
    [
      [0.3, -0.07],
      [cozy ? 0.335 : 0.305, 0.005],
    ],
    0.83,
  );
  cyl(body, skin, 0, 0.64, 0, 0.136, 0.15, 0.2);
  if (cozy) {
    ball(body, coat, 0, 0.53, -0.19, 0.355, 0.23, 0.23);
    ball(body, trim, 0, 0.56, -0.27, 0.3, 0.14, 0.17);
    ball(body, coat, 0, 0.51, -0.3, 0.3, 0.145, 0.16);
    ball(body, "#ffd6a1", 0, 0.108, 0.212, 0.213, 0.09, 0.071);
    for (const s of [-1, 1])
      line(
        body,
        trim,
        0.007,
        [s * 0.12, 0.16, 0.263],
        [s * 0.16, 0.11, 0.26],
        [s * 0.181, 0.066, 0.249],
      );
  } else {
    line(
      body,
      gold,
      0.012,
      [0, 0.02, 0.25],
      [0, 0.28, 0.222],
      [0, 0.55, 0.241],
    );
    profile(
      body,
      trim,
      [
        [0.175, 0.54],
        [0.21, 0.657],
      ],
      1,
    );
    if (royal) {
      profile(
        body,
        coat,
        [
          [0.51, -0.23],
          [0.44, -0.09],
          [0.29, 0.11],
        ],
        0.84,
      );
      profile(
        body,
        trim,
        [
          [0.525, -0.24],
          [0.51, -0.202],
        ],
        0.855,
      );
      for (let j = -4; j <= 4; j++) {
        const a = j * 0.33;
        emblem(
          body,
          "#63c6fc",
          Math.sin(a) * 0.456,
          -0.105,
          Math.cos(a) * 0.396,
          0.044,
          true,
        ).rotation.y = a;
      }
    } else if (night) {
      profile(
        body,
        trim,
        [
          [0.324, -0.029],
          [0.32, 0.029],
        ],
        0.851,
      );
      emblem(body, "#a0ffff", 0, 0, 0.286, 0.061, true);
      for (const s of [-1, 1]) {
        line(
          body,
          "#84f6ff",
          0.014,
          [s * 0.24, 0.47, 0.17],
          [s * 0.22, 0.25, 0.14],
          [s * 0.14, 0.055, 0.228],
        );
      }
    } else {
      for (const s of [-1, 1]) {
        line(
          body,
          trim,
          0.024,
          [s * 0.22, 0.551, 0.15],
          [s * 0.229, 0.401, 0.166],
          [s * 0.135, 0.241, 0.2],
          [s * 0.17, 0.047, 0.214],
        );
      }
    }
  }
  if (cozy)
    for (const s of [-1, 1]) {
      line(
        body,
        trim,
        0.014,
        [s * 0.17, 0.57, 0.164],
        [s * 0.081, 0.48, 0.25],
        [s * 0.087, 0.29, 0.218],
      );
      ball(body, gold, s * 0.087, 0.29, 0.219, 0.028);
    }
  emblem(body, gold, 0, 0.438, 0.254, 0.058, night);
  if (royal || night) {
    for (const s of [-1, 1])
      line(
        body,
        gold,
        0.012,
        [s * 0.17, 0.59, 0.09],
        [s * 0.11, 0.5, 0.226],
        [0, 0.438, 0.252],
      );
  }
  bake(body);
  const head = group(torso, 0, 1.09, 0.015),
    face = group(head);
  ball(face, skin, 0, 0.012, 0, 0.467, 0.455, 0.442);
  ball(face, hair, 0, 0.1, -0.105, 0.507, 0.503, 0.466);
  ball(face, hair, 0, 0.31, -0.022, 0.47, 0.306, 0.419);
  ball(face, skin, 0, -0.104, 0.432, 0.032, 0.025, 0.025);
  line(
    face,
    "#9e3635",
    0.011,
    [-0.083, -0.174, 0.398],
    [0, -0.201, 0.401],
    [0.083, -0.174, 0.398],
  );
  const eyes = group(head, 0, -0.044, 0.392);
  for (const s of [-1, 1]) {
    ball(face, skin, s * 0.447, -0.064, 0, 0.071, 0.105, 0.085);
    ball(face, gold, s * 0.472, -0.146, 0.056, 0.041);
    const eye = group(eyes, s * 0.177, 0, 0);
    eye.rotation.y = s * 0.35;
    ball(eye, "#fff4e6", 0, 0, 0, 0.088, 0.107, 0.029);
    ball(eye, dark, -s * 0.004, 0.001, 0.015, 0.078, 0.102, 0.037);
    ball(eye, "#994221", -s * 0.005, -0.025, 0.026, 0.063, 0.07, 0.031);
    ball(eye, "#170e21", -s * 0.006, 0.012, 0.043, 0.055, 0.077, 0.022);
    ball(eye, "#ffffff", -0.021, 0.045, 0.064, 0.023);
    ball(eye, milk, 0.029, -0.034, 0.058, 0.01);
    line(
      eye,
      dark,
      0.012,
      [-s * 0.074, 0.035, 0.019],
      [0, 0.101, 0.023],
      [s * 0.08, 0.064, 0.012],
      [s * 0.11, 0.082, 0],
    );
    line(
      face,
      hair,
      0.017,
      [s * 0.094, 0.127, 0.419],
      [s * 0.18, 0.15, 0.391],
      [s * 0.258, 0.119, 0.35],
    );
    ball(
      face,
      "#ff796f",
      s * 0.265,
      -0.138,
      0.333,
      0.068,
      0.024,
      0.01,
    ).rotation.y = s * 0.65;
    ball(face, hair, s * 0.406, 0.107, 0.155, 0.093, 0.288, 0.155).rotation.z =
      s * 0.13;
    line(
      face,
      hair,
      0.043,
      [s * 0.39, 0.26, 0.227],
      [s * 0.431, 0.014, 0.188],
      [s * 0.404, -0.16, 0.143],
    );
    line(
      face,
      hair,
      0.039,
      [s * 0.4, 0.148, 0.195],
      [s * 0.476, -0.141, 0.14],
      [s * 0.431, -0.318, 0.137],
      [s * 0.49, -0.364, 0.083],
    );
    line(
      face,
      shine,
      0.009,
      [s * 0.402, 0.14, 0.226],
      [s * 0.49, -0.14, 0.178],
      [s * 0.444, -0.31, 0.173],
    );
    const lock = ball(
      face,
      hair,
      s * (s < 0 ? 0.155 : 0.32),
      0.326,
      0.329,
      s < 0 ? 0.314 : 0.167,
      0.136,
      0.104,
    );
    lock.rotation.z = s < 0 ? 0.49 : -0.78;
    for (let j = 0; j < 3; j++)
      line(
        face,
        shine,
        0.009,
        [s * (0.1 + j * 0.06), 0.558, -0.17],
        [s * (0.24 + j * 0.075), 0.3, -0.47 + j * 0.066],
        [s * (0.25 + j * 0.08), -0.079, -0.477 + j * 0.078],
      );
  }
  if (cozy || index === 1) {
    const pin = group(face, 0.36, 0.273, 0.403);
    pin.rotation.z = -0.36;
    emblem(pin, gold, 0, 0, 0, 0.085);
    emblem(pin, "#ff5170", 0, 0, 0.022, 0.061);
  }
  bake(face);
  bake(eyes);
  const tie = group(head, 0, 0.36, -0.433);
  ball(tie, trim, 0, 0, 0, 0.181, 0.156, 0.137);
  for (const s of [-1, 1]) {
    ball(tie, coat, s * 0.155, 0.086, -0.085, 0.184, 0.102, 0.087).rotation.z =
      s * 0.49;
    if (royal) {
      for (let j = 1; j <= 3; j++) {
        const a = j * 0.4;
        cyl(
          tie,
          royal ? "#b3faff" : "#ffca61",
          s * Math.sin(a) * 0.4,
          0.165,
          0.48 + 0.382 * Math.cos(a),
          0,
          0.094,
          0.35 - j * 0.043,
          5,
        );
      }
    } else if (night) {
      emblem(tie, "#79eaff", s * 0.396, -0.023, 0.847, 0.088, true);
      emblem(tie, gold, s * 0.31, 0.023, 0.89, 0.046, true);
    } else
      ball(
        tie,
        trim,
        s * 0.111,
        -0.094,
        -0.086,
        0.062,
        0.171,
        0.046,
      ).rotation.z = s * 0.47;
  }
  if (royal) {
    line(
      tie,
      "#69d8ff",
      0.035,
      [-0.391, 0.036, 0.63],
      [0, 0.053, 0.94],
      [0.391, 0.036, 0.63],
    );
    emblem(tie, "#65ceff", 0, 0.187, 0.95, 0.136);
  }
  if (night) emblem(tie, gold, 0, 0.09, -0.182, 0.128, true);
  bake(tie);
  const tail = group(tie, 0, 0, -0.106);
  profile(tail, hair, [
    [0, -0.98],
    [0.103, -0.89],
    [0.16, -0.68],
    [0.19, -0.37],
    [0.154, -0.11],
    [0.12, 0.051],
    [0, 0.092],
  ]);
  for (let j = -2; j <= 2; j++) {
    const a = j * 0.49;
    line(
      tail,
      shine,
      0.012,
      [0.11 * Math.sin(a), 0, -0.11 * Math.cos(a)],
      [0.193 * Math.sin(a), -0.36, -0.193 * Math.cos(a)],
      [0.126 * Math.sin(a), -0.83, -0.126 * Math.cos(a)],
    );
  }
  bake(tail);
  const cloth = group(torso, 0, 0.55, -0.235);
  if (!cozy) {
    const cape = new T.MeshStandardMaterial({
      color: night ? "#392690" : royal ? "#55dfff" : "#ff7924",
      side: T.DoubleSide,
      transparent: true,
      opacity: royal ? 0.64 : 0.93,
    });
    const h = royal ? 1.27 : night ? 1.08 : 0.78;
    const geo = new T.PlaneGeometry(1, h, 12, 8),
      v = geo.attributes.position;
    for (let i = 0; i < v.count; i++) {
      const t = 0.5 - v.getY(i) / h;
      const x = v.getX(i);
      const width = royal ? 0.53 + 0.65 * t : night ? 0.54 + 0.91 * t : 0.19;
      v.setXYZ(
        i,
        x * width + (index === 1 ? 0.17 + 0.44 * t : 0),
        -t * h + (night ? 0.23 * t ** 4 * Math.cos(x * 15) : 0),
        0.04 * Math.cos(x * 23) - 0.23 * t,
      );
    }
    geo.computeVertexNormals();
    mesh(cloth, geo, cape);
    if (index !== 1)
      emblem(cloth, night ? crystal : gold, 0, -h * 0.58, -0.19, 0.107, night);
    if (night)
      for (let j = 0; j < 12; j++)
        emblem(
          cloth,
          crystal,
          0.47 * Math.sin(j * 34),
          -0.31 - 0.06 * j,
          -0.27,
          0.016 + (j % 3) * 0.009,
          true,
        );
  }
  const limbs = [-1, 1].map((s) => {
    const arm = group(torso, s * 0.312, 0.501),
      fore = group(arm, 0, -0.344);
    ball(arm, coat, 0, -0.105, 0, 0.122, 0.23, 0.122);
    cyl(arm, coat, 0, -0.236, 0, 0.116, 0.092, 0.226);
    ball(fore, coat, 0, -0.105, 0, 0.105, 0.205, 0.104);
    cyl(fore, trim, 0, -0.252, 0, 0.097, 0.087, 0.082);
    ball(fore, skin, 0, -0.364, 0.022, 0.083, 0.113, 0.093);
    ball(fore, skin, -s * 0.047, -0.348, 0.086, 0.044, 0.073, 0.041);
    if (night) {
      cyl(arm, trim, 0, -0.12, 0, 0.141, 0.126, 0.067);
      emblem(arm, gold, 0, -0.15, 0.123, 0.058, true);
    } else if (royal) ball(arm, "#c2f4ff", 0, -0.085, 0, 0.155, 0.155, 0.155);
    const leg = group(hip, s * 0.164, 0),
      shin = group(leg, 0, -0.39),
      foot = group(shin, 0, -0.39);
    ball(leg, pants, 0, -0.168, 0, 0.146, 0.295, 0.15);
    ball(shin, pants, 0, -0.145, 0, 0.126, 0.26, 0.127);
    cyl(shin, trim, 0, -0.304, 0, 0.109, 0.094, 0.076);
    if (night || royal) {
      cyl(shin, coat, 0, -0.233, 0, 0.131, 0.117, 0.276);
      cyl(shin, trim, 0, -0.118, 0, 0.135, 0.136, 0.052);
    }
    ball(foot, coat, 0, -0.012, 0.058, 0.128, 0.119, 0.21);
    ball(foot, trim, 0, -0.029, -0.042, 0.128, 0.095, 0.124);
    ball(foot, milk, 0, -0.091, 0.054, 0.132, 0.059, 0.218);
    for (let j = 0; j < 3; j++)
      ball(
        foot,
        trim,
        0,
        0.092 - j * 0.014,
        0.081 + j * 0.044,
        0.072,
        0.014,
        0.015,
      );
    // Bake the meshes independently of their articulated children.
    arm.remove(fore);
    leg.remove(shin);
    shin.remove(foot);
    for (const g of [arm, fore, leg, shin, foot]) bake(g);
    arm.add(fore);
    leg.add(shin);
    shin.add(foot);
    return { s, arm, fore, leg, shin, foot };
  });
  root.traverse((o) => {
    if (o instanceof T.Mesh) o.castShadow = true;
  });
  let slide = 0;
  function animate(
    t: number,
    phase: number,
    running: boolean,
    jump: number,
    duck: boolean,
    bank: number,
    land: number,
    party: boolean,
    dt: number,
  ) {
    const bob = Math.sin(t * 2.7),
      beat = Math.sin(phase);
    slide = T.MathUtils.damp(slide, duck ? 1 : 0, duck ? 32 : 17, dt);
    hip.position.y =
      0.933 +
      (running ? 0.085 * beat * beat : 0.009 * bob) -
      0.68 * slide -
      0.095 * land +
      (party ? 0.24 * Math.abs(Math.sin(5 * t)) : 0);
    hip.rotation.set(-1.485 * slide, running ? 0.14 * beat : 0, bank * 0.14);
    torso.rotation.set(
      running ? 0.16 - 0.18 * slide : 0.02,
      running ? -0.29 * beat : 0.045 * bob,
      0,
    );
    head.rotation.set(
      running ? -0.1 : 0.02 * bob,
      running ? 0.14 * beat : -0.074 * bob,
      running ? -0.025 * beat : 0.062 * Math.sin(t * 1.6),
    );
    eyes.scale.y = Math.min(1, Math.abs((t % 3.4) - 2) * 15 + 0.04);
    tail.rotation.x = running
      ? 0.92 + 0.21 * Math.sin(phase * 2) + 0.45 * jump
      : 0.32 + 0.087 * bob;
    tail.rotation.z = running ? -0.38 * beat : 0.17 * Math.sin(t * 2);
    cloth.rotation.x = running
      ? 0.48 + 0.09 * Math.sin(phase * 2)
      : 0.06 + 0.048 * bob;
    for (const { s, arm, fore, leg, shin, foot } of limbs) {
      const swing = s * beat,
        fly = s * Math.cos(phase);
      const wave =
        !running && s === 1
          ? Math.min(1, Math.max(0, (2.6 - (t % 6)) * 5), (t % 6) * 5)
          : 0;
      arm.rotation.z =
        s * (party ? 2.46 : 0.14 + wave + 0.047 * bob + 0.22 * jump);
      arm.rotation.x = running ? swing * 0.79 - 0.17 : -0.12;
      fore.rotation.x = running ? -0.89 : -0.22;
      fore.rotation.z = wave * (1.26 + 0.29 * Math.sin(10 * t));
      leg.rotation.x = running
        ? (-0.86 * swing - 0.17) * (1 - jump) +
          jump * (s * 0.76 - 0.57) -
          0.18 * slide
        : s * 0.16;
      shin.rotation.x = running
        ? (0.14 + 0.99 * Math.max(0, -fly) + jump * 0.54) * (1 - slide)
        : 0.14;
      foot.rotation.x = running ? -0.23 : 0;
    }
  }
  return { root, animate };
}
