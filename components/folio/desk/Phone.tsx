"use client";

// Phones = Bonee (dark) and Kunagi (light). The screens show real store captures.
// Everything is built here from code: rounded body, metal frame, glass front with the
// capture, camera bump, side buttons, and a bent aluminium desk stand.
import { useTexture } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { goTo, useHover, useLift } from "./shared";

export type PhoneProps = {
  id: string;
  screen: string;
  body: string;
  position: [number, number, number];
  rotation: number;
};

// Sizes, in scene units. The screen keeps the captures' ratio (600 x 1300).
const SCREEN_W = 0.372;
const SCREEN_H = 0.806;
const BEZEL = 0.014;
const W = SCREEN_W + 2 * BEZEL;
const H = SCREEN_H + 2 * BEZEL;
const D = 0.045;
const RADIUS = 0.058;
const EDGE = 0.007; // rounded edge (bevel) of the frame
const TILT = -0.28;
const PHONE_Y = 0.42;
const FRONT = D / 2;
const BACK = -D / 2;

/** Rounded rectangle with soft, continuous-looking corners, centred on 0. */
function roundedRect(w: number, h: number, r: number, steps = 10) {
  const points: THREE.Vector2[] = [];
  const corners: [number, number, number][] = [
    [w / 2 - r, h / 2 - r, 0],
    [-w / 2 + r, h / 2 - r, Math.PI / 2],
    [-w / 2 + r, -h / 2 + r, Math.PI],
    [w / 2 - r, -h / 2 + r, (3 * Math.PI) / 2],
  ];
  for (const [cx, cy, start] of corners) {
    for (let i = 0; i <= steps; i++) {
      const a = start + (i / steps) * (Math.PI / 2);
      const c = Math.cos(a);
      const s = Math.sin(a);
      // exponent < 1 pulls the curve toward the corner: closer to a phone's squircle
      points.push(
        new THREE.Vector2(
          cx + r * Math.sign(c) * Math.pow(Math.abs(c), 0.8),
          cy + r * Math.sign(s) * Math.pow(Math.abs(s), 0.8),
        ),
      );
    }
  }
  return new THREE.Shape(points);
}

/** Flat rounded rectangle whose UVs run 0..1 across it, so an image fills it exactly. */
function flatRounded(w: number, h: number, r: number) {
  const geometry = new THREE.ShapeGeometry(roundedRect(w, h, r), 1);
  const position = geometry.attributes.position;
  const uv = geometry.attributes.uv;
  for (let i = 0; i < position.count; i++) {
    uv.setXY(i, position.getX(i) / w + 0.5, position.getY(i) / h + 0.5);
  }
  return geometry;
}

/** A rounded slab from z = 0 to z = depth, with soft edges. */
function slab(w: number, h: number, r: number, depth: number, edge: number) {
  const geometry = new THREE.ExtrudeGeometry(
    roundedRect(w - 2 * edge, h - 2 * edge, Math.max(r - edge, 0.001)),
    {
      depth: Math.max(depth - 2 * edge, 0.0001),
      bevelEnabled: true,
      bevelThickness: edge,
      bevelSize: edge,
      bevelSegments: 4,
    },
  );
  geometry.translate(0, 0, edge);
  return geometry;
}

/**
 * The bent stand, drawn as a side profile (z forward, y up): a front lip, the base, and a
 * strut rising to a cradle that rests against the phone's back. Rounded bends, thickened,
 * then extruded across its width.
 */
function standGeometry(width: number, thickness: number) {
  const cos = Math.cos(TILT);
  const sin = Math.sin(TILT);
  // a point of the phone (local y, z), in profile space (z, y)
  const onPhone = (y: number, z: number) =>
    new THREE.Vector2(y * sin + z * cos, PHONE_Y + y * cos - z * sin);
  const backNormal = new THREE.Vector2(-cos, sin);
  const lift = thickness / 2 + 0.001;
  const frontFoot = onPhone(-H / 2, FRONT);
  const lipZ = frontFoot.x + 0.006 + thickness / 2;
  const centre = [
    new THREE.Vector2(lipZ, 0.046),
    new THREE.Vector2(lipZ, thickness / 2),
    new THREE.Vector2(-0.2, thickness / 2),
    onPhone(-0.13, BACK).addScaledVector(backNormal, lift),
    onPhone(0.06, BACK).addScaledVector(backNormal, lift),
  ];

  // round each bend with a short curve
  const path: THREE.Vector2[] = [centre[0]];
  for (let i = 1; i < centre.length - 1; i++) {
    const p = centre[i];
    const a = centre[i - 1].clone().sub(p);
    const b = centre[i + 1].clone().sub(p);
    const r = Math.min(0.028, a.length() / 2.2, b.length() / 2.2);
    const start = p.clone().addScaledVector(a.normalize(), r);
    const end = p.clone().addScaledVector(b.normalize(), r);
    path.push(...new THREE.QuadraticBezierCurve(start, p, end).getPoints(8));
  }
  path.push(centre[centre.length - 1]);

  // thicken the line into a closed outline
  const left: THREE.Vector2[] = [];
  const right: THREE.Vector2[] = [];
  path.forEach((p, i) => {
    const prev = path[Math.max(i - 1, 0)];
    const next = path[Math.min(i + 1, path.length - 1)];
    const tangent = next.clone().sub(prev).normalize();
    const normal = new THREE.Vector2(-tangent.y, tangent.x);
    left.push(p.clone().addScaledVector(normal, thickness / 2));
    right.push(p.clone().addScaledVector(normal, -thickness / 2));
  });
  const edge = 0.003;
  const geometry = new THREE.ExtrudeGeometry(
    new THREE.Shape([...left, ...right.reverse()]),
    {
      depth: width - 2 * edge,
      bevelEnabled: true,
      bevelThickness: edge,
      bevelSize: edge * 0.6,
      bevelSegments: 2,
    },
  );
  geometry.translate(0, 0, -(width - 2 * edge) / 2);
  geometry.rotateY(-Math.PI / 2); // profile x -> scene z, extrusion -> scene x
  return geometry;
}

