import React, { useEffect, useState } from 'react';
import type { EventMetaConfig } from '../types/portal';

interface HeroCountdownProps {
  eventConfig: EventMetaConfig;
}

interface TimeParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isLiveOrPast: boolean;
}

function computeTimeParts(targetIso: string): TimeParts {
  const target = new Date(targetIso).getTime();
  if (Number.isNaN(target)) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isLiveOrPast: true };
  }
  const diff = target - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isLiveOrPast: true };
  }
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds, isLiveOrPast: false };
}

export const HeroCountdown: React.FC<HeroCountdownProps> = ({ eventConfig }) => {
  const [parts, setParts] = useState<TimeParts>(() =>
    computeTimeParts(eventConfig.eventDateISO)
  );

  useEffect(() => {
    setParts(computeTimeParts(eventConfig.eventDateISO));
    const timer = window.setInterval(() => {
      setParts(computeTimeParts(eventConfig.eventDateISO));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [eventConfig.eventDateISO]);

  if (parts.isLiveOrPast) {
    return (
      <div className="text-right">
        <div className="font-eyebrow text-xs font-semibold tracking-wider text-[#7F9087] uppercase">
          Competition Window
        </div>
        <div className="mt-1 font-heading text-base font-semibold text-emerald-300 uppercase">
          8-Hour Finale Active
        </div>
      </div>
    );
  }

  const units = [
    { label: 'Days', value: String(parts.days).padStart(2, '0') },
    { label: 'Hrs', value: String(parts.hours).padStart(2, '0') },
    { label: 'Min', value: String(parts.minutes).padStart(2, '0') },
    { label: 'Sec', value: String(parts.seconds).padStart(2, '0') },
  ];

  return (
    <div aria-label="Countdown to IGNITE 2.0">
      <div className="font-eyebrow text-xs font-semibold tracking-wider text-[#7F9087] uppercase">
        Countdown to Launch
      </div>
      <div className="mt-1.5 flex items-baseline gap-3 tabular-nums">
        {units.map((u, idx) => (
          <React.Fragment key={u.label}>
            <div className="flex items-baseline gap-1">
              <span className="font-hero text-xl text-[#F4F9F6] sm:text-2xl">
                {u.value}
              </span>
              <span className="font-eyebrow text-[11px] font-semibold text-[#7D8E85] uppercase">
                {u.label}
              </span>
            </div>
            {idx < units.length - 1 && (
              <span aria-hidden="true" className="text-white/20">
                :
              </span>
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};
