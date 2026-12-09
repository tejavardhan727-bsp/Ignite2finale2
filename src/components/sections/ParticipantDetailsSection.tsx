import React from 'react';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Linkedin,
  Mail,
  Phone,
  ShieldCheck,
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
      <div className="rounded-xl border border-white/[0.08] bg-[#070909]/84 px-6 py-16 text-center backdrop-blur-[2px]">
        <h3 className="font-heading text-2xl font-semibold text-[#F2F7F4] uppercase sm:text-3xl">
          No Finalist Team Assigned Yet
        </h3>
        <p className="mx-auto mt-2 max-w-md font-sans text-base leading-relaxed text-[#8E9E95]">
          Finalist team credentials will appear here once assigned by the organizing committee.
        </p>
        {onOpenEditor && (
          <button
            type="button"
            onClick={onOpenEditor}
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-5 py-2.5 font-sans text-[13px] font-semibold text-[#04120C] transition-colors hover:bg-emerald-400 sm:text-sm"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            Configure Team Data
          </button>
        )}
      </div>
    );
  }

  const leader = team.members.find((m) => m.isLeader) ?? team.members[0];
  const uniqueDepartments = Array.from(new Set(team.members.map((m) => m.department))).join(' · ');

  const renderStatus = () => {
    if (team.registrationStatus === 'Confirmed Finalist') {
      return (
        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-300">
          <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
          Confirmed Finalist
        </span>
      );
    }
    if (team.registrationStatus === 'Check-In Required') {
      return (
        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-amber-300">
          <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
          Check-In Required
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#C5D2CB]">
        <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
        {team.registrationStatus}
      </span>
    );
  };

  return (
    <div className="space-y-10">
      {/* Primary Team Identity Header */}
      <div className="flex flex-col justify-between gap-6 border-b border-white/[0.08] pb-8 lg:flex-row lg:items-end">
        <div className="space-y-3">
          <div className="font-eyebrow flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-semibold tracking-wider text-[#8D9D94] uppercase">
            <span className="tabular-nums text-emerald-300">{team.teamId}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{team.registrationId}</span>
            <span aria-hidden="true">·</span>
            <span>{team.track}</span>
          </div>

          <h2 className="font-display text-4xl tracking-wide text-[#F6FAF8] uppercase sm:text-5xl lg:text-[64px]">
            {team.teamName}
          </h2>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-sans text-base text-[#B2C0B8]">
            <span>{team.college}</span>
            <span aria-hidden="true" className="text-white/20">
              /
            </span>
            <span>{uniqueDepartments || team.department}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-5">
          <div>
            <div className="font-eyebrow text-[11px] font-semibold tracking-wider text-[#7F8F86] uppercase sm:text-xs">
              Registration Status
            </div>
            <div className="mt-1">{renderStatus()}</div>
          </div>

          {onOpenEditor && (
            <button
              type="button"
              onClick={onOpenEditor}
              className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-white/[0.12] bg-white/[0.03] px-4 py-2 font-sans text-[13px] font-semibold text-[#E8F1EC] whitespace-nowrap transition-colors hover:border-emerald-400/40 hover:text-emerald-200 sm:text-sm"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              Edit Team Dossier
            </button>
          )}
        </div>
      </div>

      {/* Asymmetric Split: Problem Statement (Left) & Team Lead Card (Right) */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <div className="font-eyebrow text-xs font-bold tracking-[0.18em] text-emerald-300/90 uppercase sm:text-[13px]">
            Problem Statement
          </div>
          <h3 className="font-heading text-2xl font-semibold text-[#F4F8F6] uppercase sm:text-3xl lg:text-[34px]">
            {team.projectTitle}
          </h3>
          <p className="max-w-2xl font-sans text-base leading-relaxed text-[#B4C2BA] lg:text-[17px]">
            {team.projectAbstract}
          </p>

          {/* Key Metadata Definition List */}
          <dl className="grid grid-cols-1 gap-6 border-t border-white/[0.08] pt-6 sm:grid-cols-3">
            <div>
              <dt className="font-eyebrow text-[11px] font-semibold tracking-wider text-[#7E8E85] uppercase sm:text-xs">
                College Name
              </dt>
              <dd className="mt-1 font-sans text-sm font-medium text-[#EBF3EE]">
                {team.college}
              </dd>
            </div>
            <div>
              <dt className="font-eyebrow text-[11px] font-semibold tracking-wider text-[#7E8E85] uppercase sm:text-xs">
                Departments
              </dt>
              <dd className="mt-1 font-sans text-sm font-medium text-[#EBF3EE]">
                {uniqueDepartments || team.department}
              </dd>
            </div>
            <div>
              <dt className="font-eyebrow text-[11px] font-semibold tracking-wider text-[#7E8E85] uppercase sm:text-xs">
                Team Strength
              </dt>
              <dd className="font-eyebrow mt-1 text-sm font-semibold tabular-nums text-[#EBF3EE]">
                {team.members.length} Members
              </dd>
            </div>
          </dl>
        </div>

        {/* Team Lead Card */}
        {leader && (
          <div className="rounded-xl border border-white/[0.08] bg-[#070909]/84 p-6 backdrop-blur-[2px] lg:col-span-5">
            <div className="flex items-center justify-between border-b border-white/[0.07] pb-4">
              <div>
                <div className="font-eyebrow text-xs font-bold tracking-[0.16em] text-emerald-300 uppercase">
                  Team Lead
                </div>
                <h4 className="font-heading mt-1 text-2xl font-semibold text-[#F3F8F5] uppercase">
                  {leader.name}
                </h4>
              </div>
              <UserCheck className="h-5 w-5 text-emerald-400/80" aria-hidden="true" />
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <div className="font-eyebrow text-[11px] font-semibold tracking-wider text-[#7E8E85] uppercase">
                  Department
                </div>
                <div className="mt-1 font-sans text-sm font-medium text-[#E2ECE6]">
                  {leader.department}
                </div>
              </div>

              <div className="space-y-2.5 border-t border-white/[0.07] pt-4 text-sm text-[#C1CEC7]">
                <a
                  href={`tel:${leader.phone.replace(/\s+/g, '')}`}
                  className="flex items-center gap-2.5 transition-colors hover:text-emerald-300"
                >
                  <Phone className="h-4 w-4 shrink-0 text-emerald-400/75" aria-hidden="true" />
                  <span className="font-eyebrow text-xs font-semibold tabular-nums">
                    {leader.phone}
                  </span>
                </a>
                <a
                  href={`mailto:${leader.email}`}
                  className="flex items-center gap-2.5 transition-colors hover:text-emerald-300"
                >
                  <Mail className="h-4 w-4 shrink-0 text-emerald-400/75" aria-hidden="true" />
                  <span className="font-eyebrow truncate text-xs font-semibold">
                    {leader.email}
                  </span>
                </a>
                <a
                  href={leader.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 transition-colors hover:text-emerald-300"
                >
                  <Linkedin className="h-4 w-4 shrink-0 text-emerald-400/75" aria-hidden="true" />
                  <span className="font-eyebrow truncate text-xs font-semibold">
                    {formatLinkedinHandle(leader.linkedin)}
                  </span>
                  <ExternalLink className="h-3 w-3 shrink-0 opacity-70" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Team Members Roster (no individual work descriptions; shows Department, Mobile, Email, LinkedIn) */}
      <div className="space-y-4 border-t border-white/[0.08] pt-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-heading text-2xl font-semibold text-[#F4F8F6] uppercase sm:text-3xl">
            Team Members Details
          </h3>
          <span className="font-eyebrow text-xs font-semibold tabular-nums text-[#85958C] uppercase">
            {team.members.length} Registered Members
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {team.members.map((member, index) => (
            <article
              key={member.id}
              className="flex flex-col justify-between gap-4 rounded-xl border border-white/[0.08] bg-[#070909]/84 p-5 backdrop-blur-[2px]"
            >
              <div className="flex items-start justify-between gap-3 border-b border-white/[0.07] pb-3.5">
                <div className="flex items-baseline gap-3">
                  <span className="font-eyebrow text-xs font-bold tabular-nums text-emerald-300/85">
                    0{index + 1}
                  </span>
                  <div>
                    <h4 className="font-heading text-xl font-semibold text-[#F4F8F6] uppercase sm:text-2xl">
                      {member.name}
                    </h4>
                    <div className="mt-0.5 font-sans text-sm text-[#9FB0A6]">
                      {member.department}
                    </div>
                  </div>
                </div>
                <span className="font-eyebrow shrink-0 text-[11px] font-bold tracking-wider text-emerald-300 uppercase">
                  {member.isLeader ? 'Team Lead' : 'Member'}
                </span>
              </div>

              <div className="space-y-2 text-xs text-[#C1CEC7]">
                <a
                  href={`tel:${member.phone.replace(/\s+/g, '')}`}
                  className="font-eyebrow flex items-center gap-2.5 font-semibold tabular-nums transition-colors hover:text-emerald-300"
                >
                  <Phone className="h-3.5 w-3.5 shrink-0 text-emerald-400/80" aria-hidden="true" />
                  <span>{member.phone}</span>
                </a>

                <a
                  href={`mailto:${member.email}`}
                  className="font-eyebrow flex items-center gap-2.5 font-semibold transition-colors hover:text-emerald-300"
                >
                  <Mail className="h-3.5 w-3.5 shrink-0 text-emerald-400/80" aria-hidden="true" />
                  <span className="truncate">{member.email}</span>
                </a>

                <a
                  href={member.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-eyebrow inline-flex items-center gap-2.5 font-semibold transition-colors hover:text-emerald-300"
                >
                  <Linkedin className="h-3.5 w-3.5 shrink-0 text-emerald-400/80" aria-hidden="true" />
                  <span className="truncate">{formatLinkedinHandle(member.linkedin)}</span>
                  <ExternalLink className="h-3 w-3 shrink-0 opacity-70" aria-hidden="true" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
};
