import React from 'react';
import {
  Building2,
  ExternalLink,
  GraduationCap,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Shield,
  UserRound,
} from 'lucide-react';
import type { ParticipantTeam, VolunteerProfile } from '../../types/portal';

interface AssignedVolunteersSectionProps {
  team: ParticipantTeam | null;
  volunteer: VolunteerProfile | null;
}

export const AssignedVolunteersSection: React.FC<AssignedVolunteersSectionProps> = ({
  team,
  volunteer,
}) => {
  if (!team || !volunteer) {
    return (
      <div className="rounded-xl border border-[#3F5781]/50 bg-[#000000]/85 px-6 py-14 text-center backdrop-blur-[2px]">
        <Shield className="mx-auto h-8 w-8 text-[#00F0FF]/70" aria-hidden="true" />
        <h3 className="mt-3 font-heading text-2xl font-semibold text-[#FFFFFF] uppercase">
          No Volunteer Assigned Yet
        </h3>
        <p className="mx-auto mt-1.5 max-w-md font-sans text-base text-[#DEFFFE]/75">
          Your assigned coordinator details will appear here once linked to your team.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="rounded-xl border border-[#1A7FBF]/55 bg-[#000000]/86 p-6 shadow-[0_18px_46px_rgba(26,127,191,0.18)] backdrop-blur-[2px] sm:p-8">
        <div className="flex flex-col justify-between gap-6 border-b border-[#3F5781]/45 pb-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4 sm:gap-5">
            {/* Dedicated Volunteer Photo Position */}
            <div className="relative flex h-24 w-24 shrink-0 flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-[#44CCFF]/65 bg-gradient-to-b from-[#1A7FBF]/25 to-[#000000] shadow-[0_0_24px_rgba(0,240,255,0.22)] sm:h-28 sm:w-28">
              {volunteer.photoSrc ? (
                <img
                  src={volunteer.photoSrc}
                  alt={`${volunteer.name} portrait`}
                  className="h-full w-full object-cover"
                />
              ) : (
                <>
                  <UserRound
                    className="h-10 w-10 text-[#00F0FF] sm:h-11 sm:w-11"
                    aria-hidden="true"
                  />
                  <span className="font-eyebrow mt-1.5 text-[10px] font-bold tracking-[0.16em] text-[#DEFFFE]/75 uppercase">
                    Photo
                  </span>
                </>
              )}
            </div>

            <div>
              <div className="font-eyebrow text-xs font-bold tracking-[0.18em] text-[#00F0FF] uppercase">
                Assigned Volunteer
              </div>
              <h2 className="font-display mt-1 text-4xl tracking-wide text-[#FFFFFF] uppercase [text-shadow:0_0_20px_rgba(0,240,255,0.35)] sm:text-5xl">
                {volunteer.name}
              </h2>
              <p className="mt-1 font-sans text-sm text-[#DEFFFE]/80">
                Team: <span className="font-semibold text-[#FFFFFF]">{team.teamName}</span>
              </p>
            </div>
          </div>

          <a
            href={`tel:${volunteer.contactPhone.replace(/\s+/g, '')}`}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#00F0FF] px-5 py-3 font-sans text-sm font-semibold text-[#000000] whitespace-nowrap shadow-[0_0_24px_rgba(0,240,255,0.45)] transition-colors hover:bg-[#DEFFFE]"
          >
            <Phone className="h-4 w-4" aria-hidden="true" />
            Call Volunteer
          </a>
        </div>

        <dl className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="space-y-1">
            <dt className="font-eyebrow flex items-center gap-2 text-[11px] font-semibold tracking-wider text-[#44CCFF] uppercase sm:text-xs">
              <Building2 className="h-3.5 w-3.5 text-[#00F0FF]" aria-hidden="true" />
              College
            </dt>
            <dd className="font-sans text-base font-medium text-[#FFFFFF]">
              {volunteer.college}
            </dd>
          </div>

          <div className="space-y-1">
            <dt className="font-eyebrow flex items-center gap-2 text-[11px] font-semibold tracking-wider text-[#44CCFF] uppercase sm:text-xs">
              <GraduationCap className="h-3.5 w-3.5 text-[#00F0FF]" aria-hidden="true" />
              Department
            </dt>
            <dd className="font-sans text-base font-medium text-[#FFFFFF]">
              {volunteer.department}
            </dd>
          </div>

          <div className="space-y-1">
            <dt className="font-eyebrow flex items-center gap-2 text-[11px] font-semibold tracking-wider text-[#44CCFF] uppercase sm:text-xs">
              <Phone className="h-3.5 w-3.5 text-[#00F0FF]" aria-hidden="true" />
              Mobile Number
            </dt>
            <dd>
              <a
                href={`tel:${volunteer.contactPhone.replace(/\s+/g, '')}`}
                className="font-eyebrow text-sm font-semibold tabular-nums text-[#00F0FF] transition-colors hover:text-[#FFFFFF]"
              >
                {volunteer.contactPhone}
              </a>
            </dd>
          </div>

          <div className="space-y-1">
            <dt className="font-eyebrow flex items-center gap-2 text-[11px] font-semibold tracking-wider text-[#44CCFF] uppercase sm:text-xs">
              <Mail className="h-3.5 w-3.5 text-[#00F0FF]" aria-hidden="true" />
              Email
            </dt>
            <dd>
              <a
                href={`mailto:${volunteer.contactEmail}`}
                className="font-eyebrow block truncate text-sm font-semibold text-[#DEFFFE] transition-colors hover:text-[#00F0FF]"
              >
                {volunteer.contactEmail}
              </a>
            </dd>
          </div>

          <div className="space-y-1">
            <dt className="font-eyebrow flex items-center gap-2 text-[11px] font-semibold tracking-wider text-[#44CCFF] uppercase sm:text-xs">
              <Linkedin className="h-3.5 w-3.5 text-[#00F0FF]" aria-hidden="true" />
              LinkedIn
            </dt>
            <dd>
              <a
                href={volunteer.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="font-eyebrow inline-flex items-center gap-1.5 text-sm font-semibold text-[#44CCFF] transition-colors hover:text-[#00F0FF]"
              >
                <span>View LinkedIn Profile</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </dd>
          </div>

          <div className="space-y-1">
            <dt className="font-eyebrow flex items-center gap-2 text-[11px] font-semibold tracking-wider text-[#44CCFF] uppercase sm:text-xs">
              <MapPin className="h-3.5 w-3.5 text-[#00F0FF]" aria-hidden="true" />
              Station
            </dt>
            <dd className="font-sans text-base font-medium text-[#DEFFFE]/90">
              {volunteer.stationLocation}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
};
