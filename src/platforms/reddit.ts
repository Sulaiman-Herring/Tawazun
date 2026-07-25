import type { PlatformAdapter, SubmissionCandidate } from "./types";
import { editableText, replaceEditableText } from "./types";

export const redditAdapter: PlatformAdapter = {
  id: "reddit",
  matches: (host) => host === "reddit.com" || host.endsWith(".reddit.com"),
  getCandidate(event): SubmissionCandidate | null {
    const trigger = (event.target as Element | null)?.closest<HTMLElement>(
      'button[type="submit"],button[name="submit"],button[slot="submit-button"]'
    );
    if (!trigger || !/comment|reply|post|save/i.test(trigger.textContent ?? trigger.getAttribute("aria-label") ?? "")) return null;
    const container = trigger.closest("form") ?? trigger.parentElement?.parentElement ?? document;
    const editor = container.querySelector<HTMLElement>('textarea,[contenteditable="true"],shreddit-composer div[contenteditable="true"]');
    const text = editor ? editableText(editor) : "";
    return editor && text ? { editor, trigger, text } : null;
  },
  setText: replaceEditableText,
  submit: ({ trigger }) => trigger.click()
};
