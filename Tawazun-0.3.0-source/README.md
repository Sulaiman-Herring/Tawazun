# Tawazun

Tawazun is a Chrome Manifest V3 extension that helps Muslim students study with focus. Its main feature is **Focus Mode**: start a session with an intention, and distracting sites show a calm pause screen until you finish, with prayer times built in and streaks to keep you going. It also includes contextual Islamic reminders, a pause before posting, prayer banners, optional parental controls, strict site caution, and privacy-preserving daily statistics.

See [CHANGES.md](CHANGES.md) for what changed in 0.2.0.

Built with React, TypeScript, Tailwind CSS, Vite, and CRXJS.

## Important religious-content notice

Tawazun never asks AI to generate, paraphrase, modify, authenticate, or make rulings from a hadith. AI may select only an approved record ID or theme. Arabic text, translations, sources, references, and authenticity labels always come from the local [`src/data/hadith.json`](src/data/hadith.json) database.

The current database contains 200 records:

- 32 records have `reviewed: true`.
- 168 records have `reviewed: false`.

Only records with `reviewed: true` are ever shown in the extension.

All records—especially those not yet reviewed—should receive qualified scholarly verification before a public production release. Tawazun is a reflective tool, not a source of religious rulings, and does not decide whether behavior is halal, haram, or sinful.

## Features

### Focus Mode

From the popup, set an intention, choose 25 or 50 minutes or **until the next prayer**, and begin. A session that reaches the adhan ends for salah, and **Going to pray** counts the prayer as on time. The home screen shows today as the five stretches between prayers, filled in with your focus minutes. During the session:

- Sites on the focus list show a full-page pause screen with a breathing circle and the time left. Media is paused.
- **Back to my work** closes the tab. **Open for 2 minutes** lets you through on purpose.
- The popup shows a live timer, which sites were paused, and a note if a prayer falls inside the session.

When the session ends you see minutes focused, distractions paused, your streak, and a quick "did you finish?" check-in. Progress is stored locally as dates, minutes and counts only. Edit the focus list in Settings.

### Contextual reminders

On eligible page loads, Tawazun:

1. Checks the URL against built-in profiles for common websites.
2. Uses a known category, purpose, theme priorities, and a strict curated hadith-ID pool when the site is recognized.
3. For an unknown site, reads only:
   - The sanitized URL without query parameters or fragments
   - Page title
   - Meta description
   - Approximately 110 meaningful words from the main visible content
4. Selects a matching record from the local hadith database.
5. Displays the translation, source/reference, optional Arabic text, themes, and a category-specific reflection question.

Common URL profiles currently cover:

- X and Twitter
- Reddit
- Facebook, Instagram, and TikTok
- LinkedIn
- YouTube, Netflix, and Spotify
- Amazon, eBay, Etsy, and Walmart
- Wikipedia, Khan Academy, Coursera, and Udemy
- GitHub, GitLab, Notion, and Google Docs
- CNN, BBC, Reuters, and AP News

Recognized sites use strict record-ID allowlists. For example, streaming services receive reminders about moderation, time, balance, discipline, and content influence; social platforms receive reminders about speech, privacy, truthfulness, gentleness, and arguments.

Unknown sites use local category classification and a category/theme candidate pool. If AI selection is unavailable, Tawazun chooses the highest-scoring local match instead of selecting randomly.

Browsing reminders are rate-limited to one per domain for the configured interval. The available interval is 30 minutes to 24 hours.

### Reflection questions

Routine reminder cards include locally selected questions such as:

- “How can your words here bring benefit rather than harm?”
- “Is this helping you rest with balance, or taking more time than you intended?”
- “Think about what you have done today that was genuinely productive.”
- “How can what you learn here benefit your deen and the people around you?”

Reflection questions do not use AI or consume API tokens.

### Think Before Posting

Tawazun supports public text posts, replies, and comments on:

- X
- Reddit

It recognizes button clicks, native form submissions, and Ctrl/Cmd+Enter. Facebook and LinkedIn adapters are present as non-intercepting placeholders pending platform-specific testing.

Before a supported draft is submitted, Tawazun redacts obvious sensitive information and evaluates:

- Directed insults or humiliation
- Anger-driven language
- Bullying or harassment
- Private-information exposure
- Clearly presented unverified claims
- Arrogance or showing off
- Unnecessary arguments
- Oversharing
- Long-term reputation risk

The analyzer returns:

```json
{
  "risk": "medium",
  "reason": "Brief neutral explanation",
  "better_version": "A complete respectful rewrite",
  "relevant_theme": "guarding_speech",
  "reminder_id": "an-id-from-the-supplied-local-candidates"
}
```

