"use client";

import { useRef, type MutableRefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Sparkles } from "@react-three/drei";
import { MathUtils, type Group } from "three";
import { cn } from "@/lib/utils";

interface PetalSpec {
  angle: number;
  ring: "outer" | "mid" | "inner";
}

interface FlowerHeadConfig {
  position: [number, number, number];
  rotation: [number, number, number];
  scale: number;
  outerColor: string;
  midColor: string;
  innerColor: string;
  centerColor: string;
  petalCounts: [number, number, number];
  petalScale: [number, number];
}

interface FoliageLeafConfig {
  position: [number, number, number];
  rotation: [number, number, number];
  scale: [number, number, number];
  color: string;
}

interface PearlSprigConfig {
  basePos: [number, number, number];
  rotation: [number, number, number];
  length: number;
  pearls: [number, number, number][];
}

function buildPetals(counts: [number, number, number]): PetalSpec[] {
  const [outerN, midN, innerN] = counts;
  const outer: PetalSpec[] = Array.from({ length: outerN }, (_, i) => ({
    angle: (i / outerN) * Math.PI * 2,
    ring: "outer",
  }));
  const mid: PetalSpec[] = Array.from({ length: midN }, (_, i) => ({
    angle: (i / midN) * Math.PI * 2 + 0.28,
    ring: "mid",
  }));
  const inner: PetalSpec[] = Array.from({ length: innerN }, (_, i) => ({
    angle: (i / innerN) * Math.PI * 2 + 0.55,
    ring: "inner",
  }));
  return [...outer, ...mid, ...inner];
}

const POLLEN_POINTS: [number, number, number][] = Array.from(
  { length: 10 },
  (_, i) => {
    const a = (i / 10) * Math.PI * 2;
    const r = i % 2 === 0 ? 0.13 : 0.2;
    return [Math.cos(a) * r, 0.16 + (i % 3) * 0.02, Math.sin(a) * r];
  },
);

const FLOWER_HEADS: FlowerHeadConfig[] = [
  // 1. Center-Left Hero Rose
  {
    position: [-0.34, 0.42, 0.22],
    rotation: [0.22, 0.18, 0.14],
    scale: 1.18,
    outerColor: "#F9C5D1",
    midColor: "#EE7A98",
    innerColor: "#D84C6E",
    centerColor: "#F3E2A6",
    petalCounts: [9, 7, 6],
    petalScale: [0.54, 1.08],
  },
  // 2. Center-Right Blush Peony
  {
    position: [0.42, 0.36, 0.16],
    rotation: [0.26, -0.24, -0.16],
    scale: 1.12,
    outerColor: "#FFF1F4",
    midColor: "#FAD4DD",
    innerColor: "#F29CB3",
    centerColor: "#F6D678",
    petalCounts: [10, 8, 6],
    petalScale: [0.58, 1.05],
  },
  // 3. Left Butter-Yellow Chrysanthemum
  {
    position: [-1.02, 0.04, 0.06],
    rotation: [0.34, 0.45, 0.36],
    scale: 0.78,
    outerColor: "#F9E8B2",
    midColor: "#F6D678",
    innerColor: "#EAB64D",
    centerColor: "#D99B26",
    petalCounts: [12, 9, 7],
    petalScale: [0.34, 0.95],
  },
  // 4. Lower-Right Butter-Yellow Chrysanthemum
  {
    position: [0.88, -0.06, 0.2],
    rotation: [0.38, -0.4, -0.32],
    scale: 0.72,
    outerColor: "#F9E8B2",
    midColor: "#F6D678",
    innerColor: "#EAB64D",
    centerColor: "#D99B26",
    petalCounts: [12, 9, 7],
    petalScale: [0.34, 0.95],
  },
  // 5. Upper-Left Ivory-White Daisy
  {
    position: [-0.74, 0.78, -0.18],
    rotation: [0.16, 0.25, 0.24],
    scale: 0.72,
    outerColor: "#FFFDFB",
    midColor: "#FFF6EF",
    innerColor: "#FDF4ED",
    centerColor: "#F2C94C",
    petalCounts: [12, 8, 5],
    petalScale: [0.3, 0.98],
  },
  // 6. Upper-Right Ivory-White Daisy
  {
    position: [0.96, 0.62, -0.1],
    rotation: [0.22, -0.36, -0.28],
    scale: 0.68,
    outerColor: "#FFFDFB",
    midColor: "#FFF6EF",
    innerColor: "#FDF4ED",
    centerColor: "#F2C94C",
    petalCounts: [12, 8, 5],
    petalScale: [0.3, 0.98],
  },
  // 7. Upper-Center Lavender-Periwinkle Bloom
  {
    position: [0.06, 0.92, -0.22],
    rotation: [0.12, 0.04, -0.04],
    scale: 0.75,
    outerColor: "#EDEFFC",
    midColor: "#DCE2FA",
    innerColor: "#BFC9EE",
    centerColor: "#F3E2A6",
    petalCounts: [9, 7, 5],
    petalScale: [0.46, 0.98],
  },
];

