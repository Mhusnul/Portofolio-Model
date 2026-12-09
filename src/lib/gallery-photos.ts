export type PhotoAspect = "9/16" | "2/3";

export interface GalleryPhoto {
  id: string;
  src: string;
  title: string;
  caption: string;
  aspect: PhotoAspect;
}

function makePhoto(
  filename: string,
  title: string,
  caption: string,
  aspect: PhotoAspect = "9/16",
): GalleryPhoto {
  return {
    id: filename.replace(/(-pastel)?\.jpg$/, ""),
    src: `/gallery/${filename}`,
    title,
    caption,
    aspect,
  };
}

/**
 * Pastel pink lace courtyard series (6 photos, all 9:16).
 */
export const BLUSH_COURTYARD_PHOTOS: GalleryPhoto[] = [
  makePhoto("img-6779.jpg", "Shade 01", "Blush lace beneath the canopy"),
  makePhoto("img-6781.jpg", "Shade 02", "Soft garden light"),
  makePhoto("img-6790.jpg", "Shade 03", "Stillness in the courtyard"),
  makePhoto("img-6795.jpg", "Shade 04", "Pastel silhouette"),
  makePhoto("img-6802.jpg", "Shade 05", "Gentle afternoon breeze"),
  makePhoto("img-8420.jpg", "Shade 06", "Warm cedar & soft rose"),
];

/**
 * Holding flower bouquet pastel series (9 edited photos, all 9:16).
 */
export const FLOWER_PHOTOS: GalleryPhoto[] = [
  makePhoto("img-8626-pastel.jpg", "Bloom 01", "Fresh roses in pastel dusk"),
  makePhoto("img-8633-pastel.jpg", "Bloom 02", "Golden hour glance"),
  makePhoto("img-8634-pastel.jpg", "Bloom 03", "Daisies & soft breeze"),
  makePhoto("img-8635-pastel.jpg", "Bloom 04", "Quiet side profile"),
  makePhoto("img-8639-pastel.jpg", "Bloom 05", "Warm smile & crimson petals"),
  makePhoto("img-8640-pastel.jpg", "Bloom 06", "Held close in daylight"),
  makePhoto("img-8641-pastel.jpg", "Bloom 07", "Sunlit stillness"),
  makePhoto("img-8645-pastel.jpg", "Bloom 08", "Afternoon bouquet"),
  makePhoto("img-8656-pastel.jpg", "Bloom 09", "Soft horizon glow"),
];

/**
 * Cozy café & sunny city stroll series (8 photos, mixed 9:16 & 2:3).
 */
export const CAFE_AND_STROLL_PHOTOS: GalleryPhoto[] = [
  makePhoto("img-7800.jpg", "Frame 01", "Quiet afternoon table", "9/16"),
  makePhoto("img-8863.jpg", "Frame 02", "Cozy corner pause", "9/16"),
  makePhoto("img-7780.jpg", "Frame 03", "Soft veranda light", "2/3"),
  {
    id: "cafe-8420",
    src: "/gallery/img-8420.jpg",
    title: "Frame 04",
    caption: "Warm cedar stillness",
    aspect: "9/16",
  },
  makePhoto("img-7669.jpg", "Frame 05", "Bright archway stroll", "2/3"),
  makePhoto("img-9100.jpg", "Frame 06", "Sunlit walkway", "9/16"),
  makePhoto("img-9149.jpg", "Frame 07", "Golden hour glance", "2/3"),
  makePhoto("img-8962.jpg", "Frame 08", "Beneath pink blossoms", "9/16"),
];

export const GALLERY_PHOTOS: GalleryPhoto[] = [
  ...BLUSH_COURTYARD_PHOTOS,
  ...FLOWER_PHOTOS,
  ...CAFE_AND_STROLL_PHOTOS,
];

export const HERO_PHOTO =
  FLOWER_PHOTOS.find((photo) => photo.id === "img-8626") ?? FLOWER_PHOTOS[0];
export const MASK_PHOTO =
  BLUSH_COURTYARD_PHOTOS.find((photo) => photo.id === "img-6790") ??
  BLUSH_COURTYARD_PHOTOS[2];

/**
 * 12 curated 9:16 highlights across all three themes for uniform floating cards.
 */
export const ARCHIVE_PHOTOS: string[] = [
  BLUSH_COURTYARD_PHOTOS[0].src,
  BLUSH_COURTYARD_PHOTOS[2].src,
  BLUSH_COURTYARD_PHOTOS[4].src,
  BLUSH_COURTYARD_PHOTOS[5].src,
  FLOWER_PHOTOS[0].src,
  FLOWER_PHOTOS[4].src,
  FLOWER_PHOTOS[5].src,
  FLOWER_PHOTOS[8].src,
  CAFE_AND_STROLL_PHOTOS[7].src,
  CAFE_AND_STROLL_PHOTOS[0].src,
  CAFE_AND_STROLL_PHOTOS[1].src,
  CAFE_AND_STROLL_PHOTOS[4].src,
];
