"use client";

import { useEffect, useRef } from "react";

type PetalKind = "petal" | "blossom" | "mote";

interface PetalSeed {
  id: number;
  kind: PetalKind;
  xPct: number;
  baseYOffset: number;
  size: number;
  speed: number;
  driftAmp: number;
  driftFreq: number;
  fallRate: number;
  baseRotate: number;
  spinRate: number;
  phase: number;
  color: string;
  opacity: number;
}

const PETAL_SEEDS: readonly PetalSeed[] = [
  { id: 1, kind: "petal", xPct: 5, baseYOffset: 80, size: 20, speed: 0.34, driftAmp: 22, driftFreq: 0.65, fallRate: 26, baseRotate: -18, spinRate: 18, phase: 0.2, color: "#F7B6C7", opacity: 0.85 },
  { id: 2, kind: "blossom", xPct: 93, baseYOffset: 140, size: 22, speed: 0.55, driftAmp: 28, driftFreq: 0.55, fallRate: 34, baseRotate: 12, spinRate: -14, phase: 1.1, color: "#FDD4D8", opacity: 0.88 },
  { id: 3, kind: "mote", xPct: 14, baseYOffset: 260, size: 10, speed: 0.18, driftAmp: 14, driftFreq: 0.45, fallRate: 16, baseRotate: 0, spinRate: 0, phase: 2.4, color: "#F5DDA0", opacity: 0.72 },
  { id: 4, kind: "petal", xPct: 86, baseYOffset: 340, size: 17, speed: 0.34, driftAmp: 24, driftFreq: 0.7, fallRate: 29, baseRotate: 25, spinRate: 22, phase: 3.1, color: "#EE7A98", opacity: 0.68 },
  { id: 5, kind: "petal", xPct: 9, baseYOffset: 460, size: 19, speed: 0.55, driftAmp: 26, driftFreq: 0.6, fallRate: 36, baseRotate: -30, spinRate: -20, phase: 0.8, color: "#FAD2D8", opacity: 0.82 },
  { id: 6, kind: "mote", xPct: 90, baseYOffset: 520, size: 12, speed: 0.18, driftAmp: 16, driftFreq: 0.5, fallRate: 18, baseRotate: 0, spinRate: 0, phase: 4.2, color: "#F9E7B2", opacity: 0.75 },
  { id: 7, kind: "blossom", xPct: 4, baseYOffset: 620, size: 24, speed: 0.34, driftAmp: 20, driftFreq: 0.5, fallRate: 24, baseRotate: 8, spinRate: 15, phase: 1.9, color: "#F7C8D4", opacity: 0.85 },
  { id: 8, kind: "petal", xPct: 95, baseYOffset: 700, size: 18, speed: 0.55, driftAmp: 30, driftFreq: 0.72, fallRate: 38, baseRotate: 40, spinRate: -24, phase: 2.8, color: "#D3D8EC", opacity: 0.78 },
  { id: 9, kind: "mote", xPct: 24, baseYOffset: 190, size: 9, speed: 0.18, driftAmp: 12, driftFreq: 0.42, fallRate: 15, baseRotate: 0, spinRate: 0, phase: 5.0, color: "#F3E2A6", opacity: 0.65 },
  { id: 10, kind: "petal", xPct: 81, baseYOffset: 790, size: 16, speed: 0.34, driftAmp: 20, driftFreq: 0.66, fallRate: 27, baseRotate: -12, spinRate: 19, phase: 3.7, color: "#F7B6C7", opacity: 0.76 },
  { id: 11, kind: "blossom", xPct: 12, baseYOffset: 860, size: 20, speed: 0.55, driftAmp: 25, driftFreq: 0.58, fallRate: 35, baseRotate: 18, spinRate: -16, phase: 0.5, color: "#FFF0D6", opacity: 0.82 },
  { id: 12, kind: "mote", xPct: 77, baseYOffset: 300, size: 11, speed: 0.18, driftAmp: 15, driftFreq: 0.48, fallRate: 17, baseRotate: 0, spinRate: 0, phase: 1.5, color: "#F5DDA0", opacity: 0.7 },
  { id: 13, kind: "petal", xPct: 6, baseYOffset: 940, size: 18, speed: 0.34, driftAmp: 22, driftFreq: 0.62, fallRate: 25, baseRotate: 32, spinRate: 21, phase: 4.5, color: "#FADCE2", opacity: 0.84 },
  { id: 14, kind: "petal", xPct: 88, baseYOffset: 980, size: 21, speed: 0.55, driftAmp: 28, driftFreq: 0.68, fallRate: 33, baseRotate: -24, spinRate: -18, phase: 2.1, color: "#F4A9BC", opacity: 0.78 },
  { id: 15, kind: "mote", xPct: 16, baseYOffset: 540, size: 8, speed: 0.18, driftAmp: 12, driftFreq: 0.4, fallRate: 14, baseRotate: 0, spinRate: 0, phase: 3.9, color: "#F9E7B2", opacity: 0.68 },
  { id: 16, kind: "blossom", xPct: 92, baseYOffset: 420, size: 19, speed: 0.34, driftAmp: 19, driftFreq: 0.54, fallRate: 26, baseRotate: -8, spinRate: 16, phase: 5.4, color: "#FDD4D8", opacity: 0.82 },
  { id: 17, kind: "petal", xPct: 3, baseYOffset: 360, size: 16, speed: 0.55, driftAmp: 24, driftFreq: 0.7, fallRate: 32, baseRotate: 14, spinRate: 20, phase: 1.4, color: "#E6C6DF", opacity: 0.74 },
  { id: 18, kind: "mote", xPct: 96, baseYOffset: 620, size: 10, speed: 0.18, driftAmp: 14, driftFreq: 0.44, fallRate: 16, baseRotate: 0, spinRate: 0, phase: 2.6, color: "#F5DDA0", opacity: 0.72 },
];

