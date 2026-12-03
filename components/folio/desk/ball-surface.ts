// Procedural surface of the basketball: colour, normal and roughness maps, computed once.
// Equirectangular layout matching THREE.SphereGeometry: u = longitude, v = latitude, poles on ±Y.
//
// Seams of a real 8-panel ball, in the ball's own frame:
// - a great circle in the plane z = 0,
// - a perpendicular great circle in the plane y = 0,
// - two curved closed seams, one around +Y and one around -Y. Each sits ~62° from its pole,
//   swings out toward the plane y = 0 where it crosses the z = 0 seam (close to the cross
//   of the two great circles) and pulls back toward its pole halfway between.
import * as THREE from "three";

/** Mean angular radius of the curved seams around their pole (rad), and their swing. */
const CURVE_RADIUS = 1.08;
const CURVE_SWING = 0.27;
/** Half-width of a seam channel (rad). 0.019 rad ≈ 2.3 mm on a size 7 ball. */
const SEAM = 0.019;
/** Heights, in radians of arc: depth of the seam channel and of the pebbles. */
const SEAM_DEPTH = 0.011;
const PEBBLE_HEIGHT = 0.0032;
/** Number of pebbles on the whole ball (≈ 210 around the circumference). */
const PEBBLES = 14000;

const BASE = [196, 98, 45]; // #c4622d
const SEAM_COLOR = [26, 21, 19];

