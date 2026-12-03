"use client";

// "Le bureau": a dark room, a lamp switches on, and each object on the desk is a project.
// Laptop = Viktra, phone = Bonee, basketball = FIBA. Click an object to jump to its project.
// Each object lives in components/folio/desk/. The screens show the real captures.
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useProgress } from "@react-three/drei";
import {
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
} from "react";
import * as THREE from "three";
import Ball from "./desk/Ball";
import Frame from "./desk/Frame";
import Lamp from "./desk/Lamp";
import Laptop from "./desk/Laptop";
import Phone from "./desk/Phone";
import { setSelectObject } from "./desk/shared";

type Props = {
  /** False while the "Connexion en cours" screen is up: the lamp waits for it. */
  run: boolean;
  /** Loading progress of the textures, 0 to 100, for the "Connexion en cours" screen. */
  onProgress: (percent: number) => void;
  /** Everything is loaded and on screen: the lamp sequence starts shortly after. */
  onLoaded: () => void;
  /** Called with the object's id: a project id, or "profil" for the photo frame. */
  onSelect: (id: string) => void;
  /** Skip the switch-on sequence (reduced motion, or the visitor pressed "Passer"). */
  skipIntro: boolean;
  onIntroDone: () => void;
};

const INTRO_SECONDS = 2.4;

/** 0 → 1 over the intro, with two short flickers when the lamp switches on. */
function lampLevel(t: number) {
  if (t < 0.35) return 0;
  if (t < 0.45) return 0.6;
  if (t < 0.55) return 0.05;
  if (t < 0.62) return 0.8;
  if (t < 0.7) return 0.2;
  return Math.min(1, 0.2 + (t - 0.7) * 1.6);
}

const ease = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);

/** Sends the texture loading progress out of the canvas. */
function ProgressReporter({
  onProgress,
}: {
  onProgress: (percent: number) => void;
}) {
  const { progress } = useProgress();
  useEffect(() => onProgress(progress), [progress, onProgress]);
  return null;
}

/** Mounted only once the suspended content (textures) is ready. */
function Loaded({ onLoaded }: { onLoaded: () => void }) {
  useEffect(() => onLoaded(), [onLoaded]);
  return null;
}

function Rig({
  level,
  skipIntro,
  onIntroDone,
  run,
}: Pick<Props, "skipIntro" | "onIntroDone" | "run"> & {
  level: MutableRefObject<number>;
}) {
  const { camera, size, pointer } = useThree();
  const start = useRef<number | null>(null);
  const done = useRef(false);
  const narrow = size.width < 700;
  useEffect(() => {
    const perspective = camera as THREE.PerspectiveCamera;
    perspective.fov = narrow ? 52 : 38;
    perspective.updateProjectionMatrix();
  }, [camera, narrow]);
  const end = useMemo(
    () =>
      narrow
        ? new THREE.Vector3(0.1, 3.9, 7.9)
        : new THREE.Vector3(0.2, 2.5, 5.6),
    [narrow],
  );
  const from = useMemo(
    () => end.clone().add(new THREE.Vector3(0, 0.9, 2.4)),
    [end],
  );
  const look = useMemo(
    () => new THREE.Vector3(0, narrow ? 0.2 : 0.55, -0.1),
    [narrow],
  );

  useFrame((state, delta) => {
    if (!run && !skipIntro) {
      level.current = 0;
      return;
    }
    if (start.current === null) start.current = state.clock.elapsedTime;
    const t = skipIntro
      ? 1
      : (state.clock.elapsedTime - start.current) / INTRO_SECONDS;
    level.current = skipIntro ? 1 : lampLevel(t);
    const k = ease(t);
    const base = from.clone().lerp(end, k);
    // small parallax with the pointer, after the intro
    const px = k >= 1 && !narrow ? pointer.x * 0.35 : 0;
    const py = k >= 1 && !narrow ? pointer.y * 0.15 : 0;
    camera.position.x = THREE.MathUtils.damp(
      camera.position.x,
      base.x + px,
      4,
      delta,
    );
    camera.position.y = THREE.MathUtils.damp(
      camera.position.y,
      base.y + py,
      4,
      delta,
    );
    camera.position.z = THREE.MathUtils.damp(
      camera.position.z,
      base.z,
      4,
      delta,
    );
    camera.lookAt(look);
    if (t >= 1 && !done.current) {
      done.current = true;
      onIntroDone();
    }
  });
  return null;
}

export default function DeskScene({
  run,
  skipIntro,
  onIntroDone,
  onSelect,
  onProgress,
  onLoaded,
}: Props) {
  const level = useRef(skipIntro ? 1 : 0);
  setSelectObject(onSelect);
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    setMobile(
      window.matchMedia("(max-width: 760px), (pointer: coarse)").matches,
    );
  }, []);

  return (
    <Canvas
      shadows={!mobile}
      dpr={mobile ? [1, 1.5] : [1, 2]}
      camera={{ fov: 38, position: [0, 3.2, 6.8], near: 0.1, far: 40 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
      }}
    >
      <color attach="background" args={["#0b0d10"]} />
      <fog attach="fog" args={["#0b0d10", 8, 18]} />
      <ambientLight intensity={0.08} />
      {/* cool light from a window on the right, so the room is never fully black */}
      <directionalLight position={[4, 3, 2]} intensity={0.25} color="#7f9bc4" />

      <ProgressReporter onProgress={onProgress} />
      <Suspense fallback={null}>
        <Loaded onLoaded={onLoaded} />
        <Rig
          level={level}
          skipIntro={skipIntro}
          onIntroDone={onIntroDone}
          run={run}
        />
        <Lamp level={level} />

        {/* the desk */}
        <mesh receiveShadow position={[0, -0.04, 3]}>
          <boxGeometry args={[12, 0.08, 9.2]} />
          <meshStandardMaterial color="#3b2f27" roughness={0.75} />
        </mesh>
        {/* the wall behind */}
        <mesh receiveShadow position={[0, 1.5, -1.6]}>
          <planeGeometry args={[12, 5]} />
          <meshStandardMaterial color="#15181c" roughness={1} />
        </mesh>

        <Laptop />
        <Phone
          id="bonee"
          screen="/product/bonee-1.jpg"
          body="#1c1f23"
          position={[1.65, 0, 0.3]}
          rotation={-0.5}
        />
        <Phone
          id="kunagi"
          screen="/product/kunagi-1.jpg"
          body="#d9dcdf"
          position={[-0.75, 0, 0.8]}
          rotation={0.35}
        />
        <Ball />
        <Frame />
      </Suspense>
    </Canvas>
  );
}
