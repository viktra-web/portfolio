"use client";

// The desk lamp: a balanced-arm architect lamp, built from code (no model file).
// It switches on during the intro, then its arm and its head follow the pointer.
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import { LAMP_COLOR, pointerOnObject, useRoomEnv } from "./shared";

type Vec3 = [number, number, number];
const v = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z);

/** Where the lamp stands on the desk (world space). */
const BASE_POSITION: Vec3 = [-1.05, 0, -0.85];

// The arm lives in its own frame: X along the arm, Y up, Z across the arm.
const HUB = v(0, 0.14);
const ELBOW = v(0.08, 0.8);
const HEAD = v(0.523, 1.18);
/** Turns the arm frame so the head sits where the lamp always stood: [0.52, 1.18, 0.06]. */
const ARM_YAW = -Math.atan2(0.06, 0.52);

const LOWER = ELBOW.clone().sub(HUB).normalize();
const UPPER = HEAD.clone().sub(ELBOW).normalize();
/** Behind the lower arm (where the springs run), and under the upper arm (the thin rod). */
const LOWER_BACK = v(-LOWER.y, LOWER.x);
const UPPER_UNDER = v(UPPER.y, -UPPER.x);

const ROD_GAP = 0.026; // the two rods of the lower arm, either side of the plane
const SPRING_GAP = 0.064;
const LINK = 0.042; // offset of the thin rod of the upper arm
const SPRING_LOW = v(-0.055, 0.112);
const SPRING_TAB = HUB.clone().addScaledVector(LOWER, 0.27);
const SPRING_HIGH = SPRING_TAB.clone().addScaledVector(LOWER_BACK, 0.045);

const at = (p: THREE.Vector3, z = 0): Vec3 => [p.x, p.y, z];

type Finish = "paint" | "steel";
type Rod = { from: Vec3; to: Vec3; radius: number; finish: Finish };

const RODS: Rod[] = [
  // lower arm: two parallel rods
  ...[-ROD_GAP, ROD_GAP].map(
    (z): Rod => ({
      from: at(HUB, z),
      to: at(ELBOW, z),
      radius: 0.0095,
      finish: "paint",
    }),
  ),
  // upper arm: a main rod (with a short tail behind the elbow) and a thin parallel link
  {
    from: at(ELBOW.clone().addScaledVector(UPPER, -0.075)),
    to: at(HEAD),
    radius: 0.0105,
    finish: "paint",
  },
  {
    from: at(ELBOW.clone().addScaledVector(UPPER_UNDER, LINK)),
    to: at(HEAD.clone().addScaledVector(UPPER_UNDER, LINK)),
    radius: 0.0052,
    finish: "steel",
  },
  // levers holding the thin link at the elbow and at the head
  {
    from: at(ELBOW),
    to: at(ELBOW.clone().addScaledVector(UPPER_UNDER, LINK)),
    radius: 0.0075,
    finish: "paint",
  },
  {
    from: at(HEAD),
    to: at(HEAD.clone().addScaledVector(UPPER_UNDER, LINK)),
    radius: 0.0075,
    finish: "paint",
  },
  // tab from the lower arm to the springs' top bar
  { from: at(SPRING_TAB), to: at(SPRING_HIGH), radius: 0.0065, finish: "paint" },
  // cross pins (along Z)
  ...[
    { p: HUB, half: 0.056, radius: 0.0065 },
    { p: SPRING_LOW, half: 0.075, radius: 0.0048 },
    { p: SPRING_HIGH, half: 0.075, radius: 0.0048 },
    { p: SPRING_TAB, half: ROD_GAP + 0.004, radius: 0.0055 },
  ].map(
    ({ p, half, radius }): Rod => ({
      from: at(p, -half),
      to: at(p, half),
      radius,
      finish: "steel",
    }),
  ),
];

/** Knuckles: a fat painted barrel across the arm, steel caps, hex nuts. */
const KNUCKLES = [
  { p: ELBOW, radius: 0.024, half: 0.033 },
  { p: HEAD, radius: 0.019, half: 0.026 },
];
/** Hex nuts on the base hinge. */
const NUTS: Vec3[] = [at(HUB, -0.056), at(HUB, 0.056)];

