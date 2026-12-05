import { useCallback, useEffect, useRef, useState } from "react";
import { getSettings, saveSettings } from "../lib/storage";
import { syncStrictCautionRules } from "../lib/caution";
import {
  finishSession, getHistory, getLastCompleted, getSession, isRunning, markSummarySeen, startSession,
  type CompletedSession, type FocusHistory, type FocusSession
} from "../lib/focus";
import { getTodaySchedule, type ScheduledPrayer } from "../lib/prayerTimes";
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
  const [schedule, setSchedule] = useState<ScheduledPrayer[]>();
  const finishing = useRef(false);
  const scheduleRef = useRef<ScheduledPrayer[] | undefined>(undefined);

  const showSummary = useCallback((completed: CompletedSession) => {
    setSummary(completed);
    void markSummarySeen();
  }, []);

  const finish = useCallback(async () => {
    if (finishing.current) return;
    finishing.current = true;
    const completed = await finishSession({ schedule: scheduleRef.current });
    setSession(undefined);
    setHistory(await getHistory());
    if (completed) showSummary(completed);
    finishing.current = false;
  }, [showSummary]);

  useEffect(() => {
    void (async () => {
      const loaded = await getSettings();
      setSettings(loaded);
      void syncStrictCautionRules(loaded.strictCautionEnabled);
      scheduleRef.current = await getTodaySchedule(loaded);
      setSchedule(scheduleRef.current);
      setHistory(await getHistory());
      const current = await getSession();
      const last = await getLastCompleted();
      if (current && !isRunning(current)) await finish();
      else if (!current && last && last.seen === false) showSummary(last);
      else setSession(current);
      setReady(true);
    })();
    const listener = (changes: Record<string, chrome.storage.StorageChange>) => {
      if (changes.focusSession) setSession(changes.focusSession.newValue as FocusSession | undefined);
      const completed = changes.lastCompletedSession?.newValue as CompletedSession | undefined;
      if (completed && completed.seen === false && !finishing.current) showSummary(completed);
      if (changes.focusHistory) void getHistory().then(setHistory);
      if (changes.settings) {
        void getSettings().then(async (next) => {
          setSettings(next);
          scheduleRef.current = await getTodaySchedule(next);
          setSchedule(scheduleRef.current);
        });
      }
    };
    chrome.storage.onChanged.addListener(listener);
    return () => chrome.storage.onChanged.removeListener(listener);
  }, [finish, showSummary]);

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
      schedule={schedule}
      onStart={(intention, minutes, untilPrayer) => void startSession(intention, minutes, untilPrayer).then(setSession)}
      onOpenLocation={() => setEditingLocation(true)}
    />
  );
}
