"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, X } from "lucide-react";
import { cn } from "@/lib/utils";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const SETTLE = { type: "spring" as const, stiffness: 240, damping: 33, mass: 1 };

export interface Gallery8Photo {
  id: string;
  src: string;
  category: string;
  title: string;
  mood: string;
  alt: string;
  ratio: number;
  objectPosition?: string;
}

export interface Gallery8Props {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  categories: readonly string[];
  photos: Gallery8Photo[];
  maxColumns?: 3 | 4;
  collapsible?: boolean;
  className?: string;
}

type Tile = {
  photo: Gallery8Photo;
  column: number;
  x: number;
  y: number;
  w: number;
  h: number;
};

function pack(
  list: Gallery8Photo[],
  width: number,
  maxColumns: 3 | 4 = 3,
  home?: Map<string, number>,
): Tile[] {
  if (width <= 0 || list.length === 0) return [];
  const maxCols =
    maxColumns === 4
      ? width >= 1024
        ? 4
        : width >= 640
          ? 3
          : 2
      : width >= 720
        ? 3
        : 2;
  const columns = Math.max(1, Math.min(maxCols, list.length));
  const gap = width >= 720 ? 16 : 12;
  const w = (width - gap * (columns - 1)) / columns;
  const heights = new Array<number>(columns).fill(0);

  return list.map((photo) => {
    let column = 0;
    for (let i = 1; i < columns; i++) {
      if (heights[i] < heights[column] - 0.5) column = i;
    }
    const preferred = home?.get(photo.id);
    if (
      preferred !== undefined &&
      preferred < columns &&
      heights[preferred] - heights[column] < 0.5
    ) {
      column = preferred;
    }

    const h = w / photo.ratio;
    const tile = {
      photo,
      column,
      x: column * (w + gap),
      y: heights[column],
      w,
      h,
    };
    heights[column] += h + gap;
    return tile;
  });
}

