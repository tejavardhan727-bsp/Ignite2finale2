import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'motion/react';
import { Calendar, Clock, ShieldCheck } from 'lucide-react';
import type { EventMetaConfig, TimelineEvent } from '../../types/portal';
import { useOverlayScrollContainer } from '../SectionOverlay';

interface EventTimelineSectionProps {
  events: TimelineEvent[];
  eventConfig: EventMetaConfig;
}

// Official competition sprint start: 14 December 2026 at 9:00 AM IST (+05:30), 8-hour duration (to 5:00 PM)
const COMPETITION_START_MS = new Date('2026-12-14T09:00:00+05:30').getTime();
const EIGHT_HOURS_MS = 8 * 60 * 60 * 1000;
const COMPETITION_END_MS = COMPETITION_START_MS + EIGHT_HOURS_MS;

// Smooth S-curve X-offsets (in SVG viewBox 0..200 coordinates) for the sweeping road spine
const CURVE_X_OFFSETS = [116, 78, 126, 74, 122, 80, 124, 76];

interface SplitFlapTileProps {
  value: string;
  label: string;
}

const SplitFlapTile: React.FC<SplitFlapTileProps> = ({ value, label }) => {
  const prevRef = useRef(value);
  const [prevVal, setPrevVal] = useState(value);
  const [flipKey, setFlipKey] = useState(0);

  useEffect(() => {
    if (value !== prevRef.current) {
      setPrevVal(prevRef.current);
      prevRef.current = value;
      setFlipKey((k) => k + 1);
    }
  }, [value]);

  return (
    <div className="flex flex-col items-center">
      <div
        className="relative h-[78px] w-[78px] select-none overflow-hidden rounded-xl border border-white/[0.14] bg-[#141515]/85 shadow-[0_14px_30px_rgba(0,0,0,0.78),inset_0_1px_0_rgba(255,255,255,0.12)] sm:h-[106px] sm:w-[106px] md:h-[118px] md:w-[118px]"
        style={{ perspective: '620px' }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/[0.10] via-white/[0.03] to-black/20"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-b from-[#0C0D0D] to-[#171918]"
        />
        <div className="font-hero absolute inset-0 flex items-center justify-center text-4xl font-normal tracking-wide tabular-nums text-[#E8EAE6] sm:text-5xl md:text-6xl">
          {value}
        </div>

        <AnimatePresence mode="popLayout">
          <motion.div
            key={`${label}-${flipKey}`}
            initial={{ rotateX: 0, opacity: 1 }}
            animate={{ rotateX: -95, opacity: 0.2 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            style={{
              transformOrigin: '50% 100%',
              backfaceVisibility: 'hidden',
            }}
            className="pointer-events-none absolute inset-x-0 top-0 h-1/2 overflow-hidden border-b border-black/80 bg-gradient-to-b from-[#2A2C2B] to-[#191B1A]"
          >
            <div className="font-hero flex h-[78px] w-full items-center justify-center text-4xl font-normal tracking-wide tabular-nums text-[#E8EAE6] sm:h-[106px] sm:text-5xl md:h-[118px] md:text-6xl">
              {prevVal}
            </div>
          </motion.div>
        </AnimatePresence>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/2 z-20 h-[2px] -translate-y-1/2 bg-black/90 shadow-[0_1px_0_rgba(255,255,255,0.08)]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1 z-20 h-2.5 w-[3px] -translate-y-1/2 rounded-full bg-[#3A3D3B]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-1 z-20 h-2.5 w-[3px] -translate-y-1/2 rounded-full bg-[#3A3D3B]"
        />
      </div>

      <span className="font-eyebrow mt-2.5 text-xs font-bold tracking-[0.2em] text-[#D8A74A] uppercase sm:text-[13px]">
        {label}
      </span>
    </div>
  );
};

interface TimelineStageRowProps {
  item: TimelineEvent;
  index: number;
  scrollContainerRef: React.RefObject<HTMLDivElement | null> | null;
}

const TimelineStageRow: React.FC<TimelineStageRowProps> = ({
  item,
  index,
  scrollContainerRef,
}) => {
  const rowRef = useRef<HTMLLIElement | null>(null);
  const [revealed, setRevealed] = useState(index === 0);

  useEffect(() => {
    const el = rowRef.current;
    if (!el || revealed) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      {
        root: scrollContainerRef?.current ?? null,
        threshold: 0.16,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [revealed, scrollContainerRef]);

  const isLeftCard = index % 2 === 0;
  const isHighlight =
    item.category === 'Competition' ||
    item.category === 'Finale' ||
    item.phaseNumber === '02';
  const curveX = CURVE_X_OFFSETS[index % CURVE_X_OFFSETS.length];
  const nodeShiftPx = ((curveX - 100) / 100) * 110;

  return (
    <li
      ref={rowRef}
      className="relative pl-12 md:grid md:min-h-[220px] md:grid-cols-12 md:items-center md:gap-4 md:pl-0"
    >
      {/* Desktop Circular Stage Node pinned directly along the curved S-wave spine */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0, scale: 0.55 }}
        animate={revealed ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.55 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        style={{ x: `calc(-50% + ${nodeShiftPx}px)`, y: '-50%' }}
        className={`absolute top-1/2 left-1/2 z-10 hidden h-10 w-10 items-center justify-center rounded-full border-2 bg-[#040505] font-eyebrow text-xs font-bold tabular-nums md:flex ${
          isHighlight
            ? 'border-[#41D54B] text-[#41D54B] shadow-[0_0_20px_rgba(65,213,75,0.55)]'
            : 'border-[#F59E0B] text-[#FFFFFF] shadow-[0_0_16px_rgba(245,158,11,0.45)]'
        }`}
      >
        {item.phaseNumber}
      </motion.div>

      {/* Mobile Circular Stage Node */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0, scale: 0.6 }}
        animate={revealed ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.6 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className={`absolute top-5 left-0 z-10 flex h-10 w-10 items-center justify-center rounded-full border-2 bg-[#040505] font-eyebrow text-xs font-bold tabular-nums md:hidden ${
          isHighlight
            ? 'border-[#41D54B] text-[#41D54B]'
            : 'border-[#F59E0B] text-[#FFFFFF]'
        }`}
      >
        {item.phaseNumber}
      </motion.div>

      {/* Scroll-Revealed Transparent Timeline Stage Card (No address/location in each stage) */}
      <motion.div
        initial={{ opacity: 0, y: 34, x: isLeftCard ? -18 : 18, scale: 0.97 }}
        animate={
          revealed
            ? { opacity: 1, y: 0, x: 0, scale: 1 }
            : { opacity: 0, y: 34, x: isLeftCard ? -18 : 18, scale: 0.97 }
        }
        transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
        className={`${
          isLeftCard ? 'md:col-span-5 md:col-start-1' : 'md:col-span-5 md:col-start-8'
        }`}
      >
        <article
          className={`group rounded-lg border bg-[#070909]/84 p-5 transition-all duration-300 ${
            isHighlight
              ? 'border-[#41D54B]/45 shadow-[0_12px_36px_rgba(0,0,0,0.55)] hover:border-[#41D54B]'
              : 'border-[#B07D37]/34 shadow-[0_12px_32px_rgba(0,0,0,0.5)] hover:border-[#07C894]/70'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-eyebrow text-xs font-bold tracking-[0.16em] text-[#F59E0B] uppercase">
              STAGE {item.phaseNumber}
            </span>
            <span className="font-eyebrow text-xs font-semibold tracking-[0.06em] tabular-nums text-[#07C894]">
              {item.timeLabel}
            </span>
          </div>

          <div className="mt-2 flex items-baseline justify-between gap-3">
            <h4 className="font-heading text-2xl font-bold tracking-[0.03em] text-[#FFFFFF] uppercase sm:text-[26px]">
              {item.title}
            </h4>
            <span className="font-eyebrow shrink-0 text-[11px] font-semibold uppercase text-[#D8A74A] sm:text-xs">
              {item.duration}
            </span>
          </div>

          <p className="mt-2 font-sans text-[15px] leading-relaxed text-[#DBD8CC]/88 sm:text-base">
            {item.description}
          </p>

          {item.highlights.length > 0 && (
            <ul className="mt-3 space-y-1.5 border-t border-[#71826A]/20 pt-2.5">
              {item.highlights.map((pt) => (
                <li
                  key={pt}
                  className="flex items-start gap-2 font-sans text-xs leading-relaxed text-[#DBD8CC]/80 sm:text-[13px]"
                >
                  <span aria-hidden="true" className="text-[#41D54B]">
                    ›
                  </span>
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          )}
        </article>
      </motion.div>
    </li>
  );
};

export const EventTimelineSection: React.FC<EventTimelineSectionProps> = ({
  events,
  eventConfig,
}) => {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const timelineWrapRef = useRef<HTMLDivElement | null>(null);
  const scrollContainerRef = useOverlayScrollContainer();

  useEffect(() => {
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const { scrollYProgress } = useScroll({
    container: scrollContainerRef ?? undefined,
    target: timelineWrapRef,
    offset: ['start 72%', 'end 88%'],
  });
  const curvedPathProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    restDelta: 0.001,
  });

  // Pure 8-Hour Competition Timer (NO DAYS tile), starting automatically at 9:00 AM on 14 December 2026
  const countdown = useMemo(() => {
    if (nowMs < COMPETITION_START_MS) {
      return {
        heading: '8-HOUR COMPETITION TIMER · STARTS 9:00 AM, 14 DEC 2026',
        hours: '08',
        minutes: '00',
        seconds: '00',
        subline: 'Countdown begins live at 9:00 AM on 14 December 2026 (9:00 AM – 5:00 PM)',
        progressPct: 0,
      };
    }

    if (nowMs <= COMPETITION_END_MS) {
      const remSec = Math.max(0, Math.floor((COMPETITION_END_MS - nowMs) / 1000));
      const hrs = Math.floor(remSec / 3600);
      const mins = Math.floor((remSec % 3600) / 60);
      const secs = remSec % 60;
      const elapsedPct = ((EIGHT_HOURS_MS - remSec * 1000) / EIGHT_HOURS_MS) * 100;
      return {
        heading: '8-HOUR COMPETITION SPRINT · LIVE',
        hours: String(hrs).padStart(2, '0'),
        minutes: String(mins).padStart(2, '0'),
        seconds: String(secs).padStart(2, '0'),
        subline: '9:00 AM – 5:00 PM Competition Window · 14 December 2026',
        progressPct: Math.min(100, Math.max(0, elapsedPct)),
      };
    }

    return {
      heading: '8-HOUR COMPETITION SPRINT · COMPLETE',
      hours: '00',
      minutes: '00',
      seconds: '00',
      subline: 'Proceed to Valedictory and Prize Distribution (5:45 – 6:30 PM)',
      progressPct: 100,
    };
  }, [nowMs]);

  // Build continuous glowing SVG cubic Bézier S-curve path connecting all 16 stages
  const curveSvgData = useMemo(() => {
    const count = events.length;
    if (count === 0) return { pathD: '', height: 200 };
    const rowH = 220;
    const topPad = 110;
    const totalH = Math.max(260, (count - 1) * rowH + topPad * 2);
    const points = events.map((_, i) => ({
      x: CURVE_X_OFFSETS[i % CURVE_X_OFFSETS.length],
      y: topPad + i * rowH,
    }));

    let d = `M ${points[0].x} ${Math.max(12, points[0].y - 78)} L ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i];
      const p1 = points[i + 1];
      const midY = (p0.y + p1.y) / 2;
      d += ` C ${p0.x} ${midY}, ${p1.x} ${midY}, ${p1.x} ${p1.y}`;
    }
    const last = points[points.length - 1];
    d += ` L ${last.x} ${Math.min(totalH - 12, last.y + 78)}`;

    return { pathD: d, height: totalH };
  }, [events]);

  return (
    <div className="space-y-12">
      {/* MONUMENTAL EDITORIAL HEADER */}
      <div className="mx-auto max-w-4xl text-center">
        <p className="font-eyebrow text-xs font-bold tracking-[0.22em] text-[#D8A74A] uppercase sm:text-sm">
          EVENT SCHEDULE
        </p>
        <h2 className="font-display mt-2 text-5xl tracking-[0.04em] text-[#FFFFFF] uppercase [text-shadow:0_0_28px_rgba(65,213,75,0.38)] sm:text-6xl lg:text-[72px]">
          THE ROAD TO DOOMSDAY.
        </h2>
        <div className="font-eyebrow mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs font-semibold text-[#DBD8CC]/88 sm:text-[13px]">
          <span className="inline-flex items-center gap-1.5 text-[#07C894]">
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            14 December 2026
          </span>
          <span aria-hidden="true" className="text-[#71826A]">
            ·
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-[#41D54B]" aria-hidden="true" />
            8-Hour Sprint (9:00 AM – 5:00 PM)
          </span>
          <span aria-hidden="true" className="text-[#71826A]">
            ·
          </span>
          <span className="text-[#DBD8CC]/75">{eventConfig.venueDisplay}</span>
        </div>
      </div>

      {/* 8-HOUR SPLIT-FLAP TIMER (HOURS / MINUTES / SECONDS — NO DAYS) */}
      <motion.section
        aria-label="8-Hour Competition Timer"
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="mx-auto max-w-2xl rounded-xl border border-[#B07D37]/30 bg-[#070909]/84 px-4 py-6 text-center shadow-[0_20px_54px_rgba(0,0,0,0.75)] sm:px-8 sm:py-7"
      >
        <p className="font-eyebrow text-xs font-bold tracking-[0.18em] text-[#F2F0E8] uppercase sm:text-sm">
          {countdown.heading}
        </p>

        <div className="mt-5 flex items-center justify-center gap-4 sm:gap-7 md:gap-9">
          <SplitFlapTile value={countdown.hours} label="HOURS" />
          <SplitFlapTile value={countdown.minutes} label="MINUTES" />
          <SplitFlapTile value={countdown.seconds} label="SECONDS" />
        </div>

        <p className="mt-5 font-sans text-sm text-[#DBD8CC]/80 sm:text-[15px]">
          {countdown.subline}
        </p>

        {countdown.progressPct > 0 && (
          <div className="mx-auto mt-3.5 h-1 max-w-md overflow-hidden rounded-full bg-[#152416]">
            <div
              className="h-full bg-gradient-to-r from-[#D8A74A] via-[#41D54B] to-[#07C894] transition-all duration-700"
              style={{ width: `${countdown.progressPct}%` }}
            />
          </div>
        )}
      </motion.section>

      {/* SCROLL-DRAWN CURVED S-WAVE TIMELINE WITH SCROLL-ANIMATED STAGES */}
      <div ref={timelineWrapRef} className="relative mx-auto max-w-[1080px]">
        {/* Continuous Luminous S-Wave SVG Spine drawing progressively with scroll */}
        <svg
          aria-hidden="true"
          viewBox={`0 0 200 ${curveSvgData.height}`}
          preserveAspectRatio="none"
          className="pointer-events-none absolute top-0 left-1/2 hidden h-full w-[220px] -translate-x-1/2 md:block"
        >
          <defs>
            <linearGradient id="doomsdayCurveGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#F59E0B" />
              <stop offset="35%" stopColor="#B07D37" />
              <stop offset="68%" stopColor="#41D54B" />
              <stop offset="100%" stopColor="#07C894" />
            </linearGradient>
            <filter id="doomsdayCurveGlow" x="-30%" y="-5%" width="160%" height="110%">
              <feGaussianBlur stdDeviation="4.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Subtle faint guide rail */}
          <path
            d={curveSvgData.pathD}
            fill="none"
            stroke="rgba(176,125,55,0.12)"
            strokeWidth="3"
            strokeLinecap="round"
          />

          {/* Scroll-drawn luminous outer aura */}
          <motion.path
            d={curveSvgData.pathD}
            fill="none"
            stroke="rgba(176,125,55,0.24)"
            strokeWidth="12"
            strokeLinecap="round"
            style={{ pathLength: curvedPathProgress }}
          />

          {/* Scroll-drawn radiant primary S-curve */}
          <motion.path
            d={curveSvgData.pathD}
            fill="none"
            stroke="url(#doomsdayCurveGrad)"
            strokeWidth="3.2"
            strokeLinecap="round"
            filter="url(#doomsdayCurveGlow)"
            style={{ pathLength: curvedPathProgress }}
          />
        </svg>

        {/* Mobile scroll-drawn vertical glowing spine */}
        <motion.span
          aria-hidden="true"
          style={{ scaleY: curvedPathProgress, transformOrigin: 'top center' }}
          className="pointer-events-none absolute top-4 bottom-4 left-[19px] w-[2px] bg-gradient-to-b from-[#F59E0B] via-[#41D54B] to-[#07C894] md:hidden"
        />

        <ol className="relative space-y-6 md:space-y-0">
          {events.map((item, idx) => (
            <TimelineStageRow
              key={item.id}
              item={item}
              index={idx}
              scrollContainerRef={scrollContainerRef}
            />
          ))}
        </ol>
      </div>

      {/* OFFICIAL "BEFORE YOU COME" CHECKLIST */}
      <div className="pt-4">
        <div className="rounded-xl border border-[#20C76A]/30 bg-[#070909]/84 p-6">
          <div className="flex items-center gap-2 text-[#52FF91]">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span className="font-eyebrow text-xs font-bold tracking-[0.2em] uppercase sm:text-[13px]">
              BEFORE YOU COME
            </span>
          </div>
          <ul className="mt-4 grid grid-cols-1 gap-4 font-sans text-[15px] leading-relaxed text-[#DBD8CC]/88 sm:text-base md:grid-cols-3">
            <li className="flex items-start gap-2">
              <span className="font-eyebrow text-xs font-bold text-[#20C76A]">01.</span>
              <span>Carry your valid college ID card for 8:00 AM registration &amp; check-in.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-eyebrow text-xs font-bold text-[#20C76A]">02.</span>
              <span>Arrive with a working prototype prepared for Mentoring Round 1 at 10:00 AM.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-eyebrow text-xs font-bold text-[#20C76A]">03.</span>
              <span>Venue: AICTE IDEA Lab, P.E.S. College of Engineering, Mandya · 14 Dec 2026.</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};
