import type { Reminder } from "../types";
import { ReminderCard } from "../components/ReminderCard";

export function ReminderOverlay({ reminder, onDismiss, onDisable }: {
  reminder: Reminder;
  onDismiss: () => void;
  onDisable?: () => void;
}) {
  return (
    <aside className="mw-overlay" role="status">
      <div className="mw-row">
        <div>
          <span className="mw-kicker">Mindful reminder</span>
          <h2>{formatThemes(reminder.themes)}</h2>
        </div>
        <button className="mw-icon" onClick={onDismiss} aria-label="Dismiss reminder">×</button>
      </div>
      <ReminderCard reminder={reminder} />
      <div className="mw-actions">
        {onDisable && <button className="mw-link" onClick={onDisable}>Do not show again on this site</button>}
        <button className="mw-btn primary" onClick={onDismiss}>Dismiss</button>
      </div>
    </aside>
  );
}

function formatThemes(themes: string[]): string {
  return themes
    .slice(0, 2)
    .map((theme) => theme
      .split("_")
      .map((word) => `${word.charAt(0).toUpperCase()}${word.slice(1)}`)
      .join(" "))
    .join(" · ") || "Reflection";
}
