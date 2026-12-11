import React, { useEffect, useRef } from 'react';

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

type Edge = [number, number];

interface BoltSegment {
  points: Array<[number, number]>;
  branches: Array<Array<[number, number]>>;
}

interface ActiveStrike {
  bornAt: number;
  duration: number;
  intensity: number;
  bolts: BoltSegment[];
}

interface JarvisAtomBackgroundProps {
  scrollContainerRef?: React.RefObject<HTMLDivElement | null> | null;
}

/**
 * Generates a subdivided icosahedron geodesic wireframe sphere (vertices + unique edges)
 * so the two-layer J.A.R.V.I.S. core renders true 3D counter-rotating polyhedral shells.
 */
function buildGeodesicSphere(subdivisions: number): { verts: Vec3[]; edges: Edge[] } {
  const t = (1 + Math.sqrt(5)) / 2;
  const rawVerts: Vec3[] = [
    { x: -1, y: t, z: 0 },
    { x: 1, y: t, z: 0 },
    { x: -1, y: -t, z: 0 },
    { x: 1, y: -t, z: 0 },
    { x: 0, y: -1, z: t },
    { x: 0, y: 1, z: t },
    { x: 0, y: -1, z: -t },
    { x: 0, y: 1, z: -t },
    { x: t, y: 0, z: -1 },
    { x: t, y: 0, z: 1 },
    { x: -t, y: 0, z: -1 },
    { x: -t, y: 0, z: 1 },
  ].map((v) => {
    const len = Math.hypot(v.x, v.y, v.z);
    return { x: v.x / len, y: v.y / len, z: v.z / len };
  });

  let faces: Array<[number, number, number]> = [
    [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
    [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
    [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
    [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1],
  ];

  const verts = [...rawVerts];
  const midpointCache = new Map<string, number>();

  const getMidpoint = (i1: number, i2: number): number => {
    const a = Math.min(i1, i2);
    const b = Math.max(i1, i2);
    const key = `${a}:${b}`;
    const existing = midpointCache.get(key);
    if (existing !== undefined) return existing;

    const v1 = verts[i1];
    const v2 = verts[i2];
    const mx = (v1.x + v2.x) * 0.5;
    const my = (v1.y + v2.y) * 0.5;
    const mz = (v1.z + v2.z) * 0.5;
    const len = Math.hypot(mx, my, mz) || 1;
    const idx = verts.length;
    verts.push({ x: mx / len, y: my / len, z: mz / len });
    midpointCache.set(key, idx);
    return idx;
  };

  for (let s = 0; s < subdivisions; s++) {
    const nextFaces: Array<[number, number, number]> = [];
    for (const [a, b, c] of faces) {
      const ab = getMidpoint(a, b);
      const bc = getMidpoint(b, c);
      const ca = getMidpoint(c, a);
      nextFaces.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]);
    }
    faces = nextFaces;
  }

  const edgeSet = new Set<string>();
  const edges: Edge[] = [];
  for (const [a, b, c] of faces) {
    const pairs: Edge[] = [
      [a, b],
      [b, c],
      [c, a],
    ];
    for (const [u, v] of pairs) {
      const lo = Math.min(u, v);
      const hi = Math.max(u, v);
      const key = `${lo}-${hi}`;
      if (!edgeSet.has(key)) {
        edgeSet.add(key);
        edges.push([lo, hi]);
      }
    }
  }

  return { verts, edges };
}

/**
 * Recursively displaces midpoints along each segment's perpendicular normal
 * to create jagged, branching natural lightning geometry.
 */
function subdivideWavyBolt(
  start: [number, number],
  end: [number, number],
  roughness: number,
  iterations: number
): Array<[number, number]> {
  let pts: Array<[number, number]> = [start, end];
  let dispScale = roughness;

  for (let iter = 0; iter < iterations; iter++) {
    const next: Array<[number, number]> = [pts[0]];
    for (let i = 0; i < pts.length - 1; i++) {
      const [x1, y1] = pts[i];
      const [x2, y2] = pts[i + 1];
      const dx = x2 - x1;
      const dy = y2 - y1;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;
      const offset = (Math.random() - 0.5) * 2 * len * dispScale;
      next.push([(x1 + x2) * 0.5 + nx * offset, (y1 + y2) * 0.5 + ny * offset]);
      next.push([x2, y2]);
    }
    pts = next;
    dispScale *= 0.62;
  }

  return pts;
}

/**
 * Generates an inside-outward wavy & shaky forked lightning bolt starting strictly from
 * inside the triangular arc-reactor aperture and arching organically outward.
 */
function createInsideOutBolt(
  cx: number,
  cy: number,
  innerOriginR: number,
  outerReachR: number,
  baseAngle: number
): BoltSegment {
  const spineNodes = 7;
  const waveCycles = 1.6 + Math.random() * 1.3;
  const wavePhase = Math.random() * Math.PI * 2;
  const waveDirection = Math.random() < 0.5 ? -1 : 1;

  const spine: Array<[number, number]> = [];
  for (let i = 0; i <= spineNodes; i++) {
    const frac = i / spineNodes;
    const r = innerOriginR + (outerReachR - innerOriginR) * Math.pow(frac, 0.92);
    // S-curve angular undulation so the main bolt is visibly wavy instead of a straight ray
    const waveBend =
      Math.sin(frac * Math.PI * waveCycles + wavePhase) *
      (0.11 + frac * 0.24) *
      waveDirection;
    const kink = i <= 1 ? (Math.random() - 0.5) * 0.04 : (Math.random() - 0.5) * 0.16;
    const ang = baseAngle + waveBend + kink;
    spine.push([cx + Math.cos(ang) * r, cy + Math.sin(ang) * r]);
  }

  // Subdivide each spine leg into realistic jagged lightning kinks
  const points: Array<[number, number]> = [spine[0]];
  const branches: Array<Array<[number, number]>> = [];

  for (let i = 0; i < spine.length - 1; i++) {
    const legRoughness = i === 0 ? 0.14 : 0.28 + (i / spine.length) * 0.12;
    const legPts = subdivideWavyBolt(spine[i], spine[i + 1], legRoughness, 3);
    for (let k = 1; k < legPts.length; k++) {
      points.push(legPts[k]);
    }

    // Fork organic jagged sub-branches strictly outside the inner triangular aperture
    if (i >= 2 && i <= spine.length - 2 && Math.random() < 0.72) {
      const originPt = legPts[Math.floor(legPts.length * (0.35 + Math.random() * 0.45))];
      const segDx = spine[i + 1][0] - spine[i][0];
      const segDy = spine[i + 1][1] - spine[i][1];
      const localAng = Math.atan2(segDy, segDx);
      const branchSide = Math.random() < 0.5 ? -1 : 1;
      const bAng = localAng + branchSide * (0.38 + Math.random() * 0.42);
      const bLen = (outerReachR - innerOriginR) * (0.22 + Math.random() * 0.22);
      const bMid: [number, number] = [
        originPt[0] + Math.cos(bAng + branchSide * 0.18) * (bLen * 0.52),
        originPt[1] + Math.sin(bAng + branchSide * 0.18) * (bLen * 0.52),
      ];
      const bEnd: [number, number] = [
        originPt[0] + Math.cos(bAng - branchSide * 0.14) * bLen,
        originPt[1] + Math.sin(bAng - branchSide * 0.14) * bLen,
      ];
      const branchPts = [
        ...subdivideWavyBolt(originPt, bMid, 0.30, 2),
        ...subdivideWavyBolt(bMid, bEnd, 0.32, 2).slice(1),
      ];
      branches.push(branchPts);

      // Occasional secondary fine twig
      if (Math.random() < 0.5) {
        const twigAngle = bAng - branchSide * (0.35 + Math.random() * 0.35);
        const twigLen = bLen * 0.55;
        const twigEnd: [number, number] = [
          bMid[0] + Math.cos(twigAngle) * twigLen,
          bMid[1] + Math.sin(twigAngle) * twigLen,
        ];
        branches.push(subdivideWavyBolt(bMid, twigEnd, 0.28, 2));
      }
    }
  }

  return { points, branches };
}

function traceEquilateralTriangle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number
) {
  // Inverted triangle (flat top bar, point straight downward) matching reference reactor
  const angles = [(-150 * Math.PI) / 180, (-30 * Math.PI) / 180, (90 * Math.PI) / 180];
  ctx.beginPath();
  ctx.moveTo(cx + Math.cos(angles[0]) * radius, cy + Math.sin(angles[0]) * radius);
  ctx.lineTo(cx + Math.cos(angles[1]) * radius, cy + Math.sin(angles[1]) * radius);
  ctx.lineTo(cx + Math.cos(angles[2]) * radius, cy + Math.sin(angles[2]) * radius);
  ctx.closePath();
}

