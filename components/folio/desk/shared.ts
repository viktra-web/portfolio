"use client";

// Shared helpers for the desk objects: click routing, hover, lift, the lamp metal.
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useState, type MutableRefObject } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/** Set by DeskScene: what to do when an object is clicked (open a project, or scroll). */
let selectObject: (id: string) => void = () => {};
export function setSelectObject(handler: (id: string) => void) {
  selectObject = handler;
}
export const goTo = (id: string) => selectObject(id);

/** How many objects are under the pointer: the lamp keeps its light on them while > 0. */
export const pointerOnObject = { current: 0 };

/** Hover state + pointer cursor for a clickable object. */
export function useHover(): [
  boolean,
  { onPointerOver: () => void; onPointerOut: () => void },
] {
  const [hovered, setHovered] = useState(false);
  // A counter, not a flag: moving straight from one object to the next must not drop
  // the cursor, whatever the order of the two effects.
  useEffect(() => {
    if (!hovered) return;
    pointerOnObject.current += 1;
    document.body.style.cursor = "pointer";
    return () => {
      pointerOnObject.current -= 1;
      if (pointerOnObject.current === 0) document.body.style.cursor = "";
    };
  }, [hovered]);
  return [
    hovered,
    {
      onPointerOver: () => setHovered(true),
      onPointerOut: () => setHovered(false),
    },
  ];
}

/** Lifts an object a little while hovered. */
export function useLift(
  ref: MutableRefObject<THREE.Group | null>,
  hovered: boolean,
  baseY: number,
) {
  useFrame((_, delta) => {
    if (!ref.current) return;
    const target = baseY + (hovered ? 0.08 : 0);
    ref.current.position.y = THREE.MathUtils.damp(
      ref.current.position.y,
      target,
      8,
      delta,
    );
  });
}

export const METAL = {
  color: "#5b626b",
  metalness: 0.75,
  roughness: 0.28,
} as const;
export const LAMP_COLOR = "#ffd7a0";

/**
 * A small studio reflection for the metal and the glass, made once and shared by every
 * object (one PMREM render instead of one per object). Never disposed: it lives as long
 * as the renderer.
 */
let roomEnv: { gl: THREE.WebGLRenderer; texture: THREE.Texture } | null = null;
export function useRoomEnv() {
  const gl = useThree((state) => state.gl);
  return useMemo(() => {
    if (roomEnv?.gl === gl) return roomEnv.texture;
    const pmrem = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const texture = pmrem.fromScene(room, 0.04).texture;
    room.dispose();
    pmrem.dispose();
    roomEnv = { gl, texture };
    return texture;
  }, [gl]);
}
