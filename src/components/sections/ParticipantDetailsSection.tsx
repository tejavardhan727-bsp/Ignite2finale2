import React, { useMemo } from 'react';
import { generateCouponQrMatrix } from '../../utils/qrGenerator';
import { downloadTeamProfileQrSheet } from '../../utils/teamQrDownload';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  SlidersHorizontal,
} from 'lucide-react';
import type { ParticipantTeam } from '../../types/portal';

interface ParticipantDetailsSectionProps {
  team: ParticipantTeam | null;
  allTeams: ParticipantTeam[];
  onOpenEditor?: () => void;
}

const TeamProfileQr: React.FC<{ value: string; teamName: string }> = ({ value, teamName }) => {
  const matrix = useMemo(() => generateCouponQrMatrix(value), [value]);
  const quiet = 2;
  const total = matrix.size + quiet * 2;
  return (
    <div className="flex items-center gap-4 rounded-xl border border-[#1A7FBF]/55 bg-[#000000]/85 p-4">
      <svg viewBox={`0 0 ${total} ${total}`} role="img" aria-label={`Profile QR code for ${teamName}`} shapeRendering="crispEdges" className="h-28 w-28 shrink-0 rounded bg-white p-1.5">
        <rect width={total} height={total} fill="#FFFFFF" />
        {matrix.modules.map((row, r) => row.map((dark, c) => dark ? (
          <rect key={`${r}-${c}`} x={c + quiet} y={r + quiet} width={1} height={1} fill="#000000" />
        ) : null))}
      </svg>
      <div>
        <div className="font-eyebrow text-[11px] font-bold tracking-[0.16em] text-[#00F0FF] uppercase">Team Profile QR</div>
        <p className="mt-1 text-sm text-[#DEFFFE]/80">Scan to open this team's live IGNITE 2.0 profile.</p>
        <button type="button" onClick={() => downloadTeamProfileQrSheet(value, teamName)} className="mt-3 inline-flex items-center rounded-lg border border-[#00F0FF]/55 px-3 py-2 text-xs font-semibold text-[#00F0FF] transition hover:bg-[#00F0FF]/10">Download A4 QR Sheet</button>
      </div>
    </div>
  );
};

function formatLinkedinHandle(url: string): string {
  try {
    const parsed = new URL(url);
    return parsed.pathname.replace(/^\/+|\/+$/g, '') || 'LinkedIn Profile';
  } catch {
    return url;
  }
}

const OFFICIAL_TEAM_NUMBERS: Record<string, number> = {
  biobloom:1,kilbsys:2,glorex:3,biocircuits:4,infiniteignity:5,ign8:6,hawks:7,vanguardiff:8,elevatex:9,schrodingerscat:10,hector44:11,alpha:12,teamlevana:13,squad:14,darkdecoders:15,ccoda:16,nexusfirst:17,ripplers:18,famstrix:19,logicloop:20,embeddedrebels:21,quadrant:22,raghava:23,techhunters:24,quantumminds:25,cigazz:26,gandivax:27,localx:28,bitblazers:29,zinia:30,revoltx:31,teamnexus:32,thermotech:33,
};
const getOfficialTeamNumber = (name: string, fallback: number) => OFFICIAL_TEAM_NUMBERS[name.toLowerCase().replace(/[^a-z0-9]/g, '')] ?? fallback;

