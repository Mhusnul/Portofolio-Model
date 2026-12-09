"use client";

import { FLOWER_PHOTOS } from "@/lib/gallery-photos";
import { Gallery8, type Gallery8Photo } from "@/components/react-bits/gallery-8";
import { ParallaxSticker } from "@/components/icons";

const BLOOM_CATEGORIES = ["All", "Bouquet", "Sunlit", "Petals"] as const;

const BLOOM_SPECS: Array<{
  id: string;
  category: Exclude<(typeof BLOOM_CATEGORIES)[number], "All">;
  ratio: number;
  mood: string;
  objectPosition: string;
}> = [
  {
    id: "img-8626",
    category: "Bouquet",
    ratio: 3 / 4,
    mood: "Soft Light",
    objectPosition: "center 82%",
  },
  {
    id: "img-8633",
    category: "Sunlit",
    ratio: 5 / 7,
    mood: "Golden Sun",
    objectPosition: "center 82%",
  },
  {
    id: "img-8635",
    category: "Petals",
    ratio: 4 / 5,
    mood: "Daylight Profile",
    objectPosition: "center 82%",
  },
  {
    id: "img-8639",
    category: "Bouquet",
    ratio: 4 / 5,
    mood: "Warm Smile",
    objectPosition: "center 82%",
  },
  {
    id: "img-8634",
    category: "Sunlit",
    ratio: 3 / 4,
    mood: "Gentle Wind",
    objectPosition: "center 82%",
  },
  {
    id: "img-8656",
    category: "Petals",
    ratio: 5 / 7,
    mood: "Pastel Glow",
    objectPosition: "center 82%",
  },
  {
    id: "img-8640",
    category: "Bouquet",
    ratio: 5 / 7,
    mood: "Up-Close Petals",
    objectPosition: "center 82%",
  },
  {
    id: "img-8641",
    category: "Sunlit",
    ratio: 3 / 4,
    mood: "Sunlit Glance",
    objectPosition: "center 82%",
  },
  {
    id: "img-8645",
    category: "Petals",
    ratio: 4 / 5,
    mood: "Afternoon Bouquet",
    objectPosition: "center 82%",
  },
];

const BLOOM_PHOTOS: Gallery8Photo[] = BLOOM_SPECS.flatMap((spec) => {
  const photo = FLOWER_PHOTOS.find((item) => item.id === spec.id);
  if (!photo) return [];
  return [
    {
      id: photo.id,
      src: photo.src,
      category: spec.category,
      title: photo.title,
      mood: spec.mood,
      alt: photo.caption,
      ratio: spec.ratio,
      objectPosition: spec.objectPosition,
    },
  ];
});

/**
 * Pastel editorial Gallery 8 showcase for the 9 edited bouquet frames in a 3x3 masonry grid.
 */
export default function FlowerReelStage() {
  return (
    <div className="relative overflow-hidden bg-gradient-to-b from-[#F7ECF7] via-[#F0F0FA] to-[#FAE5E0]">
      <Gallery8
        eyebrow="Chapter 02 • In Bloom"
        title="Petals in Pastel Light"
        subtitle="Nine sunlit bouquet frames held in gentle blush and lavender skies."
        categories={BLOOM_CATEGORIES}
        photos={BLOOM_PHOTOS}
        maxColumns={3}
        collapsible={false}
        className="bg-transparent"
      />

      <ParallaxSticker
        name="bouquet"
        size={72}
        speed={-24}
        rotate={12}
        rotateOnScroll={-10}
        className="pointer-events-none absolute top-14 right-8 z-10 hidden 2xl:block"
      />
      <ParallaxSticker
        name="blossom"
        size={68}
        speed={-24}
        rotate={-10}
        rotateOnScroll={10}
        className="pointer-events-none absolute bottom-14 left-8 z-10 hidden 2xl:block"
      />
    </div>
  );
}
