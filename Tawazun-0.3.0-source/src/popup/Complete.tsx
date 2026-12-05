import { useMemo, useState } from "react";
import { currentStreak, recordPrayerOnTime, setOutcome, type CompletedSession, type FocusHistory, type SessionOutcome } from "../lib/focus";
import { selectReminder } from "../lib/reminders";
import { Icon, icons } from "./icons";

const OUTCOMES: { id: SessionOutcome; label: string }[] = [
  { id: "yes", label: "Yes" },
  { id: "partly", label: "Partly" },
  { id: "not_yet", label: "Not yet" }
];

export function Complete({ summary, history, onDone }: {
  summary: CompletedSession;
  history: FocusHistory;
  onDone: () => void;
}) {
  const [outcome, setLocalOutcome] = useState(summary.outcome);
  const forPrayer = summary.endedFor;
  const reminder = useMemo(() => forPrayer ? selectReminder(undefined, "intentions") : selectReminder("Education", "seeking_knowledge"), [forPrayer]);
  const [praying, setPraying] = useState(false);
  const streak = currentStreak(history);
  const choose = (value: SessionOutcome) => {
    setLocalOutcome(value);
    void setOutcome(value);
  };

  return (
    <main className="flex w-[360px] flex-col">
      <div className="relative flex h-[176px] flex-col items-center justify-center gap-1.5 overflow-hidden bg-evergreen text-center text-sand">
        <svg className="absolute inset-0" width="360" height="176" aria-hidden="true">
          <defs>
            <pattern id="star" width="48" height="48" patternUnits="userSpaceOnUse">
              <g fill="none" stroke="#E8CF9A" strokeOpacity="0.16">
                <rect x="14" y="14" width="20" height="20" />
                <rect x="14" y="14" width="20" height="20" transform="rotate(45 24 24)" />
              </g>
            </pattern>
          </defs>
          <rect width="360" height="176" fill="url(#star)" />
        </svg>
        <span className="kicker relative text-gold-soft">{forPrayer ? `It’s time for ${forPrayer}` : "Session complete"}</span>
        <span className="relative font-serif text-[40px] font-medium leading-none">{summary.minutes} {summary.minutes === 1 ? "minute" : "minutes"}</span>
        <span className="relative text-sm text-mist">
          {forPrayer ? "Focused until salah. Go pray, then come back." : `Alhamdulillah. ${summary.pausedCount === 1 ? "1 distraction paused." : `${summary.pausedCount} distractions paused.`}`}
        </span>
      </div>

      <div className="flex flex-col gap-3.5 px-5 pb-5 pt-4">
        <div className="card flex items-center gap-3 px-3.5 py-3">
          <span className="grid h-10 w-10 flex-none place-items-center rounded-xl bg-[#F3E7CC] text-gold-text"><Icon d={icons.flame} size={20} /></span>
          <div className="flex flex-col">
            <strong className="text-[15px]">{streak}-day streak</strong>
            <span className="text-[12.5px] text-muted">{streak > 1 ? "Keep the chain going tomorrow." : "Day one. Come back tomorrow to build it."}</span>
          </div>
        </div>

        <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
          <legend className="mb-2 p-0 text-[15px] font-bold">
            Did you finish <span className="font-serif font-medium italic">“{summary.intention}”</span>?
          </legend>
          <div className="grid grid-cols-3 gap-2">
            {OUTCOMES.map((item) => (
              <button key={item.id} aria-pressed={outcome === item.id}
                className={`pill ${outcome === item.id ? "pill-on" : ""}`} onClick={() => choose(item.id)}>{item.label}</button>
            ))}
          </div>
        </fieldset>

        <figure className="m-0 rounded-[14px] bg-sand-deep px-3.5 py-3">
          <p className="m-0 font-serif text-base leading-snug text-evergreen">{reminder.translation}</p>
          <figcaption className="mt-1.5 text-xs text-muted">{reminder.reference}</figcaption>
        </figure>

        {forPrayer && !praying
          ? <div className="flex gap-2">
              <button className="h-12 flex-1 rounded-[14px] border border-line-strong text-sm font-semibold text-body" onClick={onDone}>Later</button>
              <button className="h-12 flex-[2] rounded-[14px] bg-gold-soft text-[15px] font-bold text-evergreen-deep transition hover:bg-[#F1DCB0]"
                onClick={() => { setPraying(true); void recordPrayerOnTime(forPrayer); }}>Going to pray</button>
            </div>
          : <button className="button-lg" onClick={onDone}>{praying ? "Done, may Allah accept it" : "Done"}</button>}
      </div>
    </main>
  );
}
