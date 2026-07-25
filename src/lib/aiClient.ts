import type { AnalysisResult, PageCategory, PageContext, ReminderTheme } from "../types";

const APPROVED_THEMES: ReminderTheme[] = [
  "guarding_speech", "social_media", "seeking_knowledge", "moderation",
  "honesty", "patience", "privacy", "humility", "stewardship"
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
  return item as unknown as AnalysisResult;
}

export function respectfulRewrite(text: string): string {
  const cleaned = text
    .replace(/\b(idiot|stupid|moron|loser|shut up|obviously)\b/gi, "")
    .replace(/\b(everyone knows|you always|you never)\b/gi, "from my perspective")
    .replace(/!{2,}/g, ".")
    .replace(/\s+([,.!?])/g, "$1")
    .replace(/\s{2,}/g, " ")
    .trim();
  if (!cleaned) return "I want to express this respectfully. Could we discuss the issue without making it personal?";
  const softened = cleaned.replace(/^(you are|you're)\s+/i, "I feel this comes across as ");
  return `${softened.charAt(0).toUpperCase()}${softened.slice(1)}`;
}

function mockAnalyze(text: string): AnalysisResult {
  const lowered = text.toLowerCase();
  const high = /\b(hate|kill|idiot|stupid|moron|dox|address is|phone number|go die)\b/.test(lowered);
  const medium = /!{2,}|\b(always|never|everyone knows|obviously|loser|shut up|rumor|allegedly)\b/.test(lowered);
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

export async function analyzeDraft(text: string): Promise<AnalysisResult> {
  const endpoint = import.meta.env.VITE_AI_PROXY_URL as string | undefined;
  if (!endpoint) return mockAnalyze(text);
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ task: "speech_risk", text })
  });

  if (!response.ok) throw new Error("Analysis service unavailable");

  const result = validateAnalysis(await response.json());
  if (result.risk !== "low" && !result.better_version?.trim()) {
    result.better_version = respectfulRewrite(text);
  }
  return result;
}

export async function classifyPage(context: PageContext): Promise<PageCategory> {
  const text = `${context.hostname} ${context.title} ${context.description} ${context.text}`.toLowerCase();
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
