import { createRoot, type Root } from "react-dom/client";
import { PostReviewModal } from "../components/PostReviewModal";
import { facebookAdapter } from "../platforms/facebook";
import { linkedinAdapter } from "../platforms/linkedin";
import { redditAdapter } from "../platforms/reddit";
import type { PlatformAdapter, SubmissionCandidate } from "../platforms/types";
import { xAdapter } from "../platforms/x";
import { redactSensitiveData } from "../lib/redaction";
import { selectReminder } from "../lib/reminders";
import type { AnalysisResult } from "../types";

const adapters = [xAdapter, redditAdapter, facebookAdapter, linkedinAdapter];

export function installPostInterceptor(root: Root): () => void {
  const adapter = adapters.find((item) => item.matches(location.hostname));
  if (!adapter) return () => undefined;
  const bypass = new WeakSet<HTMLElement>();
  let reviewing = false;

  const handler = async (event: MouseEvent) => {
    if (reviewing) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    const candidate = adapter.getCandidate(event);
    if (!candidate || bypass.has(candidate.trigger)) {
      if (candidate) bypass.delete(candidate.trigger);
      return;
    }
    event.preventDefault();
    event.stopImmediatePropagation();
    reviewing = true;
    try {
      const result = await chrome.runtime.sendMessage({
        type: "ANALYZE_DRAFT",
        text: redactSensitiveData(candidate.text)
      }) as AnalysisResult;
      if (result.risk === "low") {
        replay(adapter, candidate, bypass);
        return;
      }
      root.render(<PostReviewModal
        result={result}
        reminder={selectReminder(undefined, result.relevant_theme)}
        onEdit={(rewrite) => {
          if (rewrite) adapter.setText(candidate.editor, rewrite);
          close();
          candidate.editor.focus();
        }}
        onCancel={close}
        onPost={() => { close(); replay(adapter, candidate, bypass); }}
      />);
    } catch {
      replay(adapter, candidate, bypass);
    } finally {
      if (!document.querySelector("#mindful-web-root")) reviewing = false;
    }

    function close() {
      root.render(null);
      reviewing = false;
    }
  };
  document.addEventListener("click", handler, true);
  return () => document.removeEventListener("click", handler, true);
}

function replay(adapter: PlatformAdapter, candidate: SubmissionCandidate, bypass: WeakSet<HTMLElement>) {
  bypass.add(candidate.trigger);
  candidate.trigger.click();
  queueMicrotask(() => bypass.delete(candidate.trigger));
}
