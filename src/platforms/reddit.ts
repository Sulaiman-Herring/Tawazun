import type { PlatformAdapter, SubmissionCandidate } from "./types";
import { editableText, isTextEditor, replaceEditableText } from "./types";

const BUTTON = 'button[type="submit"],button[name="submit"],button[slot="submit-button"]';
const EDITOR = 'textarea,[contenteditable="true"][role="textbox"],shreddit-composer div[contenteditable="true"]';

function candidate(container: ParentNode, trigger?: HTMLElement | null): SubmissionCandidate | null {
  const editor = container.querySelector<HTMLElement>(EDITOR);
  const submit = trigger ?? [...container.querySelectorAll<HTMLElement>(BUTTON)].find((button) =>
    /comment|reply|post|save/i.test(button.textContent ?? button.getAttribute("aria-label") ?? "")
  );
  const text = editor ? editableText(editor) : "";
  return editor && submit && text ? { editor, trigger: submit, text } : null;
}

export const redditAdapter: PlatformAdapter = {
  id: "reddit",
  matches: (host) => host === "reddit.com" || host.endsWith(".reddit.com"),
  getCandidate(event) {
    const target = event.target as Element | null;
    const trigger = target?.closest<HTMLElement>(BUTTON);
    if (trigger && !/comment|reply|post|save/i.test(trigger.textContent ?? trigger.getAttribute("aria-label") ?? "")) return null;
    const form = target?.closest("form");
    if (!trigger && event.type !== "submit") return null;
    return candidate(form ?? trigger?.parentElement?.parentElement ?? document, trigger);
  },
  getKeyboardCandidate(editor) {
    if (!isTextEditor(editor) || !editor.matches(EDITOR)) return null;
    return candidate(editor.closest("form") ?? editor.parentElement?.parentElement?.parentElement ?? document);
  },
  setText: replaceEditableText,
  submit: ({ trigger }) => trigger.click()
};
