"use client";

import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import type { Group } from "three";
import { cn } from "@/lib/utils";

type BokehOrb = {
  position: [number, number, number];
  radius: number;
  color: string;
  opacity: number;
  speed: number;
};

const BOKEH_ORBS: BokehOrb[] = [
  { position: [-2.1, 1.3, -1.2], radius: 0.42, color: "#EE7A98", opacity: 0.16, speed: 1.1 },
  { position: [1.9, 1.1, -1.8], radius: 0.58, color: "#D3D8EC", opacity: 0.3, speed: 0.9 },
  { position: [-1.2, -1.3, -0.8], radius: 0.34, color: "#F3E2A6", opacity: 0.25, speed: 1.3 },
  { position: [1.6, -1.1, -1.4], radius: 0.48, color: "#FDD4D8", opacity: 0.24, speed: 1.0 },
  { position: [0.1, 0.2, -2.2], radius: 0.72, color: "#EDEFFC", opacity: 0.32, speed: 0.75 },
  { position: [-0.4, 1.7, -1.6], radius: 0.26, color: "#FDD4D8", opacity: 0.22, speed: 1.4 },
];

function AmbientPastelOrbs() {
  const groupRef = useRef<Group>(null);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    groupRef.current.rotation.y = Math.sin(t * 0.15) * 0.12;
    groupRef.current.rotation.x = Math.cos(t * 0.12) * 0.08;
  });

  return (
    <group ref={groupRef}>
      {BOKEH_ORBS.map((orb, idx) => (
        <Float
          key={idx}
          speed={orb.speed}
          rotationIntensity={0.15}
          floatIntensity={0.45}
        >
          <mesh position={orb.position}>
            <sphereGeometry args={[orb.radius, 32, 32]} />
            <meshBasicMaterial
              color={orb.color}
              transparent
              opacity={orb.opacity}
              depthWrite={false}
            />
          </mesh>
        </Float>
      ))}
    </group>
  );
}

export interface StarterSceneProps {
  className?: string;
}

/**
 * Subtle ambient pastel bokeh particles for hero depth.
 */
export default function StarterScene({ className }: StarterSceneProps) {
  return (
    <div className={cn("pointer-events-none h-full w-full", className)}>
      <Canvas
        gl={{ alpha: true, antialias: true }}
        camera={{ position: [0, 0, 4.5], fov: 45 }}
      >
        <AmbientPastelOrbs />
      </Canvas>
    </div>
  );
}
