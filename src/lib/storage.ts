import type { Settings } from "../types";

export const DEFAULT_SETTINGS: Settings = {
  enabled: true,
  aiEnabled: true,
  developerMode: false,
  reminderIntervalHours: 24,
  excludedDomains: []
};

const SETTINGS_KEY = "settings";
const SHOWN_KEY = "lastReminderByDomain";
const AI_USED_KEY = "aiUsed";

export async function getSettings(): Promise<Settings> {
  const result = await chrome.storage.local.get(SETTINGS_KEY);
  return { ...DEFAULT_SETTINGS, ...(result[SETTINGS_KEY] ?? {}) };
}

export async function saveSettings(settings: Settings): Promise<void> {
  await chrome.storage.local.set({ [SETTINGS_KEY]: settings });
}

export async function wasRecentlyShown(domain: string, hours: number): Promise<boolean> {
  const result = await chrome.storage.local.get(SHOWN_KEY);
  const map = (result[SHOWN_KEY] ?? {}) as Record<string, number>;
  return Date.now() - (map[domain] ?? 0) < hours * 3_600_000;
}

export async function markShown(domain: string): Promise<void> {
  const result = await chrome.storage.local.get(SHOWN_KEY);
  const map = (result[SHOWN_KEY] ?? {}) as Record<string, number>;
  await chrome.storage.local.set({ [SHOWN_KEY]: { ...map, [domain]: Date.now() } });
}

export async function getAiUsedStatus(): Promise<boolean> {
  const result = await chrome.storage.local.get(AI_USED_KEY);
  return Boolean(result[AI_USED_KEY]);
}

export async function setAiUsedStatus(used: boolean): Promise<void> {
  await chrome.storage.local.set({ [AI_USED_KEY]: used });
}

export async function excludeDomain(domain: string): Promise<void> {
  const settings = await getSettings();
  if (!settings.excludedDomains.includes(domain)) {
    await saveSettings({ ...settings, excludedDomains: [...settings.excludedDomains, domain] });
  }
}
