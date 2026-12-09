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
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 border-b border-white/[0.08] pb-6 sm:flex-row sm:items-end">
        <div className="space-y-2">
          <div className="font-eyebrow flex items-center gap-2 text-xs font-bold tracking-wider text-[#8D9D94] uppercase">
            <span className="tabular-nums text-emerald-300">
              {judges.length} Evaluation Jury Members
            </span>
            <span aria-hidden="true">·</span>
            <span>IGNITE 2.0 Final Evaluation Panel</span>
          </div>
          <p className="max-w-2xl font-sans text-base leading-relaxed text-[#B2C0B8]">
            Official judges directory with institutional designations, departments, colleges, and
            direct contact channels.
          </p>
        </div>
      </div>

      {/* 3-Column Judges Profile Grid */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {judges.map((judge) => (
          <article
            key={judge.id}
            className="flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#070909]/84 p-6 backdrop-blur-[2px] transition-colors hover:border-emerald-400/35"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-white/[0.07] pb-3.5">
                <span className="font-eyebrow text-xs font-bold tracking-[0.16em] text-emerald-300 uppercase">
                  {judge.seatCode}
                </span>
                <Scale className="h-4 w-4 text-emerald-400/75" aria-hidden="true" />
              </div>

              <div>
                <h3 className="font-heading text-2xl font-semibold text-[#F6FAF8] uppercase sm:text-[28px]">
                  {judge.name}
                </h3>
                <p className="mt-1 font-sans text-sm font-semibold text-emerald-200/90">
                  {judge.designation}
                </p>
              </div>

              <div className="space-y-2.5 border-t border-white/[0.07] pt-4 text-sm text-[#C1CEC7]">
                <div className="flex items-start gap-2.5">
                  <GraduationCap
                    className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400/75"
                    aria-hidden="true"
                  />
                  <span>{judge.department}</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Building2
                    className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400/75"
                    aria-hidden="true"
                  />
                  <span>{judge.college}</span>
                </div>
              </div>

              <div className="space-y-2 border-t border-white/[0.07] pt-4 text-xs text-[#C1CEC7]">
                <a
                  href={`tel:${judge.phone.replace(/\s+/g, '')}`}
                  className="font-eyebrow flex items-center gap-2.5 font-semibold tabular-nums transition-colors hover:text-emerald-300"
                >
                  <Phone className="h-3.5 w-3.5 shrink-0 text-emerald-400/80" aria-hidden="true" />
                  <span>{judge.phone}</span>
                </a>
                <a
                  href={`mailto:${judge.email}`}
                  className="font-eyebrow flex items-center gap-2.5 font-semibold transition-colors hover:text-emerald-300"
                >
                  <Mail className="h-3.5 w-3.5 shrink-0 text-emerald-400/80" aria-hidden="true" />
                  <span className="truncate">{judge.email}</span>
                </a>
                <a
                  href={judge.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-eyebrow inline-flex items-center gap-2.5 font-semibold text-emerald-300 transition-colors hover:text-emerald-200"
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
    </div>
  );
};
