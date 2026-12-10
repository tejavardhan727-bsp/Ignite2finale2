import React from 'react';
import {
  Building2,
  ExternalLink,
  GraduationCap,
  Linkedin,
  Mail,
  Phone,
  Scale,
} from 'lucide-react';
import type { JudgeProfile } from '../../types/portal';

interface JudgesPanelSectionProps {
  judges: JudgeProfile[];
}

export const JudgesPanelSection: React.FC<JudgesPanelSectionProps> = ({ judges }) => {
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {judges.map((judge) => (
        <article
          key={judge.id}
          className="flex flex-col justify-between rounded-xl border border-[#1A7FBF]/55 bg-[#000000]/86 p-6 shadow-[0_14px_38px_rgba(26,127,191,0.16)] backdrop-blur-[2px] transition-colors hover:border-[#00F0FF]"
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-[#3F5781]/40 pb-3.5">
              <span className="font-eyebrow text-xs font-bold tracking-[0.16em] text-[#00F0FF] uppercase">
                {judge.seatCode}
              </span>
              <Scale className="h-4 w-4 text-[#44CCFF]" aria-hidden="true" />
            </div>

            <div>
              <h3 className="font-heading text-2xl font-semibold text-[#FFFFFF] uppercase sm:text-[28px]">
                {judge.name}
              </h3>
              <p className="mt-1 font-sans text-sm font-semibold text-[#44CCFF]">
                {judge.designation}
              </p>
            </div>

            <div className="space-y-2.5 border-t border-[#3F5781]/35 pt-4 text-sm text-[#DEFFFE]/90">
              <div className="flex items-start gap-2.5">
                <GraduationCap
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#00F0FF]"
                  aria-hidden="true"
                />
                <span>{judge.department}</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Building2
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#00F0FF]"
                  aria-hidden="true"
                />
                <span>{judge.college}</span>
              </div>
            </div>

            <div className="space-y-2 border-t border-[#3F5781]/35 pt-4 text-xs text-[#DEFFFE]/90">
              <a
                href={`tel:${judge.phone.replace(/\s+/g, '')}`}
                className="font-eyebrow flex items-center gap-2.5 font-semibold tabular-nums transition-colors hover:text-[#00F0FF]"
              >
                <Phone className="h-3.5 w-3.5 shrink-0 text-[#44CCFF]" aria-hidden="true" />
                <span>{judge.phone}</span>
              </a>
              <a
                href={`mailto:${judge.email}`}
                className="font-eyebrow flex items-center gap-2.5 font-semibold transition-colors hover:text-[#00F0FF]"
              >
                <Mail className="h-3.5 w-3.5 shrink-0 text-[#44CCFF]" aria-hidden="true" />
                <span className="truncate">{judge.email}</span>
              </a>
              <a
                href={judge.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="font-eyebrow inline-flex items-center gap-2.5 font-semibold text-[#44CCFF] transition-colors hover:text-[#00F0FF]"
              >
                <Linkedin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>LinkedIn Profile</span>
                <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
};