function PetalSvg({ kind, color, size }: { kind: PetalKind; color: string; size: number }) {
  if (kind === "mote") {
    return (
      <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <circle cx="8" cy="8" r="6" fill={color} fillOpacity="0.85" />
        <circle cx="8" cy="8" r="3" fill="#FFFDFB" fillOpacity="0.9" />
      </svg>
    );
  }

  if (kind === "blossom") {
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <ellipse cx="16" cy="7.5" rx="4.4" ry="6.2" fill={color} />
        <ellipse cx="24" cy="13.5" rx="4.4" ry="6.2" transform="rotate(72 24 13.5)" fill={color} />
        <ellipse cx="21" cy="23" rx="4.4" ry="6.2" transform="rotate(144 21 23)" fill={color} />
        <ellipse cx="11" cy="23" rx="4.4" ry="6.2" transform="rotate(-144 11 23)" fill={color} />
        <ellipse cx="8" cy="13.5" rx="4.4" ry="6.2" transform="rotate(-72 8 13.5)" fill={color} />
        <circle cx="16" cy="16" r="3.2" fill="#F3E2A6" />
      </svg>
    );
  }

  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 2C16.5 5.2 19.5 10.4 18.2 15.6C17.1 19.7 13.6 22 10.6 21.3C7.2 20.5 5 16.5 6.3 11.4C7.3 7.5 9.6 4.2 12 2Z"
        fill={color}
      />
      <path
        d="M12 4.5C12.8 9.2 12.2 14.2 10.8 19.2"
        stroke="#FFF6EF"
        strokeOpacity="0.55"
        strokeWidth="1"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Fixed viewport atmospheric parallax layer of falling pastel petals and golden dust motes.
 */
export default function FallingPetalsOverlay() {
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReducedMotion) return;

    let rafId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const t = (now - startTime) / 1000;
      const scrollY = window.scrollY;
      const span = window.innerHeight + 160;

      for (let i = 0; i < PETAL_SEEDS.length; i++) {
        const el = itemRefs.current[i];
        if (!el) continue;
        const s = PETAL_SEEDS[i];

        const rawY = s.baseYOffset + t * s.fallRate + scrollY * s.speed;
        const wrappedY = ((rawY % span) + span) % span - 80;
        const driftX = Math.sin(t * s.driftFreq + s.phase) * s.driftAmp;
        const rot =
          s.baseRotate +
          Math.sin(t * 0.9 + s.phase) * 16 +
          (scrollY * 0.04 * (s.spinRate >= 0 ? 1 : -1));

        el.style.transform = `translate3d(${driftX.toFixed(1)}px, ${wrappedY.toFixed(1)}px, 0) rotate(${rot.toFixed(1)}deg)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
    >
      {PETAL_SEEDS.map((seed, index) => (
        <div
          key={seed.id}
          ref={(el) => {
            itemRefs.current[index] = el;
          }}
          style={{
            left: `${seed.xPct}%`,
            top: 0,
            opacity: seed.opacity,
            transform: `translate3d(0px, ${seed.baseYOffset % 720}px, 0) rotate(${seed.baseRotate}deg)`,
          }}
          className="absolute will-change-transform drop-shadow-[0_2px_6px_rgba(199,118,136,0.18)]"
        >
          <PetalSvg kind={seed.kind} color={seed.color} size={seed.size} />
        </div>
      ))}
    </div>
  );
}
