import type { PlatformAdapter } from "./types";

// Starter adapter: detection is intentionally disabled until Facebook's changing
// composer semantics can be covered by integration tests.
export const facebookAdapter: PlatformAdapter = {
  id: "facebook",
  matches: (host) => host === "facebook.com" || host.endsWith(".facebook.com"),
  getCandidate: () => null,
  setText: () => undefined,
  submit: () => undefined
};
