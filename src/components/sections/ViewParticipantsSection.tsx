import React, { useEffect, useMemo, useState } from 'react';
import { ChevronDown, ExternalLink, Linkedin, Search, X } from 'lucide-react';
import type { ParticipantTeam } from '../../types/portal';

interface ViewParticipantsSectionProps {
  teams: ParticipantTeam[];
}

function formatLinkedinHandle(url: string): string {
  try {
    const parsed = new URL(url);
    return parsed.pathname.split('/').filter(Boolean).join('/') || 'LinkedIn Profile';
  } catch {
    return url;
  }
}

export const ViewParticipantsSection: React.FC<ViewParticipantsSectionProps> = ({ teams }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedTeamIds, setExpandedTeamIds] = useState<string[]>([]);

  useEffect(() => {
    setExpandedTeamIds(teams.map((team) => team.teamId));
  }, [teams]);

  const filteredTeams = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return teams;
    return teams.filter((team) =>
      [
        team.teamName,
        team.college,
        team.projectAbstract,
        team.projectTitle,
        ...team.members.map((member) => member.name),
      ].some((value) => String(value || '').toLowerCase().includes(q))
    );
  }, [searchQuery, teams]);

  const toggleTeam = (teamId: string) => {
    setExpandedTeamIds((previous) =>
      previous.includes(teamId)
        ? previous.filter((id) => id !== teamId)
        : [...previous, teamId]
    );
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-5 border-b border-[#3F5781]/45 pb-6 lg:flex-row lg:items-end">
        <h2 className="font-display text-4xl tracking-wide text-[#FFFFFF] uppercase [text-shadow:0_0_24px_rgba(0,240,255,0.38)] sm:text-5xl lg:text-[56px]">
          View Participants
        </h2>
        <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center lg:w-auto">
          <div className="relative flex-1 sm:w-72 lg:w-80">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#44CCFF]" aria-hidden="true" />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search team, participant, college..."
              aria-label="Search teams, participants, or colleges"
              className="w-full rounded-lg border border-[#1A7FBF]/60 bg-[#000000]/90 py-2.5 pr-9 pl-10 font-sans text-sm text-[#FFFFFF] placeholder-[#3F5781] transition-colors focus:border-[#00F0FF] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer p-1 text-[#44CCFF] transition-colors hover:text-[#FFFFFF]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => setExpandedTeamIds(
              expandedTeamIds.length === filteredTeams.length
                ? []
                : filteredTeams.map((team) => team.teamId)
            )}
            className="shrink-0 cursor-pointer rounded-lg border border-[#1A7FBF]/60 bg-[#000000]/80 px-4 py-2.5 font-sans text-xs font-semibold tracking-wider text-[#DEFFFE] uppercase transition-colors hover:border-[#00F0FF] hover:text-[#FFFFFF]"
          >
            {filteredTeams.length > 0 && filteredTeams.every((team) => expandedTeamIds.includes(team.teamId)) ? 'Collapse All' : 'Expand All'}
          </button>
        </div>
      </div>

      {filteredTeams.length === 0 ? (
        <div className="rounded-xl border border-[#3F5781]/50 bg-[#000000]/85 px-6 py-14 text-center">
          <h3 className="font-heading text-2xl font-semibold text-[#FFFFFF] uppercase">No Matching Teams Found</h3>
          <p className="mt-2 font-sans text-sm text-[#DEFFFE]/75">Try another team name, participant name, or college.</p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {filteredTeams.map((team) => {
            const isOpen = expandedTeamIds.includes(team.teamId);
            const problemStatement = team.projectAbstract || team.projectTitle;
            return (
              <section
                key={team.teamId}
                className={`overflow-hidden rounded-xl border transition-colors duration-200 backdrop-blur-[2px] ${isOpen ? 'border-[#00F0FF]/70 bg-[#000000]/92 shadow-[0_14px_38px_rgba(0,240,255,0.16)]' : 'border-[#1A7FBF]/45 bg-[#000000]/84 hover:border-[#44CCFF]/75'}`}
              >
                <button
                  type="button"
                  onClick={() => toggleTeam(team.teamId)}
                  aria-expanded={isOpen}
                  className="flex w-full cursor-pointer items-center justify-between gap-4 px-4 py-4.5 text-left sm:px-6 sm:py-5"
                >
                  <div className="min-w-0 space-y-1">
                    <h3 className="font-heading text-xl font-semibold tracking-wide text-[#FFFFFF] uppercase sm:text-2xl">
                      {team.teamName}
                    </h3>
                    <p className="font-sans text-sm text-[#DEFFFE]/85">{team.college || 'College not provided'}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2.5">
                    <span className="font-eyebrow hidden text-[11px] font-bold tracking-[0.14em] text-[#44CCFF] uppercase sm:inline">
                      {isOpen ? 'Hide Details' : 'View Details'}
                    </span>
                    <ChevronDown className={`h-5 w-5 text-[#00F0FF] transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
                  </div>
                </button>

                {isOpen && (
                  <div className="space-y-6 border-t border-[#3F5781]/45 bg-[#000000]/70 px-5 py-6 sm:px-6">
                    <div className="space-y-2.5 border-b border-[#3F5781]/35 pb-5">
                      <span className="font-eyebrow text-xs font-bold tracking-[0.16em] text-[#00F0FF] uppercase">College</span>
                      <p className="font-sans text-sm leading-relaxed text-[#DEFFFE]/90">{team.college || 'Not provided'}</p>
                    </div>

                    <div className="space-y-2.5 border-b border-[#3F5781]/35 pb-5">
                      <span className="font-eyebrow text-xs font-bold tracking-[0.16em] text-[#00F0FF] uppercase">Problem Statement</span>
                      <p className="max-w-4xl whitespace-pre-line font-sans text-sm leading-relaxed text-[#DEFFFE]/90 sm:text-[15px]">
                        {problemStatement || 'Not provided'}
                      </p>
                    </div>

                    <div className="space-y-3.5">
                      <h4 className="font-heading text-lg font-semibold text-[#FFFFFF] uppercase sm:text-xl">Team Members</h4>
                      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        {team.members.map((member, index) => (
                          <article key={member.id} className="flex flex-col gap-3 rounded-xl border border-[#1A7FBF]/45 bg-[#000000]/90 p-4 sm:p-5">
                            <div className="flex items-start justify-between gap-3 border-b border-[#3F5781]/35 pb-3">
                              <div className="flex items-baseline gap-3">
                                <span className="font-eyebrow text-xs font-bold tabular-nums text-[#00F0FF]">{String(index + 1).padStart(2, '0')}</span>
                                <h5 className="font-heading text-lg font-semibold text-[#FFFFFF] uppercase sm:text-xl">{member.name}</h5>
                              </div>
                              <span className="font-eyebrow shrink-0 text-[11px] font-bold tracking-wider text-[#00F0FF] uppercase">
                                {member.isLeader ? 'Team Lead' : 'Member'}
                              </span>
                            </div>
                            {member.linkedin && (member.linkedin.startsWith('https://') || member.linkedin.startsWith('http://')) ? (
                              <a
                                href={member.linkedin}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2.5 font-eyebrow text-xs font-semibold text-[#44CCFF] transition-colors hover:text-[#00F0FF]"
                              >
                                <Linkedin className="h-3.5 w-3.5 shrink-0 text-[#00F0FF]" aria-hidden="true" />
                                <span className="break-all">{formatLinkedinHandle(member.linkedin)}</span>
                                <ExternalLink className="h-3 w-3 shrink-0 opacity-75" aria-hidden="true" />
                              </a>
                            ) : (
                              <span className="font-eyebrow text-xs text-[#DEFFFE]/55">LinkedIn: Not provided</span>
                            )}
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
