"use client";

// Photo frame = the About section.
import { useTexture } from "@react-three/drei";
import { useRef } from "react";
import * as THREE from "three";
import { goTo, useHover, useLift } from "./shared";

/** A photo frame at the back of the desk: Adel at Lake Oeschinen, in Switzerland. */
export default function Frame({
  position = [2.45, 0, -0.55],
}: {
  position?: [number, number, number];
}) {
  const photo = useTexture("/adel/oeschinen.jpg");
  photo.colorSpace = THREE.SRGBColorSpace;
  const ref = useRef<THREE.Group>(null);
  const [hovered, hover] = useHover();
  useLift(ref, hovered, 0);
  return (
    <group
      ref={ref}
      position={position}
      rotation={[0, -0.5, 0]}
      onClick={() => goTo("profil")}
      {...hover}
    >
      <group position={[0, 0.36, 0]} rotation={[-0.12, 0, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.5, 0.62, 0.04]} />
          <meshStandardMaterial color="#6e4d33" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0, 0.021]}>
          <planeGeometry args={[0.42, 0.525]} />
          {/* a faint glow of its own, so the photo still reads when the lamp looks away */}
          <meshStandardMaterial
            map={photo}
            emissiveMap={photo}
            emissive="#ffffff"
            emissiveIntensity={0.16}
            roughness={0.5}
          />
        </mesh>
      </group>
    </group>
  );
}
