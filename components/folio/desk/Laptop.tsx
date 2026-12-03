"use client";

// Laptop = Viktra. The screen shows the real capture of viktra.fr.
// A thin aluminium laptop built from code: rounded base with a recessed keyboard,
// individual keycaps, trackpad, speaker grilles, hinge, and a thin lid with a black bezel.
import { useTexture } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { goTo, useHover, useLift } from "./shared";

// Sizes in local units (the group is scaled by 0.82).
const W = 1.7; // width
const D = 1.12; // depth of the base
const CORNER = 0.075; // corner radius seen from above
const FEET = 0.006; // rubber feet height
const BASE_CORE = 0.034; // extrusion depth of the base
const BASE_BEVEL = 0.006;
const BASE_TOP = FEET + BASE_CORE + 2 * BASE_BEVEL; // 0.052

// Keyboard: a Mac-like layout, widths in key units (1 u = one key pitch).
const PITCH = 0.086;
const KEY_GAP = 0.015;
const KEY_H = 0.008;
const FN_ROW = 0.6; // the function row is shorter
const KB_UNITS = 14.5;
const KB_MARGIN = 0.012;
const KB_W = KB_UNITS * PITCH + 2 * KB_MARGIN;
const KB_D = (FN_ROW + 5) * PITCH + 2 * KB_MARGIN;
const KB_BACK = -D / 2 + 0.085; // z of the back edge of the keyboard well
const KB_Z = KB_BACK + KB_D / 2;
const WELL_DEPTH = 0.008;

// Trackpad.
const TP_W = 0.78;
const TP_FRONT = D / 2 - 0.045;
const TP_BACK = KB_BACK + KB_D + 0.05;
const TP_D = TP_FRONT - TP_BACK;
const TP_Z = (TP_FRONT + TP_BACK) / 2;

// Speaker grilles on both sides of the keyboard.
const SPK_W = 0.11;
const SPK_X = KB_W / 2 + 0.045 + SPK_W / 2;

// Lid and screen (1200 x 750 capture, ratio 1.6).
const SCREEN_W = 1.6;
const SCREEN_H = SCREEN_W / 1.6;
const CHIN = 0.06;
const BROW = 0.045;
const LID_H = CHIN + SCREEN_H + BROW;
const LID_CORE = 0.012;
const LID_BEVEL = 0.004;
const LID_OPEN = -0.32; // same opening angle as before

const ALU = "#b7bcc2";
/** Full power of the desk lamp's spot (see Lamp.tsx), used to dim the reflections with it. */
const LAMP_FULL = 38;

/** A rounded rectangle centred on (cx, cy). */
function roundedRect<T extends THREE.Path>(
  target: T,
  w: number,
  h: number,
  r: number,
  cx = 0,
  cy = 0,
): T {
  const x = cx - w / 2;
  const y = cy - h / 2;
  target.moveTo(x + r, y);
  target.lineTo(x + w - r, y);
  target.quadraticCurveTo(x + w, y, x + w, y + r);
  target.lineTo(x + w, y + h - r);
  target.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  target.lineTo(x + r, y + h);
  target.quadraticCurveTo(x, y + h, x, y + h - r);
  target.lineTo(x, y + r);
  target.quadraticCurveTo(x, y, x + r, y);
  return target;
}

/** Key widths per row, from the back (function row) to the front. */
const ROWS: { keys: number[]; depth: number }[] = [
  { keys: Array(14).fill(KB_UNITS / 14), depth: FN_ROW },
  { keys: [...Array(13).fill(1), 1.5], depth: 1 },
  { keys: [1.5, ...Array(13).fill(1)], depth: 1 },
  { keys: [1.8, ...Array(11).fill(1), 1.7], depth: 1 },
  { keys: [2.3, ...Array(10).fill(1), 2.2], depth: 1 },
  // fn ctrl opt cmd space cmd opt, then the arrows (added below)
  { keys: [1, 1, 1, 1.25, 5, 1.25, 1], depth: 1 },
];