/** A cylinder between two points. */
function placeRod(from: Vec3, to: Vec3) {
  const a = new THREE.Vector3(...from);
  const b = new THREE.Vector3(...to);
  const direction = b.clone().sub(a);
  return {
    position: a.add(b).multiplyScalar(0.5),
    quaternion: new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      direction.clone().normalize(),
    ),
    length: direction.length(),
  };
}

/** A coil spring along +Y. */
class Helix extends THREE.Curve<THREE.Vector3> {
  constructor(
    private height: number,
    private radius: number,
    private turns: number,
  ) {
    super();
  }
  getPoint(t: number, target = new THREE.Vector3()) {
    const angle = t * this.turns * Math.PI * 2;
    return target.set(
      Math.cos(angle) * this.radius,
      t * this.height,
      Math.sin(angle) * this.radius,
    );
  }
}

// Profiles (radius, height), listed bottom to top so the faces point outward.
const BASE_PROFILE: [number, number][] = [
  [0.001, 0],
  [0.262, 0],
  [0.27, 0.004],
  [0.274, 0.012],
  [0.274, 0.027],
  [0.27, 0.034],
  [0.262, 0.038],
  [0.212, 0.039],
  [0.205, 0.043],
  [0.203, 0.05],
  [0.197, 0.056],
  [0.17, 0.062],
  [0.135, 0.068],
  [0.1, 0.074],
  [0.068, 0.079],
  [0.056, 0.082],
  [0.053, 0.087],
  [0.001, 0.088],
];

const RIM_RADIUS = 0.193;
const RIM_Y = -0.335;
const BULB_Y = -0.155;

/** Outside of the shade, top to bottom: dome, neck, ridge, then the flared cone. */
function shadeProfile(inset: number) {
  const points: [number, number][] = inset
    ? [[0.001, -0.07]]
    : [
        [0.001, -0.036],
        [0.022, -0.038],
        [0.038, -0.045],
        [0.049, -0.054],
        [0.054, -0.066],
      ];
  points.push(
    [0.055, -0.078],
    [0.055, -0.104],
    [0.059, -0.108],
    [0.061, -0.113],
    [0.059, -0.118],
  );
  for (let i = 1; i <= 14; i++) {
    const t = i / 14;
    points.push([
      0.059 + (RIM_RADIUS - 0.059) * Math.pow(t, 1.55),
      -0.118 + (RIM_Y + 0.118) * t,
    ]);
  }
  return points
    .map(([r, y]) => new THREE.Vector2(Math.max(0.001, r - inset), y))
    .reverse();
}

const CABLE = new THREE.CatmullRomCurve3([
  v(-0.176, 0.02, -0.205),
  v(-0.215, 0.006, -0.27),
  v(-0.29, 0.006, -0.42),
  v(-0.25, 0.006, -0.58),
  v(-0.36, 0.006, -0.74),
]);

/** Where the light lands when the visitor is not pointing anywhere. */
const REST = new THREE.Vector3(0.1, 0, 0.1);
/** The light stays on the desk. */
const BOUNDS = { minX: -2.6, maxX: 2.6, minZ: -1.1, maxZ: 1.7 };
/** Direction of the rest spot seen from the base: the arm keeps its original pose there. */
const REST_AZIMUTH = Math.atan2(
  -(REST.z - BASE_POSITION[2]),
  REST.x - BASE_POSITION[0],
);
/**
 * How far the arm may swivel on its base from its rest pose. Kept small: swung further,
 * the arm points at the visitor and the lamp reads as twisted. The head does the rest.
 */
const YAW_MIN = -0.42;
const YAW_MAX = 0.42;
const wrap = (angle: number) => Math.atan2(Math.sin(angle), Math.cos(angle));
const ACROSS: [number, number, number] = [Math.PI / 2, 0, 0];

/**
 * The desk lamp. After the intro, its head and its light follow the pointer across the
 * desk, and the arm swivels on its base to follow; with no pointer movement for a few
 * seconds, the light drifts slowly on its own.
 */
