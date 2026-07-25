import type { PlatformAdapter, SubmissionCandidate } from "./types";
import { editableText, replaceEditableText } from "./types";

export const xAdapter: PlatformAdapter = {
  id: "x",
  matches: (host) => host === "x.com" || host.endsWith(".x.com") || host === "twitter.com",
  getCandidate(event): SubmissionCandidate | null {
    const trigger = (event.target as Element | null)?.closest<HTMLElement>(
      '[data-testid="tweetButton"],[data-testid="tweetButtonInline"]'
    );
    if (!trigger) return null;
    const container = trigger.closest('[role="dialog"]') ?? trigger.closest("form") ?? document;
    const editor = container.querySelector<HTMLElement>('[data-testid="tweetTextarea_0"],[contenteditable="true"]');
    const text = editor ? editableText(editor) : "";
    return editor && text ? { editor, trigger, text } : null;
  },
  setText: replaceEditableText,
  submit: ({ trigger }) => trigger.click()
};