export const ParticipantDetailsSection: React.FC<ParticipantDetailsSectionProps> = ({
  team,
  allTeams,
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
          <div className="mb-2 font-eyebrow text-xs font-bold tracking-[0.2em] text-[#00F0FF] uppercase">Team {String(team.teamNumber || 1).padStart(2, '0')}</div>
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

      {/* Registration & Check-In Status Section */}
      <section
        aria-label="Registration Status"
        className="rounded-xl border border-[#1A7FBF]/55 bg-[#000000]/85 p-5 shadow-[0_10px_30px_rgba(26,127,191,0.14)] backdrop-blur-[2px] sm:p-6"
      >
        <div className="font-eyebrow text-xs font-bold tracking-[0.18em] text-[#00F0FF] uppercase sm:text-[13px]">
          Final Check-In Status
        </div>

        <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 sm:items-center">
          <div className="flex items-start gap-3.5">
            {team.checkedIn ? (
              <CheckCircle2
                className="mt-0.5 h-6 w-6 shrink-0 text-[#34D399]"
                aria-hidden="true"
              />
            ) : (
              <Clock
                className="mt-0.5 h-6 w-6 shrink-0 text-[#FBBF24]"
                aria-hidden="true"
              />
            )}
            <div>
              <div className="font-eyebrow text-[11px] font-semibold tracking-wider text-[#44CCFF] uppercase">
                Final Check-In Status
              </div>
              <div
                className={`mt-1 font-heading text-2xl font-semibold tracking-wide uppercase sm:text-[26px] ${
                  team.checkedIn ? 'text-[#34D399]' : 'text-[#FBBF24]'
                }`}
              >
                {team.checkedIn ? 'Final Check-In Complete' : 'Awaiting Final Check-In'}
              </div>
              <p className="mt-1 font-sans text-xs leading-relaxed text-[#DEFFFE]/75 sm:text-sm">
                {team.checkedIn
                  ? 'Final check-in confirmed by the registration team.'
                  : 'Final check-in is pending at the registration desk.'}
              </p>
              {team.checkedIn && team.checkedInAt && <p className="mt-2 font-sans text-xs text-[#34D399]">Checked in at {new Date(team.checkedInAt).toLocaleString()}</p>}
            </div>
          </div>

          <div className="border-t border-[#3F5781]/35 pt-4 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-6">
            <div className="font-eyebrow text-[11px] font-semibold tracking-wider text-[#44CCFF] uppercase">
              Registration Standing
            </div>
            <div className="mt-1 font-heading text-xl font-semibold tracking-wide text-[#FFFFFF] uppercase sm:text-2xl">
              {team.registrationStatus || 'Confirmed Finalist'}
            </div>
            {team.registrationId && (
              <div className="font-eyebrow mt-1 text-xs font-semibold tracking-wider text-[#DEFFFE]/70 uppercase">
                ID: {team.registrationId}
              </div>
            )}
          </div>
        </div>
      </section>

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
          {team.degree && (
            <div>
              <dt className="font-eyebrow text-[11px] font-semibold tracking-wider text-[#44CCFF] uppercase sm:text-xs">Degree</dt>
              <dd className="mt-1 font-sans text-sm font-medium text-[#FFFFFF] sm:text-base">{team.degree}</dd>
            </div>
          )}
          {team.teamSize && (
            <div>
              <dt className="font-eyebrow text-[11px] font-semibold tracking-wider text-[#44CCFF] uppercase sm:text-xs">Registered Team Size</dt>
              <dd className="mt-1 font-sans text-sm font-medium text-[#FFFFFF] sm:text-base">{team.teamSize} participants</dd>
            </div>
          )}
          {team.offlineParticipation && (
            <div>
              <dt className="font-eyebrow text-[11px] font-semibold tracking-wider text-[#44CCFF] uppercase sm:text-xs">Offline Participation · 14 Dec</dt>
              <dd className="mt-1 font-sans text-sm font-medium text-[#FFFFFF] sm:text-base">{team.offlineParticipation}</dd>
            </div>
          )}
        </dl>
      </div>

      <TeamProfileQr value={window.location.origin + '/finalists/' + encodeURIComponent(team.profileKey)} teamName={team.teamName} />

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

              <dl className="grid min-w-0 grid-cols-1 gap-3 text-xs text-[#DEFFFE]/90">
                <div className="grid min-w-0 grid-cols-[82px_minmax(0,1fr)] items-start gap-2">
                  <dt className="font-eyebrow text-[#44CCFF]">Email</dt>
                  <dd className="min-w-0 break-all">{member.email ? <a href={`mailto:${member.email}`} className="font-semibold hover:text-[#44CCFF]">{member.email}</a> : <span className="text-[#DEFFFE]/55">Not mentioned</span>}</dd>
                </div>
                <div className="grid min-w-0 grid-cols-[82px_minmax(0,1fr)] items-start gap-2">
                  <dt className="font-eyebrow text-[#44CCFF]">Mobile</dt>
                  <dd className="min-w-0 break-words">{member.phone ? <a href={`tel:${member.phone.replace(/[^+\d]/g, '')}`} className="font-semibold hover:text-[#44CCFF]">{member.phone}</a> : <span className="text-[#DEFFFE]/55">Not mentioned</span>}</dd>
                </div>
                <div className="grid min-w-0 grid-cols-[82px_minmax(0,1fr)] items-start gap-2">
                  <dt className="font-eyebrow text-[#44CCFF]">LinkedIn</dt>
                  <dd className="min-w-0 break-all">{member.linkedin && /^https?:\/\//i.test(member.linkedin) ? <a href={member.linkedin} target="_blank" rel="noopener noreferrer" className="inline-flex min-w-0 items-start gap-1.5 font-semibold text-[#44CCFF] hover:text-[#00F0FF]"><span className="break-all">{formatLinkedinHandle(member.linkedin)}</span><ExternalLink className="mt-0.5 h-3 w-3 shrink-0 opacity-75" aria-hidden="true" /></a> : <span className="text-[#DEFFFE]/55">Not mentioned</span>}</dd>
                </div>
              </dl>            </article>
          ))}
        </div>
      </div>

      {/* Event-wide participant roster: visible on every individual team profile */}
      <section className="space-y-5 border-t border-[#3F5781]/45 pt-8" aria-label="All event participants">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-eyebrow text-xs font-bold tracking-[0.18em] text-[#00F0FF] uppercase">IGNITE 2.0 · Event directory</p>
            <h3 className="mt-2 font-heading text-2xl font-semibold text-[#FFFFFF] uppercase sm:text-3xl">All Event Participants</h3>
            <p className="mt-2 max-w-2xl font-sans text-sm leading-relaxed text-[#DEFFFE]/65">Every participant from every finalist team, not just the members of this team.</p>
          </div>
          <span className="font-eyebrow text-xs font-semibold tracking-wider text-[#44CCFF]">{allTeams.reduce((count, item) => count + item.members.length, 0)} participants · {allTeams.length} teams</span>
        </div>
        <div className="space-y-4">
          {[...allTeams].map((eventTeam, teamIndex) => {
            const number = getOfficialTeamNumber(eventTeam.teamName, teamIndex + 1);
            return (
              <article key={eventTeam.teamId || eventTeam.profileKey} className="rounded-xl border border-[#1A7FBF]/45 bg-[#000000]/80 p-4 sm:p-5">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#3F5781]/35 pb-3">
                  <div>
                    <p className="font-eyebrow text-[11px] font-bold tracking-[0.16em] text-[#00F0FF]">TEAM {String(number).padStart(2, '0')}</p>
                    <h4 className="mt-1 font-heading text-lg font-semibold text-white uppercase">{eventTeam.teamName}</h4>
                  </div>
                  <span className="font-sans text-xs text-[#44CCFF]/80">{eventTeam.track || 'Track not listed'}</span>
                </div>
                {eventTeam.members.length ? (
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {eventTeam.members.map((participant, participantIndex) => (
                      <div key={participant.id} className="flex min-w-0 items-center justify-between gap-3 rounded-lg border border-white/10 bg-white/[.03] px-3 py-3">
                        <div className="min-w-0">
                          <p className="truncate font-sans text-sm font-semibold text-white">{participant.name}</p>
                          <p className="mt-0.5 font-eyebrow text-[10px] text-[#DEFFFE]/50">{participant.isLeader ? 'Team Lead' : 'Participant'}{participant.department ? ' · ' + participant.department : ''}</p>
                        </div>
                        {participant.linkedin && /^https?:\\/\\//i.test(participant.linkedin) ? (
                          <a href={participant.linkedin} target="_blank" rel="noopener noreferrer" aria-label={participant.name + ' LinkedIn profile'} className="shrink-0 rounded-md p-1.5 text-[#44CCFF] transition hover:bg-[#00F0FF]/10 hover:text-[#00F0FF]"><ExternalLink className="h-4 w-4" aria-hidden="true" /></a>
                        ) : <span className="shrink-0 font-sans text-[10px] text-[#DEFFFE]/35">No LinkedIn</span>}
                      </div>
                    ))}
                  </div>
                ) : <p className="font-sans text-xs text-[#DEFFFE]/45">Participant details are not available for this team yet.</p>}
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};

