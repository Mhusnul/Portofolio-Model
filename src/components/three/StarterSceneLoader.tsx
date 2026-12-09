"use client";

import dynamic from "next/dynamic";

const StarterScene = dynamic(() => import("./StarterScene"), {
  ssr: false,
  loading: () => null,
});

export interface StarterSceneLoaderProps {
  className?: string;
}

/**
 * Client-only wrapper to render ambient pastel 3D bokeh without SSR WebGL issues.
 */
export default function StarterSceneLoader({
  className,
}: StarterSceneLoaderProps) {
  return <StarterScene className={className} />;
}
