import { useEffect, useState } from "react";
import type { Settings } from "../types";
import { currentStreak, formatMinutes, todayProgress, weekView, type FocusHistory, type PrayerMark } from "../lib/focus";
import { nextInSchedule, type ScheduledPrayer } from "../lib/prayerTimes";
import { Icon, Logo, icons } from "./icons";

type Length = 25 | 50 | "until" | "custom";

export function Home({ settings, history, schedule, onStart, onOpenLocation }: {
  settings: Settings;
  history: FocusHistory;
  schedule: ScheduledPrayer[] | undefined;
  onStart: (intention: string, minutes: number, untilPrayer?: PrayerMark) => void;
  onOpenLocation: () => void;
}) {
  const [now, setNow] = useState(Date.now());
  const next = nextInSchedule(schedule, now);
  const minutesToNext = next ? Math.round((next.time.getTime() - now) / 60_000) : 0;
  const untilAvailable = Boolean(next && minutesToNext >= 5);
  const [intention, setIntention] = useState("");
  const [length, setLength] = useState<Length>(() => (untilAvailable && minutesToNext >= 20 && minutesToNext <= 120 ? "until" : 50));
  const [customMinutes, setCustomMinutes] = useState("30");
  const [devStatus, setDevStatus] = useState("");

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);
  useEffect(() => {
    if (length === "until" && !untilAvailable) setLength(50);
  }, [length, untilAvailable]);

  const city = settings.prayerAddress.split(",")[0].trim();
  const streak = currentStreak(history);
  const today = todayProgress(history);
  const week = weekView(history);

  const begin = () => {
    if (length === "until" && next) onStart(intention, minutesToNext, next);
    else onStart(intention, length === "custom" ? clampMinutes(Number(customMinutes)) : length === "until" ? 50 : length);
  };

  const sendToTab = async (type: string, label: string) => {
    setDevStatus("");
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab.id || !tab.url?.match(/^https?:\/\//)) throw new Error();
      const response = await chrome.tabs.sendMessage(tab.id, { type }) as { ok?: boolean };
      if (!response?.ok) throw new Error();
      setDevStatus(`${label} shown on this tab.`);
    } catch {
      setDevStatus("Open or reload a regular webpage, then try again.");
    }
  };

  return (
    <main className="flex w-[360px] flex-col gap-2.5 px-5 pb-4 pt-3.5">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Logo />
          <span className="text-[17px] font-bold tracking-[.01em]">Tawazun</span>
        </div>
        <div className="flex items-center">
          <button onClick={onOpenLocation}
            aria-label={city ? `Prayer location: ${city}. Change` : "Set prayer location"}
            className="flex h-11 max-w-[140px] items-center gap-1.5 rounded-xl px-2.5 text-[13px] font-semibold text-muted transition hover:bg-sand-deep hover:text-ink">
            <Icon d={icons.pin} size={18} />
            {city && <span className="truncate">{city}</span>}
          </button>
          <button aria-label="Settings" onClick={() => chrome.runtime.openOptionsPage()}
            className="grid h-11 w-11 place-items-center rounded-xl text-muted transition hover:bg-sand-deep hover:text-ink">
            <Icon d={icons.settings} size={20} />
          </button>
        </div>
      </header>

      {schedule && <DayBetweenPrayers schedule={schedule} blocks={today.blocks ?? {}} now={now} />}
      {!schedule && city && (
        <p className="m-0 rounded-2xl bg-sand-deep px-4 py-3 text-[13px] text-body">Prayer times are unavailable right now. Check your city with the pin button.</p>
      )}

      <section className="card flex flex-col gap-3 p-4" aria-labelledby="focus-title">
        <h1 id="focus-title" className="m-0 font-serif text-[22px] font-medium leading-tight text-evergreen">Start a focus session</h1>
        <input className="field h-11 text-sm" aria-label="Your intention" maxLength={80}
          placeholder="Your intention: e.g. finish chemistry notes" value={intention}
          onChange={(event) => setIntention(event.target.value)}
          onKeyDown={(event) => { if (event.key === "Enter") begin(); }} />
        <div className="grid grid-cols-[1fr_1fr_1.35fr] gap-2" role="radiogroup" aria-label="Session length">
          {([25, 50] as const).map((value) => (
            <button key={value} role="radio" aria-checked={length === value}
              className={`pill ${length === value ? "pill-on" : ""}`} onClick={() => setLength(value)}>{value} min</button>
          ))}
          {untilAvailable && next
            ? <button role="radio" aria-checked={length === "until"} onClick={() => setLength("until")}
                className={`flex h-11 flex-col items-center justify-center rounded-xl leading-tight transition ${length === "until" ? "border-2 border-gold bg-[#F3E7CC] text-gold-text" : "border border-line-strong bg-white text-body hover:border-gold"}`}>
                <span className="text-sm font-bold">Until {next.name}</span>
                <span className="text-[11px] font-semibold opacity-80">{formatTime(next.time)}</span>
              </button>
            : length === "custom"
              ? <label className="pill pill-on flex items-center justify-center gap-1 px-2">
                  <input aria-label="Custom minutes" type="number" min={1} max={180} value={customMinutes} autoFocus
                    onChange={(event) => setCustomMinutes(event.target.value)}
                    className="w-10 border-0 bg-transparent p-0 text-center font-bold text-evergreen outline-none" />
                  <span className="text-xs">min</span>
                </label>
              : <button role="radio" aria-checked={false} className="pill" onClick={() => setLength("custom")}>Custom</button>}
        </div>
        <button className="button-lg" onClick={begin}>
          {length === "until" && next ? `Focus until ${next.name}` : "Begin focus"} <Icon d={icons.arrow} size={16} />
        </button>
      </section>

      <section className="card flex flex-col gap-2 px-4 py-3" aria-label="Your progress">
        <div className="flex items-center gap-3">
          <span className="grid h-8 w-8 flex-none place-items-center rounded-lg bg-[#F3E7CC] text-gold-text"><Icon d={icons.flame} size={17} /></span>
          <strong className="flex-1 text-[15px]">{streak ? `${streak}-day streak` : "Start your streak today"}</strong>
          <ol className="m-0 flex list-none gap-1 p-0" aria-label="This week">
            {week.map((day, index) => (
              <li key={index} aria-label={`${day.label}: ${day.done ? "focused" : "no session"}`}
                className={`block h-3 w-3 rounded-full border-[1.5px] ${day.done ? "border-evergreen bg-evergreen" : day.isToday ? "border-gold" : day.isFuture ? "border-line" : "border-line-strong"}`} />
            ))}
          </ol>
        </div>
        <p className="m-0 text-[12.5px] text-body">
          <strong className="text-evergreen">{formatMinutes(today.focusMinutes)}</strong> focused today · <strong className="text-evergreen">{today.prayersOnTime.length} of 5</strong> prayers on time
        </p>
      </section>

      {settings.developerMode && (
        <section aria-label="Developer tools" className="flex flex-col gap-2 rounded-2xl border border-dashed border-line-strong px-2.5 py-2">
          <div className="grid grid-cols-4 gap-1.5">
            <button className="pill px-1 text-xs" onClick={() => void sendToTab("FORCE_REMINDER", "Reminder")}>Reminder</button>
            <button className="pill px-1 text-xs" onClick={() => void sendToTab("FORCE_PRAYER_REMINDER", "Prayer banner")}>Prayer</button>
            <button className="pill px-1 text-xs" onClick={() => void sendToTab("FORCE_ADHAN", "Adhan")}>Adhan</button>
            <button className="pill px-1 text-xs" onClick={() => onStart(intention || "Demo session", 1)}>1 min</button>
          </div>
          {devStatus && <p className="m-0 text-center text-xs text-muted">{devStatus}</p>}
        </section>
      )}
    </main>
  );
}

