"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import DepthCard from "@/components/react-bits/depth-card";
import {
  BLUSH_COURTYARD_PHOTOS,
  type GalleryPhoto,
} from "@/lib/gallery-photos";

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface ParallaxGalleryProps {
  photos?: GalleryPhoto[];
}

const COLUMN_PARALLAX = [
  { offsetClass: "lg:pt-0", fromY: 135, toY: -155 },
  { offsetClass: "lg:pt-16", fromY: -105, toY: 135 },
  { offsetClass: "lg:pt-6", fromY: 165, toY: -175 },
];

/**
 * Full-bleed multi-column gallery fitting the section width with contrasting scroll parallax.
 */
export default function ParallaxGallery({
  photos = BLUSH_COURTYARD_PHOTOS,
}: ParallaxGalleryProps) {
  const sectionRef = useRef<HTMLDivElement>(null);

  const columns = COLUMN_PARALLAX.map((col, colIdx) => ({
    ...col,
    items: photos.filter((_, idx) => idx % 3 === colIdx),
  }));

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const cols = gsap.utils.toArray<HTMLElement>("[data-parallax-col]");
        cols.forEach((col) => {
          const fromY = Number(col.dataset.fromY ?? 0);
          const toY = Number(col.dataset.toY ?? 0);
          gsap.fromTo(
            col,
            { y: fromY },
            {
              y: toY,
              ease: "none",
              scrollTrigger: {
                trigger: sectionRef.current,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            },
          );
        });
      });
    },
    { scope: sectionRef },
  );

  return (
    <div
      ref={sectionRef}
      className="mx-auto mt-14 grid w-full max-w-7xl grid-cols-1 gap-6 py-12 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8"
    >
      {columns.map((column, colIdx) => (
        <div
          key={colIdx}
          data-parallax-col
          data-from-y={column.fromY}
          data-to-y={column.toY}
          className={`flex flex-col gap-6 will-change-transform lg:gap-8 ${column.offsetClass}`}
        >
          {column.items.map((item) => (
            <DepthCard
              key={item.id}
              image={item.src}
              title={item.title}
              description={item.caption}
              width="100%"
              height="auto"
              imageFit="cover"
              imageScale={1.04}
              maxRotation={10}
              maxTranslation={10}
              borderRadius="20px"
              className="aspect-[9/16] w-full"
            />
          ))}
        </div>
      ))}
    </div>
  );
}