type Key = { x: number; z: number; w: number; d: number };

/** Position (x, z) and size (w, d) of every keycap, in base coordinates. */
function keyLayout() {
  const keys: Key[] = [];
  const left = -(KB_UNITS * PITCH) / 2;
  let z = KB_BACK + KB_MARGIN;
  ROWS.forEach((row, index) => {
    const rowD = row.depth * PITCH;
    let x = left;
    for (const u of row.keys) {
      const w = u * PITCH;
      keys.push({ x: x + w / 2, z: z + rowD / 2, w: w - KEY_GAP, d: rowD - KEY_GAP });
      x += w;
    }
    if (index === ROWS.length - 1) {
      // arrows: left, up and down stacked, right (half height)
      const half = rowD / 2;
      const w = PITCH - KEY_GAP;
      const d = half - KEY_GAP * 0.6;
      const front = z + rowD - half / 2;
      keys.push({ x: x + PITCH / 2, z: front, w, d });
      keys.push({ x: x + PITCH * 1.5, z: z + half / 2, w, d });
      keys.push({ x: x + PITCH * 1.5, z: front, w, d });
      keys.push({ x: x + PITCH * 2.5, z: front, w, d });
    }
    z += rowD;
  });
  return keys;
}

/** Dots of a speaker grille, drawn once on a small canvas. */
function grilleTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#000";
    for (let row = 0; row < 32; row++) {
      for (let col = 0; col < 8; col++) {
        const offset = row % 2 ? 4 : 0;
        ctx.beginPath();
        ctx.arc(2 + col * 8 + offset, 4 + row * 8, 1.7, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 4;
  return texture;
}

export default function Laptop() {
  const screen = useTexture("/viktra/viktra-site.jpg");
  screen.colorSpace = THREE.SRGBColorSpace;
  screen.anisotropy = 8;
  const ref = useRef<THREE.Group>(null);
  const [hovered, hover] = useHover();
  useLift(ref, hovered, 0);
  const gl = useThree((state) => state.gl);

  // A soft studio reflection, only for this object's metal, so the aluminium reads as metal.
  const envMap = useMemo(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const texture = pmrem.fromScene(room, 0.04).texture;
    room.traverse((object) => {
      if (object instanceof THREE.Mesh) object.geometry.dispose();
    });
    pmrem.dispose();
    return texture;
  }, [gl]);

  // The reflections follow the lamp: dim while it is off (intro), full once it is on.
  const lamp = useRef<THREE.SpotLight | null>(null);
  const reflective = useRef<THREE.MeshStandardMaterial[] | null>(null);
  useFrame(({ scene }) => {
    if (!lamp.current) {
      lamp.current =
        (scene.getObjectByProperty("isSpotLight", true) as
          | THREE.SpotLight
          | undefined) ?? null;
    }
    if (!reflective.current && ref.current) {
      const found: THREE.MeshStandardMaterial[] = [];
      ref.current.traverse((object) => {
        const material = (object as THREE.Mesh).material;
        if (
          material instanceof THREE.MeshStandardMaterial &&
          material.envMap === envMap
        ) {
          material.userData.envIntensity = material.envMapIntensity;
          found.push(material);
        }
      });
      reflective.current = found;
    }
    const on = lamp.current
      ? THREE.MathUtils.clamp(lamp.current.intensity / LAMP_FULL, 0, 1)
      : 1;
    const k = 0.2 + 0.8 * on;
    reflective.current?.forEach((material) => {
      material.envMapIntensity = material.userData.envIntensity * k;
    });
  });

  const geometry = useMemo(() => {
    // Base: rounded slab with the keyboard well and the trackpad cut out.
    // The shape is drawn in (x, -z), then the extrusion is turned to point up.
    const baseShape = roundedRect(new THREE.Shape(), W, D, CORNER);
    baseShape.holes.push(
      roundedRect(new THREE.Path(), KB_W, KB_D, 0.02, 0, -KB_Z),
      roundedRect(
        new THREE.Path(),
        TP_W + 0.008,
        TP_D + 0.008,
        0.03,
        0,
        -TP_Z,
      ),
    );
    const base = new THREE.ExtrudeGeometry(baseShape, {
      depth: BASE_CORE,
      bevelEnabled: true,
      bevelThickness: BASE_BEVEL,
      bevelSize: BASE_BEVEL,
      bevelOffset: -BASE_BEVEL,
      bevelSegments: 3,
      curveSegments: 8,
    });
    base.rotateX(-Math.PI / 2);
    base.translate(0, FEET + BASE_BEVEL, 0);

    const lidShape = roundedRect(new THREE.Shape(), W, LID_H, CORNER, 0, LID_H / 2);
    const lid = new THREE.ExtrudeGeometry(lidShape, {
      depth: LID_CORE,
      bevelEnabled: true,
      bevelThickness: LID_BEVEL,
      bevelSize: LID_BEVEL,
      bevelOffset: -LID_BEVEL,
      bevelSegments: 3,
      curveSegments: 8,
    });
    // front face (screen side) at z = 0
    lid.translate(0, 0, -(LID_CORE + LID_BEVEL));

    const bezel = new THREE.ShapeGeometry(
      roundedRect(
        new THREE.Shape(),
        W - 0.012, LID_H - 0.012, CORNER - 0.006, 0, LID_H / 2),
      8,
    );
    const flat = (w: number, d: number, r: number) => {
      const g = new THREE.ShapeGeometry(roundedRect(new THREE.Shape(), w, d, r), 6);
      g.rotateX(-Math.PI / 2);
      return g;
    };
    return {
      base,
      lid,
      bezel,
      well: flat(KB_W, KB_D, 0.02),
      trackpad: flat(TP_W, TP_D, 0.028),
      trackpadGap: flat(TP_W + 0.008, TP_D + 0.008, 0.03),
      speaker: flat(SPK_W, KB_D, 0.012),
      key: new RoundedBoxGeometry(1, 1, 1, 1, 0.16),
    };
  }, []);

  const grille = useMemo(() => {
    const texture = grilleTexture();
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(1, 1.3);
    return texture;
  }, []);

  const keysRef = useRef<THREE.InstancedMesh>(null);
  const keys = useMemo(keyLayout, []);
  useEffect(() => {
    const mesh = keysRef.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const p = new THREE.Vector3();
    const s = new THREE.Vector3();
    const floor = BASE_TOP - WELL_DEPTH;
    keys.forEach((key, i) => {
      p.set(key.x, floor + 0.0015 + KEY_H / 2, key.z);
      s.set(key.w, KEY_H, key.d);
      mesh.setMatrixAt(i, m.compose(p, q, s));
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [keys]);

  useEffect(
    () => () => {
      Object.values(geometry).forEach((g) => g.dispose());
      grille.dispose();
      envMap.dispose();
    },
    [geometry, grille, envMap],
  );

  const aluminium = (
    <meshPhysicalMaterial
      color={ALU}
      metalness={0.9}
      roughness={0.34}
      envMap={envMap}
      envMapIntensity={0.55}
      clearcoat={0.15}
      clearcoatRoughness={0.4}
    />
  );

  return (
    <group
      ref={ref}
      position={[0.2, 0, -0.15]}
      rotation={[0, -0.18, 0]}
      scale={0.82}
      onClick={() => goTo("viktra")}
      {...hover}
    >
      {/* rubber feet */}
      {[
        [-0.7, -0.44],
        [0.7, -0.44],
        [-0.7, 0.44],
        [0.7, 0.44],
      ].map(([x, z]) => (
        <mesh key={`${x}${z}`} position={[x, FEET / 2, z]}>
          <cylinderGeometry args={[0.035, 0.035, FEET, 12]} />
          <meshStandardMaterial color="#141516" roughness={0.9} />
        </mesh>
      ))}

      {/* base */}
      <mesh castShadow receiveShadow geometry={geometry.base}>
        {aluminium}
      </mesh>

      {/* keyboard well floor */}
      <mesh
        castShadow
        receiveShadow
        geometry={geometry.well}
        position={[0, BASE_TOP - WELL_DEPTH, KB_Z]}
      >
        <meshStandardMaterial color="#0d0e10" roughness={0.85} />
      </mesh>
      {/* keycaps */}
      <instancedMesh
        ref={keysRef}
        args={[geometry.key, undefined, keys.length]}
        receiveShadow
      >
        <meshStandardMaterial
          color="#1b1d20"
          roughness={0.5}
          metalness={0.1}
          envMap={envMap}
          envMapIntensity={0.25}
        />
      </instancedMesh>

      {/* trackpad: glass plate in a shallow recess */}
      <mesh
        castShadow
        geometry={geometry.trackpadGap}
        position={[0, BASE_TOP - 0.004, TP_Z]}
      >
        <meshStandardMaterial color="#2a2d31" roughness={0.8} />
      </mesh>
      <mesh
        receiveShadow
        geometry={geometry.trackpad}
        position={[0, BASE_TOP - 0.0012, TP_Z]}
      >
        <meshPhysicalMaterial
          color="#a9aeb4"
          metalness={0.55}
          roughness={0.22}
          envMap={envMap}
          envMapIntensity={0.5}
          clearcoat={0.6}
          clearcoatRoughness={0.25}
        />
      </mesh>

      {/* speaker grilles */}
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          geometry={geometry.speaker}
          position={[side * SPK_X, BASE_TOP + 0.0004, KB_Z]}
        >
          <meshStandardMaterial
            map={grille}
            transparent
            opacity={0.55}
            roughness={0.9}
            depthWrite={false}
          />
        </mesh>
      ))}

      {/* hinge */}
      <mesh
        castShadow
        position={[0, BASE_TOP - 0.01, -D / 2 + 0.016]}
        rotation={[0, 0, Math.PI / 2]}
      >
        <cylinderGeometry args={[0.019, 0.019, W - 0.36, 20]} />
        <meshStandardMaterial
          color="#3a3e43"
          metalness={0.7}
          roughness={0.4}
          envMap={envMap}
          envMapIntensity={0.4}
        />
      </mesh>

      {/* lid, hinged at the back edge */}
      <group
        position={[0, BASE_TOP - 0.004, -D / 2 + 0.012]}
        rotation={[LID_OPEN, 0, 0]}
      >
        <mesh castShadow receiveShadow geometry={geometry.lid}>
          {aluminium}
        </mesh>
        {/* black glass bezel */}
        <mesh geometry={geometry.bezel} position={[0, 0, 0.0006]}>
          <meshPhysicalMaterial
            color="#050506"
            roughness={0.12}
            metalness={0}
            clearcoat={1}
            clearcoatRoughness={0.08}
            envMap={envMap}
            envMapIntensity={0.35}
          />
        </mesh>
        {/* camera */}
        <mesh position={[0, LID_H - BROW / 2, 0.0012]}>
          <circleGeometry args={[0.007, 16]} />
          <meshPhysicalMaterial
            color="#11161d"
            roughness={0.05}
            clearcoat={1}
            envMap={envMap}
            envMapIntensity={0.6}
          />
        </mesh>
        <mesh position={[0, CHIN + SCREEN_H / 2, 0.0014]}>
          <planeGeometry args={[SCREEN_W, SCREEN_H]} />
          <meshBasicMaterial map={screen} toneMapped={false} />
        </mesh>
        {/* glass: adds only reflections on top of the screen */}
        <mesh position={[0, CHIN + SCREEN_H / 2, 0.0022]}>
          <planeGeometry args={[SCREEN_W, SCREEN_H]} />
          <meshPhysicalMaterial
            color="#000000"
            roughness={0.18}
            metalness={0}
            clearcoat={1}
            clearcoatRoughness={0.1}
            envMap={envMap}
            envMapIntensity={0.12}
            transparent
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      </group>
    </group>
  );
}
