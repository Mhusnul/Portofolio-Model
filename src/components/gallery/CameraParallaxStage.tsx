"use client";

import { useCallback, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import {
  CAFE_AND_STROLL_PHOTOS,
  type GalleryPhoto,
} from "@/lib/gallery-photos";
import VintageCameraLoader from "@/components/three/VintageCameraLoader";
import { ParallaxSticker } from "@/components/icons";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const LEFT_PHOTOS = CAFE_AND_STROLL_PHOTOS.slice(0, 4);
const RIGHT_PHOTOS = CAFE_AND_STROLL_PHOTOS.slice(4, 8);

const LEFT_TILTS = ["-rotate-2", "rotate-1.5", "-rotate-1", "rotate-2"];
const RIGHT_TILTS = ["rotate-2", "-rotate-1.5", "rotate-1", "-rotate-2"];

const SCROLL_MILESTONES = [0.1, 0.22, 0.34, 0.46, 0.58, 0.7, 0.82, 0.92];

function playMechanicalShutterSound() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const duration = 0.065;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    // Synthesize a crisp dual-click mechanical shutter burst
    for (let i = 0; i < bufferSize; i++) {
      const t = i / ctx.sampleRate;
      const firstClick = Math.exp(-t * 220);
      const secondClick = t > 0.024 ? Math.exp(-(t - 0.024) * 260) : 0;
      data[i] = (Math.random() * 2 - 1) * (firstClick + secondClick * 0.85);
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1800;
    filter.Q.value = 1.1;

    const gain = ctx.createGain();
    gain.gain.value = 0.16;

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start();

    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 200);
  } catch {
    // Ignore audio errors if blocked by browser policy
  }
}

function PolaroidCard({
  photo,
  tiltClass,
}: {
  photo: GalleryPhoto;
  tiltClass: string;
}) {
  const aspectClass =
    photo.aspect === "2/3" ? "aspect-[2/3]" : "aspect-[9/16]";

  return (
    <div
      className={`w-full max-w-[235px] rounded-[4px] border border-border/80 bg-[#FFFDFB] p-2.5 pb-9 shadow-lg ${tiltClass}`}
    >
      <div
        className={`relative w-full overflow-hidden rounded-[2px] bg-cream-light ${aspectClass}`}
      >
        <Image
          src={photo.src}
          alt={photo.caption}
          fill
          sizes="(max-width: 1024px) 235px, 260px"
          className="object-contain"
        />
      </div>
      <p className="mt-2.5 -mb-6 text-center font-serif text-[11px] italic text-muted-foreground">
        {photo.title}
      </p>
    </div>
  );
}

/**
 * Zero-overlap 3-lane parallax section with interactive + scroll-milestone camera snapshot effects.
 */
