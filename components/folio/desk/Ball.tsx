"use client";

// Basketball = FIBA. A size 7 ball resting on the desk: pebbled orange leather, eight panels,
// recessed black rubber seams. Every map is computed in ball-surface.ts, no image is loaded.
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { makeBallMaps, makeContactShadow } from "./ball-surface";
import { goTo, useHover, useLift } from "./shared";

const RADIUS = 0.3;
/** A ball is never put down perfectly square: a fixed, slightly off angle that keeps the
 * cross of the two straight seams and a curved seam facing the camera. */
const ROTATION: [number, number, number] = [-2.285, 0.075, -1.294];
const NORMAL_SCALE = new THREE.Vector2(1, 1);

export default function Ball({
  position = [-1.75, 0, 0.35],
}: {
  position?: [number, number, number];
}) {
  const gl = useThree((state) => state.gl);
  const maps = useMemo(() => {
    const phone = window.matchMedia(
      "(max-width: 760px), (pointer: coarse)",
    ).matches;
    return makeBallMaps(
      phone ? 1024 : 2048,
      Math.min(8, gl.capabilities.getMaxAnisotropy()),
    );
  }, [gl]);
  const contact = useMemo(() => makeContactShadow(), []);
  useEffect(
    () => () => {
      maps.map.dispose();
      maps.normalMap.dispose();
      maps.roughnessMap.dispose();
      contact.dispose();
    },
    [maps, contact],
  );

  const ref = useRef<THREE.Group>(null);
  const shadow = useRef<THREE.Mesh>(null);
  const [hovered, hover] = useHover();
  useLift(ref, hovered, 0);
  // the contact shadow fades and widens a little when the ball is lifted
  useFrame(() => {
    if (!ref.current || !shadow.current) return;
    const lift = Math.min(1, ref.current.position.y / 0.08);
    (shadow.current.material as THREE.MeshBasicMaterial).opacity =
      0.75 - 0.35 * lift;
    shadow.current.scale.setScalar(1 + 0.15 * lift);
  });

  return (
    <>
      <mesh
        ref={shadow}
        position={[position[0], 0.002, position[2]]}
        rotation={[-Math.PI / 2, 0, 0]}
        renderOrder={1}
      >
        <planeGeometry args={[RADIUS * 2.2, RADIUS * 2.2]} />
        <meshBasicMaterial
          color="#000000"
          map={contact}
          transparent
          opacity={0.75}
          depthWrite={false}
        />
      </mesh>
      <group
        ref={ref}
        position={position}
        onClick={() => goTo("fiba")}
        {...hover}
      >
        <mesh castShadow position={[0, RADIUS, 0]} rotation={ROTATION}>
          <sphereGeometry args={[RADIUS, 96, 64]} />
          <meshStandardMaterial
            map={maps.map}
            normalMap={maps.normalMap}
            normalScale={NORMAL_SCALE}
            roughnessMap={maps.roughnessMap}
            roughness={1}
            metalness={0}
          />
        </mesh>
      </group>
    </>
  );
}
