"use client";

// Phones = Bonee (dark) and Kunagi (light). The screens show real store captures.
import { useTexture } from "@react-three/drei";
import { useRef } from "react";
import * as THREE from "three";
import { goTo, useHover, useLift } from "./shared";

export type PhoneProps = {
  id: string;
  screen: string;
  body: string;
  position: [number, number, number];
  rotation: number;
};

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
  const ref = useRef<THREE.Group>(null);
  const [hovered, hover] = useHover();
  useLift(ref, hovered, 0);
  return (
    <group
      ref={ref}
      position={position}
      rotation={[0, rotation, 0]}
      onClick={() => goTo(id)}
      {...hover}
    >
      <group position={[0, 0.42, 0]} rotation={[-0.28, 0, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.4, 0.84, 0.045]} />
          <meshStandardMaterial color={body} metalness={0.4} roughness={0.4} />
        </mesh>
        <mesh position={[0, 0, 0.024]}>
          <planeGeometry args={[0.37, 0.8]} />
          <meshBasicMaterial map={screen} toneMapped={false} />
        </mesh>
      </group>
      <mesh castShadow position={[0, 0.03, -0.12]}>
        <boxGeometry args={[0.36, 0.06, 0.3]} />
        <meshStandardMaterial color="#3a3f45" roughness={0.6} />
      </mesh>
    </group>
  );
}