/** Today as the five stretches between prayers, filled in with focused minutes. */
function DayBetweenPrayers({ schedule, blocks, now }: { schedule: ScheduledPrayer[]; blocks: Record<string, number>; now: number }) {
  const next = nextInSchedule(schedule, now);
  const currentIndex = schedule.findIndex((prayer, index) =>
    prayer.time.getTime() <= now && (index + 1 >= schedule.length || schedule[index + 1].time.getTime() > now));
  const minutesToNext = next ? Math.max(0, Math.round((next.time.getTime() - now) / 60_000)) : 0;

  return (
    <section className="flex flex-col gap-2.5 rounded-2xl bg-evergreen px-4 py-3 text-sand" aria-label="Today between prayers">
      <div className="flex items-baseline justify-between gap-2 whitespace-nowrap">
        <span className="kicker text-gold-soft">Today between prayers</span>
        <span className="text-[12.5px] text-mist">
          {next ? <><strong className="text-sand">{next.name}</strong> in {formatRemaining(minutesToNext)}</> : "See you at Fajr"}
        </span>
      </div>
      <ol className="m-0 grid list-none grid-cols-5 gap-1.5 p-0">
        {schedule.map((prayer, index) => {
          const minutes = blocks[prayer.name] ?? 0;
          const isCurrent = index === currentIndex;
          const isPast = currentIndex > index;
          const fill = Math.min(1, minutes / 90);
          return (
            <li key={prayer.name} className="flex flex-col gap-1"
              aria-label={`${prayer.name} to ${schedule[index + 1]?.name ?? "midnight"}: ${minutes ? `${minutes} minutes focused` : "no focus yet"}${isCurrent ? ", now" : ""}`}>
              <span className={`text-[11px] ${isCurrent ? "font-bold text-gold-soft" : "text-mist"}`}>{prayer.name}</span>
              <span className={`relative block h-2.5 overflow-hidden rounded-full ${isCurrent ? "bg-sand/20 ring-1 ring-gold-soft" : isPast ? "bg-sand/15" : "bg-sand/[.08]"}`}>
                <span className="absolute inset-y-0 left-0 block rounded-full bg-gold-soft" style={{ width: `${Math.round(fill * 100)}%` }} />
              </span>
              <span className={`text-[12px] font-semibold ${minutes ? "text-sand" : "text-mist/70"}`}>{minutes ? formatMinutes(minutes) : isPast || isCurrent ? "0m" : "·"}</span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

export function formatTime(value: Date): string {
  return value.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

function formatRemaining(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours}h ${rest}m` : `${hours}h`;
}

function clampMinutes(value: number): number {
  if (!Number.isFinite(value)) return 25;
  return Math.min(180, Math.max(1, Math.round(value)));
}
