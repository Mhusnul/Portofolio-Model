"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowUp } from "lucide-react";
import { ParallaxSticker } from "@/components/icons";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const QUIET_MOODS = ["SOFT LIGHT", "BLUSH", "IN BLOOM", "STILLNESS", "KEEPSAKES"];

const MID_WILDFLOWERS = [
  { x: 65, y: 122, color: "#FDD4D8", r: 4.5 },
  { x: 135, y: 108, color: "#F3E2A6", r: 4 },
  { x: 215, y: 128, color: "#FFF8EE", r: 5 },
  { x: 305, y: 102, color: "#D3D8EC", r: 4.2 },
  { x: 390, y: 118, color: "#F9B8C6", r: 4.8 },
  { x: 485, y: 94, color: "#F3E2A6", r: 4.2 },
  { x: 560, y: 120, color: "#FFF8EE", r: 4.5 },
  { x: 655, y: 106, color: "#FDD4D8", r: 5 },
  { x: 745, y: 124, color: "#D3D8EC", r: 4 },
  { x: 830, y: 98, color: "#F3E2A6", r: 4.6 },
  { x: 920, y: 115, color: "#F9B8C6", r: 4.5 },
  { x: 1015, y: 104, color: "#FFF8EE", r: 5 },
  { x: 1105, y: 122, color: "#FDD4D8", r: 4.2 },
  { x: 1190, y: 96, color: "#F3E2A6", r: 4.5 },
  { x: 1285, y: 116, color: "#D3D8EC", r: 4.5 },
  { x: 1375, y: 106, color: "#FFF8EE", r: 4.8 },
];

const NEAR_COSMOS = [
  { x: 88, y: 146, scale: 1.0, petal: "#FAD2DA", center: "#F3E2A6" },
  { x: 210, y: 162, scale: 0.85, petal: "#FFF8EE", center: "#F4C97A" },
  { x: 350, y: 136, scale: 1.05, petal: "#F6B4C4", center: "#F3E2A6" },
  { x: 495, y: 158, scale: 0.9, petal: "#FFF8EE", center: "#F4C97A" },
  { x: 640, y: 144, scale: 1.0, petal: "#FAD2DA", center: "#F3E2A6" },
  { x: 790, y: 166, scale: 0.88, petal: "#D3D8EC", center: "#F4C97A" },
  { x: 930, y: 134, scale: 1.08, petal: "#F6B4C4", center: "#F3E2A6" },
  { x: 1085, y: 156, scale: 0.92, petal: "#FFF8EE", center: "#F4C97A" },
  { x: 1225, y: 142, scale: 1.02, petal: "#FAD2DA", center: "#F3E2A6" },
  { x: 1365, y: 158, scale: 0.88, petal: "#FFF8EE", center: "#F4C97A" },
];

const GRASS_TUFTS = [
  40, 95, 155, 220, 290, 360, 435, 510, 590, 670, 750, 830, 910, 985, 1065,
  1145, 1225, 1300, 1380,
];

/**
 * Full-bleed multi-layer parallax golden-hour sky & wildflower meadow finale.
 */
