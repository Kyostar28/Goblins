import { Canvas } from "@react-three/fiber";
import CavernScene from "./cavern-scene.tsx";

type Props = {
  swingCount: number;
  crystalColor: string;
  toolColor: string;
};

/** Loaded lazily: three.js is heavy and needs the browser's WebGL context. */
export default function CavernCanvas(props: Props) {
  return (
    <Canvas
      shadows
      dpr={[1, 1.75]}
      camera={{ position: [4.2, 3, 4.8], fov: 48 }}
      gl={{ antialias: true }}
      className="touch-none"
    >
      <CavernScene {...props} />
    </Canvas>
  );
}