export const JarvisAtomBackground: React.FC<JarvisAtomBackgroundProps> = ({
  scrollContainerRef,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const strikeQueueRef = useRef<ActiveStrike[]>([]);
  const scrollPulseRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const innerCore = buildGeodesicSphere(1);
    const outerCore = buildGeodesicSphere(2);

    const innerProjX = new Float32Array(innerCore.verts.length);
    const innerProjY = new Float32Array(innerCore.verts.length);
    const innerProjZ = new Float32Array(innerCore.verts.length);

    const outerProjX = new Float32Array(outerCore.verts.length);
    const outerProjY = new Float32Array(outerCore.verts.length);
    const outerProjZ = new Float32Array(outerCore.verts.length);

    let w = 1;
    let h = 1;
    let dpr = 1;
    let rafId = 0;
    let disposed = false;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = Math.max(1, rect.width);
      h = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    // Emit natural thunder bolts strictly from inside the triangular reactor core outward
    const spawnThunderStrike = (now: number, boltCount: number, intensity: number) => {
      const cx = w * 0.5;
      const cy = h * 0.5;
      const baseR = Math.min(w, h) * 0.34;
      const maxReach = Math.hypot(w, h) * 0.56;

      // Prefer angles near the 3 triangle sides/channels & housing gaps so bolts burst cleanly outward
      const anchorAngles = [
        -Math.PI / 2,
        Math.PI / 6,
        (5 * Math.PI) / 6,
        (-150 * Math.PI) / 180,
        (-30 * Math.PI) / 180,
        Math.PI / 2,
      ];
      const offsetSeed = Math.floor(Math.random() * anchorAngles.length);

      const bolts: BoltSegment[] = [];
      for (let i = 0; i < boltCount; i++) {
        const chosenBase = anchorAngles[(offsetSeed + i * 2) % anchorAngles.length];
        const ang = chosenBase + (Math.random() - 0.5) * 0.42;
        const innerOriginR = baseR * (0.04 + Math.random() * 0.08);
        const outerReachR = baseR * 1.28 + (maxReach - baseR * 1.05) * (0.58 + Math.random() * 0.42);
        bolts.push(createInsideOutBolt(cx, cy, innerOriginR, outerReachR, ang));
      }

      strikeQueueRef.current.push({
        bornAt: now,
        duration: 760,
        intensity,
        bolts,
      });

      if (strikeQueueRef.current.length > 3) {
        strikeQueueRef.current.shift();
      }
    };

    // Subtle energy hum on scroll only — thunder strikes keep their natural calm time interval
    const handleScroll = () => {
      if (motionQuery.matches) return;
      scrollPulseRef.current = Math.min(0.45, scrollPulseRef.current + 0.14);
    };

    const scrollEl = scrollContainerRef?.current ?? null;
    if (scrollEl) {
      scrollEl.addEventListener('scroll', handleScroll, { passive: true });
    }

    const projectShell = (
      verts: Vec3[],
      outX: Float32Array,
      outY: Float32Array,
      outZ: Float32Array,
      rx: number,
      ry: number,
      rz: number,
      radius: number,
      cx: number,
      cy: number
    ) => {
      const cxA = Math.cos(rx), sxA = Math.sin(rx);
      const cyA = Math.cos(ry), syA = Math.sin(ry);
      const czA = Math.cos(rz), szA = Math.sin(rz);

      for (let i = 0; i < verts.length; i++) {
        const v = verts[i];
        const x1 = v.x * cyA + v.z * syA;
        const z1 = -v.x * syA + v.z * cyA;
        const y2 = v.y * cxA - z1 * sxA;
        const z2 = v.y * sxA + z1 * cxA;
        const x3 = x1 * czA - y2 * szA;
        const y3 = x1 * szA + y2 * czA;

        const persp = 1 / (1 - z2 * 0.22);
        outX[i] = cx + x3 * radius * persp;
        outY[i] = cy + y3 * radius * persp;
        outZ[i] = z2;
      }
    };

    const strokePolyline = (
      pts: Array<[number, number]>,
      shakeAmp = 0,
      wavePhase = 0
    ) => {
      if (pts.length < 2) return;
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) {
        if (shakeAmp > 0) {
          const tFrac = i / (pts.length - 1);
          const env = Math.sin(tFrac * Math.PI);
          const jx =
            (Math.sin(i * 17.3 + wavePhase * 28) + (Math.random() - 0.5) * 1.35) *
            shakeAmp *
            (0.25 + env * 0.95);
          const jy =
            (Math.cos(i * 19.7 + wavePhase * 24) + (Math.random() - 0.5) * 1.35) *
            shakeAmp *
            (0.25 + env * 0.95);
          ctx.lineTo(pts[i][0] + jx, pts[i][1] + jy);
        } else {
          ctx.lineTo(pts[i][0], pts[i][1]);
        }
      }
      ctx.stroke();
    };

    const startTime = performance.now();
    // Measured natural thunder interval: first strike at 1.2s, then steady 4.2s–5.4s cadence
    let nextNaturalStrikeAt = startTime + 1200;

    const drawReactorHousing = (
      cx: number,
      cy: number,
      baseR: number,
      t: number,
      activeFlash: number
    ) => {
      const reactorOuter = baseR * 0.92;
      const reactorMid = baseR * 0.56;
      const innerApertureR = baseR * 0.34;
      const triOuterR = baseR * 0.26;
      const triInnerR = baseR * 0.175;

      // 1. Segmented outer metallic housing plates (8 curved bays inspired by Image 3, Thunder Blue metallic tones)
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(t * 0.035);
      for (let seg = 0; seg < 8; seg++) {
        const a0 = (seg / 8) * Math.PI * 2 + 0.055;
        const a1 = ((seg + 1) / 8) * Math.PI * 2 - 0.055;

        ctx.beginPath();
        ctx.arc(0, 0, reactorOuter, a0, a1);
        ctx.arc(0, 0, reactorMid * 1.18, a1, a0, true);
        ctx.closePath();

        const segGrad = ctx.createRadialGradient(0, 0, reactorMid, 0, 0, reactorOuter);
        segGrad.addColorStop(0, 'rgba(63, 87, 129, 0.22)');   // #3F5781 Slate Storm Glow
        segGrad.addColorStop(0.55, 'rgba(26, 127, 191, 0.16)'); // #1A7FBF Deep Storm Blue
        segGrad.addColorStop(1, 'rgba(66, 66, 66, 0.26)');    // #424242 Thundercloud Charcoal
        ctx.fillStyle = segGrad;
        ctx.fill();

        ctx.strokeStyle = `rgba(68, 204, 255, ${(0.24 + activeFlash * 0.16).toFixed(3)})`;
        ctx.lineWidth = 1.05;
        ctx.stroke();
      }
      ctx.restore();

      // 2. Four diagonal metallic structural struts holding the central core aperture (from Image 3 geometry)
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-t * 0.025);
      for (let i = 0; i < 4; i++) {
        ctx.save();
        ctx.rotate((Math.PI / 4) + (i * Math.PI) / 2);

        const strutGrad = ctx.createLinearGradient(0, innerApertureR, 0, reactorOuter * 0.96);
        strutGrad.addColorStop(0, 'rgba(68, 204, 255, 0.34)');
        strutGrad.addColorStop(0.45, 'rgba(26, 127, 191, 0.28)');
        strutGrad.addColorStop(1, 'rgba(63, 87, 129, 0.22)');

        ctx.beginPath();
        ctx.moveTo(-baseR * 0.036, innerApertureR);
        ctx.lineTo(-baseR * 0.064, reactorOuter * 0.96);
        ctx.lineTo(baseR * 0.064, reactorOuter * 0.96);
        ctx.lineTo(baseR * 0.036, innerApertureR);
        ctx.closePath();

        ctx.fillStyle = strutGrad;
        ctx.fill();
        ctx.strokeStyle = 'rgba(0, 240, 255, 0.36)';
        ctx.lineWidth = 0.9;
        ctx.stroke();

        // Central metallic spine accent along each strut
        ctx.beginPath();
        ctx.moveTo(0, innerApertureR + 3);
        ctx.lineTo(0, reactorOuter * 0.92);
        ctx.strokeStyle = 'rgba(222, 255, 254, 0.28)';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.restore();
      }
      ctx.restore();

      // 3. Concentric turbine containment rings framing the triangular core
      ctx.save();
      ctx.strokeStyle = `rgba(68, 204, 255, ${(0.42 + activeFlash * 0.25).toFixed(3)})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(cx, cy, innerApertureR * 1.12, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = `rgba(222, 255, 254, ${(0.34 + activeFlash * 0.22).toFixed(3)})`;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(cx, cy, innerApertureR, 0, Math.PI * 2);
      ctx.stroke();

      // Fine turbine ticks between aperture rings
      ctx.beginPath();
      const tickCount = 36;
      for (let k = 0; k < tickCount; k++) {
        const ang = (k / tickCount) * Math.PI * 2 + t * 0.12;
        const r0 = innerApertureR * 1.01;
        const r1 = innerApertureR * (k % 3 === 0 ? 1.11 : 1.06);
        ctx.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0);
        ctx.lineTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
      }
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.34)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();

      // 4. Inverted Triangular Core Aperture (Image 3 Signature Geometry in Thunder Blue Core Colors)
      ctx.save();
      // Deep inner dark storm cavity behind triangle
      traceEquilateralTriangle(ctx, cx, cy, triOuterR);
      const triCavity = ctx.createRadialGradient(cx, cy, 2, cx, cy, triOuterR);
      triCavity.addColorStop(0, `rgba(0, 240, 255, ${(0.22 + activeFlash * 0.35).toFixed(3)})`);
      triCavity.addColorStop(0.55, 'rgba(26, 127, 191, 0.22)');
      triCavity.addColorStop(1, 'rgba(0, 0, 0, 0.82)');
      ctx.fillStyle = triCavity;
      ctx.fill();

      // Outer Electric Blue triangle halo
      ctx.lineJoin = 'round';
      traceEquilateralTriangle(ctx, cx, cy, triOuterR);
      ctx.strokeStyle = `rgba(68, 204, 255, ${(0.52 + activeFlash * 0.38).toFixed(3)})`;
      ctx.lineWidth = 8.5;
      ctx.stroke();

      // Vivid Lightning Cyan structural triangle bevel
      traceEquilateralTriangle(ctx, cx, cy, triOuterR);
      ctx.strokeStyle = `rgba(0, 240, 255, ${(0.82 + activeFlash * 0.18).toFixed(3)})`;
      ctx.lineWidth = 3.2;
      ctx.stroke();

      // Inner Icy Cyan-White glowing ring edge
      traceEquilateralTriangle(ctx, cx, cy, triInnerR);
      ctx.strokeStyle = `rgba(222, 255, 254, ${(0.78 + activeFlash * 0.22).toFixed(3)})`;
      ctx.lineWidth = 2.4;
      ctx.stroke();

      // Blinding White filament line along both concentric triangle rims
      traceEquilateralTriangle(ctx, cx, cy, triOuterR);
      ctx.strokeStyle = `rgba(255, 255, 255, ${(0.72 + activeFlash * 0.28).toFixed(3)})`;
      ctx.lineWidth = 1.1;
      ctx.stroke();

      traceEquilateralTriangle(ctx, cx, cy, triInnerR);
      ctx.strokeStyle = `rgba(255, 255, 255, ${(0.85 + activeFlash * 0.15).toFixed(3)})`;
      ctx.lineWidth = 1.0;
      ctx.stroke();

      // Internal plasma singularity at exact triangle center that swells when releasing thunder outward
      const singularity = ctx.createRadialGradient(cx, cy, 0.5, cx, cy, triInnerR * 0.85);
      singularity.addColorStop(0, `rgba(255, 255, 255, ${(0.45 + activeFlash * 0.55).toFixed(3)})`);
      singularity.addColorStop(0.35, `rgba(222, 255, 254, ${(0.28 + activeFlash * 0.42).toFixed(3)})`);
      singularity.addColorStop(0.75, `rgba(0, 240, 255, ${(0.12 + activeFlash * 0.26).toFixed(3)})`);
      singularity.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = singularity;
      ctx.beginPath();
      ctx.arc(cx, cy, triInnerR * 0.85, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const drawFrame = (now: number) => {
      if (disposed) return;
      const still = motionQuery.matches;
      const t = still ? 0 : (now - startTime) * 0.001;

      if (!still && now >= nextNaturalStrikeAt) {
        // Paced natural atmospheric lightning from inside the triangular reactor core
        spawnThunderStrike(now, 3, 0.95);
        nextNaturalStrikeAt = now + 4100 + Math.random() * 1400;
      }

      scrollPulseRef.current *= 0.9;
      const surge = scrollPulseRef.current;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#000000'; // #000000 Abyssal Black base
      ctx.fillRect(0, 0, w, h);

      const cx = w * 0.5;
      const cy = h * 0.5;
      const baseR = Math.min(w, h) * 0.34;

      // Natural two-flicker atmospheric thunder decay curve
      let activeFlash = surge * 0.16;
      strikeQueueRef.current = strikeQueueRef.current.filter((s) => now - s.bornAt < s.duration);
      for (const s of strikeQueueRef.current) {
        const age = (now - s.bornAt) / s.duration;
        const primary = Math.exp(-age * 4.5);
        const reStrike = Math.exp(-Math.pow((age - 0.34) * 9.0, 2)) * 0.65;
        activeFlash = Math.max(activeFlash, Math.min(1, primary + reStrike) * s.intensity);
      }

      // Storm cloud ambient backdrop (#000000 -> #424242 -> #3F5781 -> #1A7FBF -> #00F0FF -> #DEFFFE)
      const cloudGlow = ctx.createRadialGradient(cx, cy, baseR * 0.04, cx, cy, Math.max(w, h) * 0.72);
      cloudGlow.addColorStop(0, `rgba(222, 255, 254, ${(0.16 + activeFlash * 0.22).toFixed(3)})`);
      cloudGlow.addColorStop(0.18, `rgba(0, 240, 255, ${(0.13 + activeFlash * 0.16).toFixed(3)})`);
      cloudGlow.addColorStop(0.38, `rgba(26, 127, 191, ${(0.14 + activeFlash * 0.11).toFixed(3)})`);
      cloudGlow.addColorStop(0.62, 'rgba(63, 87, 129, 0.09)');
      cloudGlow.addColorStop(0.84, 'rgba(66, 66, 66, 0.05)');
      cloudGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = cloudGlow;
      ctx.fillRect(0, 0, w, h);

      // ─── OUTER CALIBRATION RINGS + TICK DIALS ───
      const outerRings = [
        { rx: baseR * 1.18, ry: baseR * 1.18, tilt: 0, color: 'rgba(68, 204, 255, 0.26)', ticks: 64 },
        { rx: baseR * 1.32, ry: baseR * 0.86, tilt: -0.38 + t * 0.04, color: 'rgba(0, 240, 255, 0.24)', ticks: 0 },
        { rx: baseR * 1.34, ry: baseR * 0.84, tilt: 0.48 - t * 0.035, color: 'rgba(26, 127, 191, 0.32)', ticks: 0 },
        { rx: baseR * 1.04, ry: baseR * 1.04, tilt: t * 0.08, color: 'rgba(222, 255, 254, 0.18)', ticks: 36 },
      ];

      outerRings.forEach((ring) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(ring.tilt);
        ctx.beginPath();
        ctx.ellipse(0, 0, ring.rx, ring.ry, 0, 0, Math.PI * 2);
        ctx.strokeStyle = ring.color;
        ctx.lineWidth = 1;
        ctx.stroke();

        if (ring.ticks > 0) {
          ctx.beginPath();
          for (let k = 0; k < ring.ticks; k++) {
            const ang = (k / ring.ticks) * Math.PI * 2;
            const len = k % 4 === 0 ? 7 : 3;
            const cosA = Math.cos(ang);
            const sinA = Math.sin(ang);
            ctx.moveTo(cosA * (ring.rx - len), sinA * (ring.ry - len));
            ctx.lineTo(cosA * ring.rx, sinA * ring.ry);
          }
          ctx.strokeStyle = ring.color;
          ctx.lineWidth = 0.85;
          ctx.stroke();
        }
        ctx.restore();
      });

      // ─── LAYER 2 (OUTER GEODESIC CORE): Electric Blue Arcs ───
      const outerRadius = baseR * 0.90;
      projectShell(
        outerCore.verts,
        outerProjX,
        outerProjY,
        outerProjZ,
        0.28 + t * 0.12 + surge * 0.10,
        -t * 0.19 - surge * 0.12,
        0.15,
        outerRadius,
        cx,
        cy
      );

      ctx.lineWidth = 0.85;
      for (let i = 0; i < outerCore.edges.length; i++) {
        const [a, b] = outerCore.edges[i];
        const avgZ = (outerProjZ[a] + outerProjZ[b]) * 0.5;
        const alpha = 0.10 + (avgZ + 1) * 0.14 + activeFlash * 0.12;
        ctx.strokeStyle = `rgba(68, 204, 255, ${Math.min(0.6, alpha).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(outerProjX[a], outerProjY[a]);
        ctx.lineTo(outerProjX[b], outerProjY[b]);
        ctx.stroke();
      }

      // ─── INTERNAL ARC-REACTOR HOUSING & INVERTED TRIANGLE CORE (Image 3 Adapted to Thunder Blue) ───
      drawReactorHousing(cx, cy, baseR, t, activeFlash);

      // ─── LAYER 1 (INNER GEODESIC CORE): Icy Cyan-White Polyhedral Cage Around Reactor ───
      const innerRadius = baseR * 0.56;
      projectShell(
        innerCore.verts,
        innerProjX,
        innerProjY,
        innerProjZ,
        -0.34 + t * 0.24 + surge * 0.14,
        t * 0.32 + surge * 0.14,
        -0.2,
        innerRadius,
        cx,
        cy
      );

      ctx.lineWidth = 0.95;
      for (let i = 0; i < innerCore.edges.length; i++) {
        const [a, b] = innerCore.edges[i];
        const avgZ = (innerProjZ[a] + innerProjZ[b]) * 0.5;
        const alpha = 0.16 + (avgZ + 1) * 0.20 + activeFlash * 0.16;
        ctx.strokeStyle = `rgba(222, 255, 254, ${Math.min(0.8, alpha).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(innerProjX[a], innerProjY[a]);
        ctx.lineTo(innerProjX[b], innerProjY[b]);
        ctx.stroke();
      }

      for (let i = 0; i < innerCore.verts.length; i++) {
        const z = innerProjZ[i];
        if (z < -0.55) continue;
        const nodeAlpha = 0.35 + (z + 1) * 0.25 + activeFlash * 0.2;
        const r = z > 0.2 ? 2.1 : 1.3;
        ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, nodeAlpha).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(innerProjX[i], innerProjY[i], r, 0, Math.PI * 2);
        ctx.fill();
      }

      // ─── REVOLVING ELECTRONS ON TILTED ATOMIC ORBITS ───
      const electronOrbits = [
        { rx: baseR * 1.18, ry: baseR * 1.18, tilt: 0, speed: 0.72, phase: 0.4, color: '#00F0FF' },
        { rx: baseR * 1.32, ry: baseR * 0.86, tilt: -0.38 + t * 0.04, speed: -0.92, phase: 2.1, color: '#44CCFF' },
        { rx: baseR * 1.34, ry: baseR * 0.84, tilt: 0.48 - t * 0.035, speed: 0.84, phase: 4.3, color: '#DEFFFE' },
        { rx: baseR * 1.32, ry: baseR * 0.86, tilt: -0.38 + t * 0.04, speed: -0.92, phase: 5.24, color: '#1A7FBF' },
      ];

      electronOrbits.forEach((orb) => {
        const theta = orb.phase + t * orb.speed;
        const lx = Math.cos(theta) * orb.rx;
        const ly = Math.sin(theta) * orb.ry;
        const cosT = Math.cos(orb.tilt);
        const sinT = Math.sin(orb.tilt);
        const ex = cx + lx * cosT - ly * sinT;
        const ey = cy + lx * sinT + ly * cosT;

        ctx.save();
        const eGlow = ctx.createRadialGradient(ex, ey, 0.5, ex, ey, 14);
        eGlow.addColorStop(0, '#FFFFFF');
        eGlow.addColorStop(0.32, orb.color);
        eGlow.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = eGlow;
        ctx.beginPath();
        ctx.arc(ex, ey, 14, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = orb.color;
        ctx.globalAlpha = 0.65;
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.arc(ex, ey, 8.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });

      // ─── NATURAL PACED LIGHTNING BOLTS BURSTING FROM INSIDE TRIANGULAR CORE OUTWARD ───
      if (!still && strikeQueueRef.current.length > 0) {
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        for (const strike of strikeQueueRef.current) {
          const age = (now - strike.bornAt) / strike.duration;
          const primary = Math.exp(-age * 4.5);
          const reStrike = Math.exp(-Math.pow((age - 0.34) * 9.0, 2)) * 0.65;
          const flash = Math.min(1, primary + reStrike) * strike.intensity;
          if (flash <= 0.03) continue;

          const shakePx = (1.8 + flash * 2.8) * (0.6 + Math.abs(Math.sin(t * 36 + age * 22)) * 0.7);
          const phaseKey = t * 1.7 + age * 8.5;

          for (const bolt of strike.bolts) {
            // Outer Electric Blue Arcs (#44CCFF)
            ctx.strokeStyle = `rgba(68, 204, 255, ${(flash * 0.42).toFixed(3)})`;
            ctx.lineWidth = 6.2;
            strokePolyline(bolt.points, shakePx * 0.85, phaseKey);

            // Mid Vivid Lightning Cyan (#00F0FF)
            ctx.strokeStyle = `rgba(0, 240, 255, ${(flash * 0.78).toFixed(3)})`;
            ctx.lineWidth = 2.5;
            strokePolyline(bolt.points, shakePx, phaseKey);

            // Inner Blinding White Core (#FFFFFF)
            ctx.strokeStyle = `rgba(255, 255, 255, ${(flash * 0.96).toFixed(3)})`;
            ctx.lineWidth = 1.15;
            strokePolyline(bolt.points, shakePx * 0.95, phaseKey);

            for (const branch of bolt.branches) {
              ctx.strokeStyle = `rgba(0, 240, 255, ${(flash * 0.52).toFixed(3)})`;
              ctx.lineWidth = 1.8;
              strokePolyline(branch, shakePx * 0.75, phaseKey + 1.4);

              ctx.strokeStyle = `rgba(222, 255, 254, ${(flash * 0.84).toFixed(3)})`;
              ctx.lineWidth = 0.85;
              strokePolyline(branch, shakePx * 0.75, phaseKey + 1.4);
            }
          }
        }
        ctx.restore();
      }

      if (!still) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    rafId = requestAnimationFrame(drawFrame);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      if (scrollEl) {
        scrollEl.removeEventListener('scroll', handleScroll);
      }
    };
  }, [scrollContainerRef]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#000000]"
    >
      <canvas ref={canvasRef} className="block h-full w-full opacity-95" />
    </div>
  );
};
