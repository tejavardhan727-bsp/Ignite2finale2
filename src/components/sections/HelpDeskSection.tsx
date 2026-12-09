import React, { useState } from 'react';
import {
  AlertTriangle,
  ChevronDown,
  Compass,
  Mail,
  MapPin,
  Phone,
} from 'lucide-react';
import type { FaqItem, HelpDeskContact } from '../../types/portal';

interface HelpDeskSectionProps {
  contacts: HelpDeskContact[];
  faqs: FaqItem[];
}

const WAYFINDING_STEPS = [
  {
    step: '01',
    landmark: 'Main Innovation Auditorium Exit (East Doors)',
    detail: 'Proceed straight along the Exhibition Gallery spine past Finalist Bays 01–15.',
  },
  {
    step: '02',
    landmark: 'Central Glass Atrium Concourse',
    detail: 'Follow overhead emerald floor directional markers toward the Ground Floor Reception.',
  },
  {
    step: '03',
    landmark: 'IGNITE 2.0 Central Help Desk (Counter A & B)',
    detail: 'Located directly opposite the Hospitality Lounge stairs (approx. 90 seconds walk).',
  },
];

export const HelpDeskSection: React.FC<HelpDeskSectionProps> = ({ contacts, faqs }) => {
  const [openFaqId, setOpenFaqId] = useState<string | null>(faqs[0]?.id ?? null);

  return (
    <div className="space-y-10">
      {/* Support Directory */}
      <div className="space-y-4">
        <div className="space-y-1.5">
          <div className="font-eyebrow text-xs font-bold tracking-[0.18em] text-emerald-300 uppercase sm:text-[13px]">
            Operations &amp; Support Desks
          </div>
          <p className="max-w-2xl font-sans text-base leading-relaxed text-[#B2C0B8]">
            Direct escalation contacts for coordination, stage AV/network support, registration,
            hospitality, and urgent campus medical or safety assistance.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {contacts.map((contact) => {
            const isEmergency = Boolean(contact.priority);
            return (
              <article
                key={contact.id}
                className={`flex flex-col justify-between rounded-xl border p-5 backdrop-blur-[2px] ${
                  isEmergency
                    ? 'border-amber-400/35 bg-[#15110B]/88'
                    : 'border-white/[0.08] bg-[#070909]/84'
                }`}
              >
                <div className="space-y-3">
                  <div className="font-eyebrow flex items-center justify-between gap-2 text-xs font-bold tracking-wider uppercase">
                    <span className={isEmergency ? 'text-amber-300' : 'text-emerald-300'}>
                      {contact.category}
                    </span>
                    {isEmergency && (
                      <span className="inline-flex items-center gap-1 text-[11px] text-amber-300">
                        <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                        Priority
                      </span>
                    )}
                  </div>

                  <div>
                    <h4 className="font-heading text-2xl font-semibold text-[#F4F8F6] uppercase">
                      {contact.deskTitle}
                    </h4>
                    <div className="mt-1 font-sans text-sm text-[#8D9D94]">{contact.contactLabel}</div>
                  </div>
                </div>

                <div className="mt-5 space-y-2 border-t border-white/[0.08] pt-4 text-xs text-[#C1CEC7]">
                  <div className="font-eyebrow flex items-center gap-2 font-semibold tabular-nums">
                    <Phone className="h-3.5 w-3.5 shrink-0 text-emerald-400/75" aria-hidden="true" />
                    <span>{contact.phone}</span>
                  </div>
                  <div className="font-eyebrow flex items-center gap-2 font-semibold">
                    <Mail className="h-3.5 w-3.5 shrink-0 text-emerald-400/75" aria-hidden="true" />
                    <span className="truncate">{contact.email}</span>
                  </div>
                  <div className="flex items-center gap-2 font-sans text-sm text-[#97A79E]">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-emerald-400/75" aria-hidden="true" />
                    <span>{contact.location}</span>
                  </div>
                  <div className="font-eyebrow pt-1 text-[11px] font-semibold text-[#7A8A81]">
                    {contact.availability}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Location & Directions + FAQ Split */}
      <div className="grid grid-cols-1 gap-8 border-t border-white/[0.08] pt-8 lg:grid-cols-12">
        {/* Indoor Venue Directions */}
        <div className="space-y-4 lg:col-span-5">
          <div className="flex items-center gap-2 text-emerald-300">
            <Compass className="h-4 w-4" aria-hidden="true" />
            <span className="font-eyebrow text-xs font-bold tracking-[0.18em] uppercase sm:text-[13px]">
              Venue Location &amp; Wayfinding
            </span>
          </div>

          <h3 className="font-heading text-2xl font-semibold text-[#F4F8F6] uppercase sm:text-3xl">
            Directions to the Central Help Desk
          </h3>

          <p className="font-sans text-base leading-relaxed text-[#A5B4AC]">
            Central Command and Registration Assistance operate continuously inside the Ground
            Floor Glass Atrium directly between the Auditorium and Exhibition Hall.
          </p>

          <ol className="space-y-4 border-t border-white/[0.08] pt-4">
            {WAYFINDING_STEPS.map((item) => (
              <li key={item.step} className="flex items-start gap-3.5">
                <span className="font-eyebrow text-xs font-bold tabular-nums text-emerald-300">
                  {item.step}
                </span>
                <div>
                  <div className="font-sans text-base font-semibold text-[#EAF2EE]">
                    {item.landmark}
                  </div>
                  <p className="mt-0.5 font-sans text-sm leading-relaxed text-[#8C9C93]">
                    {item.detail}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        {/* Frequently Asked Questions */}
        <div className="space-y-4 lg:col-span-7">
          <div className="flex items-baseline justify-between">
            <h3 className="font-heading text-2xl font-semibold text-[#F4F8F6] uppercase sm:text-3xl">
              Frequently Asked Questions
            </h3>
            <span className="font-eyebrow text-xs font-semibold tabular-nums text-[#819188] uppercase">
              {faqs.length} Topics
            </span>
          </div>

          <div className="divide-y divide-white/[0.08] rounded-xl border border-white/[0.08] bg-[#070909]/84 backdrop-blur-[2px]">
            {faqs.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div key={faq.id}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-white/[0.02]"
                  >
                    <div>
                      <div className="font-eyebrow text-[11px] font-bold tracking-[0.14em] text-emerald-300/85 uppercase">
                        {faq.category}
                      </div>
                      <div className="mt-0.5 font-sans text-base font-semibold text-[#F0F6F3]">
                        {faq.question}
                      </div>
                    </div>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#8B9C93] transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-emerald-300' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-5 font-sans text-base leading-relaxed text-[#AAB8B0]">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
