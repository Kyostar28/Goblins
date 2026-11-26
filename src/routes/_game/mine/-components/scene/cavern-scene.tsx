import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { OrbitControls, Sparkles } from "@react-three/drei";
import { Color, MathUtils, type Group, type Mesh, type PointLight } from "three";
import GoblinMiner from "./goblin-miner.tsx";

type SceneProps = {
  swingCount: number;
  crystalColor: string;
  toolColor: string;
};

/** Deterministic pseudo-random so the diorama layout is stable across renders. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export default function CavernScene({ swingCount, crystalColor, toolColor }: SceneProps) {
  return (
    <>
      <color attach="background" args={["#0B0C14"]} />
      <fog attach="fog" args={["#0B0C14", 8, 18]} />
      <ambientLight intensity={0.6} color="#8B90C4" />
      <hemisphereLight args={["#4C4F7A", "#1A0F08", 0.5]} />
      <directionalLight position={[3, 6, 4]} intensity={0.5} color="#C4B5FD" castShadow />

      <Floor />
      <CaveWalls />
      <RockVein swingCount={swingCount} color={crystalColor} />
      <CrystalCluster position={[-3.2, 0, -1.6]} color="#8B5CF6" seed={7} />
      <CrystalCluster position={[3.4, 0, -2]} color="#22D3EE" seed={13} />
      <CrystalCluster position={[-2.4, 0, 2.4]} color="#10B981" seed={21} scale={0.6} />
      <Lantern position={[1.7, 3.1, 0.4]} />
      <MineCart />
      <LavaPool position={[-3.4, 0.02, 0.8]} />
      <GoblinMiner swingCount={swingCount} toolColor={toolColor} position={[0.9, 0, 0.9]} rotationY={-2.1} />
      <ImpactBurst swingCount={swingCount} color={crystalColor} />
      <Sparkles count={70} scale={[9, 5, 7]} position={[0, 2.2, 0]} size={2.2} speed={0.25} color="#FDE68A" opacity={0.5} />

      <OrbitControls
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        autoRotate
        autoRotateSpeed={0.5}
        minDistance={4}
        maxDistance={7.5}
        minPolarAngle={0.6}
        maxPolarAngle={1.45}
        target={[0, 1, 0]}
      />
    </>
  );
}

function Floor() {
  return (
    <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[10, 14]} />
      <meshStandardMaterial color="#26222E" flatShading roughness={1} />
    </mesh>
  );
}

function CaveWalls() {
  const rocks = useMemo(() => {
    const r = seeded(42);
    return Array.from({ length: 22 }, (_, i) => {
      const angle = (i / 22) * Math.PI * 2 + r() * 0.2;
      const dist = 8 + r() * 1.2;
      const size = 1.2 + r() * 1.4;
      const moss = r() > 0.6;
      return {
        position: [Math.cos(angle) * dist, size * 0.5 + r() * 1.5, Math.sin(angle) * dist] as [number, number, number],
        rotation: [r() * 3, r() * 3, r() * 3] as [number, number, number],
        size,
        color: moss ? "#2F4A2A" : r() > 0.5 ? "#2B2838" : "#352F3F",
      };
    });
  }, []);
  return (
    <group>
      {rocks.map((rock, i) => (
        <mesh key={i} castShadow receiveShadow position={rock.position} rotation={rock.rotation}>
          <dodecahedronGeometry args={[rock.size, 0]} />
          <meshStandardMaterial color={rock.color} flatShading roughness={0.95} />
        </mesh>
      ))}
      {/* Stalactites */}
      {rocks.slice(0, 12).map((rock, i) => (
        <mesh key={`s${i}`} position={[rock.position[0] * 0.6, 5.2, rock.position[2] * 0.6]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.18 + (i % 3) * 0.08, 0.9 + (i % 4) * 0.35, 5]} />
          <meshStandardMaterial color="#2B2838" flatShading />
        </mesh>
      ))}
    </group>
  );
}