const FOLIAGE_LEAVES: FoliageLeafConfig[] = [
  { position: [-1.28, -0.22, -0.16], rotation: [0.2, 0.4, 0.85], scale: [0.42, 0.95, 0.1], color: "#8FB08D" },
  { position: [-1.15, 0.45, -0.32], rotation: [-0.1, 0.3, 0.62], scale: [0.38, 0.88, 0.1], color: "#A7C3A5" },
  { position: [-0.55, 1.05, -0.38], rotation: [-0.25, 0.12, 0.28], scale: [0.36, 0.85, 0.1], color: "#8FB08D" },
  { position: [0.58, 1.04, -0.36], rotation: [-0.25, -0.15, -0.28], scale: [0.36, 0.85, 0.1], color: "#A7C3A5" },
  { position: [1.18, 0.36, -0.28], rotation: [-0.1, -0.35, -0.68], scale: [0.4, 0.9, 0.1], color: "#8FB08D" },
  { position: [1.24, -0.26, -0.12], rotation: [0.2, -0.4, -0.88], scale: [0.42, 0.95, 0.1], color: "#A7C3A5" },
  { position: [-0.66, -0.36, 0.28], rotation: [0.55, 0.2, 0.55], scale: [0.34, 0.78, 0.1], color: "#9CB89A" },
  { position: [0.64, -0.38, 0.26], rotation: [0.55, -0.2, -0.58], scale: [0.34, 0.78, 0.1], color: "#9CB89A" },
  { position: [0.02, -0.42, 0.32], rotation: [0.68, 0, 0.08], scale: [0.32, 0.75, 0.1], color: "#8FB08D" },
  { position: [0.0, 0.55, -0.45], rotation: [-0.35, 0, 0], scale: [0.44, 0.95, 0.1], color: "#A7C3A5" },
];

