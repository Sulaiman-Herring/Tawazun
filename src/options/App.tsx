import { useEffect, useState } from "react";
import { getSettings, saveSettings } from "../lib/storage";
import type { Settings } from "../types";

export function App() {
  const [settings, setSettings] = useState<Settings>();
  const [domain, setDomain] = useState("");
  const [saved, setSaved] = useState(false);
  const [customHours, setCustomHours] = useState("24");
  const [showCustomInput, setShowCustomInput] = useState(false);
  useEffect(() => { void getSettings().then(setSettings); }, []);
  useEffect(() => {
    if (!settings) return;
    const isPreset = [0.5, 1, 2, 6].includes(settings.reminderIntervalHours);
    setCustomHours(isPreset ? "24" : String(settings.reminderIntervalHours));
    setShowCustomInput(!isPreset);
  }, [settings]);
  if (!settings) return <main className="p-8">Loading…</main>;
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
  return (
    <main className="mx-auto max-w-3xl p-6 md:p-10">
      <p className="text-xs font-bold uppercase tracking-[.18em] text-amber-700">Mindful Web</p>
      <h1 className="mb-2 mt-2 text-4xl font-bold text-evergreen">Settings & privacy</h1>
      <p className="mb-8 text-stone-600">Drafts are never stored. The default analyzer runs locally; a configured proxy receives only redacted draft text.</p>
      <div className="space-y-5">
        <section className="panel space-y-5">
          <h2 className="text-xl font-bold">Core settings</h2>
          <label className="flex items-center justify-between"><span><strong className="block">Extension enabled</strong><small className="text-stone-500">Master switch</small></span><input className="toggle" type="checkbox" checked={settings.enabled} onChange={(e) => void persist({ ...settings, enabled: e.target.checked })} /></label>
          <label className="flex items-center justify-between"><span><strong className="block">AI features</strong><small className="text-stone-500">Disable all API calls to conserve tokens</small></span><input className="toggle" type="checkbox" checked={settings.aiEnabled} onChange={(e) => void persist({ ...settings, aiEnabled: e.target.checked })} /></label>
          <label className="flex items-center justify-between"><span><strong className="block">Developer mode</strong><small className="text-stone-500">Adds a force-reminder control to the popup</small></span><input className="toggle" type="checkbox" checked={settings.developerMode} onChange={(e) => void persist({ ...settings, developerMode: e.target.checked })} /></label>
          <label className="block"><span className="mb-2 block font-semibold">Reminder interval per domain</span><select className="field" value={[0.5, 1, 2, 6].includes(settings.reminderIntervalHours) ? String(settings.reminderIntervalHours) : "custom"} onChange={(e) => {
            if (e.target.value === "custom") {
              setShowCustomInput(true);
              void applyCustomInterval(customHours);
              return;
            }
            setShowCustomInput(false);
            void persistReminderInterval(Number(e.target.value));
          }}><option value={0.5}>30 minutes</option><option value={1}>1 hour</option><option value={2}>2 hours</option><option value={6}>6 hours</option><option value="custom">Custom</option></select></label>
          {showCustomInput ? <label className="block"><span className="mb-2 block text-sm font-semibold text-stone-600">Custom interval (hours, max 24)</span><input className="field" type="number" min="0.5" max="24" step="0.5" value={customHours} onChange={(e) => setCustomHours(e.target.value)} onBlur={() => void applyCustomInterval(customHours)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); void applyCustomInterval(customHours); } }} /></label> : null}
        </section>
        <section className="panel">
          <h2 className="text-xl font-bold">Excluded domains</h2>
          <p className="mb-4 text-sm text-stone-500">Mindful Web will not read page context or intercept posts on these sites.</p>
          <div className="flex gap-2"><input className="field" placeholder="example.com" value={domain} onChange={(e) => setDomain(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") addDomain(); }} /><button className="button" onClick={addDomain}>Add</button></div>
          <ul className="mt-4 space-y-2">{settings.excludedDomains.map((item) => <li className="flex items-center justify-between rounded-xl bg-stone-100 px-3 py-2" key={item}><span>{item}</span><button className="text-sm font-semibold text-red-700" onClick={() => void persist({ ...settings, excludedDomains: settings.excludedDomains.filter((d) => d !== item) })}>Remove</button></li>)}</ul>
        </section>
        <section className="panel text-sm text-stone-600"><h2 className="mb-2 text-xl font-bold text-slate-900">Privacy boundaries</h2><p>No browsing history or submitted drafts are stored. Password, payment, and banking pages are excluded. Email addresses, phone numbers, long numeric identifiers, and obvious personal identifiers are redacted before proxy requests.</p><p className="mt-3">This tool offers reflective and suggestive prompts only. It does not issue religious rulings or decide whether conduct is halal or haram.</p></section>
      </div>
      <div className={`fixed bottom-5 right-5 rounded-xl bg-evergreen px-4 py-2 text-white transition ${saved ? "opacity-100" : "pointer-events-none opacity-0"}`}>Saved</div>
    </main>
  );
}