function RockVein({ swingCount, color }: { swingCount: number; color: string }) {
  const group = useRef<Group>(null);
  const shake = useRef({ last: swingCount, at: -10 });
  const glow = useRef<PointLight>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (shake.current.last !== swingCount) {
      shake.current = { last: swingCount, at: t + 0.32 };
    }
    const since = t - shake.current.at;
    if (group.current) {
      const amp = since > 0 && since < 0.35 ? (0.35 - since) * 0.25 : 0;
      group.current.position.x = Math.sin(t * 80) * amp;
    }
    if (glow.current) {
      const flash = since > 0 && since < 0.5 ? (0.5 - since) * 10 : 0;
      glow.current.intensity = 2.2 + Math.sin(t * 1.7) * 0.4 + flash;
    }
  });

  const crystals = useMemo(() => {
    const r = seeded(99);
    return Array.from({ length: 9 }, () => {
      const a = r() * Math.PI * 2;
      const y = 0.5 + r() * 1.6;
      return {
        position: [Math.cos(a) * 0.95, y, Math.sin(a) * 0.95] as [number, number, number],
        rotation: [Math.cos(a) * 0.9, 0, -Math.sin(a) * 0.9 + (r() - 0.5)] as [number, number, number],
        scale: 0.6 + r() * 0.7,
      };
    });
  }, []);

  return (
    <group ref={group} position={[-0.6, 0, -0.4]}>
      <mesh castShadow receiveShadow position={[0, 1.1, 0]} scale={[1.1, 1.3, 1]}>
        <dodecahedronGeometry args={[1.1, 0]} />
        <meshStandardMaterial color="#3D3548" flatShading roughness={0.9} />
      </mesh>
      <mesh castShadow position={[0.6, 0.4, 0.5]}>
        <dodecahedronGeometry args={[0.55, 0]} />
        <meshStandardMaterial color="#332D3E" flatShading />
      </mesh>
      {crystals.map((c, i) => (
        <Crystal key={i} position={c.position} rotation={c.rotation} scale={c.scale} color={color} />
      ))}
      <pointLight ref={glow} position={[0, 1.3, 1.2]} color={color} intensity={2.2} distance={5} />
    </group>
  );
}