const PEARL_SPRIGS: PearlSprigConfig[] = [
  {
    basePos: [-0.88, 0.42, 0.18],
    rotation: [0.15, 0.2, 0.45],
    length: 0.72,
    pearls: [
      [0, 0.72, 0],
      [-0.1, 0.62, 0.06],
      [0.11, 0.58, -0.05],
      [0.04, 0.46, 0.08],
    ],
  },
  {
    basePos: [0.92, 0.34, 0.16],
    rotation: [0.18, -0.22, -0.48],
    length: 0.72,
    pearls: [
      [0, 0.72, 0],
      [0.1, 0.62, 0.06],
      [-0.1, 0.56, -0.04],
      [-0.03, 0.44, 0.08],
    ],
  },
  {
    basePos: [-0.32, 0.88, -0.04],
    rotation: [-0.1, 0.1, 0.2],
    length: 0.66,
    pearls: [
      [0, 0.66, 0],
      [-0.09, 0.56, 0.06],
      [0.09, 0.52, -0.05],
    ],
  },
  {
    basePos: [0.46, 0.84, -0.06],
    rotation: [-0.1, -0.1, -0.22],
    length: 0.66,
    pearls: [
      [0, 0.66, 0],
      [0.09, 0.56, 0.05],
      [-0.08, 0.52, -0.05],
    ],
  },
  {
    basePos: [-0.02, 0.28, 0.46],
    rotation: [0.48, 0, 0.05],
    length: 0.56,
    pearls: [
      [0, 0.56, 0],
      [-0.08, 0.46, 0.04],
      [0.08, 0.44, -0.03],
    ],
  },
  {
    basePos: [-0.52, -0.08, 0.34],
    rotation: [0.42, 0.2, 0.38],
    length: 0.55,
    pearls: [
      [0, 0.55, 0],
      [-0.07, 0.44, 0.05],
      [0.07, 0.42, -0.04],
    ],
  },
];

const BUNDLED_STEMS: [number, number, number][] = [
  [-0.08, -0.82, 0.02],
  [0.08, -0.82, -0.02],
  [0, -0.82, 0.06],
  [-0.04, -0.82, -0.06],
  [0.05, -0.82, 0.04],
];

interface BlossomHeadProps {
  config: FlowerHeadConfig;
  progressRef: MutableRefObject<number>;
}

function BlossomHead({ config, progressRef }: BlossomHeadProps) {
  const petals = buildPetals(config.petalCounts);
  const petalRefs = useRef<(Group | null)[]>([]);

  useFrame((_, delta) => {
    const p = MathUtils.clamp(progressRef.current, 0, 1);
    const smooth = 1 - Math.exp(-delta * 6);

    petals.forEach((spec, idx) => {
      const pivot = petalRefs.current[idx];
      if (!pivot) return;
      const openTilt =
        spec.ring === "outer"
          ? MathUtils.lerp(0.38, 1.24, p)
          : spec.ring === "mid"
            ? MathUtils.lerp(0.26, 0.88, p)
            : MathUtils.lerp(0.16, 0.52, p);
      pivot.rotation.x = MathUtils.lerp(pivot.rotation.x, openTilt, smooth);
    });
  });

  const [baseWid, baseLen] = config.petalScale;

  return (
    <group
      position={config.position}
      rotation={config.rotation}
      scale={config.scale}
    >
      {/* Receptacle */}
      <mesh position={[0, -0.02, 0]}>
        <sphereGeometry args={[0.19, 18, 14]} />
        <meshStandardMaterial color="#8FB08D" roughness={0.6} />
      </mesh>

      {/* Stamen Dome */}
      <mesh position={[0, 0.12, 0]} scale={[1, 0.65, 1]}>
        <sphereGeometry args={[0.24, 20, 16]} />
        <meshStandardMaterial
          color={config.centerColor}
          roughness={0.45}
          metalness={0.05}
        />
      </mesh>

      {/* Pollen Tips */}
      {POLLEN_POINTS.map((pos, i) => (
        <mesh key={i} position={pos}>
          <sphereGeometry args={[0.032, 10, 10]} />
          <meshStandardMaterial color="#EAC87B" roughness={0.35} />
        </mesh>
      ))}

      {/* Concentric Petals */}
      {petals.map((spec, idx) => {
        const isOuter = spec.ring === "outer";
        const isMid = spec.ring === "mid";
        const color = isOuter
          ? config.outerColor
          : isMid
            ? config.midColor
            : config.innerColor;
        const petalLen = isOuter
          ? baseLen
          : isMid
            ? baseLen * 0.82
            : baseLen * 0.64;
        const petalWid = isOuter
          ? baseWid
          : isMid
            ? baseWid * 0.84
            : baseWid * 0.66;
        const baseY = isOuter ? 0.02 : isMid ? 0.06 : 0.1;
        const baseRadius = isOuter ? 0.15 : isMid ? 0.12 : 0.08;

        return (
          <group key={idx} rotation={[0, spec.angle, 0]}>
            <group
              ref={(el) => {
                petalRefs.current[idx] = el;
              }}
              position={[0, baseY, baseRadius]}
              rotation={[0.35, 0, 0]}
            >
              <mesh
                position={[0, petalLen * 0.46, 0]}
                scale={[petalWid, petalLen, 0.11]}
              >
                <sphereGeometry args={[0.48, 18, 14]} />
                <meshPhysicalMaterial
                  color={color}
                  roughness={0.38}
                  metalness={0.04}
                  clearcoat={0.18}
                  clearcoatRoughness={0.4}
                />
              </mesh>
            </group>
          </group>
        );
      })}
    </group>
  );
}

