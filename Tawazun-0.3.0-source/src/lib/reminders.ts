import data from "../data/hadith.json";
import type { PageCategory, Reminder, ReminderCandidate, ReminderTheme } from "../types";

// Only records marked reviewed are ever shown. Unreviewed records stay in the
// file for scholars to check, but the extension never displays them.
const reminders = (data as Reminder[]).filter((item) => item.reviewed);

export const CATEGORY_THEME_PRIORITIES: Record<PageCategory, ReminderTheme[]> = {
  "Social Media": ["guarding_speech", "privacy", "kindness", "humility", "honesty", "patience"],
  "Entertainment": ["moderation", "stewardship", "intentions", "gratitude"],
  "Shopping": ["moderation", "stewardship", "gratitude", "generosity", "honesty"],
  "Education": ["seeking_knowledge", "intentions", "sincerity", "humility", "patience"],
  "Finance": ["stewardship", "honesty", "justice", "generosity", "moderation"],
  "Gaming": ["patience", "moderation", "kindness", "guarding_speech", "humility"],
  "News": ["honesty", "guarding_speech", "justice", "seeking_knowledge", "patience"],
  "Productivity": ["intentions", "stewardship", "moderation", "sincerity", "patience"],
  "Other": ["stewardship", "kindness", "moderation", "intentions", "gratitude"]
};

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
  limit = 36,
  allowedIds: string[] = []
): ReminderCandidate[] {
  const preferredThemes = [...new Set([
    ...themes,
    ...(category ? CATEGORY_THEME_PRIORITIES[category] : [])
  ])];
  const explicitlyAllowed = allowedIds.length
    ? reminders.filter((item) => allowedIds.includes(item.id))
    : [];
  const categoryMatches = explicitlyAllowed.length
    ? explicitlyAllowed
    : category
      ? reminders.filter((item) => item.categories.includes(category))
      : reminders;
  const pool = categoryMatches.length >= Math.min(limit, 8) ? categoryMatches : reminders;
  const scored = pool.map((item) => ({
    item,
    score:
      (category && item.categories.includes(category) ? 20 : 0)
      + item.themes.reduce((score, theme) => {
        const index = preferredThemes.indexOf(theme);
        return score + (index < 0 ? 0 : (preferredThemes.length - index) * 4);
      }, 0)
      + (item.reviewed ? 1 : 0)
  }));
  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ item }) => ({ id: item.id, themes: item.themes, categories: item.categories }));
}
