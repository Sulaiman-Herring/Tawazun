import { useEffect, useState } from "react";
import type { FocusGoal, Settings } from "../types";
import { Icon, icons } from "./icons";
import { METHODS } from "./LocationSheet";

const GOALS: { id: FocusGoal; title: string; sub: string; icon: string }[] = [
  { id: "focus", title: "Study with focus", sub: "Pause distractions while I work", icon: icons.focus },
  { id: "prayer", title: "Pray on time", sub: "A calm heads up before each prayer", icon: icons.moon },
  { id: "speech", title: "Think before I post", sub: "A pause before replies on X and Reddit", icon: icons.speech },
  { id: "balance", title: "Browse with balance", sub: "Short reminders as I move around", icon: icons.balance }
];

// Chrome closes the popup whenever focus leaves it, so progress is saved after
// every step and setup resumes where the user left off.
const STEP_KEY = "onboardingStep";

export function Onboarding({ settings, onSave, onDone }: {
  settings: Settings;
  onSave: (next: Settings) => void;
  onDone: (next: Settings) => void;
}) {
  const [step, setStep] = useState<0 | 1>();
  const [goal, setGoal] = useState<FocusGoal>(settings.goal);
  const [address, setAddress] = useState(settings.prayerAddress);
  const [method, setMethod] = useState(settings.prayerCalculationMethod);

  useEffect(() => {
    void chrome.storage.local.get(STEP_KEY).then((result) => setStep(result[STEP_KEY] === 1 ? 1 : 0));
  }, []);

  const finish = (next: Settings) => {
    void chrome.storage.local.remove(STEP_KEY);
    onDone({ ...next, onboarded: true });
  };

  const afterGoal = () => {
    const next = { ...settings, goal };
    // Already have a city (for example from the previous version): never ask again.
    if (settings.prayerAddress.trim()) {
      finish(next);
      return;
    }
    onSave(next);
    void chrome.storage.local.set({ [STEP_KEY]: 1 });
    setStep(1);
  };

  const afterCity = (skip: boolean) => {
    const clean = skip ? "" : address.trim();
    finish({
      ...settings,
      goal,
      prayerAddress: clean,
      prayerCalculationMethod: method,
      prayerReminderEnabled: clean ? true : settings.prayerReminderEnabled
    });
  };

  if (step === undefined) return <main className="w-[360px] p-6 text-sm text-muted">Loading…</main>;
  const needsCity = !settings.prayerAddress.trim();

  return (
    <main className="flex min-h-[540px] w-[360px] flex-col gap-4 px-5 pb-5 pt-[22px]">
      {needsCity && (
        <div className="flex items-center justify-between">
          <div className="flex gap-1.5" aria-hidden="true">
            {[0, 1].map((index) => (
              <span key={index} className={`block h-[5px] w-7 rounded ${index <= step ? "bg-evergreen" : "bg-line-strong"}`} />
            ))}
          </div>
          <span className="text-xs text-muted">Step {step + 1} of 2</span>
        </div>
      )}

      {step === 0 && <>
        <div className="flex flex-col gap-1.5">
          <h1 className="m-0 font-serif text-[27px] font-medium leading-tight text-evergreen">What do you want more of?</h1>
          <p className="m-0 text-sm leading-snug text-muted">Pick one to start. You can change it anytime.</p>
        </div>
        <div className="flex flex-col gap-2" role="radiogroup" aria-label="Your main goal">
          {GOALS.map((item) => {
            const on = item.id === goal;
            return (
              <button key={item.id} role="radio" aria-checked={on} onClick={() => setGoal(item.id)}
                className={`flex min-h-16 items-center gap-3 rounded-[14px] px-3.5 py-2.5 text-left transition ${on ? "border-2 border-evergreen bg-cream" : "border border-line bg-cream/60 hover:border-line-strong"}`}>
                <span className={`grid h-9 w-9 flex-none place-items-center rounded-[10px] ${on ? "bg-evergreen text-sand" : "bg-[#EEE8DB] text-body"}`}>
                  <Icon d={item.icon} />
                </span>
                <span className="flex flex-col">
                  <strong className="text-[15px]">{item.title}</strong>
                  <span className="text-[12.5px] text-muted">{item.sub}</span>
                </span>
              </button>
            );
          })}
        </div>
        <button className="button-lg mt-auto" onClick={afterGoal}>{needsCity ? "Continue" : "Get started"}</button>
      </>}

      {step === 1 && <>
        <div className="flex flex-col gap-1.5">
          <h1 className="m-0 font-serif text-[27px] font-medium leading-tight text-evergreen">Where do you pray?</h1>
          <p className="m-0 text-sm leading-snug text-muted">Your city sets prayer times, so focus sessions can plan around salah. You'll only be asked once.</p>
        </div>
        <label className="flex flex-col gap-1.5">
          <span className="text-[13px] font-semibold text-body">City, state, country</span>
          <input className="field h-11" placeholder="e.g. Dallas, TX, USA" value={address} onChange={(event) => setAddress(event.target.value)}
            onKeyDown={(event) => { if (event.key === "Enter" && address.trim()) afterCity(false); }} />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-[13px] font-semibold text-body">Calculation method</span>
          <select className="field h-11" value={method} onChange={(event) => setMethod(Number(event.target.value))}>
            {METHODS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
        </label>
        <p className="m-0 text-xs leading-snug text-muted">You can change this later from the pin button at the top of Tawazun.</p>
        <div className="mt-auto flex flex-col gap-2">
          <button className="button-lg" onClick={() => afterCity(false)} disabled={!address.trim()}>Get started</button>
          <button className="h-11 text-sm font-semibold text-muted underline underline-offset-4" onClick={() => afterCity(true)}>Skip for now</button>
        </div>
      </>}
    </main>
  );
}
