"use client";

import { useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { HERO_PHOTO } from "@/lib/gallery-photos";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Full-bleed hero photograph filling the split hero panel with smooth vertical scroll parallax.
 */
export default function HeroParallaxPhoto() {
  const containerRef = useRef<HTMLDivElement>(null);
  const imageWrapRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        if (!imageWrapRef.current || !containerRef.current) return;
        gsap.fromTo(
          imageWrapRef.current,
          { yPercent: -2, scale: 1.18 },
          {
            yPercent: 4,
            scale: 1.1,
            ease: "none",
            scrollTrigger: {
              trigger: containerRef.current,
              start: "top top",
              end: "bottom top",
              scrub: true,
            },
          },
        );
      });
    },
    { scope: containerRef },
  );

  return (
    <div
      ref={containerRef}
      className="relative h-full min-h-[540px] w-full overflow-hidden lg:min-h-screen"
    >
      <div
        ref={imageWrapRef}
        className="absolute inset-0 origin-[center_58%] will-change-transform"
      >
        <Image
          src={HERO_PHOTO.src}
          alt={HERO_PHOTO.caption}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover object-[center_64%]"
        />
      </div>
    </div>
  );
}