export default function Lamp({ level }: { level: MutableRefObject<number> }) {
  // A small studio reflection, so painted and bare metal read as metal in the dark room.
  const env = useRoomEnv();
  const spot = useRef<THREE.SpotLight>(null);
  const glow = useRef<THREE.PointLight>(null);
  const head = useRef<THREE.Group>(null);
  const arm = useRef<THREE.Group>(null);
  const yaw = useRef(0);
  const yawGoal = useRef(0);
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
  // With reduced motion, the light rests instead of sweeping the desk on its own.
  const still = useMemo(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    [],
  );

  // Materials and geometries, made once.
  const kit = useMemo(() => {
    const paint = new THREE.MeshPhysicalMaterial({
      color: "#323c39",
      metalness: 0.45,
      roughness: 0.42,
      clearcoat: 0.7,
      clearcoatRoughness: 0.22,
      envMap: env,
    });
    const steel = new THREE.MeshStandardMaterial({
      color: "#b4b8bc",
      metalness: 0.9,
      roughness: 0.32,
      envMap: env,
    });
    const shadeInside = new THREE.MeshStandardMaterial({
      color: "#d9d1c3",
      roughness: 0.55,
      metalness: 0,
      emissive: new THREE.Color(LAMP_COLOR),
      emissiveIntensity: 0,
      side: THREE.BackSide,
    });
    const bulb = new THREE.MeshStandardMaterial({
      color: "#fff3e0",
      emissive: new THREE.Color(LAMP_COLOR),
      emissiveIntensity: 0,
    });
    const rubber = new THREE.MeshStandardMaterial({
      color: "#121314",
      roughness: 0.7,
    });

    const springHeight = SPRING_HIGH.distanceTo(SPRING_LOW) - 0.028;
    const geometries = {
      base: new THREE.LatheGeometry(
        BASE_PROFILE.map(([r, y]) => new THREE.Vector2(r, y)),
        64,
      ),
      shade: new THREE.LatheGeometry(shadeProfile(0), 56),
      shadeInside: new THREE.LatheGeometry(shadeProfile(0.0035), 56),
      rim: new THREE.TorusGeometry(RIM_RADIUS, 0.0068, 8, 56),
      spring: new THREE.TubeGeometry(
        new Helix(springHeight, 0.0105, 24),
        24 * 10,
        0.0021,
        5,
        false,
      ),
      hook: new THREE.TorusGeometry(0.0085, 0.0021, 5, 14),
      cable: new THREE.TubeGeometry(CABLE, 40, 0.0055, 6, false),
    };
    return { paint, steel, shadeInside, bulb, rubber, geometries };
  }, [env]);

  useEffect(
    () => () => {
      [kit.paint, kit.steel, kit.shadeInside, kit.bulb, kit.rubber].forEach(
        (material) => material.dispose(),
      );
      Object.values(kit.geometries).forEach((geometry) => geometry.dispose());
    },
    [kit],
  );

  const parts = useMemo(() => {
    const direction = SPRING_HIGH.clone().sub(SPRING_LOW).normalize();
    const up = new THREE.Vector3(0, 1, 0);
    return {
      rods: RODS.map((rod) => ({ ...rod, ...placeRod(rod.from, rod.to) })),
      springQuaternion: new THREE.Quaternion().setFromUnitVectors(
        up,
        direction,
      ),
      springStart: SPRING_LOW.clone().addScaledVector(direction, 0.014),
      hooks: [
        SPRING_LOW.clone().addScaledVector(direction, 0.006),
        SPRING_HIGH.clone().addScaledVector(direction, -0.006),
      ],
      counterweight: {
        position: ELBOW.clone().addScaledVector(UPPER, -0.085),
        quaternion: new THREE.Quaternion().setFromUnitVectors(up, UPPER),
      },
      linkPins: [ELBOW, HEAD].map((p) =>
        p.clone().addScaledVector(UPPER_UNDER, LINK),
      ),
    };
  }, []);

  useFrame((state, delta) => {
    const on = level.current;
    if (spot.current) spot.current.intensity = 34 * on;
    if (glow.current) glow.current.intensity = 1.6 * on;
    kit.bulb.emissiveIntensity = 2.2 * on;
    kit.shadeInside.emissiveIntensity = 0.14 * on;
    // the lit room gives the metal a little more to reflect
    kit.paint.envMapIntensity = 0.12 + 0.3 * on;
    kit.steel.envMapIntensity = 0.15 + 0.4 * on;

    const { pointer, camera, clock } = state;
    const now = clock.elapsedTime;
    if (
      pointer.x !== lastPointer.current.x ||
      pointer.y !== lastPointer.current.y
    ) {
      lastPointer.current = { x: pointer.x, y: pointer.y, at: now };
    }
    // Idle: no pointer movement for 3 s, unless the pointer rests on an object.
    const idle = now - lastPointer.current.at > 3 && pointerOnObject.current === 0;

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
    } else if (on >= 1 && !still) {
      // Slow sweep across the desk, wide enough to reach every object in turn.
      aim.set(
        REST.x + Math.sin(now * 0.3) * 1.6,
        0,
        REST.z - 0.1 + Math.sin(now * 0.47) * 0.45,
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

    // The arm swivels on its base toward the light spot (not when the spot is right at
    // the base, where the direction means nothing).
    const dx = target.position.x - BASE_POSITION[0];
    const dz = target.position.z - BASE_POSITION[2];
    if (Math.hypot(dx, dz) > 0.4) {
      const azimuth = Math.atan2(-dz, dx) - REST_AZIMUTH;
      yawGoal.current = THREE.MathUtils.clamp(
        yaw.current + wrap(azimuth - yaw.current),
        YAW_MIN,
        YAW_MAX,
      );
    }
    yaw.current = THREE.MathUtils.damp(
      yaw.current,
      yawGoal.current,
      2.4,
      delta,
    );
    if (arm.current) arm.current.rotation.y = ARM_YAW + yaw.current;

    // The lamp head turns toward the light spot: its opening (-Y of the shade) faces the target.
    if (head.current) {
      head.current.lookAt(target.position);
      head.current.rotateX(-Math.PI / 2);
    }
  });

  const { paint, steel, shadeInside, bulb, rubber, geometries } = kit;

  return (
    <>
      {/* the target lives in world space, at the scene root: its position is a desk point */}
      <primitive object={target} />
      <group position={BASE_POSITION}>
        {/* heavy stepped base, its switch and its cable */}
        <mesh
          castShadow
          receiveShadow
          geometry={geometries.base}
          material={paint}
        />
        <mesh position={[0.118, 0.07, 0.065]} material={steel}>
          <cylinderGeometry args={[0.016, 0.018, 0.016, 20]} />
        </mesh>
        <mesh receiveShadow geometry={geometries.cable} material={rubber} />
        {/* turret: the arm swivels on it */}
        <mesh position={[0, 0.089, 0]} material={steel}>
          <cylinderGeometry args={[0.05, 0.052, 0.006, 32]} />
        </mesh>

        <group ref={arm} rotation={[0, ARM_YAW, 0]}>
          <mesh castShadow position={[0, 0.098, 0]} material={paint}>
            <cylinderGeometry args={[0.04, 0.046, 0.014, 32]} />
          </mesh>
          {/* hinge yoke: two cheeks, a pin and its nuts */}
          {[-0.046, 0.046].map((z) => (
            <group key={z} position={[0, 0, z]}>
              <mesh castShadow position={[-0.022, 0.118, 0]} material={paint}>
                <boxGeometry args={[0.1, 0.04, 0.008]} />
              </mesh>
              <mesh
                castShadow
                position={at(HUB)}
                rotation={ACROSS}
                material={paint}
              >
                <cylinderGeometry args={[0.028, 0.028, 0.008, 28]} />
              </mesh>
            </group>
          ))}
          {NUTS.map((position) => (
            <mesh
              key={position[2]}
              position={position}
              rotation={ACROSS}
              material={steel}
            >
              <cylinderGeometry args={[0.012, 0.012, 0.007, 6]} />
            </mesh>
          ))}

          {/* rods, links and pins */}
          {parts.rods.map((rod, i) => (
            <mesh
              key={i}
              castShadow
              position={rod.position}
              quaternion={rod.quaternion}
              material={rod.finish === "paint" ? paint : steel}
            >
              <cylinderGeometry
                args={[rod.radius, rod.radius, rod.length, 12]}
              />
            </mesh>
          ))}
          {/* counterweight cap on the tail of the upper arm */}
          <mesh
            castShadow
            position={parts.counterweight.position}
            quaternion={parts.counterweight.quaternion}
            material={steel}
          >
            <cylinderGeometry args={[0.015, 0.015, 0.024, 20]} />
          </mesh>
          {/* small pins where the thin link meets its levers */}
          {parts.linkPins.map((p, i) => (
            <mesh key={i} position={p} rotation={ACROSS} material={steel}>
              <cylinderGeometry args={[0.009, 0.009, 0.022, 12]} />
            </mesh>
          ))}

          {/* the springs that balance the arm */}
          {[-SPRING_GAP, SPRING_GAP].map((z) => (
            <group key={z} position={[0, 0, z]}>
              <mesh
                castShadow
                geometry={geometries.spring}
                material={steel}
                position={parts.springStart}
                quaternion={parts.springQuaternion}
              />
              {parts.hooks.map((p, i) => (
                <mesh
                  key={i}
                  geometry={geometries.hook}
                  material={steel}
                  position={p}
                />
              ))}
            </group>
          ))}

          {/* knuckles at the elbow and at the head */}
          {KNUCKLES.map(({ p, radius, half }, i) => (
            <group key={i} position={at(p)}>
              <mesh castShadow rotation={ACROSS} material={paint}>
                <cylinderGeometry args={[radius, radius, half * 2, 24]} />
              </mesh>
              {[-1, 1].map((side) => (
                <group key={side}>
                  <mesh
                    position={[0, 0, side * (half + 0.002)]}
                    rotation={ACROSS}
                    material={steel}
                  >
                    <cylinderGeometry
                      args={[radius * 0.72, radius * 0.72, 0.005, 24]}
                    />
                  </mesh>
                  <mesh
                    position={[0, 0, side * (half + 0.0075)]}
                    rotation={ACROSS}
                    material={steel}
                  >
                    <cylinderGeometry args={[0.0095, 0.0095, 0.007, 6]} />
                  </mesh>
                </group>
              ))}
            </group>
          ))}

          {/* the head swivels on its knuckle; its opening points along -Y */}
          <group ref={head} position={at(HEAD)}>
            <mesh material={steel}>
              <sphereGeometry args={[0.017, 16, 12]} />
            </mesh>
            <mesh position={[0, -0.022, 0]} material={steel}>
              <cylinderGeometry args={[0.01, 0.012, 0.03, 14]} />
            </mesh>
            <mesh castShadow geometry={geometries.shade} material={paint} />
            {/* inside of the shade: pale, so it glows when the lamp is on */}
            <mesh geometry={geometries.shadeInside} material={shadeInside} />
            <mesh
              castShadow
              geometry={geometries.rim}
              material={paint}
              position={[0, RIM_Y, 0]}
              rotation={ACROSS}
            />
            {/* socket and bulb */}
            <mesh position={[0, -0.098, 0]} material={steel}>
              <cylinderGeometry args={[0.026, 0.024, 0.036, 20]} />
            </mesh>
            <mesh position={[0, -0.124, 0]} material={bulb}>
              <cylinderGeometry args={[0.02, 0.018, 0.022, 16]} />
            </mesh>
            <mesh position={[0, BULB_Y, 0]} material={bulb}>
              <sphereGeometry args={[0.042, 24, 16]} />
            </mesh>
            <pointLight
              ref={glow}
              position={[0, -0.25, 0]}
              color={LAMP_COLOR}
              intensity={0}
              distance={1.6}
              decay={2}
            />
            {/* the light starts at the bulb, inside the shade */}
            <spotLight
              ref={spot}
              position={[0, BULB_Y, 0]}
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
        </group>
      </group>
    </>
  );
}
