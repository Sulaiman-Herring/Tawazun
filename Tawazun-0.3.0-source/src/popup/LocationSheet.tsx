import { useState } from "react";
import type { Settings } from "../types";
import { Icon, icons } from "./icons";

export const METHODS: { value: number; label: string }[] = [
  { value: 2, label: "ISNA (North America)" },
  { value: 3, label: "Muslim World League" },
  { value: 4, label: "Umm Al-Qura, Makkah" },
  { value: 1, label: "Karachi" },
  { value: 5, label: "Egyptian General Authority" },
  { value: 13, label: "Diyanet, Turkey" }
];

/** In-popup panel for prayer location, opened from the corner button. */
export function LocationSheet({ settings, onSave, onClose }: {
  settings: Settings;
  onSave: (next: Settings) => void;
  onClose: () => void;
}) {
  const [address, setAddress] = useState(settings.prayerAddress);
  const [method, setMethod] = useState(settings.prayerCalculationMethod);
  const clean = address.trim();

  return (
    <main className="flex w-[360px] flex-col gap-4 px-5 pb-5 pt-3.5">
      <header className="flex items-center gap-1">
        <button aria-label="Back" onClick={onClose}
          className="-ml-2.5 grid h-11 w-11 place-items-center rounded-xl text-muted transition hover:bg-sand-deep hover:text-ink">
          <Icon d={icons.back} size={20} />
        </button>
        <h1 className="m-0 text-[17px] font-bold">Prayer location</h1>
      </header>
      <label className="flex flex-col gap-1.5">
        <span className="text-[13px] font-semibold text-body">City, state, country</span>
        <input className="field h-11" placeholder="e.g. Dallas, TX, USA" value={address} autoFocus
          onChange={(event) => setAddress(event.target.value)} />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className="text-[13px] font-semibold text-body">Calculation method</span>
        <select className="field h-11" value={method} onChange={(event) => setMethod(Number(event.target.value))}>
          {METHODS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
        </select>
      </label>
      <p className="m-0 text-xs leading-snug text-muted">Only your city is sent, to the AlAdhan prayer-times service. Follow your local mosque when times differ.</p>
      <button className="button-lg" disabled={!clean}
        onClick={() => onSave({ ...settings, prayerAddress: clean, prayerCalculationMethod: method, prayerReminderEnabled: true })}>
        Save
      </button>
      {settings.prayerAddress && (
        <button className="h-11 text-sm font-semibold text-muted underline underline-offset-4"
          onClick={() => onSave({ ...settings, prayerAddress: "", prayerReminderEnabled: false })}>
          Turn off prayer times
        </button>
      )}
    </main>
  );
}
