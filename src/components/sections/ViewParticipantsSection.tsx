import React, { useMemo, useState } from 'react';
import {
  ChevronDown,
  ExternalLink,
  Linkedin,
  Mail,
  Phone,
  Search,
  Users,
  X,
} from 'lucide-react';
import type { ParticipantTeam } from '../../types/portal';

interface ViewParticipantsSectionProps {
  teams: ParticipantTeam[];
}

function formatLinkedinHandle(url: string): string {
  try {
    const parsed = new URL(url);
    return parsed.pathname.replace(/^\/+|\/+$/g, '') || 'LinkedIn Profile';
  } catch {
    return url;
  }
}

export const ViewParticipantsSection: React.FC<ViewParticipantsSectionProps> = ({ teams }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedTeamIds, setExpandedTeamIds] = useState<string[]>([]);

  const filteredTeams = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return teams;
    return teams.filter((team) => {
      if (
        team.teamName.toLowerCase().includes(q) ||
        team.teamId.toLowerCase().includes(q) ||
        team.college.toLowerCase().includes(q) ||
        team.department.toLowerCase().includes(q) ||
        team.track.toLowerCase().includes(q) ||
        team.projectTitle.toLowerCase().includes(q)
      ) {
        return true;
      }
      return team.members.some(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          m.department.toLowerCase().includes(q) ||
          m.email.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, teams]);

  const toggleTeam = (teamId: string) => {
    setExpandedTeamIds((prev) =>
      prev.includes(teamId) ? prev.filter((id) => id !== teamId) : [...prev, teamId]
    );
  };

  return (
    <div className="space-y-8">
      {/* Directory Header & Live Filter Bar */}
      <div className="flex flex-col justify-between gap-6 border-b border-white/[0.08] pb-7 lg:flex-row lg:items-end">
        <div className="space-y-2.5">
          <div className="font-eyebrow flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-bold tracking-[0.18em] text-emerald-300/90 uppercase">
            <span>IGNITE 2.0 COHORT</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{teams.length} FINALIST TEAMS</span>
          </div>

          <h2 className="font-display text-4xl tracking-wide text-[#F6FAF8] uppercase sm:text-5xl lg:text-[56px]">
            All Participant Teams
          </h2>

          <p className="max-w-2xl font-sans text-sm leading-relaxed text-[#B2C0B8] sm:text-base">
            Select any team name below to expand its problem statement, college credentials, and
            individual team members details.
          </p>
        </div>

        <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center lg:w-auto">
          <div className="relative flex-1 sm:w-72 lg:w-80">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#7F8F86]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search team, member, college..."
              aria-label="Search participant teams or members"
              className="w-full rounded-lg border border-white/[0.12] bg-[#070909]/90 py-2.5 pr-9 pl-10 font-sans text-sm text-[#F2F7F4] placeholder-[#6E7E75] transition-colors focus:border-emerald-400/60 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search query"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer p-1 text-[#8D9D94] transition-colors hover:text-[#F2F7F4]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          {expandedTeamIds.length > 0 && (
            <button
              type="button"
              onClick={() => setExpandedTeamIds([])}
              className="shrink-0 cursor-pointer rounded-lg border border-white/[0.12] bg-white/[0.03] px-4 py-2.5 font-sans text-xs font-semibold tracking-wider text-[#D6E2DC] uppercase transition-colors hover:border-emerald-400/45 hover:text-emerald-200"
            >
              Collapse All
            </button>
          )}
        </div>
      </div>

      {/* Count Readout */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-eyebrow text-xs font-semibold tracking-wider text-[#85958C] uppercase tabular-nums">
          Showing {filteredTeams.length} of {teams.length} Finalist Teams
        </span>
        <span className="font-eyebrow text-xs font-semibold tracking-wider text-emerald-300/85 uppercase tabular-nums">
          {expandedTeamIds.length} Expanded
        </span>
      </div>

      {/* Interactive Accordion List of 30 Teams */}
      {filteredTeams.length === 0 ? (
        <div className="rounded-xl border border-white/[0.08] bg-[#070909]/84 px-6 py-14 text-center backdrop-blur-[2px]">
          <h3 className="font-heading text-2xl font-semibold text-[#F2F7F4] uppercase">
            No Matching Teams Found
          </h3>
          <p className="mt-2 font-sans text-sm text-[#8E9E95]">
            Try searching another team name, participant name, college, or team code.
          </p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {filteredTeams.map((team) => {
            const isOpen = expandedTeamIds.includes(team.teamId);
            const uniqueDepartments = Array.from(
              new Set(team.members.map((m) => m.department))
            ).join(' · ');

            return (
              <section
                key={team.teamId}
                className={`overflow-hidden rounded-xl border transition-colors duration-200 backdrop-blur-[2px] ${
                  isOpen
                    ? 'border-emerald-400/45 bg-[#070909]/92'
                    : 'border-white/[0.08] bg-[#070909]/84 hover:border-white/[0.18]'
                }`}
              >
                {/* Clickable Team Name Header Row */}
                <button
                  type="button"
                  onClick={() => toggleTeam(team.teamId)}
                  aria-expanded={isOpen}
                  className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4.5 text-left transition-colors hover:bg-white/[0.02] sm:px-6 sm:py-5"
                >
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="font-eyebrow flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-semibold tracking-wider text-[#8D9D94] uppercase">
                      <span className="tabular-nums text-emerald-300">{team.teamId}</span>
                      <span aria-hidden="true">·</span>
                      <span>{team.track}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{team.members.length} Members</span>
                    </div>

                    <h3 className="font-heading truncate text-xl font-semibold tracking-wide text-[#F6FAF8] uppercase sm:text-2xl">
                      {team.teamName}
                    </h3>

                    <p className="truncate font-sans text-sm text-[#A9B8B0]">
                      {team.college}
                      <span className="mx-2 text-white/20" aria-hidden="true">
                        /
                      </span>
                      <span className="text-[#8E9E95]">{uniqueDepartments || team.department}</span>
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2.5">
                    <span className="font-eyebrow hidden text-[11px] font-bold tracking-[0.14em] text-emerald-300 uppercase sm:inline">
                      {isOpen ? 'Hide Members' : 'View Members'}
                    </span>
                    <ChevronDown
                      className={`h-5 w-5 text-emerald-300 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </div>
                </button>

                {/* Expanded Individual Team Members & Complete Details */}
                {isOpen && (
                  <div className="space-y-6 border-t border-white/[0.08] bg-[#050707]/60 px-5 py-6 sm:px-6">
                    {/* Problem Statement & Metadata Summary */}
                    <div className="space-y-3 border-b border-white/[0.07] pb-5">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="font-eyebrow text-xs font-bold tracking-[0.16em] text-emerald-300/90 uppercase">
                          Problem Statement
                        </span>
                        <span className="font-eyebrow text-[11px] font-semibold tracking-wider text-[#85958C] uppercase tabular-nums">
                          {team.registrationId} · {team.registrationStatus}
                        </span>
                      </div>

                      <h4 className="font-heading text-xl font-semibold text-[#F4F8F6] uppercase sm:text-2xl">
                        {team.projectTitle}
                      </h4>

                      <p className="max-w-3xl font-sans text-sm leading-relaxed text-[#B4C2BA] sm:text-[15px]">
                        {team.projectAbstract}
                      </p>

                      <dl className="grid grid-cols-1 gap-4 pt-3 sm:grid-cols-3">
                        <div>
                          <dt className="font-eyebrow text-[11px] font-semibold tracking-wider text-[#7E8E85] uppercase">
                            College Name
                          </dt>
                          <dd className="mt-1 font-sans text-sm font-medium text-[#EBF3EE]">
                            {team.college}
                          </dd>
                        </div>
                        <div>
                          <dt className="font-eyebrow text-[11px] font-semibold tracking-wider text-[#7E8E85] uppercase">
                            Departments
                          </dt>
                          <dd className="mt-1 font-sans text-sm font-medium text-[#EBF3EE]">
                            {uniqueDepartments || team.department}
                          </dd>
                        </div>
                        <div>
                          <dt className="font-eyebrow text-[11px] font-semibold tracking-wider text-[#7E8E85] uppercase">
                            Team Strength
                          </dt>
                          <dd className="font-eyebrow mt-1 flex items-center gap-1.5 text-sm font-semibold tabular-nums text-[#EBF3EE]">
                            <Users className="h-3.5 w-3.5 text-emerald-400/80" aria-hidden="true" />
                            <span>{team.members.length} Members</span>
                          </dd>
                        </div>
                      </dl>
                    </div>

                    {/* Individual Team Members Details Grid */}
                    <div className="space-y-3.5">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h4 className="font-heading text-lg font-semibold text-[#F4F8F6] uppercase sm:text-xl">
                          Team Members Details
                        </h4>
                        <span className="font-eyebrow text-[11px] font-semibold tracking-wider text-[#85958C] uppercase tabular-nums">
                          {team.members.length} Registered Members
                        </span>
                      </div>

                      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        {team.members.map((member, mIdx) => (
                          <article
                            key={member.id}
                            className="flex flex-col justify-between gap-3.5 rounded-xl border border-white/[0.08] bg-[#070909]/90 p-4 sm:p-5"
                          >
                            <div className="flex items-start justify-between gap-3 border-b border-white/[0.07] pb-3">
                              <div className="flex items-baseline gap-3">
                                <span className="font-eyebrow text-xs font-bold tabular-nums text-emerald-300/85">
                                  0{mIdx + 1}
                                </span>
                                <div>
                                  <h5 className="font-heading text-lg font-semibold text-[#F4F8F6] uppercase sm:text-xl">
                                    {member.name}
                                  </h5>
                                  <div className="mt-0.5 font-sans text-xs text-[#9FB0A6] sm:text-sm">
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
                                <Phone
                                  className="h-3.5 w-3.5 shrink-0 text-emerald-400/80"
                                  aria-hidden="true"
                                />
                                <span>{member.phone}</span>
                              </a>

                              <a
                                href={`mailto:${member.email}`}
                                className="font-eyebrow flex items-center gap-2.5 font-semibold transition-colors hover:text-emerald-300"
                              >
                                <Mail
                                  className="h-3.5 w-3.5 shrink-0 text-emerald-400/80"
                                  aria-hidden="true"
                                />
                                <span className="truncate">{member.email}</span>
                              </a>

                              <a
                                href={member.linkedin}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-eyebrow inline-flex items-center gap-2.5 font-semibold transition-colors hover:text-emerald-300"
                              >
                                <Linkedin
                                  className="h-3.5 w-3.5 shrink-0 text-emerald-400/80"
                                  aria-hidden="true"
                                />
                                <span className="truncate">
                                  {formatLinkedinHandle(member.linkedin)}
                                </span>
                                <ExternalLink
                                  className="h-3 w-3 shrink-0 opacity-70"
                                  aria-hidden="true"
                                />
                              </a>
                            </div>
                          </article>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
};
