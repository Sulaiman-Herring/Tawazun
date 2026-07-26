const RULE_IDS = [91_001, 91_002];

const ADULT_DOMAINS = [
  "pornhub.com", "xvideos.com", "xnxx.com", "xhamster.com", "redtube.com",
  "youporn.com", "spankbang.com", "hentaihaven.xxx", "nhentai.net",
  "onlyfans.com", "fansly.com"
];

const GAMBLING_DOMAINS = [
  "bet365.com", "stake.com", "bovada.lv", "draftkings.com", "fanduel.com",
  "betmgm.com", "caesars.com", "pokerstars.com"
];

export function isStrictlyBlockedUrl(value: string): boolean {
  try {
    const hostname = new URL(value).hostname.toLowerCase();
    return [...ADULT_DOMAINS, ...GAMBLING_DOMAINS].some(
      (domain) => hostname === domain || hostname.endsWith(`.${domain}`)
    );
  } catch {
    return false;
  }
}

export async function syncStrictCautionRules(enabled: boolean): Promise<void> {
  if (!chrome.declarativeNetRequest?.updateDynamicRules) return;
  const rules: chrome.declarativeNetRequest.Rule[] = enabled ? [
    createRule(RULE_IDS[0], ADULT_DOMAINS),
    createRule(RULE_IDS[1], GAMBLING_DOMAINS)
  ] : [];
  await chrome.declarativeNetRequest.updateDynamicRules({
    removeRuleIds: RULE_IDS,
    addRules: rules
  });
}

function createRule(id: number, domains: string[]): chrome.declarativeNetRequest.Rule {
  return {
    id,
    priority: 1,
    action: {
      type: chrome.declarativeNetRequest.RuleActionType.REDIRECT,
      redirect: { extensionPath: "/blocked.html" }
    },
    condition: {
      requestDomains: domains,
      resourceTypes: [chrome.declarativeNetRequest.ResourceType.MAIN_FRAME]
    }
  };
}