interface BouquetModelProps {
  progressRef: MutableRefObject<number>;
}

function BouquetModel({ progressRef }: BouquetModelProps) {
  const bouquetRef = useRef<Group>(null);

  useFrame(({ pointer }, delta) => {
    if (!bouquetRef.current) return;
    const p = MathUtils.clamp(progressRef.current, 0, 1);
    const smooth = 1 - Math.exp(-delta * 5);

    const targetRotY = MathUtils.lerp(-0.42, 0.65, p) + pointer.x * 0.25;
    const targetRotX = MathUtils.lerp(0.35, 0.18, p) - pointer.y * 0.14;
    const targetScale = MathUtils.lerp(0.95, 1.1, p);

    bouquetRef.current.rotation.y = MathUtils.lerp(
      bouquetRef.current.rotation.y,
      targetRotY,
      smooth,
    );
    bouquetRef.current.rotation.x = MathUtils.lerp(
      bouquetRef.current.rotation.x,
      targetRotX,
      smooth,
    );
    bouquetRef.current.scale.setScalar(
      MathUtils.lerp(bouquetRef.current.scale.x, targetScale, smooth),
    );
  });

  return (
    <group
      ref={bouquetRef}
      position={[0, -0.28, 0]}
      rotation={[0.28, -0.3, 0]}
      scale={0.98}
    >
      <Float speed={1.3} rotationIntensity={0.06} floatIntensity={0.16}>
        {/* 7 Multi-species Blooming Flower Heads */}
        {FLOWER_HEADS.map((cfg, idx) => (
          <BlossomHead key={idx} config={cfg} progressRef={progressRef} />
        ))}

        {/* Baby's Breath Pearl Sprigs */}
        {PEARL_SPRIGS.map((sprig, idx) => (
          <group
            key={idx}
            position={sprig.basePos}
            rotation={sprig.rotation}
          >
            <mesh position={[0, sprig.length * 0.5, 0]}>
              <cylinderGeometry args={[0.012, 0.018, sprig.length, 8]} />
              <meshStandardMaterial color="#9BB699" roughness={0.65} />
            </mesh>
            {sprig.pearls.map((pPos, pIdx) => (
              <mesh key={pIdx} position={pPos}>
                <sphereGeometry args={[0.052, 12, 12]} />
                <meshPhysicalMaterial
                  color="#FFFDFB"
                  roughness={0.25}
                  clearcoat={0.4}
                />
              </mesh>
            ))}
          </group>
        ))}

        {/* Lush Eucalyptus & Sage Foliage Collar */}
        {FOLIAGE_LEAVES.map((leaf, idx) => (
          <mesh
            key={idx}
            position={leaf.position}
            rotation={leaf.rotation}
            scale={leaf.scale}
          >
            <sphereGeometry args={[0.5, 16, 12]} />
            <meshStandardMaterial color={leaf.color} roughness={0.55} />
          </mesh>
        ))}

        {/* Bundled Bouquet Stems */}
        {BUNDLED_STEMS.map((pos, idx) => (
          <mesh key={idx} position={pos}>
            <cylinderGeometry args={[0.048, 0.042, 1.35, 12]} />
            <meshStandardMaterial color="#8FB08D" roughness={0.65} />
          </mesh>
        ))}

        {/* Cream Floral Wrap Collar */}
        <mesh position={[0, -0.48, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.42, 0.65, 24, 1, true]} />
          <meshStandardMaterial
            color="#FFF6EF"
            roughness={0.75}
            side={2}
          />
        </mesh>

        {/* Satin Blush-Pink Ribbon Wrap & Bow */}
        <group position={[0, -0.68, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.17, 0.045, 14, 32]} />
            <meshPhysicalMaterial
              color="#EE7A98"
              roughness={0.3}
              clearcoat={0.5}
            />
          </mesh>

          {/* Left Bow Loop */}
          <mesh
            position={[-0.22, 0.04, 0.17]}
            rotation={[0.2, 0.3, 0.4]}
            scale={[1.4, 0.7, 0.4]}
          >
            <torusGeometry args={[0.12, 0.04, 12, 24]} />
            <meshPhysicalMaterial
              color="#F5B7C6"
              roughness={0.28}
              clearcoat={0.5}
            />
          </mesh>

          {/* Right Bow Loop */}
          <mesh
            position={[0.22, 0.04, 0.17]}
            rotation={[0.2, -0.3, -0.4]}
            scale={[1.4, 0.7, 0.4]}
          >
            <torusGeometry args={[0.12, 0.04, 12, 24]} />
            <meshPhysicalMaterial
              color="#F5B7C6"
              roughness={0.28}
              clearcoat={0.5}
            />
          </mesh>

          {/* Center Ribbon Knot */}
          <mesh position={[0, 0.02, 0.18]}>
            <sphereGeometry args={[0.065, 16, 16]} />
            <meshPhysicalMaterial
              color="#EE7A98"
              roughness={0.28}
              clearcoat={0.5}
            />
          </mesh>

          {/* Flowing Ribbon Tails */}
          <mesh
            position={[-0.1, -0.22, 0.17]}
            rotation={[0.1, 0, 0.25]}
            scale={[0.08, 0.4, 0.025]}
          >
            <boxGeometry />
            <meshPhysicalMaterial color="#F5B7C6" roughness={0.32} />
          </mesh>
          <mesh
            position={[0.1, -0.22, 0.17]}
            rotation={[0.1, 0, -0.25]}
            scale={[0.08, 0.4, 0.025]}
          >
            <boxGeometry />
            <meshPhysicalMaterial color="#F5B7C6" roughness={0.32} />
          </mesh>
        </group>
      </Float>
    </group>
  );
}

export interface BloomingFlower3DProps {
  progressRef: MutableRefObject<number>;
  className?: string;
}

/**
 * Scroll-driven luxury 3D pastel multi-flower bouquet that blooms open across scroll progress.
 */
export default function BloomingFlower3D({
  progressRef,
  className,
}: BloomingFlower3DProps) {
  return (
    <div className={cn("h-full w-full", className)}>
      <Canvas
        dpr={[1, 1.5]}
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
        camera={{ position: [0, 0.3, 5.1], fov: 36 }}
      >
        <ambientLight intensity={1.2} color="#FFF6EF" />
        <directionalLight
          position={[4, 6, 5]}
          intensity={1.6}
          color="#FFFDFB"
        />
        <directionalLight
          position={[-4, 3, -3]}
          intensity={0.95}
          color="#EDEFFC"
        />
        <pointLight position={[0, 1.4, 2.8]} intensity={0.85} color="#FDD4D8" />

        <BouquetModel progressRef={progressRef} />

        <Sparkles
          count={32}
          scale={[4.8, 3.4, 2.4]}
          size={2.5}
          speed={0.32}
          opacity={0.6}
          color="#F3E2A6"
        />
      </Canvas>
    </div>
  );
}
