"use client";

// Laptop = Viktra. The screen shows the real capture of viktra.fr.
import { useTexture } from "@react-three/drei";
import { useRef } from "react";
import * as THREE from "three";
import { goTo, useHover, useLift } from "./shared";

export default function Laptop() {
  const screen = useTexture("/viktra/viktra-site.jpg");
  screen.colorSpace = THREE.SRGBColorSpace;
  const ref = useRef<THREE.Group>(null);
  const [hovered, hover] = useHover();
  useLift(ref, hovered, 0);
  return (
    <group
      ref={ref}
      position={[0.2, 0, -0.15]}
      rotation={[0, -0.18, 0]}
      scale={0.82}
      onClick={() => goTo("viktra")}
      {...hover}
    >
      <mesh castShadow receiveShadow position={[0, 0.03, 0]}>
        <boxGeometry args={[1.7, 0.06, 1.12]} />
        <meshStandardMaterial
          color="#9aa1a8"
          metalness={0.6}
          roughness={0.35}
        />
      </mesh>
      {/* keyboard area */}
      <mesh position={[0, 0.061, 0.12]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.45, 0.55]} />
        <meshStandardMaterial color="#2c3035" roughness={0.8} />
      </mesh>
      {/* lid, hinged at the back edge */}
      <group position={[0, 0.06, -0.56]} rotation={[-0.32, 0, 0]}>
        <mesh castShadow position={[0, 0.53, -0.015]}>
          <boxGeometry args={[1.7, 1.06, 0.03]} />
          <meshStandardMaterial
            color="#9aa1a8"
            metalness={0.6}
            roughness={0.35}
          />
        </mesh>
        <mesh position={[0, 0.53, 0.001]}>
          <planeGeometry args={[1.58, 0.99]} />
          <meshBasicMaterial map={screen} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}
