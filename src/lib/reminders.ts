import data from "../data/hadith.json";
import type { PageCategory, Reminder, ReminderCandidate, ReminderTheme } from "../types";

const reminders = data as Reminder[];

export function selectReminder(category?: PageCategory, theme?: ReminderTheme): Reminder {
  const candidates = reminders.filter((item) =>
    (theme && item.themes.includes(theme)) || (category && item.categories.includes(category))
  );
  const pool = candidates.length ? candidates : reminders;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function getReminderById(id: string | undefined): Reminder | undefined {
  return id ? reminders.find((item) => item.id === id) : undefined;
}

export function isReminderId(id: unknown): id is string {
  return typeof id === "string" && reminders.some((item) => item.id === id);
}

export function getReminderCandidates(
  category?: PageCategory,
  themes: ReminderTheme[] = [],
  limit = 36
): ReminderCandidate[] {
  const scored = reminders.map((item) => ({
    item,
    score:
      (category && item.categories.includes(category) ? 4 : 0)
      + item.themes.filter((theme) => themes.includes(theme)).length * 5
      + (item.reviewed ? 1 : 0)
  }));
  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ item }) => ({ id: item.id, themes: item.themes, categories: item.categories }));
}