export default function CameraParallaxStage() {
  const runwayRef = useRef<HTMLElement>(null);
  const leftLaneRef = useRef<HTMLDivElement>(null);
  const rightLaneRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);

  const snapSignalRef = useRef(-9999);
  const lastSnapAtRef = useRef(0);
  const lastMilestoneRef = useRef(-1);
  const flashOverlayRef = useRef<HTMLDivElement>(null);
  const viewfinderRef = useRef<HTMLDivElement>(null);

  const [activeFrame, setActiveFrame] = useState(1);

  const triggerSnap = useCallback((withSound: boolean) => {
    const now = performance.now();
    if (!withSound && now - lastSnapAtRef.current < 450) {
      return;
    }
    lastSnapAtRef.current = now;
    snapSignalRef.current = now;

    if (withSound) {
      playMechanicalShutterSound();
    }

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    if (flashOverlayRef.current) {
      gsap.fromTo(
        flashOverlayRef.current,
        { opacity: 0.62 },
        { opacity: 0, duration: 0.36, ease: "power2.out", overwrite: true },
      );
    }

    if (viewfinderRef.current) {
      gsap.killTweensOf(viewfinderRef.current);
      gsap
        .timeline()
        .to(viewfinderRef.current, {
          scale: 0.94,
          duration: 0.08,
          ease: "power2.out",
        })
        .to(viewfinderRef.current, {
          scale: 1,
          duration: 0.24,
          ease: "back.out(2)",
        });
    }
  }, []);

  const handleManualSnap = useCallback(() => {
    setActiveFrame((prev) => (prev % CAFE_AND_STROLL_PHOTOS.length) + 1);
    triggerSnap(true);
  }, [triggerSnap]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        if (!runwayRef.current) return;

        ScrollTrigger.create({
          trigger: runwayRef.current,
          start: "top center",
          end: "bottom center",
          scrub: 0.6,
          onUpdate: (self) => {
            const p = self.progress;
            progressRef.current = p;

            let milestoneIdx = -1;
            for (let i = SCROLL_MILESTONES.length - 1; i >= 0; i--) {
              if (p >= SCROLL_MILESTONES[i]) {
                milestoneIdx = i;
                break;
              }
            }

            if (milestoneIdx !== -1 && milestoneIdx !== lastMilestoneRef.current) {
              lastMilestoneRef.current = milestoneIdx;
              setActiveFrame(milestoneIdx + 1);
              triggerSnap(false);
            }
          },
        });

        if (leftLaneRef.current) {
          gsap.fromTo(
            leftLaneRef.current,
            { y: 72 },
            {
              y: -72,
              ease: "none",
              scrollTrigger: {
                trigger: runwayRef.current,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            },
          );
        }

        if (rightLaneRef.current) {
          gsap.fromTo(
            rightLaneRef.current,
            { y: 112 },
            {
              y: -112,
              ease: "none",
              scrollTrigger: {
                trigger: runwayRef.current,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            },
          );
        }
      });
    },
    { scope: runwayRef, dependencies: [triggerSnap] },
  );

  return (
    <section
      ref={runwayRef}
      aria-label="In Focus"
      className="relative w-full bg-gradient-to-b from-[#FAE5E0] via-[#FDF4ED] to-[#FCE9DD] py-24 sm:py-28"
    >
      {/* Header in normal flow with stickers strictly outside the text box */}
      <div className="relative mx-auto max-w-5xl px-6 text-center">
        <ParallaxSticker
          name="envelope"
          size={62}
          speed={-35}
          rotate={-10}
          rotateOnScroll={12}
          className="absolute top-1/2 left-4 hidden -translate-y-1/2 lg:block"
        />
        <ParallaxSticker
          name="bow"
          size={72}
          speed={-40}
          rotate={12}
          rotateOnScroll={-12}
          className="absolute top-1/2 right-4 hidden -translate-y-1/2 lg:block"
        />

        <div className="mx-auto max-w-xl">
          <span className="text-[11px] font-semibold tracking-[0.26em] text-muted-foreground uppercase">
            Chapter 03 • Everyday Polaroids
          </span>
          <h2 className="mt-2 font-serif text-3xl font-medium text-rose-heading sm:text-4xl">
            Moments caught between light &amp; stillness
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Quiet tables, warm corners, and sunlit walks kept on film.
          </p>
        </div>
      </div>

      {/* Scroll runway: sticky center 3D camera + left & right staggered Polaroid lanes */}
      <div className="relative mx-auto mt-10 max-w-7xl px-6">
        {/* Sticky 3D Vintage Camera + Flash + Interactive Viewfinder HUD */}
        <div className="pointer-events-none relative flex h-[400px] w-full items-center justify-center overflow-hidden lg:sticky lg:top-0 lg:z-10 lg:h-screen">
          {/* Warm-white camera flash burst overlay */}
          <div
            ref={flashOverlayRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-30 opacity-0"
            style={{
              background:
                "radial-gradient(circle at center, rgba(255,253,251,0.98) 0%, rgba(253,244,237,0.8) 45%, rgba(250,229,224,0) 80%)",
            }}
          />

          {/* Interactive 3D Camera stage + Viewfinder corner brackets */}
          <button
            type="button"
            onClick={handleManualSnap}
            aria-label="Snap camera shutter"
            className="pointer-events-auto group relative flex flex-col items-center focus:outline-none"
          >
            <div
              ref={viewfinderRef}
              className="relative h-[300px] w-[300px] will-change-transform sm:h-[360px] sm:w-[400px] lg:h-[420px] lg:w-[440px]"
            >
              {/* Viewfinder 4-corner focus brackets */}
              <span className="pointer-events-none absolute top-4 left-4 h-5 w-5 border-t-2 border-l-2 border-rose-heading/45 transition-colors group-hover:border-rose-cta" />
              <span className="pointer-events-none absolute top-4 right-4 h-5 w-5 border-t-2 border-r-2 border-rose-heading/45 transition-colors group-hover:border-rose-cta" />
              <span className="pointer-events-none absolute bottom-4 left-4 h-5 w-5 border-b-2 border-l-2 border-rose-heading/45 transition-colors group-hover:border-rose-cta" />
              <span className="pointer-events-none absolute right-4 bottom-4 h-5 w-5 border-r-2 border-b-2 border-rose-heading/45 transition-colors group-hover:border-rose-cta" />

              <VintageCameraLoader
                progressRef={progressRef}
                snapSignalRef={snapSignalRef}
              />
            </div>

            {/* Minimal camera viewfinder readout */}
            <div className="mt-1 flex items-center gap-3 rounded-full border border-border/80 bg-cream-light/90 px-4 py-1.5 text-[10px] font-medium tracking-[0.18em] text-muted-foreground uppercase shadow-xs transition-colors group-hover:border-rose-cta/60">
              <span className="h-1.5 w-1.5 rounded-full bg-rose-cta" />
              <span className="font-mono">
                1/250 • f/2.0 • EXP {String(activeFrame).padStart(2, "0")}/
                {String(CAFE_AND_STROLL_PHOTOS.length).padStart(2, "0")}
              </span>
              <span className="hidden text-rose-heading sm:inline">
                • Tap to snap
              </span>
            </div>
          </button>
        </div>

        {/* 3-Lane grid: Left Polaroids | Clear Center Camera Spacer | Right Polaroids */}
        <div className="pointer-events-none relative z-20 mt-8 grid grid-cols-1 items-start gap-10 pb-16 sm:grid-cols-2 lg:-mt-[85vh] lg:grid-cols-[240px_1fr_240px] lg:gap-x-8 lg:pb-28 xl:grid-cols-[260px_1fr_260px]">
          <div
            ref={leftLaneRef}
            className="pointer-events-auto flex flex-col items-center gap-10 will-change-transform lg:gap-32"
          >
            {LEFT_PHOTOS.map((photo, idx) => (
              <PolaroidCard
                key={photo.id}
                photo={photo}
                tiltClass={LEFT_TILTS[idx % LEFT_TILTS.length]}
              />
            ))}
          </div>

          <div className="hidden lg:block" aria-hidden="true" />

          <div
            ref={rightLaneRef}
            className="pointer-events-auto flex flex-col items-center gap-10 will-change-transform lg:gap-32 lg:pt-36"
          >
            {RIGHT_PHOTOS.map((photo, idx) => (
              <PolaroidCard
                key={photo.id}
                photo={photo}
                tiltClass={RIGHT_TILTS[idx % RIGHT_TILTS.length]}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Bottom outer corner stickers in whitespace */}
      <ParallaxSticker
        name="hearts"
        size={60}
        speed={-45}
        rotate={-8}
        rotateOnScroll={12}
        className="absolute bottom-10 left-8 hidden xl:block"
      />
      <ParallaxSticker
        name="shell"
        size={62}
        speed={-50}
        rotate={8}
        rotateOnScroll={-12}
        className="absolute right-8 bottom-10 hidden xl:block"
      />
    </section>
  );
}
