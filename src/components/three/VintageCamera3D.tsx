"use client";

import { useRef, type MutableRefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  ContactShadows,
  Float,
  RoundedBox,
  Sparkles,
} from "@react-three/drei";
import {
  MathUtils,
  type Group,
  type Mesh,
  type MeshBasicMaterial,
  type PointLight,
} from "three";
import { cn } from "@/lib/utils";

interface CameraModelProps {
  progressRef: MutableRefObject<number>;
  snapSignalRef: MutableRefObject<number>;
}

function CameraModel({ progressRef, snapSignalRef }: CameraModelProps) {
  const groupRef = useRef<Group>(null);
  const lensGroupRef = useRef<Group>(null);
  const shutterBtnRef = useRef<Mesh>(null);
  const flashLightRef = useRef<PointLight>(null);
  const flashHaloRef = useRef<Mesh>(null);
  const flashHaloMatRef = useRef<MeshBasicMaterial>(null);
  const shutterRingRef = useRef<Mesh>(null);
  const shutterRingMatRef = useRef<MeshBasicMaterial>(null);

  useFrame(({ pointer }, delta) => {
    if (!groupRef.current) return;
    const p = MathUtils.clamp(progressRef.current, 0, 1);

    const elapsed = (performance.now() - snapSignalRef.current) / 1000;
    const isSnapping = elapsed >= 0 && elapsed < 0.65;

    const recoilKick = isSnapping ? Math.exp(-elapsed * 14) : 0;
    const targetRotY = MathUtils.lerp(-0.75, 1.35, p) + pointer.x * 0.25;
    const targetRotX =
      MathUtils.lerp(-0.15, 0.2, p) - pointer.y * 0.14 - 0.08 * recoilKick;
    const targetZ =
      MathUtils.lerp(-0.35, 0.45, Math.sin(p * Math.PI)) - 0.12 * recoilKick;

    const smooth = 1 - Math.exp(-delta * 6);
    groupRef.current.rotation.y = MathUtils.lerp(
      groupRef.current.rotation.y,
      targetRotY,
      smooth,
    );
    groupRef.current.rotation.x = MathUtils.lerp(
      groupRef.current.rotation.x,
      targetRotX,
      smooth,
    );
    groupRef.current.position.z = MathUtils.lerp(
      groupRef.current.position.z,
      targetZ,
      smooth,
    );

    if (lensGroupRef.current) {
      const targetLensZ = MathUtils.lerp(0.28, 0.42, p);
      lensGroupRef.current.position.z = MathUtils.lerp(
        lensGroupRef.current.position.z,
        targetLensZ,
        smooth,
      );
    }

    if (shutterBtnRef.current) {
      const press =
        isSnapping && elapsed < 0.18
          ? Math.sin((elapsed / 0.18) * Math.PI) * 0.065
          : 0;
      shutterBtnRef.current.position.y = 0.75 - press;
    }

    if (flashLightRef.current) {
      flashLightRef.current.intensity = isSnapping
        ? 16 * Math.exp(-elapsed * 11)
        : 0;
    }

    if (flashHaloRef.current && flashHaloMatRef.current) {
      if (isSnapping) {
        const haloScale = MathUtils.lerp(0.3, 1.9, Math.min(elapsed * 4.5, 1));
        flashHaloRef.current.scale.setScalar(haloScale);
        flashHaloMatRef.current.opacity = 0.9 * Math.exp(-elapsed * 10);
      } else {
        flashHaloRef.current.scale.setScalar(0.3);
        flashHaloMatRef.current.opacity = 0;
      }
    }

    if (shutterRingRef.current && shutterRingMatRef.current) {
      if (isSnapping) {
        const ringScale = MathUtils.lerp(0.65, 2.1, Math.min(elapsed * 3.5, 1));
        shutterRingRef.current.scale.setScalar(ringScale);
        shutterRingMatRef.current.opacity = 0.75 * Math.exp(-elapsed * 7);
      } else {
        shutterRingRef.current.scale.setScalar(0.65);
        shutterRingMatRef.current.opacity = 0;
      }
    }
  });

  return (
    <group ref={groupRef} rotation={[0.08, -0.5, 0]}>
      <Float speed={1.5} rotationIntensity={0.08} floatIntensity={0.22}>
        {/* Main cream camera body */}
        <RoundedBox args={[2.15, 1.28, 0.72]} radius={0.14} smoothness={6}>
          <meshStandardMaterial
            color="#FFF6EF"
            roughness={0.35}
            metalness={0.08}
          />
        </RoundedBox>

        {/* Blush leatherette grip band */}
        <RoundedBox
          args={[2.17, 0.82, 0.73]}
          radius={0.08}
          smoothness={4}
          position={[0, -0.08, 0]}
        >
          <meshStandardMaterial
            color="#F5C7D1"
            roughness={0.72}
            metalness={0.04}
          />
        </RoundedBox>

        {/* Champagne-rose top plate */}
        <RoundedBox
          args={[2.1, 0.26, 0.7]}
          radius={0.08}
          smoothness={4}
          position={[0, 0.56, 0]}
        >
          <meshStandardMaterial
            color="#E9C7BE"
            roughness={0.28}
            metalness={0.42}
          />
        </RoundedBox>

        {/* Viewfinder housing */}
        <RoundedBox
          args={[0.52, 0.28, 0.36]}
          radius={0.06}
          smoothness={4}
          position={[-0.56, 0.72, 0.04]}
        >
          <meshStandardMaterial
            color="#E9C7BE"
            roughness={0.28}
            metalness={0.42}
          />
        </RoundedBox>

        {/* Viewfinder glass window */}
        <mesh position={[-0.56, 0.72, 0.23]}>
          <boxGeometry args={[0.32, 0.16, 0.02]} />
          <meshPhysicalMaterial
            color="#D3D8EC"
            roughness={0.08}
            metalness={0.15}
            clearcoat={1}
          />
        </mesh>

        {/* Shutter release button (depresses on snap) */}
        <mesh ref={shutterBtnRef} position={[0.72, 0.75, 0.06]}>
          <cylinderGeometry args={[0.1, 0.11, 0.14, 24]} />
          <meshStandardMaterial
            color="#EE7A98"
            roughness={0.25}
            metalness={0.35}
          />
        </mesh>

        {/* Film advance dial */}
        <mesh position={[0.42, 0.73, -0.04]}>
          <cylinderGeometry args={[0.14, 0.14, 0.1, 24]} />
          <meshStandardMaterial
            color="#F3E2A6"
            roughness={0.3}
            metalness={0.45}
          />
        </mesh>

        {/* Rewind knob */}
        <mesh position={[-0.84, 0.72, -0.02]}>
          <cylinderGeometry args={[0.1, 0.1, 0.1, 24]} />
          <meshStandardMaterial
            color="#F3E2A6"
            roughness={0.3}
            metalness={0.45}
          />
        </mesh>

        {/* Flash bezel + burst halo + dynamic flash light */}
        <RoundedBox
          args={[0.3, 0.16, 0.05]}
          radius={0.03}
          smoothness={4}
          position={[0.64, 0.32, 0.36]}
        >
          <meshPhysicalMaterial
            color="#EDEFFC"
            roughness={0.1}
            metalness={0.1}
            clearcoat={1}
          />
        </RoundedBox>
        <pointLight
          ref={flashLightRef}
          position={[0.64, 0.32, 0.55]}
          color="#FFFDFB"
          intensity={0}
          distance={7}
        />
        <mesh ref={flashHaloRef} position={[0.64, 0.32, 0.42]} scale={0.3}>
          <sphereGeometry args={[0.24, 20, 20]} />
          <meshBasicMaterial
            ref={flashHaloMatRef}
            color="#FFFDFB"
            transparent
            opacity={0}
            depthWrite={false}
          />
        </mesh>

        {/* Telescopic lens assembly */}
        <group ref={lensGroupRef} position={[0.04, -0.06, 0.32]}>
          {/* Outer lens mount */}
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.08]}>
            <cylinderGeometry args={[0.56, 0.58, 0.22, 48]} />
            <meshStandardMaterial
              color="#E9C7BE"
              roughness={0.28}
              metalness={0.5}
            />
          </mesh>

          {/* Mid focus barrel */}
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.26]}>
            <cylinderGeometry args={[0.48, 0.5, 0.24, 48]} />
            <meshStandardMaterial
              color="#FFF6EF"
              roughness={0.32}
              metalness={0.2}
            />
          </mesh>

          {/* Rose gold accent ring */}
          <mesh position={[0, 0, 0.35]}>
            <torusGeometry args={[0.47, 0.024, 16, 48]} />
            <meshStandardMaterial
              color="#EE7A98"
              roughness={0.25}
              metalness={0.55}
            />
          </mesh>

          {/* Inner optical housing */}
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.38]}>
            <cylinderGeometry args={[0.41, 0.43, 0.12, 48]} />
            <meshStandardMaterial
              color="#4E3E42"
              roughness={0.45}
              metalness={0.35}
            />
          </mesh>

          {/* Glossy optical lens glass */}
          <mesh position={[0, 0, 0.42]} scale={[1, 1, 0.35]}>
            <sphereGeometry args={[0.37, 36, 24]} />
            <meshPhysicalMaterial
              color="#2A2438"
              roughness={0.05}
              metalness={0.2}
              clearcoat={1}
              clearcoatRoughness={0.04}
              reflectivity={1}
            />
          </mesh>

          {/* Subtle lavender lens reflection ring */}
          <mesh position={[0, 0, 0.45]}>
            <torusGeometry args={[0.25, 0.012, 12, 36]} />
            <meshBasicMaterial color="#D3D8EC" transparent opacity={0.45} />
          </mesh>
        </group>

        {/* Expanding shutter pulse ring in front of the lens */}
        <mesh ref={shutterRingRef} position={[0.04, -0.06, 0.85]} scale={0.65}>
          <ringGeometry args={[0.46, 0.52, 48]} />
          <meshBasicMaterial
            ref={shutterRingMatRef}
            color="#FFFDFB"
            transparent
            opacity={0}
            depthWrite={false}
          />
        </mesh>
      </Float>
    </group>
  );
}

