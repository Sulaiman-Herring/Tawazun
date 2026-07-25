import type { Reminder } from "../types";

export function ReminderCard({ reminder, compact = false }: { reminder: Reminder; compact?: boolean }) {
  return (
    <div className={compact ? "mw-reminder compact" : "mw-reminder"}>
      <p className="mw-quote">“{reminder.translation}”</p>
      <p className="mw-source">{reminder.source} · {reminder.reference}</p>
      {!reminder.reviewed && <p className="mw-warning">Sample record — scholarly verification required before production.</p>}
    </div>
  );
}
