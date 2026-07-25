import type { PageContext } from "../types";

const MAX_CONTEXT_WORDS = 110;
const CONTENT_SELECTOR = "article,main,[role='main'],h1,h2,h3,p,li,blockquote";
const EXCLUDED_SELECTOR = [
  "nav", "header", "footer", "aside", "form", "button", "input", "textarea",
  "select", "option", "script", "style", "noscript", "svg", "canvas",
  "[hidden]", "[aria-hidden='true']", "[role='navigation']", "[role='dialog']"
].join(",");

export function extractPageContext(options: {
  includeVisibleText?: boolean;
  sitePurpose?: string;
} = {}): PageContext {
  const includeVisibleText = options.includeVisibleText ?? true;
  return {
    // Query strings and fragments can contain identifiers or search terms, so only
    // the origin and a short redacted pathname are eligible for context.
    url: `${location.origin}${location.pathname}`.slice(0, 500),
    title: document.title.slice(0, 300),
    description: (document.querySelector('meta[name="description"]')?.getAttribute("content") ?? "").slice(0, 500),
    text: includeVisibleText ? extractMeaningfulWords() : "",
    hostname: location.hostname,
    sitePurpose: options.sitePurpose
  };
}

function extractMeaningfulWords(): string {
  const preferredRoot = document.querySelector("article,main,[role='main']") ?? document.body;
  if (!preferredRoot) return "";
  const pieces: string[] = [];
  const seen = new Set<string>();
  const elements = preferredRoot.querySelectorAll<HTMLElement>(CONTENT_SELECTOR);

  for (const element of elements) {
    if (element.matches(EXCLUDED_SELECTOR) || element.closest(EXCLUDED_SELECTOR)) continue;
    const style = getComputedStyle(element);
    if (style.display === "none" || style.visibility === "hidden") continue;
    const value = (element.innerText || element.textContent || "").replace(/\s+/g, " ").trim();
    if (value.length < 20 || seen.has(value)) continue;
    seen.add(value);
    for (const word of value.split(/\s+/)) {
      if (isUsefulWord(word)) pieces.push(word);
      if (pieces.length >= MAX_CONTEXT_WORDS) return pieces.join(" ");
    }
  }
  return pieces.join(" ");
}

function isUsefulWord(word: string): boolean {
  return word.length > 1 && /[\p{L}\p{N}]/u.test(word) && !/^https?:\/\//i.test(word);
}