Low-risk posts continue with minimal interruption. Medium/high-risk posts display:

- Risk level and explanation
- Suggested rewrite
- A locally verified reminder selected by ID
- **Use rewrite & edit**
- **Cancel**
- **Post anyway**

Selecting **Post anyway** opens another confirmation reminding the user that Allah (SWT) is always watching. The user always retains the final choice.

#### Extra pause before posting

When enabled, medium/high-risk posts receive four escalating confirmations:

1. “Allah (SWT) is always watching.”
2. A reminder that online words may be copied, shared, and remembered.
3. A prompt to consider harm, humiliation, exposure, or misinformation.
4. A prominent final **DON’T DO IT** warning.

The final screen still provides an informed override, so Tawazun never permanently blocks posting.

### Prayer reminder

The optional prayer reminder checks Fajr, Dhuhr, Asr, Maghrib, and Isha once per minute. Fifteen minutes before the next prayer, a slim banner appears at the top of the page with **Remind in 5** and **I'll prepare**. Tapping **I'll prepare** counts toward "prayers on time" for the day.

The user supplies an address and calculation method. Tawazun retrieves the current day’s schedule from the AlAdhan address-based prayer-times API and caches only that daily schedule. The address is sent to AlAdhan, not to the AI proxy.

Available calculation methods include ISNA, Muslim World League, Umm Al-Qura, University of Islamic Sciences Karachi, Egyptian General Authority of Survey, and Diyanet.

Prayer times are estimates. Users should follow a trusted local mosque timetable when it differs.

### Strict caution

Strict caution is enabled by default. It uses Chrome Declarative Net Request rules to redirect known explicit-adult and gambling domains to a local blocked page.

- The blocked page does not send content to AI.
- A content-script check provides a fallback for tabs already open when rules change.
- The setting is protected when parental controls are enabled.

The included list is intentionally explicit and finite; it is not a comprehensive internet filter. It does not inspect images or classify arbitrary page content.

### Parental controls

Parental controls can protect all settings with a 4–12 digit PIN.

- The PIN is never stored as plaintext.
- Tawazun stores a PBKDF2-SHA-256 derived hash with a random salt and 150,000 iterations.
- Popup and options settings require unlocking for each UI session.
- Disabling parental controls requires the current PIN again.
- **Do not show again on this site** is hidden and blocked while parental controls are active.

Chrome does not allow an extension to prevent its own removal. Anyone who can access `chrome://extensions`, remove the browser profile, or clear extension storage can bypass local parental controls. Managed devices should use Chrome Enterprise force-install policy and a protected operating-system administrator account.

### Daily statistics

Daily statistics are opt-in. When enabled, Tawazun counts page views by domain and displays the top 12 domains in an accessible horizontal bar chart.

It stores only:

- The current local calendar date
- Aggregate counts keyed by domain

It does not store:

- Full URLs
- Page titles or content
- Visit timestamps
- Previous-day history

The current day can be cleared manually at any time.

### Developer mode

Developer mode adds popup controls to:

- Force a normal browsing reminder on the active tab
- Show the prayer banner on the active tab
- Start a 1-minute demo focus session

These controls work only on regular HTTP/HTTPS pages with the current Tawazun content script loaded.

## Requirements

- Node.js 20 or newer
- npm
- Chrome or a Chromium-based browser supporting Manifest V3
- An OpenAI API key only if using real AI analysis

## Install dependencies

From the project directory:

```powershell
cd C:\My-Hack-2026\My-Hack-2026
npm install
```

## Build

```powershell
npm run build
```

This command performs a strict TypeScript check and creates the browser-ready extension in `dist`.

The root [`manifest.json`](manifest.json) is the readable source manifest. Vite/CRXJS converts TypeScript entry points into JavaScript and emits [`dist/manifest.json`](dist/manifest.json).

## Load Tawazun in Chrome

1. Run `npm run build`.
2. Open `chrome://extensions`.
3. Enable **Developer mode**.
4. Select **Load unpacked**.
5. Choose:

   ```text
   C:\My-Hack-2026\My-Hack-2026\dist
   ```

6. Pin **Tawazun** if desired.
7. Reload any tabs that were open before the extension was loaded.

Do not load the repository root. Chrome cannot execute the uncompiled `.ts` and `.tsx` files referenced by the source manifest.

After rebuilding:

1. Select **Reload** on Tawazun in `chrome://extensions`.
2. Reload open webpages once so Chrome injects the new content script.

