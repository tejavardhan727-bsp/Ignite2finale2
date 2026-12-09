import React, { useState } from 'react';
import { Mail, MapPin, Phone, Radio, Send, Shield } from 'lucide-react';
import type { LiaisonRequestLog, ParticipantTeam, VolunteerProfile } from '../../types/portal';

interface AssignedVolunteersSectionProps {
  team: ParticipantTeam | null;
  volunteer: VolunteerProfile | null;
  requestLogs: LiaisonRequestLog[];
  onLogRequest: (topic: string, note: string) => void;
}

export const AssignedVolunteersSection: React.FC<AssignedVolunteersSectionProps> = ({
  team,
  volunteer,
  requestLogs,
  onLogRequest,
}) => {
  const [topic, setTopic] = useState('Technical / AV Support');
  const [note, setNote] = useState('');

  if (!team || !volunteer) {
    return (
      <div className="rounded-xl border border-white/[0.08] bg-[#070909]/84 px-6 py-14 text-center backdrop-blur-[2px]">
        <Shield className="mx-auto h-8 w-8 text-emerald-400/60" aria-hidden="true" />
        <h3 className="mt-3 font-heading text-2xl font-semibold text-[#F2F7F4] uppercase">
          No Volunteer Liaison Assigned Yet
        </h3>
        <p className="mx-auto mt-1.5 max-w-md font-sans text-base text-[#8E9E95]">
          Load a finalist team profile to view your dedicated IGNITE 2.0 floor coordinator,
          volunteer station pod, and contact instructions.
        </p>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = note.trim();
    if (!trimmed) return;
    onLogRequest(topic, trimmed);
    setNote('');
  };

  return (
    <div className="space-y-9">
      {/* Main Volunteer Profile Split */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Portrait & Identity Card */}
        <div className="rounded-xl border border-white/[0.08] bg-[#070909]/84 p-6 backdrop-blur-[2px] lg:col-span-5">
          {/* Architectural Liaison Portrait Frame */}
          <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-lg border border-white/[0.08] bg-[#070909]/86">
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 50% 34%, rgba(16, 185, 129, 0.16) 0%, rgba(6, 78, 59, 0.06) 44%, rgba(6, 8, 7, 0.48) 85%)',
              }}
            />
            <svg
              viewBox="0 0 280 210"
              className="relative z-10 h-full w-full"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <circle
                cx="140"
                cy="102"
                r="58"
                stroke="rgba(52, 211, 153, 0.22)"
                strokeWidth="1"
              />
              <circle
                cx="140"
                cy="84"
                r="19"
                fill="rgba(16, 185, 129, 0.09)"
                stroke="rgba(110, 231, 183, 0.7)"
                strokeWidth="1.3"
              />
              <path
                d="M104 146 C104 123, 118 112, 140 112 C162 112, 176 123, 176 146"
                fill="rgba(16, 185, 129, 0.07)"
                stroke="rgba(110, 231, 183, 0.7)"
                strokeWidth="1.3"
                strokeLinecap="round"
              />
            </svg>
            <div className="font-eyebrow absolute bottom-3 left-4 right-4 flex items-center justify-between text-[11px] font-semibold tracking-wider text-[#90A298] uppercase">
              <span>{volunteer.volunteerId}</span>
              <span>DEDICATED LIAISON</span>
            </div>
          </div>

          <div className="mt-5 space-y-4">
            <div>
              <div className="font-eyebrow text-xs font-bold tracking-[0.14em] text-emerald-300 uppercase">
                {volunteer.supportCategory}
              </div>
              <h3 className="font-heading mt-1 text-2xl font-semibold text-[#F6FAF8] uppercase sm:text-[26px]">
                {volunteer.name}
              </h3>
              <div className="mt-1 font-sans text-sm text-[#8D9D94]">
                Assigned Team: <span className="font-semibold text-[#DCE6E0]">{team.teamName}</span> ({team.teamId})
              </div>
            </div>

            <div className="space-y-2.5 border-t border-white/[0.08] pt-4 text-xs text-[#C1CEC7]">
              <div className="font-eyebrow flex items-center gap-2.5 font-semibold tabular-nums">
                <Phone className="h-3.5 w-3.5 shrink-0 text-emerald-400/80" aria-hidden="true" />
                <span>{volunteer.contactPhone}</span>
              </div>
              <div className="font-eyebrow flex items-center gap-2.5 font-semibold">
                <Mail className="h-3.5 w-3.5 shrink-0 text-emerald-400/80" aria-hidden="true" />
                <span className="truncate">{volunteer.contactEmail}</span>
              </div>
              <div className="flex items-center gap-2.5 font-sans text-sm">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-emerald-400/80" aria-hidden="true" />
                <span>{volunteer.stationLocation}</span>
              </div>
              <div className="flex items-center gap-2.5 font-sans text-sm text-[#92A39A]">
                <Radio className="h-3.5 w-3.5 shrink-0 text-emerald-400/80" aria-hidden="true" />
                <span>{volunteer.radioChannel}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Responsibilities, Contact Protocol & Assistance Note */}
        <div className="space-y-7 lg:col-span-7">
          <div className="space-y-3">
            <h3 className="font-heading text-2xl font-semibold text-[#F4F8F6] uppercase sm:text-3xl">
              Support Scope &amp; Responsibilities
            </h3>
            <ul className="space-y-2.5 font-sans text-base text-[#B4C2BA]">
              {volunteer.responsibilities.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span aria-hidden="true" className="mt-0.5 text-emerald-400">
                    –
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3 border-t border-white/[0.08] pt-6">
            <h3 className="font-heading text-2xl font-semibold text-[#F4F8F6] uppercase sm:text-3xl">
              Instructions for Contacting Your Volunteer
            </h3>
            <ol className="space-y-2.5 font-sans text-base text-[#AAB8B0]">
              {volunteer.contactInstructions.map((step, i) => (
                <li key={step} className="flex items-start gap-3">
                  <span className="font-eyebrow mt-1 text-xs font-bold tabular-nums text-emerald-300">
                    0{i + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* Local Demo Liaison Dispatch Request */}
          <div className="border-t border-white/[0.08] pt-6">
            <h4 className="font-heading text-xl font-semibold text-[#F4F8F6] uppercase sm:text-2xl">
              Log a Liaison Request Note (Local Demo)
            </h4>
            <p className="mt-1 font-sans text-sm text-[#85958C]">
              Draft a quick bay support note for your volunteer coordinator. Requests are saved
              locally in this session.
            </p>

            <form onSubmit={handleSubmit} className="mt-4 space-y-3">
              <div className="flex flex-col gap-3 sm:flex-row">
                <select
                  aria-label="Assistance category"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="rounded-lg border border-white/[0.1] bg-[#070909]/88 px-3 py-2 font-sans text-sm text-[#E8F1EC] focus:border-emerald-400/50 focus:outline-none sm:w-56"
                >
                  <option value="Technical / AV Support">Technical / AV Support</option>
                  <option value="Stage Escort Check-In">Stage Escort Check-In</option>
                  <option value="Power / Hardware Bay">Power / Hardware Bay</option>
                  <option value="Hospitality / Logistics">Hospitality / Logistics</option>
                </select>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Describe what your team needs at your bay..."
                  className="flex-1 rounded-lg border border-white/[0.1] bg-[#070909]/88 px-3.5 py-2 font-sans text-sm text-[#F2F7F4] placeholder-[#6B7B73] focus:border-emerald-400/50 focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-emerald-500 px-5 py-2.5 font-sans text-[13px] font-semibold text-[#04120C] whitespace-nowrap transition-colors hover:bg-emerald-400 sm:text-sm"
                >
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  Log Note
                </button>
              </div>
            </form>

            {requestLogs.length === 0 ? (
              <div className="mt-4 rounded-lg border border-white/[0.06] bg-[#070909]/84 px-4 py-3 font-sans text-sm text-[#7C8C84] backdrop-blur-[2px]">
                No liaison requests logged yet for {team.teamId}.
              </div>
            ) : (
              <ul className="mt-4 divide-y divide-white/[0.07] rounded-lg border border-white/[0.08] bg-[#070909]/84 backdrop-blur-[2px]">
                {requestLogs.map((log) => (
                  <li
                    key={log.id}
                    className="flex flex-col justify-between gap-1 px-4 py-3 sm:flex-row sm:items-center"
                  >
                    <div className="font-sans text-sm text-[#DCE6E0]">
                      <span className="font-semibold text-emerald-300">{log.topic}</span>
                      <span aria-hidden="true" className="mx-2 text-white/20">
                        ·
                      </span>
                      <span>{log.note}</span>
                    </div>
                    <span className="font-eyebrow shrink-0 text-[11px] font-semibold tabular-nums text-[#7C8C84]">
                      {log.createdAt}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
