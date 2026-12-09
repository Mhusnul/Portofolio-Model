"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
} from "react";
import * as THREE from "three";
import { cn } from "@/lib/utils";

export type IrisGalleryMode = "cycle" | "gallery" | "iris";
export type IrisGalleryState = "gallery" | "iris";

export interface IrisGalleryItem {
  src: string;
  alt: string;
  title?: string;
  subtitle?: string;
  href?: string;
}

export interface IrisGalleryProps {
  items?: IrisGalleryItem[];
  count?: number;
  mode?: IrisGalleryMode;
  interval?: number;
  hold?: number;
  morphDuration?: number;
  stagger?: number;
  speed?: number;
  fin?: number;
  pupil?: number;
  cardAspect?: number;
  radius?: number;
  gap?: number;
  depth?: number;
  shade?: number;
  backgroundColor?: string;
  focusOnClick?: boolean;
  captions?: boolean;
  draggable?: boolean;
  wheel?: boolean;
  pauseOnHover?: boolean;
  paused?: boolean;
  dpr?: number;
  ariaLabel?: string;
  onFocusChange?: (item: IrisGalleryItem | null, index: number) => void;
  onStateChange?: (state: IrisGalleryState) => void;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

export interface IrisGalleryHandle {
  open: (index: number) => void;
  close: () => void;
  setState: (state: IrisGalleryState) => void;
  rotate: (cards: number) => void;
}

type Settings = Required<
  Omit<
    IrisGalleryProps,
    "className" | "style" | "children" | "onFocusChange" | "onStateChange" | "ariaLabel"
  >
> & {
  reduced: boolean;
};

interface Controller {
  sync: () => void;
  open: (index: number) => void;
  close: () => void;
  setState: (state: IrisGalleryState) => void;
  rotate: (cards: number) => void;
  destroy: () => void;
}

interface Callbacks {
  onFocus: (item: number) => void;
  onState: (state: IrisGalleryState) => void;
}

interface Card {
  matrix: THREE.Matrix4;
  inverse: THREE.Matrix4;
  w: number;
  h: number;
  lift: number;
  liftV: number;
  image: number;
  visible: boolean;
  turn: number;
}


interface Focus {
  card: number;
  item: number;
  e: number;
  v: number;
  target: number;
  start: { position: THREE.Vector3; quaternion: THREE.Quaternion; w: number; h: number };
  aspect: number;
}

const MAX_CARDS = 96;
const MAX_ITEMS = 48;
const SLOT_ASPECT = 0.75;
const LUT = 720;
const TAU = Math.PI * 2;

const defaultItems: IrisGalleryItem[] = [
  {
    src: "https://pro.reactbits.dev/demo-media/portrait-olive.webp",
    alt: "Studio portrait with a dark bob and an olive top",
    title: "Olive",
    subtitle: "Studio portrait",
  },
  {
    src: "https://pro.reactbits.dev/demo-media/portrait-ochre.webp",
    alt: "Studio portrait with curly dark hair and an ochre knit",
    title: "Ochre",
    subtitle: "Studio portrait",
  },
  {
    src: "https://pro.reactbits.dev/demo-media/portrait-indigo.webp",
    alt: "Studio portrait with short dark hair and a cobalt jacket",
    title: "Indigo",
    subtitle: "Studio portrait",
  },
  {
    src: "https://pro.reactbits.dev/demo-media/portrait-sienna.webp",
    alt: "Studio portrait with short natural hair and a burnt-orange top",
    title: "Sienna",
    subtitle: "Studio portrait",
  },
  {
    src: "https://pro.reactbits.dev/demo-media/portrait-pearl.webp",
    alt: "Studio portrait with long black hair and an ivory shirt",
    title: "Pearl",
    subtitle: "Studio portrait",
  },
  {
    src: "https://pro.reactbits.dev/demo-media/portrait-silver.webp",
    alt: "Studio portrait with cropped grey hair and a black shirt",
    title: "Silver",
    subtitle: "Studio portrait",
  },
  {
    src: "https://pro.reactbits.dev/demo-media/portrait-rose.webp",
    alt: "Studio portrait with curly red hair and burgundy clothing",
    title: "Rose",
    subtitle: "Studio portrait",
  },
  {
    src: "https://pro.reactbits.dev/demo-media/portrait-teal.webp",
    alt: "Studio portrait with a shaved head and a teal jacket",
    title: "Teal",
    subtitle: "Studio portrait",
  },
];

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const smooth = (t: number) => {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
};

const wrapAngle = (angle: number) => ((((angle + Math.PI) % TAU) + TAU) % TAU) - Math.PI;


const subscribeToMotion = (notify: () => void) => {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
};

const readMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const isLight = (value: string) => {
  const hex = value.replace("#", "");
  if (!/^[0-9a-f]{3}(?:[0-9a-f]{3})?$/i.test(hex)) return false;
  const full = hex.length === 3 ? hex.replace(/./g, (c) => c + c) : hex;
  const r = Number.parseInt(full.slice(0, 2), 16);
  const g = Number.parseInt(full.slice(2, 4), 16);
  const b = Number.parseInt(full.slice(4, 6), 16);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 > 0.6;
};

const springTo = (
  value: number,
  velocity: number,
  target: number,
  dt: number,
  response: number,
  ratio = 1,
) => {
  const omega = TAU / Math.max(response, 0.02);
  const substeps = Math.max(1, Math.ceil(dt / (1 / 120)));
  const h = dt / substeps;
  let v = velocity;
  let x = value;
  for (let i = 0; i < substeps; i++) {
    v += (omega * omega * (target - x) - 2 * ratio * omega * v) * h;
    x += v * h;
  }
  return [x, v] as const;
};

const hiddenStyle: CSSProperties = {
  position: "absolute",
  width: 1,
  height: 1,
  padding: 0,
  margin: -1,
  overflow: "hidden",
  clip: "rect(0, 0, 0, 0)",
  whiteSpace: "nowrap",
  border: 0,
};

const stageStyle: CSSProperties = {
  position: "absolute",
  inset: 0,
  touchAction: "pan-y",
  userSelect: "none",
  WebkitUserSelect: "none",
  WebkitTouchCallout: "none",
};

const overlayStyle: CSSProperties = {
  position: "absolute",
  inset: 0,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  pointerEvents: "none",
};

const cardVertexShader = `
attribute vec2 aSize;
attribute vec4 aCard;
varying vec2 vLocal;
varying vec2 vSize;
varying vec4 vCard;
varying vec3 vNormal;

void main() {
  vLocal = position.xy;
  vSize = aSize;
  vCard = aCard;
  vec4 view = modelViewMatrix * instanceMatrix * vec4(position, 1.0);
  vNormal = normalize(mat3(modelViewMatrix) * mat3(instanceMatrix) * vec3(0.0, 0.0, 1.0));
  gl_Position = projectionMatrix * view;
}
`;

const cardFragmentShader = `
precision highp float;

uniform sampler2D uAtlas;
uniform vec2 uGrid;
uniform float uInset;
uniform float uLoaded[${MAX_ITEMS}];
uniform float uRadius;
uniform float uShade;
varying vec2 vLocal;
varying vec2 vSize;
varying vec4 vCard;
varying vec3 vNormal;

float roundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

void main() {
  vec2 p = vLocal * vSize;
  float corner = min(uRadius * vSize.x, 0.5 * min(vSize.x, vSize.y));
  float d = roundBox(p, vSize * 0.5, corner);
  float aa = max(fwidth(d), 1e-3) * 0.8;
  float cover = 1.0 - smoothstep(-aa, aa, d);
  if (cover < 0.004 || vCard.z < 0.5) discard;

  vec2 c = vLocal;
  if (!gl_FrontFacing) c.x = -c.x;
  float cardAspect = vSize.x / max(vSize.y, 1.0);
  if (cardAspect < ${SLOT_ASPECT.toFixed(2)}) {
    c.x *= cardAspect / ${SLOT_ASPECT.toFixed(2)};
  } else {
    c.y *= ${SLOT_ASPECT.toFixed(2)} / cardAspect;
  }
  vec2 uv = clamp(c + 0.5, 0.0, 1.0);
  float which = floor(vCard.x + 0.5);
  vec2 slot = vec2(mod(which, uGrid.x), floor(which / uGrid.x));
  vec2 inner = vec2(1.0) - 2.0 * vec2(uInset, uInset * ${SLOT_ASPECT.toFixed(2)});
  vec2 atlasUv = vec2(
    (slot.x + uInset + uv.x * inner.x) / uGrid.x,
    1.0 - (slot.y + uInset * ${SLOT_ASPECT.toFixed(2)} + (1.0 - uv.y) * inner.y) / uGrid.y
  );
  vec3 image = texture2D(uAtlas, atlasUv).rgb;
  vec3 color = mix(vec3(0.16, 0.15, 0.2), image, uLoaded[int(which)]);
  vec3 normal = normalize(gl_FrontFacing ? vNormal : -vNormal);
  vec3 lightDir = normalize(vec3(-0.45, 0.55, 0.7));
  float ndl = dot(normal, lightDir);
  float light = mix(1.0 - uShade, 1.0, smoothstep(-0.25, lightDir.z, ndl));
  if (!gl_FrontFacing) light *= 0.6;
  color *= light * (1.0 + 0.06 * vCard.y);
  gl_FragColor = vec4(color * cover, cover);
}
`;

const photoVertexShader = `
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const photoFragmentShader = `
precision highp float;

uniform sampler2D uImage;
uniform float uImageAspect;
uniform vec2 uSize;
uniform float uRound;
varying vec2 vUv;

float roundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

void main() {
  vec2 p = (vUv - 0.5) * uSize;
  float corner = uRound * 0.5 * min(uSize.x, uSize.y);
  float d = roundBox(p, uSize * 0.5, corner);
  float aa = max(fwidth(d), 1e-3) * 0.8;
  float cover = 1.0 - smoothstep(-aa, aa, d);
  if (cover < 0.004) discard;
  float planeAspect = uSize.x / max(uSize.y, 1.0);
  vec2 uv = vUv - 0.5;
  if (planeAspect < uImageAspect) {
    uv.x *= planeAspect / uImageAspect;
  } else {
    uv.y *= uImageAspect / planeAspect;
  }
  vec3 color = texture2D(uImage, uv + 0.5).rgb;
  gl_FragColor = vec4(color * cover, cover);
}
`;

const createIris = (
  root: HTMLElement,
  stage: HTMLElement,
  settingsRef: { current: Settings },
  itemsRef: { current: IrisGalleryItem[] },
  callbacks: Callbacks,
): Controller | null => {
  const doc = root.ownerDocument;
  const canvas = doc.createElement("canvas");
  canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      premultipliedAlpha: true,
      powerPreference: "high-performance",
    });
  } catch {
    return null;
  }
  stage.appendChild(canvas);
  renderer.setClearColor(0x000000, 0);

  const loaded = new Array<number>(MAX_ITEMS).fill(0);
  const fading = new Array<boolean>(MAX_ITEMS).fill(false);
  const cardUniforms = {
    uAtlas: { value: null as THREE.Texture | null },
    uGrid: { value: new THREE.Vector2(1, 1) },
    uInset: { value: 0.004 },
    uLoaded: { value: loaded },
    uRadius: { value: 0.18 },
    uShade: { value: 0.6 },
  };
  const cardMaterial = new THREE.ShaderMaterial({
    uniforms: cardUniforms,
    vertexShader: cardVertexShader,
    fragmentShader: cardFragmentShader,
    transparent: false,
    alphaToCoverage: true,
    depthTest: true,
    depthWrite: true,
    side: THREE.DoubleSide,
  });
  const plane = new THREE.PlaneGeometry(1, 1);
  const sizes = new Float32Array(MAX_CARDS * 2);
  const extras = new Float32Array(MAX_CARDS * 4);
  const sizeAttribute = new THREE.InstancedBufferAttribute(sizes, 2);
  const extraAttribute = new THREE.InstancedBufferAttribute(extras, 4);
  sizeAttribute.setUsage(THREE.DynamicDrawUsage);
  extraAttribute.setUsage(THREE.DynamicDrawUsage);
  plane.setAttribute("aSize", sizeAttribute);
  plane.setAttribute("aCard", extraAttribute);
  const ring = new THREE.InstancedMesh(plane, cardMaterial, MAX_CARDS);
  ring.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  ring.frustumCulled = false;
  ring.count = 0;

  const photoUniforms = {
    uImage: { value: null as THREE.Texture | null },
    uImageAspect: { value: 0.75 },
    uSize: { value: new THREE.Vector2(1, 1) },
    uRound: { value: 0 },
  };
  const photoMaterial = new THREE.ShaderMaterial({
    uniforms: photoUniforms,
    vertexShader: photoVertexShader,
    fragmentShader: photoFragmentShader,
    transparent: true,
    premultipliedAlpha: true,
    depthTest: false,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const photoGeometry = new THREE.PlaneGeometry(1, 1);
  const photo = new THREE.Mesh(photoGeometry, photoMaterial);
  photo.frustumCulled = false;
  photo.renderOrder = 2;
  photo.visible = false;

  const scene = new THREE.Scene();
  scene.add(ring, photo);
  const camera = new THREE.PerspectiveCamera(30, 1, 1, 10000);

  let atlasCanvas: HTMLCanvasElement | null = null;
  let atlasTexture: THREE.CanvasTexture | null = null;
  let images: HTMLImageElement[] = [];
  const imageTextures = new Map<number, THREE.Texture>();
  let itemsKey = "";
  let width = 1;
  let height = 1;
  let dpr = 1;
  const cards: Card[] = [];
  let count = 0;
  const arcT = new Float64Array(LUT + 1);
  let lutKey = "";
  let rot = 0;
  let rotVelocity = 0;
  let pendingRot = 0;
  let spinRate = 1;
  let spinRateV = 0;
  let morph = 0;
  let stateTarget: IrisGalleryState = "gallery";
  let phaseClock = 0;
  let hovered = -1;
  let focus: Focus | null = null;
  let raf = 0;
  let last = 0;
  let visible = false;
  let destroyed = false;
  let lost = false;
  const pointer = { clientX: 0, clientY: 0, inside: false };
  let press: {
    id: number;
    x: number;
    y: number;
    lastAngle: number;
    moved: boolean;
    samples: { t: number; d: number }[];
  } | null = null;
  const tmpPosition = new THREE.Vector3();
  const tmpQuaternion = new THREE.Quaternion();
  const tmpScale = new THREE.Vector3();
  const tmpEuler = new THREE.Euler(0, 0, 0, "ZYX");
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const localRay = new THREE.Ray();
  const zPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  const hit = new THREE.Vector3();
  let geometry = {
    rxG: 1,
    ryG: 1,
    wG: 1,
    hG: 1,
    rI: 1,
    wI: 1,
    hI: 1,
    rIn: 1,
    rOut: 1,
  };

  const reportState = (state: IrisGalleryState) => {
    if (state === stateTarget) return;
    stateTarget = state;
    phaseClock = 0;
    callbacks.onState(state);
  };

  const buildAtlas = () => {
    const items = itemsRef.current.slice(0, MAX_ITEMS);
    const key = items.map((item) => item.src).join("\u0000");
    if (key === itemsKey) return;
    itemsKey = key;
    images.forEach((image) => {
      image.onload = null;
    });
    imageTextures.forEach((texture) => texture.dispose());
    imageTextures.clear();
    atlasTexture?.dispose();
    loaded.fill(0);
    fading.fill(false);
    const total = Math.max(items.length, 1);
    const slotW = total <= 20 ? 384 : 256;
    const slotH = Math.round(slotW / SLOT_ASPECT);
    const cols = Math.ceil(Math.sqrt(total * SLOT_ASPECT));
    const rows = Math.ceil(total / cols);
    const canvasAtlas = doc.createElement("canvas");
    canvasAtlas.width = cols * slotW;
    canvasAtlas.height = rows * slotH;
    atlasCanvas = canvasAtlas;
    const context = canvasAtlas.getContext("2d");
    atlasTexture = new THREE.CanvasTexture(canvasAtlas);
    atlasTexture.colorSpace = THREE.NoColorSpace;
    atlasTexture.minFilter = THREE.LinearMipmapLinearFilter;
    atlasTexture.magFilter = THREE.LinearFilter;
    atlasTexture.generateMipmaps = true;
    atlasTexture.anisotropy = renderer.capabilities.getMaxAnisotropy();
    cardUniforms.uAtlas.value = atlasTexture;
    cardUniforms.uGrid.value.set(cols, rows);
    cardUniforms.uInset.value = 1.5 / slotW;
    images = items.map((item, index) => {
      const image = new Image();
      image.crossOrigin = "anonymous";
      image.decoding = "async";
      image.onload = () => {
        if (destroyed || atlasCanvas !== canvasAtlas || !context) return;
        const aspect = image.naturalWidth / Math.max(image.naturalHeight, 1);
        let sw = image.naturalWidth;
        let sh = image.naturalHeight;
        if (aspect > SLOT_ASPECT) sw = sh * SLOT_ASPECT;
        else sh = sw / SLOT_ASPECT;
        const sx = (image.naturalWidth - sw) / 2;
        const sy = (image.naturalHeight - sh) * 0.4;
        context.drawImage(
          image,
          sx,
          sy,
          sw,
          sh,
          (index % cols) * slotW,
          Math.floor(index / cols) * slotH,
          slotW,
          slotH,
        );
        if (atlasTexture) atlasTexture.needsUpdate = true;
        fading[index] = true;
        schedule();
      };
      image.src = item.src;
      return image;
    });
  };

  const layout = () => {
    const settings = settingsRef.current;
    const rect = root.getBoundingClientRect();
    const nextDpr = Math.min(window.devicePixelRatio || 1, Math.max(settings.dpr, 0.5));
    width = Math.max(1, Math.round(rect.width));
    height = Math.max(1, Math.round(rect.height));
    if (nextDpr !== dpr) {
      dpr = nextDpr;
      renderer.setPixelRatio(dpr);
    }
    renderer.setSize(width, height, false);
    count = clamp(Math.round(settings.count), 8, MAX_CARDS);
    while (cards.length < count) {
      cards.push({
        matrix: new THREE.Matrix4(),
        inverse: new THREE.Matrix4(),
        w: 0,
        h: 0,
        lift: 0,
        liftV: 0,
        image: 0,
        visible: true,
        turn: 0,
      });
    }
    cards.length = count;
    const items = Math.max(1, Math.min(itemsRef.current.length, MAX_ITEMS));
    cards.forEach((card, i) => {
      card.image = i % items;
    });

    const aspect = clamp(settings.cardAspect, 0.4, 1.6);
    const gap = clamp(settings.gap, 0, 0.6);
    const margin = Math.min(width, height) * 0.06;
    let wG = Math.min(width, height) * 0.1;
    let rxG = 1;
    let ryG = 1;
    for (let pass = 0; pass < 6; pass++) {
      const hG = wG / aspect;
      rxG = Math.max(width / 2 - margin - wG / 2, wG);
      ryG = Math.max(height / 2 - margin - hG / 2, hG * 0.6);
      rxG = Math.min(rxG, ryG * 2.4);
      const perimeter =
        Math.PI * (3 * (rxG + ryG) - Math.sqrt((3 * rxG + ryG) * (rxG + 3 * ryG)));
      wG = (perimeter / count) * (1 - gap);
    }
    const hG = wG / aspect;
    const rOut = Math.min(width, height) * 0.42;
    const rIn = rOut * clamp(settings.pupil, 0.15, 0.85);
    const rI = (rOut + rIn) / 2;
    const hI = rOut - rIn;
    const finAngle = THREE.MathUtils.degToRad(clamp(settings.fin, 0, 80));
    const wI = ((TAU * rI) / count) * clamp(1.08 / Math.cos(finAngle), 1, 3.2);
    geometry = { rxG, ryG, wG, hG, rI, wI, hI, rIn, rOut };

    const key = `${rxG.toFixed(2)}|${ryG.toFixed(2)}`;
    if (key !== lutKey) {
      lutKey = key;
      const samples = 2048;
      const lengths = new Float64Array(samples + 1);
      let px = 0;
      let py = ryG;
      for (let k = 1; k <= samples; k++) {
        const t = Math.PI / 2 - (k / samples) * TAU;
        const x = rxG * Math.cos(t);
        const y = ryG * Math.sin(t);
        lengths[k] = lengths[k - 1] + Math.hypot(x - px, y - py);
        px = x;
        py = y;
      }
      const total = lengths[samples];
      let k = 0;
      for (let j = 0; j <= LUT; j++) {
        const target = (j / LUT) * total;
        while (k < samples - 1 && lengths[k + 1] < target) k++;
        const span = lengths[k + 1] - lengths[k] || 1;
        const f = (target - lengths[k]) / span;
        arcT[j] = Math.PI / 2 - ((k + f) / samples) * TAU;
      }
    }

    const fov = 22 + 16 * clamp(settings.depth, 0, 2);
    camera.fov = fov;
    camera.aspect = width / height;
    const distance = height / 2 / Math.tan(THREE.MathUtils.degToRad(fov / 2));
    camera.near = distance * 0.05;
    camera.far = distance * 4;
    camera.position.set(0, 0, distance);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  };

  const ellipseAngle = (s: number) => {
    const u = (((s % 1) + 1) % 1) * LUT;
    const j = Math.min(Math.floor(u), LUT - 1);
    return arcT[j] + (arcT[j + 1] - arcT[j]) * (u - j);
  };

  const pick = (clientX: number, clientY: number) => {
    const rect = root.getBoundingClientRect();
    ndc.set(((clientX - rect.left) / rect.width) * 2 - 1, -(((clientY - rect.top) / rect.height) * 2 - 1));
    raycaster.setFromCamera(ndc, camera);
    const radius = clamp(settingsRef.current.radius, 0, 0.5);
    let best = -1;
    let bestDistance = Infinity;
    for (let i = 0; i < count; i++) {
      const card = cards[i];
      if (!card.visible || card.w < 4) continue;
      if (focus && i === focus.card) continue;
      localRay.copy(raycaster.ray).applyMatrix4(card.inverse);
      if (!localRay.intersectPlane(zPlane, hit)) continue;
      const px = Math.abs(hit.x) * card.w;
      const py = Math.abs(hit.y) * card.h;
      if (px > card.w / 2 || py > card.h / 2) continue;
      const corner = Math.min(radius * card.w, 0.5 * Math.min(card.w, card.h));
      const qx = Math.max(px - card.w / 2 + corner, 0);
      const qy = Math.max(py - card.h / 2 + corner, 0);
      if (qx * qx + qy * qy > corner * corner) continue;
      hit.applyMatrix4(card.matrix);
      const distance = hit.distanceTo(camera.position);
      if (distance < bestDistance) {
        bestDistance = distance;
        best = i;
      }
    }
    return best;
  };

  const schedule = () => {
    if (destroyed || lost || !visible || raf) return;
    raf = requestAnimationFrame(frame);
  };

  const prewarm = (which: number) => {
    const image = images[which];
    if (!image || !image.complete || !image.naturalWidth || imageTextures.has(which)) return;
    const texture = new THREE.Texture(image);
    texture.colorSpace = THREE.NoColorSpace;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.generateMipmaps = true;
    texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
    texture.needsUpdate = true;
    imageTextures.set(which, texture);
    renderer.initTexture(texture);
  };

  const openCard = (index: number) => {
    const card = cards[index];
    if (!card) return;
    const image = images[card.image];
    if (!image || !image.complete || !image.naturalWidth) return;
    prewarm(card.image);
    const texture = imageTextures.get(card.image);
    if (!texture) return;
    photoUniforms.uImage.value = texture;
    photoUniforms.uImageAspect.value = image.naturalWidth / Math.max(image.naturalHeight, 1);
    card.matrix.decompose(tmpPosition, tmpQuaternion, tmpScale);
    focus = {
      card: index,
      item: card.image,
      e: 0,
      v: 0,
      target: 1,
      start: {
        position: tmpPosition.clone(),
        quaternion: tmpQuaternion.clone(),
        w: card.w,
        h: card.h,
      },
      aspect: card.w / Math.max(card.h, 1),
    };
    hovered = -1;
    root.style.cursor = "";
    callbacks.onFocus(card.image);
    schedule();
  };

  const closeCard = () => {
    if (!focus || focus.target === 0) return;
    focus.target = 0;
    if (settingsRef.current.mode === "cycle") {
      reportState("gallery");
      phaseClock = 0;
    }
    callbacks.onFocus(-1);
    schedule();
  };

  function frame(now: number) {
    raf = 0;
    if (destroyed || lost) return;
    const settings = settingsRef.current;
    const dt = last ? Math.min(Math.max((now - last) / 1000, 0), 0.05) : 1 / 60;
    last = now;
    const reduced = settings.reduced;
    const running = !settings.paused && !reduced;
    let busy = false;

    if (pointer.inside && !press && settings.focusOnClick && !(focus && focus.target === 1)) {
      const candidate = pick(pointer.clientX, pointer.clientY);
      if (candidate !== hovered) {
        hovered = candidate;
        root.style.cursor = candidate >= 0 ? "pointer" : settings.draggable ? "grab" : "";
        if (candidate >= 0) prewarm(cards[candidate].image);
      }
    } else if (!pointer.inside) {
      hovered = -1;
    }

    const holding = settings.pauseOnHover && hovered >= 0;
    const stopped = holding || !!focus || !running;
    [spinRate, spinRateV] = springTo(spinRate, spinRateV, stopped ? 0 : 1, dt, stopped ? 0.25 : 0.9);
    if (Math.abs(spinRate - (stopped ? 0 : 1)) > 1e-3) busy = true;

    let wanted: IrisGalleryState = stateTarget;
    if (settings.mode === "gallery") wanted = "gallery";
    else if (settings.mode === "iris") wanted = "iris";
    else if (running && !holding && !press && !focus) {
      phaseClock += dt;
      const span = stateTarget === "gallery" ? Math.max(settings.interval, 1) : Math.max(settings.hold, 1);
      if (phaseClock >= span) wanted = stateTarget === "gallery" ? "iris" : "gallery";
    }
    if (settings.mode === "cycle" && reduced) wanted = "gallery";
    if (wanted !== stateTarget) reportState(wanted);
    if (settings.mode === "cycle" && running) busy = true;

    const morphGoal = focus && focus.target === 1 ? 1 : stateTarget === "iris" ? 1 : 0;
    const rate = reduced ? 1 / 0.001 : 1 / Math.max(settings.morphDuration, 0.2);
    if (morph < morphGoal) morph = Math.min(morphGoal, morph + rate * dt);
    else if (morph > morphGoal) morph = Math.max(morphGoal, morph - rate * dt);
    if (morph !== morphGoal) busy = true;

    const spin = running ? (settings.speed / 360) * Math.max(spinRate, 0) : 0;
    if (!press || !press.moved) {
      const glide = pendingRot * (1 - Math.exp(-dt / (reduced ? 0.02 : 0.18)));
      pendingRot -= glide;
      if (Math.abs(pendingRot) < 1e-6) pendingRot = 0;
      rot += spin * dt + rotVelocity * dt + glide;
      rotVelocity *= Math.exp(-dt * 1.6);
    }
    if (Math.abs(spin) > 1e-6 || Math.abs(rotVelocity) > 1e-5 || pendingRot !== 0) busy = true;

    const g = geometry;
    const stagger = clamp(settings.stagger, 0, 2);
    const finMax = THREE.MathUtils.degToRad(clamp(settings.fin, 0, 88));
    cardUniforms.uRadius.value = clamp(settings.radius, 0, 0.5);
    cardUniforms.uShade.value = clamp(settings.shade, 0, 1);

    for (let i = 0; i < count; i++) {
      const card = cards[i];
      const s = (((i / count + rot) % 1) + 1) % 1;
      const theta = Math.PI / 2 - s * TAU;
      const along = Math.abs(wrapAngle(theta - Math.PI / 2)) / Math.PI;
      const m = smooth(morph * (1 + stagger) - along * stagger);
      const t = ellipseAngle(s);
      const gx = g.rxG * Math.cos(t);
      const gy = g.ryG * Math.sin(t);
      const ix = g.rI * Math.cos(theta);
      const iy = g.rI * Math.sin(theta);
      const x = gx + (ix - gx) * m;
      const y = gy + (iy - gy) * m;
      const w = g.wG + (g.wI - g.wG) * m;
      const h = g.hG + (g.hI - g.hG) * m;
      const radial = theta - Math.PI / 2;
      if (m <= 1e-4 || m >= 1 - 1e-4) card.turn = wrapAngle(radial);
      else card.turn += wrapAngle(radial - card.turn);
      const liftTarget = hovered === i ? 1 : 0;
      [card.lift, card.liftV] = springTo(card.lift, card.liftV, liftTarget, dt, reduced ? 0.05 : 0.4, 0.8);
      if (Math.abs(card.lift - liftTarget) > 1e-3 || Math.abs(card.liftV) > 1e-3) busy = true;
      const lift = Math.max(card.lift, 0);
      const grow = 1 + 0.07 * lift;
      tmpPosition.set(x, y, -y * 0.02 + 24 * lift);
      tmpEuler.set(0, finMax * m, card.turn * m, "ZYX");
      tmpQuaternion.setFromEuler(tmpEuler);
      tmpScale.set(w * grow, h * grow, 1);
      card.matrix.compose(tmpPosition, tmpQuaternion, tmpScale);
      card.inverse.copy(card.matrix).invert();
      card.w = w * grow;
      card.h = h * grow;
      card.visible = !(focus && i === focus.card);
    }

    for (let i = 0; i < count; i++) {
      const card = cards[i];
      ring.setMatrixAt(i, card.matrix);
      sizes[i * 2] = card.w;
      sizes[i * 2 + 1] = card.h;
      extras[i * 4] = card.image;
      extras[i * 4 + 1] = Math.max(card.lift, 0);
      extras[i * 4 + 2] = card.visible ? 1 : 0;
    }
    ring.count = count;
    ring.instanceMatrix.needsUpdate = true;
    sizeAttribute.needsUpdate = true;
    extraAttribute.needsUpdate = true;

    if (focus) {
      [focus.e, focus.v] = springTo(focus.e, focus.v, focus.target, dt, reduced ? 0.08 : 0.85, 0.9);
      const e = clamp(focus.e, 0, 1);
      const card = cards[focus.card];
      if (focus.target === 0) {
        card.matrix.decompose(tmpPosition, tmpQuaternion, tmpScale);
        focus.start.position.copy(tmpPosition);
        focus.start.quaternion.copy(tmpQuaternion);
        focus.start.w = card.w;
        focus.start.h = card.h;
      }
      const diameter = g.rIn * 2 * 0.94;
      photo.position.lerpVectors(focus.start.position, tmpPosition.set(0, 0, 40), e);
      photo.quaternion.slerpQuaternions(focus.start.quaternion, tmpQuaternion.identity(), e);
      const w = focus.start.w + (diameter - focus.start.w) * e;
      const h = focus.start.h + (diameter - focus.start.h) * e;
      photo.scale.set(w, h, 1);
      photoUniforms.uSize.value.set(w, h);
      const startRound = Math.min((clamp(settings.radius, 0, 0.5) * focus.start.w * 2) / Math.min(focus.start.w, focus.start.h), 1);
      photoUniforms.uRound.value = startRound + (1 - startRound) * e;
      photo.visible = true;
      busy = true;
      if (focus.target === 0 && focus.e < 0.002 && Math.abs(focus.v) < 0.02) {
        focus = null;
        photo.visible = false;
      }
    }

    for (let i = 0; i < MAX_ITEMS; i++) {
      if (fading[i] && loaded[i] < 1) {
        loaded[i] = reduced ? 1 : Math.min(1, loaded[i] + dt / 0.5);
        busy = true;
      }
    }

    root.style.setProperty("--iris-caption-y", `${height / 2 + g.rOut + 18}px`);
    renderer.render(scene, camera);
    if (busy || pointer.inside) schedule();
  }

  const locate = (event: PointerEvent) => {
    pointer.clientX = event.clientX;
    pointer.clientY = event.clientY;
  };

  const pointerAngle = (clientX: number, clientY: number) => {
    const rect = root.getBoundingClientRect();
    return Math.atan2(-(clientY - rect.top - height / 2), clientX - rect.left - width / 2);
  };

  const onMove = (event: PointerEvent) => {
    if (event.pointerType !== "touch") {
      pointer.inside = true;
      locate(event);
    }
    if (press && press.id === event.pointerId) {
      if (!press.moved && Math.hypot(event.clientX - press.x, event.clientY - press.y) > 6) {
        press.moved = true;
        hovered = -1;
        root.style.cursor = "grabbing";
        try {
          stage.setPointerCapture(event.pointerId);
        } catch {}
      }
      if (press.moved && settingsRef.current.draggable) {
        const angle = pointerAngle(event.clientX, event.clientY);
        const delta = -wrapAngle(angle - press.lastAngle) / TAU;
        press.lastAngle = angle;
        rot += delta;
        const t = performance.now();
        press.samples.push({ t, d: delta });
        while (press.samples.length && t - press.samples[0].t > 100) press.samples.shift();
      }
    }
    schedule();
  };

  const onDown = (event: PointerEvent) => {
    if (!event.isPrimary || event.button > 0) return;
    press = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      lastAngle: pointerAngle(event.clientX, event.clientY),
      moved: false,
      samples: [],
    };
    rotVelocity = 0;
    schedule();
  };

  const finish = (event: PointerEvent, cancelled: boolean) => {
    if (!press || press.id !== event.pointerId) return;
    const settings = settingsRef.current;
    const ended = press;
    press = null;
    try {
      if (stage.hasPointerCapture(event.pointerId)) stage.releasePointerCapture(event.pointerId);
    } catch {}
    if (ended.moved) {
      const now = performance.now();
      const recent = ended.samples.filter((sample) => now - sample.t < 100);
      if (recent.length > 1) {
        const span = Math.max((recent[recent.length - 1].t - recent[0].t) / 1000, 1 / 60);
        rotVelocity = clamp(recent.reduce((sum, sample) => sum + sample.d, 0) / span, -1.5, 1.5);
      }
    } else if (!cancelled) {
      if (focus && focus.target === 1) {
        closeCard();
      } else if (settings.focusOnClick) {
        const index = pick(event.clientX, event.clientY);
        if (index >= 0) openCard(index);
      }
    }
    root.style.cursor = "";
    schedule();
  };

  const onUp = (event: PointerEvent) => finish(event, false);
  const onCancel = (event: PointerEvent) => finish(event, true);
  const onLeave = (event: PointerEvent) => {
    if (press && press.id === event.pointerId) return;
    pointer.inside = false;
    hovered = -1;
    root.style.cursor = "";
    schedule();
  };

  const onWheel = (event: WheelEvent) => {
    if (!settingsRef.current.wheel) return;
    event.preventDefault();
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? height : 1;
    const delta = clamp((event.deltaY + event.deltaX) * unit, -240, 240);
    pendingRot += delta / 100 / Math.max(count, 1);
    schedule();
  };

  const onKey = (event: KeyboardEvent) => {
    if (event.key === "Escape") {
      closeCard();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      pendingRot += 1 / Math.max(count, 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      pendingRot -= 1 / Math.max(count, 1);
    } else if (event.key === "Enter" && event.target === root) {
      event.preventDefault();
      if (focus) closeCard();
      else reportState(stateTarget === "iris" ? "gallery" : "iris");
    }
    schedule();
  };

  stage.addEventListener("pointerdown", onDown);
  stage.addEventListener("pointermove", onMove);
  stage.addEventListener("pointerup", onUp);
  stage.addEventListener("pointercancel", onCancel);
  stage.addEventListener("pointerleave", onLeave);
  stage.addEventListener("wheel", onWheel, { passive: false });
  root.addEventListener("keydown", onKey);

  const resizer = new ResizeObserver(() => {
    layout();
    schedule();
  });
  resizer.observe(root);

  const observer =
    typeof IntersectionObserver === "undefined"
      ? null
      : new IntersectionObserver(
          ([entry]) => {
            visible = entry.isIntersecting;
            if (visible) {
              last = 0;
              schedule();
            } else if (raf) {
              cancelAnimationFrame(raf);
              raf = 0;
            }
          },
          { rootMargin: "80px" },
        );
  if (observer) observer.observe(root);
  else visible = true;

  const onLost = (event: Event) => {
    event.preventDefault();
    lost = true;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  };
  const onRestored = () => {
    lost = false;
    itemsKey = "";
    buildAtlas();
    schedule();
  };
  canvas.addEventListener("webglcontextlost", onLost);
  canvas.addEventListener("webglcontextrestored", onRestored);

  buildAtlas();
  layout();
  photo.visible = true;
  renderer.compile(scene, camera);
  photo.visible = false;
  if (settingsRef.current.mode === "iris" && !settingsRef.current.reduced) {
    stateTarget = "iris";
    morph = 1;
  }
  schedule();

  return {
    sync: () => {
      buildAtlas();
      layout();
      if (focus && focus.card >= count) {
        focus = null;
        photo.visible = false;
      }
      last = 0;
      schedule();
    },
    open: (index: number) => {
      const target = cards.findIndex((card) => card.image === index);
      if (target >= 0) openCard(target);
    },
    close: closeCard,
    setState: (state: IrisGalleryState) => {
      reportState(state);
      schedule();
    },
    rotate: (amount: number) => {
      pendingRot += amount / Math.max(count, 1);
      schedule();
    },
    destroy: () => {
      destroyed = true;
      if (raf) cancelAnimationFrame(raf);
      observer?.disconnect();
      resizer.disconnect();
      stage.removeEventListener("pointerdown", onDown);
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerup", onUp);
      stage.removeEventListener("pointercancel", onCancel);
      stage.removeEventListener("pointerleave", onLeave);
      stage.removeEventListener("wheel", onWheel);
      root.removeEventListener("keydown", onKey);
      root.style.cursor = "";
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      images.forEach((image) => {
        image.onload = null;
      });
      imageTextures.forEach((texture) => texture.dispose());
      atlasTexture?.dispose();
      plane.dispose();
      photoGeometry.dispose();
      cardMaterial.dispose();
      photoMaterial.dispose();
      ring.dispose();
      renderer.dispose();
      if (!renderer.getContext().isContextLost()) renderer.forceContextLoss();
      canvas.remove();
    },
  };
};

export const IrisGallery = forwardRef<IrisGalleryHandle, IrisGalleryProps>(function IrisGallery(
  {
    items = defaultItems,
    count = 28,
    mode = "cycle",
    interval = 6,
    hold = 4,
    morphDuration = 1.8,
    stagger = 0.7,
    speed = 6,
    fin = 60,
    pupil = 0.52,
    cardAspect = 0.78,
    radius = 0.18,
    gap = 0.1,
    depth = 1,
    shade = 0.6,
    backgroundColor = "transparent",
    focusOnClick = true,
    captions = true,
    draggable = true,
    wheel = true,
    pauseOnHover = true,
    paused = false,
    dpr = 2,
    ariaLabel = "Iris gallery. Click a photo to bring it into the centre, drag or scroll to turn the ring.",
    onFocusChange,
    onStateChange,
    className,
    style,
    children,
  },
  ref,
) {
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<Controller | null>(null);
  const reduced = useSyncExternalStore(subscribeToMotion, readMotion, () => false);
  const [focused, setFocused] = useState(-1);
  const [failed, setFailed] = useState(false);
  const list = items.length ? items : defaultItems;
  const itemsRef = useRef(list);

  const settings: Settings = {
    items: list,
    count,
    mode,
    interval,
    hold,
    morphDuration,
    stagger,
    speed,
    fin,
    pupil,
    cardAspect,
    radius,
    gap,
    depth,
    shade,
    backgroundColor,
    focusOnClick,
    captions,
    draggable,
    wheel,
    pauseOnHover,
    paused,
    dpr,
    reduced,
  };
  const settingsRef = useRef(settings);
  const callbacksRef = useRef({ onFocusChange, onStateChange });

  useEffect(() => {
    settingsRef.current = settings;
    itemsRef.current = list;
    callbacksRef.current = { onFocusChange, onStateChange };
    controllerRef.current?.sync();
  });

  useEffect(() => {
    const root = rootRef.current;
    const stage = stageRef.current;
    if (!root || !stage) return;
    const controller = createIris(root, stage, settingsRef, itemsRef, {
      onFocus: (index) => {
        setFocused(index);
        const item = index >= 0 ? itemsRef.current[index] ?? null : null;
        callbacksRef.current.onFocusChange?.(item, index);
      },
      onState: (state) => callbacksRef.current.onStateChange?.(state),
    });
    if (!controller) {
      const frame = requestAnimationFrame(() => setFailed(true));
      return () => cancelAnimationFrame(frame);
    }
    controllerRef.current = controller;
    return () => {
      controller.destroy();
      controllerRef.current = null;
    };
  }, []);

  useImperativeHandle(
    ref,
    () => ({
      open: (index: number) => controllerRef.current?.open(index),
      close: () => controllerRef.current?.close(),
      setState: (state: IrisGalleryState) => controllerRef.current?.setState(state),
      rotate: (cards: number) => controllerRef.current?.rotate(cards),
    }),
    [],
  );

  const background = backgroundColor.trim().toLowerCase();
  const transparent = background === "transparent" || background === "";
  const light = !transparent && isLight(background);
  const current = focused >= 0 ? list[focused] : null;

  return (
    <div
      ref={rootRef}
      className={cn("relative h-full min-h-[420px] w-full overflow-hidden", className)}
      style={{ backgroundColor: transparent ? undefined : backgroundColor, ...style }}
      role="region"
      aria-roledescription="gallery"
      aria-label={ariaLabel}
      tabIndex={0}
    >
      <div ref={stageRef} style={stageStyle} />
      {failed ? (
        <div style={{ ...overlayStyle, gap: 10, flexWrap: "wrap", padding: 24, alignContent: "center" }}>
          {list.slice(0, 12).map((item) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={item.src}
              src={item.src}
              alt={item.alt}
              style={{ width: 72, height: 96, objectFit: "cover", borderRadius: 12 }}
            />
          ))}
        </div>
      ) : null}
      <ul style={hiddenStyle}>
        {list.map((item) => (
          <li key={item.src}>{item.title ? `${item.title}: ${item.alt}` : item.alt}</li>
        ))}
      </ul>
      {children ? (
        <div style={{ ...overlayStyle, opacity: current ? 0 : 1, transition: "opacity 300ms ease" }}>
          <div style={{ pointerEvents: current ? "none" : "auto" }}>{children}</div>
        </div>
      ) : null}
      {captions ? (
        <div
          aria-live="polite"
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: "min(var(--iris-caption-y, 90%), calc(100% - 52px))",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 2,
            pointerEvents: "none",
            opacity: current ? 1 : 0,
            transform: current ? "translateY(0)" : "translateY(6px)",
            transition: current
              ? "opacity 420ms ease 420ms, transform 520ms cubic-bezier(0.22, 1, 0.36, 1) 420ms"
              : "opacity 160ms ease, transform 160ms ease",
            color: light ? "rgba(78, 62, 66, 0.92)" : transparent ? "inherit" : "rgba(255, 255, 255, 0.94)",
            textAlign: "center",
          }}
        >
          {current ? (
            <>
              <span style={{ fontSize: 15, fontWeight: 600, lineHeight: 1.35 }}>{current.title ?? current.alt}</span>
              {current.subtitle ? (
                <span style={{ fontSize: 13, opacity: 0.6, lineHeight: 1.35 }}>{current.subtitle}</span>
              ) : null}
            </>
          ) : null}
        </div>
      ) : null}
    </div>
  );
});

IrisGallery.displayName = "IrisGallery";

export default IrisGallery;
