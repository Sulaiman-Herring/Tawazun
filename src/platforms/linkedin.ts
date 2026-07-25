import type { PlatformAdapter } from "./types";

// Starter adapter; no interception is performed in this MVP placeholder.
export const linkedinAdapter: PlatformAdapter = {
  id: "linkedin",
  matches: (host) => host === "linkedin.com" || host.endsWith(".linkedin.com"),
  getCandidate: () => null,
  setText: () => undefined,
  submit: () => undefined
};
