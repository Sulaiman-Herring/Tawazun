import type { Reminder } from "../types";
import { ReminderCard } from "./ReminderCard";

export function PrayerReminderOverlay({ prayerName, minutesRemaining, reminder, onDismiss }: {
  prayerName: string;
  minutesRemaining: number;
  reminder: Reminder;
  onDismiss: () => void;
}) {
  return (
    <div className="mw-prayer-screen" role="alertdialog" aria-modal="true" aria-labelledby="mw-prayer-title">
      <img className="mw-prayer-image" src={chrome.runtime.getURL("prayer-reminder.jpg")} alt="An illuminated mosque at night" />
      <div className="mw-prayer-shade" />
      <main className="mw-prayer-content">
        <span className="mw-prayer-kicker">A gentle call to pause</span>
        <h1 id="mw-prayer-title">{prayerName} is approaching</h1>
        <p className="mw-prayer-countdown">
          {minutesRemaining <= 0 ? "It is time for prayer." : `${minutesRemaining} minutes remain.`}
        </p>
        <p className="mw-prayer-lead">Please pause what you are doing and prepare to pray.</p>
        <div className="mw-prayer-card"><ReminderCard reminder={reminder} compact /></div>
        <button className="mw-prayer-button" onClick={onDismiss}>I’ll prepare for prayer</button>
        <small>Prayer times are estimates. Follow your local mosque or trusted timetable when they differ.</small>
      </main>
    </div>
  );
}
