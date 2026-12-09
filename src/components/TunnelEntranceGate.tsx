import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { RotateCcw } from 'lucide-react';
import { ComicGlitchText } from './ui/comic-glitch-text';
import { AudioHeadphonesButton } from './BackgroundAudio';

interface TunnelEntranceGateProps {
  isOpen: boolean;
  isReady: boolean;
  onEnter: () => void;
  onReplayIntro?: () => void;
  audioActive?: boolean;
  onToggleAudio?: () => void;
}

export const TunnelEntranceGate: React.FC<TunnelEntranceGateProps> = ({
  isOpen,
  isReady,
  onEnter,
  onReplayIntro,
  audioActive = false,
  onToggleAudio,
}) => {
  const [declined, setDeclined] = useState(false);

  return (
    <AnimatePresence>
      {!isOpen && (
        <div
          className="fixed inset-0 z-40 overflow-hidden"
          style={{ perspective: '1600px' }}
        >
          {/* Smoothly lifting dark architectural paper cover sealing the front of the tunnel */}
          <motion.section
            aria-label="Tunnel Entrance"
            initial={{ y: '0%', rotateX: 0, scale: 1, opacity: 1 }}
            exit={{
              y: '-108%',
              rotateX: 14,
              scale: 0.97,
              opacity: 0,
              transition: {
                duration: 1.15,
                ease: [0.22, 1, 0.36, 1],
              },
            }}
            style={{ transformOrigin: 'top center' }}
            className="relative flex h-full w-full flex-col items-center justify-center bg-[#06130D] px-6 text-[#DBD8CC] shadow-[0_40px_120px_rgba(0,0,0,0.95)]"
          >
            {/* Unified Responsive Top Bar: Brand Lockup + Sound + Replay Intro (prevents mobile overlap) */}
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={isReady ? { opacity: 1, y: 0 } : { opacity: 0, y: -10 }}
              transition={{ duration: 0.65, delay: isReady ? 0.35 : 0 }}
              className="fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-2 px-3 py-3 sm:px-8 sm:py-5"
            >
              <div className="pointer-events-none flex min-w-0 shrink items-center gap-2">
                <img
                  src="/assets/cutouts/ignite_logo.png"
                  alt="Ig 2.0"
                  draggable={false}
                  className="h-6 w-auto shrink-0 drop-shadow-[0_0_16px_rgba(32,199,106,0.35)] sm:h-8"
                />
                <span className="h-4 w-px shrink-0 bg-[#DBD8CC]/35 sm:h-5" aria-hidden="true" />
                <span className="truncate font-hero text-sm tracking-[0.14em] text-[#DBD8CC] uppercase sm:text-lg sm:tracking-[0.16em]">
                  IGNITE <span className="text-[#20C76A]">2.0</span>
                </span>
              </div>

              <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
                {onToggleAudio && (
                  <AudioHeadphonesButton active={audioActive} onToggle={onToggleAudio} />
                )}

                {onReplayIntro && (
                  <button
                    type="button"
                    onClick={onReplayIntro}
                    aria-label="Replay Intro Video"
                    className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-sm border border-[#DBD8CC]/30 bg-[#06130D]/85 px-2.5 font-sans text-[11px] font-semibold tracking-[0.12em] text-[#DBD8CC]/90 uppercase whitespace-nowrap transition-colors hover:border-[#20C76A] hover:text-[#52FF91] sm:h-9 sm:gap-1.5 sm:px-3.5 sm:text-[13px]"
                  >
                    <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="sm:hidden">REPLAY</span>
                    <span className="hidden sm:inline">REPLAY INTRO</span>
                  </button>
                )}
              </div>
            </motion.div>

            {/* Subtle matte dark paper fiber grain */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-[0.045]"
              style={{
                backgroundImage:
                  'radial-gradient(rgba(167,199,178,0.55) 0.6px, transparent 0.6px), radial-gradient(rgba(18,61,39,0.45) 0.6px, #06130D 0.6px)',
                backgroundSize: '26px 26px',
                backgroundPosition: '0 0, 13px 13px',
              }}
            />

            {/* Doom Green + Metallic Black Radial Aura */}
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0, scale: 0.78 }}
              animate={
                isReady
                  ? { opacity: [0, 1, 0.85], scale: [0.78, 1.08, 1] }
                  : { opacity: 0, scale: 0.78 }
              }
              transition={{ duration: 1.55, times: [0, 0.45, 1], ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(ellipse 68% 58% at 50% 50%, rgba(32, 199, 106, 0.20) 0%, rgba(11, 36, 24, 0.48) 38%, rgba(6, 19, 13, 0.96) 80%)',
              }}
            />

            {/* Expanding Doomsday Energy Horizon Beam */}
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0, scaleX: 0 }}
              animate={
                isReady
                  ? { opacity: [0, 0.95, 0], scaleX: [0.05, 1, 1.15] }
                  : { opacity: 0, scaleX: 0 }
              }
              transition={{ duration: 1.05, times: [0, 0.38, 1], ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-none absolute inset-x-10 top-1/2 z-10 h-px -translate-y-1/2"
              style={{
                background:
                  'linear-gradient(90deg, transparent 0%, rgba(167,199,178,0.55) 18%, rgba(32,199,106,0.92) 38%, rgba(82,255,145,1) 50%, rgba(32,199,106,0.92) 62%, rgba(167,199,178,0.55) 82%, transparent 100%)',
                boxShadow: '0 0 26px 4px rgba(32, 199, 106, 0.55)',
              }}
            />

            {/* Delicate architectural outer paper border */}
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0, scale: 0.97 }}
              animate={isReady ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.95, delay: isReady ? 0.18 : 0, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-none absolute inset-5 border border-[#123D27]/60 sm:inset-8"
            />

            {/* Balanced Avengers Corner Cutouts */}
            <motion.div
              aria-hidden="true"
              initial={{ y: -120, opacity: 0 }}
              animate={
                isReady
                  ? { y: 0, opacity: 0.92, rotate: [-3, 3, -3] }
                  : { y: -120, opacity: 0 }
              }
              transition={{
                y: { duration: 1.05, delay: isReady ? 0.65 : 0, ease: [0.22, 1, 0.36, 1] },
                opacity: { duration: 0.6, delay: isReady ? 0.65 : 0 },
                rotate: { duration: 4.8, repeat: Infinity, ease: 'easeInOut', delay: 1.05 },
              }}
              style={{ transformOrigin: 'top center' }}
              className="pointer-events-none fixed top-0 left-36 z-20 hidden sm:left-48 sm:block"
            >
              <img
                src="/assets/cutouts/spiderman_hanging.png"
                alt=""
                draggable={false}
                className="h-28 w-auto drop-shadow-[0_12px_20px_rgba(0,0,0,0.85)] md:h-34"
              />
            </motion.div>

            <motion.div
              aria-hidden="true"
              initial={{ y: 60, opacity: 0 }}
              animate={
                isReady
                  ? { y: [0, -4, 0], opacity: 0.92 }
                  : { y: 60, opacity: 0 }
              }
              transition={{
                opacity: { duration: 0.75, delay: isReady ? 0.8 : 0 },
                y: { duration: 4.0, repeat: Infinity, ease: 'easeInOut', delay: 0.8 },
              }}
              className="pointer-events-none fixed bottom-3 left-4 z-20 sm:bottom-6 sm:left-10"
            >
              <img
                src="/assets/cutouts/doom_crossed.png"
                alt=""
                draggable={false}
                className="h-24 w-auto drop-shadow-[0_10px_24px_rgba(32,199,106,0.25)] sm:h-32"
              />
            </motion.div>

            <motion.div
              aria-hidden="true"
              initial={{ x: 70, opacity: 0 }}
              animate={
                isReady
                  ? { x: [0, -3, 0], opacity: 0.9 }
                  : { x: 70, opacity: 0 }
              }
              transition={{
                opacity: { duration: 0.75, delay: isReady ? 0.95 : 0 },
                x: { duration: 4.6, repeat: Infinity, ease: 'easeInOut', delay: 0.95 },
              }}
              className="pointer-events-none fixed right-0 bottom-8 z-20 sm:bottom-14"
            >
              <img
                src="/assets/cutouts/loki_peeking.png"
                alt=""
                draggable={false}
                className="h-22 w-auto drop-shadow-[0_10px_22px_rgba(0,0,0,0.85)] sm:h-28"
              />
            </motion.div>

            {/* Bottom lip accent */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#20C76A]/65 to-transparent"
            />

            <motion.div
              initial={{ opacity: 0, scale: 1.045, filter: 'blur(8px)' }}
              animate={
                isReady
                  ? { opacity: 1, scale: 1, filter: 'blur(0px)' }
                  : { opacity: 0, scale: 1.045, filter: 'blur(8px)' }
              }
              transition={{ duration: 0.95, delay: isReady ? 0.12 : 0, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-20 flex w-full max-w-5xl flex-col items-center justify-center text-center"
            >
              {/* Top monumental comic glitch animated headline (Anton Hero Scale) */}
              <h1 className="font-hero text-[clamp(3.25rem,9.6vw,8.4rem)] leading-[0.95] font-normal tracking-[0.04em] text-[#F4F7F5] uppercase select-none [text-shadow:0_0_42px_rgba(32,199,106,0.22)]">
                <ComicGlitchText active={isReady} delay={0.18}>
                  ARE YOU READY
                </ComicGlitchText>
              </h1>

              {/* Central interactive choice row (YES — Crest — NO) */}
              <div className="my-10 flex min-h-[76px] w-full items-center justify-center sm:my-14">
                <AnimatePresence mode="wait">
                  {!declined ? (
                    <motion.div
                      key="choice-row"
                      initial={{ opacity: 0, y: 18, scale: 0.96 }}
                      animate={
                        isReady
                          ? { opacity: 1, y: 0, scale: 1 }
                          : { opacity: 0, y: 18, scale: 0.96 }
                      }
                      exit={{ opacity: 0, y: -10 }}
                      transition={{
                        duration: 0.65,
                        delay: isReady ? 0.68 : 0,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="flex items-center justify-center gap-8 sm:gap-16"
                    >
                      <motion.button
                        type="button"
                        onClick={onEnter}
                        whileHover={{ y: -2, scale: 1.03 }}
                        whileTap={{ scale: 0.98 }}
                        transition={{ duration: 0.2 }}
                        className="group relative min-w-[122px] cursor-pointer border border-[#20C76A]/75 bg-[#0B2418]/75 px-8 py-3.5 font-sans text-[13px] font-semibold tracking-[0.2em] text-[#DBD8CC] uppercase shadow-[0_0_26px_rgba(32,199,106,0.22)] transition-all duration-300 hover:border-[#52FF91] hover:bg-[#20C76A] hover:text-[#06130D] hover:shadow-[0_0_36px_rgba(82,255,145,0.48)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#20C76A]/60 sm:min-w-[144px] sm:text-[15px]"
                      >
                        YES
                      </motion.button>

                      {/* Central vertical Doom Green crest */}
                      <motion.div
                        aria-hidden="true"
                        animate={{ opacity: [0.5, 1, 0.5], scale: [0.96, 1.05, 0.96] }}
                        transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
                        className="flex flex-col items-center gap-1.5"
                      >
                        <span className="h-5 w-px bg-gradient-to-b from-transparent via-[#A7C7B2] to-[#20C76A]" />
                        <span className="h-2.5 w-2.5 rotate-45 border border-[#52FF91] bg-[#0B2418] shadow-[0_0_12px_rgba(32,199,106,0.75)]" />
                        <span className="h-5 w-px bg-gradient-to-t from-transparent via-[#A7C7B2] to-[#20C76A]" />
                      </motion.div>

                      <motion.button
                        type="button"
                        onClick={() => setDeclined(true)}
                        whileHover={{ y: -2, scale: 1.03 }}
                        whileTap={{ scale: 0.98 }}
                        transition={{ duration: 0.2 }}
                        className="group relative min-w-[122px] cursor-pointer border border-[#A7C7B2]/45 bg-transparent px-8 py-3.5 font-sans text-[13px] font-semibold tracking-[0.2em] text-[#DBD8CC]/90 uppercase transition-colors duration-300 hover:border-[#20C76A] hover:bg-[#123D27]/45 hover:text-[#DBD8CC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#20C76A]/50 sm:min-w-[144px] sm:text-[15px]"
                      >
                        NO
                      </motion.button>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="declined-state"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                      className="flex flex-col items-center gap-4"
                    >
                      <p className="font-sans text-base font-medium tracking-wide text-[#A7C7B2] sm:text-lg">
                        The tunnel remains closed until you choose to proceed.
                      </p>
                      <button
                        type="button"
                        onClick={() => setDeclined(false)}
                        className="cursor-pointer border border-[#20C76A]/60 px-6 py-2.5 font-sans text-[13px] font-semibold tracking-[0.18em] text-[#DBD8CC] uppercase transition-colors hover:border-[#52FF91] hover:bg-[#20C76A] hover:text-[#06130D] sm:text-[14px]"
                      >
                        RECONSIDER
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Bottom monumental comic glitch animated headline */}
              <div
                aria-hidden="true"
                className="font-hero text-[clamp(3.25rem,9.6vw,8.4rem)] leading-[0.95] font-normal tracking-[0.04em] text-[#F4F7F5] uppercase select-none [text-shadow:0_0_48px_rgba(32,199,106,0.28)]"
              >
                <ComicGlitchText
                  active={isReady}
                  delay={0.58}
                  highlightWords={['DOOMSDAY']}
                >
                  FOR DOOMSDAY ?
                </ComicGlitchText>
              </div>
            </motion.div>
          </motion.section>
        </div>
      )}
    </AnimatePresence>
  );
};
