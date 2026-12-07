"use client";

// "Le bureau": a dark room, a lamp switches on, and each object on the desk is a project.
// Laptop = Viktra, phones = Bonee and Kunagi, tablet = Globalpronet, basketball = FIBA. Click an object to jump to its project.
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
import Tablet from "./desk/Tablet";
import { setSelectObject } from "./desk/shared";

/** Where the HTML text sits over the canvas, in CSS pixels from the canvas' top left. */
export type TextArea = {
  /** Bottom of the top bar. */
  ceiling: number;
  /** Top and right edge of the big title. */
  titleTop: number;
  titleRight: number;
  /** Top of the row of object links (full width). */
  linksTop: number;
};

type Props = {
  /** Where the title and the links are: the objects are framed above them. */
  area: TextArea | null;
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

const box = new THREE.Box3();
const part = new THREE.Box3();
const round = new THREE.Box3();
const sphere = new THREE.Sphere();
const corner = new THREE.Vector3();

/**
 * World box of an object's meshes. Each mesh counts as the overlap of its turned box and
 * its bounding sphere, so a turned ball does not count bigger than it is. Instanced
 * meshes (the keycaps) are skipped: they sit inside their parent.
 */
function worldBox(object: THREE.Object3D) {
  box.makeEmpty();
  object.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (!mesh.isMesh || (mesh as THREE.InstancedMesh).isInstancedMesh) return;
    const geometry = mesh.geometry;
    if (!geometry.boundingBox) geometry.computeBoundingBox();
    if (!geometry.boundingSphere) geometry.computeBoundingSphere();
    part.copy(geometry.boundingBox!).applyMatrix4(mesh.matrixWorld);
    sphere.copy(geometry.boundingSphere!).applyMatrix4(mesh.matrixWorld);
    sphere.getBoundingBox(round);
    box.union(part.intersect(round));
  });
  return box;
}

/**
 * Frames the desk so that no object sits under the HTML text: the view is shifted up
 * (setViewOffset keeps the perspective) and, if the room above the title is too short,
 * zoomed out a little. Every object's box is projected from the camera's final pose.
 */
function frameObjects(
  camera: THREE.PerspectiveCamera,
  objects: THREE.Object3D,
  area: TextArea,
  width: number,
  height: number,
  maxZoom: number,
) {
  camera.clearViewOffset();
  camera.updateMatrixWorld();
  objects.updateWorldMatrix(true, true);
  const points: THREE.Vector3[] = [];
  objects.children.forEach((child) => {
    worldBox(child);
    if (box.isEmpty()) return;
    for (let i = 0; i < 8; i++) {
      points.push(
        new THREE.Vector3(
          i & 1 ? box.max.x : box.min.x,
          i & 2 ? box.max.y : box.min.y,
          i & 4 ? box.max.z : box.min.z,
        ),
      );
    }
  });
  const GAP = 20;
  let best = { zoom: 1, shift: 0 };
  for (let zoom = maxZoom; zoom >= 0.7; zoom -= 0.025) {
    camera.zoom = zoom;
    camera.updateProjectionMatrix();
    let underTitle = -Infinity;
    let lowest = -Infinity;
    let highest = Infinity;
    let fitsAcross = true;
    for (const point of points) {
      corner.copy(point).project(camera);
      const x = ((corner.x + 1) / 2) * width;
      const y = ((1 - corner.y) / 2) * height;
      if (x < area.titleRight + GAP) underTitle = Math.max(underTitle, y);
      lowest = Math.max(lowest, y);
      highest = Math.min(highest, y);
      if (x < 4 || x > width - 4) fitsAcross = false;
    }
    // shift > 0 moves the picture up
    const needed = Math.max(
      underTitle - (area.titleTop - GAP),
      lowest - (area.linksTop - GAP),
    );
    const allowed = highest - (area.ceiling + GAP);
    best = { zoom, shift: Math.min(needed, allowed) };
    if (needed <= allowed && fitsAcross) {
      // a little air above the title, the rest of the free room above the objects
      best.shift = needed + (allowed - needed) * 0.35;
      break;
    }
  }
  camera.zoom = best.zoom;
  camera.setViewOffset(width, height, 0, best.shift, width, height);
  camera.updateProjectionMatrix();
}

