import { analyzeDraft, classifyPage, isPageCategory } from "../lib/aiClient";
import type { ExtensionMessage } from "../types";

chrome.runtime.onInstalled.addListener(() => {
  console.info("Mindful Web installed. Local mock analysis is ready.");
});

chrome.runtime.onMessage.addListener((message: ExtensionMessage, _sender, sendResponse) => {
  if (message.type === "ANALYZE_DRAFT") {
    analyzeDraft(message.text).then(sendResponse).catch((error: Error) =>
      sendResponse({ risk: "low", reason: error.message, relevant_theme: "guarding_speech" })
    );
    return true;
  }
  if (message.type === "CLASSIFY_PAGE") {
    classifyPage(message.context).then((category) => sendResponse(isPageCategory(category) ? category : "Other"));
    return true;
  }
  return false;
});
