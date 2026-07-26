import { createRoot } from "react-dom/client";
import { ReminderOverlay } from "./reminderOverlay";
import { extractPageContext } from "./pageContext";
import { getKnownSiteProfile } from "./siteContext";
import { contentStyles } from "./styles";
import { installPostInterceptor } from "./postInterceptor";
import { getSettings, excludeDomain, isParentalControlEnabled, markShown, recordDailyVisit, wasRecentlyShown } from "../lib/storage";
import { hasSensitiveInput, isDomainExcluded } from "../lib/domainExclusions";
import { getReminderById, getReminderCandidates, selectReminder } from "../lib/reminders";
import { redactSensitiveData } from "../lib/redaction";
import { classifyPage, selectReminderIdForPage } from "../lib/aiClient";
import { isStrictlyBlockedUrl } from "../lib/caution";
import { claimPrayerAlert, getUpcomingPrayer } from "../lib/prayerTimes";
import { PrayerReminderOverlay } from "../components/PrayerReminderOverlay";
import { selectReflectionQuestion } from "../lib/reflectionQuestions";
import type { Settings } from "../types";
import type { PageCategory } from "../types";

chrome.runtime.onMessage.addListener((message: { type?: string }, _sender, sendResponse) => {
  if (message.type === "FORCE_REMINDER") {
    showForcedReminder();
    sendResponse({ ok: true });
    return false;
  }
  if (message.type === "FORCE_PRAYER_REMINDER") {
    showPrayerOverlay("Prayer", 15);
    sendResponse({ ok: true });
    return false;
  }
  return false;
});

void initialize();

async function initialize() {
  const settings = await getSettings();
  if (settings.strictCautionEnabled && isStrictlyBlockedUrl(location.href)) {
    location.replace(chrome.runtime.getURL("blocked.html"));
    return;
  }
  const parentalControlEnabled = await isParentalControlEnabled();
  if (!settings.enabled || isDomainExcluded(new URL(location.href), settings)) return;
  installDailyVisitTracking(settings);

  const host = document.createElement("div");
  host.id = "tawazun-host";
  const shadow = host.attachShadow({ mode: "closed" });
  const style = document.createElement("style");
  style.textContent = contentStyles;
  const mount = document.createElement("div");
  mount.id = "tawazun-root";
  shadow.append(style, mount);
  document.documentElement.append(host);
  const root = createRoot(mount);

  if (settings.aiEnabled) installPostInterceptor(root, settings.mostafizChowdhuryMode);
  installPrayerScheduler(settings);
  if (hasSensitiveInput() || await wasRecentlyShown(location.hostname, settings.reminderIntervalHours)) return;

  const siteProfile = getKnownSiteProfile(location.hostname);
  const context = extractPageContext({
    includeVisibleText: !siteProfile,
    sitePurpose: siteProfile?.purpose
  });
  context.url = redactSensitiveData(context.url);
  context.title = redactSensitiveData(context.title);
  context.description = redactSensitiveData(context.description);
  context.text = redactSensitiveData(context.text);
  let category: PageCategory = siteProfile?.category ?? "Other";
  try {
    if (!siteProfile) category = await classifyPage(context);
  } catch {
    // The local fallback reminder remains useful if classification fails.
  }
  let selectedId: string | undefined;
  if (settings.aiEnabled) {
    try {
      selectedId = await selectReminderIdForPage(
        context,
        category,
        getReminderCandidates(category, siteProfile?.themes ?? [], 36, siteProfile?.reminderIds ?? [])
      );
    } catch {
      // Fall back to a local category match when the proxy is unavailable.
    }
  }
  const localBestId = getReminderCandidates(
    category,
    siteProfile?.themes ?? [],
    1,
    siteProfile?.reminderIds ?? []
  )[0]?.id;
  const reminder = getReminderById(selectedId) ?? getReminderById(localBestId) ?? selectReminder(category);
  await markShown(location.hostname);
  root.render(<ReminderOverlay
    reminder={reminder}
    reflectionQuestion={selectReflectionQuestion(category)}
    onDismiss={() => root.render(null)}
    onDisable={parentalControlEnabled ? undefined : () => {
      void excludeDomain(location.hostname);
      root.render(null);
    }}
  />);
}

function installDailyVisitTracking(settings: Settings) {
  if (!settings.dailyStatsEnabled) return;
  let lastPage = `${location.origin}${location.pathname}`;
  void recordDailyVisit(location.hostname);
  window.setInterval(() => {
    const currentPage = `${location.origin}${location.pathname}`;
    if (currentPage === lastPage) return;
    lastPage = currentPage;
    void recordDailyVisit(location.hostname);
  }, 1000);
}

function installPrayerScheduler(settings: Settings) {
  if (!settings.prayerReminderEnabled || !settings.prayerAddress.trim()) return;
  const check = async () => {
    try {
      const prayer = await getUpcomingPrayer(settings);
      if (!prayer || prayer.minutesRemaining < 0 || prayer.minutesRemaining > 15) return;
      if (await claimPrayerAlert(prayer)) showPrayerOverlay(prayer.name, prayer.minutesRemaining);
    } catch {
      // A failed schedule lookup must not interrupt normal browsing.
    }
  };
  void check();
  window.setInterval(() => void check(), 60_000);
}

function showPrayerOverlay(prayerName: string, minutesRemaining: number) {
  document.getElementById("tawazun-prayer-host")?.remove();
  const host = document.createElement("div");
  host.id = "tawazun-prayer-host";
  const shadow = host.attachShadow({ mode: "closed" });
  const style = document.createElement("style");
  style.textContent = contentStyles;
  const mount = document.createElement("div");
  shadow.append(style, mount);
  document.documentElement.append(host);
  const root = createRoot(mount);
  const close = () => {
    root.unmount();
    host.remove();
  };
  root.render(<PrayerReminderOverlay
    prayerName={prayerName}
    minutesRemaining={minutesRemaining}
    reminder={getReminderById("priorities-001") ?? selectReminder("Productivity")}
    onDismiss={close}
  />);
}

function showForcedReminder() {
  document.getElementById("tawazun-dev-host")?.remove();
  const host = document.createElement("div");
  host.id = "tawazun-dev-host";
  const shadow = host.attachShadow({ mode: "closed" });
  const style = document.createElement("style");
  style.textContent = contentStyles;
  const mount = document.createElement("div");
  shadow.append(style, mount);
  document.documentElement.append(host);
  const root = createRoot(mount);
  const close = () => {
    root.unmount();
    host.remove();
  };
  root.render(<ReminderOverlay
    reminder={selectReminder("Other")}
    reflectionQuestion={selectReflectionQuestion("Other", `${location.hostname}:developer`)}
    onDismiss={close}
  />);
}
