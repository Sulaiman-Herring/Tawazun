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

function mockAnalyze(text: string): AnalysisResult {
  const lowered = text.toLowerCase();
  const high = /\b(hate|kill|idiot|stupid|dox|address is|phone number)\b/.test(lowered);
  const medium = /!{2,}|\b(always|never|everyone knows|obviously|loser|shut up)\b/.test(lowered);
  return {
    risk: high ? "high" : medium ? "medium" : "low",
    reason: high
      ? "This draft may contain hostile, humiliating, or private language worth reconsidering."
      : medium
        ? "The tone may read as heated or overly absolute."
        : "No strong speech or privacy risks were detected by the local mock.",
    better_version: high || medium ? text.replace(/!+/g, ".").replace(/\b(obviously|idiot|stupid|loser)\b/gi, "").trim() : undefined,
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
  return validateAnalysis(await response.json());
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
