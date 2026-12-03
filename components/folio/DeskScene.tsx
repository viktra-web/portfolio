"use client";

// "Le bureau": a dark room, a lamp switches on, and each object on the desk is a project.
// Laptop = Viktra, phone = Bonee, basketball = FIBA. Click an object to jump to its project.
// Built from primitives only (no downloaded model); the screens show the real captures.
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useProgress, useTexture } from "@react-three/drei";
import {
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
} from "react";
import * as THREE from "three";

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
const LAMP_COLOR = "#ffd7a0";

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

/** Set by DeskScene: what to do when an object is clicked (open a project, or scroll). */
let selectObject: (id: string) => void = () => {};
const goTo = (id: string) => selectObject(id);

/** Hover state + pointer cursor for a clickable object. */
function useHover(): [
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
function useLift(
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

function Laptop() {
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

type PhoneProps = {
  id: string;
  screen: string;
  body: string;
  position: [number, number, number];
  rotation: number;
};

/** A phone leaning on a small stand, showing a real screenshot. */
function Phone({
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

function Ball() {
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

/** A photo frame at the back of the desk: Adel at Lake Oeschinen, in Switzerland. */
function Frame() {
  const photo = useTexture("/adel/oeschinen.jpg");
  photo.colorSpace = THREE.SRGBColorSpace;
  const ref = useRef<THREE.Group>(null);
  const [hovered, hover] = useHover();
  useLift(ref, hovered, 0);
  return (
    <group
      ref={ref}
      position={[2.45, 0, -0.55]}
      rotation={[0, -0.5, 0]}
      onClick={() => goTo("profil")}
      {...hover}
    >
      <group position={[0, 0.36, 0]} rotation={[-0.12, 0, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.5, 0.62, 0.04]} />
          <meshStandardMaterial color="#2a211b" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0, 0.021]}>
          <planeGeometry args={[0.42, 0.525]} />
          <meshStandardMaterial map={photo} roughness={0.5} />
        </mesh>
      </group>
    </group>
  );
}

const METAL = { color: "#5b626b", metalness: 0.75, roughness: 0.28 } as const;
const LAMP_HUB: [number, number, number] = [0, 0.07, 0];
const LAMP_ELBOW: [number, number, number] = [0.1, 0.78, -0.08];
const LAMP_HEAD: [number, number, number] = [0.52, 1.18, 0.06];

/** A metal rod between two points. */
function Segment({
  from,
  to,
  radius,
}: {
  from: [number, number, number];
  to: [number, number, number];
  radius: number;
}) {
  const { position, quaternion, length } = useMemo(() => {
    const a = new THREE.Vector3(...from);
    const b = new THREE.Vector3(...to);
    const direction = b.clone().sub(a);
    return {
      position: a.clone().add(b).multiplyScalar(0.5),
      quaternion: new THREE.Quaternion().setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        direction.clone().normalize(),
      ),
      length: direction.length(),
    };
  }, [from, to]);
  return (
    <mesh castShadow position={position} quaternion={quaternion}>
      <cylinderGeometry args={[radius, radius, length, 16]} />
      <meshStandardMaterial {...METAL} />
    </mesh>
  );
}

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

/** Where the light lands when the visitor is not pointing anywhere. */
const REST = new THREE.Vector3(0.1, 0, 0.1);
/** The light stays on the desk. */
const BOUNDS = { minX: -2.6, maxX: 2.6, minZ: -1.1, maxZ: 1.7 };

/**
 * The desk lamp. After the intro, its head and its light follow the pointer across the
 * desk; with no pointer movement for a few seconds, the light drifts slowly on its own.
 */
function Lamp({ level }: { level: MutableRefObject<number> }) {
  const spot = useRef<THREE.SpotLight>(null);
  const bulb = useRef<THREE.MeshStandardMaterial>(null);
  const glow = useRef<THREE.PointLight>(null);
  const head = useRef<THREE.Group>(null);
  const target = useMemo(() => {
    const object = new THREE.Object3D();
    object.position.copy(REST);
    return object;
  }, []);
  const aim = useMemo(() => REST.clone(), []);
  const desk = useMemo(
    () => new THREE.Plane(new THREE.Vector3(0, 1, 0), 0),
    [],
  );
  const ray = useMemo(() => new THREE.Raycaster(), []);
  const hit = useMemo(() => new THREE.Vector3(), []);
  const lastPointer = useRef({ x: 0, y: 0, at: -10 });

  useFrame((state, delta) => {
    const on = level.current;
    if (spot.current) spot.current.intensity = 38 * on;
    if (bulb.current) bulb.current.emissiveIntensity = 2.2 * on;
    if (glow.current) glow.current.intensity = 1.6 * on;

    const { pointer, camera, clock } = state;
    const now = clock.elapsedTime;
    if (
      pointer.x !== lastPointer.current.x ||
      pointer.y !== lastPointer.current.y
    ) {
      lastPointer.current = { x: pointer.x, y: pointer.y, at: now };
    }
    const idle = now - lastPointer.current.at > 3;

    if (on >= 1 && !idle) {
      // Point on the desk under the pointer.
      ray.setFromCamera(pointer, camera);
      if (ray.ray.intersectPlane(desk, hit)) {
        aim.set(
          THREE.MathUtils.clamp(hit.x, BOUNDS.minX, BOUNDS.maxX),
          0,
          THREE.MathUtils.clamp(hit.z, BOUNDS.minZ, BOUNDS.maxZ),
        );
      }
    } else if (on >= 1) {
      // Slow drift around the laptop.
      aim.set(
        REST.x + Math.sin(now * 0.35) * 0.9,
        0,
        REST.z + Math.sin(now * 0.5) * 0.35,
      );
    } else {
      aim.copy(REST);
    }
    target.position.x = THREE.MathUtils.damp(
      target.position.x,
      aim.x,
      3.5,
      delta,
    );
    target.position.z = THREE.MathUtils.damp(
      target.position.z,
      aim.z,
      3.5,
      delta,
    );

    // The lamp head turns toward the light spot: its opening (-Y of the cone) faces the target.
    if (head.current) {
      head.current.lookAt(target.position);
      head.current.rotateX(-Math.PI / 2);
    }
  });

  return (
    <>
      {/* the target lives in world space, at the scene root: its position is a desk point */}
      <primitive object={target} />
      <group position={[-1.05, 0, -0.85]}>
        {/* base and hub */}
        <mesh castShadow receiveShadow position={[0, 0.025, 0]}>
          <cylinderGeometry args={[0.24, 0.26, 0.05, 40]} />
          <meshStandardMaterial {...METAL} />
        </mesh>
        <mesh castShadow position={LAMP_HUB}>
          <sphereGeometry args={[0.05, 20, 20]} />
          <meshStandardMaterial {...METAL} />
        </mesh>
        {/* two arms with an elbow joint */}
        <Segment from={LAMP_HUB} to={LAMP_ELBOW} radius={0.022} />
        <mesh castShadow position={LAMP_ELBOW}>
          <sphereGeometry args={[0.042, 20, 20]} />
          <meshStandardMaterial {...METAL} />
        </mesh>
        <Segment from={LAMP_ELBOW} to={LAMP_HEAD} radius={0.02} />
        <mesh castShadow position={LAMP_HEAD}>
          <sphereGeometry args={[0.036, 20, 20]} />
          <meshStandardMaterial {...METAL} />
        </mesh>
        {/* the head hangs from its joint; its opening points along -Y */}
        <group ref={head} position={LAMP_HEAD}>
          <mesh castShadow position={[0, -0.04, 0]}>
            <cylinderGeometry args={[0.035, 0.035, 0.08, 20]} />
            <meshStandardMaterial {...METAL} />
          </mesh>
          <mesh castShadow position={[0, -0.2, 0]}>
            <cylinderGeometry args={[0.06, 0.2, 0.24, 40, 1, true]} />
            <meshStandardMaterial {...METAL} side={THREE.FrontSide} />
          </mesh>
          {/* inside of the shade: pale, so it glows when the lamp is on */}
          <mesh position={[0, -0.2, 0]}>
            <cylinderGeometry args={[0.058, 0.196, 0.238, 40, 1, true]} />
            <meshStandardMaterial
              color="#bdb3a4"
              roughness={0.6}
              side={THREE.BackSide}
            />
          </mesh>
          <mesh position={[0, -0.2, 0]}>
            <sphereGeometry args={[0.055, 20, 20]} />
            <meshStandardMaterial
              ref={bulb}
              color="#fff3e0"
              emissive={LAMP_COLOR}
              emissiveIntensity={0}
            />
          </mesh>
          <pointLight
            ref={glow}
            position={[0, -0.3, 0]}
            color={LAMP_COLOR}
            intensity={0}
            distance={1.6}
            decay={2}
          />
        </group>
        <spotLight
          ref={spot}
          position={LAMP_HEAD}
          target={target}
          angle={0.7}
          penumbra={0.8}
          distance={8}
          decay={1.5}
          color={LAMP_COLOR}
          intensity={0}
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-bias={-0.0004}
        />
      </group>
    </>
  );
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
  selectObject = onSelect;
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