export interface VintageCamera3DProps {
  progressRef: MutableRefObject<number>;
  snapSignalRef: MutableRefObject<number>;
  className?: string;
}

/**
 * Scroll-driven pastel 3D vintage camera stage with mechanical shutter & flash burst.
 */
export default function VintageCamera3D({
  progressRef,
  snapSignalRef,
  className,
}: VintageCamera3DProps) {
  return (
    <div className={cn("h-full w-full", className)}>
      <Canvas
        dpr={[1, 1.5]}
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
        camera={{ position: [0, 0.15, 4.4], fov: 38 }}
      >
        <ambientLight intensity={1.15} color="#FFF6EF" />
        <directionalLight
          position={[4, 6, 5]}
          intensity={1.7}
          color="#FFFDFB"
        />
        <directionalLight
          position={[-5, 2, -3]}
          intensity={1.0}
          color="#D3D8EC"
        />
        <pointLight position={[0, -2, 3]} intensity={0.75} color="#FDD4D8" />

        <CameraModel progressRef={progressRef} snapSignalRef={snapSignalRef} />

        <Sparkles
          count={26}
          scale={[5.2, 3.6, 2.6]}
          size={2.4}
          speed={0.35}
          opacity={0.55}
          color="#EE7A98"
        />
        <ContactShadows
          position={[0, -1.35, 0]}
          opacity={0.22}
          scale={5.5}
          blur={2.4}
          far={3.5}
          color="#C77688"
        />
      </Canvas>
    </div>
  );
}
