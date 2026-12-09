import StaggeredText from "@/components/react-bits/staggered-text";
import ParallaxCards from "@/components/react-bits/parallax-cards";
import ScrollMask from "@/components/react-bits/scroll-mask";
import HeroParallaxPhoto from "@/components/gallery/HeroParallaxPhoto";
import CameraParallaxStage from "@/components/gallery/CameraParallaxStage";
import ParallaxGallery from "@/components/gallery/ParallaxGallery";
import FlowerReelStage from "@/components/gallery/FlowerReelStage";
import StarterSceneLoader from "@/components/three/StarterSceneLoader";
import FallingPetalsOverlay from "@/components/parallax/FallingPetalsOverlay";
import EveningSkyDecor from "@/components/parallax/EveningSkyDecor";
import SunsetMeadowFinale from "@/components/parallax/SunsetMeadowFinale";
import { ParallaxSticker } from "@/components/icons";
import {
  ARCHIVE_PHOTOS,
  BLUSH_COURTYARD_PHOTOS,
  MASK_PHOTO,
} from "@/lib/gallery-photos";

export default function Home() {
  return (
    <main
      id="top"
      className="relative flex min-h-screen w-full flex-col overflow-x-clip bg-cream text-foreground"
    >
      <FallingPetalsOverlay />
      {/* Chapter 1: Editorial Split Hero */}
      <section className="grid min-h-screen w-full grid-cols-1 lg:grid-cols-2">
        <div className="relative bg-blush/50">
          <HeroParallaxPhoto />

          <div className="pointer-events-none absolute right-6 bottom-8 z-10 flex h-24 w-24 flex-col items-center justify-center rounded-full border border-border bg-cream-light text-center shadow-sm lg:right-[-48px] lg:bottom-24">
            <span className="text-[10px] font-semibold tracking-[0.2em] text-rose-heading uppercase">
              Vol. 01
            </span>
            <span className="font-serif text-xs italic text-foreground">
              Sin Sin
            </span>
            <span className="text-[10px] font-semibold tracking-[0.2em] text-rose-heading uppercase">
              2026
            </span>
          </div>
        </div>

        <div className="relative flex flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#E8EAF9] via-[#F2EFFB] to-[#FCECE6] px-8 py-24 text-center sm:px-14 lg:py-28">
          <EveningSkyDecor />

          <div className="pointer-events-none absolute inset-0 opacity-60">
            <StarterSceneLoader />
          </div>

          <ParallaxSticker
            name="bouquet"
            size={84}
            speed={-45}
            rotate={10}
            rotateOnScroll={14}
            className="absolute top-8 right-8 z-10 opacity-90 sm:top-10 sm:right-12"
          />
          <ParallaxSticker
            name="butterfly"
            size={70}
            speed={-70}
            rotate={-12}
            rotateOnScroll={18}
            className="absolute bottom-16 left-12 z-10 hidden opacity-90 sm:block"
          />

          <div className="relative z-10 flex flex-col items-center">
            <span className="mb-4 text-[11px] font-semibold tracking-[0.24em] text-muted-foreground uppercase">
              Visual Diary
            </span>

            <StaggeredText
              as="h1"
              text="Sin Sin Salsabilla"
              segmentBy="words"
              delay={75}
              duration={0.55}
              direction="top"
              className="max-w-md justify-center font-serif text-4xl leading-[1.12] font-medium tracking-tight text-rose-heading sm:text-5xl"
            />

            <p className="mt-5 max-w-sm text-sm leading-relaxed text-muted-foreground sm:text-base">
              Warm afternoons, scattered blooms, and little moments worth keeping close.
            </p>

            <a
              href="#blush-courtyard"
              className="mt-8 inline-flex items-center justify-center rounded-md bg-rose-cta px-6 py-3 text-xs font-semibold tracking-[0.18em] text-white uppercase shadow-xs transition-transform hover:-translate-y-0.5 hover:opacity-95"
            >
              Explore Gallery
            </a>
          </div>
        </div>
      </section>

      {/* Chapter 2: Blush Courtyard (6 Pastel Lace Photos - Full Bleed) */}
      <section
        id="blush-courtyard"
        className="relative flex flex-col items-center overflow-hidden bg-gradient-to-b from-[#FCECE6] via-[#FDF4ED] to-[#F7ECF7] px-4 py-28 text-center sm:px-8 sm:py-36 lg:px-10"
      >
        <ParallaxSticker
          name="bow"
          size={68}
          speed={-55}
          rotate={-10}
          rotateOnScroll={12}
          className="absolute top-8 left-6 hidden xl:block"
        />
        <ParallaxSticker
          name="hearts"
          size={64}
          speed={-65}
          rotate={12}
          rotateOnScroll={-12}
          className="absolute top-8 right-6 hidden xl:block"
        />
        <ParallaxSticker
          name="rose"
          size={70}
          speed={-50}
          rotate={-8}
          rotateOnScroll={12}
          className="absolute bottom-8 left-6 hidden xl:block"
        />
        <ParallaxSticker
          name="butterfly"
          size={66}
          speed={-60}
          rotate={10}
          rotateOnScroll={-12}
          className="absolute right-6 bottom-8 hidden xl:block"
        />

        <span className="mb-3 text-[11px] font-semibold tracking-[0.24em] text-muted-foreground uppercase">
          Chapter 01 • Soft Blush
        </span>

        <h2 className="max-w-xl font-serif text-3xl leading-tight font-medium text-rose-heading sm:text-4xl">
          Blush Courtyard
        </h2>

        <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
          Pastel lace, dappled leaves, and unhurried afternoons beneath the trees.
        </p>

        <ParallaxGallery photos={BLUSH_COURTYARD_PHOTOS} />

        <a
          href="#in-bloom"
          className="mt-16 inline-flex items-center justify-center rounded-md bg-periwinkle px-6 py-3 text-xs font-semibold tracking-[0.18em] text-secondary-foreground uppercase transition-transform hover:-translate-y-0.5 hover:opacity-95"
        >
          Next: In Bloom
        </a>
      </section>

      {/* Chapter 3: In Bloom (Gallery 8 Masonry Showcase • 9 Edited Bouquet Photos) */}
      <div id="in-bloom">
        <FlowerReelStage />
      </div>

      {/* Chapter 4: Full-Bleed Scroll Iris Reveal (IMG_6790) */}
      <ScrollMask
        variant="iris"
        src={MASK_PHOTO.src}
        alt={MASK_PHOTO.caption}
        scrollLength={1.6}
        initialOpen={0.32}
        originX={60}
        originY={46}
        fit="cover"
        objectPosition="center 36%"
        zoom={1.12}
        background="#FAE5E0"
        overlay={0.18}
        radius={24}
        revealContent
      >
        <div className="text-center text-white">
          <p className="text-[11px] font-semibold tracking-[0.28em] text-cream-light/90 uppercase">
            Interlude • Sin Sin Salsabilla
          </p>
          <h2 className="mt-2 font-serif text-4xl font-medium italic drop-shadow-sm sm:text-5xl">
            Softly unfolding
          </h2>
        </div>
      </ScrollMask>

      {/* Chapter 5: In Focus (3D Vintage Camera + 8 Cozy Café, Wooden Wall & Blossom Stroll Photos) */}
      <div id="in-focus">
        <CameraParallaxStage />
      </div>

      {/* Chapter 6: Blush Stripes Interactive Spatial Archive (Full 9:16 Cards) */}
      <section
        id="archive"
        className="relative overflow-hidden bg-blush-stripes px-6 py-24 sm:py-32"
      >
        <div className="relative mx-auto max-w-5xl rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-10">
          <ParallaxSticker
            name="bouquet"
            size={80}
            speed={-70}
            rotate={-10}
            rotateOnScroll={14}
            className="absolute -top-6 -left-6 z-20 hidden md:block"
          />
          <ParallaxSticker
            name="bow"
            size={72}
            speed={-55}
            rotate={12}
            rotateOnScroll={-14}
            className="absolute -right-5 -bottom-5 z-20 hidden md:block"
          />

          <div className="text-center">
            <span className="mb-2 block text-[11px] font-semibold tracking-[0.24em] text-muted-foreground uppercase">
              Chapter 04 • Keepsakes
            </span>
            <h2 className="font-serif text-3xl font-medium text-rose-heading sm:text-4xl">
              Floating Archive
            </h2>
            <p className="mt-2 text-xs tracking-[0.14em] text-muted-foreground uppercase">
              Drift your cursor • Click any Polaroid to bring it close
            </p>
          </div>

          <div className="mt-8 h-[660px] w-full overflow-hidden rounded-xl border border-border/70 bg-cream/60 sm:h-[720px]">
            <ParallaxCards
              images={ARCHIVE_PHOTOS}
              cardCount={12}
              cardWidth={195}
              cardHeight={360}
              polaroid
              enableDepthFog
              fogIntensity={0.4}
              enableMagneticAttraction
              magneticStrength={35}
              mouseSensitivity={5}
            />
          </div>
        </div>
      </section>

      {/* Chapter 7: Golden-Hour Sunset Wildflower Meadow Finale */}
      <SunsetMeadowFinale />
    </main>
  );
}
