import React from 'react';
import {
  ExternalLink,
  Linkedin,
  Mail,
  Phone,
  SlidersHorizontal,
  UserCheck,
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

  const leader = team.members.find((m) => m.isLeader) ?? team.members[0];
  const uniqueDepartments = Array.from(
    new Set(team.members.map((m) => m.department).filter(Boolean))
  ).join(' · ');
  const displayDepartments = uniqueDepartments || team.department;

  return (
    <div className="space-y-10">
      {/* Clean Primary Team Identity Header: Team Name, College & Departments Only */}
      <div className="flex flex-col justify-between gap-6 border-b border-[#3F5781]/45 pb-8 lg:flex-row lg:items-end">
        <div className="space-y-3">
          <h2 className="font-display text-4xl tracking-wide text-[#FFFFFF] uppercase [text-shadow:0_0_24px_rgba(0,240,255,0.35)] sm:text-5xl lg:text-[64px]">
            {team.teamName}
          </h2>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-sans text-base text-[#DEFFFE]/90">
            <span>{team.college}</span>
            {displayDepartments && (
              <>
                <span aria-hidden="true" className="text-[#44CCFF]/55">
                  /
                </span>
                <span className="text-[#44CCFF]">{displayDepartments}</span>
              </>
            )}
          </div>
        </div>

        {onOpenEditor && (
          <button
            type="button"
            onClick={onOpenEditor}
            className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-[#1A7FBF]/60 bg-[#000000]/80 px-4 py-2 font-sans text-[13px] font-semibold text-[#DEFFFE] whitespace-nowrap transition-colors hover:border-[#00F0FF] hover:text-[#FFFFFF] sm:text-sm"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#00F0FF]" aria-hidden="true" />
            Edit Team Dossier
          </button>
        )}
      </div>

      {/* Problem Statement (Left) & Team Lead Card (Right) */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <div className="font-eyebrow text-xs font-bold tracking-[0.18em] text-[#00F0FF] uppercase sm:text-[13px]">
            Problem Statement
          </div>
          <h3 className="font-heading text-2xl font-semibold text-[#FFFFFF] uppercase sm:text-3xl lg:text-[34px]">
            {team.projectTitle}
          </h3>
          <p className="max-w-2xl font-sans text-base leading-relaxed text-[#DEFFFE]/85 lg:text-[17px]">
            {team.projectAbstract}
          </p>

          <dl className="grid grid-cols-1 gap-6 border-t border-[#3F5781]/40 pt-6 sm:grid-cols-2">
            <div>
              <dt className="font-eyebrow text-[11px] font-semibold tracking-wider text-[#44CCFF] uppercase sm:text-xs">
                College Name
              </dt>
              <dd className="mt-1 font-sans text-sm font-medium text-[#FFFFFF]">
                {team.college}
              </dd>
            </div>
            {displayDepartments && (
              <div>
                <dt className="font-eyebrow text-[11px] font-semibold tracking-wider text-[#44CCFF] uppercase sm:text-xs">
                  Departments
                </dt>
                <dd className="mt-1 font-sans text-sm font-medium text-[#FFFFFF]">
                  {displayDepartments}
                </dd>
              </div>
            )}
          </dl>
        </div>

        {/* Team Lead Card */}
        {leader && (
          <div className="rounded-xl border border-[#1A7FBF]/55 bg-[#000000]/85 p-6 shadow-[0_14px_38px_rgba(26,127,191,0.16)] backdrop-blur-[2px] lg:col-span-5">
            <div className="flex items-center justify-between border-b border-[#3F5781]/40 pb-4">
              <div>
                <div className="font-eyebrow text-xs font-bold tracking-[0.16em] text-[#00F0FF] uppercase">
                  Team Lead
                </div>
                <h4 className="font-heading mt-1 text-2xl font-semibold text-[#FFFFFF] uppercase">
                  {leader.name}
                </h4>
              </div>
              <UserCheck className="h-5 w-5 text-[#44CCFF]" aria-hidden="true" />
            </div>

            <div className="mt-5 space-y-4">
              {leader.department && (
                <div>
                  <div className="font-eyebrow text-[11px] font-semibold tracking-wider text-[#44CCFF] uppercase">
                    Department
                  </div>
                  <div className="mt-1 font-sans text-sm font-medium text-[#DEFFFE]">
                    {leader.department}
                  </div>
                </div>
              )}

              <div className="space-y-2.5 border-t border-[#3F5781]/40 pt-4 text-sm text-[#DEFFFE]/90">
                <a
                  href={`tel:${leader.phone.replace(/\s+/g, '')}`}
                  className="flex items-center gap-2.5 transition-colors hover:text-[#00F0FF]"
                >
                  <Phone className="h-4 w-4 shrink-0 text-[#44CCFF]" aria-hidden="true" />
                  <span className="font-eyebrow text-xs font-semibold tabular-nums">
                    {leader.phone}
                  </span>
                </a>
                <a
                  href={`mailto:${leader.email}`}
                  className="flex items-center gap-2.5 transition-colors hover:text-[#00F0FF]"
                >
                  <Mail className="h-4 w-4 shrink-0 text-[#44CCFF]" aria-hidden="true" />
                  <span className="font-eyebrow truncate text-xs font-semibold">
                    {leader.email}
                  </span>
                </a>
                <a
                  href={leader.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 transition-colors hover:text-[#00F0FF]"
                >
                  <Linkedin className="h-4 w-4 shrink-0 text-[#44CCFF]" aria-hidden="true" />
                  <span className="font-eyebrow truncate text-xs font-semibold">
                    {formatLinkedinHandle(leader.linkedin)}
                  </span>
                  <ExternalLink className="h-3 w-3 shrink-0 opacity-75" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Team Members Roster */}
      <div className="space-y-4 border-t border-[#3F5781]/45 pt-8">
        <h3 className="font-heading text-2xl font-semibold text-[#FFFFFF] uppercase sm:text-3xl">
          Team Members Details
        </h3>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {team.members.map((member, index) => (
            <article
              key={member.id}
              className="flex flex-col justify-between gap-4 rounded-xl border border-[#1A7FBF]/45 bg-[#000000]/84 p-5 shadow-[0_10px_30px_rgba(26,127,191,0.12)] backdrop-blur-[2px] transition-colors hover:border-[#44CCFF]/70"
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
                      <div className="mt-0.5 font-sans text-sm text-[#44CCFF]">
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
                <a
                  href={`tel:${member.phone.replace(/\s+/g, '')}`}
                  className="font-eyebrow flex items-center gap-2.5 font-semibold tabular-nums transition-colors hover:text-[#00F0FF]"
                >
                  <Phone className="h-3.5 w-3.5 shrink-0 text-[#44CCFF]" aria-hidden="true" />
                  <span>{member.phone}</span>
                </a>

                <a
                  href={`mailto:${member.email}`}
                  className="font-eyebrow flex items-center gap-2.5 font-semibold transition-colors hover:text-[#00F0FF]"
                >
                  <Mail className="h-3.5 w-3.5 shrink-0 text-[#44CCFF]" aria-hidden="true" />
                  <span className="truncate">{member.email}</span>
                </a>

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
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
};
