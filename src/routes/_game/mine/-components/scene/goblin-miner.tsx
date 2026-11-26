import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group, Mesh, PointLight } from "three";

const SKIN = "#6BAA3F";
const SKIN_DARK = "#4E8A2C";
const TUNIC = "#7A4B2A";
const BELT = "#3B2414";
const METAL = "#9CA3AF";

type GoblinProps = {
  /** Increments on every mine; triggers a swing. */
  swingCount: number;
  toolColor: string;
  position?: [number, number, number];
  rotationY?: number;
};

/** Chunky low-poly goblin miner built from faceted primitives. */
export default function GoblinMiner({ swingCount, toolColor, position = [0, 0, 0], rotationY = 0 }: GoblinProps) {
  const root = useRef<Group>(null);
  const arm = useRef<Group>(null);
  const head = useRef<Group>(null);
  const candle = useRef<PointLight>(null);
  const swingStart = useRef<number | null>(null);
  const lastSwing = useRef(swingCount);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (lastSwing.current !== swingCount) {
      lastSwing.current = swingCount;
      swingStart.current = t;
    }
    if (root.current) root.current.position.y = position[1] + Math.abs(Math.sin(t * 2)) * 0.04;
    if (head.current) head.current.rotation.z = Math.sin(t * 1.3) * 0.08;
    if (candle.current) candle.current.intensity = 1.4 + Math.sin(t * 17) * 0.2 + Math.sin(t * 7) * 0.15;
    if (!arm.current) return;
    const s = swingStart.current;
    const p = s === null ? 1 : (t - s) / 0.55;
    if (p < 1) {
      // Wind up then strike down fast.
      const angle = p < 0.4 ? -2.4 * (p / 0.4) : -2.4 + 3.2 * ((p - 0.4) / 0.6);
      arm.current.rotation.x = angle;
    } else {
      arm.current.rotation.x = -0.4 + Math.sin(t * 2) * 0.08;
    }
  });

  return (
    <group ref={root} position={position} rotation={[0, rotationY, 0]}>
      {/* Legs */}
      {[-0.17, 0.17].map((x) => (
        <group key={x} position={[x, 0.2, 0]}>
          <mesh castShadow position={[0, 0, 0]}>
            <cylinderGeometry args={[0.1, 0.12, 0.4, 6]} />
            <meshStandardMaterial color={BELT} flatShading />
          </mesh>
          <mesh castShadow position={[0, -0.18, 0.08]}>
            <boxGeometry args={[0.2, 0.1, 0.32]} />
            <meshStandardMaterial color="#2A1A10" flatShading />
          </mesh>
        </group>
      ))}
      {/* Body */}
      <mesh castShadow position={[0, 0.65, 0]}>
        <dodecahedronGeometry args={[0.38, 0]} />
        <meshStandardMaterial color={TUNIC} flatShading />
      </mesh>
      <mesh castShadow position={[0, 0.5, 0]}>
        <cylinderGeometry args={[0.36, 0.36, 0.09, 8]} />
        <meshStandardMaterial color={BELT} flatShading />
      </mesh>
      <mesh position={[0, 0.5, 0.36]}>
        <boxGeometry args={[0.12, 0.1, 0.04]} />
        <meshStandardMaterial color="#FBBF24" metalness={0.8} roughness={0.3} flatShading />
      </mesh>

      {/* Head */}
      <group ref={head} position={[0, 1.18, 0.02]}>
        <mesh castShadow>
          <icosahedronGeometry args={[0.32, 0]} />
          <meshStandardMaterial color={SKIN} flatShading />
        </mesh>
        {/* Big pointy ears */}
        {[-1, 1].map((side) => (
          <mesh key={side} castShadow position={[side * 0.4, 0.04, 0]} rotation={[0, 0, side * -1.25]}>
            <coneGeometry args={[0.1, 0.42, 4]} />
            <meshStandardMaterial color={SKIN_DARK} flatShading />
          </mesh>
        ))}
        {/* Nose */}
        <mesh castShadow position={[0, -0.04, 0.32]} rotation={[1.4, 0, 0]}>
          <coneGeometry args={[0.07, 0.24, 5]} />
          <meshStandardMaterial color={SKIN_DARK} flatShading />
        </mesh>
        {/* Glowing eyes */}
        {[-0.11, 0.11].map((x) => (
          <mesh key={x} position={[x, 0.07, 0.27]}>
            <octahedronGeometry args={[0.045, 0]} />
            <meshStandardMaterial color="#FDE68A" emissive="#FBBF24" emissiveIntensity={2} />
          </mesh>
        ))}
        {/* Grin */}
        <mesh position={[0, -0.16, 0.26]}>
          <boxGeometry args={[0.16, 0.03, 0.03]} />
          <meshStandardMaterial color="#1F2937" />
        </mesh>
        {/* Mining helmet + candle */}
        <mesh castShadow position={[0, 0.2, 0]}>
          <sphereGeometry args={[0.31, 7, 4, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#B45309" metalness={0.4} roughness={0.6} flatShading />
        </mesh>
        <mesh position={[0, 0.2, 0]}>
          <cylinderGeometry args={[0.38, 0.38, 0.03, 8]} />
          <meshStandardMaterial color="#92400E" flatShading />
        </mesh>
        <mesh position={[0, 0.32, 0.26]}>
          <cylinderGeometry args={[0.04, 0.04, 0.12, 6]} />
          <meshStandardMaterial color="#FEF3C7" />
        </mesh>
        <mesh position={[0, 0.42, 0.26]}>
          <coneGeometry args={[0.035, 0.09, 5]} />
          <meshStandardMaterial color="#FBBF24" emissive="#F59E0B" emissiveIntensity={4} />
        </mesh>
        <pointLight ref={candle} position={[0, 0.5, 0.35]} color="#FDBA74" intensity={1.4} distance={3} />
      </group>

      {/* Left arm (idle) */}
      <mesh castShadow position={[-0.42, 0.72, 0.05]} rotation={[0.2, 0, 0.5]}>
        <cylinderGeometry args={[0.07, 0.08, 0.45, 5]} />
        <meshStandardMaterial color={SKIN} flatShading />
      </mesh>

      {/* Right arm holding the tool; pivots at the shoulder */}
      <group ref={arm} position={[0.4, 0.88, 0.05]}>
        <mesh castShadow position={[0, -0.2, 0.05]} rotation={[0.3, 0, 0]}>
          <cylinderGeometry args={[0.07, 0.08, 0.45, 5]} />
          <meshStandardMaterial color={SKIN} flatShading />
        </mesh>
        <group position={[0, -0.38, 0.18]} rotation={[1.4, 0, 0]}>
          <mesh castShadow position={[0, 0.35, 0]}>
            <cylinderGeometry args={[0.035, 0.035, 0.9, 5]} />
            <meshStandardMaterial color="#8B5A2B" flatShading />
          </mesh>
          <PickHead color={toolColor} />
        </group>
      </group>
    </group>
  );
}

function PickHead({ color }: { color: string }) {
  const glow = useRef<Mesh>(null);
  const isCommon = color === "#A8A29E";
  useFrame(({ clock }) => {
    if (glow.current && !isCommon) {
      const m = glow.current.material;
      if (!Array.isArray(m) && "emissiveIntensity" in m) {
        m.emissiveIntensity = 0.6 + Math.sin(clock.getElapsedTime() * 3) * 0.3;
      }
    }
  });
  const rotation = useMemo<[number, number, number]>(() => [0, 0, Math.PI / 2], []);
  return (
    <group position={[0, 0.78, 0]}>
      <mesh ref={glow} castShadow rotation={rotation}>
        <coneGeometry args={[0.06, 0.62, 4]} />
        <meshStandardMaterial
          color={isCommon ? METAL : color}
          emissive={isCommon ? "#000000" : color}
          emissiveIntensity={isCommon ? 0 : 0.6}
          metalness={0.7}
          roughness={0.35}
          flatShading
        />
      </mesh>
    </group>
  );
}
