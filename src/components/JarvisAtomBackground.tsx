import React, { useEffect, useRef } from 'react';

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

type Edge = [number, number];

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

interface AsteroidSpec {
  uStart: number; // Horizontal start along top-right spawn band (0.35 .. 1.38)
  vStart: number; // Vertical start offset (-0.22 .. 0.38)
  size: number;
  speed: number; // Diagonal velocity factor
  stagger: number; // Delay within each period (0 .. 0.42)
  rotInit: number;
  rotSpeed: number;
  shape: Array<[number, number]>; // Precomputed unit rocky polygon vertices (zero GC)
  facetSplit: number;
}

const ASTEROID_SHAPES: Array<Array<[number, number]>> = [
  [[-0.85, -0.35], [-0.25, -0.92], [0.58, -0.68], [0.95, -0.08], [0.68, 0.72], [-0.15, 0.88], [-0.92, 0.36]],
  [[-0.92, -0.18], [-0.38, -0.84], [0.42, -0.82], [0.88, -0.14], [0.52, 0.84], [-0.46, 0.74]],
  [[-0.78, -0.56], [0.12, -0.94], [0.84, -0.44], [0.90, 0.34], [0.22, 0.90], [-0.62, 0.62], [-0.94, 0.02]],
  [[-0.88, -0.28], [-0.16, -0.86], [0.66, -0.58], [0.86, 0.24], [0.36, 0.86], [-0.54, 0.78]],
];

// Periodic diagonal wave of faceted Doom Green stone asteroids (top-right -> bottom-left)
const ASTEROID_PERIOD_SEC = 4.6;
const GREEN_ASTEROIDS: AsteroidSpec[] = [
  { uStart: 0.62, vStart: -0.10, size: 11, speed: 0.56, stagger: 0.00, rotInit: 0.4, rotSpeed: 0.9, shape: ASTEROID_SHAPES[0], facetSplit: 2 },
  { uStart: 0.88, vStart: -0.14, size: 15, speed: 0.62, stagger: 0.06, rotInit: 1.8, rotSpeed: -0.75, shape: ASTEROID_SHAPES[1], facetSplit: 3 },
  { uStart: 1.06, vStart: 0.04, size: 9, speed: 0.54, stagger: 0.12, rotInit: 2.6, rotSpeed: 1.15, shape: ASTEROID_SHAPES[2], facetSplit: 2 },
  { uStart: 0.74, vStart: -0.18, size: 13, speed: 0.60, stagger: 0.16, rotInit: 0.9, rotSpeed: -0.85, shape: ASTEROID_SHAPES[3], facetSplit: 3 },
  { uStart: 1.18, vStart: 0.22, size: 16, speed: 0.66, stagger: 0.20, rotInit: 3.1, rotSpeed: 0.65, shape: ASTEROID_SHAPES[0], facetSplit: 3 },
  { uStart: 0.96, vStart: -0.06, size: 10, speed: 0.52, stagger: 0.25, rotInit: 4.2, rotSpeed: -1.05, shape: ASTEROID_SHAPES[2], facetSplit: 2 },
  { uStart: 0.48, vStart: -0.12, size: 8, speed: 0.58, stagger: 0.29, rotInit: 5.0, rotSpeed: 0.95, shape: ASTEROID_SHAPES[1], facetSplit: 2 },
  { uStart: 1.24, vStart: 0.36, size: 14, speed: 0.64, stagger: 0.33, rotInit: 1.3, rotSpeed: -0.70, shape: ASTEROID_SHAPES[3], facetSplit: 3 },
  { uStart: 0.82, vStart: -0.16, size: 12, speed: 0.55, stagger: 0.38, rotInit: 2.2, rotSpeed: 0.82, shape: ASTEROID_SHAPES[0], facetSplit: 2 },
];

