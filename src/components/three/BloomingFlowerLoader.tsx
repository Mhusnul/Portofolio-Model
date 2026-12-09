"use client";

import dynamic from "next/dynamic";
import type { BloomingFlower3DProps } from "./BloomingFlower3D";

const BloomingFlower3D = dynamic(() => import("./BloomingFlower3D"), {
  ssr: false,
  loading: () => null,
});

/**
 * Client-only wrapper for BloomingFlower3D to prevent SSR WebGL evaluation.
 */
export default function BloomingFlowerLoader(props: BloomingFlower3DProps) {
  return <BloomingFlower3D {...props} />;
}
