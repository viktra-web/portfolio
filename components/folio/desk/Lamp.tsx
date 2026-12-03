"use client";

// The desk lamp: switches on during the intro, then its light follows the pointer.
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import { LAMP_COLOR, METAL } from "./shared";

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

/** Where the light lands when the visitor is not pointing anywhere. */
const REST = new THREE.Vector3(0.1, 0, 0.1);
/** The light stays on the desk. */
const BOUNDS = { minX: -2.6, maxX: 2.6, minZ: -1.1, maxZ: 1.7 };

/**
 * The desk lamp. After the intro, its head and its light follow the pointer across the
 * desk; with no pointer movement for a few seconds, the light drifts slowly on its own.
 */
export default function Lamp({ level }: { level: MutableRefObject<number> }) {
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
