import Image from "next/image";
import { cn } from "@/lib/utils";

export const STICKER_ICONS = {
  bow: {
    src: "/icons/bow.png",
    alt: "Pastel blush satin bow sticker",
  },
  rose: {
    src: "/icons/rose.png",
    alt: "Watercolor dusty pink rose sticker",
  },
  butterfly: {
    src: "/icons/butterfly.png",
    alt: "Watercolor blush butterfly sticker",
  },
  blossom: {
    src: "/icons/blossom.png",
    alt: "Pastel pink cherry blossom sticker",
  },
  hearts: {
    src: "/icons/hearts.png",
    alt: "Translucent watercolor pastel hearts sticker",
  },
  shell: {
    src: "/icons/shell.png",
    alt: "Pastel blush scallop seashell sticker",
  },
  envelope: {
    src: "/icons/envelope.png",
    alt: "Pastel pink love letter envelope sticker",
  },
  bouquet: {
    src: "/icons/bouquet.png",
    alt: "Mini pastel tulip bouquet sticker",
  },
} as const;

export type StickerIconName = keyof typeof STICKER_ICONS;

export interface StickerIconProps {
  name: StickerIconName;
  size?: number;
  className?: string;
  alt?: string;
  priority?: boolean;
}

/**
 * Transparent watercolor coquette sticker icon rendered via Next Image.
 */
export function StickerIcon({
  name,
  size = 72,
  className,
  alt,
  priority = false,
}: StickerIconProps) {
  const icon = STICKER_ICONS[name];

  return (
    <Image
      src={icon.src}
      alt={alt ?? icon.alt}
      width={size}
      height={size}
      priority={priority}
      draggable={false}
      className={cn(
        "pointer-events-none select-none object-contain drop-shadow-[0_6px_14px_rgba(199,118,136,0.16)]",
        className,
      )}
    />
  );
}

type NamedStickerIconProps = Omit<StickerIconProps, "name">;

export function BowIcon(props: NamedStickerIconProps) {
  return <StickerIcon name="bow" {...props} />;
}

export function RoseIcon(props: NamedStickerIconProps) {
  return <StickerIcon name="rose" {...props} />;
}

export function ButterflyIcon(props: NamedStickerIconProps) {
  return <StickerIcon name="butterfly" {...props} />;
}

export function BlossomIcon(props: NamedStickerIconProps) {
  return <StickerIcon name="blossom" {...props} />;
}

export function HeartsIcon(props: NamedStickerIconProps) {
  return <StickerIcon name="hearts" {...props} />;
}

export function ShellIcon(props: NamedStickerIconProps) {
  return <StickerIcon name="shell" {...props} />;
}

export function EnvelopeIcon(props: NamedStickerIconProps) {
  return <StickerIcon name="envelope" {...props} />;
}

export function BouquetIcon(props: NamedStickerIconProps) {
  return <StickerIcon name="bouquet" {...props} />;
}
