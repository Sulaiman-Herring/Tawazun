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
  editor.textContent = text;
  editor.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertText", data: text }));
}
