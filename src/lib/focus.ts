// Focus sessions, streaks and per-day progress. Everything stays in local
// extension storage: only dates, minutes and counts, never URLs or page content.

export interface FocusSession {
  intention: string;
  startedAt: number;
  endsAt: number;
  durationMin: number;
  pausedCount: number;
  pausedSites: string[];
}

export type SessionOutcome = "yes" | "partly" | "not_yet";

export interface CompletedSession {
  intention: string;
  minutes: number;
  pausedCount: number;
  finishedAt: number;
  outcome?: SessionOutcome;
}

export interface DayProgress {
  focusMinutes: number;
  sessions: number;
  prayersOnTime: string[];
}

export type FocusHistory = Record<string, DayProgress>;

const SESSION_KEY = "focusSession";
const LAST_KEY = "lastCompletedSession";
const HISTORY_KEY = "focusHistory";
const ALLOW_KEY = "focusAllowUntil";
const HISTORY_DAYS = 60;

export async function getSession(): Promise<FocusSession | undefined> {
  const result = await chrome.storage.local.get(SESSION_KEY);
  return result[SESSION_KEY] as FocusSession | undefined;
}

export function isRunning(session: FocusSession | undefined, now = Date.now()): session is FocusSession {
  return Boolean(session && session.endsAt > now);
}

export async function startSession(intention: string, minutes: number): Promise<FocusSession> {
  const now = Date.now();
  const session: FocusSession = {
    intention: intention.trim() || "Focused work",
    startedAt: now,
    endsAt: now + minutes * 60_000,
    durationMin: minutes,
    pausedCount: 0,
    pausedSites: []
  };
  await chrome.storage.local.set({ [SESSION_KEY]: session, [ALLOW_KEY]: {} });
  return session;
}

export async function extendSession(minutes: number): Promise<void> {
  const session = await getSession();
  if (!session) return;
  await chrome.storage.local.set({
    [SESSION_KEY]: { ...session, endsAt: session.endsAt + minutes * 60_000, durationMin: session.durationMin + minutes }
  });
}

/** Ends the current session (early or on time), records progress and returns the summary. */
export async function finishSession(): Promise<CompletedSession | undefined> {
  const session = await getSession();
  if (!session) return undefined;
  const finishedAt = Math.min(Date.now(), session.endsAt);
  const minutes = Math.max(1, Math.round((finishedAt - session.startedAt) / 60_000));
  const completed: CompletedSession = {
    intention: session.intention,
    minutes,
    pausedCount: session.pausedCount,
    finishedAt
  };
  const history = await getHistory();
  const key = dateKey(new Date(finishedAt));
  const day = history[key] ?? emptyDay();
  history[key] = { ...day, focusMinutes: day.focusMinutes + minutes, sessions: day.sessions + 1 };
  await chrome.storage.local.set({ [HISTORY_KEY]: prune(history), [LAST_KEY]: completed });
  await chrome.storage.local.remove([SESSION_KEY, ALLOW_KEY]);
  return completed;
}

export async function getLastCompleted(): Promise<CompletedSession | undefined> {
  const result = await chrome.storage.local.get(LAST_KEY);
  return result[LAST_KEY] as CompletedSession | undefined;
}

export async function setOutcome(outcome: SessionOutcome): Promise<void> {
  const last = await getLastCompleted();
  if (last) await chrome.storage.local.set({ [LAST_KEY]: { ...last, outcome } });
}

export async function recordPause(host: string): Promise<void> {
  const session = await getSession();
  if (!isRunning(session)) return;
  const site = baseDomain(host);
  await chrome.storage.local.set({
    [SESSION_KEY]: {
      ...session,
      pausedCount: session.pausedCount + 1,
      pausedSites: session.pausedSites.includes(site) ? session.pausedSites : [...session.pausedSites, site]
    }
  });
}

export async function allowTemporarily(host: string, minutes: number): Promise<void> {
  const result = await chrome.storage.local.get(ALLOW_KEY);
  const map = (result[ALLOW_KEY] ?? {}) as Record<string, number>;
  await chrome.storage.local.set({ [ALLOW_KEY]: { ...map, [baseDomain(host)]: Date.now() + minutes * 60_000 } });
}

export async function allowedUntil(host: string): Promise<number> {
  const result = await chrome.storage.local.get(ALLOW_KEY);
  const map = (result[ALLOW_KEY] ?? {}) as Record<string, number>;
  return map[baseDomain(host)] ?? 0;
}

export async function recordPrayerOnTime(prayerName: string): Promise<void> {
  const history = await getHistory();
  const key = dateKey(new Date());
  const day = history[key] ?? emptyDay();
  if (day.prayersOnTime.includes(prayerName)) return;
  history[key] = { ...day, prayersOnTime: [...day.prayersOnTime, prayerName] };
  await chrome.storage.local.set({ [HISTORY_KEY]: prune(history) });
}

export async function getHistory(): Promise<FocusHistory> {
  const result = await chrome.storage.local.get(HISTORY_KEY);
  return { ...((result[HISTORY_KEY] ?? {}) as FocusHistory) };
}

export function todayProgress(history: FocusHistory): DayProgress {
  return history[dateKey(new Date())] ?? emptyDay();
}

/** Consecutive days with a focus session, counting back from today (or yesterday if today has none yet). */
export function currentStreak(history: FocusHistory): number {
  const day = new Date();
  if (!history[dateKey(day)]?.sessions) day.setDate(day.getDate() - 1);
  let streak = 0;
  while (history[dateKey(day)]?.sessions) {
    streak += 1;
    day.setDate(day.getDate() - 1);
  }
  return streak;
}

export interface WeekDay { label: string; done: boolean; isToday: boolean; isFuture: boolean }

/** Monday to Sunday of the current week. */
export function weekView(history: FocusHistory): WeekDay[] {
  const today = new Date();
  const monday = new Date(today);
  monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));
  return ["M", "T", "W", "T", "F", "S", "S"].map((label, index) => {
    const day = new Date(monday);
    day.setDate(monday.getDate() + index);
    const key = dateKey(day);
    return {
      label,
      done: Boolean(history[key]?.sessions),
      isToday: key === dateKey(today),
      isFuture: day > today && key !== dateKey(today)
    };
  });
}

export function isBlockedHost(host: string, blocklist: string[]): boolean {
  const clean = host.toLowerCase().replace(/^www\./, "");
  return blocklist.some((domain) => clean === domain || clean.endsWith(`.${domain}`));
}

export function formatMinutes(total: number): string {
  if (total < 60) return `${total}m`;
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  return minutes ? `${hours}h ${minutes}m` : `${hours}h`;
}

export function formatClock(ms: number): string {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const mm = hours ? String(minutes).padStart(2, "0") : String(minutes);
  return `${hours ? `${hours}:` : ""}${mm}:${String(seconds).padStart(2, "0")}`;
}

export function dateKey(value: Date): string {
  return [
    value.getFullYear(),
    String(value.getMonth() + 1).padStart(2, "0"),
    String(value.getDate()).padStart(2, "0")
  ].join("-");
}

function baseDomain(host: string): string {
  return host.toLowerCase().replace(/^www\./, "").replace(/^m\./, "");
}

function emptyDay(): DayProgress {
  return { focusMinutes: 0, sessions: 0, prayersOnTime: [] };
}

function prune(history: FocusHistory): FocusHistory {
  const keys = Object.keys(history).sort().slice(-HISTORY_DAYS);
  return Object.fromEntries(keys.map((key) => [key, history[key]]));
}
