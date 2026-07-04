// WebDev Pro — MV3 service worker.
// Relays toolbar-icon clicks and the keyboard command to the content script,
// which owns all UI state.

const TOGGLE = { type: "WDP_TOGGLE" } as const;

function toggleInTab(tabId?: number) {
  if (typeof tabId !== "number") return;
  // The content script may not exist on restricted pages (chrome://, web store).
  chrome.tabs.sendMessage(tabId, TOGGLE).catch(() => {});
}

chrome.action.onClicked.addListener((tab) => toggleInTab(tab.id));

chrome.commands.onCommand.addListener((command, tab) => {
  if (command === "toggle-ui") toggleInTab(tab?.id);
});
