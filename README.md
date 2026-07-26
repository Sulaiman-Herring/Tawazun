# Mindful Web

A Chrome Manifest V3 extension that provides contextual, locally curated Islamic reminders and a privacy-conscious pause before posting. Built with React, TypeScript, Tailwind CSS, Vite, and CRXJS.

> **Important:** Every reminder in `src/data/hadith.json` is sample data with `reviewed: false`. The text, reference, source, and authenticity must be reviewed by a qualified scholar before production use. The AI layer never creates or edits reminder text.

## MVP features

- Extracts a page title, meta description, and at most 2,000 visible-text characters.
- Classifies pages locally into one of nine fixed categories and selects only from local reminder data.
- Shows at most one dismissible reminder per domain in the configured interval.
- Excludes browser/extension pages, configured sites, banking/payment pages, and pages with password/payment inputs.
- Intercepts click, form-submit, and Ctrl/Cmd+Enter text submissions on X and Reddit; Facebook and LinkedIn adapters are explicit non-intercepting starters.
- Produces a respectful rewrite for every medium/high-risk draft and lets the user place it back into the composer for editing.
- Does not depend on the MV3 service worker staying active; analysis and local classification run from the content script.
- Uses a deterministic local mock analyzer when no proxy is configured.
- Validates proxy results against fixed risk levels and approved local themes.
- Redacts email addresses, phone numbers, card-like numbers, and SSNs.
- Stores settings and reminder timestamps in `chrome.storage.local`; never stores drafts or full history.
- Includes an opt-in developer mode with a popup button that forces a local reminder on the active tab.
- Uses a 200-record local hadith database; AI sees only prefiltered IDs/themes/categories and can select a record but never generate or alter its text.
- Uses URL-first profiles for common sites; unknown sites contribute only the title, description, and about 110 meaningful visible words.
- Enforces category-specific reminder goals (for example moderation for entertainment and guarding speech/privacy for social media) before GPT chooses a local record ID.
- Supports optional PIN-protected parental controls; the PIN is PBKDF2-hashed with a random salt and never stored as plaintext.
- Includes optional Mostafiz Chowdhury mode with four escalating confirmations before a medium/high-risk post can be submitted anyway.
- Includes an opt-in full-screen prayer reminder 15 minutes before Fajr, Dhuhr, Asr, Maghrib, and Isha, plus a developer-mode force trigger.
- Includes opt-in daily statistics with an accessible domain-view bar chart; only current-day aggregate domain counts are stored.

## Setup

Requirements: Node.js 20 or newer and Chrome/Chromium.

```bash
npm install
npm run build
```

Development mode:

```bash
npm run dev
```

## Load the unpacked extension

1. Run `npm run build`.
2. Open `chrome://extensions`.
3. Enable **Developer mode**.
4. Choose **Load unpacked**.
5. Select this project's `dist` directory.
6. Pin **Mindful Web** if desired. Reload the extension after rebuilding.

For reminder testing, open the extension popup, enable **Developer mode**, and
select **Show reminder now**. This bypasses the per-domain reminder interval on
the active HTTP/HTTPS tab without changing stored timestamps.

The root `manifest.json` is the readable source manifest. Vite/CRXJS processes its
TypeScript entry points and emits the browser-ready `dist/manifest.json`. Load
`dist`, not the repository root, because Chrome cannot execute the uncompiled
TypeScript source files directly.

## Optional secure AI proxy

The development build is configured to call the included local proxy at
`http://127.0.0.1:8787/analyze`. Never put a model-provider API key in extension
code or a `VITE_` variable.

Create a fresh key after revoking any key shared in chat or source control. In a
new PowerShell window, set it only for that server process and start the proxy:

```powershell
$env:OPENAI_API_KEY="your-new-key"
npm run proxy
```

Keep that terminal running, then build/reload the extension in a second terminal.
The proxy uses `gpt-5.6` by default; override it server-side with
`$env:OPENAI_MODEL="another-compatible-model"` if needed.

The service receives:

```json
{
  "task": "speech_risk",
  "text": "redacted draft only",
  "candidates": [{ "id": "local-record-id", "themes": ["guarding_speech"], "categories": ["Social Media"] }]
}
```

It must return:

```json
{
  "risk": "low",
  "reason": "Brief explanation",
  "better_version": "Optional respectful rewrite",
  "relevant_theme": "guarding_speech",
  "reminder_id": "an-id-from-the-supplied-local-candidates"
}
```

The included proxy keeps the key server-side, binds only to localhost, rate-limits
requests, caps body size, avoids logging drafts, sets `store: false`, uses strict
Structured Outputs, and applies the prohibited-rulings constraints. Its CORS
allowlist accepts only the supported social platforms, extension pages, and local
development origins. The extension
fails open if analysis is unavailable: it does not permanently block posting.

The **AI features** switch in the popup/options page disables both social-post
analysis and contextual AI reminder selection. When off, the extension makes zero
proxy/API requests and uses local category matching for browsing reminders.

### About the inactive service worker label

Chrome suspends idle Manifest V3 service workers by design. Mindful Web no longer
registers one: page reminders, social-post analysis, rewrites, and the developer
force-reminder command run without it. After installing a newly rebuilt version,
existing tabs still need one reload because Chrome cannot replace a content script
that was already injected by an older extension version.

## Adapter maintenance

Social platforms frequently change their DOM. X and Reddit selectors are isolated in `src/platforms/`; validate them against the current sites before release. Facebook and LinkedIn deliberately return no submission candidate until tested implementations are added. The current MVP covers pointer-click submission of public text posts/comments only—not keyboard shortcuts, images, video, audio, private messages, or editing existing posts.

## Production checklist

- Replace or remove every unreviewed reminder after scholarly verification.
- Add extension icons and a restrictive Content Security Policy.
- Replace broad host permissions with optional/requested host permissions if product UX allows.
- Add Playwright fixtures for each supported platform and test selector drift.
- Conduct privacy, threat-model, accessibility, and Chrome Web Store policy reviews.
