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
  const apiKey = import.meta.env.VITE_AI_API_KEY as string | undefined;

  if (!endpoint && !apiKey) return mockAnalyze(text);

  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (apiKey) headers.Authorization = `Bearer ${apiKey}`;

  const response = await fetch(endpoint ?? "https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers,
    body: JSON.stringify({
      model: "gpt-3.5-turbo",
      messages: [{
        role: "system",
        content: "You classify draft text for speech risk and return JSON with fields risk, reason, better_version, relevant_theme. Use only the allowed themes: guarding_speech, social_media, seeking_knowledge, moderation, honesty, patience, privacy, humility, stewardship."
      }, {
        role: "user",
        content: text
      }],
      temperature: 0.2
    })
  });

  if (!response.ok) throw new Error("Analysis service unavailable");

  const data = await response.json() as { choices?: Array<{ message?: { content?: string } }> };
  const content = data.choices?.[0]?.message?.content ?? "{}";
  let parsed: unknown;

  try {
    parsed = JSON.parse(content);
  } catch {
    parsed = { risk: "low", reason: "Unable to parse AI response.", relevant_theme: "guarding_speech" };
  }

  return validateAnalysis(parsed);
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
