"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Pastel golden-hour sky sun halo and drifting layered clouds behind the Hero right panel.
 */
export default function EveningSkyDecor() {
  const rootRef = useRef<HTMLDivElement>(null);
  const sunRef = useRef<HTMLDivElement>(null);
  const cloudBackRef = useRef<HTMLDivElement>(null);
  const cloudMidRef = useRef<HTMLDivElement>(null);
  const cloudFrontRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const trigger = rootRef.current?.closest("section") ?? rootRef.current;
        if (!trigger) return;

        if (sunRef.current) {
          gsap.fromTo(
            sunRef.current,
            { y: 0, scale: 1 },
            {
              y: 80,
              scale: 1.08,
              ease: "none",
              scrollTrigger: {
                trigger,
                start: "top top",
                end: "bottom top",
                scrub: true,
              },
            },
          );
        }

        if (cloudBackRef.current) {
          gsap.fromTo(
            cloudBackRef.current,
            { x: -24, y: 0 },
            {
              x: 42,
              y: 65,
              ease: "none",
              scrollTrigger: {
                trigger,
                start: "top top",
                end: "bottom top",
                scrub: true,
              },
            },
          );
        }

        if (cloudMidRef.current) {
          gsap.fromTo(
            cloudMidRef.current,
            { x: 24, y: 0 },
            {
              x: -48,
              y: 110,
              ease: "none",
              scrollTrigger: {
                trigger,
                start: "top top",
                end: "bottom top",
                scrub: true,
              },
            },
          );
        }

        if (cloudFrontRef.current) {
          gsap.fromTo(
            cloudFrontRef.current,
            { x: -16, y: 0 },
            {
              x: 34,
              y: 145,
              ease: "none",
              scrollTrigger: {
                trigger,
                start: "top top",
                end: "bottom top",
                scrub: true,
              },
            },
          );
        }
      });
    },
    { scope: rootRef },
  );

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Warm golden-hour evening sun glow */}
      <div
        ref={sunRef}
        className="absolute -top-24 -right-20 h-[360px] w-[360px] rounded-full opacity-75 blur-xl will-change-transform sm:h-[440px] sm:w-[440px]"
        style={{
          background:
            "radial-gradient(circle, rgba(255,245,209,0.95) 0%, rgba(253,212,216,0.58) 44%, rgba(252,236,230,0) 74%)",
        }}
      />

      {/* Far pastel sunset cloud */}
      <div
        ref={cloudBackRef}
        className="absolute top-10 -left-10 w-[340px] opacity-65 will-change-transform sm:w-[420px]"
      >
        <svg viewBox="0 0 420 150" fill="none" className="h-auto w-full">
          <path
            d="M36 118C18 118 6 105 10 89C14 75 28 68 44 71C53 45 79 28 110 31C130 14 162 12 186 27C208 14 242 18 258 40C284 36 311 51 317 75C340 73 362 86 364 104C366 113 356 118 340 118H36Z"
            fill="#FFF7F2"
            fillOpacity="0.88"
          />
        </svg>
      </div>

      {/* Mid rose-cream drifting cloud */}
      <div
        ref={cloudMidRef}
        className="absolute top-28 right-[-30px] w-[300px] opacity-70 will-change-transform sm:w-[380px]"
      >
        <svg viewBox="0 0 380 130" fill="none" className="h-auto w-full">
          <path
            d="M28 104C12 104 3 92 8 78C13 65 28 60 42 64C54 39 82 26 112 33C134 15 170 16 191 36C216 28 244 38 254 61C278 58 302 72 303 91C304 100 293 104 278 104H28Z"
            fill="#FDE7DF"
            fillOpacity="0.82"
          />
        </svg>
      </div>

      {/* Near horizon cloud mist near lower edge */}
      <div
        ref={cloudFrontRef}
        className="absolute bottom-6 left-1/2 w-[520px] -translate-x-1/2 opacity-60 will-change-transform"
      >
        <svg viewBox="0 0 520 120" fill="none" className="h-auto w-full">
          <path
            d="M24 98C10 98 4 86 12 75C20 63 39 60 56 66C74 41 112 29 148 39C176 20 222 20 250 40C282 24 328 28 352 52C384 44 424 54 438 74C458 72 476 82 476 92C476 97 466 98 452 98H24Z"
            fill="#FFFDF9"
            fillOpacity="0.72"
          />
        </svg>
      </div>
    </div>
  );
}
