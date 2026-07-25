import type { AnalysisResult, PageCategory, PageContext, ReminderCandidate, ReminderTheme } from "../types";
import { isReminderId } from "./reminders";

const APPROVED_THEMES: ReminderTheme[] = [
  "guarding_speech", "social_media", "seeking_knowledge", "moderation",
  "honesty", "patience", "privacy", "humility", "stewardship", "faith",
  "generosity", "gratitude", "intentions", "justice", "kindness", "modesty",
  "sincerity", "worship"
];
const CATEGORIES: PageCategory[] = [
  "Social Media", "News", "Shopping", "Education", "Entertainment",
  "Finance", "Gaming", "Productivity", "Other"
];

export function validateAnalysis(value: unknown): AnalysisResult {
  if (!value || typeof value !== "object") throw new Error("Invalid AI response");
  const item = value as Record<string, unknown>;
  if (!["low", "medium", "high"].includes(String(item.risk))) throw new Error("Invalid risk");
  if (typeof item.reason !== "string" || item.reason.length > 500) throw new Error("Invalid reason");
  if (!APPROVED_THEMES.includes(item.relevant_theme as ReminderTheme)) throw new Error("Invalid theme");
  if (item.better_version != null && typeof item.better_version !== "string") throw new Error("Invalid rewrite");
  if (item.reminder_id != null && !isReminderId(item.reminder_id)) throw new Error("Invalid reminder ID");
  return item as unknown as AnalysisResult;
}

export function respectfulRewrite(text: string): string {
  const value = text.trim();
  if (hasThreat(value)) {
    return "I am very upset about this, so I am going to step back and respond when I can express myself calmly.";
  }
  if (hasDirectedInsult(value)) {
    return "I strongly disagree, but I would like to discuss the issue without making it personal.";
  }
  if (/\byou\s+(?:always|never)\b/i.test(value)) {
    return "I feel frustrated by what happened. Could we discuss it and try to understand each other’s perspective?";
  }
  if (/\b(?:everyone knows|obviously|clearly)\b/i.test(value)) {
    const claim = value
      .replace(/\b(?:everyone knows(?: that)?|obviously|clearly)\b[,:]?\s*/i, "")
      .replace(/!{2,}/g, ".")
      .trim();
    return claim
      ? `From my perspective, ${lowercaseFirst(claim)}`
      : "From my perspective, this deserves a calmer and more careful discussion.";
  }
  if (/\bshut up\b/i.test(value)) {
    return "I need a moment to pause. I would like us to continue this conversation respectfully.";
  }
  return "I want to express my concern respectfully and focus on the issue rather than the person.";
}

function mockAnalyze(text: string): AnalysisResult {
  const high = hasThreat(text) || hasDirectedInsult(text) || hasPrivateExposure(text);
  const medium = !high && (
    /\byou\s+(?:always|never)\b/i.test(text)
    || /\bshut up\b/i.test(text)
    || /\b(?:everyone knows|obviously|clearly)\b/i.test(text)
    || /!{3,}/.test(text)
  );
  return {
    risk: high ? "high" : medium ? "medium" : "low",
    reason: high
      ? "This draft may contain hostile, humiliating, or private language worth reconsidering."
      : medium
        ? "The tone may read as heated or overly absolute."
        : "No strong speech or privacy risks were detected by the local mock.",
    better_version: high || medium ? respectfulRewrite(text) : undefined,
    relevant_theme: high ? "guarding_speech" : medium ? "patience" : "guarding_speech"
  };
}

function hasDirectedInsult(text: string): boolean {
  // Require a person-directed construction. Descriptions such as “this car is
  // beautifully stupid” are opinions about objects and should not be treated as
  // harassment merely because they contain a negative adjective.
  return /\b(?:you(?:'re| are)?|he(?:'s| is)?|she(?:'s| is)?|they(?:'re| are)?|@[a-z0-9_]+)\s+(?:an?\s+)?(?:idiot|stupid|moron|loser|pathetic|worthless)\b/i.test(text)
    || /\b(?:idiot|moron|loser)\b[,.!]?\s+(?:you|he|she|they)\b/i.test(text);
}

function hasThreat(text: string): boolean {
  return /\b(?:i(?:'ll| will| am going to)\s+(?:kill|hurt|find)|go\s+die|you\s+should\s+die)\b/i.test(text);
}

function hasPrivateExposure(text: string): boolean {
  return /\b(?:their|his|her|your)\s+(?:home\s+)?(?:address|phone number)\s+is\b/i.test(text)
    || /\b(?:dox|doxx)(?:ing|ed)?\b/i.test(text);
}

function lowercaseFirst(value: string): string {
  return `${value.charAt(0).toLowerCase()}${value.slice(1)}`;
}

export async function analyzeDraft(text: string, candidates: ReminderCandidate[] = []): Promise<AnalysisResult> {
  const endpoint = import.meta.env.VITE_AI_PROXY_URL as string | undefined;
  if (!endpoint) return mockAnalyze(text);
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ task: "speech_risk", text, candidates })
  });

  if (!response.ok) throw new Error("Analysis service unavailable");

  const result = validateAnalysis(await response.json());
  if (result.risk !== "low" && !result.better_version?.trim()) {
    result.better_version = respectfulRewrite(text);
  }
  return result;
}

export async function selectReminderIdForPage(
  context: PageContext,
  category: PageCategory,
  candidates: ReminderCandidate[]
): Promise<string | undefined> {
  const endpoint = import.meta.env.VITE_AI_PROXY_URL as string | undefined;
  if (!endpoint || candidates.length === 0) return undefined;
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      task: "reminder_selection",
      context: {
        url: context.url,
        hostname: context.hostname,
        sitePurpose: context.sitePurpose ?? "",
        title: context.title.slice(0, 300),
        description: context.description.slice(0, 500),
        text: context.text.slice(0, 1200),
        category
      },
      candidates
    })
  });
  if (!response.ok) throw new Error("Reminder selection service unavailable");
  const value = await response.json() as { reminder_id?: unknown };
  return isReminderId(value.reminder_id) && candidates.some((item) => item.id === value.reminder_id)
    ? value.reminder_id : undefined;
}

export async function classifyPage(context: PageContext): Promise<PageCategory> {
  const text = `${context.url} ${context.hostname} ${context.sitePurpose ?? ""} ${context.title} ${context.description} ${context.text}`.toLowerCase();
  const tests: Array<[PageCategory, RegExp]> = [
    ["Social Media", /(twitter|x\.com|reddit|facebook|linkedin|social|comment|post)/],
    ["News", /(news|breaking|journal|politics|headline)/],
    ["Shopping", /(shop|cart|product|price|buy|store)/],
    ["Education", /(learn|course|university|school|tutorial|research)/],
    ["Finance", /(finance|stock|market|invest|money)/],
    ["Gaming", /(game|gaming|steam|playstation|xbox)/],
    ["Entertainment", /(movie|music|stream|celebrity|video)/],
    ["Productivity", /(docs|calendar|project|task|workspace)/]
  ];
  return tests.find(([, regex]) => regex.test(text))?.[0] ?? "Other";
}

export function isPageCategory(value: unknown): value is PageCategory {
  return CATEGORIES.includes(value as PageCategory);
}
