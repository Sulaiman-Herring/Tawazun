// Small service worker: lets the pause screen close the distracting tab when the
// user picks "Back to my work". Content scripts cannot close tabs themselves.
chrome.runtime.onMessage.addListener((message: { type?: string }, sender, sendResponse) => {
  if (message.type !== "CLOSE_DISTRACTING_TAB" || sender.tab?.id === undefined) return false;
  const tabId = sender.tab.id;
  void chrome.tabs.query({ windowId: sender.tab.windowId }).then(async (tabs) => {
    if (tabs.length > 1) await chrome.tabs.remove(tabId);
    else await chrome.tabs.update(tabId, { url: "chrome://newtab/" });
    sendResponse({ ok: true });
  });
  return true;
});
