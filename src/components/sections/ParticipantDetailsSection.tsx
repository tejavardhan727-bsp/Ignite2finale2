import React from 'react';
import {
  ExternalLink,
  Linkedin,
  Mail,
  Phone,
  SlidersHorizontal,
} from 'lucide-react';
import type { ParticipantTeam } from '../../types/portal';

interface ParticipantDetailsSectionProps {
  team: ParticipantTeam | null;
  onOpenEditor?: () => void;
}

function formatLinkedinHandle(url: string): string {
  try {
    const parsed = new URL(url);
    return parsed.pathname.replace(/^\/+|\/+$/g, '') || 'LinkedIn Profile';
  } catch {
    return url;
  }
}

export const ParticipantDetailsSection: React.FC<ParticipantDetailsSectionProps> = ({
  team,
  onOpenEditor,
}) => {
  if (!team) {
    return (
      <div className="rounded-xl border border-[#3F5781]/50 bg-[#000000]/85 px-6 py-16 text-center backdrop-blur-[2px]">
        <h3 className="font-heading text-2xl font-semibold text-[#FFFFFF] uppercase sm:text-3xl">
          No Finalist Team Assigned Yet
        </h3>
        <p className="mx-auto mt-2 max-w-md font-sans text-base leading-relaxed text-[#DEFFFE]/75">
          Finalist team credentials will appear here once assigned by the organizing committee.
        </p>
        {onOpenEditor && (
          <button
            type="button"
            onClick={onOpenEditor}
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#00F0FF] px-5 py-2.5 font-sans text-[13px] font-semibold text-[#000000] transition-colors hover:bg-[#DEFFFE] sm:text-sm"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            Configure Team Data
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-10">
      {/* Primary Team Identity Header: Team Name, College & Track */}
      <div className="flex flex-col justify-between gap-6 border-b border-[#3F5781]/45 pb-8 lg:flex-row lg:items-end">
        <div className="space-y-3">
          <h2 className="font-display text-4xl tracking-wide text-[#FFFFFF] uppercase [text-shadow:0_0_24px_rgba(0,240,255,0.4)] sm:text-5xl lg:text-[64px]">
            {team.teamName}
          </h2>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-sans text-base text-[#DEFFFE]/90">
            <span>{team.college}</span>
            {team.track && (
              <>
                <span aria-hidden="true" className="text-[#00F0FF]/60">
                  /
                </span>
                <span className="text-[#44CCFF]">{team.track}</span>
              </>
            )}
          </div>
        </div>

        {onOpenEditor && (
          <button
            type="button"
            onClick={onOpenEditor}
            className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-[#1A7FBF]/70 bg-[#000000]/80 px-4 py-2 font-sans text-[13px] font-semibold text-[#DEFFFE] whitespace-nowrap transition-colors hover:border-[#00F0FF] hover:text-[#FFFFFF] sm:text-sm"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#00F0FF]" aria-hidden="true" />
            Edit Team Dossier
          </button>
        )}
      </div>

      {/* Problem Statement & Core Team Metadata (College + Track) */}
      <div className="space-y-6">
        <div className="space-y-4">
          <div className="font-eyebrow text-xs font-bold tracking-[0.18em] text-[#00F0FF] uppercase sm:text-[13px]">
            Problem Statement
          </div>
          <h3 className="font-heading text-2xl font-semibold text-[#FFFFFF] uppercase sm:text-3xl lg:text-[34px]">
            {team.projectTitle}
          </h3>
          <p className="max-w-3xl font-sans text-base leading-relaxed text-[#DEFFFE]/88 lg:text-[17px]">
            {team.projectAbstract}
          </p>
        </div>

        <dl className="grid grid-cols-1 gap-6 border-t border-[#3F5781]/45 pt-6 sm:grid-cols-2">
          <div>
            <dt className="font-eyebrow text-[11px] font-semibold tracking-wider text-[#44CCFF] uppercase sm:text-xs">
              College Name
            </dt>
            <dd className="mt-1 font-sans text-sm font-medium text-[#FFFFFF] sm:text-base">
              {team.college}
            </dd>
          </div>
          {team.track && (
            <div>
              <dt className="font-eyebrow text-[11px] font-semibold tracking-wider text-[#44CCFF] uppercase sm:text-xs">
                Track
              </dt>
              <dd className="mt-1 font-sans text-sm font-medium text-[#FFFFFF] sm:text-base">
                {team.track}
              </dd>
            </div>
          )}
        </dl>
      </div>

      {/* Team Members Roster (Includes Team Lead & All Members) */}
      <div className="space-y-4 border-t border-[#3F5781]/45 pt-8">
        <h3 className="font-heading text-2xl font-semibold text-[#FFFFFF] uppercase sm:text-3xl">
          Team Members Details
        </h3>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {team.members.map((member, index) => (
            <article
              key={member.id}
              className="flex flex-col justify-between gap-4 rounded-xl border border-[#1A7FBF]/55 bg-[#000000]/85 p-5 shadow-[0_10px_30px_rgba(26,127,191,0.14)] backdrop-blur-[2px] transition-colors hover:border-[#00F0FF]/80"
            >
              <div className="flex items-start justify-between gap-3 border-b border-[#3F5781]/35 pb-3.5">
                <div className="flex items-baseline gap-3">
                  <span className="font-eyebrow text-xs font-bold tabular-nums text-[#00F0FF]">
                    0{index + 1}
                  </span>
                  <div>
                    <h4 className="font-heading text-xl font-semibold text-[#FFFFFF] uppercase sm:text-2xl">
                      {member.name}
                    </h4>
                    {member.department && (
                      <div className="mt-0.5 font-sans text-sm text-[#44CCFF]/90">
                        {member.department}
                      </div>
                    )}
                  </div>
                </div>
                <span className="font-eyebrow shrink-0 text-[11px] font-bold tracking-wider text-[#00F0FF] uppercase">
                  {member.isLeader ? 'Team Lead' : 'Member'}
                </span>
              </div>

              <div className="space-y-2 text-xs text-[#DEFFFE]/90">
                {member.email && (
                  <a
                    href={`mailto:${member.email}`}
                    className="font-eyebrow flex items-center gap-2.5 font-semibold transition-colors hover:text-[#44CCFF]"
                  >
                    <Mail className="h-3.5 w-3.5 shrink-0 text-[#00F0FF]" aria-hidden="true" />
                    <span className="truncate">{member.email}</span>
                  </a>
                )}

                {member.phone && (
                  <a
                    href={`tel:${member.phone.replace(/[^+\d]/g, '')}`}
                    className="font-eyebrow inline-flex items-center gap-2.5 font-semibold transition-colors hover:text-[#44CCFF]"
                  >
                    <Phone className="h-3.5 w-3.5 shrink-0 text-[#00F0FF]" aria-hidden="true" />
                    <span className="truncate">{member.phone}</span>
                  </a>
                )}

                {member.linkedin && /^https?:\/\//i.test(member.linkedin) && (
                  <a
                    href={member.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-eyebrow inline-flex items-center gap-2.5 font-semibold text-[#44CCFF] transition-colors hover:text-[#00F0FF]"
                  >
                    <Linkedin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{formatLinkedinHandle(member.linkedin)}</span>
                    <ExternalLink className="h-3 w-3 shrink-0 opacity-75" aria-hidden="true" />
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
};

