import data from "../data/hadith.json";
import type { PageCategory, Reminder, ReminderTheme } from "../types";

const reminders = data as Reminder[];

export function selectReminder(category?: PageCategory, theme?: ReminderTheme): Reminder {
  const candidates = reminders.filter((item) =>
    (theme && item.themes.includes(theme)) || (category && item.categories.includes(category))
  );
  const pool = candidates.length ? candidates : reminders;
  return pool[Math.floor(Math.random() * pool.length)];
}
