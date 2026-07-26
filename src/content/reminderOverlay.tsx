import { useEffect, useState } from "react";
import type { Reminder } from "../types";
import { ReminderCard } from "../components/ReminderCard";
import { isParentalControlEnabled } from "../lib/storage";

export function ReminderOverlay({ reminder, reflectionQuestion, onDismiss, onDisable }: {
  reminder: Reminder;
  reflectionQuestion: string;
  onDismiss: () => void;
  onDisable?: () => void;
}) {
  const [canDisableSite, setCanDisableSite] = useState(Boolean(onDisable));
  useEffect(() => {
    const refresh = () => {
      void isParentalControlEnabled().then((enabled) => setCanDisableSite(Boolean(onDisable) && !enabled));
    };
    refresh();
    const listener = (changes: Record<string, chrome.storage.StorageChange>) => {
      if (changes.parentalControl) refresh();
    };
    chrome.storage.onChanged.addListener(listener);
    return () => chrome.storage.onChanged.removeListener(listener);
  }, [onDisable]);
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
      <div className="mw-reflection">
        <span>Pause and reflect</span>
        <p>{reflectionQuestion}</p>
      </div>
      <div className="mw-actions">
        {canDisableSite && onDisable && <button className="mw-link" onClick={onDisable}>Do not show again on this site</button>}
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
