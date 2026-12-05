import type { Settings } from "../types";

export const DEFAULT_SETTINGS: Settings = {
  enabled: true,
  aiEnabled: true,
  developerMode: false,
  strictCautionEnabled: true,
  mostafizChowdhuryMode: false,
  prayerReminderEnabled: false,
  prayerAddress: "",
  prayerCalculationMethod: 2,
  dailyStatsEnabled: false,
  reminderIntervalHours: 24,
  excludedDomains: [],
  onboarded: false,
  goal: "focus",
  focusBlocklist: [
    "youtube.com", "instagram.com", "tiktok.com", "x.com", "twitter.com",
    "reddit.com", "facebook.com", "netflix.com", "twitch.tv", "snapchat.com"
  ]
};

const SETTINGS_KEY = "settings";
const SHOWN_KEY = "lastReminderByDomain";
const AI_USED_KEY = "aiUsed";
const PARENTAL_CONTROL_KEY = "parentalControl";
const DAILY_STATS_KEY = "dailyDomainStats";

export interface DailyDomainStats {
  date: string;
  domains: Record<string, number>;
}

interface ParentalControlRecord {
  enabled: true;
  salt: string;
  hash: string;
  iterations: number;
}

export async function getSettings(): Promise<Settings> {
  const result = await chrome.storage.local.get(SETTINGS_KEY);
  return { ...DEFAULT_SETTINGS, ...(result[SETTINGS_KEY] ?? {}) };
}

export async function saveSettings(settings: Settings): Promise<void> {
  await chrome.storage.local.set({ [SETTINGS_KEY]: settings });
}

export async function recordDailyVisit(domain: string): Promise<void> {
  const normalized = domain.trim().toLowerCase();
  if (!normalized) return;
  const today = localDateKey();
  const result = await chrome.storage.local.get(DAILY_STATS_KEY);
  const current = result[DAILY_STATS_KEY] as DailyDomainStats | undefined;
  const domains = current?.date === today ? current.domains : {};
  await chrome.storage.local.set({
    [DAILY_STATS_KEY]: {
      date: today,
      domains: { ...domains, [normalized]: (domains[normalized] ?? 0) + 1 }
    } satisfies DailyDomainStats
  });
}

export async function getDailyStats(): Promise<DailyDomainStats> {
  const today = localDateKey();
  const result = await chrome.storage.local.get(DAILY_STATS_KEY);
  const current = result[DAILY_STATS_KEY] as DailyDomainStats | undefined;
  return current?.date === today ? current : { date: today, domains: {} };
}

export async function clearDailyStats(): Promise<void> {
  await chrome.storage.local.remove(DAILY_STATS_KEY);
}

export async function isParentalControlEnabled(): Promise<boolean> {
  const result = await chrome.storage.local.get(PARENTAL_CONTROL_KEY);
  return Boolean((result[PARENTAL_CONTROL_KEY] as ParentalControlRecord | undefined)?.enabled);
}

export async function enableParentalControl(pin: string): Promise<void> {
  if (!/^\d{4,12}$/.test(pin)) throw new Error("PIN must contain 4–12 digits.");
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iterations = 150_000;
  const hash = await derivePinHash(pin, salt, iterations);
  const record: ParentalControlRecord = {
    enabled: true,
    salt: bytesToBase64(salt),
    hash: bytesToBase64(hash),
    iterations
  };
  await chrome.storage.local.set({ [PARENTAL_CONTROL_KEY]: record });
}

export async function verifyParentalPin(pin: string): Promise<boolean> {
  const result = await chrome.storage.local.get(PARENTAL_CONTROL_KEY);
  const record = result[PARENTAL_CONTROL_KEY] as ParentalControlRecord | undefined;
  if (!record?.enabled || !/^\d{4,12}$/.test(pin)) return false;
  const actual = await derivePinHash(pin, base64ToBytes(record.salt), record.iterations);
  const expected = base64ToBytes(record.hash);
  if (actual.length !== expected.length) return false;
  let difference = 0;
  for (let index = 0; index < actual.length; index += 1) difference |= actual[index] ^ expected[index];
  return difference === 0;
}

export async function disableParentalControl(pin: string): Promise<boolean> {
  if (!await verifyParentalPin(pin)) return false;
  await chrome.storage.local.remove(PARENTAL_CONTROL_KEY);
  return true;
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

export async function excludeDomain(domain: string): Promise<boolean> {
  if (await isParentalControlEnabled()) return false;
  const settings = await getSettings();
  if (!settings.excludedDomains.includes(domain)) {
    await saveSettings({ ...settings, excludedDomains: [...settings.excludedDomains, domain] });
  }
  return true;
}

async function derivePinHash(pin: string, salt: Uint8Array, iterations: number): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(pin),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: salt as BufferSource, iterations },
    key,
    256
  );
  return new Uint8Array(bits);
}

function bytesToBase64(bytes: Uint8Array): string {
  return btoa(String.fromCharCode(...bytes));
}

function base64ToBytes(value: string): Uint8Array {
  return Uint8Array.from(atob(value), (character) => character.charCodeAt(0));
}

function localDateKey(): string {
  const now = new Date();
  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0")
  ].join("-");
}
