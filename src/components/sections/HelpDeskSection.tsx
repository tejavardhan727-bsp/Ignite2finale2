import React from 'react';
import {
  Building2,
  ExternalLink,
  GraduationCap,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  UserRound,
  Users,
} from 'lucide-react';
import type { OrganisingMember } from '../../types/portal';

interface HelpDeskSectionProps {
  organisingTeam: OrganisingMember[];
}

const GROUP_ORDER: Array<'Faculty' | 'Organising Team' | 'Volunteer'> = [
  'Faculty',
  'Organising Team',
  'Volunteer',
];

const GROUP_LABELS: Record<'Faculty' | 'Organising Team' | 'Volunteer', string> = {
  Faculty: 'Faculty Coordinators',
  'Organising Team': 'Organising Team',
  Volunteer: 'Volunteers',
};

export const HelpDeskSection: React.FC<HelpDeskSectionProps> = ({ organisingTeam }) => {
  return (
    <div className="space-y-10">
      <div className="flex flex-col justify-between gap-3 border-b border-[#3F5781]/45 pb-5 sm:flex-row sm:items-end">
        <div className="space-y-1.5">
          <div className="font-eyebrow flex items-center gap-2 text-xs font-bold tracking-[0.18em] text-[#00F0FF] uppercase sm:text-[13px]">
            <Users className="h-4 w-4" aria-hidden="true" />
            <span>Total Organising Team</span>
          </div>
          <h2 className="font-display text-4xl tracking-wide text-[#FFFFFF] uppercase [text-shadow:0_0_22px_rgba(0,240,255,0.35)] sm:text-5xl">
            Faculty · Organising Team · Volunteers
          </h2>
        </div>
        <span className="font-eyebrow text-xs font-bold tabular-nums text-[#44CCFF] uppercase">
          {organisingTeam.length} Members
        </span>
      </div>

      {GROUP_ORDER.map((groupKey) => {
        const members = organisingTeam.filter((m) => (m.group ?? 'Organising Team') === groupKey);
        if (members.length === 0) return null;

        return (
          <section key={groupKey} className="space-y-4">
            <div className="flex items-baseline justify-between border-b border-[#3F5781]/35 pb-2.5">
              <h3 className="font-heading text-2xl font-semibold text-[#FFFFFF] uppercase sm:text-3xl">
                {GROUP_LABELS[groupKey]}
              </h3>
              <span className="font-eyebrow text-xs font-bold tabular-nums text-[#00F0FF] uppercase">
                {members.length}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {members.map((member) => (
                <article
                  key={member.id}
                  className="flex flex-col justify-between rounded-xl border border-[#1A7FBF]/55 bg-[#000000]/86 p-5 shadow-[0_12px_34px_rgba(26,127,191,0.16)] backdrop-blur-[2px] transition-colors hover:border-[#00F0FF]"
                >
                  <div className="space-y-4">
                    <div className="font-eyebrow flex items-center justify-between gap-2 text-xs font-bold tracking-wider uppercase">
                      <span className="text-[#00F0FF]">{member.category}</span>
                      <span className="text-[#44CCFF]">{groupKey}</span>
                    </div>

                    {/* Member Identity Row with Dedicated Photo Position */}
                    <div className="flex items-center gap-3.5">
                      <div className="relative flex h-16 w-16 shrink-0 flex-col items-center justify-center overflow-hidden rounded-xl border border-[#44CCFF]/55 bg-gradient-to-b from-[#1A7FBF]/25 to-[#000000]">
                        {member.photoSrc ? (
                          <img
                            src={member.photoSrc}
                            alt={`${member.name} portrait`}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <>
                            <UserRound className="h-7 w-7 text-[#00F0FF]" aria-hidden="true" />
                            <span className="font-eyebrow mt-0.5 text-[8px] font-bold tracking-widest text-[#DEFFFE]/75 uppercase">
                              Photo
                            </span>
                          </>
                        )}
                      </div>

                      <div className="min-w-0">
                        <h4 className="font-heading truncate text-xl font-semibold text-[#FFFFFF] uppercase sm:text-2xl">
                          {member.name}
                        </h4>
                        <div className="mt-0.5 font-sans text-sm font-semibold text-[#44CCFF]">
                          {member.role}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1.5 border-t border-[#3F5781]/35 pt-3 text-xs text-[#DEFFFE]/88">
                      <div className="flex items-start gap-2">
                        <GraduationCap
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#00F0FF]"
                          aria-hidden="true"
                        />
                        <span>{member.department}</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <Building2
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#00F0FF]"
                          aria-hidden="true"
                        />
                        <span>{member.college}</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <MapPin
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#00F0FF]"
                          aria-hidden="true"
                        />
                        <span>{member.location}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 space-y-2 border-t border-[#3F5781]/35 pt-4 text-xs text-[#DEFFFE]/90">
                    <a
                      href={`tel:${member.phone.replace(/\s+/g, '')}`}
                      className="font-eyebrow flex items-center gap-2 font-semibold tabular-nums transition-colors hover:text-[#00F0FF]"
                    >
                      <Phone className="h-3.5 w-3.5 shrink-0 text-[#44CCFF]" aria-hidden="true" />
                      <span>{member.phone}</span>
                    </a>
                    <a
                      href={`mailto:${member.email}`}
                      className="font-eyebrow flex items-center gap-2 font-semibold transition-colors hover:text-[#00F0FF]"
                    >
                      <Mail className="h-3.5 w-3.5 shrink-0 text-[#44CCFF]" aria-hidden="true" />
                      <span className="truncate">{member.email}</span>
                    </a>
                    <a
                      href={member.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-eyebrow inline-flex items-center gap-2 font-semibold text-[#44CCFF] transition-colors hover:text-[#00F0FF]"
                    >
                      <Linkedin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>LinkedIn Profile</span>
                      <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
};
