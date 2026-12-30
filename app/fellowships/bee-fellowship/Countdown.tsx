"use client";

import { useEffect, useState } from "react";

const SESSION_START = new Date("2027-01-09T08:00:00+08:00").getTime();

function getTimeParts(milliseconds: number) {
  const totalSeconds = Math.floor(milliseconds / 1000);

  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}

export default function BeeFellowshipCountdown() {
  const [remaining, setRemaining] = useState<number | null>(null);

  useEffect(() => {
    const updateCountdown = () => {
      const next = Math.max(SESSION_START - Date.now(), 0);
      setRemaining(next);

      if (next === 0) {
        window.clearInterval(interval);
      }
    };

    const interval = window.setInterval(updateCountdown, 1000);
    updateCountdown();

    return () => window.clearInterval(interval);
  }, []);

  const time = remaining === null ? null : getTimeParts(remaining);
  const units = [
    { label: "Days", value: time?.days ?? "--" },
    { label: "Hours", value: time ? String(time.hours).padStart(2, "0") : "--" },
    { label: "Minutes", value: time ? String(time.minutes).padStart(2, "0") : "--" },
    { label: "Seconds", value: time ? String(time.seconds).padStart(2, "0") : "--" },
  ];

  return (
    <section className="bg-cream px-6 py-16 md:px-10 md:py-20">
      <div className="mx-auto max-w-5xl">
        <div className="rounded-3xl bg-maroon px-6 py-10 text-center text-cream shadow-xl md:px-12 md:py-14">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-gold">
            Pioneer Batch 2027
          </p>

          <h2 className="mt-4 text-3xl font-bold leading-tight md:text-4xl">
            Our first session begins in
          </h2>

          <p className="mt-4 text-base text-cream/75 md:text-lg">
            Saturday, January 9, 2027 at 8:00 AM
            <span className="block text-sm text-cream/60">Philippine Time (UTC+8)</span>
          </p>

          <div
            className="mt-9 grid grid-cols-4 gap-2 sm:gap-4"
            role="timer"
            aria-live="off"
            aria-label={time ? `${time.days} days, ${time.hours} hours, ${time.minutes} minutes, and ${time.seconds} seconds until the first session` : "Countdown loading"}
          >
            {units.map((unit) => (
              <div
                key={unit.label}
                className="rounded-2xl border border-gold/25 bg-white/5 px-2 py-5 sm:px-4 sm:py-7"
              >
                <p className="text-3xl font-bold tabular-nums text-gold sm:text-5xl md:text-6xl">
                  {unit.value}
                </p>
                <p className="mt-2 text-[10px] font-bold uppercase tracking-[0.12em] text-cream/65 sm:text-xs sm:tracking-[0.2em]">
                  {unit.label}
                </p>
              </div>
            ))}
          </div>

          {remaining === 0 ? (
            <p className="mt-8 text-lg font-semibold text-gold">
              The first session has begun. See you there!
            </p>
          ) : (
            <p className="mt-8 text-sm text-cream/60">
              Get ready for a new BEEginning.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
