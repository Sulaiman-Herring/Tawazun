export interface SubmissionCandidate {
  editor: HTMLElement;
  trigger: HTMLElement;
  text: string;
}

export interface PlatformAdapter {
  id: "x" | "reddit" | "facebook" | "linkedin";
  matches(hostname: string): boolean;
  getCandidate(event: Event): SubmissionCandidate | null;
  getKeyboardCandidate?(editor: HTMLElement): SubmissionCandidate | null;
  setText(editor: HTMLElement, text: string): void;
  submit(candidate: SubmissionCandidate): void;
}

export function isTextEditor(element: Element | null): element is HTMLElement {
  return element instanceof HTMLElement && element.matches(
    "textarea,[contenteditable='true'],[role='textbox']"
  );
}

export function editableText(editor: HTMLElement): string {
  if (editor instanceof HTMLTextAreaElement || editor instanceof HTMLInputElement) return editor.value.trim();
  return (editor.innerText || editor.textContent || "").trim();
}

export function replaceEditableText(editor: HTMLElement, text: string): void {
  editor.focus();
  if (editor instanceof HTMLTextAreaElement || editor instanceof HTMLInputElement) {
    const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(editor), "value")?.set;
    setter?.call(editor, text);
    editor.dispatchEvent(new Event("input", { bubbles: true }));
    return;
  }

  // Social composers are usually controlled contenteditable implementations
  // (Draft.js/Lexical/ProseMirror). Assigning textContent destroys their internal
  // selection model and can leave Backspace and typing unusable. A selection-based
  // edit follows the same browser editing path as user input.
  const selection = window.getSelection();
  const range = document.createRange();
  range.selectNodeContents(editor);
  selection?.removeAllRanges();
  selection?.addRange(range);
  const inserted = document.execCommand("insertText", false, text);
  if (!inserted) {
    range.deleteContents();
    range.insertNode(document.createTextNode(text));
  }
  editor.dispatchEvent(new InputEvent("input", {
    bubbles: true,
    inputType: "insertText",
    data: text
  }));

  // Leave a collapsed caret at the end so Backspace and continued typing work.
  const finalRange = document.createRange();
  finalRange.selectNodeContents(editor);
  finalRange.collapse(false);
  selection?.removeAllRanges();
  selection?.addRange(finalRange);
}
