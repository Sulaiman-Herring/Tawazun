import { useEffect, useState } from "react";
import type { Settings } from "../types";
import { currentStreak, formatMinutes, todayProgress, weekView, type FocusHistory } from "../lib/focus";
import { getUpcomingPrayer, type UpcomingPrayer } from "../lib/prayerTimes";
import { Icon, Logo, icons } from "./icons";

const DURATIONS = [25, 50];

type PrayerState = { kind: "loading" } | { kind: "none" } | { kind: "error" } | { kind: "done" } | { kind: "next"; prayer: UpcomingPrayer };

export function Home({ settings, history, onStart, onOpenLocation }: {
  settings: Settings;
  history: FocusHistory;
  onStart: (intention: string, minutes: number) => void;
  onOpenLocation: () => void;
}) {
  const [intention, setIntention] = useState("");
  const [duration, setDuration] = useState<number | "custom">(50);
  const [customMinutes, setCustomMinutes] = useState("30");
  const [prayer, setPrayer] = useState<PrayerState>({ kind: "loading" });
  const [devStatus, setDevStatus] = useState("");

  useEffect(() => {
    if (!settings.prayerAddress.trim()) {
      setPrayer({ kind: "none" });
      return;
    }
    void getUpcomingPrayer({ ...settings, prayerReminderEnabled: true })
      .then((next) => setPrayer(next ? { kind: "next", prayer: next } : { kind: "done" }))
      .catch(() => setPrayer({ kind: "error" }));
  }, [settings]);

  const city = settings.prayerAddress.split(",")[0].trim();
  const minutes = duration === "custom" ? clampMinutes(Number(customMinutes)) : duration;
  const streak = currentStreak(history);
  const today = todayProgress(history);
  const week = weekView(history);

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

      <PrayerCard state={prayer} />

      <section className="card flex flex-col gap-3 p-4" aria-labelledby="focus-title">
        <div className="flex flex-col gap-1">
          <h1 id="focus-title" className="m-0 font-serif text-[22px] font-medium leading-tight text-evergreen">Start a focus session</h1>
          <p className="m-0 text-[13px] text-muted">Distracting sites pause until you finish.</p>
        </div>
        <input className="field h-11 text-sm" aria-label="Your intention" maxLength={80}
          placeholder="Intention: e.g. finish chemistry notes" value={intention}
          onChange={(event) => setIntention(event.target.value)}
          onKeyDown={(event) => { if (event.key === "Enter") onStart(intention, minutes); }} />
        <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Session length">
          {DURATIONS.map((value) => (
            <button key={value} role="radio" aria-checked={duration === value}
              className={`pill ${duration === value ? "pill-on" : ""}`} onClick={() => setDuration(value)}>{value} min</button>
          ))}
          {duration === "custom"
            ? <label className="pill pill-on flex items-center justify-center gap-1 px-2">
                <input aria-label="Custom minutes" type="number" min={1} max={180} value={customMinutes} autoFocus
                  onChange={(event) => setCustomMinutes(event.target.value)}
                  className="w-10 border-0 bg-transparent p-0 text-center font-bold text-evergreen outline-none" />
                <span className="text-xs">min</span>
              </label>
            : <button role="radio" aria-checked={false} className="pill" onClick={() => setDuration("custom")}>Custom</button>}
        </div>
        <button className="button-lg" onClick={() => onStart(intention, minutes)}>
          Begin focus <Icon d={icons.arrow} size={16} />
        </button>
      </section>

      <section className="card flex flex-col gap-2.5 px-4 py-3.5" aria-label="Your progress">
        <div className="flex items-baseline justify-between">
          <span className="text-[15px] font-bold">{streak ? `${streak}-day streak` : "Start your streak today"}</span>
          <span className="text-xs text-muted">This week</span>
        </div>
        <ol className="m-0 grid list-none grid-cols-7 gap-1.5 p-0 text-center text-[11px] text-muted">
          {week.map((day, index) => (
            <li key={index} className="flex flex-col items-center gap-1" aria-label={`${day.label}: ${day.done ? "focused" : "no session"}`}>
              <span className={`block h-6 w-6 rounded-full border-[1.5px] ${day.done ? "border-evergreen bg-evergreen" : day.isToday ? "border-gold" : day.isFuture ? "border-line" : "border-line-strong"}`} />
              <span className={day.isToday ? "font-bold text-ink" : ""}>{day.label}</span>
            </li>
          ))}
        </ol>
        <div className="flex gap-4 border-t border-[#EEE8DB] pt-2.5 text-[13px] text-body">
          <span><strong className="text-evergreen">{today.prayersOnTime.length} of 5</strong> prayers on time</span>
          <span><strong className="text-evergreen">{formatMinutes(today.focusMinutes)}</strong> focused today</span>
        </div>
      </section>

      {settings.developerMode && (
        <section className="flex flex-col gap-2 rounded-2xl border border-dashed border-line-strong px-3 py-2.5">
          <span className="kicker text-gold-text">Developer tools</span>
          <div className="grid grid-cols-3 gap-2">
            <button className="pill text-xs" onClick={() => void sendToTab("FORCE_REMINDER", "Reminder")}>Reminder</button>
            <button className="pill text-xs" onClick={() => void sendToTab("FORCE_PRAYER_REMINDER", "Prayer banner")}>Prayer</button>
            <button className="pill text-xs" onClick={() => onStart(intention || "Demo session", 1)}>1-min demo</button>
          </div>
          {devStatus && <p className="m-0 text-center text-xs text-muted">{devStatus}</p>}
        </section>
      )}
    </main>
  );
}

function PrayerCard({ state }: { state: PrayerState }) {
  if (state.kind === "none") return null;
  const label = state.kind === "next" ? `${state.prayer.name} · ${formatTime(state.prayer.time)}`
    : state.kind === "done" ? "Isha has passed"
    : state.kind === "error" ? "Prayer times unavailable"
    : "Loading…";
  return (
    <div className="flex items-center justify-between rounded-2xl bg-evergreen px-4 py-3 text-sand">
      <div className="flex flex-col gap-0.5">
        <span className="kicker text-gold-soft">{state.kind === "done" ? "Today's prayers" : "Next prayer"}</span>
        <span className="font-serif text-2xl font-medium">{label}</span>
      </div>
      {state.kind === "next" && (
        <div className="text-right">
          <span className="block text-[22px] font-bold leading-none">{formatRemaining(state.prayer.minutesRemaining)}</span>
          <span className="text-xs text-mist">{state.prayer.minutesRemaining >= 60 ? "left" : "min left"}</span>
        </div>
      )}
      {state.kind === "done" && <span className="text-xs text-mist">See you at Fajr</span>}
    </div>
  );
}

export function formatTime(value: Date): string {
  return value.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

function formatRemaining(minutes: number): string {
  if (minutes < 60) return String(minutes);
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours}h ${rest}m` : `${hours}h`;
}

function clampMinutes(value: number): number {
  if (!Number.isFinite(value)) return 25;
  return Math.min(180, Math.max(1, Math.round(value)));
}
