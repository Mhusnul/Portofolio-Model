"use client";

import {
  useRef,
  useState,
  useCallback,
  useEffect,
  useSyncExternalStore,
} from "react";
import { cn } from "@/lib/utils";

interface DepthLayer {
  /** Image URL for this layer */
  image: string;
  /** Depth multiplier for parallax effect (higher = more movement) */
  depth: number;
}

export interface DepthCardProps {
  /** Background image URL for the card */
  image?: string;

  /** Card title */
  title: string;

  /** Card description/content */
  description?: string;

  /** Width of the card in pixels or CSS string */
  width?: number | string;

  /** Height of the card in pixels or CSS string */
  height?: number | string;

  /** Maximum rotation angle in degrees */
  maxRotation?: number;

  /** Maximum translation for parallax effect in pixels */
  maxTranslation?: number;

  /** Border radius of the card */
  borderRadius?: string;

  /** Additional CSS classes for the wrapper */
  className?: string;

  /** Additional CSS classes for the card content */
  contentClassName?: string;

  /** Callback when card is clicked */
  onClick?: () => void;

  /** URL to navigate to when card is clicked */
  href?: string;

  /** Target for link navigation */
  target?: "_blank" | "_self" | "_parent" | "_top";

  /** Alt text for the background image */
  imageAlt?: string;

  /** Disable 3D effects on mobile devices */
  disableOnMobile?: boolean;

  /** ARIA label for accessibility */
  ariaLabel?: string;

  /** Multiple layers for advanced parallax effect */
  layers?: DepthLayer[];

  /** Stagger delay between content elements in ms */
  staggerDelay?: number;

  /** Content reveal animation type */
  revealAnimation?: "slide" | "fade" | "scale" | "none";

  /** Respect user's reduced motion preference */
  respectReducedMotion?: boolean;

  /** Enable spotlight effect */
  spotlight?: boolean;

  /** Color of the spotlight */
  spotlightColor?: string;

  /** Image object-fit mode */
  imageFit?: "cover" | "contain";

  /** Scale applied to background layer during hover parallax */
  imageScale?: number;
}

const subscribeReducedMotion = (callback: () => void) => {
  const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  mediaQuery.addEventListener("change", callback);
  return () => mediaQuery.removeEventListener("change", callback);
};

const getReducedMotionSnapshot = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const subscribeMobile = (callback: () => void) => {
  window.addEventListener("resize", callback);
  return () => window.removeEventListener("resize", callback);
};

const getMobileSnapshot = () =>
  /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent,
  ) || window.innerWidth < 768;

const getServerSnapshot = () => false;

