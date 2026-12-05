# Tawazun 0.3.0: Built around salah

## New in 0.3.0

- **Focus until the next prayer.** Beside 25 and 50 minutes, one tap starts a session that ends exactly at the next prayer ("Until Asr, 1:12 PM"). The pause screen says how far you are from that prayer.
- **Salah ends the session.** At the adhan, a running session wraps up on its own, and the page shows "It's time for Asr" with **Going to pray**, which counts the prayer as on time. The popup then shows the session summary with a reminder about intentions.
- **Your day between prayers.** The home screen shows today as the five stretches between prayers (Fajr to Dhuhr, Dhuhr to Asr, and so on), filled in with the minutes you focused in each.
- Prayer alerts now wait for a tab you are actually looking at, so a background tab never uses them up.
- Home screen redesigned to fit the new day view, with a compact streak row.
- Developer tools gain an **Adhan** button that acts out the adhan on the current tab, for live demos.

# Tawazun 0.2.0: Focus Mode redesign

## Why

Midpoint feedback: people kept asking "would this really help me?" The extension did seven things a little, so it was hard to see what it was for. This release makes **Focus Mode** the main feature. The other features still work and now live in Settings.

## New

- **Focus sessions.** Set an intention, pick 25, 50 or a custom length, and start. The popup shows a live timer ring, which sites were paused, and a heads up if a prayer falls inside the session.
- **Pause screen.** During a session, sites on the focus list (YouTube, Instagram, TikTok, X, Reddit and more) show a calm full-page pause with a breathing circle and the countdown. Videos are paused. "Back to my work" closes the tab, and "Open for 2 minutes" lets the user through on purpose.
- **Session complete screen.** Minutes focused, distractions paused, streak, and a "did you finish?" check-in.
- **Streaks and daily progress.** Weekly streak dots, minutes focused today, and prayers on time (counted when the user taps "I'll prepare" on the prayer banner). Stored locally as dates and counts only.
- **2-step setup.** Pick a goal, then add a city for prayer times (optional). Asked once only: progress is saved if the popup closes, and the city step is skipped if a city is already saved.
- **Prayer location button** in the popup's top corner (pin icon with your city) to change the city or calculation method later, or turn prayer times off.
- **Focus list in Settings.** Add or remove sites, or run setup again.
- **Developer tools** in the popup (turn on Developer mode in Settings): test reminder, test prayer banner, and a 1-minute demo session.

## Changed

- **New design** across the popup, reminder card, post review and settings: evergreen, sand and gold, with bundled Figtree, Newsreader and Amiri fonts. No font requests to Google.
- **Prayer reminder** is now a slim banner with "Remind in 5" and "I'll prepare", instead of a full-screen takeover.
- **Reminder card** is calmer: no quotation marks around translations (they are short English renderings, not word-for-word), clear reference, and "Ask yourself" reflection.
- **Only reviewed hadith are shown.** Unreviewed records stay in `hadith.json` for scholars to check but are never displayed.
- **"Mostafiz Chowdhury mode"** is now labelled **"Extra pause before posting"** in Settings. Behaviour and the stored setting are unchanged.
- **Popup** no longer lists seven toggles. All toggles moved to Settings, and nothing was removed.
- Removed the unused `activeTab` permission. Added a small background service worker so "Back to my work" can close the tab.
- Fixed: the default reminder interval (24 hours) showed as "Custom" in Settings.

## Testing it

1. `npm install`, then `npm run build`
2. `chrome://extensions`, then Developer mode, then **Load unpacked** and pick `dist`
3. Open the Tawazun popup and go through setup
4. Start a session, then open youtube.com to see the pause screen
5. For a quick demo, turn on Developer mode in Settings and use **1-min demo**
