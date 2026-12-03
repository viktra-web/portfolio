"use client";

// Basketball = FIBA.
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { goTo, useHover, useLift } from "./shared";

/** Orange ball with black seams, drawn on a canvas once. */
function useBallTexture() {
  return useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#c8662b";
      ctx.fillRect(0, 0, 512, 256);
      ctx.strokeStyle = "#1a1210";
      ctx.lineWidth = 6;
      // equator and the vertical seam
      ctx.beginPath();
      ctx.moveTo(0, 128);
      ctx.lineTo(512, 128);
      ctx.moveTo(128, 0);
      ctx.lineTo(128, 256);
      ctx.moveTo(384, 0);
      ctx.lineTo(384, 256);
      ctx.stroke();
      // the two curved seams
      for (const center of [0, 256]) {
        ctx.beginPath();
        for (let x = 0; x <= 256; x += 4) {
          const y =
            128 + Math.sin((x / 256) * Math.PI) * 90 * (center === 0 ? 1 : -1);
          if (x === 0) ctx.moveTo(center + x, y);
          else ctx.lineTo(center + x, y);
        }
        ctx.stroke();
      }
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }, []);
}

export default function Ball() {
  const map = useBallTexture();
  const ref = useRef<THREE.Group>(null);
  const [hovered, hover] = useHover();
  useLift(ref, hovered, 0);
  return (
    <group
      ref={ref}
      position={[-1.75, 0, 0.35]}
      onClick={() => goTo("fiba")}
      {...hover}
    >
      <mesh castShadow position={[0, 0.3, 0]} rotation={[0.4, 0.8, 0.2]}>
        <sphereGeometry args={[0.3, 48, 48]} />
        <meshStandardMaterial map={map} roughness={0.85} />
      </mesh>
    </group>
  );
}