const DepthCard: React.FC<DepthCardProps> = ({
  image,
  title,
  description,
  width = 240,
  height = 320,
  maxRotation = 20,
  maxTranslation = 20,
  borderRadius = "16px",
  className,
  contentClassName,
  onClick,
  href,
  target = "_self",
  imageAlt,
  disableOnMobile = false,
  ariaLabel,
  layers,
  respectReducedMotion = true,
  spotlight = true,
  spotlightColor = "rgba(255, 246, 239, 0.5)",
  imageFit = "contain",
  imageScale,
}) => {
  const effectiveScale = imageScale ?? (imageFit === "contain" ? 1 : 1.04);
  const cardRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const layerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const spotlightRef = useRef<HTMLDivElement>(null);

  const [isHovered, setIsHovered] = useState(false);

  const isMobile = useSyncExternalStore(
    subscribeMobile,
    getMobileSnapshot,
    getServerSnapshot,
  );
  const systemReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getServerSnapshot,
  );
  const prefersReducedMotion = respectReducedMotion && systemReducedMotion;

  const targetRef = useRef({ x: 0, y: 0, rotateX: 0, rotateY: 0 });
  const currentRef = useRef({ x: 0, y: 0, rotateX: 0, rotateY: 0 });
  const rafId = useRef<number | undefined>(undefined);

  const shouldDisableEffects =
    (disableOnMobile && isMobile) || prefersReducedMotion;

  useEffect(() => {
    if (shouldDisableEffects) return;

    const lerp = (start: number, end: number, factor: number) =>
      start + (end - start) * factor;

    const animate = () => {
      const target = targetRef.current;
      const current = currentRef.current;

      current.x = lerp(current.x, target.x, 0.1);
      current.y = lerp(current.y, target.y, 0.1);
      current.rotateX = lerp(current.rotateX, target.rotateX, 0.1);
      current.rotateY = lerp(current.rotateY, target.rotateY, 0.1);

      if (innerRef.current) {
        innerRef.current.style.transform = `rotateX(${current.rotateX}deg) rotateY(${current.rotateY}deg)`;
      }

      if (layers && layers.length > 0) {
        layerRefs.current.forEach((layer, index) => {
          if (layer) {
            const depth = layers[index].depth;
            layer.style.transform = `translateX(${current.x * depth}px) translateY(${current.y * depth}px) scale(${effectiveScale})`;
          }
        });
      } else if (layerRefs.current[0]) {
        layerRefs.current[0].style.transform = `translateX(${current.x}px) translateY(${current.y}px) scale(${effectiveScale})`;
      }

      rafId.current = requestAnimationFrame(animate);
    };

    rafId.current = requestAnimationFrame(animate);

    return () => {
      if (rafId.current) cancelAnimationFrame(rafId.current);
    };
  }, [shouldDisableEffects, layers, effectiveScale]);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement | HTMLAnchorElement>) => {
      if (!cardRef.current || shouldDisableEffects) return;

      const rect = cardRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      const mouseX = e.clientX - centerX;
      const mouseY = e.clientY - centerY;

      if (spotlight && spotlightRef.current) {
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        spotlightRef.current.style.background = `radial-gradient(600px circle at ${x}px ${y}px, ${spotlightColor} 0%, rgba(255, 246, 239, 0.12) 40%, transparent 100%)`;
      }

      const percentX = mouseX / (rect.width / 2);
      const percentY = mouseY / (rect.height / 2);

      targetRef.current = {
        x: percentX * -maxTranslation,
        y: percentY * -maxTranslation,
        rotateX: percentY * -maxRotation,
        rotateY: percentX * maxRotation,
      };
    },
    [
      maxRotation,
      maxTranslation,
      shouldDisableEffects,
      spotlight,
      spotlightColor,
    ],
  );

  const handleMouseEnter = useCallback(() => {
    setIsHovered(true);
    if (spotlightRef.current) {
      spotlightRef.current.style.opacity = "1";
    }
  }, []);

  const handleMouseLeave = useCallback(() => {
    setIsHovered(false);
    targetRef.current = { x: 0, y: 0, rotateX: 0, rotateY: 0 };
    if (spotlightRef.current) {
      spotlightRef.current.style.opacity = "0";
    }
  }, []);

  const handleClick = useCallback(() => {
    if (href) {
      if (target === "_blank") {
        window.open(href, target, "noopener,noreferrer");
      } else {
        window.location.href = href;
      }
    }
    onClick?.();
  }, [href, target, onClick]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement | HTMLAnchorElement>) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        handleClick();
      }
    },
    [handleClick],
  );

  const CardWrapper = href ? "a" : "div";
  const wrapperProps = href
    ? {
        href,
        target,
        rel: target === "_blank" ? "noopener noreferrer" : undefined,
      }
    : {};

  return (
    <CardWrapper
      {...wrapperProps}
      ref={cardRef as React.RefObject<HTMLDivElement & HTMLAnchorElement>}
      className={cn("relative cursor-pointer focus:outline-none", className)}
      style={{
        width:
          width === undefined
            ? undefined
            : typeof width === "number"
              ? `${width}px`
              : width,
        height:
          height === undefined || height === "auto"
            ? undefined
            : typeof height === "number"
              ? `${height}px`
              : height,
        perspective: "1000px",
        borderRadius,
        overflow: "hidden",
      }}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={onClick && !href ? handleClick : undefined}
      onKeyDown={onClick || href ? handleKeyDown : undefined}
      role={onClick || href ? "button" : undefined}
      tabIndex={onClick || href ? 0 : undefined}
      aria-label={ariaLabel || imageAlt || `${title} card`}
    >
      <div
        ref={innerRef}
        className={cn(
          "absolute inset-0 bg-lavender",
          "transition-shadow duration-300 ease-out",
        )}
        style={{
          borderRadius,
          transformStyle: "preserve-3d",
          backfaceVisibility: "hidden",
          WebkitBackfaceVisibility: "hidden",
          willChange: "transform",
          clipPath: `inset(0 round ${borderRadius})`,
          boxShadow: isHovered
            ? "0 20px 40px rgba(78, 62, 66, 0.22)"
            : "0 10px 24px rgba(78, 62, 66, 0.12)",
        }}
      >
        <div
          className="absolute inset-0 overflow-hidden"
          style={{
            borderRadius,
          }}
        >
          {layers && layers.length > 0 ? (
            layers.map((layer, index) => (
              <div
                key={index}
                ref={(el) => {
                  layerRefs.current[index] = el;
                }}
                className={cn(
                  "absolute inset-0 bg-center bg-no-repeat pointer-events-none",
                  imageFit === "contain" ? "bg-contain bg-cream-light" : "bg-cover",
                )}
                style={{
                  backgroundImage: `url(${layer.image})`,
                  zIndex: index,
                  opacity: index === 0 ? 1 : 0.6,
                  backfaceVisibility: "hidden",
                  WebkitBackfaceVisibility: "hidden",
                }}
              />
            ))
          ) : (
            <div
              ref={(el) => {
                layerRefs.current[0] = el;
              }}
              className={cn(
                "absolute inset-0 bg-center bg-no-repeat pointer-events-none",
                imageFit === "contain" ? "bg-contain bg-cream-light" : "bg-cover",
              )}
              style={{
                backgroundImage: image ? `url(${image})` : undefined,
                backfaceVisibility: "hidden",
                WebkitBackfaceVisibility: "hidden",
              }}
            />
          )}
        </div>

        {spotlight && (
          <div
            ref={spotlightRef}
            className="absolute inset-0 pointer-events-none z-20 transition-opacity duration-300 ease-out opacity-0"
            style={{
              mixBlendMode: "soft-light",
              filter: "blur(2px)",
            }}
          />
        )}

        <div
          className={cn(
            "absolute inset-0 z-30 flex flex-col justify-end p-5 bg-linear-to-t from-[#4E3E42]/55 via-transparent to-transparent",
            contentClassName,
          )}
        >
          <h3
            className={cn(
              "text-2xl font-bold text-white mb-2 transform transition-all duration-500",
              isHovered
                ? "translate-y-0 opacity-100"
                : "translate-y-4 opacity-90",
            )}
          >
            {title}
          </h3>
          {description && (
            <p
              className={cn(
                "text-sm text-cream-light transform transition-all duration-500 delay-75",
                isHovered
                  ? "translate-y-0 opacity-100"
                  : "translate-y-4 opacity-0",
              )}
            >
              {description}
            </p>
          )}
        </div>
      </div>
    </CardWrapper>
  );
};

DepthCard.displayName = "DepthCard";

export default DepthCard;