/** Small deterministic random generator, so the ball is the same on every visit. */
function random(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clampByte = (value: number) =>
  value <= 0 ? 0 : value >= 255 ? 255 : (value + 0.5) | 0;

const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Slow colour drift across the leather, evaluated per pebble. */
function patina(x: number, y: number, z: number) {
  return (
    0.022 * Math.sin(2.3 * x + 1.7 * y + 0.4) +
    0.018 * Math.sin(1.9 * z - 2.6 * x + 1.1) +
    0.014 * Math.sin(3.7 * y + 2.9 * z + 2.3)
  );
}

function dataTexture(data: Uint8Array<ArrayBuffer>, width: number, height: number) {
  const texture = new THREE.DataTexture(
    data,
    width,
    height,
    THREE.RGBAFormat,
    THREE.UnsignedByteType,
    THREE.UVMapping,
    THREE.RepeatWrapping,
    THREE.ClampToEdgeWrapping,
    THREE.LinearFilter,
    THREE.LinearMipmapLinearFilter,
  );
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

export type BallMaps = {
  map: THREE.DataTexture;
  normalMap: THREE.DataTexture;
  roughnessMap: THREE.DataTexture;
};

/** Builds the three maps. `width` is 1024 or 2048; the height is half of it. */
export function makeBallMaps(width: number, anisotropy: number): BallMaps {
  const W = width;
  const H = width / 2;
  const rand = random(7);

  // Row r of a DataTexture is v = (r + 0.5) / H, from the south pole (v = 0) up to the north one.
  const rowCos = new Float32Array(H);
  const rowSin = new Float32Array(H);
  for (let r = 0; r < H; r++) {
    const theta = (1 - (r + 0.5) / H) * Math.PI;
    rowCos[r] = Math.cos(theta);
    rowSin[r] = Math.sin(theta);
  }
  // SphereGeometry: x = -cos(phi) sin(theta), y = cos(theta), z = sin(phi) sin(theta).
  const colCos = new Float32Array(W);
  const colSin = new Float32Array(W);
  for (let c = 0; c < W; c++) {
    const phi = ((c + 0.5) / W) * Math.PI * 2;
    colCos[c] = Math.cos(phi);
    colSin[c] = Math.sin(phi);
  }

  // 1. Pebbles: domes splatted around a jittered Fibonacci sphere (even, honeycomb-like).
  const pebble = new Float32Array(W * H);
  const tone = new Float32Array(W * H);
  const golden = Math.PI * (3 - Math.sqrt(5));
  const spacing = Math.sqrt((4 * Math.PI) / PEBBLES);
  for (let i = 0; i < PEBBLES; i++) {
    let py = 1 - (2 * (i + 0.5)) / PEBBLES;
    const ring = Math.sqrt(1 - py * py);
    let px = Math.cos(i * golden) * ring;
    let pz = Math.sin(i * golden) * ring;
    const jitter = spacing * 0.45;
    px += (rand() - 0.5) * jitter;
    py += (rand() - 0.5) * jitter;
    pz += (rand() - 0.5) * jitter;
    const length = Math.hypot(px, py, pz);
    px /= length;
    py /= length;
    pz /= length;

    const radius = spacing * (0.6 + rand() * 0.1);
    const lift = 0.75 + rand() * 0.25;
    const shade = (rand() - 0.5) * 0.045 + patina(px, py, pz);
    const theta0 = Math.acos(py);
    let phi0 = Math.atan2(pz, -px);
    if (phi0 < 0) phi0 += Math.PI * 2;
    const ct0 = Math.cos(theta0);
    const st0 = Math.sin(theta0);
    const cp0 = Math.cos(phi0);
    const sp0 = Math.sin(phi0);
    const r2 = radius * radius;

    const rowA = Math.max(0, Math.floor((1 - (theta0 + radius) / Math.PI) * H));
    const rowB = Math.min(H - 1, Math.ceil((1 - (theta0 - radius) / Math.PI) * H));
    for (let r = rowA; r <= rowB; r++) {
      const st = rowSin[r];
      const ct = rowCos[r];
      const spread = radius / Math.max(st, 1e-3);
      let colA: number;
      let colB: number;
      if (spread >= Math.PI) {
        colA = 0;
        colB = W - 1;
      } else {
        colA = Math.floor(((phi0 - spread) / (Math.PI * 2)) * W) - 1;
        colB = Math.ceil(((phi0 + spread) / (Math.PI * 2)) * W) + 1;
      }
      for (let k = colA; k <= colB; k++) {
        const c = ((k % W) + W) % W;
        const dot = ct * ct0 + st * st0 * (colCos[c] * cp0 + colSin[c] * sp0);
        const t2 = (2 * (1 - dot)) / r2;
        if (t2 >= 1) continue;
        const dome = lift * Math.sqrt(1 - t2);
        const index = r * W + c;
        if (dome > pebble[index]) {
          pebble[index] = dome;
          tone[index] = shade;
        }
      }
    }
  }

  // 2. Seams, height, colour and roughness, per texel.
  const heightField = new Float32Array(W * H);
  const color = new Uint8Array(W * H * 4);
  const rough = new Uint8Array(W * H * 4);
  for (let r = 0; r < H; r++) {
    const y = rowCos[r];
    const st = rowSin[r];
    const ay = Math.abs(y);
    const fromPole = Math.acos(Math.min(1, ay));
    for (let c = 0; c < W; c++) {
      const x = -colCos[c] * st;
      const z = colSin[c] * st;
      // the two great circles (sin of the distance ≈ the distance at seam scale)
      let d = Math.min(Math.abs(z), ay);
      // the curved seam of this hemisphere: radius R(phi) = R0 + A cos 2phi around ±Y
      const xz = x * x + z * z;
      const cos2 = xz > 1e-9 ? (x * x - z * z) / xz : 1;
      const sin2 = xz > 1e-9 ? (2 * x * z) / xz : 0;
      const target = CURVE_RADIUS + CURVE_SWING * cos2;
      const slope = (-2 * CURVE_SWING * sin2) / Math.max(st, 1e-3);
      const curve = Math.abs(fromPole - target) / Math.sqrt(1 + slope * slope);
      d = Math.min(d, curve);

      const index = r * W + c;
      const o = index * 4;
      const p = pebble[index];
      const t = d / SEAM;
      let groove = 0;
      let shoulder = 0;
      let grain = 1;
      let seamMix = 0;
      let edge = 0;
      if (t < 3.4) {
        // rounded channel, and the panel edge that rolls down into it
        groove = -SEAM_DEPTH * (1 - smoothstep(0.45, 1.15, t));
        shoulder = -SEAM_DEPTH * 0.35 * (1 - smoothstep(0.9, 3.4, t));
        grain = smoothstep(1.15, 2.1, t);
        seamMix = 1 - smoothstep(0.8, 1.2, t);
        edge = 1 - smoothstep(1.0, 2.8, t);
      }
      heightField[index] = groove + shoulder + PEBBLE_HEIGHT * p * grain;

      // leather: pebble tops a touch lighter, hollows and seam edges darker (dust, wear)
      const shade = tone[index];
      const f = (1 + shade + 0.1 * (p - 0.65) * grain) * (1 - 0.14 * edge);
      const red = BASE[0] * f;
      const green = BASE[1] * f;
      const blue = BASE[2] * f * (1 - shade);
      color[o] = clampByte(red + (SEAM_COLOR[0] - red) * seamMix);
      color[o + 1] = clampByte(green + (SEAM_COLOR[1] - green) * seamMix);
      color[o + 2] = clampByte(blue + (SEAM_COLOR[2] - blue) * seamMix);
      color[o + 3] = 255;

      // roughness: worn pebble tops catch a soft sheen, hollows stay matte, rubber seams satin
      const leatherRough = 0.64 - 0.16 * (p - 0.5) * grain;
      const byte = clampByte(
        (leatherRough + (0.52 - leatherRough) * seamMix) * 255,
      );
      rough[o] = byte;
      rough[o + 1] = byte;
      rough[o + 2] = byte;
      rough[o + 3] = 255;
    }
  }

  // 3. Tangent-space normal map from the height field (+X along u, +Y along v).
  const normal = new Uint8Array(W * H * 4);
  const dv = Math.PI / H;
  for (let r = 0; r < H; r++) {
    const du = ((Math.PI * 2) / W) * Math.max(rowSin[r], 0.03);
    const down = Math.max(0, r - 1) * W;
    const up = Math.min(H - 1, r + 1) * W;
    const row = r * W;
    const kx = 1 / (2 * du);
    const ky = 1 / (2 * dv);
    for (let c = 0; c < W; c++) {
      const left = c === 0 ? W - 1 : c - 1;
      const right = c === W - 1 ? 0 : c + 1;
      const sx = (heightField[row + right] - heightField[row + left]) * kx;
      const sy = (heightField[up + c] - heightField[down + c]) * ky;
      const inv = 127.5 / Math.sqrt(sx * sx + sy * sy + 1);
      const o = (row + c) * 4;
      normal[o] = (128 - sx * inv) | 0;
      normal[o + 1] = (128 - sy * inv) | 0;
      normal[o + 2] = (128 + inv) | 0;
      normal[o + 3] = 255;
    }
  }

  const map = dataTexture(color, W, H);
  map.colorSpace = THREE.SRGBColorSpace;
  const normalMap = dataTexture(normal, W, H);
  const roughnessMap = dataTexture(rough, W, H);
  for (const texture of [map, normalMap, roughnessMap]) {
    texture.anisotropy = anisotropy;
  }
  return { map, normalMap, roughnessMap };
}

/** Soft dark disc for the contact shadow under the ball (works without shadow maps too). */
export function makeContactShadow() {
  const size = 64;
  const data = new Uint8Array(size * size * 4);
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const dx = (c + 0.5) / size - 0.5;
      const dy = (r + 0.5) / size - 0.5;
      const d = Math.sqrt(dx * dx + dy * dy) * 2;
      const alpha = Math.pow(Math.max(0, 1 - d), 2.2);
      const o = (r * size + c) * 4;
      data[o + 3] = Math.round(alpha * 255);
    }
  }
  const texture = new THREE.DataTexture(data, size, size);
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}
