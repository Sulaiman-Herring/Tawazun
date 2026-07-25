import type { PageContext } from "../types";

const SKIP = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "SVG", "CANVAS", "NAV", "FOOTER"]);

export function extractPageContext(): PageContext {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const parent = node.parentElement;
      if (!parent || SKIP.has(parent.tagName) || parent.closest("[hidden],[aria-hidden='true']")) return NodeFilter.FILTER_REJECT;
      if (!node.textContent?.trim()) return NodeFilter.FILTER_REJECT;
      const style = getComputedStyle(parent);
      return style.display === "none" || style.visibility === "hidden"
        ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
    }
  });
  let text = "";
  while (walker.nextNode() && text.length < 2000) text += ` ${walker.currentNode.textContent?.trim()}`;
  return {
    title: document.title.slice(0, 300),
    description: (document.querySelector('meta[name="description"]')?.getAttribute("content") ?? "").slice(0, 500),
    text: text.trim().slice(0, 2000),
    hostname: location.hostname
  };
}
