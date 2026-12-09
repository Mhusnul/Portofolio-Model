"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { cn } from "@/lib/utils";
import { StickerIcon, type StickerIconName } from "./StickerIcon";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export interface ParallaxStickerProps {
  name: StickerIconName;
  size?: number;
  /** Vertical displacement scrubbed by scroll in px (negative moves upward faster). */
  speed?: number;
  /** Resting rotation angle in degrees. */
  rotate?: number;
  /** Extra rotation degrees added over the scroll span. */
  rotateOnScroll?: number;
  /** Gentle idle floating animation. */
  float?: boolean;
  /** Duration of one idle float half-cycle in seconds. */
  floatDuration?: number;
  className?: string;
}

/**
 * Scroll-parallax and gently floating wrapper for transparent watercolor StickerIcon assets.
 */
export function ParallaxSticker({
  name,
  size = 76,
  speed = -45,
  rotate = 0,
  rotateOnScroll = 12,
  float = true,
  floatDuration = 3.2,
  className,
}: ParallaxStickerProps) {
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        if (outerRef.current) {
          gsap.fromTo(
            outerRef.current,
            { y: 0, rotation: rotate },
            {
              y: speed,
              rotation: rotate + rotateOnScroll,
              ease: "none",
              scrollTrigger: {
                trigger: outerRef.current,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            },
          );
        }

        if (float && innerRef.current) {
          gsap.to(innerRef.current, {
            y: -8,
            rotation: 2.5,
            duration: floatDuration,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          });
        }
      });
    },
    { scope: outerRef, dependencies: [speed, rotate, rotateOnScroll, float, floatDuration] },
  );

  return (
    <div
      ref={outerRef}
      aria-hidden="true"
      className={cn("pointer-events-none select-none will-change-transform", className)}
      style={{ transform: `rotate(${rotate}deg)` }}
    >
      <div ref={innerRef} className="will-change-transform">
        <StickerIcon name={name} size={size} />
      </div>
    </div>
  );
}