export function Gallery8({
  eyebrow,
  title,
  subtitle,
  categories,
  photos,
  maxColumns = 3,
  collapsible = false,
  className,
}: Gallery8Props) {
  const id = useId();
  const reduce = useReducedMotion() ?? false;
  const initialCategory = categories[0] ?? "All";

  const [filter, setFilter] = useState<string>(initialCategory);
  const [previous, setPrevious] = useState<string | null>(null);
  const [area, setArea] = useState({ w: 0, h: 0 });
  const [animated, setAnimated] = useState(false);
  const [seen, setSeen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [activePhotoId, setActivePhotoId] = useState<string | null>(null);

  const stage = useRef<HTMLDivElement>(null);
  const chips = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const Observer = el.ownerDocument.defaultView?.ResizeObserver ?? ResizeObserver;
    const observer = new Observer((entries) => {
      const box = entries[0]?.contentRect;
      if (!box) return;
      setAnimated(false);
      setArea({ w: Math.round(box.width), h: Math.round(box.height) });
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const shown = useMemo(
    () =>
      filter === "All"
        ? photos
        : photos.filter((photo) => photo.category === filter),
    [filter, photos],
  );

  const before = useMemo(() => {
    if (!previous) return null;
    const prevList =
      previous === "All"
        ? photos
        : photos.filter((photo) => photo.category === previous);
    return new Set(prevList.map((p) => p.id));
  }, [previous, photos]);

  const home = useMemo(
    () =>
      new Map(
        pack(photos, area.w, maxColumns).map((tile) => [tile.photo.id, tile.column]),
      ),
    [photos, area.w, maxColumns],
  );

  const tiles = useMemo(
    () => (area.w ? pack(shown, area.w, maxColumns, home) : []),
    [shown, area.w, maxColumns, home],
  );

  const contentHeight = tiles.reduce(
    (max, tile) => Math.max(max, tile.y + tile.h),
    0,
  );

  const collapsedHeight =
    area.w === 0 ? 620 : area.w >= 1024 ? 720 : area.w >= 640 ? 640 : 540;
  const overflows = collapsible && contentHeight > collapsedHeight - 24;
  const stageHeight = !area.w
    ? 620
    : !overflows || expanded
      ? Math.max(contentHeight + 16, 360)
      : collapsedHeight;

  const choose = (next: string) => {
    if (next === filter) return;
    setPrevious(filter);
    setAnimated(true);
    setExpanded(false);
    setFilter(next);
  };

  const onChipKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const current = categories.indexOf(filter);
    const last = categories.length - 1;
    let next = current;
    if (event.key === "ArrowRight") next = current === last ? 0 : current + 1;
    else if (event.key === "ArrowLeft") next = current === 0 ? last : current - 1;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = last;
    else return;
    event.preventDefault();
    choose(categories[next]);
    chips.current[next]?.focus();
  };

  const activeIndex = useMemo(
    () => (activePhotoId ? shown.findIndex((p) => p.id === activePhotoId) : -1),
    [activePhotoId, shown],
  );
  const activePhoto = activeIndex >= 0 ? shown[activeIndex] : null;

  useEffect(() => {
    if (!activePhotoId || shown.length === 0) return;

    const handleKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        setActivePhotoId(null);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        const idx = shown.findIndex((p) => p.id === activePhotoId);
        const nextIdx = idx < 0 ? 0 : (idx + 1) % shown.length;
        setActivePhotoId(shown[nextIdx].id);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        const idx = shown.findIndex((p) => p.id === activePhotoId);
        const prevIdx = idx < 0 ? 0 : (idx - 1 + shown.length) % shown.length;
        setActivePhotoId(shown[prevIdx].id);
      }
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [activePhotoId, shown]);

  const stepPhoto = (delta: number) => {
    if (shown.length === 0 || activeIndex < 0) return;
    const nextIdx = (activeIndex + delta + shown.length) % shown.length;
    setActivePhotoId(shown[nextIdx].id);
  };

  const move = animated && !reduce ? SETTLE : { duration: 0 };

  return (
    <section
      aria-labelledby={id}
      className={cn(
        "relative flex w-full flex-col justify-center bg-lavender px-4 py-20 sm:px-6 sm:py-24 lg:px-8",
        className,
      )}
    >
      <div
        className={cn(
          "mx-auto w-full",
          maxColumns === 3 ? "max-w-6xl" : "max-w-[1400px]",
        )}
      >
        <motion.div
          initial={{ opacity: 0, y: reduce ? 0 : 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6, ease: EASE }}
          className="max-w-3xl"
        >
          {eyebrow && (
            <p className="mb-3 text-[11px] font-semibold tracking-[0.24em] text-muted-foreground uppercase">
              {eyebrow}
            </p>
          )}
          <h2
            id={id}
            className="text-balance font-serif text-3xl leading-[1.08] font-medium tracking-tight text-rose-heading sm:text-4xl lg:text-5xl"
          >
            {title}
          </h2>
          {subtitle && (
            <p className="mt-4 max-w-2xl text-pretty text-sm leading-relaxed text-muted-foreground sm:text-base">
              {subtitle}
            </p>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: reduce ? 0 : 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6, ease: EASE, delay: 0.06 }}
          className="mt-8"
        >
          <div
            role="radiogroup"
            aria-label="Filter photographs"
            onKeyDown={onChipKey}
            className="inline-flex max-w-full gap-0.5 overflow-x-auto rounded-full border border-border/80 bg-cream-light/90 p-1 shadow-2xs [scrollbar-width:none]"
          >
            {categories.map((item, index) => {
              const active = item === filter;
              return (
                <button
                  key={item}
                  ref={(node) => {
                    chips.current[index] = node;
                  }}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  tabIndex={active ? 0 : -1}
                  onClick={() => choose(item)}
                  className={cn(
                    "relative h-9 shrink-0 cursor-pointer rounded-full px-3.5 text-[13px] font-medium whitespace-nowrap transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-rose-cta sm:px-4 sm:text-sm",
                    active
                      ? "text-white"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId={`${id}-chip`}
                      transition={{ duration: reduce ? 0 : 0.35, ease: EASE }}
                      className="absolute inset-0 rounded-full bg-rose-cta shadow-2xs"
                    />
                  )}
                  <span className="relative">{item}</span>
                </button>
              );
            })}
          </div>
          <p aria-live="polite" className="sr-only">
            {shown.length} photographs
          </p>
        </motion.div>

        <motion.div
          onViewportEnter={() => setSeen(true)}
          viewport={{ once: true, amount: 0.02 }}
          style={{ height: stageHeight }}
          className="relative mt-8 overflow-hidden transition-[height] duration-500 ease-out"
        >
          <div ref={stage} className="absolute inset-x-0 top-1 bottom-0">
            <AnimatePresence initial={false}>
              {tiles.map((tile, index) => {
                const entering = before ? !before.has(tile.photo.id) : false;
                const buried = !expanded && overflows && tile.y > stageHeight * 0.78;
                const captioned =
                  expanded || !overflows || tile.y + tile.h - 8 <= stageHeight * 0.92;
                const order = entering
                  ? shown.filter((p) => !before?.has(p.id)).indexOf(tile.photo)
                  : index;
                const reveal = entering ? 0.2 + order * 0.05 : index * 0.05;

                return (
                  <motion.button
                    key={tile.photo.id}
                    type="button"
                    onClick={() => setActivePhotoId(tile.photo.id)}
                    aria-label={`View ${tile.photo.title}: ${tile.photo.alt}`}
                    tabIndex={buried ? -1 : undefined}
                    aria-hidden={buried || undefined}
                    initial={{
                      opacity: 0,
                      scale: reduce ? 1 : 0.96,
                      x: tile.x,
                      y: tile.y,
                    }}
                    animate={{
                      opacity: seen ? 1 : 0,
                      scale: 1,
                      x: tile.x,
                      y: tile.y,
                    }}
                    exit={{
                      opacity: 0,
                      scale: reduce ? 1 : 0.96,
                      transition: { duration: 0.22, ease: EASE },
                    }}
                    transition={{
                      x: { ...move, delay: animated && !reduce ? 0.06 : 0 },
                      y: { ...move, delay: animated && !reduce ? 0.06 : 0 },
                      opacity: {
                        duration: 0.45,
                        ease: EASE,
                        delay: reduce ? 0 : reveal,
                      },
                      scale: {
                        duration: 0.45,
                        ease: EASE,
                        delay: reduce ? 0 : reveal,
                      },
                    }}
                    style={{ width: tile.w, height: tile.h }}
                    className="group @container absolute top-0 left-0 isolate block cursor-pointer overflow-hidden rounded-[20px] bg-cream-light text-left shadow-xs outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-cta focus-visible:outline-solid"
                  >
                    <Image
                      src={tile.photo.src}
                      alt={tile.photo.alt}
                      fill
                      loading="eager"
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                      draggable={false}
                      style={{
                        objectPosition: tile.photo.objectPosition ?? "center 75%",
                      }}
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 rounded-[20px] ring-1 ring-rose-heading/10 ring-inset"
                    />
                    {captioned && (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-2 bottom-2 flex translate-y-1.5 items-center justify-between gap-3 rounded-[12px] border border-border/70 bg-cream-light/95 px-3.5 py-2.5 opacity-0 backdrop-blur-sm transition duration-300 ease-out group-hover:translate-y-0 group-hover:opacity-100 group-hover:delay-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 [@media(hover:none)]:@min-[240px]:translate-y-0 [@media(hover:none)]:@min-[240px]:opacity-100"
                      >
                        <span className="truncate font-serif text-sm font-medium text-foreground">
                          {tile.photo.title}
                        </span>
                        <span className="shrink-0 text-xs font-medium text-rose-heading">
                          {tile.photo.mood}
                        </span>
                      </span>
                    )}
                  </motion.button>
                );
              })}
            </AnimatePresence>
          </div>

          <div
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-lavender via-lavender/85 to-transparent transition-opacity duration-500",
              overflows && !expanded ? "opacity-100" : "opacity-0",
            )}
          />

          {overflows && !expanded && (
            <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center">
              <button
                type="button"
                onClick={() => setExpanded(true)}
                className="group pointer-events-auto inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-rose-cta px-6 text-sm font-medium whitespace-nowrap text-white shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:opacity-95 focus-visible:ring-2 focus-visible:ring-rose-cta focus-visible:ring-offset-2 focus-visible:ring-offset-lavender focus-visible:outline-none"
              >
                See all frames
                <ChevronDown
                  aria-hidden="true"
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-y-0.5"
                  strokeWidth={1.75}
                />
              </button>
            </div>
          )}
        </motion.div>

        {overflows && expanded && (
          <div className="mt-8 flex justify-center">
            <button
              type="button"
              onClick={() => setExpanded(false)}
              className="group inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-rose-cta px-6 text-sm font-medium whitespace-nowrap text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:opacity-95 focus-visible:ring-2 focus-visible:ring-rose-cta focus-visible:ring-offset-2 focus-visible:ring-offset-lavender focus-visible:outline-none"
            >
              Show less
              <ChevronUp
                aria-hidden="true"
                className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5"
                strokeWidth={1.75}
              />
            </button>
          </div>
        )}
      </div>

      {/* Full-frame Polaroid Lightbox */}
      <AnimatePresence>
        {activePhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.25, ease: EASE }}
            onClick={() => setActivePhotoId(null)}
            role="dialog"
            aria-modal="true"
            aria-label={activePhoto.title}
            className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/75 p-4 backdrop-blur-sm sm:p-8"
          >
            <motion.div
              initial={{ opacity: 0, scale: reduce ? 1 : 0.95, y: reduce ? 0 : 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: reduce ? 1 : 0.96, y: reduce ? 0 : 8 }}
              transition={{ duration: reduce ? 0 : 0.3, ease: EASE }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex flex-col items-center rounded-2xl border border-border/80 bg-cream-light p-2.5 pb-4 shadow-2xl sm:p-3 sm:pb-5"
            >
              <button
                type="button"
                onClick={() => setActivePhotoId(null)}
                aria-label="Close photo"
                className="absolute -top-3.5 -right-3.5 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-border bg-cream-light text-foreground shadow-md transition-transform hover:scale-105 focus-visible:ring-2 focus-visible:ring-rose-cta focus-visible:outline-none"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>

              {shown.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => stepPhoto(-1)}
                    aria-label="Previous photo"
                    className="absolute top-1/2 -left-4 z-10 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-border bg-cream-light/95 text-foreground shadow-md transition-transform hover:scale-105 focus-visible:ring-2 focus-visible:ring-rose-cta focus-visible:outline-none sm:-left-12"
                  >
                    <ChevronLeft className="h-5 w-5" strokeWidth={1.75} />
                  </button>
                  <button
                    type="button"
                    onClick={() => stepPhoto(1)}
                    aria-label="Next photo"
                    className="absolute top-1/2 -right-4 z-10 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-border bg-cream-light/95 text-foreground shadow-md transition-transform hover:scale-105 focus-visible:ring-2 focus-visible:ring-rose-cta focus-visible:outline-none sm:-right-12"
                  >
                    <ChevronRight className="h-5 w-5" strokeWidth={1.75} />
                  </button>
                </>
              )}

              <div className="relative aspect-[9/16] h-[min(74vh,640px)] max-w-[82vw] overflow-hidden rounded-xl bg-cream">
                <Image
                  src={activePhoto.src}
                  alt={activePhoto.alt}
                  fill
                  sizes="420px"
                  priority
                  className="object-contain"
                />
              </div>

              <div className="mt-3 flex w-full items-center justify-between gap-4 px-2">
                <div>
                  <p className="font-serif text-base font-medium text-foreground">
                    {activePhoto.title}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {activePhoto.alt}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-blush px-3 py-1 text-xs font-medium text-rose-heading">
                  {activePhoto.mood}
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

export default Gallery8;
