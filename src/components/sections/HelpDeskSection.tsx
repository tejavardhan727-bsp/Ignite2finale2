import React from 'react';
import { UserRound, Users } from 'lucide-react';
import type { OrganisingMember } from '../../types/portal';

interface HelpDeskSectionProps {
  organisingTeam: OrganisingMember[];
}

const GROUP_ORDER: Array<'Faculty' | 'Organising Team'> = [
  'Faculty',
  'Organising Team',
];

const GROUP_LABELS: Record<'Faculty' | 'Organising Team', string> = {
  Faculty: 'Faculty Coordinators',
  'Organising Team': 'Organising Team',
};

export const HelpDeskSection: React.FC<HelpDeskSectionProps> = ({ organisingTeam }) => {
  const visibleMembers = organisingTeam.filter(
    (m) => m.group === 'Faculty' || m.group === 'Organising Team'
  );

  return (
    <div className="space-y-10">
      <div className="flex flex-col justify-between gap-3 border-b border-[#3F5781]/45 pb-5 sm:flex-row sm:items-end">
        <div className="space-y-1.5">
          <div className="font-eyebrow flex items-center gap-2 text-xs font-bold tracking-[0.18em] text-[#00F0FF] uppercase sm:text-[13px]">
            <Users className="h-4 w-4" aria-hidden="true" />
            <span>Help Desk</span>
          </div>
          <h2 className="font-display text-4xl tracking-wide text-[#FFFFFF] uppercase [text-shadow:0_0_22px_rgba(0,240,255,0.35)] sm:text-5xl">
            Faculty Coordinators &amp; Organising Team
          </h2>
        </div>
        <span className="font-eyebrow text-xs font-bold tabular-nums text-[#44CCFF] uppercase">
          {visibleMembers.length} Members
        </span>
      </div>

      {GROUP_ORDER.map((groupKey) => {
        const members = visibleMembers.filter((m) => m.group === groupKey);
        if (members.length === 0) return null;

        return (
          <section key={groupKey} className="space-y-5">
            <div className="flex items-baseline justify-between border-b border-[#3F5781]/35 pb-2.5">
              <h3 className="font-heading text-2xl font-semibold text-[#FFFFFF] uppercase sm:text-3xl">
                {GROUP_LABELS[groupKey]}
              </h3>
              <span className="font-eyebrow text-xs font-bold tabular-nums text-[#00F0FF] uppercase">
                {members.length}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {members.map((member) => (
                <article
                  key={member.id}
                  className="group flex flex-col overflow-hidden rounded-xl border border-[#1A7FBF]/55 bg-[#000000]/86 shadow-[0_12px_34px_rgba(26,127,191,0.16)] backdrop-blur-[2px] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#00F0FF] hover:shadow-[0_14px_38px_rgba(0,240,255,0.22)]"
                >
                  <div className="relative aspect-[4/5] w-full overflow-hidden bg-[radial-gradient(circle_at_50%_42%,rgba(26,127,191,0.28)_0%,rgba(6,16,32,0.88)_68%,rgba(0,0,0,0.96)_100%)]">
                    <div
                      className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(0,240,255,0.14),transparent_65%)] opacity-70 transition-opacity duration-300 group-hover:opacity-100"
                      aria-hidden="true"
                    />
                    {member.photoSrc ? (
                      <img
                        src={member.photoSrc}
                        alt={member.name}
                        loading="lazy"
                        className="relative z-10 h-full w-full object-contain object-bottom transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="relative z-10 flex h-full w-full items-center justify-center">
                        <UserRound className="h-16 w-16 text-[#44CCFF]/65" aria-hidden="true" />
                      </div>
                    )}
                    <div
                      className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-8 bg-gradient-to-t from-[#000000]/90 to-transparent"
                      aria-hidden="true"
                    />
                  </div>

                  <div className="flex flex-1 flex-col justify-center border-t border-[#1A7FBF]/40 px-3.5 py-3 text-center">
                    <h4 className="font-heading text-base leading-tight font-semibold tracking-wide text-[#FFFFFF] uppercase sm:text-lg">
                      {member.name}
                    </h4>
                    <p className="font-eyebrow mt-1 text-[11px] font-bold tracking-[0.12em] text-[#44CCFF] uppercase">
                      {member.role}
                    </p>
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
