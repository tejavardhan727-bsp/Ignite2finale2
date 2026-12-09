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
      <div className="rounded-xl border border-white/[0.08] bg-[#070909]/84 px-6 py-14 text-center backdrop-blur-[2px]">
        <Shield className="mx-auto h-8 w-8 text-emerald-400/60" aria-hidden="true" />
        <h3 className="mt-3 font-heading text-2xl font-semibold text-[#F2F7F4] uppercase">
          No Volunteer Assigned Yet
        </h3>
        <p className="mx-auto mt-1.5 max-w-md font-sans text-base text-[#8E9E95]">
          Your assigned coordinator details will appear here once linked to your team.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="rounded-xl border border-white/[0.08] bg-[#070909]/86 p-6 backdrop-blur-[2px] sm:p-8">
        <div className="flex flex-col justify-between gap-6 border-b border-white/[0.08] pb-6 sm:flex-row sm:items-center">
          <div>
            <div className="font-eyebrow text-xs font-bold tracking-[0.18em] text-emerald-300 uppercase">
              Assigned Volunteer · {volunteer.volunteerId}
            </div>
            <h2 className="font-display mt-1 text-4xl tracking-wide text-[#F6FAF8] uppercase sm:text-5xl">
              {volunteer.name}
            </h2>
            <p className="mt-1 font-sans text-sm text-[#9FB0A6]">
              Team: <span className="font-semibold text-[#E5EFE9]">{team.teamName}</span> ·{' '}
              <span className="tabular-nums">{team.teamId}</span>
            </p>
          </div>

          <a
            href={`tel:${volunteer.contactPhone.replace(/\s+/g, '')}`}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-emerald-500 px-5 py-3 font-sans text-sm font-semibold text-[#04120C] whitespace-nowrap transition-colors hover:bg-emerald-400"
          >
            <Phone className="h-4 w-4" aria-hidden="true" />
            Call Volunteer
          </a>
        </div>

        <dl className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="space-y-1">
            <dt className="font-eyebrow flex items-center gap-2 text-[11px] font-semibold tracking-wider text-[#7E8E85] uppercase sm:text-xs">
              <Building2 className="h-3.5 w-3.5 text-emerald-400/80" aria-hidden="true" />
              College
            </dt>
            <dd className="font-sans text-base font-medium text-[#EEF5F1]">
              {volunteer.college}
            </dd>
          </div>

          <div className="space-y-1">
            <dt className="font-eyebrow flex items-center gap-2 text-[11px] font-semibold tracking-wider text-[#7E8E85] uppercase sm:text-xs">
              <GraduationCap className="h-3.5 w-3.5 text-emerald-400/80" aria-hidden="true" />
              Department
            </dt>
            <dd className="font-sans text-base font-medium text-[#EEF5F1]">
              {volunteer.department}
            </dd>
          </div>

          <div className="space-y-1">
            <dt className="font-eyebrow flex items-center gap-2 text-[11px] font-semibold tracking-wider text-[#7E8E85] uppercase sm:text-xs">
              <Phone className="h-3.5 w-3.5 text-emerald-400/80" aria-hidden="true" />
              Mobile Number
            </dt>
            <dd>
              <a
                href={`tel:${volunteer.contactPhone.replace(/\s+/g, '')}`}
                className="font-eyebrow text-sm font-semibold tabular-nums text-emerald-300 transition-colors hover:text-emerald-200"
              >
                {volunteer.contactPhone}
              </a>
            </dd>
          </div>

          <div className="space-y-1">
            <dt className="font-eyebrow flex items-center gap-2 text-[11px] font-semibold tracking-wider text-[#7E8E85] uppercase sm:text-xs">
              <Mail className="h-3.5 w-3.5 text-emerald-400/80" aria-hidden="true" />
              Email
            </dt>
            <dd>
              <a
                href={`mailto:${volunteer.contactEmail}`}
                className="font-eyebrow block truncate text-sm font-semibold text-[#E5EFE9] transition-colors hover:text-emerald-300"
              >
                {volunteer.contactEmail}
              </a>
            </dd>
          </div>

          <div className="space-y-1">
            <dt className="font-eyebrow flex items-center gap-2 text-[11px] font-semibold tracking-wider text-[#7E8E85] uppercase sm:text-xs">
              <Linkedin className="h-3.5 w-3.5 text-emerald-400/80" aria-hidden="true" />
              LinkedIn
            </dt>
            <dd>
              <a
                href={volunteer.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="font-eyebrow inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-300 transition-colors hover:text-emerald-200"
              >
                <span>View LinkedIn Profile</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </dd>
          </div>

          <div className="space-y-1">
            <dt className="font-eyebrow flex items-center gap-2 text-[11px] font-semibold tracking-wider text-[#7E8E85] uppercase sm:text-xs">
              <MapPin className="h-3.5 w-3.5 text-emerald-400/80" aria-hidden="true" />
              Station
            </dt>
            <dd className="font-sans text-base font-medium text-[#C8D4CE]">
              {volunteer.stationLocation}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
};
