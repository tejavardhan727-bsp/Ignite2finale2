import React from 'react';
import { BookOpen, Clock, Hash, MapPin, Mic } from 'lucide-react';
import type { ParticipantTeam, PitchingSlot } from '../../types/portal';

interface PitchingSlotsSectionProps {
  team: ParticipantTeam | null;
  slots: PitchingSlot[];
}

const PITCHING_INSTRUCTIONS = [
  'Total presentation duration is strictly 5 min for your live pitch and working prototype demo, followed by Jury Q&A.',
  'A warning chime sounds at the 4-minute mark during presentation; microphones conclude promptly at 5 min.',
  'All team members must report to the Stage Left Holding Wing at least 15 minutes before their assigned reporting call.',
  'Demonstrate your working prototype live first—keep slides crisp covering problem, architecture, validation, and impact.',
  'Submit an offline PDF/PPTX copy of your pitch deck at the Stage Alpha Console before 3:15 PM to avoid HDMI delays.',
];

export const PitchingSlotsSection: React.FC<PitchingSlotsSectionProps> = ({
  team,
  slots,
}) => {
  const assignedSlot = slots.find((s) => s.status === 'Assigned');

  if (!team || !assignedSlot) {
    return (
      <div className="rounded-xl border border-[#3F5781]/50 bg-[#000000]/85 px-6 py-14 text-center backdrop-blur-[2px]">
        <Mic className="mx-auto h-8 w-8 text-[#00F0FF]/70" aria-hidden="true" />
        <h3 className="mt-3 font-heading text-2xl font-semibold text-[#FFFFFF] uppercase">
          Pitching Slot Not Assigned Yet
        </h3>
        <p className="mx-auto mt-1.5 max-w-md font-sans text-base text-[#DEFFFE]/75">
          Pitching time, slot number, venue, and stage guidelines will appear here once assigned.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Core Pitching Details: Slot Number, Pitching Time, Venue, Reporting Call, Duration */}
      <div className="rounded-xl border border-[#00F0FF]/55 bg-[#000000]/86 p-6 shadow-[0_18px_46px_rgba(0,240,255,0.18)] backdrop-blur-[2px] sm:p-8">
        <div className="flex flex-col justify-between gap-6 border-b border-[#3F5781]/45 pb-6 lg:flex-row lg:items-center">
          <div className="space-y-2">
            <div className="font-eyebrow text-xs font-bold tracking-[0.18em] text-[#00F0FF] uppercase">
              Slot Number · {assignedSlot.slotCode}
            </div>
            <h2 className="font-display text-4xl tracking-wide text-[#FFFFFF] uppercase [text-shadow:0_0_22px_rgba(0,240,255,0.4)] sm:text-5xl lg:text-[60px]">
              {assignedSlot.teamLabel}
            </h2>
          </div>

          <div className="shrink-0 rounded-lg border border-[#44CCFF]/50 bg-[#1A7FBF]/15 px-5 py-4">
            <div className="font-eyebrow text-xs font-semibold tracking-wider text-[#44CCFF] uppercase">
              Reporting Call
            </div>
            <div className="font-hero mt-1 text-2xl tabular-nums text-[#FFFFFF] sm:text-3xl">
              {assignedSlot.reportingTime}
            </div>
          </div>
        </div>

        <dl className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1.5">
            <dt className="font-eyebrow flex items-center gap-2 text-xs font-semibold tracking-wider text-[#44CCFF] uppercase">
              <Hash className="h-3.5 w-3.5 text-[#00F0FF]" aria-hidden="true" />
              Slot Number
            </dt>
            <dd className="font-hero text-3xl tabular-nums text-[#FFFFFF]">
              #{String(assignedSlot.sequenceNumber).padStart(2, '0')} ({assignedSlot.slotCode})
            </dd>
          </div>

          <div className="space-y-1.5">
            <dt className="font-eyebrow flex items-center gap-2 text-xs font-semibold tracking-wider text-[#44CCFF] uppercase">
              <Clock className="h-3.5 w-3.5 text-[#00F0FF]" aria-hidden="true" />
              Pitching Time
            </dt>
            <dd className="font-hero text-3xl tabular-nums text-[#00F0FF]">
              {assignedSlot.reportingTime}
            </dd>
          </div>

          <div className="space-y-1.5">
            <dt className="font-eyebrow flex items-center gap-2 text-xs font-semibold tracking-wider text-[#44CCFF] uppercase">
              <Clock className="h-3.5 w-3.5 text-[#00F0FF]" aria-hidden="true" />
              Duration
            </dt>
            <dd className="font-hero text-3xl tabular-nums text-[#FFFFFF]">
              5 min
            </dd>
          </div>

          <div className="space-y-1.5">
            <dt className="font-eyebrow flex items-center gap-2 text-xs font-semibold tracking-wider text-[#44CCFF] uppercase">
              <MapPin className="h-3.5 w-3.5 text-[#00F0FF]" aria-hidden="true" />
              Venue
            </dt>
            <dd className="font-sans text-base font-semibold text-[#DEFFFE]">
              {assignedSlot.venue}
            </dd>
            <p className="font-sans text-xs text-[#44CCFF]/85">
              {assignedSlot.stageWing}
            </p>
          </div>
        </dl>
      </div>

      {/* Pitching Guidelines */}
      <div className="rounded-xl border border-[#1A7FBF]/50 bg-[#000000]/86 p-6 backdrop-blur-[2px]">
        <div className="flex items-center gap-2 text-[#00F0FF]">
          <BookOpen className="h-4 w-4" aria-hidden="true" />
          <span className="font-eyebrow text-xs font-bold tracking-[0.18em] uppercase sm:text-[13px]">
            Pitching Guidelines
          </span>
        </div>
        <ol className="mt-4 grid grid-cols-1 gap-4 font-sans text-sm leading-relaxed text-[#DEFFFE]/90 md:grid-cols-2">
          {PITCHING_INSTRUCTIONS.map((rule, idx) => (
            <li key={rule} className="flex items-start gap-3">
              <span className="font-eyebrow mt-0.5 text-xs font-bold tabular-nums text-[#00F0FF]">
                0{idx + 1}
              </span>
              <span>{rule}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
};
