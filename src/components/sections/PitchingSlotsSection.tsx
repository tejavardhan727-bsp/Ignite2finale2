import React, { useState } from 'react';
import { BookOpen, CheckSquare, Clock, MapPin, Mic, Square } from 'lucide-react';
import type { ParticipantTeam, PitchingSlot } from '../../types/portal';

interface PitchingSlotsSectionProps {
  team: ParticipantTeam | null;
  slots: PitchingSlot[];
  totalTeams: number;
}

const STAGE_CHECKLIST = [
  { id: 'deck', label: 'Final backup presentation (PDF/PPTX) verified at Stage AV Desk' },
  { id: 'adapters', label: 'HDMI / USB-C display output and live demo fallback tested' },
  { id: 'wing', label: 'Entire team assembled at Stage Left Holding Wing 15 min prior' },
  { id: 'roles', label: 'Speaker handoff and 3-minute Jury Q&A lead designated' },
];

const PITCHING_INSTRUCTIONS = [
  'Total slot duration is strictly 10 minutes: 7 minutes live pitch + working prototype demo, followed by 3 minutes Jury Q&A.',
  'A warning chime sounds at the 6-minute mark during presentation; microphones and timers conclude promptly at 7 minutes.',
  'All 4 team members must report to the Stage Left Holding Wing at least 15 minutes before their assigned reporting time.',
  'Demonstrate your working prototype live first—keep presentation slides crisp (problem statement, architecture, validation, and impact).',
  'Submit an offline PDF/PPTX copy of your pitch deck at the Stage Alpha Console before 3:15 PM to avoid HDMI switchover delays.',
];

