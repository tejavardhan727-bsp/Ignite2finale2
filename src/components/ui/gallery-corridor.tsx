import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type ComponentProps,
} from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { ArrowRight, ChevronDown, X } from "lucide-react";
import {
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  DoubleSide,
  LinearFilter,
  LinearSRGBColorSpace,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Raycaster,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  Texture,
  TextureLoader,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import { cn } from "../../lib/utils";
import { CORRIDOR_ORGANISERS, type OrganiserPartner } from "../../data/portalData";
import {
  createOrganiserPanelTexture,
  createPanelLabelTexture,
  refreshPanelLabelTexture,
} from "../../utils/panelTexture";

export type CorridorItem = {
  id: string;
  title: string;
  shortTitle?: string;
  color: string;
  bgPrimary?: string;
  bgSecondary?: string;
  textColor?: string;
  imageSrc?: string;
};

export type GalleryCorridorHandle = {
  goHome: () => void;
  enterWithWarp: () => void;
  goToSection: (sectionIdx: number) => void;
};

export type GalleryCorridorProps = Omit<ComponentProps<"div">, "children"> & {
  items: CorridorItem[];
  entered: boolean;
  heroVisible: boolean;
  onExploreSection: (index: number) => void;
  isExploring: boolean;
  onActiveIndexChange?: (index: number) => void;
  onAtEntryChange?: (atEntry: boolean) => void;
  onShowReplayChange?: (show: boolean) => void;
  disableKeyboard?: boolean;
};

type WallSide = "right" | "left" | "top" | "bottom";

type PanelPlacement = {
  side: WallSide;
  slot: number;
  tc: number;
  t0: number;
  t1: number;
  theta0: number;
  theta1: number;
  iw: number;
  ih: number;
};

type Piece = {
  index: number;
  cycle: number;
  place: PanelPlacement;
  mesh: Mesh<BufferGeometry, ShaderMaterial>;
  posAttr: BufferAttribute;
  nrmAttr: BufferAttribute;
  color: Color;
  k: number; // 0 = inlaid on curved tunnel wall, 1 = auto-presented dead-center on screen
  labelTexture: CanvasTexture;
  labelCanvas: HTMLCanvasElement;
};

type OrganiserPiece = {
  index: number;
  partner: OrganiserPartner;
  cycle: number;
  place: PanelPlacement;
  mesh: Mesh<BufferGeometry, ShaderMaterial>;
  posAttr: BufferAttribute;
  nrmAttr: BufferAttribute;
  color: Color;
  k: number; // 0 = mounted on left/right/top/bottom tunnel wall, 1 = clicked into center screen
  texture: CanvasTexture;
};

type StickerSpec = {
  src: string;
  aspect: number;
  height: number;
  slotOffset: number;
  theta: number;
  radiusScale: number;
  mode: "hang" | "peek-left" | "float";
  phase: number;
};

type TunnelSticker = {
  spec: StickerSpec;
  mesh: Mesh<PlaneGeometry, MeshBasicMaterial>;
};

type PathSample = {
  center: Vector3;
  tangent: Vector3;
  right: Vector3;
  up: Vector3;
  yawRate: number;
};

// Sleek looping architectural metallic tunnel dimensions
const RADIUS = 4.65;
const CIRC_CELLS = 16;
const RING_CELL = (2 * Math.PI * RADIUS) / CIRC_CELLS; // ~1.826
const VISIBLE_RINGS = 60;
const TUBE_RADIAL_SEGS = 72;

// Sculpted 3D metallic circular architectural rings wrapping around the tunnel interior
const RIB_COUNT = 34;
const RIB_SPACING = 2.6;
const RIB_ARC_SEGS = 48;

// Positioned cleanly inside RADIUS - 0.84 with periodic 40-unit section cadence & exact 20-unit midpoint organisers
const PANEL_RADIUS = RADIUS - 0.84;
const ORGANISER_RADIUS = RADIUS - 0.72;
const PANEL_W = 2 * RING_CELL;
const PANEL_H = 2 * RING_CELL;
const PANEL_COLS = 18;
const PANEL_ROWS = 16;

const START = 26.0; // Short entrance distance to first section square (college header at midpoint t = 13.0)
const SPACING = 26.0; // Compact gap between consecutive sections (26.0) and between logos & sections (13.0)
const BACK = 5.4;
const PROXIMITY_RANGE = 4.6;
const ORG_BACK = 4.6;
const ORG_PROXIMITY_RANGE = 3.9;
const SETTLE_WINDOW = 4.2;
const REVEAL_MAX_DZ = 11.4; // Strict horizon: hide upcoming/future items until user scrolls closer
const PATH_STEP = 0.25;

// Balanced 5 cute Avengers cutouts spaced cleanly across the 7-section endless loop
const MINIMAL_TUNNEL_STICKERS: StickerSpec[] = [
  {
    src: "/assets/cutouts/spiderman_hanging.png",
    aspect: 121 / 306,
    height: 2.15,
    slotOffset: 0.45,
    theta: Math.PI * 0.5,
    radiusScale: 0.72,
    mode: "hang",
    phase: 0.5,
  },
  {
    src: "/assets/cutouts/doom_glow.png",
    aspect: 351 / 455,
    height: 1.95,
    slotOffset: 1.85,
    theta: 0.12 * Math.PI,
    radiusScale: 0.74,
    mode: "float",
    phase: 1.8,
  },
  {
    src: "/assets/cutouts/thor_peeking.png",
    aspect: 210 / 280,
    height: 1.9,
    slotOffset: 3.35,
    theta: 0.88 * Math.PI,
    radiusScale: 0.75,
    mode: "peek-left",
    phase: 3.1,
  },
  {
    src: "/assets/cutouts/ironman_peeking.png",
    aspect: 215 / 260,
    height: 1.9,
    slotOffset: 4.82,
    theta: 0.16 * Math.PI,
    radiusScale: 0.74,
    mode: "float",
    phase: 4.4,
  },
  {
    src: "/assets/cutouts/cap_peeking.png",
    aspect: 230 / 270,
    height: 1.9,
    slotOffset: 6.28,
    theta: 0.86 * Math.PI,
    radiusScale: 0.75,
    mode: "peek-left",
    phase: 5.6,
  },
];

const RAW = LinearSRGBColorSpace;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const smooth = (x: number) => x * x * (3 - 2 * x);

function yawAt(t: number): number {
  if (t <= 0) return 0;
  const r = smooth(clamp(t / 12, 0, 1));
  return (
    r *
    (0.78 * Math.sin(t * 0.028) +
      0.46 * Math.sin(t * 0.061 + 0.45) -
      0.28 * Math.sin(t * 0.017 + 1.1))
  );
}

function pitchAt(t: number): number {
  if (t <= 0) return 0;
  const r = smooth(clamp(t / 16, 0, 1));
  return (
    r *
    (-0.22 * Math.sin(t * 0.032) +
      0.16 * Math.sin(t * 0.064 + 1.0) -
      0.1 * Math.cos(t * 0.021 + 0.4))
  );
}

function tangentAt(t: number, out = new Vector3()): Vector3 {
  const y = yawAt(t);
  const pt = pitchAt(t);
  const cp = Math.cos(pt);
  return out.set(Math.sin(y) * cp, Math.sin(pt), -Math.cos(y) * cp).normalize();
}

class EndlessTunnelPath {
  private samples: PathSample[] = [];
  private readonly worldUp = new Vector3(0, 1, 0);
  private readonly tmpTan = new Vector3();

  constructor(initialMaxT: number) {
    const tan0 = tangentAt(0);
    const right0 = new Vector3().crossVectors(tan0, this.worldUp).normalize();
    const up0 = new Vector3().crossVectors(right0, tan0).normalize();
    const yawRate0 = (yawAt(0.25) - yawAt(0)) / 0.25;
    this.samples.push({
      center: new Vector3(0, 0, 0),
      tangent: tan0,
      right: right0,
      up: up0,
      yawRate: yawRate0,
    });
    this.ensureLength(initialMaxT);
  }

  ensureLength(targetT: number): void {
    const needed = Math.ceil(Math.max(0, targetT) / PATH_STEP) + 8;
    while (this.samples.length <= needed) {
      const idx = this.samples.length;
      const tPrev = (idx - 1) * PATH_STEP;
      const tCur = idx * PATH_STEP;
      const prev = this.samples[idx - 1];
      tangentAt(tPrev + PATH_STEP * 0.5, this.tmpTan);
      const center = prev.center.clone().addScaledVector(this.tmpTan, PATH_STEP);
      const tangent = tangentAt(tCur);
      const right = new Vector3().crossVectors(tangent, this.worldUp).normalize();
      const up = new Vector3().crossVectors(right, tangent).normalize();
      const yawRate = (yawAt(tCur + 0.25) - yawAt(Math.max(0, tCur - 0.25))) / 0.5;
      this.samples.push({ center, tangent, right, up, yawRate });
    }
  }

  sampleInto(
    t: number,
    outCenter: Vector3,
    outTan: Vector3,
    outRight: Vector3,
    outUp: Vector3
  ): number {
    const clampedT = Math.max(0, t);
    this.ensureLength(clampedT + 2);
    const f = clampedT / PATH_STEP;
    const i0 = Math.floor(f);
    const i1 = Math.min(this.samples.length - 1, i0 + 1);
    const frac = f - i0;
    const a = this.samples[i0];
    const b = this.samples[i1];

    outCenter.copy(a.center).lerp(b.center, frac);
    outTan.copy(a.tangent).lerp(b.tangent, frac).normalize();
    outRight.crossVectors(outTan, this.worldUp).normalize();
    outUp.crossVectors(outRight, outTan).normalize();
    return a.yawRate + (b.yawRate - a.yawRate) * frac;
  }

  onTubeInto(
    t: number,
    theta: number,
    radius: number,
    outPos: Vector3,
    outNrm: Vector3,
    sCenter: Vector3,
    sTan: Vector3,
    sRight: Vector3,
    sUp: Vector3
  ): void {
    this.sampleInto(t, sCenter, sTan, sRight, sUp);
    const c = Math.cos(theta);
    const s = Math.sin(theta);
    outPos
      .copy(sCenter)
      .addScaledVector(sRight, c * radius)
      .addScaledVector(sUp, s * radius);
    outNrm
      .copy(sRight)
      .multiplyScalar(-c)
      .addScaledVector(sUp, -s)
      .normalize();
  }
}

function placementForSlot(slot: number): PanelPlacement {
  const side: WallSide = slot % 2 === 0 ? "right" : "left";
  const tc = START + slot * SPACING;
  const cellAng = (Math.PI * 2) / CIRC_CELLS;
  const halfAng = cellAng;
  const centerTheta = side === "right" ? 0 : Math.PI;
  return {
    side,
    slot,
    tc,
    t0: tc - PANEL_W * 0.5,
    t1: tc + PANEL_W * 0.5,
    theta0: centerTheta - halfAng,
    theta1: centerTheta + halfAng,
    iw: PANEL_W,
    ih: PANEL_H,
  };
}

// Sides-only (left & right) periodic placement strictly halfway between consecutive section squares
function placementForOrganiser(
  partner: OrganiserPartner,
  cycle: number,
  sectionCount: number
): PanelPlacement {
  const cycleLenT = sectionCount * SPACING;
  const baseT = START + partner.slotOffset * SPACING;
  const tc = baseT + cycle * cycleLenT;

  const isWideInstitutional = partner.id === "pesce-header";
  const ih = isWideInstitutional ? 1.05 : 1.48;
  const iw = isWideInstitutional
    ? clamp(ih * partner.panelAspect, 4.0, 4.6)
    : clamp(ih * partner.panelAspect, 2.0, 4.2);
  const halfAng = (ih * 0.5) / ORGANISER_RADIUS;
  const side: "left" | "right" = partner.wall === "right" ? "right" : "left";
  const centerTheta = side === "right" ? 0.04 * Math.PI : 0.96 * Math.PI;

  return {
    side,
    slot: cycle,
    tc,
    t0: tc - iw * 0.5,
    t1: tc + iw * 0.5,
    theta0: centerTheta - halfAng,
    theta1: centerTheta + halfAng,
    iw,
    ih,
  };
}

function writePanelGeometryInPlace(
  path: EndlessTunnelPath,
  pl: PanelPlacement,
  radius: number,
  posAttr: BufferAttribute,
  nrmAttr: BufferAttribute
): void {
  const posArr = posAttr.array as Float32Array;
  const nrmArr = nrmAttr.array as Float32Array;

  const p = new Vector3();
  const n = new Vector3();
  const sCenter = new Vector3();
  const sTan = new Vector3();
  const sRight = new Vector3();
  const sUp = new Vector3();

  let ptr = 0;
  for (let r = 0; r <= PANEL_ROWS; r++) {
    const v = r / PANEL_ROWS;
    for (let c = 0; c <= PANEL_COLS; c++) {
      const u = c / PANEL_COLS;
      let t = pl.tc;
      let theta = 0;

      if (pl.side === "right") {
        t = pl.t1 - u * (pl.t1 - pl.t0);
        theta = pl.theta0 + v * (pl.theta1 - pl.theta0);
      } else if (pl.side === "left") {
        t = pl.t0 + u * (pl.t1 - pl.t0);
        theta = pl.theta1 - v * (pl.theta1 - pl.theta0);
      } else if (pl.side === "top") {
        // Approaching camera looks forward along +t: left-to-right on ceiling is theta1 -> theta0, bottom-to-top is t0 -> t1
        theta = pl.theta1 - u * (pl.theta1 - pl.theta0);
        t = pl.t0 + v * (pl.t1 - pl.t0);
      } else {
        // Floor plaque: left-to-right on floor is theta0 -> theta1, bottom-to-top is t0 -> t1
        theta = pl.theta0 + u * (pl.theta1 - pl.theta0);
        t = pl.t0 + v * (pl.t1 - pl.t0);
      }

      path.onTubeInto(t, theta, radius, p, n, sCenter, sTan, sRight, sUp);
      posArr[ptr] = p.x;
      posArr[ptr + 1] = p.y;
      posArr[ptr + 2] = p.z;
      nrmArr[ptr] = n.x;
      nrmArr[ptr + 1] = n.y;
      nrmArr[ptr + 2] = n.z;
      ptr += 3;
    }
  }
  posAttr.needsUpdate = true;
  nrmAttr.needsUpdate = true;
}

function createPanelGeometry(path: EndlessTunnelPath, pl: PanelPlacement, radius: number) {
  const vertCount = (PANEL_ROWS + 1) * (PANEL_COLS + 1);
  const posArr = new Float32Array(vertCount * 3);
  const nrmArr = new Float32Array(vertCount * 3);
  const uvArr = new Float32Array(vertCount * 2);
  const idx: number[] = [];

  let uvPtr = 0;
  for (let r = 0; r <= PANEL_ROWS; r++) {
    const v = r / PANEL_ROWS;
    for (let c = 0; c <= PANEL_COLS; c++) {
      const u = c / PANEL_COLS;
      uvArr[uvPtr++] = u;
      uvArr[uvPtr++] = v;
    }
  }

  for (let r = 0; r < PANEL_ROWS; r++) {
    for (let c = 0; c < PANEL_COLS; c++) {
      const a = r * (PANEL_COLS + 1) + c;
      const b = a + PANEL_COLS + 1;
      idx.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }

  const geo = new BufferGeometry();
  const posAttr = new BufferAttribute(posArr, 3);
  const nrmAttr = new BufferAttribute(nrmArr, 3);
  geo.setAttribute("position", posAttr);
  geo.setAttribute("aNormal", nrmAttr);
  geo.setAttribute("uv", new BufferAttribute(uvArr, 2));
  geo.setIndex(idx);

  writePanelGeometryInPlace(path, pl, radius, posAttr, nrmAttr);
  return { geo, posAttr, nrmAttr };
}

// ─── LAYER 1: REALISTIC NEON MAGENTA & CYAN 3D TUNNEL WITH REFLECTIVE FLOOR & FORWARD-MOVING LIGHT ───
function createArchitecturalTunnelMesh() {
  const rings = VISIBLE_RINGS + 1;
  const cols = TUBE_RADIAL_SEGS + 1;
  const vertCount = rings * cols;

  const posArr = new Float32Array(vertCount * 3);
  const radArr = new Float32Array(vertCount * 3);
  const tArr = new Float32Array(vertCount);
  const thetaArr = new Float32Array(vertCount);
  const idx: number[] = [];

  for (let r = 0; r < rings; r++) {
    for (let s = 0; s < cols; s++) {
      const i = r * cols + s;
      thetaArr[i] = (s / TUBE_RADIAL_SEGS) * Math.PI * 2;
    }
  }

  for (let r = 0; r < VISIBLE_RINGS; r++) {
    for (let s = 0; s < TUBE_RADIAL_SEGS; s++) {
      const a = r * cols + s;
      const b = a + cols;
      idx.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }

  const geo = new BufferGeometry();
  const posAttr = new BufferAttribute(posArr, 3);
  const radAttr = new BufferAttribute(radArr, 3);
  const tAttr = new BufferAttribute(tArr, 1);

  geo.setAttribute("position", posAttr);
  geo.setAttribute("aRadial", radAttr);
  geo.setAttribute("aT", tAttr);
  geo.setAttribute("aTheta", new BufferAttribute(thetaArr, 1));
  geo.setIndex(idx);

  const mat = new ShaderMaterial({
    vertexShader: /* glsl */ `
      attribute float aT;
      attribute float aTheta;
      attribute vec3 aRadial;
      uniform float uTime;
      uniform float uWave;
      uniform float uScrollPhase;
      varying float vT;
      varying float vTheta;
      varying float vDepth;
      varying float vWaveCrest;

      void main() {
        vT = aT;
        vTheta = aTheta;

        // Subtle outward-only breathing wave so tunnel walls stay crisp and never clip section cards
        float w1 = sin(aT * 0.36 - uScrollPhase * 0.85 + aTheta * 2.0);
        float w2 = cos(aT * 0.18 + uTime * 1.15 - aTheta * 3.0);
        float amp = 0.025 + uWave * 0.20;
        float rawDisp = (w1 * 0.68 + w2 * 0.32) * amp;
        float disp = clamp(rawDisp, 0.0, 0.24);
        vWaveCrest = clamp(0.5 + 0.5 * w1, 0.0, 1.0);

        vec3 displaced = position + aRadial * disp;
        vec4 mv = modelViewMatrix * vec4(displaced, 1.0);
        vDepth = -mv.z;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uDim;
      uniform float uWarp;
      uniform float uWave;
      uniform float uScrollPhase;
      varying float vT;
      varying float vTheta;
      varying float vDepth;
      varying float vWaveCrest;

      // Realistic Doomsday Emerald Corridor Palette (Obsidian Void + Deep Forest + Jade & Electric Green)
      const vec3 C_ABYSS         = vec3(0.016, 0.024, 0.018); // #050606 Obsidian black void
      const vec3 C_DARK_STEEL    = vec3(0.028, 0.082, 0.055); // #06130D Dark moss metallic bay
      const vec3 C_INDIGO_BOUNCE = vec3(0.071, 0.239, 0.153); // #123D27 Deep forest ambient bounce
      const vec3 C_DEEP_BLUE     = vec3(0.114, 0.463, 0.110); // #1D761C Deep tactical green bounce
      const vec3 C_MAGENTA       = vec3(0.255, 0.835, 0.294); // #41D54B Electric Doomsday green
      const vec3 C_MAGENTA_HOT   = vec3(0.840, 1.000, 0.870); // #D6FFDE Hot green tube filament core
      const vec3 C_CYAN          = vec3(0.027, 0.784, 0.580); // #07C894 Vivid emerald jade
      const vec3 C_CYAN_HOT      = vec3(0.851, 1.000, 0.910); // #D9FFE8 Hot mint tube filament core

      void main() {
        float sn = sin(vTheta);
        float cs = cos(vTheta);

        // Floor corridor mask (sin(theta) near -1) & Overhead mechanical spine (sin(theta) near +1)
        float floorZone  = smoothstep(-0.48, -0.68, sn);
        float upperZone  = 1.0 - floorZone;
        float spineCut   = smoothstep(0.87, 0.94, sn);
        float armorGrid  = smoothstep(0.02, 0.06, abs(fract(vTheta * 3.82 + 0.5) - 0.5));

        // 1. Base metallic curved architecture + subtle steel speculars
        float wallSpec = pow(0.5 + 0.5 * cos(vTheta * 2.0 - 0.4 + uScrollPhase * 0.08), 2.4);
        vec3 col = mix(C_ABYSS, C_DARK_STEEL, 0.38 + wallSpec * 0.46);
        col += mix(C_INDIGO_BOUNCE, C_DEEP_BLUE, 0.5 + 0.5 * sn) * (0.14 + wallSpec * 0.24) * armorGrid;

        // 2. Alternating concentric Doomsday Green & Jade Emerald illuminated rings aligned to physical ribs (2.6 spacing)
        float ribCoord  = vT / 2.6 + 0.5;
        float ribIdx    = floor(ribCoord);
        float ribPhase  = fract(ribCoord);
        float distRing  = abs(ribPhase - 0.5);
        float isCyan    = step(0.5, mod(ribIdx, 2.0));

        vec3 ringNeon   = mix(C_MAGENTA, C_CYAN, isCyan);
        vec3 ringCore   = mix(C_MAGENTA_HOT, C_CYAN_HOT, isCyan);

        // Natural optical light falloff from each recessed ring bay onto surrounding curved dark metal
        float ringGlowWide = exp(-distRing * 4.8);
        float ringGlowMid  = exp(-distRing * 14.5);
        float ringTube     = exp(-distRing * 42.0);
        float bayDarkCut   = smoothstep(0.06, 0.16, distRing);

        // Overhead spine trims bright arch rings cleanly at top center just like the architectural reference
        float archEmitter  = upperZone * (1.0 - spineCut * 0.84);

        // 3. Forward-moving glowing light wave & traveling beacon gliding (+t) toward vanishing point
        float forwardSurge  = pow(0.5 + 0.5 * sin(vT * 0.21 - uTime * 3.1 - uScrollPhase * 0.85), 6.0);
        float beaconFrac    = fract(vT * 0.036 - uTime * 0.34 - uScrollPhase * 0.06);
        float forwardBeacon = exp(-pow(beaconFrac - 0.62, 2.0) * 68.0);
        float forwardGain   = 0.82 + forwardSurge * (0.42 + uWave * 0.25) + forwardBeacon * 0.68;

        col *= (0.42 + 0.58 * bayDarkCut);
        col += ringNeon * ringGlowWide * (0.28 + 0.38 * archEmitter) * forwardGain;
        col += ringNeon * ringGlowMid  * 0.68 * archEmitter * forwardGain;
        col += ringCore * ringTube     * 0.92 * archEmitter * forwardGain;

        // Overhead ceiling recessed mechanical track with subtle emerald status nodes
        float ceilingSlot = spineCut * smoothstep(0.025, 0.075, abs(fract(ribCoord) - 0.5));
        float ceilingNode = spineCut * exp(-abs(cs) * 18.0) * exp(-abs(ribPhase - 0.5) * 14.0);
        col = mix(col, C_ABYSS * 1.15, ceilingSlot * 0.72);
        col += C_CYAN * ceilingNode * (0.75 + forwardBeacon * 0.95);

        // 4. Side & upper-mid longitudinal recessed green light channels (subtle crisp framing)
        float sideMask = smoothstep(0.18, 0.38, abs(cs)) * smoothstep(-0.55, 0.62, sn) * (1.0 - spineCut);
        float sideLine = exp(-abs(abs(sn) - 0.26) * 34.0) * sideMask;
        float sidePacketPhase = fract(vT * 0.065 - uTime * 0.58 - uScrollPhase * 0.14);
        float sidePacket = exp(-pow(sidePacketPhase - 0.72, 2.0) * 58.0) * smoothstep(0.18, 0.72, sidePacketPhase);
        col += mix(C_MAGENTA, C_CYAN, 0.5 + 0.5 * sin(ribIdx)) * sideLine * (0.34 + sidePacket * 0.95);

        // 5. Glossy dark lower floor corridor: twin Doomsday green rails, center jade track, & mirror reflections
        // Dark reflective obsidian glass floor base
        vec3 floorBase = mix(C_ABYSS, C_DARK_STEEL * 0.55, exp(-abs(cs) * 4.2));
        // Mirror reflection of alternating concentric rings curved across the glossy floor
        float fresnelReflect = exp(-abs(cs) * 2.15) * (0.42 + 0.58 * pow(1.0 - abs(cs), 1.4));
        float floorReflWide  = exp(-distRing * 6.5);
        float floorReflSharp = exp(-distRing * 17.0);
        vec3 floorReflection = ringNeon * (floorReflWide * 0.34 + floorReflSharp * 0.42) * fresnelReflect * forwardGain;

        // Twin longitudinal glowing Doomsday Green floor rails flanking the floor track
        float railOffset = abs(abs(cs) - 0.54);
        float outerRail  = abs(abs(cs) - 0.76);
        float railCore   = exp(-railOffset * 48.0);
        float railHalo   = exp(-railOffset * 13.0);
        float railSub    = exp(-outerRail * 28.0);

        // Forward-racing glowing light pulses moving smoothly down the floor rails (+t)
        float railPulsePhase = fract(vT * 0.075 - uTime * 0.68 - uScrollPhase * 0.16);
        float railPacket = exp(-pow(railPulsePhase - 0.76, 2.0) * 46.0) * smoothstep(0.24, 0.76, railPulsePhase);

        // Segmented Jade Emerald center floor spine track with forward-traveling energy pulse
        float centerTrack = exp(-abs(cs) * 44.0);
        float dashMask    = smoothstep(0.10, 0.22, abs(fract(vT * 0.45) - 0.5));
        float spinePacket = exp(-pow(fract(vT * 0.085 - uTime * 0.78 - uScrollPhase * 0.16) - 0.78, 2.0) * 44.0);

        vec3 floorCol = floorBase + floorReflection;
        floorCol += C_MAGENTA     * railHalo * (0.55 + railPacket * 0.55);
        floorCol += C_MAGENTA_HOT * railCore * (0.85 + railPacket * 0.65 + uWarp * 0.25);
        floorCol += C_INDIGO_BOUNCE * railSub * 1.45;
        floorCol += C_CYAN        * centerTrack * dashMask * (0.72 + spinePacket * 0.75);
        floorCol += C_CYAN_HOT    * centerTrack * dashMask * spinePacket * 0.65;

        col = mix(col, floorCol, floorZone);

        // Forward beacon ambient illumination sweep across the whole tunnel cross-section
        col += mix(C_MAGENTA, C_CYAN, 0.5 + 0.5 * isCyan) * forwardBeacon * (0.14 + uWave * 0.14);

        // Natural mid-depth atmospheric Doomsday green haze & crisp dark central vanishing aperture
        float midAtmosphere = smoothstep(14.0, 52.0, vDepth) * (1.0 - smoothstep(68.0, 112.0, vDepth));
        vec3 hazeCol = mix(C_INDIGO_BOUNCE, C_DEEP_BLUE, 0.48 + 0.25 * sin(uTime * 0.7));
        col += hazeCol * midAtmosphere * 0.44;

        float farFade = 1.0 - smoothstep(64.0, 108.0, vDepth);
        col = mix(C_ABYSS * 0.62, col, farFade);

        // Gentle filmic highlight roll-off so glowing filaments look luminous & natural without harsh clipping
        col = col / (1.0 + col * 0.24);
        col *= (1.0 - uDim * 0.68);

        gl_FragColor = vec4(col, 1.0);
      }
    `,
    side: DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uDim: { value: 0 },
      uWarp: { value: 0 },
      uWave: { value: 0 },
      uScrollPhase: { value: 0 },
    },
  });

  const mesh = new Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 0;

  return { mesh, posAttr, radAttr, tAttr, mat };
}

function updateRollingTunnelMesh(
  path: EndlessTunnelPath,
  baseRing: number,
  tubePosAttr: BufferAttribute,
  tubeRadAttr: BufferAttribute,
  tubeTAttr: BufferAttribute
): void {
  const tubePos = tubePosAttr.array as Float32Array;
  const tubeRad = tubeRadAttr.array as Float32Array;
  const tubeT = tubeTAttr.array as Float32Array;

  const rings = VISIBLE_RINGS + 1;
  const cols = TUBE_RADIAL_SEGS + 1;

  const sCenter = new Vector3();
  const sTan = new Vector3();
  const sRight = new Vector3();
  const sUp = new Vector3();

  const cosTable = new Float32Array(cols);
  const sinTable = new Float32Array(cols);
  for (let s = 0; s < cols; s++) {
    const theta = (s / TUBE_RADIAL_SEGS) * Math.PI * 2;
    cosTable[s] = Math.cos(theta);
    sinTable[s] = Math.sin(theta);
  }

  for (let r = 0; r < rings; r++) {
    const t = (baseRing + r) * RING_CELL;
    path.sampleInto(t, sCenter, sTan, sRight, sUp);

    for (let s = 0; s < cols; s++) {
      const i = r * cols + s;
      const c = cosTable[s];
      const sn = sinTable[s];
      const rx = sRight.x * c + sUp.x * sn;
      const ry = sRight.y * c + sUp.y * sn;
      const rz = sRight.z * c + sUp.z * sn;

      tubePos[i * 3] = sCenter.x + rx * RADIUS;
      tubePos[i * 3 + 1] = sCenter.y + ry * RADIUS;
      tubePos[i * 3 + 2] = sCenter.z + rz * RADIUS;

      tubeRad[i * 3] = rx;
      tubeRad[i * 3 + 1] = ry;
      tubeRad[i * 3 + 2] = rz;

      tubeT[i] = t;
    }
  }

  tubePosAttr.needsUpdate = true;
  tubeRadAttr.needsUpdate = true;
  tubeTAttr.needsUpdate = true;
}

// ─── LAYER 2: SCULPTED CONCENTRIC RIBS WITH ALTERNATING NEON MAGENTA & CYAN TUBES + FORWARD PULSE ───
function createTunnelRibs() {
  const vertsPerRib = (RIB_ARC_SEGS + 1) * 2;
  const totalVerts = RIB_COUNT * vertsPerRib;
  const posArr = new Float32Array(totalVerts * 3);
  const radArr = new Float32Array(totalVerts * 3);
  const tArr = new Float32Array(totalVerts);
  const thetaArr = new Float32Array(totalVerts);
  const edgeArr = new Float32Array(totalVerts);
  const idx: number[] = [];

  for (let r = 0; r < RIB_COUNT; r++) {
    const baseV = r * vertsPerRib;
    for (let s = 0; s <= RIB_ARC_SEGS; s++) {
      const theta = (s / RIB_ARC_SEGS) * Math.PI * 2;
      edgeArr[baseV + s * 2] = 0;
      edgeArr[baseV + s * 2 + 1] = 1;
      thetaArr[baseV + s * 2] = theta;
      thetaArr[baseV + s * 2 + 1] = theta;
    }
    for (let s = 0; s < RIB_ARC_SEGS; s++) {
      const a = baseV + s * 2;
      const b = a + 2;
      idx.push(a, a + 1, b, a + 1, b + 1, b);
    }
  }

  const geo = new BufferGeometry();
  const posAttr = new BufferAttribute(posArr, 3);
  const radAttr = new BufferAttribute(radArr, 3);
  const tAttr = new BufferAttribute(tArr, 1);

  geo.setAttribute("position", posAttr);
  geo.setAttribute("aRadial", radAttr);
  geo.setAttribute("aT", tAttr);
  geo.setAttribute("aTheta", new BufferAttribute(thetaArr, 1));
  geo.setAttribute("aEdge", new BufferAttribute(edgeArr, 1));
  geo.setIndex(idx);

  const mat = new ShaderMaterial({
    vertexShader: /* glsl */ `
      attribute float aEdge;
      attribute float aT;
      attribute float aTheta;
      attribute vec3 aRadial;
      uniform float uTime;
      uniform float uWave;
      uniform float uScrollPhase;
      varying float vEdge;
      varying float vTheta;
      varying float vDepth;
      varying float vForwardGlow;
      varying float vIsCyan;

      void main() {
        vEdge = aEdge;
        vTheta = aTheta;

        float w1 = sin(aT * 0.36 - uScrollPhase * 0.85 + aTheta * 2.0);
        float w2 = cos(aT * 0.18 + uTime * 1.15 - aTheta * 3.0);
        float amp = 0.025 + uWave * 0.20;
        float rawDisp = (w1 * 0.68 + w2 * 0.32) * amp;
        float disp = clamp(rawDisp, 0.0, 0.24);

        // Alternate ring color cleanly between Electric Magenta and Electric Cyan down the tunnel
        float ribStep = floor(aT / 2.6 + 0.5);
        vIsCyan = step(0.5, mod(ribStep, 2.0));

        // Forward-traveling glowing light surge moving into the tunnel (+aT)
        float surge = pow(0.5 + 0.5 * sin(aT * 0.21 - uTime * 3.1 - uScrollPhase * 0.85), 6.0);
        float beacon = exp(-pow(fract(aT * 0.036 - uTime * 0.34 - uScrollPhase * 0.06) - 0.62, 2.0) * 68.0);
        vForwardGlow = 0.82 + surge * 0.42 + beacon * 0.72;

        vec3 displaced = position + aRadial * disp;
        vec4 mv = modelViewMatrix * vec4(displaced, 1.0);
        vDepth = -mv.z;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uDim;
      varying float vEdge;
      varying float vTheta;
      varying float vDepth;
      varying float vForwardGlow;
      varying float vIsCyan;

      void main() {
        float sn = sin(vTheta);
        // Physical ribs wrap the illuminated ceiling/wall arches and step back cleanly across the reflective floor bay
        float archMask = 1.0 - smoothstep(-0.56, -0.76, sn);
        float overheadCut = 1.0 - smoothstep(0.87, 0.94, sn) * 0.84;

        vec3 darkFrame   = vec3(0.018, 0.028, 0.022);
        vec3 indigoMetal = vec3(0.071, 0.239, 0.153);

        vec3 magNeon     = vec3(0.255, 0.835, 0.294);
        vec3 magCore     = vec3(0.840, 1.000, 0.870);
        vec3 cyanNeon    = vec3(0.027, 0.784, 0.580);
        vec3 cyanCore    = vec3(0.851, 1.000, 0.910);

        vec3 neonCol = mix(magNeon, cyanNeon, vIsCyan);
        vec3 coreCol = mix(magCore, cyanCore, vIsCyan);

        float innerGlow = pow(vEdge, 2.4);
        float hotEdge   = pow(vEdge, 7.5);

        vec3 col = mix(darkFrame, indigoMetal, 0.35 + vEdge * 0.35);
        col += neonCol * innerGlow * 0.92 * vForwardGlow * overheadCut;
        col += coreCol * hotEdge   * 0.85 * vForwardGlow * overheadCut;
        col = col / (1.0 + col * 0.22);

        float farFade = 1.0 - smoothstep(56.0, 96.0, vDepth);
        float nearFade = smoothstep(0.25, 0.95, vDepth);
        col *= farFade * (1.0 - uDim * 0.72);

        gl_FragColor = vec4(col, farFade * nearFade * (0.28 + 0.72 * archMask));
      }
    `,
    side: DoubleSide,
    transparent: true,
    depthWrite: false,
    uniforms: {
      uDim: { value: 0 },
      uTime: { value: 0 },
      uWave: { value: 0 },
      uScrollPhase: { value: 0 },
    },
  });

  const mesh = new Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 1;

  return { mesh, posAttr, radAttr, tAttr, mat };
}

function updateTunnelRibs(
  path: EndlessTunnelPath,
  baseRibIndex: number,
  posAttr: BufferAttribute,
  radAttr: BufferAttribute,
  tAttr: BufferAttribute
): void {
  const arr = posAttr.array as Float32Array;
  const radArr = radAttr.array as Float32Array;
  const tArr = tAttr.array as Float32Array;
  const sCenter = new Vector3();
  const sTan = new Vector3();
  const sRight = new Vector3();
  const sUp = new Vector3();

  const cosT = new Float32Array(RIB_ARC_SEGS + 1);
  const sinT = new Float32Array(RIB_ARC_SEGS + 1);
  for (let s = 0; s <= RIB_ARC_SEGS; s++) {
    const theta = (s / RIB_ARC_SEGS) * Math.PI * 2;
    cosT[s] = Math.cos(theta);
    sinT[s] = Math.sin(theta);
  }

  let ptr = 0;
  let tPtr = 0;
  for (let r = 0; r < RIB_COUNT; r++) {
    const t = (baseRibIndex + r) * RIB_SPACING;
    path.sampleInto(t, sCenter, sTan, sRight, sUp);
    for (let s = 0; s <= RIB_ARC_SEGS; s++) {
      const c = cosT[s];
      const sn = sinT[s];
      const rx = sRight.x * c + sUp.x * sn;
      const ry = sRight.y * c + sUp.y * sn;
      const rz = sRight.z * c + sUp.z * sn;

      arr[ptr] = sCenter.x + rx * RADIUS;
      arr[ptr + 1] = sCenter.y + ry * RADIUS;
      arr[ptr + 2] = sCenter.z + rz * RADIUS;
      radArr[ptr] = rx;
      radArr[ptr + 1] = ry;
      radArr[ptr + 2] = rz;
      tArr[tPtr++] = t;
      ptr += 3;

      // Inner sculpted flange stays strictly behind PANEL_RADIUS (RADIUS - 0.16 vs RADIUS - 0.84)
      const rIn = RADIUS - 0.16;
      arr[ptr] = sCenter.x + rx * rIn;
      arr[ptr + 1] = sCenter.y + ry * rIn;
      arr[ptr + 2] = sCenter.z + rz * rIn;
      radArr[ptr] = rx;
      radArr[ptr + 1] = ry;
      radArr[ptr + 2] = rz;
      tArr[tPtr++] = t;
      ptr += 3;
    }
  }
  posAttr.needsUpdate = true;
  radAttr.needsUpdate = true;
  tAttr.needsUpdate = true;
}

// ─── 100% SOLID DARK OPAQUE PANEL SHADERS (Shared by Section Squares & Clickable Organiser Plaques) ───
const PANEL_VERTEX = /* glsl */ `
attribute vec3 aNormal;
uniform vec3 uFlatO;
uniform vec3 uFlatX;
uniform vec3 uFlatY;
uniform vec2 uSize;
uniform float uK;
varying vec2 vUv;
varying float vDepth;
varying float vK;

void main() {
  vUv = uv;
  vec3 p = position + aNormal * 0.06;
  float k = clamp(uK * 1.38 - uv.x * 0.38, 0.0, 1.0);
  k = k * k * (3.0 - 2.0 * k);
  vec3 f = uFlatO + uFlatX * (uv.x - 0.5) * uSize.x + uFlatY * (uv.y - 0.5) * uSize.y;
  p = mix(p, f, k) + aNormal * sin(k * 3.14159) * 0.55;
  vK = k;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vDepth = -mv.z;
  gl_Position = projectionMatrix * mv;
}
`;

const PANEL_FRAGMENT = /* glsl */ `
uniform float uDim;
uniform float uHover;
uniform float uTime;
uniform float uReveal;
uniform sampler2D uLabelTex;
uniform vec2 uSize;
uniform vec3 uTint;
varying vec2 vUv;
varying float vDepth;
varying float vK;

void main() {
  // 100% SOLID OPAQUE SECTION SQUARE: crisp full-clarity artwork, zero tunnel bleed-through
  vec3 c = texture2D(uLabelTex, vUv).rgb;

  // Constant travelling Molten Gold / Solar Amber perimeter highlight around square border
  float edgeDist = min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y));
  float angleNorm = fract(atan(vUv.y - 0.5, vUv.x - 0.5) / 6.28318530718 + 0.5);
  float head1 = fract(uTime * 0.34);
  float head2 = fract(head1 + 0.5);
  float comet = max(exp(-fract(head1 - angleNorm) * 10.5), exp(-fract(head2 - angleNorm) * 10.5));

  float baseFrame = smoothstep(0.017, 0.002, edgeDist);
  float activeTrail = smoothstep(0.024, 0.002, edgeDist) * comet;
  float tipCore = smoothstep(0.010, 0.0, edgeDist) * pow(comet, 2.2);

  vec3 cAmber = vec3(0.8471, 0.6549, 0.2902); // #D8A74A Doom Gold
  vec3 cSolar = vec3(0.9804, 0.7804, 0.2196); // #FAC738 Solar Amber

  c = mix(c, cAmber * 0.78, baseFrame * 0.42);
  c += mix(cAmber, cSolar, comet) * activeTrail * 0.96;
  c += vec3(1.0, 0.96, 0.82) * tipCore * 0.72;

  c = mix(c, vec3(0.0235, 0.0745, 0.0510), uDim * (1.0 - vK) * 0.35);

  gl_FragColor = vec4(c, uReveal);
}
`;

// Architectural organiser plaque shader with travelling perimeter comet (zero color highlight for IIC-PESCE)
const ORGANISER_FRAGMENT = /* glsl */ `
uniform float uDim;
uniform float uHover;
uniform float uTime;
uniform float uReveal;
uniform float uNeutralHighlight;
uniform sampler2D uLabelTex;
varying vec2 vUv;
varying float vDepth;
varying float vK;

void main() {
  vec4 tex = texture2D(uLabelTex, vUv);

  float edgeDist = min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y));
  float angleNorm = fract(atan(vUv.y - 0.5, vUv.x - 0.5) / 6.28318530718 + 0.5);
  float head1 = fract(uTime * 0.34);
  float head2 = fract(head1 + 0.5);
  float comet = max(exp(-fract(head1 - angleNorm) * 10.5), exp(-fract(head2 - angleNorm) * 10.5));

  // Crisp travelling perimeter light around the rounded plaque edge
  float frameMask = smoothstep(0.020, 0.004, edgeDist) * smoothstep(0.0, 0.004, edgeDist);
  float haloMask = smoothstep(0.036, 0.006, edgeDist) * comet;

  vec3 goldCol = mix(vec3(0.8471, 0.6549, 0.2902), vec3(0.9804, 0.7804, 0.2196), comet);
  // Strictly zero colored highlighting for IIC-PESCE (pure neutral white/silver light only)
  vec3 lightColor = mix(goldCol, vec3(0.95, 0.96, 0.96), uNeutralHighlight);

  float rimAlpha = frameMask * (0.20 + 0.78 * comet) + haloMask * 0.32;
  vec3 logoCol = tex.rgb * (1.0 + vK * 0.04 + uHover * 0.05);
  vec3 rimCol = lightColor * (0.86 + 0.58 * comet);

  float outAlpha = max(tex.a, rimAlpha) * uReveal;
  if (outAlpha < 0.015) discard;

  // Transparent interior: preserve exact logo ink colors cleanly while travelling light frames the edge
  vec3 outCol = mix(logoCol, rimCol, clamp(rimAlpha / max(tex.a + rimAlpha, 0.001), 0.0, 1.0));
  outCol += rimCol * haloMask * 0.38 * (1.0 - smoothstep(0.014, 0.040, edgeDist));

  float dimFade = 1.0 - uDim * (1.0 - vK) * 0.35;
  gl_FragColor = vec4(outCol * dimFade, outAlpha);
}
`;

type AcquiredWebGL = {
  canvas: HTMLCanvasElement;
  gl: WebGL2RenderingContext | WebGLRenderingContext;
  isSoftwareGl: boolean;
};

// Safely acquire ONE WebGL context on a fresh canvas without ever calling loseContext()
function acquireSafeWebGLContext(mount: HTMLElement): AcquiredWebGL | null {
  const tryCreate = (antialias: boolean): AcquiredWebGL | null => {
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    canvas.className = "absolute inset-0 block size-full";
    mount.appendChild(canvas);

    const attrs: WebGLContextAttributes = {
      alpha: false,
      antialias,
      depth: true,
      stencil: false,
      powerPreference: "default",
      failIfMajorPerformanceCaveat: false,
    };

    let gl: WebGL2RenderingContext | WebGLRenderingContext | null = null;
    try {
      gl =
        (canvas.getContext("webgl2", attrs) as WebGL2RenderingContext | null) ||
        (canvas.getContext("webgl", attrs) as WebGLRenderingContext | null);
    } catch {
      gl = null;
    }

    if (!gl || gl.isContextLost?.()) {
      if (canvas.parentNode === mount) mount.removeChild(canvas);
      return null;
    }

    let isSoftwareGl = false;
    try {
      const ext = gl.getExtension("WEBGL_debug_renderer_info");
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    } catch {
      isSoftwareGl = false;
    }

    return { canvas, gl, isSoftwareGl };
  };

  return tryCreate(true) ?? tryCreate(false);
}

type Api = {
  goHome: () => void;
  enterWithWarp: () => void;
  goToSection: (sectionIdx: number) => void;
  stepSection: (dir: 1 | -1) => void;
  dismissOrganiser: () => void;
  updateLabels: (nextItems: CorridorItem[]) => void;
  resumeLoop: () => void;
};

export const GalleryCorridor = forwardRef<GalleryCorridorHandle, GalleryCorridorProps>(
  function GalleryCorridor(
    {
      items,
      entered,
      heroVisible,
      onExploreSection,
      isExploring,
      onActiveIndexChange,
      onAtEntryChange,
      onShowReplayChange,
      disableKeyboard = false,
      className,
      ...props
    },
    ref
  ) {
    const rootRef = useRef<HTMLDivElement>(null);
    const canvasMountRef = useRef<HTMLDivElement>(null);
    const api = useRef<Api | null>(null);

    const [active, setActive] = useState(0);
    const [presentedIndex, setPresentedIndex] = useState<number | null>(null);
    const [upcomingIndex, setUpcomingIndex] = useState<number | null>(null);
    const [focusedOrganiser, setFocusedOrganiser] = useState<OrganiserPartner | null>(null);
    const [hoveringOrganiser, setHoveringOrganiser] = useState(false);
    const [squareExploreTopPct, setSquareExploreTopPct] = useState<number>(68);
    const [atEntry, setAtEntry] = useState(true);
    const [webglFallback, setWebglFallback] = useState(false);
    const [scrollRatio, setScrollRatio] = useState(0);
    const [scrollSignal, setScrollSignal] = useState<"down" | "up" | null>(null);
    const scrollSignalTimerRef = useRef<number>(0);

    const triggerScrollSignal = (dir: "down" | "up") => {
      setScrollSignal(dir);
      window.clearTimeout(scrollSignalTimerRef.current);
      scrollSignalTimerRef.current = window.setTimeout(() => {
        setScrollSignal(null);
      }, 650);
    };

    const itemsRef = useRef(items);
    itemsRef.current = items;
    const enteredRef = useRef(entered);
    enteredRef.current = entered;
    const heroVisibleRef = useRef(heroVisible);
    heroVisibleRef.current = heroVisible;
    const isExploringRef = useRef(isExploring);
    isExploringRef.current = isExploring;
    const onActiveChangeRef = useRef(onActiveIndexChange);
    onActiveChangeRef.current = onActiveIndexChange;
    const onAtEntryChangeRef = useRef(onAtEntryChange);
    onAtEntryChangeRef.current = onAtEntryChange;
    const onShowReplayChangeRef = useRef(onShowReplayChange);
    onShowReplayChangeRef.current = onShowReplayChange;
    const disableKeyboardRef = useRef(disableKeyboard);
    disableKeyboardRef.current = disableKeyboard;

    const n = items.length;

    useImperativeHandle(
      ref,
      () => ({
        goHome: () => api.current?.goHome(),
        enterWithWarp: () => api.current?.enterWithWarp(),
        goToSection: (sectionIdx: number) => api.current?.goToSection(sectionIdx),
      }),
      []
    );

    useEffect(() => {
      api.current?.updateLabels(items);
    }, [items]);

    useEffect(() => {
      if (!isExploring && !disableKeyboard) {
        api.current?.resumeLoop();
      }
    }, [isExploring, disableKeyboard, entered]);

    useEffect(() => {
      const root = rootRef.current;
      const mount = canvasMountRef.current;
      if (!root || !mount || !n) return;

      mount.innerHTML = "";

      const initFallback2D = () => {
        setWebglFallback(true);
        const canvas2d = document.createElement("canvas");
        canvas2d.setAttribute("aria-hidden", "true");
        canvas2d.className = "absolute inset-0 block size-full";
        mount.appendChild(canvas2d);
        const ctx2d = canvas2d.getContext("2d");

        let disposed2d = false;
        let raf2d = 0;
        let camT = 0;
        let targetCamT = 0;
        let activeIdx2d = 0;
        let presentedIdx2d: number | null = null;
        let upcomingIdx2d: number | null = null;
        let scrollRatio2d = 0;
        let atEntry2d = true;
        let showReplay2d = true;
        let w = 1;
        let h = 1;
        let phase = 0;
        let lastTs = performance.now();
        let settleId = 0;

        onAtEntryChangeRef.current?.(true);
        onShowReplayChangeRef.current?.(true);

        const COLLEGE_HEADER_STOP = START - 0.5 * SPACING - ORG_BACK;
        const stopTForSlot = (slot: number) => START + slot * SPACING - BACK;

        const scheduleSettle2d = () => {
          clearTimeout(settleId);
          settleId = window.setTimeout(() => {
            if (disposed2d) return;
            if (Math.abs(targetCamT - COLLEGE_HEADER_STOP) <= 3.6) {
              targetCamT = COLLEGE_HEADER_STOP;
              return;
            }
            if (targetCamT < START - PROXIMITY_RANGE * 1.2) return;
            const nearestSlot = Math.max(0, Math.round((targetCamT + BACK - START) / SPACING));
            const nearestStop = stopTForSlot(nearestSlot);
            if (Math.abs(targetCamT - nearestStop) <= SETTLE_WINDOW) {
              targetCamT = nearestStop;
            }
          }, 220);
        };

        const goHome2d = () => {
          clearTimeout(settleId);
          targetCamT = 0;
        };
        const enterWithWarp2d = () => {
          clearTimeout(settleId);
          targetCamT = 2.0;
        };
        const goToSection2d = (idx: number) => {
          clearTimeout(settleId);
          targetCamT = stopTForSlot(Math.max(0, idx));
        };
        const stepSection2d = (dir: 1 | -1) => {
          clearTimeout(settleId);
          triggerScrollSignal(dir > 0 ? "down" : "up");
          if (dir === 1) {
            if (targetCamT < COLLEGE_HEADER_STOP - 1.6) {
              targetCamT = COLLEGE_HEADER_STOP;
              return;
            }
            if (targetCamT < START - BACK - 3.0) {
              targetCamT = stopTForSlot(0);
              return;
            }
          } else {
            if (targetCamT > COLLEGE_HEADER_STOP + 1.6 && targetCamT <= stopTForSlot(0) + 1.6) {
              targetCamT = COLLEGE_HEADER_STOP;
              return;
            }
            if (targetCamT <= COLLEGE_HEADER_STOP + 1.6) {
              targetCamT = 0;
              return;
            }
          }
          const curSlot = Math.max(0, Math.round((targetCamT + BACK - START) / SPACING));
          targetCamT = stopTForSlot(Math.max(0, curSlot + dir));
        };

        const drawTunnel2d = (now: number) => {
          if (disposed2d) return;
          const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
          lastTs = now;
          camT += (targetCamT - camT) * (1 - Math.exp(-dt * 6.5));
          phase += dt * 0.8 + (targetCamT - camT) * 0.08;

          const nextAtEntry = camT < 3.4;
          if (nextAtEntry !== atEntry2d) {
            atEntry2d = nextAtEntry;
            setAtEntry(nextAtEntry);
            onAtEntryChangeRef.current?.(nextAtEntry);
          }
          const nextReplay = camT < 6.0;
          if (nextReplay !== showReplay2d) {
            showReplay2d = nextReplay;
            onShowReplayChangeRef.current?.(nextReplay);
          }

          const loopLen2d = n * SPACING;
          const nextRatio2d = (((camT - 2.0) % loopLen2d) + loopLen2d) % loopLen2d / loopLen2d;
          if (Math.abs(nextRatio2d - scrollRatio2d) > 0.008) {
            scrollRatio2d = nextRatio2d;
            setScrollRatio(nextRatio2d);
          }

          const rawSlot = (camT + BACK - START) / SPACING;
          const nearestSlot = Math.max(0, Math.round(rawSlot));
          const nextActive = ((nearestSlot % n) + n) % n;
          if (nextActive !== activeIdx2d) {
            activeIdx2d = nextActive;
            setActive(nextActive);
            onActiveChangeRef.current?.(nextActive);
          }

          const stopT = stopTForSlot(nearestSlot);
          const dist = Math.abs(camT - stopT);
          const nextPresented =
            camT >= START - PROXIMITY_RANGE && dist <= PROXIMITY_RANGE * 0.65
              ? nextActive
              : null;
          if (nextPresented !== presentedIdx2d) {
            presentedIdx2d = nextPresented;
            setPresentedIndex(nextPresented);
          }

          const nextSlotAhead = Math.max(0, Math.ceil((camT + BACK - START) / SPACING));
          const dzNext2d = START + nextSlotAhead * SPACING - camT;
          const nextUpcoming2d =
            nextPresented === null && !nextAtEntry && dzNext2d > BACK + 0.6 && dzNext2d <= 12.2
              ? ((nextSlotAhead % n) + n) % n
              : null;
          if (nextUpcoming2d !== upcomingIdx2d) {
            upcomingIdx2d = nextUpcoming2d;
            setUpcomingIndex(nextUpcoming2d);
          }

          if (ctx2d && !isExploringRef.current && !disableKeyboardRef.current) {
            const cx = w * 0.5;
            const cy = h * 0.5;
            const maxR = Math.hypot(w, h) * 0.62;
            const bgGrad = ctx2d.createRadialGradient(cx, cy, 4, cx, cy, maxR);
            bgGrad.addColorStop(0, "#050606");
            bgGrad.addColorStop(0.22, "#123D27");
            bgGrad.addColorStop(0.55, "#06130D");
            bgGrad.addColorStop(1, "#050606");
            ctx2d.fillStyle = bgGrad;
            ctx2d.fillRect(0, 0, w, h);

            ctx2d.save();
            // Twin Doomsday green floor rails + center jade spine perspective lines
            const floorLines: Array<{ x1: number; y1: number; color: string; width: number }> = [
              { x1: cx - w * 0.44, y1: h, color: "rgba(65, 213, 75, 0.72)", width: 2.2 },
              { x1: cx + w * 0.44, y1: h, color: "rgba(65, 213, 75, 0.72)", width: 2.2 },
              { x1: cx, y1: h, color: "rgba(7, 200, 148, 0.72)", width: 1.8 },
              { x1: cx - w * 0.52, y1: h * 0.14, color: "rgba(29, 118, 28, 0.34)", width: 1.1 },
              { x1: cx + w * 0.52, y1: h * 0.14, color: "rgba(29, 118, 28, 0.34)", width: 1.1 },
            ];
            for (const line of floorLines) {
              ctx2d.strokeStyle = line.color;
              ctx2d.lineWidth = line.width;
              ctx2d.beginPath();
              ctx2d.moveTo(cx, cy);
              ctx2d.lineTo(line.x1, line.y1);
              ctx2d.stroke();
            }

            // Alternating Doomsday green & emerald jade concentric rings + forward-moving light wave
            const ringCount = 14;
            const forwardBeaconPos = ((phase * 0.34) % 1 + 1) % 1;
            for (let rIdx = 0; rIdx < ringCount; rIdx += 1) {
              const frac = (rIdx + ((phase * 0.42 + camT * 0.14) % 1 + 1) % 1) / ringCount;
              const radius = 16 + Math.pow(frac, 1.85) * maxR;
              const isJade = rIdx % 2 === 1;
              const distBeacon = Math.abs(frac - (1 - forwardBeaconPos));
              const beaconBoost = Math.exp(-distBeacon * distBeacon * 42) * 0.45;
              const alpha = 0.16 + frac * 0.48 + beaconBoost;
              ctx2d.strokeStyle = isJade
                ? `rgba(7, 200, 148, ${Math.min(0.95, alpha)})`
                : `rgba(65, 213, 75, ${Math.min(0.95, alpha)})`;
              ctx2d.lineWidth = 1.6 + beaconBoost * 2.2;
              ctx2d.beginPath();
              ctx2d.arc(cx, cy, radius, 0, Math.PI * 2);
              ctx2d.stroke();
            }
            ctx2d.restore();
          }

          if (!isExploringRef.current && !disableKeyboardRef.current) {
            raf2d = requestAnimationFrame(drawTunnel2d);
          }
        };

        const run2d = () => {
          cancelAnimationFrame(raf2d);
          if (disposed2d) return;
          lastTs = performance.now();
          raf2d = requestAnimationFrame(drawTunnel2d);
        };

        const resize2d = () => {
          w = Math.max(1, root.clientWidth);
          h = Math.max(1, root.clientHeight);
          canvas2d.width = w;
          canvas2d.height = h;
          setSquareExploreTopPct(w / h < 0.85 ? 74 : 73);
        };

        const onWheel2d = (e: WheelEvent) => {
          if (!enteredRef.current || heroVisibleRef.current || isExploringRef.current || disableKeyboardRef.current) return;
          const delta = (Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX) * (e.deltaMode === 1 ? 16 : 1);
          e.preventDefault();
          targetCamT = Math.max(0, targetCamT + delta * 0.026);
          if (Math.abs(delta) > 1) triggerScrollSignal(delta >= 0 ? "down" : "up");
          scheduleSettle2d();
        };

        const onKey2d = (e: KeyboardEvent) => {
          if (!enteredRef.current || heroVisibleRef.current || isExploringRef.current || disableKeyboardRef.current) return;
          if (["ArrowDown", "ArrowRight", "PageDown"].includes(e.key)) {
            stepSection2d(1);
            e.preventDefault();
          } else if (["ArrowUp", "ArrowLeft", "PageUp"].includes(e.key)) {
            stepSection2d(-1);
            e.preventDefault();
          } else if (e.key === "Home") {
            goHome2d();
            e.preventDefault();
          }
        };

        const drag2d = { id: -1, y: 0, moved: false };
        const onDown2d = (e: PointerEvent) => {
          if (!enteredRef.current || heroVisibleRef.current || isExploringRef.current || disableKeyboardRef.current) return;
          drag2d.id = e.pointerId;
          drag2d.y = e.clientY;
          drag2d.moved = false;
        };
        const onMove2d = (e: PointerEvent) => {
          if (drag2d.id !== e.pointerId || (e.pointerType === "mouse" && !e.buttons)) return;
          const dy = e.clientY - drag2d.y;
          if (!drag2d.moved && Math.abs(dy) > 5) {
            drag2d.moved = true;
            canvas2d.setPointerCapture(e.pointerId);
          }
          if (!drag2d.moved) return;
          targetCamT = Math.max(0, targetCamT - (dy * 28) / Math.max(h, 300));
          if (Math.abs(dy) > 1) triggerScrollSignal(dy < 0 ? "down" : "up");
          drag2d.y = e.clientY;
        };
        const onUp2d = (e: PointerEvent) => {
          if (drag2d.id !== e.pointerId) return;
          drag2d.id = -1;
          if (drag2d.moved) scheduleSettle2d();
        };

        api.current = {
          goHome: goHome2d,
          enterWithWarp: enterWithWarp2d,
          goToSection: goToSection2d,
          stepSection: stepSection2d,
          dismissOrganiser: () => setFocusedOrganiser(null),
          updateLabels: () => {},
          resumeLoop: run2d,
        };

        const ro = new ResizeObserver(resize2d);
        ro.observe(root);
        root.addEventListener("wheel", onWheel2d, { passive: false });
        window.addEventListener("keydown", onKey2d);
        canvas2d.addEventListener("pointerdown", onDown2d);
        canvas2d.addEventListener("pointermove", onMove2d);
        canvas2d.addEventListener("pointerup", onUp2d);
        canvas2d.addEventListener("pointercancel", onUp2d);
        resize2d();
        run2d();

        return () => {
          disposed2d = true;
          cancelAnimationFrame(raf2d);
          clearTimeout(settleId);
          api.current = null;
          ro.disconnect();
          root.removeEventListener("wheel", onWheel2d);
          window.removeEventListener("keydown", onKey2d);
          canvas2d.removeEventListener("pointerdown", onDown2d);
          canvas2d.removeEventListener("pointermove", onMove2d);
          canvas2d.removeEventListener("pointerup", onUp2d);
          canvas2d.removeEventListener("pointercancel", onUp2d);
          if (canvas2d.parentNode === mount) mount.removeChild(canvas2d);
        };
      };

      const acquired = acquireSafeWebGLContext(mount);
      if (!acquired) {
        return initFallback2D();
      }

      const { canvas, gl, isSoftwareGl } = acquired;
      let renderer: WebGLRenderer;
      try {
        renderer = new WebGLRenderer({
          canvas,
          context: gl,
          antialias: !isSoftwareGl,
          powerPreference: "default",
        });
      } catch {
        if (canvas.parentNode === mount) mount.removeChild(canvas);
        return initFallback2D();
      }

      setWebglFallback(false);
      let contextLost = false;
      let hasRenderedWarmFrame = false;

      const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
      // Two-pass scene separation: bgScene renders tunnel + ribs; fgScene renders content after depth clear
      // Guaranteeing ZERO tunnel strips, black rings, or lines ever appear over foreground cards/squares!
      const bgScene = new Scene();
      const fgScene = new Scene();
      const camera = new PerspectiveCamera(64, 1, 0.08, 200);
      const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

      renderer.autoClear = false;
      renderer.setClearColor("#050606", 1);

      const path = new EndlessTunnelPath(START + n * SPACING + 160);

      // Layer 1 (Background): Realistic Midnight Obsidian + Neon Magenta & Cyan tunnel wall
      const tunnel = createArchitecturalTunnelMesh();
      bgScene.add(tunnel.mesh);

      // Layer 2 (Background): Concentric alternating neon magenta & cyan glowing tunnel ribs
      const ribs = createTunnelRibs();
      bgScene.add(ribs.mesh);

      let builtBaseRing = -1;
      let builtBaseRib = -1;

      const syncRollingGeometry = (curT: number) => {
        const baseRing = Math.max(0, Math.floor(curT / RING_CELL));
        if (baseRing !== builtBaseRing) {
          builtBaseRing = baseRing;
          updateRollingTunnelMesh(
            path,
            baseRing,
            tunnel.posAttr,
            tunnel.radAttr,
            tunnel.tAttr
          );
        }

        const baseRib = Math.max(0, Math.floor(curT / RIB_SPACING));
        if (baseRib !== builtBaseRib) {
          builtBaseRib = baseRib;
          updateTunnelRibs(path, baseRib, ribs.posAttr, ribs.radAttr, ribs.tAttr);
        }
      };
      syncRollingGeometry(0);

      // Layer 3 (Background): Avengers accents spaced along the tunnel background
      const textureLoader = new TextureLoader();
      const loadedTextures = new Map<string, Texture>();
      const getStickerTexture = (src: string) => {
        let tex = loadedTextures.get(src);
        if (!tex) {
          tex = textureLoader.load(src);
          tex.colorSpace = SRGBColorSpace;
          tex.minFilter = LinearFilter;
          tex.magFilter = LinearFilter;
          loadedTextures.set(src, tex);
        }
        return tex;
      };

      const stickers: TunnelSticker[] = MINIMAL_TUNNEL_STICKERS.map((spec) => {
        const wPlane = spec.height * spec.aspect;
        const geo = new PlaneGeometry(wPlane, spec.height);
        if (spec.mode === "hang") {
          geo.translate(0, -spec.height * 0.5, 0);
        }
        const mat = new MeshBasicMaterial({
          map: getStickerTexture(spec.src),
          transparent: true,
          alphaTest: 0.08,
          side: DoubleSide,
          depthWrite: false,
        });
        const mesh = new Mesh(geo, mat);
        mesh.frustumCulled = false;
        mesh.renderOrder = 3;
        bgScene.add(mesh);
        return { spec, mesh };
      });

      // Layer 4 (Foreground): Sides-only periodic background-removed Organisers (including PESCE Header)
      const organiserPieces: OrganiserPiece[] = CORRIDOR_ORGANISERS.map((partner, index) => {
        const place = placementForOrganiser(partner, 0, n);
        const color = new Color().setStyle(partner.accentHex, RAW);
        const built = createOrganiserPanelTexture(
          {
            id: partner.id,
            logoSrc: partner.logoSrc,
            name: partner.name,
            subtitle: partner.subtitle,
            cardBg: partner.cardBg,
            accentHex: partner.accentHex,
            aspect: partner.panelAspect,
          },
          maxAnisotropy
        );
        const { geo, posAttr, nrmAttr } = createPanelGeometry(path, place, ORGANISER_RADIUS);
        const mesh = new Mesh(
          geo,
          new ShaderMaterial({
            vertexShader: PANEL_VERTEX,
            fragmentShader: ORGANISER_FRAGMENT,
            side: DoubleSide,
            transparent: true,
            depthWrite: false,
            depthTest: true,
            uniforms: {
              uDim: { value: 0 },
              uHover: { value: 0 },
              uTime: { value: 0 },
              uReveal: { value: 1 },
              uNeutralHighlight: { value: partner.id === "iic-pesce" ? 1 : 0 },
              uLabelTex: { value: built.texture },
              uSize: { value: new Vector2(place.iw, place.ih) },
              uTint: { value: color },
              uFlatO: { value: new Vector3() },
              uFlatX: { value: new Vector3(1, 0, 0) },
              uFlatY: { value: new Vector3(0, 1, 0) },
              uK: { value: 0 },
            },
          })
        );
        mesh.frustumCulled = false;
        mesh.renderOrder = 4;
        mesh.userData.organiserIndex = index;
        fgScene.add(mesh);

        return {
          index,
          partner,
          cycle: 0,
          place,
          mesh,
          posAttr,
          nrmAttr,
          color,
          k: 0,
          texture: built.texture,
        };
      });
      const organiserMeshes = organiserPieces.map((op) => op.mesh);

      // Layer 5 (Foreground): 7 periodic solid opaque section squares
      const initialItems = itemsRef.current;
      const pieces: Piece[] = initialItems.map((itemData, index) => {
        const place = placementForSlot(index);
        const color = new Color().setStyle(itemData.color, RAW);
        const built = createPanelLabelTexture(
          {
            id: itemData.id,
            title: itemData.title,
            accentHex: itemData.color,
            bgPrimaryHex: itemData.bgPrimary,
            bgSecondaryHex: itemData.bgSecondary,
            textHex: itemData.textColor,
            imageSrc: itemData.imageSrc,
            aspect: place.iw / place.ih,
          },
          maxAnisotropy
        );
        const { geo, posAttr, nrmAttr } = createPanelGeometry(path, place, PANEL_RADIUS);
        const mesh = new Mesh(
          geo,
          new ShaderMaterial({
            vertexShader: PANEL_VERTEX,
            fragmentShader: PANEL_FRAGMENT,
            side: DoubleSide,
            transparent: true,
            depthWrite: true,
            depthTest: true,
            uniforms: {
              uDim: { value: 0 },
              uHover: { value: 0 },
              uTime: { value: 0 },
              uReveal: { value: 1 },
              uLabelTex: { value: built.texture },
              uSize: { value: new Vector2(place.iw, place.ih) },
              uTint: { value: color },
              uFlatO: { value: new Vector3() },
              uFlatX: { value: new Vector3(1, 0, 0) },
              uFlatY: { value: new Vector3(0, 1, 0) },
              uK: { value: 0 },
            },
          })
        );
        mesh.frustumCulled = false;
        mesh.renderOrder = 4;
        fgScene.add(mesh);

        return {
          index,
          cycle: 0,
          place,
          mesh,
          posAttr,
          nrmAttr,
          color,
          k: 0,
          labelTexture: built.texture,
          labelCanvas: built.canvas,
        };
      });

      let w = 1;
      let h = 1;
      let frameId = 0;
      let disposed = false;
      let last = 0;
      let visible = true;
      let artTime = 0;
      let scrollPhase = 0;
      let waveEnergy = 0;
      let warpBoost = 0; // High-speed zoom-in burst on entering tunnel

      let camT = 0;
      let targetCamT = 0;
      let vel = 0;
      let roll = 0;
      let settleTimer = 0;

      let activeIdxLocal = 0;
      let presentedIdxLocal: number | null = null;
      let upcomingIdxLocal: number | null = null;
      let scrollRatioLocal = 0;
      let focusedOrgIdxLocal: number | null = null;
      let hoveredOrgIdxLocal: number | null = null;
      let exploreTopLocal = 68;
      let atEntryLocal = true;
      let showReplayLocal = true;

      onAtEntryChangeRef.current?.(true);
      onShowReplayChangeRef.current?.(true);

      const raycaster = new Raycaster();
      const pointer = new Vector2();
      const look = new Vector2();
      const ZERO = new Vector2();
      const bx = new Vector3();
      const by = new Vector3();
      const bz = new Vector3();
      const camCenter = new Vector3();
      const camTan = new Vector3();
      const camRight = new Vector3();
      const camUp = new Vector3();
      const aheadCenter = new Vector3();
      const aheadTan = new Vector3();
      const aheadRight = new Vector3();
      const aheadUp = new Vector3();
      const lookTarget = new Vector3();
      const stCenter = new Vector3();
      const stTan = new Vector3();
      const stRight = new Vector3();
      const stUp = new Vector3();

      const COLLEGE_HEADER_STOP = START - 0.5 * SPACING - ORG_BACK;
      const stopTForSlot = (slot: number) => START + slot * SPACING - BACK;

      const setFocusedOrganiserIndex = (nextIdx: number | null) => {
        if (focusedOrgIdxLocal !== nextIdx) {
          focusedOrgIdxLocal = nextIdx;
          setFocusedOrganiser(nextIdx !== null ? CORRIDOR_ORGANISERS[nextIdx] ?? null : null);
        }
      };

      const scheduleGentleSettle = () => {
        clearTimeout(settleTimer);
        settleTimer = window.setTimeout(() => {
          if (disposed) return;
          if (Math.abs(targetCamT - COLLEGE_HEADER_STOP) <= 3.6) {
            targetCamT = COLLEGE_HEADER_STOP;
            return;
          }
          if (targetCamT < START - PROXIMITY_RANGE * 1.2) return;
          const nearestSlot = Math.max(0, Math.round((targetCamT + BACK - START) / SPACING));
          const nearestStop = stopTForSlot(nearestSlot);
          if (Math.abs(targetCamT - nearestStop) <= SETTLE_WINDOW) {
            targetCamT = nearestStop;
          }
        }, 240);
      };

      const goHome = () => {
        clearTimeout(settleTimer);
        setFocusedOrganiserIndex(null);
        targetCamT = 0;
      };

      const enterWithWarp = () => {
        clearTimeout(settleTimer);
        setFocusedOrganiserIndex(null);
        warpBoost = 1.0;
        // Glide cleanly into tunnel entrance so the P.E.S. College Header starts after a short scroll
        targetCamT = 2.0;
      };

      const goToSection = (sectionIdx: number) => {
        clearTimeout(settleTimer);
        setFocusedOrganiserIndex(null);
        const currentRawSlot = Math.max(0, (camT + BACK - START) / SPACING);
        const k = Math.max(0, Math.round((currentRawSlot - sectionIdx) / n));
        const targetSlot = sectionIdx + k * n;
        targetCamT = stopTForSlot(targetSlot);
      };

      const stepSection = (dir: 1 | -1) => {
        clearTimeout(settleTimer);
        setFocusedOrganiserIndex(null);
        triggerScrollSignal(dir > 0 ? "down" : "up");
        if (dir === 1) {
          if (targetCamT < COLLEGE_HEADER_STOP - 1.6) {
            targetCamT = COLLEGE_HEADER_STOP;
            return;
          }
          if (targetCamT < START - BACK - 3.0) {
            targetCamT = stopTForSlot(0);
            return;
          }
        } else {
          if (targetCamT > COLLEGE_HEADER_STOP + 1.6 && targetCamT <= stopTForSlot(0) + 1.6) {
            targetCamT = COLLEGE_HEADER_STOP;
            return;
          }
          if (targetCamT <= COLLEGE_HEADER_STOP + 1.6) {
            targetCamT = 0;
            return;
          }
        }
        const currentSlot = Math.max(0, Math.round((targetCamT + BACK - START) / SPACING));
        const nextSlot = Math.max(0, currentSlot + dir);
        targetCamT = stopTForSlot(nextSlot);
      };

      const updateLabels = (nextItems: CorridorItem[]) => {
        pieces.forEach((pc, idx) => {
          const itemData = nextItems[idx];
          if (!itemData) return;
          refreshPanelLabelTexture(pc.labelCanvas, pc.labelTexture, {
            id: itemData.id,
            title: itemData.title,
            accentHex: itemData.color,
            bgPrimaryHex: itemData.bgPrimary,
            bgSecondaryHex: itemData.bgSecondary,
            textHex: itemData.textColor,
            imageSrc: itemData.imageSrc,
            aspect: pc.place.iw / pc.place.ih,
          });
        });
      };

      api.current = {
        goHome,
        enterWithWarp,
        goToSection,
        stepSection,
        dismissOrganiser: () => setFocusedOrganiserIndex(null),
        updateLabels,
        resumeLoop: () => run(),
      };

      if (typeof document !== "undefined" && "fonts" in document) {
        document.fonts.ready.then(() => {
          if (!disposed) updateLabels(itemsRef.current);
        });
      }

      const afterDraw = (cb: () => void) => {
        if (disposed || !visible || contextLost || gl.isContextLost?.()) return;
        const sync =
          "fenceSync" in gl && typeof (gl as WebGL2RenderingContext).fenceSync === "function"
            ? (gl as WebGL2RenderingContext).fenceSync(
                (gl as WebGL2RenderingContext).SYNC_GPU_COMMANDS_COMPLETE,
                0
              )
            : null;
        gl.flush?.();
        const poll = () => {
          if (disposed || !visible || contextLost || gl.isContextLost?.()) {
            if (sync && "deleteSync" in gl) (gl as WebGL2RenderingContext).deleteSync(sync);
            return;
          }
          if (!sync) {
            frameId = window.setTimeout(cb, 80);
            return;
          }
          const wgl2 = gl as WebGL2RenderingContext;
          const state = wgl2.getSyncParameter(sync, wgl2.SYNC_STATUS);
          if (state === wgl2.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            wgl2.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      };

      const tick = (now: number) => {
        if (disposed || !visible || contextLost || gl.isContextLost?.()) return;
        const dt = clamp((now - last) / 1000, 0, 0.05);
        last = now;

        const still = motionQuery.matches;
        if (!still) artTime += dt;

        // Decay hyperspace zoom-in speed-light burst smoothly
        if (warpBoost > 0.002) {
          warpBoost *= Math.exp(-dt * 2.4);
        } else {
          warpBoost = 0;
        }

        const prevCamT = camT;
        const followRate = warpBoost > 0.15 ? 8.2 : 5.2;
        if (still) {
          camT = targetCamT;
        } else {
          camT += (targetCamT - camT) * (1 - Math.exp(-dt * followRate));
        }
        const instVel = (camT - prevCamT) / Math.max(dt, 1e-4);
        vel += (instVel - vel) * (1 - Math.exp(-dt * 6.5));
        const warpEnergy = clamp(Math.abs(vel) / 36 + warpBoost * 0.95, 0, 1.35);

        const targetWave = still ? 0 : clamp(Math.abs(vel) / 24 + warpBoost * 0.65, 0, 1);
        waveEnergy += (targetWave - waveEnergy) * (1 - Math.exp(-dt * 7.2));
        if (!still) {
          scrollPhase += vel * dt * 0.45 + dt * 0.65;
        }

        const nextAtEntry = camT < 3.4;
        if (nextAtEntry !== atEntryLocal) {
          atEntryLocal = nextAtEntry;
          setAtEntry(nextAtEntry);
          onAtEntryChangeRef.current?.(nextAtEntry);
        }
        const nextShowReplay = camT < 6.0;
        if (nextShowReplay !== showReplayLocal) {
          showReplayLocal = nextShowReplay;
          onShowReplayChangeRef.current?.(nextShowReplay);
        }

        const loopSpanT = n * SPACING;
        const nextRatioLocal = (((camT - 2.0) % loopSpanT) + loopSpanT) % loopSpanT / loopSpanT;
        if (Math.abs(nextRatioLocal - scrollRatioLocal) > 0.008) {
          scrollRatioLocal = nextRatioLocal;
          setScrollRatio(nextRatioLocal);
        }

        syncRollingGeometry(camT);

        const yawRate = path.sampleInto(camT, camCenter, camTan, camRight, camUp);
        camera.position.copy(camCenter);

        if (!still && waveEnergy > 0.005) {
          camera.position
            .addScaledVector(camUp, Math.sin(scrollPhase * 1.15) * waveEnergy * 0.12)
            .addScaledVector(camRight, Math.cos(scrollPhase * 0.85) * waveEnergy * 0.08);
        }

        const portrait = w / h < 0.85;
        look.lerp(still ? ZERO : pointer, 1 - Math.exp(-dt * 3.4));
        path.sampleInto(camT + 11.5, aheadCenter, aheadTan, aheadRight, aheadUp);
        lookTarget
          .copy(aheadCenter)
          .addScaledVector(camRight, look.x * 0.9)
          .addScaledVector(camUp, look.y * 0.6);

        camera.up.copy(camUp);
        camera.lookAt(lookTarget);

        const waveRoll = still ? 0 : Math.sin(scrollPhase * 0.9) * waveEnergy * 0.028;
        const targetRoll = still ? 0 : clamp(-yawRate * 0.78 + waveRoll, -0.2, 0.2);
        roll += (targetRoll - roll) * (1 - Math.exp(-dt * 4.0));
        camera.rotateZ(roll);

        const baseFov = portrait ? 74 : 64;
        const targetFov = baseFov + (still ? 0 : clamp(warpEnergy * 13 + warpBoost * 22, 0, 32));
        if (Math.abs(camera.fov - targetFov) > 0.02) {
          camera.fov = targetFov;
          camera.updateProjectionMatrix();
        }
        camera.updateMatrixWorld();

        bx.setFromMatrixColumn(camera.matrixWorld, 0);
        by.setFromMatrixColumn(camera.matrixWorld, 1);
        bz.setFromMatrixColumn(camera.matrixWorld, 2);
        const tanHalfFov = Math.tan((camera.fov * Math.PI) / 360);

        const rawSlot = (camT + BACK - START) / SPACING;
        const nearestSlot = Math.max(0, Math.round(rawSlot));
        const nextActiveIdx = ((nearestSlot % n) + n) % n;
        if (nextActiveIdx !== activeIdxLocal) {
          activeIdxLocal = nextActiveIdx;
          setActive(nextActiveIdx);
          onActiveChangeRef.current?.(nextActiveIdx);
        }

        // Update 7 section squares
        let maxSectionK = 0;
        let bestPresentedIdx: number | null = null;
        let bestPresentedK = 0;

        pieces.forEach((pc) => {
          const desiredCycle = Math.max(0, Math.round((rawSlot - pc.index) / n));
          if (desiredCycle !== pc.cycle) {
            pc.cycle = desiredCycle;
            pc.place = placementForSlot(pc.index + desiredCycle * n);
            writePanelGeometryInPlace(path, pc.place, PANEL_RADIUS, pc.posAttr, pc.nrmAttr);
          }

          const stopT = pc.place.tc - BACK;
          const dist = Math.abs(camT - stopT);
          const rawProx = 1 - clamp(dist / PROXIMITY_RANGE, 0, 1);
          // If an organiser plaque is explicitly clicked into center, temporarily keep section squares tucked on wall
          const targetK =
            focusedOrgIdxLocal === null && camT > START - PROXIMITY_RANGE * 1.4
              ? smooth(clamp((rawProx - 0.04) / 0.7, 0, 1))
              : 0;

          if (still) {
            pc.k = targetK;
          } else {
            pc.k += (targetK - pc.k) * (1 - Math.exp(-dt * 9.5));
          }
          if (pc.k < 0.002) pc.k = 0;

          if (pc.k > maxSectionK) maxSectionK = pc.k;
          const arriveThreshold = presentedIdxLocal === pc.index ? 0.84 : 0.91;
          if (pc.k >= arriveThreshold && pc.k > bestPresentedK) {
            bestPresentedK = pc.k;
            bestPresentedIdx = pc.index;
          }
        });

        if (bestPresentedIdx !== presentedIdxLocal) {
          presentedIdxLocal = bestPresentedIdx;
          setPresentedIndex(bestPresentedIdx);
        }

        // Update Sides-only periodic Background-Removed Organiser Logos — exact midpoint periodicity
        const cycleLenT = n * SPACING;
        let maxOrgK = 0;

        organiserPieces.forEach((op) => {
          const baseT = START + op.partner.slotOffset * SPACING;
          const desiredCycle = Math.max(0, Math.round((camT + SPACING * 0.55 - baseT) / cycleLenT));
          if (desiredCycle !== op.cycle && focusedOrgIdxLocal !== op.index) {
            op.cycle = desiredCycle;
            op.place = placementForOrganiser(op.partner, desiredCycle, n);
            writePanelGeometryInPlace(path, op.place, ORGANISER_RADIUS, op.posAttr, op.nrmAttr);
          }

          const stopOrgT = op.place.tc - ORG_BACK;
          const distOrg = Math.abs(camT - stopOrgT);
          const rawOrgProx = 1 - clamp(distOrg / ORG_PROXIMITY_RANGE, 0, 1);

          let targetOrgK = 0;
          if (focusedOrgIdxLocal === op.index) {
            targetOrgK = 1;
          } else if (focusedOrgIdxLocal === null && maxSectionK < 0.04) {
            targetOrgK = smooth(clamp((rawOrgProx - 0.05) / 0.68, 0, 1));
          }

          if (still) {
            op.k = targetOrgK;
          } else {
            op.k += (targetOrgK - op.k) * (1 - Math.exp(-dt * 9.0));
          }
          if (op.k < 0.002) op.k = 0;
          if (op.k > maxOrgK) maxOrgK = op.k;
        });

        const totalFocusK = Math.max(maxSectionK, maxOrgK);

        // Upcoming square section preview cue strictly before square sections (never for organiser logos)
        let bestUpcomingIdx: number | null = null;
        if (
          bestPresentedIdx === null &&
          focusedOrgIdxLocal === null &&
          !atEntryLocal &&
          maxOrgK < 0.35
        ) {
          let bestUpcomingDz = Infinity;
          pieces.forEach((pc) => {
            const dz = pc.place.tc - camT;
            if (dz > BACK + 0.6 && dz <= 12.2 && dz < bestUpcomingDz) {
              bestUpcomingDz = dz;
              bestUpcomingIdx = pc.index;
            }
          });
        }
        if (bestUpcomingIdx !== upcomingIdxLocal) {
          upcomingIdxLocal = bestUpcomingIdx;
          setUpcomingIndex(bestUpcomingIdx);
        }

        // Update cute Avengers cutouts strictly inside local view horizon (no upcoming spoilers ahead)
        stickers.forEach((st) => {
          const spec = st.spec;
          const basePos0 = Math.max(14, START + spec.slotOffset * SPACING);
          const desiredCycle = Math.max(0, Math.round((camT + SPACING * 0.25 - basePos0) / cycleLenT));
          const tWorld = basePos0 + desiredCycle * cycleLenT;

          const dz = tWorld - camT;
          const inView = dz > 2.0 && dz < REVEAL_MAX_DZ + 1.5;
          st.mesh.visible = inView && totalFocusK < 0.85;
          if (!st.mesh.visible) return;

          path.sampleInto(tWorld, stCenter, stTan, stRight, stUp);
          const rad = RADIUS * spec.radiusScale;
          const c = Math.cos(spec.theta);
          const sn = Math.sin(spec.theta);

          const bob = still ? 0 : Math.sin(artTime * 2.0 + spec.phase) * 0.16;
          const sway = still ? 0 : Math.sin(artTime * 1.6 + spec.phase) * 0.11;

          st.mesh.position
            .copy(stCenter)
            .addScaledVector(stRight, c * rad)
            .addScaledVector(stUp, sn * rad + (spec.mode === "hang" ? 0.55 : bob));

          st.mesh.quaternion.copy(camera.quaternion);
          st.mesh.rotateZ(spec.mode === "hang" ? sway * 1.1 : sway * 0.25);

          const nearFade = smooth(clamp((dz - 2.0) / 3.2, 0, 1));
          const farFade = 1 - smooth(clamp((dz - 10.0) / 5.5, 0, 1));
          st.mesh.material.opacity = nearFade * farFade * (1 - totalFocusK * 0.94);
        });

        // Keep tunnel lighting normal and general even when a section square comes to the middle (zero dimming!)
        tunnel.mat.uniforms.uTime.value = artTime;
        tunnel.mat.uniforms.uDim.value = 0;
        tunnel.mat.uniforms.uWarp.value = warpEnergy;
        tunnel.mat.uniforms.uWave.value = waveEnergy;
        tunnel.mat.uniforms.uScrollPhase.value = scrollPhase;

        ribs.mat.uniforms.uDim.value = 0;
        ribs.mat.uniforms.uTime.value = artTime;
        ribs.mat.uniforms.uWave.value = waveEnergy;
        ribs.mat.uniforms.uScrollPhase.value = scrollPhase;

        // Position peeling Section Squares in foreground scene (only visible within current window — upcoming hidden until scrolling forward)
        const focusMask = clamp(1 - totalFocusK * 1.6, 0, 1);

        pieces.forEach((pc) => {
          const u = pc.mesh.material.uniforms;
          const dz = pc.place.tc - camT;
          const isPeeling = pc.k > 0.001;
          const aheadReveal = smooth(clamp((REVEAL_MAX_DZ - dz) / 3.8, 0, 1));
          const passReveal = smooth(clamp((dz + 1.0) / 1.4, 0, 1));
          const reveal = isPeeling ? 1 : aheadReveal * passReveal * focusMask;

          pc.mesh.visible = reveal > 0.004;
          if (!pc.mesh.visible) return;

          if (isPeeling) {
            // Nudge centered square slightly upward so EXPLORE sits cleanly below it with zero overlap on section title
            const [sx, sy, fw, fh] = portrait ? [0, 0.06, 0.84, 0.44] : [0, 0.05, 0.48, 0.54];
            const { iw, ih } = pc.place;
            const dist = Math.max(
              ih / (2 * tanHalfFov * fh),
              iw / (2 * tanHalfFov * camera.aspect * fw)
            );
            u.uFlatO.value
              .copy(camera.position)
              .addScaledVector(bz, -dist)
              .addScaledVector(bx, sx * dist * tanHalfFov * camera.aspect)
              .addScaledVector(by, sy * dist * tanHalfFov);
            u.uFlatX.value.copy(bx).addScaledVector(bz, look.x * 0.08).normalize();
            u.uFlatY.value.copy(by).addScaledVector(bz, look.y * 0.06).normalize();

            if (pc.index === bestPresentedIdx) {
              const halfHeightPct = (ih / (2 * dist * tanHalfFov)) * 50;
              const centerTopPct = (0.5 - sy * 0.5) * 100;
              const targetTopPct = clamp(
                centerTopPct + halfHeightPct + (portrait ? 5.2 : 4.4),
                62,
                87
              );
              if (Math.abs(targetTopPct - exploreTopLocal) > 0.25) {
                exploreTopLocal = targetTopPct;
                setSquareExploreTopPct(targetTopPct);
              }
            }
          }
          u.uK.value = pc.k;
          u.uTime.value = artTime;
          u.uReveal.value = reveal;
          u.uDim.value = 0;
          pc.mesh.renderOrder = isPeeling ? 10 : 4;
          pc.mesh.material.depthTest = !isPeeling;
        });

        // Position Sides-Only Background-Removed Organiser Logos in foreground scene (hidden until scrolled close)
        organiserPieces.forEach((op) => {
          const u = op.mesh.material.uniforms;
          const dz = op.place.tc - camT;
          const isPeeling = op.k > 0.001;
          const aheadReveal = smooth(clamp((REVEAL_MAX_DZ - dz) / 3.8, 0, 1));
          const passReveal = smooth(clamp((dz + 1.0) / 1.4, 0, 1));
          const reveal = isPeeling ? 1 : aheadReveal * passReveal * focusMask;

          op.mesh.visible = reveal > 0.004;
          if (!op.mesh.visible) return;

          if (isPeeling) {
            const isWideHeader = op.partner.id === "pesce-header";
            const [sx, sy, fw, fh] = portrait
              ? [0, 0.0, isWideHeader ? 0.92 : 0.88, 0.44]
              : [0, 0.0, isWideHeader ? 0.74 : 0.60, 0.48];
            const { iw, ih } = op.place;
            const dist = Math.max(
              ih / (2 * tanHalfFov * fh),
              iw / (2 * tanHalfFov * camera.aspect * fw)
            );
            u.uFlatO.value
              .copy(camera.position)
              .addScaledVector(bz, -dist)
              .addScaledVector(bx, sx * dist * tanHalfFov * camera.aspect)
              .addScaledVector(by, sy * dist * tanHalfFov);
            u.uFlatX.value.copy(bx).addScaledVector(bz, look.x * 0.06).normalize();
            u.uFlatY.value.copy(by).addScaledVector(bz, look.y * 0.05).normalize();
          }
          u.uK.value = op.k;
          u.uTime.value = artTime;
          u.uReveal.value = reveal;
          u.uHover.value = hoveredOrgIdxLocal === op.index ? 1 : 0;
          u.uDim.value = 0;
          op.mesh.renderOrder = isPeeling ? 11 : 4;
          op.mesh.material.depthTest = !isPeeling;
        });

        // Pass 1: Background tunnel + circular rings
        renderer.clear(true, true, false);
        renderer.render(bgScene, camera);
        // Pass 2: Clear depth so background strips NEVER overlap foreground content sections/organisers
        renderer.clearDepth();
        renderer.render(fgScene, camera);
        hasRenderedWarmFrame = true;

        // Pause WebGL loop while completely covered by Intro Video or Section Overlay to prevent GPU context loss
        if (isExploringRef.current || disableKeyboardRef.current) {
          return;
        }

        if (isSoftwareGl) {
          afterDraw(() => tick(performance.now()));
        } else {
          frameId = requestAnimationFrame(tick);
        }
      };

      const run = () => {
        cancelAnimationFrame(frameId);
        clearTimeout(frameId);
        if (!visible || disposed || contextLost) return;
        if (hasRenderedWarmFrame && (isExploringRef.current || disableKeyboardRef.current)) return;
        last = performance.now();
        frameId = requestAnimationFrame(tick);
      };

      const resize = () => {
        w = Math.max(1, root.clientWidth);
        h = Math.max(1, root.clientHeight);
        const pr = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, w < 760 ? 1.75 : 2);
        renderer.setPixelRatio(pr);
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };

      const pickOrganiserUnderPointer = (): number | null => {
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(organiserMeshes, false);
        for (const hit of hits) {
          if (hit.distance > 1.2 && hit.distance < 65) {
            const idx = hit.object.userData.organiserIndex;
            if (typeof idx === "number") return idx;
          }
        }
        return null;
      };

      const onWheel = (e: WheelEvent) => {
        if (
          !enteredRef.current ||
          heroVisibleRef.current ||
          isExploringRef.current ||
          disableKeyboardRef.current
        ) {
          return;
        }
        if (focusedOrgIdxLocal !== null) {
          setFocusedOrganiserIndex(null);
        }
        const delta =
          (Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX) *
          (e.deltaMode === 1 ? 16 : 1);
        e.preventDefault();
        targetCamT = Math.max(0, targetCamT + delta * 0.026);
        if (Math.abs(delta) > 1) triggerScrollSignal(delta >= 0 ? "down" : "up");
        scheduleGentleSettle();
      };

      const drag = { id: -1, y: 0, moved: false, dragged: false };
      let lastHoverRaycast = 0;

      const onDown = (e: PointerEvent) => {
        if (
          !enteredRef.current ||
          heroVisibleRef.current ||
          isExploringRef.current ||
          disableKeyboardRef.current
        ) {
          return;
        }
        drag.id = e.pointerId;
        drag.y = e.clientY;
        drag.moved = drag.dragged = false;
      };

      const onMove = (e: PointerEvent) => {
        const rect = canvas.getBoundingClientRect();
        pointer.set(
          ((e.clientX - rect.left) / rect.width) * 2 - 1,
          -(((e.clientY - rect.top) / rect.height) * 2 - 1)
        );
        if (
          !enteredRef.current ||
          heroVisibleRef.current ||
          isExploringRef.current ||
          disableKeyboardRef.current
        ) {
          return;
        }

        if (drag.id === e.pointerId && (e.pointerType !== "mouse" || e.buttons)) {
          const dy = e.clientY - drag.y;
          if (!drag.moved && Math.abs(dy) > 5) {
            drag.moved = true;
            setFocusedOrganiserIndex(null);
            canvas.setPointerCapture(e.pointerId);
          }
          if (!drag.moved) return;
          targetCamT = Math.max(0, targetCamT - (dy * 28) / Math.max(h, 300));
          if (Math.abs(dy) > 1) triggerScrollSignal(dy < 0 ? "down" : "up");
          drag.y = e.clientY;
          return;
        }

        // Throttled hover raycast on organiser panels (20Hz max for smooth performance)
        const now = performance.now();
        if (now - lastHoverRaycast > 50) {
          lastHoverRaycast = now;
          const hitIdx = presentedIdxLocal === null ? pickOrganiserUnderPointer() : null;
          if (hitIdx !== hoveredOrgIdxLocal) {
            hoveredOrgIdxLocal = hitIdx;
            setHoveringOrganiser(hitIdx !== null);
          }
        }
      };

      const onUp = (e: PointerEvent) => {
        if (drag.id !== e.pointerId) return;
        drag.id = -1;
        drag.dragged = drag.moved;
        if (drag.moved) scheduleGentleSettle();
      };

      const onCanvasClick = () => {
        if (
          !enteredRef.current ||
          heroVisibleRef.current ||
          isExploringRef.current ||
          disableKeyboardRef.current ||
          drag.dragged
        ) {
          return;
        }

        // If an organiser plaque is currently presented in the middle, clicking anywhere dismisses it back to its wall
        if (focusedOrgIdxLocal !== null) {
          setFocusedOrganiserIndex(null);
          return;
        }

        // Only allow clicking organiser plaques (never opens section squares — those strictly require clicking EXPLORE!)
        if (presentedIdxLocal === null) {
          const hitOrg = pickOrganiserUnderPointer();
          if (hitOrg !== null) {
            setFocusedOrganiserIndex(hitOrg);
          }
        }
      };

      const onLeave = () => {
        pointer.set(0, 0);
        if (hoveredOrgIdxLocal !== null) {
          hoveredOrgIdxLocal = null;
          setHoveringOrganiser(false);
        }
      };

      const onKey = (e: KeyboardEvent) => {
        if (
          !enteredRef.current ||
          heroVisibleRef.current ||
          isExploringRef.current ||
          disableKeyboardRef.current
        ) {
          return;
        }
        const targetEl = e.target as HTMLElement | null;
        if (
          targetEl &&
          (targetEl.tagName === "INPUT" ||
            targetEl.tagName === "TEXTAREA" ||
            targetEl.tagName === "SELECT" ||
            targetEl.isContentEditable)
        ) {
          return;
        }
        const k = e.key;
        if (k === "Escape" && focusedOrgIdxLocal !== null) {
          setFocusedOrganiserIndex(null);
          e.preventDefault();
        } else if (["ArrowDown", "ArrowRight", "PageDown"].includes(k)) {
          stepSection(1);
          e.preventDefault();
        } else if (["ArrowUp", "ArrowLeft", "PageUp"].includes(k)) {
          stepSection(-1);
          e.preventDefault();
        } else if (k === "Home") {
          goHome();
          e.preventDefault();
        }
      };

      const onContextLost = (e: Event) => {
        e.preventDefault();
        contextLost = true;
        cancelAnimationFrame(frameId);
        clearTimeout(frameId);
      };
      const onContextRestored = () => {
        contextLost = false;
        run();
      };

      const resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(root);
      const intersection = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        run();
      });
      intersection.observe(root);
      root.addEventListener("wheel", onWheel, { passive: false });
      window.addEventListener("keydown", onKey);
      canvas.addEventListener("webglcontextlost", onContextLost);
      canvas.addEventListener("webglcontextrestored", onContextRestored);
      canvas.addEventListener("pointerdown", onDown);
      canvas.addEventListener("pointermove", onMove);
      canvas.addEventListener("pointerup", onUp);
      canvas.addEventListener("pointercancel", onUp);
      canvas.addEventListener("pointerleave", onLeave);
      canvas.addEventListener("click", onCanvasClick);

      resize();
      if (!isSoftwareGl) {
        renderer.compile(bgScene, camera);
        renderer.compile(fgScene, camera);
      }
      run();

      return () => {
        disposed = true;
        cancelAnimationFrame(frameId);
        clearTimeout(frameId);
        clearTimeout(settleTimer);
        window.clearTimeout(scrollSignalTimerRef.current);
        api.current = null;
        resizeObserver.disconnect();
        intersection.disconnect();
        root.removeEventListener("wheel", onWheel);
        window.removeEventListener("keydown", onKey);
        canvas.removeEventListener("webglcontextlost", onContextLost);
        canvas.removeEventListener("webglcontextrestored", onContextRestored);
        canvas.removeEventListener("pointerdown", onDown);
        canvas.removeEventListener("pointermove", onMove);
        canvas.removeEventListener("pointerup", onUp);
        canvas.removeEventListener("pointercancel", onUp);
        canvas.removeEventListener("pointerleave", onLeave);
        canvas.removeEventListener("click", onCanvasClick);
        tunnel.mesh.geometry.dispose();
        tunnel.mat.dispose();
        ribs.mesh.geometry.dispose();
        ribs.mat.dispose();
        for (const st of stickers) {
          st.mesh.geometry.dispose();
          st.mesh.material.dispose();
        }
        for (const op of organiserPieces) {
          op.texture.dispose();
          op.mesh.geometry.dispose();
          op.mesh.material.dispose();
        }
        loadedTextures.forEach((tex) => tex.dispose());
        for (const pc of pieces) {
          pc.labelTexture.dispose();
          pc.mesh.geometry.dispose();
          pc.mesh.material.dispose();
        }
        renderer.dispose();
        if (canvas.parentNode === mount) {
          mount.removeChild(canvas);
        }
      };
    }, [n]);

    const currentIdx = presentedIndex ?? active;
    const item = items[currentIdx];
    if (!item) return null;

    return (
      <MotionConfig reducedMotion="user">
        <div
          ref={rootRef}
          data-slot="gallery-corridor"
          tabIndex={0}
          role="group"
          aria-roledescription="carousel"
          aria-label={`Endless realistic Doomsday green 3D tunnel with forward-moving light waves, ${n} Avengers section squares, and clickable official organiser plaques.`}
          className={cn(
            "@container relative isolate overflow-hidden bg-[#050606] text-[#DBD8CC] outline-none select-none touch-none",
            (hoveringOrganiser || focusedOrganiser !== null) && "cursor-pointer",
            className
          )}
          {...props}
        >
          <div ref={canvasMountRef} aria-hidden="true" className="absolute inset-0 size-full" />

          {/* 2D FALLBACK CENTERED SECTION CARD WHEN WEBGL IS UNAVAILABLE/BLOCKED */}
          <AnimatePresence>
            {webglFallback &&
              entered &&
              !heroVisible &&
              presentedIndex !== null &&
              !isExploring &&
              items[presentedIndex] && (
                <motion.div
                  key={`fallback-card-${presentedIndex}`}
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  transition={{ duration: 0.25 }}
                  className="pointer-events-none fixed inset-0 z-10 flex items-center justify-center px-6"
                >
                  <div className="relative h-[min(78vw,430px)] w-[min(78vw,430px)] overflow-hidden border-2 border-[#D8A74A]/80 bg-[#040505] shadow-[0_24px_80px_rgba(0,0,0,0.9)]">
                    {items[presentedIndex].imageSrc &&
                      (items[presentedIndex].id === "participant-details" ? (
                        <>
                          <img
                            src={items[presentedIndex].imageSrc}
                            alt=""
                            aria-hidden="true"
                            className="absolute inset-0 h-full w-full scale-125 object-cover blur-md"
                          />
                          <img
                            src={items[presentedIndex].imageSrc}
                            alt={items[presentedIndex].title}
                            className="relative h-full w-full -translate-y-4 scale-[1.12] object-contain object-[46%_center]"
                          />
                        </>
                      ) : (
                        <img
                          src={items[presentedIndex].imageSrc}
                          alt={items[presentedIndex].title}
                          className="h-full w-full object-cover object-top"
                        />
                      ))}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#040505] via-[#040505]/85 to-transparent px-4 pt-12 pb-16 text-center">
                      <h2 className="font-heading text-2xl font-bold tracking-wide text-[#F7F5EE] uppercase sm:text-3xl">
                        {items[presentedIndex].title}
                      </h2>
                    </div>
                  </div>
                </motion.div>
              )}
          </AnimatePresence>

          {/* CENTERED ORGANISER DISMISS BAR (No Explore More button per requirement!) */}
          <AnimatePresence>
            {entered && !heroVisible && focusedOrganiser && !isExploring && (
              <motion.div
                key={`focused-organiser-${focusedOrganiser.id}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                transition={{ duration: 0.24 }}
                className="fixed bottom-8 left-1/2 z-20 flex -translate-x-1/2 flex-col items-center gap-2.5 text-center"
              >
                <p className="font-eyebrow text-[11px] font-bold tracking-[0.18em] text-[#D8A74A] uppercase sm:text-xs">
                  OFFICIAL ORGANISER &nbsp;·&nbsp; {focusedOrganiser.name}
                </p>
                <button
                  type="button"
                  onClick={() => api.current?.dismissOrganiser()}
                  className="inline-flex cursor-pointer items-center gap-2 border border-[#D8A74A]/55 bg-[#050606]/92 px-5 py-2.5 font-sans text-[13px] font-semibold tracking-[0.12em] text-[#DBD8CC] uppercase transition-colors hover:border-[#FAC738] hover:text-[#FAC738] sm:text-sm"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Return to Tunnel</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* HIGHLIGHTED ON-SQUARE EXPLORE MORE CTA: Strictly the ONLY way to enter inside a centered section square */}
          <AnimatePresence>
            {entered && !heroVisible && presentedIndex !== null && !focusedOrganiser && !isExploring && (
              <motion.div
                key={`explore-on-square-${presentedIndex}`}
                initial={{ opacity: 0, scale: 0.9, y: 6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.92, y: 4 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                style={{ top: `${squareExploreTopPct.toFixed(2)}%` }}
                className="pointer-events-none fixed left-1/2 z-20 -translate-x-1/2 -translate-y-1/2"
              >
                <motion.button
                  type="button"
                  onClick={() => onExploreSection(presentedIndex)}
                  animate={{
                    boxShadow: [
                      "0 0 24px rgba(7,200,148,0.62), 0 0 48px rgba(65,213,75,0.38)",
                      "0 0 36px rgba(65,213,75,0.82), 0 0 64px rgba(7,200,148,0.58)",
                      "0 0 24px rgba(7,200,148,0.62), 0 0 48px rgba(65,213,75,0.38)",
                    ],
                  }}
                  transition={{ duration: 1.9, repeat: Infinity, ease: "easeInOut" }}
                  className="pointer-events-auto group relative inline-flex cursor-pointer items-center gap-3 overflow-hidden rounded-lg border-2 border-[#F4F7F5]/95 bg-gradient-to-r from-[#07C894] via-[#52FF91] to-[#41D54B] px-8 py-3 font-sans text-sm font-bold tracking-[0.18em] text-[#050606] uppercase transition-transform duration-200 hover:scale-105 active:scale-95 sm:px-10 sm:py-3.5 sm:text-base"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/55 to-transparent transition-transform duration-700 group-hover:translate-x-full"
                  />
                  <span className="relative">EXPLORE MORE</span>
                  <motion.span
                    aria-hidden="true"
                    animate={{ x: [0, 4, 0] }}
                    transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
                    className="relative inline-flex items-center"
                  >
                    <ArrowRight className="h-4 w-4 stroke-[2.5] sm:h-5 sm:w-5" />
                  </motion.span>
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* PROMINENT FLOATING WELCOME TO DOOMSDAY + HIGHLIGHTED SCROLL TO ENTER AT TUNNEL ENTRANCE */}
          <AnimatePresence>
            {entered &&
              !heroVisible &&
              atEntry &&
              !focusedOrganiser &&
              presentedIndex === null &&
              !isExploring && (
                <motion.div
                  key="scroll-to-enter-hint"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    transition: { delay: 0.45, duration: 0.45, ease: [0.22, 1, 0.36, 1] },
                  }}
                  exit={{ opacity: 0, y: 10, transition: { duration: 0.2 } }}
                  className="pointer-events-none fixed inset-x-0 bottom-8 z-20 flex flex-col items-center justify-center gap-4 px-4 text-center sm:bottom-12"
                >
                  <p className="font-hero text-3xl tracking-[0.10em] text-[#F4F7F5] uppercase drop-shadow-[0_6px_26px_rgba(0,0,0,0.95)] [text-shadow:0_0_28px_rgba(7,200,148,0.72),0_0_46px_rgba(65,213,75,0.45)] sm:text-5xl md:text-[58px]">
                    WELCOME TO DOOMSDAY
                  </p>

                  <motion.button
                    type="button"
                    onClick={() => api.current?.stepSection(1)}
                    animate={{
                      boxShadow: [
                        "0 0 22px rgba(7,200,148,0.45)",
                        "0 0 38px rgba(65,213,75,0.72)",
                        "0 0 22px rgba(7,200,148,0.45)",
                      ],
                    }}
                    transition={{ duration: 2.0, repeat: Infinity, ease: "easeInOut" }}
                    className="pointer-events-auto group inline-flex cursor-pointer items-center gap-3 rounded-lg border-2 border-[#07C894] bg-[#050606]/92 px-7 py-3 text-[#07C894] transition-colors hover:border-[#41D54B] hover:bg-[#41D54B] hover:text-[#050606] sm:px-8 sm:py-3.5"
                  >
                    <span className="font-eyebrow text-xs font-bold tracking-[0.24em] uppercase sm:text-sm">
                      SCROLL TO ENTER
                    </span>
                    <motion.span
                      aria-hidden="true"
                      animate={{ y: [0, 4, 0] }}
                      transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                      className="inline-flex items-center"
                    >
                      <ChevronDown className="h-4 w-4 sm:h-5 sm:w-5" />
                    </motion.span>
                  </motion.button>
                </motion.div>
              )}
          </AnimatePresence>

          {/* UPCOMING SQUARE SECTION INDICATOR: Strictly IGNITE 2.0 above the upcoming square section name */}
          <AnimatePresence>
            {entered &&
              !heroVisible &&
              upcomingIndex !== null &&
              presentedIndex === null &&
              !focusedOrganiser &&
              !isExploring &&
              items[upcomingIndex] && (
                <motion.div
                  key={`upcoming-section-${upcomingIndex}`}
                  initial={{ opacity: 0, y: 12, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.96 }}
                  transition={{ duration: 0.25 }}
                  className="pointer-events-none fixed inset-x-0 bottom-20 z-20 flex flex-col items-center justify-center gap-1 px-4 text-center sm:bottom-24"
                >
                  <span className="font-hero text-base tracking-[0.26em] text-[#07C894] uppercase drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)] [text-shadow:0_0_16px_rgba(7,200,148,0.75)] sm:text-xl">
                    IGNITE 2.0
                  </span>
                  <p className="font-display text-3xl tracking-[0.08em] text-[#F4F7F5] uppercase drop-shadow-[0_4px_20px_rgba(0,0,0,0.95)] [text-shadow:0_0_24px_rgba(65,213,75,0.68)] sm:text-5xl">
                    {items[upcomingIndex].title}
                  </p>
                </motion.div>
              )}
          </AnimatePresence>

          {/* CONTINUOUS SCROLL SIGNAL FOR EVERY SCROLL + PERSISTENT CORRIDOR SCROLL CUE */}
          <AnimatePresence>
            {entered && !heroVisible && !atEntry && !isExploring && (scrollSignal !== null || (presentedIndex === null && !focusedOrganiser)) && (
              <motion.div
                key="tunnel-scroll-signal"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                transition={{ duration: 0.18 }}
                className="pointer-events-none fixed bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2.5 rounded-full border border-[#07C894]/55 bg-[#050606]/88 px-4 py-1.5 shadow-[0_0_20px_rgba(7,200,148,0.32)] backdrop-blur-sm sm:bottom-6"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "h-2 w-2 rounded-full transition-colors",
                    scrollSignal ? "animate-ping bg-[#41D54B]" : "bg-[#07C894]"
                  )}
                />
                <span className="font-eyebrow text-[11px] font-bold tracking-[0.2em] text-[#DBD8CC] uppercase">
                  {scrollSignal === "up"
                    ? "SCROLLING BACK"
                    : scrollSignal === "down"
                      ? "SCROLLING FORWARD"
                      : "SCROLL TO EXPLORE"}
                </span>
                <motion.span
                  aria-hidden="true"
                  animate={{ y: scrollSignal === "up" ? [-2, 1, -2] : [0, 3, 0] }}
                  transition={{ duration: 0.9, repeat: Infinity, ease: "easeInOut" }}
                  className="inline-flex text-[#07C894]"
                >
                  <ChevronDown
                    className={cn("h-3.5 w-3.5 transition-transform", scrollSignal === "up" && "rotate-180")}
                  />
                </motion.span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* VISIBLE SIDE BAR DASHBOARD OF SECTION LINES (ALWAYS SHOWN ON MOBILE & DESKTOP) + LIVE SCROLLBAR */}
          {entered && !heroVisible && !isExploring && (
            <div className="fixed top-1/2 right-2 z-30 flex -translate-y-1/2 items-center gap-2 sm:right-4 sm:gap-3">
              <nav
                aria-label="Tunnel sections sidebar"
                className="flex flex-col items-end gap-2.5 sm:gap-3"
              >
                {items.map((sec, idx) => {
                  const isCurrent = idx === currentIdx && !atEntry;
                  return (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => api.current?.goToSection(idx)}
                      aria-label={`Travel to ${sec.title}`}
                      title={sec.title}
                      className="group flex cursor-pointer items-center gap-2 py-1 pl-3"
                    >
                      {isCurrent && (
                        <span className="font-eyebrow rounded border border-[#07C894]/50 bg-[#050606]/88 px-1.5 py-0.5 text-[9px] font-bold tracking-[0.12em] text-[#07C894] uppercase shadow-[0_0_12px_rgba(7,200,148,0.3)] lg:hidden">
                          {sec.shortTitle ?? sec.title}
                        </span>
                      )}
                      <span
                        className={cn(
                          "block h-[2px] rounded-full transition-all duration-300",
                          isCurrent
                            ? "w-7 bg-[#07C894] shadow-[0_0_12px_rgba(7,200,148,0.95)] sm:w-8"
                            : "w-3.5 bg-[#71826A]/75 group-hover:w-5 group-hover:bg-[#41D54B] sm:w-4"
                        )}
                      />
                    </button>
                  );
                })}
              </nav>

              {/* Visible Vertical Doomsday Green Scrollbar Rail & Moving Thumb */}
              <div
                aria-hidden="true"
                className={cn(
                  "relative h-44 w-1.5 overflow-hidden rounded-full border transition-colors sm:h-56",
                  scrollSignal
                    ? "border-[#41D54B]/70 bg-[#123D27]/90 shadow-[0_0_14px_rgba(65,213,75,0.45)]"
                    : "border-[#07C894]/35 bg-[#06130D]/85"
                )}
              >
                <div
                  style={{ top: `${Math.min(82, Math.max(0, scrollRatio * 82)).toFixed(1)}%` }}
                  className={cn(
                    "absolute inset-x-0 h-[18%] rounded-full transition-[top,background-color] duration-75",
                    scrollSignal
                      ? "bg-[#41D54B] shadow-[0_0_10px_rgba(65,213,75,0.95)]"
                      : "bg-[#07C894] shadow-[0_0_10px_rgba(7,200,148,0.85)]"
                  )}
                />
              </div>
            </div>
          )}
        </div>
      </MotionConfig>
    );
  }
);
