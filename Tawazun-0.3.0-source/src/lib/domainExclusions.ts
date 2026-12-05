import type { Settings } from "../types";

const SENSITIVE_HOST_PARTS = [
  "bank", "banking", "paypal.com", "stripe.com", "checkout", "payments",
  "wallet", "account.chase.com", "online.citi.com"
];

export function isDomainExcluded(url: URL, settings: Settings): boolean {
  if (!["http:", "https:"].includes(url.protocol)) return true;
  const host = url.hostname.toLowerCase();
  return settings.excludedDomains.some((d) => host === d || host.endsWith(`.${d}`))
    || SENSITIVE_HOST_PARTS.some((part) => host.includes(part) || url.pathname.toLowerCase().includes(part));
}

export function hasSensitiveInput(): boolean {
  return Boolean(document.querySelector('input[type="password"], input[autocomplete*="cc-"], input[autocomplete="one-time-code"]'));
}