function Crystal({
  color,
  position,
  rotation,
  scale = 1,
}: {
  color: string;
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}) {
  return (
    <mesh castShadow position={position} rotation={rotation} scale={[scale * 0.5, scale, scale * 0.5]}>
      <octahedronGeometry args={[0.38, 0]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={0.9}
        roughness={0.15}
        metalness={0.1}
        transparent
        opacity={0.92}
        flatShading
      />
    </mesh>
  );
}

function CrystalCluster({
  position,
  color,
  seed,
  scale = 1,
}: {
  position: [number, number, number];
  color: string;
  seed: number;
  scale?: number;
}) {
  const items = useMemo(() => {
    const r = seeded(seed);
    return Array.from({ length: 6 }, () => ({
      position: [(r() - 0.5) * 0.9, 0.3 + r() * 0.3, (r() - 0.5) * 0.9] as [number, number, number],
      rotation: [(r() - 0.5) * 0.8, r() * 3, (r() - 0.5) * 0.8] as [number, number, number],
      scale: 0.8 + r() * 1.1,
    }));
  }, [seed]);
  return (
    <group position={position} scale={scale}>
      <mesh receiveShadow position={[0, 0.15, 0]}>
        <dodecahedronGeometry args={[0.6, 0]} />
        <meshStandardMaterial color="#2B2838" flatShading />
      </mesh>
      {items.map((c, i) => (
        <Crystal key={i} {...c} color={color} />
      ))}
      <pointLight position={[0, 1, 0]} color={color} intensity={1.6} distance={4} />
    </group>
  );
}

function Lantern({ position }: { position: [number, number, number] }) {
  const swing = useRef<Group>(null);
  const light = useRef<PointLight>(null);
  const flame = useRef<Mesh>(null);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (swing.current) {
      swing.current.rotation.z = Math.sin(t * 1.2) * 0.18;
      swing.current.rotation.x = Math.sin(t * 0.8) * 0.06;
    }
    const flicker = 3 + Math.sin(t * 13) * 0.35 + Math.sin(t * 29) * 0.25 + (Math.random() - 0.5) * 0.3;
    if (light.current) light.current.intensity = flicker;
    if (flame.current) flame.current.scale.y = 1 + Math.sin(t * 19) * 0.15;
  });
  return (
    <group position={position}>
      {/* Wooden beam */}
      <mesh castShadow position={[0, 0.9, 0]} rotation={[0, 0, Math.PI / 2]}>
        <boxGeometry args={[0.18, 4, 0.18]} />
        <meshStandardMaterial color="#5B3A21" flatShading />
      </mesh>
      {[-1.9, 1.9].map((x) => (
        <mesh key={x} castShadow position={[x, -1.1, 0]}>
          <boxGeometry args={[0.18, 4, 0.18]} />
          <meshStandardMaterial color="#5B3A21" flatShading />
        </mesh>
      ))}
      <group ref={swing} position={[0, 0.82, 0]}>
        <mesh position={[0, -0.25, 0]}>
          <cylinderGeometry args={[0.01, 0.01, 0.5, 3]} />
          <meshStandardMaterial color="#1F1F1F" />
        </mesh>
        <group position={[0, -0.7, 0]}>
          <mesh castShadow position={[0, 0.22, 0]}>
            <coneGeometry args={[0.2, 0.18, 6]} />
            <meshStandardMaterial color="#3F2A18" flatShading />
          </mesh>
          <mesh>
            <cylinderGeometry args={[0.15, 0.15, 0.32, 6, 1, true]} />
            <meshStandardMaterial color="#FCD34D" emissive="#F59E0B" emissiveIntensity={1.4} transparent opacity={0.55} flatShading />
          </mesh>
          <mesh ref={flame}>
            <coneGeometry args={[0.05, 0.16, 5]} />
            <meshStandardMaterial color="#FFF7D6" emissive="#FBBF24" emissiveIntensity={5} />
          </mesh>
          <mesh position={[0, -0.2, 0]}>
            <cylinderGeometry args={[0.18, 0.18, 0.06, 6]} />
            <meshStandardMaterial color="#3F2A18" flatShading />
          </mesh>
          <pointLight ref={light} color="#FFB347" intensity={3} distance={8} decay={1.6} castShadow />
        </group>
      </group>
    </group>
  );
}

function MineCart() {
  const cart = useRef<Group>(null);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (cart.current) {
      // Creaks back and forth along the rails.
      cart.current.position.x = 1.6 + Math.sin(t * 0.35) * 1.3;
      cart.current.rotation.z = Math.sin(t * 9) * 0.012;
    }
  });
  const ties = Array.from({ length: 11 }, (_, i) => -0.2 + i * 0.5);
  return (
    <group position={[0, 0, 2.3]}>
      {[-0.32, 0.32].map((z) => (
        <mesh key={z} position={[2.3, 0.07, z]}>
          <boxGeometry args={[5.4, 0.05, 0.06]} />
          <meshStandardMaterial color="#6B7280" metalness={0.7} roughness={0.4} />
        </mesh>
      ))}
      {ties.map((x) => (
        <mesh key={x} receiveShadow position={[x, 0.03, 0]}>
          <boxGeometry args={[0.16, 0.05, 0.95]} />
          <meshStandardMaterial color="#4A2F1B" flatShading />
        </mesh>
      ))}
      <group ref={cart}>
        <mesh castShadow position={[0, 0.48, 0]}>
          <cylinderGeometry args={[0.6, 0.45, 0.55, 4, 1]} />
          <meshStandardMaterial color="#6B4426" flatShading />
        </mesh>
        <mesh position={[0, 0.76, 0]} rotation={[0, Math.PI / 4, 0]}>
          <boxGeometry args={[0.85, 0.05, 0.85]} />
          <meshStandardMaterial color="#4B5563" metalness={0.6} flatShading />
        </mesh>
        {[
          [-0.18, 0.86, 0.05, "#FBBF24"],
          [0.15, 0.9, -0.1, "#10B981"],
          [0.05, 0.92, 0.18, "#8B5CF6"],
        ].map(([x, y, z, c]) => (
          <mesh key={String(c)} position={[Number(x), Number(y), Number(z)]}>
            <octahedronGeometry args={[0.13, 0]} />
            <meshStandardMaterial color={String(c)} emissive={String(c)} emissiveIntensity={0.8} flatShading />
          </mesh>
        ))}
        {[-0.3, 0.3].map((x) =>
          [-0.32, 0.32].map((z) => (
            <mesh key={`${x}${z}`} position={[x, 0.15, z]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.13, 0.13, 0.06, 8]} />
              <meshStandardMaterial color="#1F2937" metalness={0.6} flatShading />
            </mesh>
          )),
        )}
      </group>
    </group>
  );
}

