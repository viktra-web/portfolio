"use client";

// Tablet = Globalpronet, the site being built for a cleaning company in Geneva. The screen
// shows a real capture of the site in progress (globalpronet-site.vercel.app, 1180 x 820).
// Built like the phones: flat aluminium sides, black glass front with the capture, front
// camera in the long top bezel, one-lens camera on the back, top buttons, USB-C port,
// speaker grilles, and a wide bent aluminium stand.
import { useTexture } from "@react-three/drei";
import { useRef } from "react";
import * as THREE from "three";
import {
  flatRounded,
  sheenTexture,
  slab,
  standGeometry,
} from "./Phone";
import { goTo, useHover, useLift, useRoomEnv } from "./shared";

export type TabletProps = {
  id: string;
  screen: string;
  position: [number, number, number];
  rotation: number;
};

// Sizes, in scene units. The screen keeps the capture's ratio (1180 x 820), landscape.
const SCREEN_W = 0.86;
const SCREEN_H = (SCREEN_W * 820) / 1180;
const BEZEL = 0.03;
const W = SCREEN_W + 2 * BEZEL;
const H = SCREEN_H + 2 * BEZEL;
const D = 0.024;
const RADIUS = 0.062;
const EDGE = 0.0035; // flat sides, a thin chamfer only
const TILT = -0.3;
const TABLET_Y = 0.37;
const FRONT = D / 2;
const BACK = -D / 2;
const BODY = "#5d6168"; // space grey aluminium

function buildGeometries() {
  const lens = new THREE.CylinderGeometry(1, 1, 1, 28);
  lens.rotateX(Math.PI / 2); // axis along z
  return {
    body: slab(W, H, RADIUS, D, EDGE).translate(0, 0, -D / 2),
    glass: flatRounded(W - 2 * EDGE + 0.001, H - 2 * EDGE + 0.001, RADIUS - EDGE),
    screen: flatRounded(SCREEN_W, SCREEN_H, RADIUS - BEZEL),
    bump: slab(0.07, 0.07, 0.022, 0.004, 0.0018).rotateY(Math.PI),
    lens,
    button: new THREE.CapsuleGeometry(1, 1, 3, 10), // 3 units tall
    stand: standGeometry(0.42, 0.014, {
      height: H,
      tilt: TILT,
      y: TABLET_Y,
      front: FRONT,
      back: BACK,
      cradle: [-0.1, 0.09],
    }),
  };
}
let geometries: ReturnType<typeof buildGeometries> | null = null;

// Back camera: top-left seen from the back, so +x here (the screen faces +z).
const BUMP: [number, number] = [W / 2 - 0.022 - 0.035, H / 2 - 0.022 - 0.035];
// top edge: the top button on the left, volume up and down on the right (seen from the front)
const TOP_BUTTONS: [number, number][] = [
  [-W / 2 + 0.11, 0.05],
  [W / 2 - 0.12, 0.045],
  [W / 2 - 0.18, 0.045],
];
// speaker holes on both short sides, near the top and the bottom
const SPEAKER_HOLES = [-1, 1].flatMap((side) =>
  [-1, 1].flatMap((end) =>
    [0, 1, 2, 3].map((i) => [side, end * (H / 2 - 0.05 - i * 0.012)] as const),
  ),
);

/** A tablet leaning on a stand, in landscape, showing a real screenshot. */
export default function Tablet({
  id,
  screen: screenSrc,
  position,
  rotation,
}: TabletProps) {
  const screen = useTexture(screenSrc);
  screen.colorSpace = THREE.SRGBColorSpace;
  screen.anisotropy = 8;
  const ref = useRef<THREE.Group>(null);
  const [hovered, hover] = useHover();
  useLift(ref, hovered, 0);
  const env = useRoomEnv();
  geometries ??= buildGeometries();
  const geo = geometries;

  const metal = (
    <meshStandardMaterial
      color={BODY}
      metalness={0.8}
      roughness={0.34}
      envMap={env}
      envMapIntensity={0.5}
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
      <group position={[0, TABLET_Y, 0]} rotation={[TILT, 0, 0]}>
        {/* one aluminium shell: back and sides */}
        <mesh castShadow geometry={geo.body}>
          {metal}
        </mesh>

        {/* front: black glass, the capture inset, the front camera in the top bezel */}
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
          geometry={geo.lens}
          scale={[0.0055, 0.0055, 0.001]}
          position={[0, H / 2 - BEZEL / 2 - 0.001, FRONT + 0.0008]}
        >
          <meshPhysicalMaterial
            color="#10141c"
            roughness={0.05}
            clearcoat={1}
            envMap={env}
            envMapIntensity={0.6}
          />
        </mesh>
        {/* a faint diagonal sheen on the glass: adds light only, never hides the capture */}
        <mesh geometry={geo.glass} position={[0, 0, FRONT + 0.0012]}>
          <meshBasicMaterial
            map={sheenTexture()}
            transparent
            opacity={0.06}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            toneMapped={false}
          />
        </mesh>

        {/* back: a small square camera bump with one lens and the flash */}
        <mesh castShadow geometry={geo.bump} position={[BUMP[0], BUMP[1], BACK]}>
          <meshPhysicalMaterial
            color={BODY}
            roughness={0.18}
            clearcoat={1}
            clearcoatRoughness={0.05}
            envMap={env}
            envMapIntensity={0.3}
          />
        </mesh>
        <group position={[BUMP[0] + 0.012, BUMP[1] + 0.012, BACK - 0.004]}>
          <mesh
            geometry={geo.lens}
            scale={[0.02, 0.02, 0.006]}
            position={[0, 0, -0.003]}
          >
            {metal}
          </mesh>
          <mesh
            geometry={geo.lens}
            scale={[0.015, 0.015, 0.002]}
            position={[0, 0, -0.0062]}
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
        </group>
        <mesh
          geometry={geo.lens}
          scale={[0.007, 0.007, 0.002]}
          position={[BUMP[0] - 0.014, BUMP[1] - 0.014, BACK - 0.005]}
        >
          <meshStandardMaterial color="#e9e2cf" roughness={0.3} />
        </mesh>

        {/* top edge buttons, lying along the edge */}
        {TOP_BUTTONS.map(([x, length], i) => (
          <mesh
            key={i}
            geometry={geo.button}
            position={[x, H / 2 + 0.0004, 0]}
            rotation={[0, 0, Math.PI / 2]}
            scale={[0.0032, length / 3, 0.0055]}
          >
            {metal}
          </mesh>
        ))}
        {/* USB-C port on the right short side, speaker holes on both short sides */}
        <mesh
          geometry={geo.button}
          position={[W / 2 + 0.0002, 0, 0]}
          scale={[0.0035, 0.008, 0.0032]}
        >
          <meshBasicMaterial color="#050506" />
        </mesh>
        {SPEAKER_HOLES.map(([side, y], i) => (
          <mesh
            key={`s${i}`}
            geometry={geo.lens}
            rotation={[0, Math.PI / 2, 0]}
            scale={[0.0022, 0.0022, 0.001]}
            position={[side * (W / 2 + 0.0002), y, 0]}
          >
            <meshBasicMaterial color="#0a0b0d" />
          </mesh>
        ))}
      </group>

      {/* the stand: one bent aluminium sheet, wider than the phones' */}
      <mesh castShadow receiveShadow geometry={geo.stand}>
        <meshStandardMaterial
          color="#4a4f56"
          metalness={0.8}
          roughness={0.38}
          envMap={env}
          envMapIntensity={0.45}
        />
      </mesh>
    </group>
  );
}
