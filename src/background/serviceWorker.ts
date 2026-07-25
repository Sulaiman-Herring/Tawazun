import { analyzeDraft, classifyPage, isPageCategory } from "../lib/aiClient";
import { setAiUsedStatus } from "../lib/storage";
import type { ExtensionMessage } from "../types";

chrome.runtime.onInstalled.addListener(() => {
  console.info("Mindful Web installed. Local mock analysis is ready.");
});

chrome.runtime.onMessage.addListener((message: ExtensionMessage, _sender, sendResponse) => {
  if (message.type === "ANALYZE_DRAFT") {
    const proxyConfigured = Boolean(import.meta.env.VITE_AI_PROXY_URL);
    void setAiUsedStatus(proxyConfigured);

    analyzeDraft(message.text).then((result) => {
      sendResponse(result);
    }).catch((error: Error) => {
      sendResponse({ risk: "low", reason: error.message, relevant_theme: "guarding_speech" });
    });
    return true;
  }
  if (message.type === "CLASSIFY_PAGE") {
    classifyPage(message.context).then((category) => sendResponse(isPageCategory(category) ? category : "Other"));
    return true;
  }
  return false;
});
