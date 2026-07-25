import { createRoot } from "react-dom/client";
import { ReminderOverlay } from "./reminderOverlay";
import { extractPageContext } from "./pageContext";
import { contentStyles } from "./styles";
import { installPostInterceptor } from "./postInterceptor";
import { getSettings, excludeDomain, markShown, wasRecentlyShown } from "../lib/storage";
import { hasSensitiveInput, isDomainExcluded } from "../lib/domainExclusions";
import { getReminderById, getReminderCandidates, selectReminder } from "../lib/reminders";
import { redactSensitiveData } from "../lib/redaction";
import { classifyPage, selectReminderIdForPage } from "../lib/aiClient";
import type { PageCategory } from "../types";

chrome.runtime.onMessage.addListener((message: { type?: string }, _sender, sendResponse) => {
  if (message.type !== "FORCE_REMINDER") return false;
  showForcedReminder();
  sendResponse({ ok: true });
  return false;
});

void initialize();

async function initialize() {
  const settings = await getSettings();
  if (!settings.enabled || isDomainExcluded(new URL(location.href), settings)) return;

  const host = document.createElement("div");
  host.id = "mindful-web-host";
  const shadow = host.attachShadow({ mode: "closed" });
  const style = document.createElement("style");
  style.textContent = contentStyles;
  const mount = document.createElement("div");
  mount.id = "mindful-web-root";
  shadow.append(style, mount);
  document.documentElement.append(host);
  const root = createRoot(mount);

  if (settings.aiEnabled) installPostInterceptor(root);
  if (hasSensitiveInput() || await wasRecentlyShown(location.hostname, settings.reminderIntervalHours)) return;

  const context = extractPageContext();
  context.title = redactSensitiveData(context.title);
  context.description = redactSensitiveData(context.description);
  context.text = redactSensitiveData(context.text);
  let category: PageCategory = "Other";
  try {
    category = await classifyPage(context);
  } catch {
    // The local fallback reminder remains useful if classification fails.
  }
  let selectedId: string | undefined;
  if (settings.aiEnabled) {
    try {
      selectedId = await selectReminderIdForPage(
        context,
        category,
        getReminderCandidates(category)
      );
    } catch {
      // Fall back to a local category match when the proxy is unavailable.
    }
  }
  const reminder = getReminderById(selectedId) ?? selectReminder(category);
  await markShown(location.hostname);
  root.render(<ReminderOverlay
    reminder={reminder}
    onDismiss={() => root.render(null)}
    onDisable={() => {
      void excludeDomain(location.hostname);
      root.render(null);
    }}
  />);
}

function showForcedReminder() {
  document.getElementById("mindful-web-dev-host")?.remove();
  const host = document.createElement("div");
  host.id = "mindful-web-dev-host";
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
    onDismiss={close}
    onDisable={close}
  />);
}
