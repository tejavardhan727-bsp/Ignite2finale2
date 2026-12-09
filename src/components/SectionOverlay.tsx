import React, { createContext, useContext, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { ORGANISER_PARTNERS } from '../data/portalData';
import type { CorridorSectionMeta, SectionId } from '../types/portal';
import { JarvisAtomBackground } from './JarvisAtomBackground';

interface SectionOverlayProps {
  activeSection: CorridorSectionMeta | null;
  allSections: CorridorSectionMeta[];
  onClose: () => void;
  onNavigateSection: (sectionId: SectionId) => void;
  children: React.ReactNode;
}

const OverlayScrollContext = createContext<React.RefObject<HTMLDivElement | null> | null>(null);

export function useOverlayScrollContainer(): React.RefObject<HTMLDivElement | null> | null {
  return useContext(OverlayScrollContext);
}

const SECTION_CUTE_STICKER: Record<SectionId, string> = {
  'participant-details': '/assets/cutouts/doom_crossed.png',
  'event-timeline': '/assets/cutouts/loki_peeking.png',
  'assigned-volunteers': '/assets/cutouts/spiderman_hanging.png',
  'food-coupons': '/assets/cutouts/thor_peeking.png',
  'judges-panel': '/assets/cutouts/doom_glow.png',
  'pitching-slots': '/assets/cutouts/cap_peeking.png',
  'help-desk': '/assets/cutouts/ironman_peeking.png',
  announcements: '/assets/cutouts/hulk_peeking.png',
};

export const SectionOverlay: React.FC<SectionOverlayProps> = ({
  activeSection,
  onClose,
  children,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!activeSection) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [activeSection, onClose]);

  const collegePartner = ORGANISER_PARTNERS.find((p) => p.id === 'pesce-header');
  const supporterPartners = ORGANISER_PARTNERS.filter((p) => p.id !== 'pesce-header');

  return (
    <AnimatePresence>
      {activeSection && (
        <motion.div
          key="section-overlay-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          role="dialog"
          aria-modal="true"
          aria-label={activeSection.title}
          className="fixed inset-x-0 top-14 bottom-0 z-50 flex flex-col bg-[#040605] text-[#DBD8CC] sm:top-16"
        >
          {/* Two-Layer Core J.A.R.V.I.S. Atom Background */}
          <JarvisAtomBackground />

          {/* Clean Section Sub-Bar: Bebas Neue Title + X Back Button Only */}
          <div className="relative z-10 shrink-0 border-b border-[#123D27]/60 bg-[#050806]/90">
            <div className="mx-auto flex w-full max-w-[1280px] items-center justify-between gap-4 px-5 py-2.5 sm:px-8">
              <h2 className="truncate font-display text-2xl tracking-[0.06em] text-[#F5F7F5] uppercase sm:text-3xl">
                {activeSection.title}
              </h2>

              <button
                type="button"
                onClick={onClose}
                aria-label="Back"
                title="Back"
                className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center border border-[#20C76A]/50 bg-[#0B2418]/80 text-[#DBD8CC] transition-colors hover:border-[#52FF91] hover:bg-[#20C76A] hover:text-[#06130D] sm:h-9 sm:w-9"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Scrollable Content Canvas with Persistent Bottom Organisers Showcase */}
          <OverlayScrollContext.Provider value={scrollContainerRef}>
            <div ref={scrollContainerRef} className="relative z-10 flex-1 overflow-y-auto">
              <motion.div
                key={activeSection.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="mx-auto w-full max-w-[1280px] px-5 py-8 pb-16 sm:px-8 sm:py-10 sm:pb-20"
              >
                {children}

                {/* Official Organisers Footer Present in Every Explored Section (Mobile & Desktop Cohesive Plaques) */}
                <footer className="mt-14 rounded-2xl border border-white/[0.10] bg-[#070A09]/86 p-4 sm:p-7">
                  <div className="flex flex-col items-center gap-4 sm:gap-5">
                    <p className="font-eyebrow text-xs font-bold tracking-[0.2em] text-[#D8A74A] uppercase sm:text-[13px]">
                      ORGANISED &amp; SUPPORTED BY
                    </p>

                    {collegePartner && (
                      <div className="flex w-full justify-center border-b border-white/[0.08] pb-4 sm:pb-5">
                        <div
                          style={{ backgroundColor: collegePartner.cardBg }}
                          className="flex w-full max-w-[780px] items-center justify-center rounded-xl border border-white/20 px-3 py-2 shadow-[0_10px_28px_rgba(0,0,0,0.45)] sm:px-6 sm:py-3"
                        >
                          <img
                            src={collegePartner.logoSrc}
                            alt={collegePartner.name}
                            draggable={false}
                            className="h-auto max-h-14 w-full object-contain sm:max-h-20"
                          />
                        </div>
                      </div>
                    )}

                    <div className="grid w-full grid-cols-2 items-stretch gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6">
                      {supporterPartners.map((partner) => {
                        const isNeutralIic = partner.id === 'iic-pesce';
                        return (
                          <div
                            key={partner.id}
                            style={{ backgroundColor: partner.cardBg }}
                            className={`flex h-[68px] items-center justify-center rounded-xl px-3 py-2 shadow-[0_6px_20px_rgba(0,0,0,0.42)] sm:h-[78px] sm:px-3.5 sm:py-2.5 ${
                              isNeutralIic
                                ? 'border border-[#D8DFDA]'
                                : partner.id === 'ennovate'
                                  ? 'border border-[#D8A74A]/35'
                                  : 'border border-white/20'
                            }`}
                          >
                            <img
                              src={partner.logoSrc}
                              alt={partner.name}
                              draggable={false}
                              className="max-h-full max-w-full object-contain"
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </footer>
              </motion.div>

              {/* Subtle single cute Avenger Easter-egg tucked cleanly at bottom-right */}
              <img
                src={SECTION_CUTE_STICKER[activeSection.id]}
                alt=""
                aria-hidden="true"
                draggable={false}
                className="pointer-events-none fixed right-3 bottom-2 z-20 hidden h-20 w-auto opacity-85 drop-shadow-[0_8px_18px_rgba(0,0,0,0.85)] sm:block"
              />
            </div>
          </OverlayScrollContext.Provider>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
