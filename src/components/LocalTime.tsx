"use client";
import { useSyncExternalStore } from "react";
import { person } from "@/content";

const { from, to, label, offset } = person.hours;
const OFFSET = (offset.startsWith("-") ? -1 : 1) * (Number(offset.slice(1, 3)) * 60 + Number(offset.slice(4, 6))); // minutes east of UTC
const DAY = 24 * 60;

// The current minute, so the block re-renders once a minute and never during server rendering.
const nowMinute = () => Math.floor(Date.now() / 60_000);
const subscribe = (cb: () => void) => { const id = setInterval(cb, 15_000); return () => clearInterval(id); };

/** 12-hour time. `exact` always shows minutes (for the live clock); otherwise "7 AM", not "7:00 AM". */
const clock = (h: number, m = 0, exact = false) => `${h % 12 || 12}${m || exact ? `:${String(m).padStart(2, "0")}` : ""} ${h % 24 < 12 ? "AM" : "PM"}`;
const span = (mins: number) => (mins >= 60 ? `${Math.floor(mins / 60)} h${mins % 60 ? ` ${mins % 60} min` : ""}` : `${mins} min`);

/** The working window in the visitor's own time zone, or null when they're already on India time. */
function visitorWindow(minute: number) {
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const dayStartUtc = Math.floor((minute + OFFSET) / DAY) * DAY - OFFSET; // today's midnight in India, as a UTC minute
  const start = new Date((dayStartUtc + from * 60) * 60_000);
  const end = new Date((dayStartUtc + to * 60) * 60_000);
  if (start.getTimezoneOffset() === -OFFSET && end.getTimezoneOffset() === -OFFSET) return null;
  const time = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: zone });
  const date = new Intl.DateTimeFormat("en-CA", { timeZone: zone });
  const zoneName = new Intl.DateTimeFormat("en-US", { timeZoneName: "short", timeZone: zone }).formatToParts(start).find((p) => p.type === "timeZoneName")?.value;
  const tidy = (d: Date) => time.format(d).replace(":00", "");
  const nextDay = date.format(start) !== date.format(end);
  return `${tidy(start)} – ${tidy(end)}${nextDay ? " next day" : ""} your time${zoneName ? ` (${zoneName})` : ""}`;
}

/**
 * Local time in Chennai and the hours I'm online, so EU and US visitors know when a reply is
 * likely. The bar is a 24-hour day on India time: the green part is the working window, the line is now.
 */
export function LocalTime() {
  const minute = useSyncExternalStore(subscribe, nowMinute, () => null);
  const local = minute === null ? null : (((minute + OFFSET) % DAY) + DAY) % DAY; // minute of the day in India
  const online = local !== null && local >= from * 60 && local < to * 60;
  const until = local === null ? 0 : (from * 60 - local + DAY) % DAY;
  const yours = minute === null ? null : visitorWindow(minute);

  return (
    <div className="rounded-lg border border-rule bg-panel p-5">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-sm font-medium">
        <p className="text-dim">
          {person.location.split(",")[0]}
          {local !== null && <>, <time suppressHydrationWarning className="tabular-nums text-ink">{clock(Math.floor(local / 60), local % 60, true)}</time> {label}</>}
        </p>
        {local !== null && (
          <p className={`inline-flex items-center gap-2 ${online ? "text-sage" : "text-dim"}`}>
            <span aria-hidden="true" className={`h-2 w-2 rounded-full ${online ? "bg-sage" : "border border-stone"}`} />
            {online ? "Online now" : `Away · back at ${clock(from)} ${label}, in ${span(until)}`}
          </p>
        )}
      </div>

      <div aria-hidden="true" className="mt-5">
        <div className="relative h-2 rounded-full bg-rule">
          <div className="absolute inset-y-0 rounded-full bg-sage/80" style={{ left: `${(from / 24) * 100}%`, width: `${((to - from) / 24) * 100}%` }} />
          {local !== null && (
            <div className="absolute -top-1.5 h-5 w-0.5 -translate-x-1/2 rounded-full bg-ink" style={{ left: `${(local / DAY) * 100}%` }} />
          )}
        </div>
        <div className="mt-2 flex justify-between font-mono text-[11px] text-dim">
          {["12 AM", "6 AM", "12 PM", "6 PM", "12 AM"].map((t, i) => <span key={i}>{t}</span>)}
        </div>
      </div>

      <p className="mt-4 text-sm leading-relaxed text-dim">
        Usually online <span className="whitespace-nowrap font-medium text-ink">{clock(from)} – {clock(to)} {label}</span> <span className="whitespace-nowrap">(UTC{offset.replace(/^([+-])0/, "$1")})</span>.
        {yours && <> That&rsquo;s {yours}.</>}
      </p>
    </div>
  );
}
