import { useEffect, useState } from "react";
import type { Settings } from "../types";
import { extendSession, formatClock, type FocusSession } from "../lib/focus";
import { getUpcomingPrayer, type UpcomingPrayer } from "../lib/prayerTimes";
import { formatTime } from "./Home";

const RING = 553;

export function Focus({ session, settings, onFinish }: {
  session: FocusSession;
  settings: Settings;
  onFinish: () => void;
}) {
  const [now, setNow] = useState(Date.now());
  const [prayer, setPrayer] = useState<UpcomingPrayer>();

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (now >= session.endsAt) onFinish();
  }, [now, session.endsAt, onFinish]);

  useEffect(() => {
    if (!settings.prayerAddress.trim()) return;
    void getUpcomingPrayer({ ...settings, prayerReminderEnabled: true }).then(setPrayer).catch(() => undefined);
  }, [settings]);

  const total = session.endsAt - session.startedAt;
  const left = Math.max(0, session.endsAt - now);
  const offset = Math.round(RING * (1 - left / total));
  const prayerDuringSession = !session.untilPrayer && prayer && prayer.time.getTime() < session.endsAt;

  return (
    <main className="flex min-h-[560px] w-[360px] flex-col gap-3.5 bg-evergreen px-5 pb-5 pt-[18px] text-sand">
      <div className="flex h-11 items-center justify-between">
        <span className="kicker flex items-center gap-2 text-gold-soft">
          <span className="block h-2 w-2 animate-pulse rounded-full bg-gold-soft" />Focusing
        </span>
        <span className="text-[13px] text-mist">{session.untilPrayer ? `Until ${session.untilPrayer} · ${formatTime(new Date(session.endsAt))}` : `Ends ${formatTime(new Date(session.endsAt))}`}</span>
      </div>

      <div className="flex flex-col gap-1 text-center">
        <span className="text-xs text-mist">Your intention</span>
        <p className="m-0 font-serif text-[22px] font-medium leading-tight">{session.intention}</p>
      </div>

      <div className="relative h-[196px] w-[196px] self-center" role="timer" aria-label={`${formatClock(left)} left`}>
        <svg width="196" height="196" viewBox="0 0 196 196" aria-hidden="true">
          <circle cx="98" cy="98" r="88" fill="none" stroke="#2A5248" strokeWidth="8" />
          <circle cx="98" cy="98" r="88" fill="none" stroke="#E8CF9A" strokeWidth="8" strokeLinecap="round"
            strokeDasharray={RING} strokeDashoffset={offset} transform="rotate(-90 98 98)"
            style={{ transition: "stroke-dashoffset 1s linear" }} />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-0.5">
          <span className="text-[44px] font-bold tabular-nums tracking-tight">{formatClock(left)}</span>
          <span className="text-[13px] text-mist">{session.untilPrayer ? `until ${session.untilPrayer}` : `of ${session.durationMin} min left`}</span>
        </div>
      </div>

      <div className="flex flex-col gap-2.5 rounded-2xl border border-sand/15 bg-sand/[.08] px-3.5 py-3">
        <div className="flex justify-between text-[13px]">
          <span className="text-mist">Paused for you</span>
          <strong>{session.pausedCount === 1 ? "1 time" : `${session.pausedCount} times`}</strong>
        </div>
        {session.pausedSites.length
          ? <div className="flex flex-wrap gap-1.5">
              {session.pausedSites.slice(0, 6).map((site) => (
                <span key={site} className="rounded-full bg-sand/[.12] px-2.5 py-1 text-xs">{site}</span>
              ))}
            </div>
          : <span className="text-xs text-mist">Nothing yet. Try opening YouTube to see the pause screen.</span>}
      </div>

      {prayerDuringSession && prayer && (
        <p className="m-0 rounded-xl bg-gold-soft/15 px-3 py-2 text-[12.5px] leading-snug text-gold-soft">
          {prayer.name} is at {formatTime(prayer.time)}, before this session ends. Your session will wrap up for salah.
        </p>
      )}

      <div className="mt-auto flex gap-2">
        <button className="h-12 flex-1 rounded-[14px] border border-sand/30 text-sm font-semibold transition hover:bg-sand/10"
          onClick={() => void extendSession(5)}>+5 min</button>
        <button className="h-12 flex-[2] rounded-[14px] bg-sand text-[15px] font-bold text-evergreen transition hover:bg-white"
          onClick={onFinish}>Finish session</button>
      </div>
    </main>
  );
}
