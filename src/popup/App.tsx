import { useEffect, useState } from "react";
import { getSettings, saveSettings } from "../lib/storage";
import type { Settings } from "../types";

export function App() {
  const [settings, setSettings] = useState<Settings>();
  useEffect(() => { void getSettings().then(setSettings); }, []);
  const update = async (patch: Partial<Settings>) => {
    if (!settings) return;
    const next = { ...settings, ...patch };
    setSettings(next);
    await saveSettings(next);
  };
  return (
    <main className="w-[340px] p-5">
      <header className="mb-5"><p className="text-xs font-bold uppercase tracking-[.16em] text-amber-700">Mindful Web</p><h1 className="mt-1 text-2xl font-bold text-evergreen">A gentler internet.</h1></header>
      {!settings ? <p>Loading…</p> : <div className="space-y-3">
        <label className="panel flex items-center justify-between">
          <span><strong className="block">Extension enabled</strong><small className="text-stone-500">Reminders and posting pause</small></span>
          <input className="toggle" type="checkbox" checked={settings.enabled} onChange={(e) => void update({ enabled: e.target.checked })} />
        </label>
        <label className="panel flex items-center justify-between">
          <span><strong className="block">AI analysis</strong><small className="text-stone-500">Local mock by default</small></span>
          <input className="toggle" type="checkbox" checked={settings.aiEnabled} onChange={(e) => void update({ aiEnabled: e.target.checked })} />
        </label>
        <button className="w-full py-2 text-sm font-semibold text-evergreen underline" onClick={() => chrome.runtime.openOptionsPage()}>Privacy & site settings</button>
      </div>}
    </main>
  );
}
