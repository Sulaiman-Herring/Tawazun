export type PageCategory =
  | "Social Media" | "News" | "Shopping" | "Education" | "Entertainment"
  | "Finance" | "Gaming" | "Productivity" | "Other";

export type ReminderTheme =
  | "guarding_speech" | "social_media" | "seeking_knowledge" | "moderation"
  | "honesty" | "patience" | "privacy" | "humility" | "stewardship"
  | "faith" | "generosity" | "gratitude" | "intentions" | "justice"
  | "kindness" | "modesty" | "sincerity" | "worship";

export interface Reminder {
  id: string;
  themes: ReminderTheme[];
  categories: PageCategory[];
  arabic: string;
  translation: string;
  source: string;
  reference: string;
  authenticity: string;
  reviewed: boolean;
}

export interface Settings {
  enabled: boolean;
  aiEnabled: boolean;
  developerMode: boolean;
  strictCautionEnabled: boolean;
  mostafizChowdhuryMode: boolean;
  prayerReminderEnabled: boolean;
  prayerAddress: string;
  prayerCalculationMethod: number;
  dailyStatsEnabled: boolean;
  reminderIntervalHours: number;
  excludedDomains: string[];
  onboarded: boolean;
  goal: FocusGoal;
  focusBlocklist: string[];
}

export type FocusGoal = "focus" | "prayer" | "speech" | "balance";

export interface PageContext {
  url: string;
  title: string;
  description: string;
  text: string;
  hostname: string;
  sitePurpose?: string;
}

export interface AnalysisResult {
  risk: "low" | "medium" | "high";
  reason: string;
  better_version?: string;
  relevant_theme: ReminderTheme;
  reminder_id?: string;
}

export interface ReminderCandidate {
  id: string;
  themes: ReminderTheme[];
  categories: PageCategory[];
}

export type ExtensionMessage =
  | { type: "ANALYZE_DRAFT"; text: string }
  | { type: "CLASSIFY_PAGE"; context: PageContext }
  | { type: "FORCE_REMINDER" }
  | { type: "FORCE_PRAYER_REMINDER" };
