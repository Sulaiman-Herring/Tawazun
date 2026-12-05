import { useEffect, useState } from "react";
import {
  clearDailyStats, disableParentalControl, enableParentalControl, getDailyStats,
  getSettings, isParentalControlEnabled, saveSettings, type DailyDomainStats
} from "../lib/storage";
import type { Settings } from "../types";
import { PinGate } from "../components/PinGate";
import { syncStrictCautionRules } from "../lib/caution";
import { DailyStatsChart } from "../components/DailyStatsChart";

export function App() {
  const [settings, setSettings] = useState<Settings>();
  const [domain, setDomain] = useState("");
  const [focusSite, setFocusSite] = useState("");
  const [saved, setSaved] = useState(false);
  const [customHours, setCustomHours] = useState("24");
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [parentalEnabled, setParentalEnabled] = useState<boolean>();
  const [unlocked, setUnlocked] = useState(false);
  const [newPin, setNewPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [disablePin, setDisablePin] = useState("");
  const [pinMessage, setPinMessage] = useState("");
  const [dailyStats, setDailyStats] = useState<DailyDomainStats>();
  useEffect(() => {
    void getSettings().then((value) => {
      setSettings(value);
      void syncStrictCautionRules(value.strictCautionEnabled);
    });
    void isParentalControlEnabled().then((enabled) => {
      setParentalEnabled(enabled);
      setUnlocked(!enabled);
    });
    void getDailyStats().then(setDailyStats);
    const storageListener = (changes: Record<string, chrome.storage.StorageChange>) => {
      if (changes.dailyDomainStats) void getDailyStats().then(setDailyStats);
    };
    chrome.storage.onChanged.addListener(storageListener);
    return () => chrome.storage.onChanged.removeListener(storageListener);
  }, []);
  useEffect(() => {
    if (!settings) return;
    const isPreset = [0.5, 1, 2, 6, 24].includes(settings.reminderIntervalHours);
    setCustomHours(isPreset ? "24" : String(settings.reminderIntervalHours));
    setShowCustomInput(!isPreset);
  }, [settings]);
  if (!settings || parentalEnabled === undefined) return <main className="p-8">Loading…</main>;
  const persist = async (next: Settings) => {
    setSettings(next); setSaved(false); await saveSettings(next); setSaved(true);
    window.setTimeout(() => setSaved(false), 1500);
  };
  const persistReminderInterval = async (hours: number) => {
    const normalized = Math.min(24, Math.max(0.5, hours));
    await persist({ ...settings, reminderIntervalHours: normalized });
  };
  const applyCustomInterval = async (rawValue: string) => {
    const parsed = Number(rawValue);
    if (Number.isNaN(parsed)) return;
    const normalized = Math.min(24, Math.max(0.5, parsed));
    setCustomHours(String(normalized));
    await persistReminderInterval(normalized);
  };
  const addDomain = () => {
    const clean = domain.trim().toLowerCase().replace(/^https?:\/\//, "").split("/")[0];
    if (clean && !settings.excludedDomains.includes(clean)) void persist({ ...settings, excludedDomains: [...settings.excludedDomains, clean] });
    setDomain("");
  };
  const addFocusSite = () => {
    const clean = focusSite.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").split("/")[0];
    if (clean && !settings.focusBlocklist.includes(clean)) void persist({ ...settings, focusBlocklist: [...settings.focusBlocklist, clean] });
    setFocusSite("");
  };
  const createPin = async () => {
    setPinMessage("");
    if (!/^\d{4,12}$/.test(newPin)) {
      setPinMessage("Use a PIN containing 4–12 digits.");
      return;
    }
    if (newPin !== confirmPin) {
      setPinMessage("The PINs do not match.");
      return;
    }
    await enableParentalControl(newPin);
    setNewPin("");
    setConfirmPin("");
    setParentalEnabled(true);
    setUnlocked(false);
  };
  const removePin = async () => {
    setPinMessage("");
    if (!await disableParentalControl(disablePin)) {
      setPinMessage("Incorrect PIN.");
      return;
    }
    setDisablePin("");
    setParentalEnabled(false);
    setUnlocked(true);
    setPinMessage("Parental controls disabled.");
  };
  if (parentalEnabled && !unlocked) {
    return (
      <main className="mx-auto max-w-3xl p-6 md:p-10">
        <p className="kicker text-gold-text">Tawazun</p>
        <h1 className="mb-8 mt-2 font-serif text-4xl font-medium text-evergreen">Settings & privacy</h1>
        <PinGate onUnlock={() => setUnlocked(true)} />
      </main>
    );
  }
  return (
    <main className="mx-auto max-w-3xl p-6 md:p-10">
      <p className="kicker text-gold-text">Tawazun</p>
      <h1 className="mb-2 mt-2 font-serif text-4xl font-medium text-evergreen">Settings & privacy</h1>
      <p className="mb-8 text-muted">Drafts are never stored. The default analyzer runs locally; a configured proxy receives only redacted draft text.</p>
      <div className="space-y-5">
        <section className="panel space-y-4">
          <div>
            <h2 className="m-0 text-xl font-bold">Focus mode</h2>
            <p className="mb-0 mt-1 text-sm text-stone-500">These sites show a pause screen during a focus session.</p>
          </div>
          <div className="flex gap-2"><input className="field" placeholder="example.com" aria-label="Add a site to pause" value={focusSite} onChange={(e) => setFocusSite(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") addFocusSite(); }} /><button className="button" onClick={addFocusSite}>Add</button></div>
          <ul className="m-0 flex list-none flex-wrap gap-2 p-0">{settings.focusBlocklist.map((item) => <li className="flex items-center gap-1 rounded-full bg-sand-deep py-1 pl-3 pr-1 text-sm" key={item}><span>{item}</span><button className="grid h-7 w-7 place-items-center rounded-full text-muted hover:bg-line hover:text-ink" aria-label={`Remove ${item}`} onClick={() => void persist({ ...settings, focusBlocklist: settings.focusBlocklist.filter((d) => d !== item) })}>×</button></li>)}</ul>
          <button className="text-sm font-semibold text-evergreen underline underline-offset-4" onClick={() => void persist({ ...settings, onboarded: false })}>Run setup again next time I open Tawazun</button>
        </section>
        <section className="panel space-y-5">
          <h2 className="text-xl font-bold">Core settings</h2>
          <label className="flex items-center justify-between"><span><strong className="block">Extension enabled</strong><small className="text-stone-500">Master switch</small></span><input className="toggle" type="checkbox" checked={settings.enabled} onChange={(e) => void persist({ ...settings, enabled: e.target.checked })} /></label>
          <label className="flex items-center justify-between"><span><strong className="block">AI features</strong><small className="text-stone-500">Disable all API calls to conserve tokens</small></span><input className="toggle" type="checkbox" checked={settings.aiEnabled} onChange={(e) => void persist({ ...settings, aiEnabled: e.target.checked })} /></label>
          <label className="flex items-center justify-between"><span><strong className="block">Developer mode</strong><small className="text-stone-500">Adds a force-reminder control to the popup</small></span><input className="toggle" type="checkbox" checked={settings.developerMode} onChange={(e) => void persist({ ...settings, developerMode: e.target.checked })} /></label>
          <label className="flex items-center justify-between"><span><strong className="block">Strict caution</strong><small className="text-stone-500">Block known explicit-adult and gambling domains</small></span><input className="toggle" type="checkbox" checked={settings.strictCautionEnabled} onChange={(e) => {
            void syncStrictCautionRules(e.target.checked);
            void persist({ ...settings, strictCautionEnabled: e.target.checked });
          }} /></label>
          <label className="flex items-center justify-between"><span><strong className="block">Extra pause before posting</strong><small className="text-stone-500">Four confirmations before posting a risky draft</small></span><input className="toggle" type="checkbox" checked={settings.mostafizChowdhuryMode} onChange={(e) => void persist({ ...settings, mostafizChowdhuryMode: e.target.checked })} /></label>
          <label className="flex items-center justify-between"><span><strong className="block">Prayer reminder</strong><small className="text-stone-500">A calm banner 15 minutes before each prayer</small></span><input className="toggle" type="checkbox" checked={settings.prayerReminderEnabled} onChange={(e) => void persist({ ...settings, prayerReminderEnabled: e.target.checked })} /></label>
          {settings.prayerReminderEnabled && <div className="space-y-3 rounded-xl bg-stone-100 p-4">
            <label className="block"><span className="mb-2 block text-sm font-semibold">Prayer-time address</span><input className="field" placeholder="City, state/province, country" value={settings.prayerAddress} onChange={(e) => setSettings({ ...settings, prayerAddress: e.target.value })} onBlur={() => void persist(settings)} /></label>
            <label className="block"><span className="mb-2 block text-sm font-semibold">Calculation method</span><select className="field" value={settings.prayerCalculationMethod} onChange={(e) => void persist({ ...settings, prayerCalculationMethod: Number(e.target.value) })}>
              <option value={2}>Islamic Society of North America</option>
              <option value={3}>Muslim World League</option>
              <option value={4}>Umm Al-Qura University, Makkah</option>
              <option value={1}>University of Islamic Sciences, Karachi</option>
              <option value={5}>Egyptian General Authority of Survey</option>
              <option value={13}>Diyanet İşleri Başkanlığı, Turkey</option>
            </select></label>
            <p className="m-0 text-xs text-stone-500">The address is sent only to the AlAdhan prayer-times service. Confirm estimates against your local mosque timetable.</p>
          </div>}
          <label className="flex items-center justify-between"><span><strong className="block">Daily statistics</strong><small className="text-stone-500">Count page views by domain for today only</small></span><input className="toggle" type="checkbox" checked={settings.dailyStatsEnabled} onChange={(e) => void persist({ ...settings, dailyStatsEnabled: e.target.checked })} /></label>
          <label className="block"><span className="mb-2 block font-semibold">Reminder interval per domain</span><select className="field" value={[0.5, 1, 2, 6, 24].includes(settings.reminderIntervalHours) ? String(settings.reminderIntervalHours) : "custom"} onChange={(e) => {
            if (e.target.value === "custom") {
              setShowCustomInput(true);
              void applyCustomInterval(customHours);
              return;
            }
            setShowCustomInput(false);
            void persistReminderInterval(Number(e.target.value));
          }}><option value={0.5}>30 minutes</option><option value={1}>1 hour</option><option value={2}>2 hours</option><option value={6}>6 hours</option><option value={24}>Once a day</option><option value="custom">Custom</option></select></label>
          {showCustomInput ? <label className="block"><span className="mb-2 block text-sm font-semibold text-stone-600">Custom interval (hours, max 24)</span><input className="field" type="number" min="0.5" max="24" step="0.5" value={customHours} onChange={(e) => setCustomHours(e.target.value)} onBlur={() => void applyCustomInterval(customHours)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); void applyCustomInterval(customHours); } }} /></label> : null}
        </section>
        <section className="panel">
          <h2 className="text-xl font-bold">Excluded domains</h2>
          <p className="mb-4 text-sm text-stone-500">Tawazun will not read page context or intercept posts on these sites.</p>
          <div className="flex gap-2"><input className="field" placeholder="example.com" value={domain} onChange={(e) => setDomain(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") addDomain(); }} /><button className="button" onClick={addDomain}>Add</button></div>
          <ul className="mt-4 space-y-2">{settings.excludedDomains.map((item) => <li className="flex items-center justify-between rounded-xl bg-stone-100 px-3 py-2" key={item}><span>{item}</span><button className="text-sm font-semibold text-red-700" onClick={() => void persist({ ...settings, excludedDomains: settings.excludedDomains.filter((d) => d !== item) })}>Remove</button></li>)}</ul>
        </section>
        {settings.dailyStatsEnabled && <section className="panel">
          <div className="mb-5 flex items-start justify-between gap-4">
            <div><h2 className="m-0 text-xl font-bold">Today’s browsing</h2><p className="mb-0 mt-1 text-sm text-stone-500">Aggregate domain counts only—no URLs, timestamps, or previous days.</p></div>
            <button className="text-sm font-semibold text-red-700" onClick={() => void clearDailyStats().then(() => getDailyStats().then(setDailyStats))}>Clear today</button>
          </div>
          {dailyStats && <DailyStatsChart stats={dailyStats} />}
        </section>}
        <section className="panel space-y-4">
          <h2 className="text-xl font-bold">Parental controls</h2>
          {!parentalEnabled ? <>
            <p className="text-sm text-stone-600">Create a PIN to require unlocking before any setting can be changed.</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <input className="field" type="password" inputMode="numeric" placeholder="Create PIN (4–12 digits)" value={newPin} onChange={(event) => setNewPin(event.target.value.replace(/\D/g, "").slice(0, 12))} />
              <input className="field" type="password" inputMode="numeric" placeholder="Confirm PIN" value={confirmPin} onChange={(event) => setConfirmPin(event.target.value.replace(/\D/g, "").slice(0, 12))} />
            </div>
            <button className="button" onClick={() => void createPin()}>Enable parental controls</button>
          </> : <>
            <p className="text-sm text-stone-600">Settings are unlocked only for this page session. Enter the current PIN again to disable parental controls.</p>
            <div className="flex gap-2">
              <input className="field" type="password" inputMode="numeric" placeholder="Current PIN" value={disablePin} onChange={(event) => setDisablePin(event.target.value.replace(/\D/g, "").slice(0, 12))} />
              <button className="rounded-xl bg-red-700 px-4 py-2.5 font-semibold text-white" onClick={() => void removePin()}>Disable</button>
            </div>
          </>}
          {pinMessage && <p className="m-0 text-sm font-semibold text-amber-800">{pinMessage}</p>}
        </section>
        <section className="panel text-sm text-stone-600"><h2 className="mb-2 text-xl font-bold text-slate-900">Privacy boundaries</h2><p>No browsing history or submitted drafts are stored. Password, payment, and banking pages are excluded. Email addresses, phone numbers, long numeric identifiers, and obvious personal identifiers are redacted before proxy requests.</p><p className="mt-3">This tool offers reflective and suggestive prompts only. It does not issue religious rulings or decide whether conduct is halal or haram.</p></section>
      </div>
      <div className={`fixed bottom-5 right-5 rounded-xl bg-evergreen px-4 py-2 text-white transition ${saved ? "opacity-100" : "pointer-events-none opacity-0"}`}>Saved</div>
    </main>
  );
}