export const JarvisAtomBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const innerCore = buildGeodesicSphere(1); // Inner polyhedral wireframe core (42 verts)
    const outerCore = buildGeodesicSphere(2); // Outer denser geodesic wireframe layer (162 verts)

    // Pre-allocated projected vertex buffers (zero GC in loop)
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
        // Rotate Y
        const x1 = v.x * cyA + v.z * syA;
        const z1 = -v.x * syA + v.z * cyA;
        // Rotate X
        const y2 = v.y * cxA - z1 * sxA;
        const z2 = v.y * sxA + z1 * cxA;
        // Rotate Z
        const x3 = x1 * czA - y2 * szA;
        const y3 = x1 * szA + y2 * czA;

        const persp = 1 / (1 - z2 * 0.22);
        outX[i] = cx + x3 * radius * persp;
        outY[i] = cy + y3 * radius * persp;
        outZ[i] = z2;
      }
    };

    const startTime = performance.now();

    const drawFrame = (now: number) => {
      if (disposed) return;
      const still = motionQuery.matches;
      const t = still ? 0 : (now - startTime) * 0.001;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const cx = w * 0.5;
      const cy = h * 0.5;
      const baseR = Math.min(w, h) * 0.34;

      // Subtle dark obsidian + muted gold/emerald deep-core glow
      const glow = ctx.createRadialGradient(cx, cy, baseR * 0.05, cx, cy, baseR * 1.48);
      glow.addColorStop(0, 'rgba(214, 146, 52, 0.16)');
      glow.addColorStop(0.38, 'rgba(148, 92, 24, 0.08)');
      glow.addColorStop(0.68, 'rgba(32, 199, 106, 0.035)');
      glow.addColorStop(1, 'rgba(4, 6, 5, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      // ─── OUTER CALIBRATION RINGS + TICK DIALS (matching reference aesthetic) ───
      const outerRings = [
        { rx: baseR * 1.18, ry: baseR * 1.18, tilt: 0, color: 'rgba(182, 128, 52, 0.24)', ticks: 64 },
        { rx: baseR * 1.32, ry: baseR * 0.86, tilt: -0.38 + t * 0.04, color: 'rgba(32, 199, 106, 0.22)', ticks: 0 },
        { rx: baseR * 1.34, ry: baseR * 0.84, tilt: 0.48 - t * 0.035, color: 'rgba(214, 146, 52, 0.22)', ticks: 0 },
        { rx: baseR * 1.04, ry: baseR * 1.04, tilt: t * 0.08, color: 'rgba(167, 199, 178, 0.14)', ticks: 36 },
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
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
        ctx.restore();
      });

      // ─── LAYER 2 (OUTER GEODESIC CORE): Warm Amber-Gold Wireframe Mesh ───
      const outerRadius = baseR * 0.88;
      projectShell(
        outerCore.verts,
        outerProjX,
        outerProjY,
        outerProjZ,
        0.28 + t * 0.11,
        -t * 0.17,
        0.15,
        outerRadius,
        cx,
        cy
      );

      ctx.lineWidth = 0.85;
      for (let i = 0; i < outerCore.edges.length; i++) {
        const [a, b] = outerCore.edges[i];
        const avgZ = (outerProjZ[a] + outerProjZ[b]) * 0.5;
        const alpha = 0.09 + (avgZ + 1) * 0.14;
        ctx.strokeStyle = `rgba(218, 146, 52, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(outerProjX[a], outerProjY[a]);
        ctx.lineTo(outerProjX[b], outerProjY[b]);
        ctx.stroke();
      }

      // ─── LAYER 1 (INNER GEODESIC CORE): Crisp Luminous Silver-Gold Mesh + Node Dots ───
      const innerRadius = baseR * 0.56;
      projectShell(
        innerCore.verts,
        innerProjX,
        innerProjY,
        innerProjZ,
        -0.34 + t * 0.24,
        t * 0.31,
        -0.2,
        innerRadius,
        cx,
        cy
      );

      ctx.lineWidth = 1.05;
      for (let i = 0; i < innerCore.edges.length; i++) {
        const [a, b] = innerCore.edges[i];
        const avgZ = (innerProjZ[a] + innerProjZ[b]) * 0.5;
        const alpha = 0.18 + (avgZ + 1) * 0.22;
        ctx.strokeStyle = `rgba(226, 212, 178, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(innerProjX[a], innerProjY[a]);
        ctx.lineTo(innerProjX[b], innerProjY[b]);
        ctx.stroke();
      }

      // Luminous vertex nodes on inner layer core
      for (let i = 0; i < innerCore.verts.length; i++) {
        const z = innerProjZ[i];
        if (z < -0.55) continue;
        const nodeAlpha = 0.35 + (z + 1) * 0.3;
        const r = z > 0.2 ? 2.1 : 1.3;
        ctx.fillStyle = `rgba(244, 240, 224, ${nodeAlpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(innerProjX[i], innerProjY[i], r, 0, Math.PI * 2);
        ctx.fill();
      }

      // ─── REVOLVING ELECTRONS ON TILTED ATOMIC ORBITS ───
      const electronOrbits = [
        { rx: baseR * 1.18, ry: baseR * 1.18, tilt: 0, speed: 0.72, phase: 0.4, color: '#52FF91' },
        { rx: baseR * 1.32, ry: baseR * 0.86, tilt: -0.38 + t * 0.04, speed: -0.92, phase: 2.1, color: '#20C76A' },
        { rx: baseR * 1.34, ry: baseR * 0.84, tilt: 0.48 - t * 0.035, speed: 0.84, phase: 4.3, color: '#F59E0B' },
        { rx: baseR * 1.32, ry: baseR * 0.86, tilt: -0.38 + t * 0.04, speed: -0.92, phase: 5.24, color: '#A7C7B2' },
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
        eGlow.addColorStop(0.28, orb.color);
        eGlow.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = eGlow;
        ctx.beginPath();
        ctx.arc(ex, ey, 14, 0, Math.PI * 2);
        ctx.fill();

        // Crisp mini calibration ring around primary electrons like reference screenshot
        ctx.strokeStyle = orb.color;
        ctx.globalAlpha = 0.55;
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.arc(ex, ey, 8.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });

      // ─── PERIODIC DIAGONAL GREEN STONE ASTEROIDS (Top-Right -> Bottom-Left) ───
      const diagLen = Math.hypot(w, h) * 1.15;
      const dirX = -0.74;
      const dirY = 0.672;

      GREEN_ASTEROIDS.forEach((ast) => {
        const cyclePos = (t / ASTEROID_PERIOD_SEC) % 1;
        const localT = (cyclePos - ast.stagger + 1) % 1;
        const travelWindow = 0.56; // Active fall duration per periodic burst
        if (localT > travelWindow) return;

        const prog = localT / travelWindow;
        const travel = prog * diagLen * (0.85 + ast.speed * 0.45);
        const ax = ast.uStart * w + dirX * travel;
        const ay = ast.vStart * h + dirY * travel;
        if (ax < -60 || ay > h + 60 || ax > w + 160 || ay < -160) return;

        // Smooth fade in at top-right entrance and fade out near bottom-left exit
        const alpha =
          Math.min(1, prog * 5.0) * Math.min(1, (1 - prog) * 4.0) * 0.92;

        // Subtle emerald atmospheric trail behind each falling stone
        ctx.save();
        const trailLen = ast.size * 3.4;
        const grad = ctx.createLinearGradient(
          ax,
          ay,
          ax - dirX * trailLen,
          ay - dirY * trailLen
        );
        grad.addColorStop(0, `rgba(82, 255, 145, ${(alpha * 0.34).toFixed(3)})`);
        grad.addColorStop(0.5, `rgba(32, 199, 106, ${(alpha * 0.14).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(11, 36, 24, 0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = Math.max(1.5, ast.size * 0.24);
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(ax - dirX * trailLen, ay - dirY * trailLen);
        ctx.stroke();

        // Faceted Doom Green rocky asteroid body
        ctx.translate(ax, ay);
        ctx.rotate(ast.rotInit + prog * ast.rotSpeed * 3.2);
        const pts = ast.shape;
        ctx.beginPath();
        ctx.moveTo(pts[0][0] * ast.size, pts[0][1] * ast.size);
        for (let p = 1; p < pts.length; p++) {
          ctx.lineTo(pts[p][0] * ast.size, pts[p][1] * ast.size);
        }
        ctx.closePath();

        const rockGrad = ctx.createLinearGradient(
          -ast.size,
          -ast.size,
          ast.size,
          ast.size
        );
        rockGrad.addColorStop(0, `rgba(32, 199, 106, ${alpha.toFixed(3)})`);
        rockGrad.addColorStop(0.45, `rgba(18, 61, 39, ${alpha.toFixed(3)})`);
        rockGrad.addColorStop(1, `rgba(6, 19, 13, ${alpha.toFixed(3)})`);
        ctx.fillStyle = rockGrad;
        ctx.fill();

        // Internal crystalline facet crease
        const fIdx = ast.facetSplit % pts.length;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(pts[0][0] * ast.size, pts[0][1] * ast.size);
        ctx.moveTo(0, 0);
        ctx.lineTo(pts[fIdx][0] * ast.size, pts[fIdx][1] * ast.size);
        ctx.strokeStyle = `rgba(82, 255, 145, ${(alpha * 0.42).toFixed(3)})`;
        ctx.lineWidth = 0.8;
        ctx.stroke();

        // Outer crystalline rim
        ctx.beginPath();
        ctx.moveTo(pts[0][0] * ast.size, pts[0][1] * ast.size);
        for (let p = 1; p < pts.length; p++) {
          ctx.lineTo(pts[p][0] * ast.size, pts[p][1] * ast.size);
        }
        ctx.closePath();
        ctx.strokeStyle = `rgba(82, 255, 145, ${(alpha * 0.62).toFixed(3)})`;
        ctx.lineWidth = 1.05;
        ctx.stroke();
        ctx.restore();
      });

      if (!still) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    rafId = requestAnimationFrame(drawFrame);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-14 bottom-0 z-0 overflow-hidden bg-[#040605] sm:top-16"
    >
      <canvas ref={canvasRef} className="block h-full w-full opacity-90" />
    </div>
  );
};
