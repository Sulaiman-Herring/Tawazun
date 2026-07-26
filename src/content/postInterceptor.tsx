import type { Root } from "react-dom/client";
import { PostReviewModal } from "../components/PostReviewModal";
import { facebookAdapter } from "../platforms/facebook";
import { linkedinAdapter } from "../platforms/linkedin";
import { redditAdapter } from "../platforms/reddit";
import type { PlatformAdapter, SubmissionCandidate } from "../platforms/types";
import { xAdapter } from "../platforms/x";
import { analyzeDraft, respectfulRewrite } from "../lib/aiClient";
import { redactSensitiveData } from "../lib/redaction";
import { getReminderById, getReminderCandidates, selectReminder } from "../lib/reminders";
import { setAiUsedStatus } from "../lib/storage";
import { SOCIAL_POST_REMINDER_IDS } from "./siteContext";
import type { AnalysisResult } from "../types";

const adapters = [xAdapter, redditAdapter, facebookAdapter, linkedinAdapter];
type Phase = "idle" | "analyzing" | "review";

export function installPostInterceptor(root: Root, mostafizChowdhuryMode = false): () => void {
  const adapter = adapters.find((item) => item.matches(location.hostname));
  if (!adapter) return () => undefined;

  const bypass = new WeakSet<HTMLElement>();
  let phase: Phase = "idle";

  const intercept = (event: Event, candidate: SubmissionCandidate | null) => {
    if (phase !== "idle") {
      // Keep the page frozen during analysis/review while allowing controls inside
      // the extension's own closed Shadow DOM to receive their click.
      const fromExtension = event.composedPath().some(
        (item) => item instanceof HTMLElement && item.id === "mindful-web-host"
      );
      if (!fromExtension) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
      return;
    }
    if (!candidate) return;
    if (bypass.has(candidate.trigger)) {
      bypass.delete(candidate.trigger);
      return;
    }
    event.preventDefault();
    event.stopImmediatePropagation();
    void analyze(candidate);
  };

  const pointerHandler = (event: MouseEvent) => intercept(event, adapter.getCandidate(event));
  const submitHandler = (event: SubmitEvent) => intercept(event, adapter.getCandidate(event));
  const keyboardHandler = (event: KeyboardEvent) => {
    if (event.key !== "Enter" || !(event.ctrlKey || event.metaKey) || !adapter.getKeyboardCandidate) return;
    intercept(event, adapter.getKeyboardCandidate(event.target as HTMLElement));
  };

  async function analyze(candidate: SubmissionCandidate) {
    phase = "analyzing";
    try {
      const redactedDraft = redactSensitiveData(candidate.text);
      const proxyConfigured = Boolean(import.meta.env.VITE_AI_PROXY_URL);
      await setAiUsedStatus(proxyConfigured);
      const candidates = getReminderCandidates(
        "Social Media",
        ["guarding_speech", "social_media", "patience"],
        36,
        SOCIAL_POST_REMINDER_IDS
      );
      const result: AnalysisResult = await analyzeDraft(redactedDraft, candidates);

      if (result.risk === "low") {
        phase = "idle";
        replay(adapter!, candidate, bypass);
        return;
      }

      // Never put redaction placeholders back into the user's composer.
      if (!result.better_version?.trim() || /\[(?:EMAIL|PHONE|NUMBER|IDENTIFIER) REDACTED\]/.test(result.better_version)) {
        result.better_version = respectfulRewrite(candidate.text);
      }
      phase = "review";
      root.render(<PostReviewModal
        result={result}
        reminder={getReminderById(result.reminder_id) ?? selectReminder(undefined, result.relevant_theme)}
        mostafizChowdhuryMode={mostafizChowdhuryMode}
        onEdit={(rewrite) => {
          adapter!.setText(candidate.editor, rewrite ?? respectfulRewrite(candidate.text));
          close();
          candidate.editor.focus();
        }}
        onCancel={close}
        onPost={() => {
          close();
          replay(adapter!, candidate, bypass);
        }}
      />);
    } catch {
      // Fail open: an unavailable analyzer must never permanently block posting.
      phase = "idle";
      replay(adapter!, candidate, bypass);
    }

    function close() {
      root.render(null);
      phase = "idle";
    }
  }

  document.addEventListener("click", pointerHandler, true);
  document.addEventListener("submit", submitHandler, true);
  document.addEventListener("keydown", keyboardHandler, true);
  return () => {
    document.removeEventListener("click", pointerHandler, true);
    document.removeEventListener("submit", submitHandler, true);
    document.removeEventListener("keydown", keyboardHandler, true);
  };
}

function replay(adapter: PlatformAdapter, candidate: SubmissionCandidate, bypass: WeakSet<HTMLElement>) {
  bypass.add(candidate.trigger);
  adapter.submit(candidate);
  window.setTimeout(() => bypass.delete(candidate.trigger), 1000);
}
