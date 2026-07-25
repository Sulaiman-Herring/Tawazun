import type { Reminder } from "../types";

export function ReminderCard({ reminder, compact = false }: { reminder: Reminder; compact?: boolean }) {
  return (
    <div className={compact ? "mw-reminder compact" : "mw-reminder"}>
      <p className="mw-quote">“{reminder.translation}”</p>
      {reminder.arabic && (
        <details className="mw-arabic-details">
          <summary>View Arabic text</summary>
          <p className="mw-arabic" dir="rtl" lang="ar">{reminder.arabic}</p>
        </details>
      )}
      <p className="mw-source">{reminder.source} · {reminder.reference}</p>
    </div>
  );
}