/** A soft studio reflection, shared by both phones, so glass and metal catch light. */
let envCache: { gl: THREE.WebGLRenderer; texture: THREE.Texture } | null = null;
function usePhoneEnv() {
  const gl = useThree((state) => state.gl);
  return useMemo(() => {
    if (envCache?.gl === gl) return envCache.texture;
    const pmrem = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const texture = pmrem.fromScene(room, 0.04).texture;
    room.dispose();
    pmrem.dispose();
    envCache = { gl, texture };
    return texture;
  }, [gl]);
}

/** A soft diagonal light band, drawn once, for the glass over the screen. */
let sheen: THREE.CanvasTexture | null = null;
function sheenTexture() {
  if (sheen) return sheen;
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const band = ctx.createLinearGradient(0, 0, 64, 128);
    band.addColorStop(0, "#000");
    band.addColorStop(0.28, "#000");
    band.addColorStop(0.4, "#fff");
    band.addColorStop(0.5, "#777");
    band.addColorStop(0.62, "#000");
    band.addColorStop(1, "#000");
    ctx.fillStyle = band;
    ctx.fillRect(0, 0, 64, 128);
  }
  sheen = new THREE.CanvasTexture(canvas);
  return sheen;
}

/** Geometries, built once and shared by both phones. */
function buildGeometries() {
  const lens = new THREE.CylinderGeometry(1, 1, 1, 28);
  lens.rotateX(Math.PI / 2); // axis along z
  return {
    body: slab(W, H, RADIUS, D, EDGE).translate(0, 0, -D / 2),
    glass: flatRounded(W - 2 * EDGE + 0.001, H - 2 * EDGE + 0.001, RADIUS - EDGE),
    screen: flatRounded(SCREEN_W, SCREEN_H, RADIUS - BEZEL),
    island: flatRounded(0.112, 0.033, 0.0165),
    bump: slab(0.178, 0.178, 0.048, 0.006, 0.0025).rotateY(Math.PI),
    lens,
    button: new THREE.CapsuleGeometry(1, 1, 3, 10), // 3 units tall
    stand: standGeometry(0.24, 0.013),
  };
}
let geometries: ReturnType<typeof buildGeometries> | null = null;

// Camera bump: top-left seen from the back, so +x here (the screen faces +z).
const BUMP: [number, number] = [W / 2 - 0.024 - 0.089, H / 2 - 0.024 - 0.089];
const LENSES: [number, number][] = [
  [BUMP[0] + 0.043, BUMP[1] + 0.043],
  [BUMP[0] + 0.043, BUMP[1] - 0.043],
  [BUMP[0] - 0.041, BUMP[1]],
];
// side, height, length: action + volume on the left, power on the right
const BUTTONS: [number, number, number][] = [
  [-1, 0.245, 0.026],
  [-1, 0.165, 0.054],
  [-1, 0.09, 0.054],
  [1, 0.14, 0.086],
];

