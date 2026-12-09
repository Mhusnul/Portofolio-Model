"use client";

import dynamic from "next/dynamic";
import type { VintageCamera3DProps } from "./VintageCamera3D";

const VintageCamera3D = dynamic(() => import("./VintageCamera3D"), {
  ssr: false,
  loading: () => null,
});

/**
 * Client-only wrapper for VintageCamera3D to prevent SSR WebGL evaluation.
 */
export default function VintageCameraLoader(props: VintageCamera3DProps) {
  return <VintageCamera3D {...props} />;
}