function LavaPool({ position }: { position: [number, number, number] }) {
  const mesh = useRef<Mesh>(null);
  const light = useRef<PointLight>(null);
  const bubbles = useRef<Group>(null);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (mesh.current) {
      const m = mesh.current.material;
      if (!Array.isArray(m) && "emissiveIntensity" in m) m.emissiveIntensity = 1.6 + Math.sin(t * 1.5) * 0.4;
    }
    if (light.current) light.current.intensity = 2.5 + Math.sin(t * 1.5) * 0.6;
    bubbles.current?.children.forEach((b, i) => {
      const phase = (t * 0.6 + i * 0.37) % 1;
      b.position.y = phase * 0.3;
      b.scale.setScalar(MathUtils.lerp(0.1, 1, Math.sin(phase * Math.PI)));
    });
  });
  return (
    <group position={position}>
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
        <circleGeometry args={[1.25, 9]} />
        <meshStandardMaterial color="#1C1410" flatShading />
      </mesh>
      <mesh ref={mesh} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <circleGeometry args={[1, 9]} />
        <meshStandardMaterial color="#F97316" emissive="#EA580C" emissiveIntensity={1.6} flatShading />
      </mesh>
      <group ref={bubbles}>
        {[
          [0.3, 0.2],
          [-0.4, -0.1],
          [0.05, -0.45],
          [-0.15, 0.4],
        ].map(([x, z]) => (
          <mesh key={`${x}${z}`} position={[x, 0, z]}>
            <icosahedronGeometry args={[0.08, 0]} />
            <meshStandardMaterial color="#FDBA74" emissive="#F59E0B" emissiveIntensity={2} />
          </mesh>
        ))}
      </group>
      <pointLight ref={light} position={[0, 0.6, 0]} color="#F97316" intensity={2.5} distance={5} />
    </group>
  );
}

/** Crystal shards flying off the vein on each strike. */
function ImpactBurst({ swingCount, color }: { swingCount: number; color: string }) {
  const group = useRef<Group>(null);
  const state = useRef({ last: swingCount, at: -10 });
  const dirs = useMemo(() => {
    const r = seeded(5);
    return Array.from({ length: 14 }, () => ({
      x: (r() - 0.3) * 2.2,
      y: 1.5 + r() * 2,
      z: 0.6 + r() * 1.4,
      spin: r() * 10,
    }));
  }, []);
  const tint = useMemo(() => new Color(color), [color]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (state.current.last !== swingCount) state.current = { last: swingCount, at: t + 0.32 };
    const p = t - state.current.at;
    const g = group.current;
    if (!g) return;
    g.visible = p > 0 && p < 0.9;
    if (!g.visible) return;
    g.children.forEach((c, i) => {
      const d = dirs[i];
      c.position.set(d.x * p, 1.1 + d.y * p - 4.5 * p * p, d.z * p);
      c.rotation.set(d.spin * p, d.spin * p * 0.7, 0);
      c.scale.setScalar(1 - p);
    });
  });

  return (
    <group ref={group} position={[-0.2, 0, 0.2]} visible={false}>
      {dirs.map((_, i) => (
        <mesh key={i}>
          <tetrahedronGeometry args={[0.07, 0]} />
          <meshStandardMaterial color={tint} emissive={tint} emissiveIntensity={1.5} />
        </mesh>
      ))}
    </group>
  );
}
