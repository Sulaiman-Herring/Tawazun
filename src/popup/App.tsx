import { useCallback, useEffect, useRef, useState } from "react";
import { getSettings, saveSettings } from "../lib/storage";
import { syncStrictCautionRules } from "../lib/caution";
import {
  finishSession, getHistory, getSession, isRunning, startSession,
  type CompletedSession, type FocusHistory, type FocusSession
} from "../lib/focus";
import type { Settings } from "../types";
import { Onboarding } from "./Onboarding";
import { Home } from "./Home";
import { Focus } from "./Focus";
import { Complete } from "./Complete";
import { LocationSheet } from "./LocationSheet";

export function App() {
  const [settings, setSettings] = useState<Settings>();
  const [session, setSession] = useState<FocusSession>();
  const [history, setHistory] = useState<FocusHistory>({});
  const [summary, setSummary] = useState<CompletedSession>();
  const [ready, setReady] = useState(false);
  const [editingLocation, setEditingLocation] = useState(false);
  const finishing = useRef(false);

  const finish = useCallback(async () => {
    if (finishing.current) return;
    finishing.current = true;
    const completed = await finishSession();
    setSession(undefined);
    setHistory(await getHistory());
    if (completed) setSummary(completed);
    finishing.current = false;
  }, []);

  useEffect(() => {
    void (async () => {
      const loaded = await getSettings();
      setSettings(loaded);
      void syncStrictCautionRules(loaded.strictCautionEnabled);
      setHistory(await getHistory());
      const current = await getSession();
      if (current && !isRunning(current)) await finish();
      else setSession(current);
      setReady(true);
    })();
    const listener = (changes: Record<string, chrome.storage.StorageChange>) => {
      if (changes.focusSession) setSession(changes.focusSession.newValue as FocusSession | undefined);
      if (changes.focusHistory) void getHistory().then(setHistory);
      if (changes.settings) void getSettings().then(setSettings);
    };
    chrome.storage.onChanged.addListener(listener);
    return () => chrome.storage.onChanged.removeListener(listener);
  }, [finish]);

  if (!settings || !ready) return <main className="w-[360px] p-6 text-sm text-muted">Loading…</main>;

  if (!settings.onboarded) {
    return <Onboarding settings={settings}
      onSave={(next) => { setSettings(next); void saveSettings(next); }}
      onDone={(next) => { setSettings(next); void saveSettings(next); }} />;
  }
  if (summary) {
    return <Complete summary={summary} history={history} onDone={() => setSummary(undefined)} />;
  }
  if (editingLocation) {
    return <LocationSheet settings={settings} onClose={() => setEditingLocation(false)}
      onSave={(next) => { setSettings(next); void saveSettings(next); setEditingLocation(false); }} />;
  }
  if (isRunning(session)) {
    return <Focus session={session} settings={settings} onFinish={() => void finish()} />;
  }
  return (
    <Home
      settings={settings}
      history={history}
      onStart={(intention, minutes) => void startSession(intention, minutes).then(setSession)}
      onOpenLocation={() => setEditingLocation(true)}
    />
  );
}