function Rig({
  level,
  skipIntro,
  onIntroDone,
  run,
  area,
  objects,
}: Pick<Props, "skipIntro" | "onIntroDone" | "run" | "area"> & {
  level: MutableRefObject<number>;
  objects: MutableRefObject<THREE.Group | null>;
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

  // Frame the objects from the final pose, then put the camera back where it was.
  useEffect(() => {
    const perspective = camera as THREE.PerspectiveCamera;
    if (!area || !objects.current) return;
    const position = perspective.position.clone();
    const quaternion = perspective.quaternion.clone();
    perspective.position.copy(end);
    perspective.lookAt(look);
    frameObjects(
      perspective,
      objects.current,
      area,
      size.width,
      size.height,
      // a phone has room to spare above the title: the objects may come closer
      narrow ? 1.3 : 1,
    );
    perspective.position.copy(position);
    perspective.quaternion.copy(quaternion);
    perspective.updateMatrixWorld();
  }, [camera, area, objects, end, look, size.width, size.height, narrow]);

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

/** Where each object stands: spread out on a wide screen, closer together on a phone. */
type Spot = [number, number, number];
const LAYOUTS: Record<
  "wide" | "narrow",
  {
    laptop: Spot;
    bonee: Spot;
    kunagi: Spot;
    tablet: Spot;
    ball: Spot;
    frame: Spot;
    turn: [number, number, number];
  }
> = {
  wide: {
    laptop: [0.2, 0, -0.15],
    bonee: [1.65, 0, 0.3],
    kunagi: [-0.75, 0, 0.8],
    tablet: [-1.65, 0, 0.1],
    ball: [-2.6, 0, 0.55],
    frame: [2.45, 0, -0.55],
    turn: [-0.5, 0.35, 0.45],
  },
  narrow: {
    laptop: [0.25, 0, -0.2],
    bonee: [0.8, 0, 1.45],
    kunagi: [-0.1, 0, 1.6],
    tablet: [-1.05, 0, 0.05],
    ball: [-1.15, 0, 1.45],
    frame: [1.35, 0, -0.85],
    turn: [-0.35, 0.2, 0.4],
  },
};

function Objects() {
  const narrow = useThree((state) => state.size.width < 700);
  const at = LAYOUTS[narrow ? "narrow" : "wide"];
  return (
    <>
      <Laptop position={at.laptop} />
      <Phone
        id="bonee"
        screen="/product/bonee-1.jpg"
        body="#22395c"
        position={at.bonee}
        rotation={at.turn[0]}
      />
      <Phone
        id="kunagi"
        screen="/product/kunagi-1.jpg"
        body="#d9dcdf"
        position={at.kunagi}
        rotation={at.turn[1]}
      />
      <Tablet
        id="globalpronet"
        screen="/viktra/globalpronet-tablette.jpg"
        position={at.tablet}
        rotation={at.turn[2]}
      />
      <Ball position={at.ball} />
      <Frame position={at.frame} />
    </>
  );
}

export default function DeskScene({
  area,
  run,
  skipIntro,
  onIntroDone,
  onSelect,
  onProgress,
  onLoaded,
}: Props) {
  const level = useRef(skipIntro ? 1 : 0);
  const objects = useRef<THREE.Group>(null);
  setSelectObject(onSelect);
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    setMobile(
      window.matchMedia("(max-width: 760px), (pointer: coarse)").matches,
    );
  }, []);

  return (
    <Canvas
      // While the loader is up, draw only when something changes: the page stays light
      // and the loader stays fluid. The full loop starts with the lamp.
      frameloop={run || skipIntro ? "always" : "demand"}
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
          area={area}
          objects={objects}
        />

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

        {/* everything the camera must keep clear of the text */}
        <group ref={objects}>
          <Lamp level={level} />
          <Objects />
        </group>
        {/* the laptop screen lights what stands around it, very softly */}
        <pointLight
          position={[0.2, 0.55, 0.35]}
          color="#cfdcff"
          intensity={1}
          distance={4.5}
          decay={1.2}
        />
      </Suspense>
    </Canvas>
  );
}
