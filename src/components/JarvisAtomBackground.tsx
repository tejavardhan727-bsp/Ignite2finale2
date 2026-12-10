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

function createForkedBolt(
  cx: number,
  cy: number,
  startR: number,
  endR: number,
  baseAngle: number
): BoltSegment {
  const steps = 11;
  const points: Array<[number, number]> = [];
  const branches: Array<Array<[number, number]>> = [];

  let curAngle = baseAngle;
  for (let i = 0; i <= steps; i++) {
    const frac = i / steps;
    const r = startR + (endR - startR) * frac;
    const jitter = i === 0 ? 0 : (Math.random() - 0.5) * 0.24;
    curAngle = baseAngle + jitter * (0.6 + frac * 0.7);
    const px = cx + Math.cos(curAngle) * r;
    const py = cy + Math.sin(curAngle) * r;
    points.push([px, py]);

    if (i >= 3 && i <= steps - 2 && Math.random() < 0.44) {
      const bSteps = 4;
      const bAngle = curAngle + (Math.random() < 0.5 ? -1 : 1) * (0.28 + Math.random() * 0.36);
      const bLen = (endR - startR) * (0.22 + Math.random() * 0.18);
      const branchPts: Array<[number, number]> = [[px, py]];
      for (let b = 1; b <= bSteps; b++) {
        const bf = b / bSteps;
        const ba = bAngle + (Math.random() - 0.5) * 0.32;
        branchPts.push([
          px + Math.cos(ba) * bLen * bf,
          py + Math.sin(ba) * bLen * bf,
        ]);
      }
      branches.push(branchPts);
    }
  }

  return { points, branches };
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

    const spawnThunderStrike = (now: number, boltCount: number, intensity: number) => {
      const cx = w * 0.5;
      const cy = h * 0.5;
      const baseR = Math.min(w, h) * 0.34;
      const maxReach = Math.hypot(w, h) * 0.56;

      const bolts: BoltSegment[] = [];
      const baseTheta = Math.random() * Math.PI * 2;
      for (let i = 0; i < boltCount; i++) {
        const ang =
          baseTheta + (i / boltCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.55;
        const startR = baseR * (0.28 + Math.random() * 0.25);
        const endR = baseR * 1.35 + (maxReach - baseR * 1.1) * (0.55 + Math.random() * 0.45);
        bolts.push(createForkedBolt(cx, cy, startR, endR, ang));
      }

      strikeQueueRef.current.push({
        bornAt: now,
        duration: 420 + Math.random() * 240,
        intensity,
        bolts,
      });

      if (strikeQueueRef.current.length > 6) {
        strikeQueueRef.current.shift();
      }
    };

    let lastScrollStrikeAt = 0;
    const handleScroll = () => {
      if (motionQuery.matches) return;
      const now = performance.now();
      scrollPulseRef.current = Math.min(1, scrollPulseRef.current + 0.55);
      if (now - lastScrollStrikeAt > 150) {
        lastScrollStrikeAt = now;
        spawnThunderStrike(now, 3, 1.0);
      }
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

    const strokePolyline = (pts: Array<[number, number]>) => {
      if (pts.length < 2) return;
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(pts[i][0], pts[i][1]);
      }
      ctx.stroke();
    };

    const startTime = performance.now();
    let nextAmbientStrikeAt = startTime + 900;

    const drawFrame = (now: number) => {
      if (disposed) return;
      const still = motionQuery.matches;
      const t = still ? 0 : (now - startTime) * 0.001;

      if (!still && now >= nextAmbientStrikeAt) {
        spawnThunderStrike(now, Math.random() > 0.4 ? 3 : 2, 0.85);
        nextAmbientStrikeAt = now + 1850 + Math.random() * 1900;
      }

      scrollPulseRef.current *= 0.92;
      const surge = scrollPulseRef.current;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#000000'; // #000000 Abyssal Black base
      ctx.fillRect(0, 0, w, h);

      const cx = w * 0.5;
      const cy = h * 0.5;
      const baseR = Math.min(w, h) * 0.34;

      // Active thunder flash boost
      let activeFlash = surge * 0.35;
      strikeQueueRef.current = strikeQueueRef.current.filter((s) => now - s.bornAt < s.duration);
      for (const s of strikeQueueRef.current) {
        const age = (now - s.bornAt) / s.duration;
        const flicker = 0.72 + 0.28 * Math.sin(age * 36);
        activeFlash = Math.max(activeFlash, (1 - age) * s.intensity * flicker);
      }

      // Storm cloud backdrop gradient (#000000 -> #424242 -> #3F5781 -> #1A7FBF -> #00F0FF -> #DEFFFE)
      const cloudGlow = ctx.createRadialGradient(cx, cy, baseR * 0.04, cx, cy, Math.max(w, h) * 0.75);
      cloudGlow.addColorStop(0, `rgba(222, 255, 254, ${(0.16 + activeFlash * 0.18).toFixed(3)})`);
      cloudGlow.addColorStop(0.18, `rgba(0, 240, 255, ${(0.14 + activeFlash * 0.14).toFixed(3)})`);
      cloudGlow.addColorStop(0.38, `rgba(26, 127, 191, ${(0.16 + activeFlash * 0.12).toFixed(3)})`);
      cloudGlow.addColorStop(0.62, 'rgba(63, 87, 129, 0.10)');
      cloudGlow.addColorStop(0.84, 'rgba(66, 66, 66, 0.05)');
      cloudGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = cloudGlow;
      ctx.fillRect(0, 0, w, h);

      // ─── OUTER CALIBRATION RINGS + TICK DIALS (Thunder Blue Palette) ───
      const outerRings = [
        { rx: baseR * 1.18, ry: baseR * 1.18, tilt: 0, color: 'rgba(68, 204, 255, 0.28)', ticks: 64 },
        { rx: baseR * 1.32, ry: baseR * 0.86, tilt: -0.38 + t * 0.04, color: 'rgba(0, 240, 255, 0.25)', ticks: 0 },
        { rx: baseR * 1.34, ry: baseR * 0.84, tilt: 0.48 - t * 0.035, color: 'rgba(26, 127, 191, 0.34)', ticks: 0 },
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

      // ─── LAYER 2 (OUTER GEODESIC CORE): Deep Storm Blue / Electric Blue Arcs ───
      const outerRadius = baseR * 0.88;
      projectShell(
        outerCore.verts,
        outerProjX,
        outerProjY,
        outerProjZ,
        0.28 + t * 0.12 + surge * 0.18,
        -t * 0.19 - surge * 0.22,
        0.15,
        outerRadius,
        cx,
        cy
      );

      ctx.lineWidth = 0.9;
      for (let i = 0; i < outerCore.edges.length; i++) {
        const [a, b] = outerCore.edges[i];
        const avgZ = (outerProjZ[a] + outerProjZ[b]) * 0.5;
        const alpha = 0.12 + (avgZ + 1) * 0.16 + activeFlash * 0.14;
        ctx.strokeStyle = `rgba(68, 204, 255, ${Math.min(0.65, alpha).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(outerProjX[a], outerProjY[a]);
        ctx.lineTo(outerProjX[b], outerProjY[b]);
        ctx.stroke();
      }

      // ─── LAYER 1 (INNER GEODESIC CORE): Blinding Cyan-White Wireframe Mesh + Node Dots ───
      const innerRadius = baseR * 0.56;
      projectShell(
        innerCore.verts,
        innerProjX,
        innerProjY,
        innerProjZ,
        -0.34 + t * 0.26 + surge * 0.28,
        t * 0.34 + surge * 0.25,
        -0.2,
        innerRadius,
        cx,
        cy
      );

      ctx.lineWidth = 1.1;
      for (let i = 0; i < innerCore.edges.length; i++) {
        const [a, b] = innerCore.edges[i];
        const avgZ = (innerProjZ[a] + innerProjZ[b]) * 0.5;
        const alpha = 0.22 + (avgZ + 1) * 0.25 + activeFlash * 0.18;
        ctx.strokeStyle = `rgba(222, 255, 254, ${Math.min(0.85, alpha).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(innerProjX[a], innerProjY[a]);
        ctx.lineTo(innerProjX[b], innerProjY[b]);
        ctx.stroke();
      }

      for (let i = 0; i < innerCore.verts.length; i++) {
        const z = innerProjZ[i];
        if (z < -0.55) continue;
        const nodeAlpha = 0.4 + (z + 1) * 0.28 + activeFlash * 0.2;
        const r = z > 0.2 ? 2.2 : 1.4;
        ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, nodeAlpha).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(innerProjX[i], innerProjY[i], r, 0, Math.PI * 2);
        ctx.fill();
      }

      // ─── BLINDING WHITE -> VIVID LIGHTNING CYAN ATOM CORE FLASH ───
      const coreGlow = ctx.createRadialGradient(cx, cy, 1, cx, cy, baseR * 0.28);
      coreGlow.addColorStop(0, `rgba(255, 255, 255, ${(0.55 + activeFlash * 0.45).toFixed(3)})`);
      coreGlow.addColorStop(0.32, `rgba(222, 255, 254, ${(0.35 + activeFlash * 0.35).toFixed(3)})`);
      coreGlow.addColorStop(0.68, `rgba(0, 240, 255, ${(0.16 + activeFlash * 0.22).toFixed(3)})`);
      coreGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = coreGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, baseR * 0.28, 0, Math.PI * 2);
      ctx.fill();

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

      // ─── THUNDERING LIGHTNING ARCS RADIATING FROM THE ATOM ───
      if (!still && strikeQueueRef.current.length > 0) {
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        for (const strike of strikeQueueRef.current) {
          const age = (now - strike.bornAt) / strike.duration;
          const fade = Math.max(0, 1 - age);
          const flash = fade * (0.65 + 0.35 * Math.sin(age * 42)) * strike.intensity;
          if (flash <= 0.02) continue;

          for (const bolt of strike.bolts) {
            // Outer Electric Blue Arcs (#44CCFF)
            ctx.strokeStyle = `rgba(68, 204, 255, ${(flash * 0.38).toFixed(3)})`;
            ctx.lineWidth = 5.5;
            strokePolyline(bolt.points);

            // Mid Vivid Lightning Cyan (#00F0FF)
            ctx.strokeStyle = `rgba(0, 240, 255, ${(flash * 0.72).toFixed(3)})`;
            ctx.lineWidth = 2.4;
            strokePolyline(bolt.points);

            // Inner Blinding White Core (#FFFFFF)
            ctx.strokeStyle = `rgba(255, 255, 255, ${(flash * 0.92).toFixed(3)})`;
            ctx.lineWidth = 1.05;
            strokePolyline(bolt.points);

            for (const branch of bolt.branches) {
              ctx.strokeStyle = `rgba(0, 240, 255, ${(flash * 0.48).toFixed(3)})`;
              ctx.lineWidth = 1.8;
              strokePolyline(branch);

              ctx.strokeStyle = `rgba(222, 255, 254, ${(flash * 0.78).toFixed(3)})`;
              ctx.lineWidth = 0.85;
              strokePolyline(branch);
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
