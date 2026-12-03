"use client";

// Shared helpers for the desk objects: click routing, hover, lift, the lamp metal.
import { useFrame } from "@react-three/fiber";
import { useEffect, useState, type MutableRefObject } from "react";
import * as THREE from "three";

/** Set by DeskScene: what to do when an object is clicked (open a project, or scroll). */
let selectObject: (id: string) => void = () => {};
export function setSelectObject(handler: (id: string) => void) {
  selectObject = handler;
}
export const goTo = (id: string) => selectObject(id);

/** Hover state + pointer cursor for a clickable object. */
export function useHover(): [
  boolean,
  { onPointerOver: () => void; onPointerOut: () => void },
] {
  const [hovered, setHovered] = useState(false);
  useEffect(() => {
    document.body.style.cursor = hovered ? "pointer" : "";
    return () => {
      document.body.style.cursor = "";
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