## Run the real-AI proxy

The extension is configured through `VITE_AI_PROXY_URL`. For local development, copy the example environment file:

```powershell
Copy-Item .env.example .env.local
```

The included configuration uses:

```text
VITE_AI_PROXY_URL=http://127.0.0.1:8787/analyze
```

Never place an OpenAI API key in a `VITE_` variable, extension source, manifest, or browser storage. `VITE_` values are compiled into client-side JavaScript.

Start the proxy in a PowerShell window:

```powershell
cd C:\My-Hack-2026\My-Hack-2026
$env:OPENAI_API_KEY="your-current-key"
npm run proxy
```

Keep that terminal open while using real AI features. Stop it with:

```text
Ctrl+C
```

Restarting only the proxy does not normally require reloading the extension or social-media tabs.

### Proxy behavior

The included proxy:

- Binds to `127.0.0.1:8787`
- Reads `OPENAI_API_KEY` only from the server environment
- Uses `gpt-5.6` by default
- Supports `OPENAI_MODEL` as a server-side override
- Uses the OpenAI Responses API
- Requests strict JSON-schema output
- Sets `store: false`
- Limits request-body size
- Applies a basic local rate limit
- Does not log draft text
- Accepts only supported task types
- Prevents the model from generating hadith or religious rulings

To override the model:

```powershell
$env:OPENAI_MODEL="another-compatible-model"
npm run proxy
```

If the compiled extension has no proxy endpoint, Tawazun uses its deterministic local mock analyzer. If a configured proxy becomes unavailable, posting fails open rather than permanently blocking the user.

## Exclusions and safety boundaries

Tawazun does not operate on:

- Browser-internal pages
- Extension pages
- Configured excluded domains
- Banking/payment domains matched by the local exclusion rules
- Pages containing password, card, or one-time-code inputs for contextual extraction

The posting feature is limited to public text composers. It does not analyze:

- Images
- Video
- Audio
- Private messages
- Passwords
- Payment information
- Hidden form fields

## Troubleshooting

### Chrome reports that `.tsx` content scripts are unsupported

The repository root was loaded instead of the compiled extension. Remove it and load the `dist` directory.

### AI analysis silently allows the post

Tawazun fails open when the proxy cannot be reached.

Check:

```powershell
Invoke-WebRequest http://127.0.0.1:8787/health
```

Then confirm:

- The proxy terminal is running.
- `OPENAI_API_KEY` is set in that terminal.
- The response reports `"ok": true`.
- The social-media tab was reloaded after the last extension build.

### The extension changed but an open page still behaves like the old version

Reload the extension in `chrome://extensions`, then reload the page. Chrome cannot replace a content script already injected by an older build.

### Prayer reminders do not appear

Confirm:

- **Prayer reminder** is enabled.
- A complete city/region/country address is saved.
- The selected calculation method matches the intended timetable.
- The page was loaded after enabling the feature.
- The AlAdhan service is reachable.

Use Developer mode’s **Prayer** button in the popup to test the banner independently of the schedule.

### Daily statistics remain empty

Enable **Daily statistics**, then reload existing pages once. Counts begin only after an enabled Tawazun content script is loaded.

### Strict caution does not redirect immediately

Open the Tawazun popup once to synchronize dynamic Chrome rules. Existing tabs may need a reload.

## Known limitations

- X and Reddit frequently change their DOM; submission selectors require ongoing testing.
- Facebook and LinkedIn posting adapters are placeholders.
- Keyboard support is currently limited to Ctrl/Cmd+Enter.
- An extension cannot prevent its own removal from an unmanaged Chrome profile.
- Strict caution uses a finite domain list and is not a comprehensive content filter.
- Prayer times are calculated estimates, not an authoritative local mosque timetable.
- Daily statistics are domain-level counts, not time-on-site measurements.
- Multiple tabs recording at the exact same instant may race when updating aggregate statistics.
- The supplied mosque photo and extension icon should have appropriate distribution rights before publication.
- A production deployment requires a hosted HTTPS proxy; the localhost proxy is for development.

## Production checklist

- Complete scholarly review of every hadith record.
- Confirm distribution rights for all image assets.
- Add automated adapter fixtures and browser-level tests for X and Reddit.
- Review every strict-caution domain and establish a maintained update process.
- Replace or narrow broad host permissions where practical.
- Deploy the AI proxy behind HTTPS with authentication, abuse protection, rate limits, and secret management.
- Conduct privacy, security, accessibility, and Chrome Web Store policy reviews.
- Package or publish Tawazun with a stable extension ID.