export const PitchingSlotsSection: React.FC<PitchingSlotsSectionProps> = ({
  team,
  slots,
  totalTeams,
}) => {
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});

  const assignedSlot = slots.find((s) => s.status === 'Assigned');
  const previousSlot = slots.filter((s) => s.status === 'Previous').slice(-1)[0];
  const upcomingSlot = slots.find((s) => s.status === 'Upcoming');

  const toggleChecklist = (id: string) => {
    setCheckedItems((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  if (!team || !assignedSlot) {
    return (
      <div className="rounded-xl border border-white/[0.08] bg-[#070909]/84 px-6 py-14 text-center backdrop-blur-[2px]">
        <Mic className="mx-auto h-8 w-8 text-emerald-400/60" aria-hidden="true" />
        <h3 className="mt-3 font-heading text-2xl font-semibold text-[#F2F7F4] uppercase">
          Pitching Slot Not Assigned Yet
        </h3>
        <p className="mx-auto mt-1.5 max-w-md font-sans text-base text-[#8E9E95]">
          Load a finalist team profile to view your stage sequence, duration, instructions, and live
          queue indicators.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-9">
      {/* Prominent Assigned Pitching Slot Spotlight */}
      <div className="rounded-xl border border-emerald-400/40 bg-[#070909]/86 p-6 backdrop-blur-[2px] sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
          <div className="space-y-2.5">
            <div className="font-eyebrow flex flex-wrap items-center gap-2.5 text-xs font-bold tracking-[0.14em] uppercase">
              <span className="tabular-nums text-emerald-300">
                Your Assigned Pitching Slot · {assignedSlot.slotCode}
              </span>
              <span aria-hidden="true" className="text-white/25">
                ·
              </span>
              <span className="tabular-nums text-[#C8D7CF]">
                Sequence #{assignedSlot.sequenceNumber} of {totalTeams}
              </span>
            </div>

            <h2 className="font-display text-4xl tracking-wide text-[#F6FAF8] uppercase sm:text-5xl lg:text-[64px]">
              {assignedSlot.teamLabel}
            </h2>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 font-sans text-base text-[#BDD0C6]">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                {assignedSlot.venue}
              </span>
              <span aria-hidden="true" className="hidden text-white/20 sm:inline">
                ·
              </span>
              <span className="text-[#9AB0A4]">{assignedSlot.stageWing}</span>
            </div>
          </div>

          <div className="shrink-0 rounded-lg border border-emerald-400/25 bg-[#070909]/90 px-5 py-4">
            <div className="font-eyebrow text-xs font-semibold tracking-wider text-[#8AA094] uppercase">
              Reporting Call
            </div>
            <div className="font-hero mt-1 text-2xl tabular-nums text-emerald-300 sm:text-3xl">
              {assignedSlot.reportingTime}
            </div>
          </div>
        </div>

        {/* Duration & Stage Pacing Breakdown */}
        <dl className="mt-7 grid grid-cols-1 gap-5 border-t border-white/[0.09] pt-6 sm:grid-cols-3">
          <div>
            <dt className="font-eyebrow text-xs font-semibold tracking-wider text-[#899E92] uppercase">
              Presentation Duration
            </dt>
            <dd className="font-hero mt-1 text-3xl tabular-nums text-[#F4F9F6]">
              {assignedSlot.presentationDuration}
            </dd>
            <p className="mt-0.5 font-sans text-xs text-[#7E9287]">
              Strict timer countdown with 1-minute warning chime
            </p>
          </div>

          <div>
            <dt className="font-eyebrow text-xs font-semibold tracking-wider text-[#899E92] uppercase">
              Jury Q&amp;A Duration
            </dt>
            <dd className="font-hero mt-1 text-3xl tabular-nums text-[#F4F9F6]">
              {assignedSlot.qaDuration}
            </dd>
            <p className="mt-0.5 font-sans text-xs text-[#7E9287]">
              Live technical &amp; architecture questioning by panel
            </p>
          </div>

          <div>
            <dt className="font-eyebrow text-xs font-semibold tracking-wider text-[#899E92] uppercase">
              Adjacent Queue Window
            </dt>
            <dd className="mt-1 font-sans text-base font-medium text-[#E5EFE9]">
              Prev:{' '}
              <span className="font-eyebrow font-bold text-[#A6B8AE]">
                {previousSlot?.slotCode ?? '—'}
              </span>
              <span aria-hidden="true" className="mx-2 text-white/20">
                /
              </span>
              Next:{' '}
              <span className="font-eyebrow font-bold text-emerald-300">
                {upcomingSlot?.slotCode ?? '—'}
              </span>
            </dd>
            <p className="mt-1 font-sans text-xs text-[#7E9287]">
              Total Stage Window: 10 minutes per finalist team
            </p>
          </div>
        </dl>
      </div>

      {/* Pitching Instructions Panel */}
      <div className="rounded-xl border border-white/[0.08] bg-[#070909]/84 p-6 backdrop-blur-[2px]">
        <div className="flex items-center gap-2 text-emerald-300">
          <BookOpen className="h-4 w-4" aria-hidden="true" />
          <span className="font-eyebrow text-xs font-bold tracking-[0.18em] uppercase sm:text-[13px]">
            Pitching Guidelines &amp; Stage Instructions
          </span>
        </div>
        <ol className="mt-4 grid grid-cols-1 gap-3.5 font-sans text-sm leading-relaxed text-[#C2CFC8] md:grid-cols-2">
          {PITCHING_INSTRUCTIONS.map((rule, idx) => (
            <li key={rule} className="flex items-start gap-3">
              <span className="font-eyebrow mt-0.5 text-xs font-bold tabular-nums text-emerald-300">
                0{idx + 1}
              </span>
              <span>{rule}</span>
            </li>
          ))}
        </ol>
      </div>

      {/* Sequence Queue & Readiness Split */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Live Stage Sequence Queue */}
        <div className="space-y-4 lg:col-span-7">
          <div className="flex items-baseline justify-between">
            <h3 className="font-heading text-2xl font-semibold text-[#F4F8F6] uppercase sm:text-3xl">
              Stage Pitching Sequence
            </h3>
            <span className="font-eyebrow text-xs font-semibold text-[#83948B] uppercase">
              Previous · Assigned · Upcoming
            </span>
          </div>

          <div className="divide-y divide-white/[0.07] rounded-xl border border-white/[0.08] bg-[#070909]/84 backdrop-blur-[2px]">
            {slots.map((slot) => {
              const isAssigned = slot.status === 'Assigned';
              const isPrevious = slot.status === 'Previous';

              return (
                <div
                  key={slot.id}
                  className={`flex flex-col justify-between gap-2 px-5 py-4 sm:flex-row sm:items-center ${
                    isAssigned ? 'bg-emerald-500/[0.09]' : ''
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <span
                      className={`font-eyebrow shrink-0 text-xs font-bold tabular-nums ${
                        isAssigned
                          ? 'text-emerald-300'
                          : isPrevious
                            ? 'text-[#6D7C74]'
                            : 'text-[#A2B2A9]'
                      }`}
                    >
                      #{String(slot.sequenceNumber).padStart(2, '0')}
                    </span>

                    <div className="min-w-0">
                      <div
                        className={`truncate font-sans text-base font-semibold ${
                          isAssigned
                            ? 'text-[#F6FAF8]'
                            : isPrevious
                              ? 'text-[#84948B]'
                              : 'text-[#D6E2DC]'
                        }`}
                      >
                        {slot.teamLabel}
                      </div>
                      <div className="font-eyebrow mt-0.5 text-[11px] font-semibold text-[#788880]">
                        {slot.teamId} · {slot.presentationDuration} pitch + {slot.qaDuration} Q&amp;A
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-3 sm:text-right">
                    <span className="font-eyebrow inline-flex items-center gap-1 text-xs font-semibold tabular-nums text-[#9AA9A1]">
                      <Clock className="h-3 w-3" aria-hidden="true" />
                      {slot.reportingTime}
                    </span>
                    <span
                      className={`font-sans text-xs font-semibold ${
                        isAssigned
                          ? 'text-emerald-300'
                          : isPrevious
                            ? 'text-[#6F7E76]'
                            : 'text-[#A6B7AE]'
                      }`}
                    >
                      {isAssigned ? 'Your Slot' : slot.status}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Interactive Pre-Stage Readiness Checklist */}
        <div className="space-y-4 lg:col-span-5">
          <div className="flex items-baseline justify-between">
            <h3 className="font-heading text-2xl font-semibold text-[#F4F8F6] uppercase sm:text-3xl">
              Stage Readiness Checklist
            </h3>
            <span className="font-eyebrow text-xs font-bold tabular-nums text-emerald-300">
              {Object.values(checkedItems).filter(Boolean).length}/{STAGE_CHECKLIST.length} Ready
            </span>
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-[#070909]/84 p-5 backdrop-blur-[2px]">
            <div className="divide-y divide-white/[0.07]">
              {STAGE_CHECKLIST.map((item) => {
                const checked = Boolean(checkedItems[item.id]);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleChecklist(item.id)}
                    className="flex w-full items-start gap-3 py-3.5 text-left transition-colors first:pt-0 last:pb-0 hover:text-[#F6FAF8]"
                  >
                    {checked ? (
                      <CheckSquare
                        className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400"
                        aria-hidden="true"
                      />
                    ) : (
                      <Square
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#6F8077]"
                        aria-hidden="true"
                      />
                    )}
                    <span
                      className={`text-sm leading-snug ${
                        checked ? 'text-[#899990] line-through' : 'text-[#D6E2DC]'
                      }`}
                    >
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