export default function SunsetMeadowFinale() {
  const footerRef = useRef<HTMLElement>(null);
  const sunRef = useRef<HTMLDivElement>(null);
  const cloudBackRef = useRef<HTMLDivElement>(null);
  const cloudFrontRef = useRef<HTMLDivElement>(null);
  const farHillsRef = useRef<HTMLDivElement>(null);
  const midPastureRef = useRef<HTMLDivElement>(null);
  const nearMeadowRef = useRef<HTMLDivElement>(null);
  const foregroundGrassRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const trigger = footerRef.current;
        if (!trigger) return;

        const scrubTrigger = {
          trigger,
          start: "top bottom",
          end: "bottom bottom",
          scrub: true,
        };

        if (sunRef.current) {
          gsap.fromTo(
            sunRef.current,
            { y: 130, scale: 0.92 },
            { y: -10, scale: 1.06, ease: "none", scrollTrigger: scrubTrigger },
          );
        }

        if (cloudBackRef.current) {
          gsap.fromTo(
            cloudBackRef.current,
            { x: -55, y: 80 },
            { x: 35, y: -15, ease: "none", scrollTrigger: scrubTrigger },
          );
        }

        if (cloudFrontRef.current) {
          gsap.fromTo(
            cloudFrontRef.current,
            { x: 50, y: 95 },
            { x: -35, y: -10, ease: "none", scrollTrigger: scrubTrigger },
          );
        }

        if (farHillsRef.current) {
          gsap.fromTo(
            farHillsRef.current,
            { y: 110 },
            { y: 0, ease: "none", scrollTrigger: scrubTrigger },
          );
        }

        if (midPastureRef.current) {
          gsap.fromTo(
            midPastureRef.current,
            { y: 165 },
            { y: 0, ease: "none", scrollTrigger: scrubTrigger },
          );
        }

        if (nearMeadowRef.current) {
          gsap.fromTo(
            nearMeadowRef.current,
            { y: 220 },
            { y: 0, ease: "none", scrollTrigger: scrubTrigger },
          );
        }

        if (foregroundGrassRef.current) {
          gsap.fromTo(
            foregroundGrassRef.current,
            { y: 270 },
            { y: 0, ease: "none", scrollTrigger: scrubTrigger },
          );
        }
      });
    },
    { scope: footerRef },
  );

  return (
    <footer
      ref={footerRef}
      aria-label="Golden hour meadow closing"
      className="relative flex h-screen min-h-[680px] w-full flex-col justify-center overflow-hidden bg-gradient-to-b from-[#F5DFDF] via-[#FADBC8] to-[#F5E0A8] pt-10 pb-[210px] sm:pb-[250px]"
    >
      {/* Layer 1: Glowing golden evening sun + soft beams */}
      <div
        ref={sunRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-[14%] left-1/2 h-[420px] w-[420px] -translate-x-1/2 will-change-transform sm:h-[520px] sm:w-[520px]"
      >
        <div
          className="h-full w-full rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(255,249,220,0.98) 0%, rgba(250,223,161,0.78) 32%, rgba(253,212,216,0.38) 58%, rgba(250,219,200,0) 76%)",
          }}
        />
      </div>

      {/* Layer 2a: Far rose-gold clouds */}
      <div
        ref={cloudBackRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-14 left-0 w-full opacity-70 will-change-transform"
      >
        <svg viewBox="0 0 1440 200" fill="none" className="h-auto w-full">
          <path
            d="M80 140C52 140 34 122 44 102C54 83 78 76 102 82C118 50 158 34 198 42C228 20 274 22 300 48C332 38 370 54 382 82C412 80 438 98 440 120C442 134 426 140 404 140H80Z"
            fill="#FFF6EF"
            fillOpacity="0.82"
          />
          <path
            d="M960 156C932 156 914 138 924 118C934 100 960 94 984 100C1004 66 1046 50 1088 58C1120 34 1170 36 1198 64C1232 52 1272 70 1284 98C1316 96 1346 114 1348 136C1350 150 1334 156 1310 156H960Z"
            fill="#FDE7DF"
            fillOpacity="0.78"
          />
        </svg>
      </div>

      {/* Layer 2b: Closer cream evening clouds */}
      <div
        ref={cloudFrontRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-32 left-0 w-full opacity-65 will-change-transform"
      >
        <svg viewBox="0 0 1440 180" fill="none" className="h-auto w-full">
          <path
            d="M520 128C496 128 482 114 490 98C498 84 518 78 538 84C554 58 588 46 620 52C646 34 684 36 706 58C734 48 764 62 774 84C800 82 822 96 824 114C825 124 812 128 794 128H520Z"
            fill="#FFFDF9"
            fillOpacity="0.68"
          />
        </svg>
      </div>

      {/* Subtle watercolor sky stickers on upper corners */}
      <ParallaxSticker
        name="butterfly"
        size={64}
        speed={-28}
        rotate={-10}
        rotateOnScroll={12}
        className="pointer-events-none absolute top-14 left-10 z-20 hidden opacity-90 md:block"
      />
      <ParallaxSticker
        name="blossom"
        size={62}
        speed={-24}
        rotate={12}
        rotateOnScroll={-12}
        className="pointer-events-none absolute top-16 right-10 z-20 hidden opacity-90 md:block"
      />

      {/* Editorial Closing Signature sitting clearly in open golden sky */}
      <div className="relative z-20 mx-auto flex max-w-2xl flex-col items-center px-6 text-center">
        <span className="text-[11px] font-semibold tracking-[0.26em] text-[#7D6068] uppercase">
          Golden Hour • Where the Sky Meets the Meadow
        </span>

        <h2 className="mt-3 font-serif text-3xl leading-tight font-medium text-rose-heading drop-shadow-[0_1px_12px_rgba(255,249,235,0.85)] sm:text-5xl">
          Until the evening light fades
        </h2>

        <p className="mt-3 text-xs font-semibold tracking-[0.22em] text-foreground/80 uppercase">
          Sin Sin Salsabilla • Visual Diary • 2026
        </p>

        <div className="mt-5 flex max-w-xl flex-wrap items-center justify-center gap-x-6 gap-y-2">
          {QUIET_MOODS.map((word) => (
            <span
              key={word}
              className="font-serif text-sm tracking-[0.16em] text-rose-heading italic"
            >
              {word}
            </span>
          ))}
        </div>

        <a
          href="#top"
          className="mt-6 inline-flex items-center gap-2 rounded-full border border-rose-heading/25 bg-cream-light/90 px-5 py-2 text-[11px] font-semibold tracking-[0.18em] text-foreground uppercase shadow-xs backdrop-blur-xs transition-transform hover:-translate-y-0.5 hover:border-rose-cta"
        >
          Back to Top
          <ArrowUp className="h-3.5 w-3.5 text-rose-cta" strokeWidth={2} />
        </a>
      </div>

      {/* Layer 3: Far lavender-rose horizon hills */}
      <div
        ref={farHillsRef}
        aria-hidden="true"
        className="pointer-events-none absolute right-0 bottom-0 left-0 z-10 w-full will-change-transform"
      >
        <svg
          viewBox="0 0 1440 340"
          preserveAspectRatio="none"
          className="block h-[240px] w-full sm:h-[300px]"
        >
          <defs>
            <linearGradient id="farHillGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#CBB9CB" />
              <stop offset="100%" stopColor="#B9BEAE" />
            </linearGradient>
          </defs>
          <path
            d="M0 155C180 85 360 72 560 120C780 172 1000 78 1220 96C1320 104 1390 124 1440 140V340H0V155Z"
            fill="url(#farHillGrad)"
          />
        </svg>
      </div>

      {/* Layer 4: Midground rolling golden-sage pasture with wildflower dots */}
      <div
        ref={midPastureRef}
        aria-hidden="true"
        className="pointer-events-none absolute right-0 bottom-0 left-0 z-10 w-full will-change-transform"
      >
        <svg
          viewBox="0 0 1440 280"
          preserveAspectRatio="none"
          className="block h-[200px] w-full sm:h-[255px]"
        >
          <defs>
            <linearGradient id="midPastureGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#A9C093" />
              <stop offset="100%" stopColor="#8AA778" />
            </linearGradient>
          </defs>
          <path
            d="M0 112C210 52 440 94 690 128C930 160 1180 68 1440 105V280H0V112Z"
            fill="url(#midPastureGrad)"
          />
          {MID_WILDFLOWERS.map((f, idx) => (
            <circle
              key={idx}
              cx={f.x}
              cy={f.y + 38}
              r={f.r}
              fill={f.color}
              fillOpacity="0.92"
            />
          ))}
        </svg>
      </div>

      {/* Layer 5: Near sunset meadow slope with blooming cosmos & daisies */}
      <div
        ref={nearMeadowRef}
        aria-hidden="true"
        className="pointer-events-none absolute right-0 bottom-0 left-0 z-10 w-full will-change-transform"
      >
        <svg
          viewBox="0 0 1440 240"
          preserveAspectRatio="none"
          className="block h-[165px] w-full sm:h-[215px]"
        >
          <defs>
            <linearGradient id="nearMeadowGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#789867" />
              <stop offset="100%" stopColor="#5E7F54" />
            </linearGradient>
          </defs>
          <path
            d="M0 95C260 148 520 56 820 88C1090 116 1280 70 1440 92V240H0V95Z"
            fill="url(#nearMeadowGrad)"
          />
          {NEAR_COSMOS.map((flower, idx) => (
            <g
              key={idx}
              transform={`translate(${flower.x}, ${flower.y}) scale(${flower.scale})`}
            >
              <path
                d="M0 4C-1 18 1 32 0 44"
                stroke="#4B6745"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <ellipse cx="0" cy="-7" rx="3.4" ry="5.5" fill={flower.petal} />
              <ellipse
                cx="6.8"
                cy="-2"
                rx="3.4"
                ry="5.5"
                transform="rotate(72 6.8 -2)"
                fill={flower.petal}
              />
              <ellipse
                cx="4.2"
                cy="6"
                rx="3.4"
                ry="5.5"
                transform="rotate(144 4.2 6)"
                fill={flower.petal}
              />
              <ellipse
                cx="-4.2"
                cy="6"
                rx="3.4"
                ry="5.5"
                transform="rotate(-144 -4.2 6)"
                fill={flower.petal}
              />
              <ellipse
                cx="-6.8"
                cy="-2"
                rx="3.4"
                ry="5.5"
                transform="rotate(-72 -6.8 -2)"
                fill={flower.petal}
              />
              <circle cx="0" cy="0" r="3" fill={flower.center} />
            </g>
          ))}
        </svg>
      </div>

      {/* Layer 6: Foreground swaying tall grass blades & wildflower silhouettes */}
      <div
        ref={foregroundGrassRef}
        aria-hidden="true"
        className="pointer-events-none absolute right-0 -bottom-2 left-0 z-20 w-full will-change-transform"
      >
        <svg
          viewBox="0 0 1440 160"
          preserveAspectRatio="none"
          className="animate-meadow-sway block h-[105px] w-full sm:h-[135px]"
        >
          <path
            d="M0 132C280 112 620 128 960 115C1190 106 1340 118 1440 110V160H0V132Z"
            fill="#3E563B"
          />
          {GRASS_TUFTS.map((x, i) => (
            <g key={x} fill="#4B6745">
              <path
                d={`M${x} 145 Q${x - 12} ${70 + (i % 3) * 10} ${x - 24} ${32 + (i % 4) * 8} Q${x - 6} ${75 + (i % 3) * 10} ${x + 5} 145 Z`}
              />
              <path
                d={`M${x + 10} 145 Q${x + 14} ${62 + (i % 2) * 12} ${x + 26} ${26 + (i % 3) * 10} Q${x + 20} ${74 + (i % 2) * 10} ${x + 16} 145 Z`}
              />
              <path
                d={`M${x + 22} 145 Q${x + 22} ${82 + (i % 4) * 6} ${x + 16} ${44 + (i % 3) * 8} Q${x + 27} ${82 + (i % 4) * 6} ${x + 28} 145 Z`}
              />
              {i % 2 === 0 && (
                <circle
                  cx={x + 26}
                  cy={25 + (i % 3) * 10}
                  r="4.2"
                  fill={i % 4 === 0 ? "#F3E2A6" : "#FAD2DA"}
                />
              )}
            </g>
          ))}
        </svg>
      </div>
    </footer>
  );
}