/** A phone leaning on a small stand, showing a real screenshot. */
export default function Phone({
  id,
  screen: screenSrc,
  body,
  position,
  rotation,
}: PhoneProps) {
  const screen = useTexture(screenSrc);
  screen.colorSpace = THREE.SRGBColorSpace;
  screen.anisotropy = 4;
  const ref = useRef<THREE.Group>(null);
  const [hovered, hover] = useHover();
  useLift(ref, hovered, 0);
  const env = usePhoneEnv();
  geometries ??= buildGeometries();
  const geo = geometries;

  const look = useMemo(() => {
    const back = new THREE.Color(body);
    const light = back.getHSL({ h: 0, s: 0, l: 0 }).l > 0.5;
    return {
      back,
      frame: back.clone().lerp(new THREE.Color("#8e959c"), 0.4),
      stand: new THREE.Color(light ? "#b4b9bf" : "#4a4f56"),
    };
  }, [body]);

  const frameMaterial = (
    <meshStandardMaterial
      color={look.frame}
      metalness={0.85}
      roughness={0.28}
      envMap={env}
      envMapIntensity={0.55}
    />
  );

  return (
    <group
      ref={ref}
      position={position}
      rotation={[0, rotation, 0]}
      onClick={() => goTo(id)}
      {...hover}
    >
      <group position={[0, PHONE_Y, 0]} rotation={[TILT, 0, 0]}>
        {/* body: front/back caps = back glass, sides and rounded edge = metal frame */}
        <mesh castShadow geometry={geo.body}>
          <meshPhysicalMaterial
            attach="material-0"
            color={look.back}
            roughness={0.42}
            metalness={0.1}
            clearcoat={0.5}
            clearcoatRoughness={0.35}
            envMap={env}
            envMapIntensity={0.25}
          />
          <meshStandardMaterial
            attach="material-1"
            color={look.frame}
            metalness={0.85}
            roughness={0.28}
            envMap={env}
            envMapIntensity={0.55}
          />
        </mesh>

        {/* front: black glass, the capture inset, the camera pill */}
        <mesh geometry={geo.glass} position={[0, 0, FRONT + 0.0003]}>
          <meshPhysicalMaterial
            color="#050608"
            roughness={0.12}
            clearcoat={1}
            clearcoatRoughness={0.04}
            envMap={env}
            envMapIntensity={0.3}
          />
        </mesh>
        <mesh geometry={geo.screen} position={[0, 0, FRONT + 0.0006]}>
          <meshBasicMaterial map={screen} toneMapped={false} />
        </mesh>
        <mesh
          geometry={geo.island}
          position={[0, SCREEN_H / 2 - 0.0275, FRONT + 0.0009]}
        >
          <meshBasicMaterial color="#000000" />
        </mesh>
        {/* a faint diagonal sheen on the glass: adds light only, never hides the capture */}
        <mesh geometry={geo.glass} position={[0, 0, FRONT + 0.0012]}>
          <meshBasicMaterial
            map={sheenTexture()}
            transparent
            opacity={0.07}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            toneMapped={false}
          />
        </mesh>

        {/* back: camera bump with three lenses, flash and sensor */}
        <mesh castShadow geometry={geo.bump} position={[BUMP[0], BUMP[1], BACK]}>
          <meshPhysicalMaterial
            color={look.back}
            roughness={0.15}
            clearcoat={1}
            clearcoatRoughness={0.05}
            envMap={env}
            envMapIntensity={0.3}
          />
        </mesh>
        {LENSES.map(([x, y], i) => (
          <group key={i} position={[x, y, BACK - 0.006]}>
            <mesh
              geometry={geo.lens}
              scale={[0.036, 0.036, 0.008]}
              position={[0, 0, -0.004]}
            >
              {frameMaterial}
            </mesh>
            <mesh
              geometry={geo.lens}
              scale={[0.029, 0.029, 0.002]}
              position={[0, 0, -0.0072]}
            >
              <meshPhysicalMaterial
                color="#0b0f1a"
                roughness={0.05}
                clearcoat={1}
                clearcoatRoughness={0.02}
                envMap={env}
                envMapIntensity={0.5}
              />
            </mesh>
            <mesh
              geometry={geo.lens}
              scale={[0.012, 0.012, 0.002]}
              position={[0, 0, -0.0076]}
            >
              <meshBasicMaterial color="#020306" />
            </mesh>
          </group>
        ))}
        <mesh
          geometry={geo.lens}
          scale={[0.011, 0.011, 0.002]}
          position={[BUMP[0] - 0.041, BUMP[1] + 0.05, BACK - 0.0065]}
        >
          <meshStandardMaterial color="#e9e2cf" roughness={0.3} />
        </mesh>
        <mesh
          geometry={geo.lens}
          scale={[0.01, 0.01, 0.002]}
          position={[BUMP[0] - 0.041, BUMP[1] - 0.05, BACK - 0.0065]}
        >
          <meshStandardMaterial color="#14161a" roughness={0.2} />
        </mesh>

        {/* side buttons, then the charging port on the bottom edge */}
        {BUTTONS.map(([side, y, length], i) => (
          <mesh
            key={i}
            geometry={geo.button}
            position={[side * (W / 2 + 0.0004), y, 0]}
            scale={[0.0035, length / 3, 0.0065]}
          >
            {frameMaterial}
          </mesh>
        ))}
        <mesh
          geometry={geo.button}
          position={[0, -H / 2 - 0.0002, 0]}
          rotation={[0, 0, Math.PI / 2]}
          scale={[0.0035, 0.011, 0.0035]}
        >
          <meshBasicMaterial color="#050506" />
        </mesh>
      </group>

      {/* the stand: one bent aluminium sheet, lip in front, cradle behind the phone */}
      <mesh castShadow receiveShadow geometry={geo.stand}>
        <meshStandardMaterial
          color={look.stand}
          metalness={0.8}
          roughness={0.38}
          envMap={env}
          envMapIntensity={0.45}
        />
      </mesh>
    </group>
  );
}
