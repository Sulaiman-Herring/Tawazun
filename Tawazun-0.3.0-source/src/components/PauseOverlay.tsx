import { useEffect, useState } from "react";
import { formatClock, type FocusSession } from "../lib/focus";

export function PauseOverlay({ session, site, onBack, onAllow }: {
  session: FocusSession;
  site: string;
  onBack: () => void;
  onAllow: () => void;
}) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  const left = Math.max(0, session.endsAt - now);
  const minutesLeft = Math.max(1, Math.round(left / 60_000));

  return (
    <div className="mw-pause" role="dialog" aria-modal="true" aria-labelledby="mw-pause-title">
      <main className="mw-pause-main">
        <div className="mw-pause-copy">
          <span className="mw-pause-kicker">{session.untilPrayer ? `Focusing until ${session.untilPrayer}` : "Paused during your focus session"}</span>
          <h1 id="mw-pause-title">Take a breath.<br />You’re {minutesLeft} {minutesLeft === 1 ? "minute" : "minutes"} from {session.untilPrayer ?? "done"}.</h1>
          <div className="mw-pause-intent">
            <span>You set out to</span>
            <strong>{session.intention}</strong>
          </div>
          <div className="mw-pause-actions">
            <button className="mw-pause-primary" onClick={onBack} autoFocus>Back to my work</button>
            <button className="mw-pause-secondary" onClick={onAllow}>Open {site} for 2 minutes</button>
          </div>
          <p className="mw-pause-note">Opening it is always your choice. Your session keeps running either way.</p>
        </div>
        <div className="mw-breath" aria-hidden="true">
          <div className="mw-breath-rings">
            <div className="mw-ring-a" />
            <div className="mw-ring-b" />
            <div className="mw-breath-core">
              <strong>{formatClock(left)}</strong>
              <span>{session.untilPrayer ? `until ${session.untilPrayer}` : "left in session"}</span>
            </div>
          </div>
          <span className="mw-breath-hint">Breathe in as the circle grows, out as it shrinks</span>
        </div>
      </main>
      <footer className="mw-pause-foot">
        <span className="mw-pause-brand">
          <svg width="18" height="18" viewBox="0 0 28 28" aria-hidden="true"><g fill="none" stroke="#163D35" strokeWidth="1.8"><rect x="6" y="6" width="16" height="16" rx="2" /><rect x="6" y="6" width="16" height="16" rx="2" transform="rotate(45 14 14)" /></g></svg>
          Tawazun
        </span>
        <span>{session.pausedCount <= 1 ? "Tawazun paused this site for you" : `${session.pausedCount} distractions paused this session`}</span>
      </footer>
    </div>
  );
}
