import type { Reminder } from "../types";

// Translations in the database are short English renderings, so they are shown
// as plain text with their reference rather than in quotation marks.
export function ReminderCard({ reminder, compact = false }: { reminder: Reminder; compact?: boolean }) {
  const shortArabic = reminder.arabic && reminder.arabic.length <= 140;
  return (
    <div className={compact ? "mw-reminder compact" : "mw-reminder"}>
      {!compact && shortArabic && <p className="mw-arabic inline" dir="rtl" lang="ar">{reminder.arabic}</p>}
      <p className="mw-quote">{reminder.translation}</p>
      <p className="mw-source">{reminder.reference}</p>
      {reminder.arabic && !(shortArabic && !compact) && (
        <details className="mw-arabic-details">
          <summary>Show Arabic text</summary>
          <p className="mw-arabic" dir="rtl" lang="ar">{reminder.arabic}</p>
        </details>
      )}
    </div>
  );
}
