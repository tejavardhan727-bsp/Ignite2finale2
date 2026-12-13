import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronDown,
  ExternalLink,
  Linkedin,
  Search,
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

const OFFICIAL_TEAM_NUMBERS: Record<string, number> = {
  'biobloom':1,'kilbsys':2,'glorex':3,'biocircuits':4,'infiniteignity':5,'ign8':6,'hawks':7,'vanguardiff':8,'elevatex':9,'schrodingerscat':10,'hector44':11,'alpha':12,'teamlevana':13,'squad':14,'darkdecoders':15,'ccoda':16,'nexusfirst':17,'ripplers':18,'famstrix':19,'logicloop':20,'embeddedrebels':21,'quadrant':22,'raghava':23,'techhunters':24,'quantumminds':25,'cigazz':26,'gandivax':27,'localx':28,'bitblazers':29,'zinia':30,'revoltx':31,'teamnexus':32,'thermotech':33,
};
const officialTeamNumber = (name: string, fallback: number) => OFFICIAL_TEAM_NUMBERS[name.toLowerCase().replace(/[^a-z0-9]/g, '')] ?? fallback;

export const ViewParticipantsSection: React.FC<ViewParticipantsSectionProps> = ({ teams }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedTeamIds, setExpandedTeamIds] = useState<string[]>([]);

  // Show every finalist's required details immediately; no team is hidden behind a click.
  useEffect(() => {
    setExpandedTeamIds(teams.map((team) => team.teamId));
  }, [teams]);

  const indexedTeams = useMemo(
    () =>
      teams.map((team, idx) => ({
        team,
        teamNumber: officialTeamNumber(team.teamName, idx + 1),
        teamNumberLabel: `Team ${String(officialTeamNumber(team.teamName, idx + 1)).padStart(2, '0')}`,
      })).sort((a, b) => a.teamNumber - b.teamNumber),
    [teams]
  );

  const filteredTeams = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return indexedTeams;
    return indexedTeams.filter(({ team, teamNumberLabel }) => {
      if (
        teamNumberLabel.toLowerCase().includes(q) ||
        team.teamName.toLowerCase().includes(q) ||
        team.college.toLowerCase().includes(q) ||
        team.department.toLowerCase().includes(q) ||
        team.projectTitle.toLowerCase().includes(q)
      ) {
        return true;
      }
      return team.members.some((m) => m.name.toLowerCase().includes(q));
    });
  }, [searchQuery, indexedTeams]);

  const toggleTeam = (teamId: string) => {
    setExpandedTeamIds((prev) =>
      prev.includes(teamId) ? prev.filter((id) => id !== teamId) : [...prev, teamId]
    );
  };

  return (
    <div className="space-y-8">
      {/* Clean Directory Header & Search */}
      <div className="flex flex-col justify-between gap-6 border-b border-[#3F5781]/45 pb-6 lg:flex-row lg:items-end">
        <h2 className="font-display text-4xl tracking-wide text-[#FFFFFF] uppercase [text-shadow:0_0_24px_rgba(0,240,255,0.38)] sm:text-5xl lg:text-[56px]">
          All Participant Teams
        </h2>
        <p className="mt-2 font-sans text-xs text-[#DEFFFE]/65">{teams.length} finalist teams · {teams.reduce((total, item) => total + item.members.length, 0)} participants across the event</p>

        <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center lg:w-auto">
          <div className="relative flex-1 sm:w-72 lg:w-80">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#44CCFF]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search team, member, college..."
              aria-label="Search participant teams or members"
              className="w-full rounded-lg border border-[#1A7FBF]/60 bg-[#000000]/90 py-2.5 pr-9 pl-10 font-sans text-sm text-[#FFFFFF] placeholder-[#3F5781] transition-colors focus:border-[#00F0FF] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search query"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer p-1 text-[#44CCFF] transition-colors hover:text-[#FFFFFF]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          {expandedTeamIds.length > 0 && (
            <button
              type="button"
              onClick={() => setExpandedTeamIds([])}
              className="shrink-0 cursor-pointer rounded-lg border border-[#1A7FBF]/60 bg-[#000000]/80 px-4 py-2.5 font-sans text-xs font-semibold tracking-wider text-[#DEFFFE] uppercase transition-colors hover:border-[#00F0FF] hover:text-[#FFFFFF]"
            >
              Collapse All
            </button>
          )}
        </div>
      </div>

      {/* Database-backed directory of all finalist teams */}
      {filteredTeams.length === 0 ? (
        <div className="rounded-xl border border-[#3F5781]/50 bg-[#000000]/85 px-6 py-14 text-center backdrop-blur-[2px]">
          <h3 className="font-heading text-2xl font-semibold text-[#FFFFFF] uppercase">
            No Matching Teams Found
          </h3>
          <p className="mt-2 font-sans text-sm text-[#DEFFFE]/75">
            Try searching another team name, team number, participant name, or college.
          </p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {filteredTeams.map(({ team, teamNumberLabel }) => {
            const isOpen = expandedTeamIds.includes(team.teamId);

            return (
              <section
                key={team.teamId}
                className={`overflow-hidden rounded-xl border transition-colors duration-200 backdrop-blur-[2px] ${
                  isOpen
                    ? 'border-[#00F0FF]/70 bg-[#000000]/92 shadow-[0_14px_38px_rgba(0,240,255,0.16)]'
                    : 'border-[#1A7FBF]/45 bg-[#000000]/84 hover:border-[#44CCFF]/75'
                }`}
              >
                {/* Clickable Team Header: Team Number, Team Name, College */}
                <div className="flex w-full items-center justify-between gap-3 px-4 py-4.5 sm:gap-4 sm:px-6 sm:py-5">
                  <button
                    type="button"
                    onClick={() => toggleTeam(team.teamId)}
                    aria-expanded={isOpen}
                    className="flex min-w-0 flex-1 cursor-pointer items-center justify-between gap-3 text-left transition-colors hover:bg-[#1A7FBF]/10"
                  >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="font-eyebrow text-[11px] font-bold tracking-[0.16em] text-[#00F0FF] uppercase tabular-nums">
                        {teamNumberLabel}
                      </div>
                      <span className={`rounded-full border px-2 py-1 font-eyebrow text-[9px] font-bold tracking-wider uppercase ${team.checkedIn ? 'border-emerald-400/50 text-emerald-300' : 'border-amber-300/40 text-amber-200'}`}>
                        {team.checkedIn ? 'Final Check-In Complete' : 'Final Check-In Pending'}
                      </span>
                    </div>

                    <h3 className="font-heading truncate text-xl font-semibold tracking-wide text-[#FFFFFF] uppercase sm:text-2xl">
                      {team.teamName}
                    </h3>

                    <p className="truncate font-sans text-sm text-[#DEFFFE]/85">
                      {team.college}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2.5">
                    <span className="font-eyebrow hidden text-[11px] font-bold tracking-[0.14em] text-[#44CCFF] uppercase sm:inline">
                      {isOpen ? 'Hide Members' : 'View Members'}
                    </span>
                    <ChevronDown
                      className={`h-5 w-5 text-[#00F0FF] transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </div>
                  </button>
                  <a
                    href={`/finalists/${encodeURIComponent(team.profileKey)}`}
                    className="shrink-0 rounded-lg border border-[#00F0FF]/60 px-2.5 py-2 font-eyebrow text-[9px] font-bold tracking-wide text-[#DEFFFE] uppercase transition-colors hover:border-[#00F0FF] hover:bg-[#00F0FF]/10 sm:px-3 sm:text-[10px]"
                    aria-label={`Open full profile page for ${team.teamName}`}
                  >
                    Profile <ExternalLink className="ml-1 inline h-3 w-3" aria-hidden="true" />
                  </a>
                </div>

                {/* Expanded Problem Statement & Team Members Details (LinkedIn Only — No Phone/Email) */}
                {isOpen && (
                  <div className="space-y-6 border-t border-[#3F5781]/45 bg-[#000000]/70 px-5 py-6 sm:px-6">
                    <div className="mb-3 flex flex-wrap items-center gap-2"><span className="inline-flex rounded-full border border-[#00F0FF]/45 bg-[#00F0FF]/10 px-3 py-1 font-eyebrow text-[11px] font-bold tracking-[0.16em] text-[#00F0FF] uppercase">{team.track || 'Track not listed'}</span><span className="font-eyebrow text-[10px] font-semibold tracking-wider text-[#DEFFFE]/60">{team.members.length} participants</span></div>
                    <div className="space-y-2.5 border-b border-[#3F5781]/35 pb-5">
                      <span className="font-eyebrow text-xs font-bold tracking-[0.16em] text-[#00F0FF] uppercase">
                        Problem Statement
                      </span>

                      <h4 className="font-heading text-xl font-semibold text-[#FFFFFF] uppercase sm:text-2xl">
                        {team.projectTitle}
                      </h4>

                      <p className="max-w-3xl font-sans text-sm leading-relaxed text-[#DEFFFE]/85 sm:text-[15px]">
                        {team.projectAbstract}
                      </p>
                    </div>

                    <div className="space-y-3.5">
                      <h4 className="font-heading text-lg font-semibold text-[#FFFFFF] uppercase sm:text-xl">
                        Team Members Details
                      </h4>

                      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        {team.members.map((member, mIdx) => (
                          <article
                            key={member.id}
                            className="flex flex-col justify-between gap-3.5 rounded-xl border border-[#1A7FBF]/45 bg-[#000000]/90 p-4 sm:p-5"
                          >
                            <div className="flex items-start justify-between gap-3 border-b border-[#3F5781]/35 pb-3">
                              <div className="flex items-baseline gap-3">
                                <span className="font-eyebrow text-xs font-bold tabular-nums text-[#00F0FF]">
                                  0{mIdx + 1}
                                </span>
                                <h5 className="font-heading text-lg font-semibold text-[#FFFFFF] uppercase sm:text-xl">
                                  {member.name}
                                </h5>
                              </div>
                              <span className="font-eyebrow shrink-0 text-[11px] font-bold tracking-wider text-[#00F0FF] uppercase">
                                {member.isLeader ? 'Team Lead' : 'Member'}
                              </span>
                            </div>

                            {member.linkedin && /^https?:\/\//i.test(member.linkedin) ? <a
                              href={member.linkedin}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-eyebrow inline-flex items-center gap-2.5 text-xs font-semibold text-[#44CCFF] transition-colors hover:text-[#00F0FF]"
                            >
                              <Linkedin className="h-3.5 w-3.5 shrink-0 text-[#00F0FF]" aria-hidden="true" />
                              <span className="truncate">{formatLinkedinHandle(member.linkedin)}</span>
                              <ExternalLink className="h-3 w-3 shrink-0 opacity-75" aria-hidden="true" />
                            </a> : <span className="font-eyebrow text-xs text-[#DEFFFE]/55">LinkedIn: Not mentioned</span>}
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
