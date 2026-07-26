import { useEffect, useState } from "react";
import { getSettings, isParentalControlEnabled, saveSettings } from "../lib/storage";
import type { Settings } from "../types";
import { PinGate } from "../components/PinGate";
import { syncStrictCautionRules } from "../lib/caution";

export function App() {
  const [settings, setSettings] = useState<Settings>();
  const [forceStatus, setForceStatus] = useState("");
  const [parentalEnabled, setParentalEnabled] = useState<boolean>();
  const [unlocked, setUnlocked] = useState(false);
  useEffect(() => {
    void getSettings().then((value) => {
      setSettings(value);
      void syncStrictCautionRules(value.strictCautionEnabled);
    });
    void isParentalControlEnabled().then((enabled) => {
      setParentalEnabled(enabled);
      setUnlocked(!enabled);
    });
  }, []);
  const update = async (patch: Partial<Settings>) => {
    if (!settings) return;
    const next = { ...settings, ...patch };
    setSettings(next);
    await saveSettings(next);
  };
  const forceReminder = async () => {
    setForceStatus("");
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab.id || !tab.url?.match(/^https?:\/\//)) throw new Error();
      const response = await chrome.tabs.sendMessage(tab.id, { type: "FORCE_REMINDER" }) as { ok?: boolean };
      if (!response?.ok) throw new Error();
      setForceStatus("Reminder shown on this tab.");
    } catch {
      setForceStatus("Open or reload a regular webpage, then try again.");
    }
  };
  const forcePrayerReminder = async () => {
    setForceStatus("");
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab.id || !tab.url?.match(/^https?:\/\//)) throw new Error();
      const response = await chrome.tabs.sendMessage(tab.id, { type: "FORCE_PRAYER_REMINDER" }) as { ok?: boolean };
      if (!response?.ok) throw new Error();
      setForceStatus("Prayer reminder shown on this tab.");
    } catch {
      setForceStatus("Open or reload a regular webpage, then try again.");
    }
  };
  return (
    <main className="w-[340px] p-5">
      <header className="mb-5"><p className="text-xs font-bold uppercase tracking-[.16em] text-amber-700">Mindful Web</p><h1 className="mt-1 text-2xl font-bold text-evergreen">A gentler internet.</h1></header>
      {!settings || parentalEnabled === undefined ? <p>Loading…</p>
        : parentalEnabled && !unlocked ? <PinGate compact onUnlock={() => setUnlocked(true)} />
        : <div className="space-y-3">
        <label className="panel flex items-center justify-between">
          <span><strong className="block">Extension enabled</strong><small className="text-stone-500">Reminders and posting pause</small></span>
          <input className="toggle" type="checkbox" checked={settings.enabled} onChange={(e) => void update({ enabled: e.target.checked })} />
        </label>
        <label className="panel flex items-center justify-between">
          <span><strong className="block">AI features</strong><small className="text-stone-500">Analysis, rewrites & reminder selection</small></span>
          <input className="toggle" type="checkbox" checked={settings.aiEnabled} onChange={(e) => void update({ aiEnabled: e.target.checked })} />
        </label>
        <label className="panel flex items-center justify-between">
          <span><strong className="block">Developer mode</strong><small className="text-stone-500">Enable testing controls</small></span>
          <input className="toggle" type="checkbox" checked={settings.developerMode} onChange={(e) => void update({ developerMode: e.target.checked })} />
        </label>
        <label className="panel flex items-center justify-between">
          <span><strong className="block">Strict caution</strong><small className="text-stone-500">Block explicit and gambling sites</small></span>
          <input className="toggle" type="checkbox" checked={settings.strictCautionEnabled} onChange={(e) => {
            void syncStrictCautionRules(e.target.checked);
            void update({ strictCautionEnabled: e.target.checked });
          }} />
        </label>
        <label className="panel flex items-center justify-between">
          <span><strong className="block">Mostafiz Chowdhury mode</strong><small className="text-stone-500">Four warnings before posting anyway</small></span>
          <input className="toggle" type="checkbox" checked={settings.mostafizChowdhuryMode} onChange={(e) => void update({ mostafizChowdhuryMode: e.target.checked })} />
        </label>
        <label className="panel flex items-center justify-between">
          <span><strong className="block">Prayer reminder</strong><small className="text-stone-500">Full-screen alert 15 minutes before</small></span>
          <input className="toggle" type="checkbox" checked={settings.prayerReminderEnabled} onChange={(e) => void update({ prayerReminderEnabled: e.target.checked })} />
        </label>
        <label className="panel flex items-center justify-between">
          <span><strong className="block">Daily statistics</strong><small className="text-stone-500">Aggregate today’s views by domain</small></span>
          <input className="toggle" type="checkbox" checked={settings.dailyStatsEnabled} onChange={(e) => void update({ dailyStatsEnabled: e.target.checked })} />
        </label>
        {settings.developerMode && <div className="panel">
          <div className="space-y-2">
            <button className="button w-full" onClick={() => void forceReminder()}>Show browsing reminder now</button>
            <button className="button w-full" onClick={() => void forcePrayerReminder()}>Show prayer reminder now</button>
          </div>
          {forceStatus && <p className="mb-0 mt-2 text-center text-xs text-stone-600">{forceStatus}</p>}
        </div>}
        <button className="w-full py-2 text-sm font-semibold text-evergreen underline" onClick={() => chrome.runtime.openOptionsPage()}>Privacy & site settings</button>
      </div>}
    </main>
  );
}
