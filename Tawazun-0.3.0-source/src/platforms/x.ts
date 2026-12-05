import type { PlatformAdapter, SubmissionCandidate } from "./types";
import { editableText, isTextEditor, replaceEditableText } from "./types";

const BUTTON = '[data-testid="tweetButton"],[data-testid="tweetButtonInline"]';
const EDITOR = '[data-testid="tweetTextarea_0"],[contenteditable="true"][role="textbox"]';

function candidate(container: ParentNode, trigger?: HTMLElement | null): SubmissionCandidate | null {
  const editor = container.querySelector<HTMLElement>(EDITOR);
  const submit = trigger ?? container.querySelector<HTMLElement>(BUTTON);
  const text = editor ? editableText(editor) : "";
  return editor && submit && text ? { editor, trigger: submit, text } : null;
}

export const xAdapter: PlatformAdapter = {
  id: "x",
  matches: (host) => host === "x.com" || host.endsWith(".x.com") || host === "twitter.com",
  getCandidate(event) {
    const target = event.target as Element | null;
    const trigger = target?.closest<HTMLElement>(BUTTON);
    const form = target?.closest("form");
    if (!trigger && event.type !== "submit") return null;
    const container = form ?? trigger?.closest('[role="dialog"]') ?? document;
    return candidate(container, trigger);
  },
  getKeyboardCandidate(editor) {
    if (!isTextEditor(editor) || !editor.matches(EDITOR)) return null;
    return candidate(editor.closest('[role="dialog"]') ?? editor.closest("form") ?? document);
  },
  setText: replaceEditableText,
  submit: ({ trigger }) => trigger.click()
};
