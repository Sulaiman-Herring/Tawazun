// A slim banner: a heads up 15 minutes before prayer, and an "it's time" banner
// at the adhan that also wraps up a running focus session.
export function PrayerReminderOverlay({ prayerName, minutesRemaining, sessionMinutes, onSnooze, onPrepare, onDismiss }: {
  prayerName: string;
  minutesRemaining: number;
  sessionMinutes?: number;
  onSnooze: () => void;
  onPrepare: () => void;
  onDismiss: () => void;
}) {
  const now = minutesRemaining <= 0;
  const detail = !now
    ? "A good moment to wrap up and make wudu."
    : sessionMinutes
      ? `Your focus session is done: ${sessionMinutes} ${sessionMinutes === 1 ? "minute" : "minutes"}. Go pray, then come back.`
      : "Pause what you're doing and pray.";
  return (
    <div className="mw-banner" role="status">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#E8CF9A" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 3a6 6 0 0 0 0 12 7 7 0 0 1 0-12zM4 21h16M6 21v-4h12v4" />
      </svg>
      <div className="mw-banner-text">
        <strong>{now ? `It's time for ${prayerName}` : `${prayerName} in ${minutesRemaining} ${minutesRemaining === 1 ? "minute" : "minutes"}`}</strong>
        <span>{detail}</span>
      </div>
      {now
        ? <button className="ghost" onClick={onDismiss}>Later</button>
        : <button className="ghost" onClick={onSnooze}>Remind in 5</button>}
      <button className="gold" onClick={onPrepare}>{now ? "Going to pray" : "I’ll prepare"}</button>
    </div>
  );
}
