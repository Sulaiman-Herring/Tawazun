import type { Settings } from "../types";

export type PrayerName = "Fajr" | "Dhuhr" | "Asr" | "Maghrib" | "Isha";
export interface UpcomingPrayer {
  name: PrayerName;
  time: Date;
  minutesRemaining: number;
}

const PRAYERS: PrayerName[] = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];
const CACHE_KEY = "prayerTimesCache";
const SHOWN_KEY = "shownPrayerAlerts";

interface PrayerCache {
  date: string;
  address: string;
  method: number;
  timings: Record<PrayerName, string>;
}

export async function getUpcomingPrayer(settings: Settings): Promise<UpcomingPrayer | undefined> {
  if (!settings.prayerReminderEnabled || !settings.prayerAddress.trim()) return undefined;
  const cache = await getPrayerTimes(settings);
  const now = new Date();
  for (const name of PRAYERS) {
    const time = parseLocalPrayerTime(cache.date, cache.timings[name]);
    const minutesRemaining = Math.ceil((time.getTime() - now.getTime()) / 60_000);
    if (minutesRemaining >= 0) return { name, time, minutesRemaining };
  }
  return undefined;
}

export interface ScheduledPrayer {
  name: PrayerName;
  time: Date;
}

/** Today's five prayers, or undefined when no city is saved or the lookup fails. */
export async function getTodaySchedule(settings: Settings): Promise<ScheduledPrayer[] | undefined> {
  if (!settings.prayerAddress.trim()) return undefined;
  try {
    const cache = await getPrayerTimes(settings);
    return PRAYERS.map((name) => ({ name, time: parseLocalPrayerTime(cache.date, cache.timings[name]) }));
  } catch {
    return undefined;
  }
}

export function nextInSchedule(schedule: ScheduledPrayer[] | undefined, now = Date.now()): ScheduledPrayer | undefined {
  return schedule?.find((prayer) => prayer.time.getTime() > now);
}

/** Claims an alert so only one tab shows it. `kind` separates the heads up from the adhan alert. */
export async function claimPrayerAlert(prayer: UpcomingPrayer | ScheduledPrayer, kind = "soon"): Promise<boolean> {
  const key = `${dateKey(prayer.time)}:${prayer.name}${kind === "soon" ? "" : `:${kind}`}`;
  const result = await chrome.storage.local.get(SHOWN_KEY);
  const shown = (result[SHOWN_KEY] ?? {}) as Record<string, number>;
  if (shown[key]) return false;
  const recent = Object.fromEntries(
    Object.entries(shown).filter(([, timestamp]) => Date.now() - timestamp < 172_800_000)
  );
  await chrome.storage.local.set({ [SHOWN_KEY]: { ...recent, [key]: Date.now() } });
  return true;
}

async function getPrayerTimes(settings: Settings): Promise<PrayerCache> {
  const today = dateKey(new Date());
  const result = await chrome.storage.local.get(CACHE_KEY);
  const cached = result[CACHE_KEY] as PrayerCache | undefined;
  if (
    cached?.date === today
    && cached.address === settings.prayerAddress.trim()
    && cached.method === settings.prayerCalculationMethod
  ) return cached;

  const apiDate = today.split("-").reverse().join("-");
  const url = new URL(`https://api.aladhan.com/v1/timingsByAddress/${apiDate}`);
  url.searchParams.set("address", settings.prayerAddress.trim());
  url.searchParams.set("method", String(settings.prayerCalculationMethod));
  const response = await fetch(url);
  if (!response.ok) throw new Error("Prayer-time service unavailable");
  const payload = await response.json() as {
    code?: number;
    data?: { timings?: Record<string, string> };
  };
  if (payload.code !== 200 || !payload.data?.timings) throw new Error("Invalid prayer-time response");
  const timings = Object.fromEntries(
    PRAYERS.map((name) => [name, cleanTime(payload.data!.timings![name])])
  ) as Record<PrayerName, string>;
  const next: PrayerCache = {
    date: today,
    address: settings.prayerAddress.trim(),
    method: settings.prayerCalculationMethod,
    timings
  };
  await chrome.storage.local.set({ [CACHE_KEY]: next });
  return next;
}

function cleanTime(value: string): string {
  return value.match(/\d{1,2}:\d{2}/)?.[0] ?? "00:00";
}

function parseLocalPrayerTime(date: string, time: string): Date {
  const [year, month, day] = date.split("-").map(Number);
  const [hour, minute] = time.split(":").map(Number);
  return new Date(year, month - 1, day, hour, minute, 0, 0);
}

function dateKey(value: Date): string {
  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, "0");
  const day = String(value.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
