import { analyzeDraft, classifyPage, isPageCategory } from "../lib/aiClient";
import { setAiUsedStatus } from "../lib/storage";
import type { ExtensionMessage } from "../types";

chrome.runtime.onInstalled.addListener(() => {
  console.info("Mindful Web installed. Local mock analysis is ready.");
});

chrome.runtime.onMessage.addListener((message: ExtensionMessage, _sender, sendResponse) => {
  if (message.type === "ANALYZE_DRAFT") {
    const aiConfigured = Boolean(import.meta.env.VITE_AI_PROXY_URL || import.meta.env.VITE_AI_API_KEY);
    void setAiUsedStatus(aiConfigured);

    if (!aiConfigured) {
      sendResponse({ risk: "low", reason: "No AI configuration provided.", relevant_theme: "guarding_speech" });
      return true;
    }

    analyzeDraft(message.text).then((result) => {
      void setAiUsedStatus(true);
      sendResponse(result);
    }).catch((error: Error) => {
      void setAiUsedStatus(true);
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
