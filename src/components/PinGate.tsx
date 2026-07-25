import { useState, type FormEvent } from "react";
import { verifyParentalPin } from "../lib/storage";

export function PinGate({ onUnlock, compact = false }: {
  onUnlock: () => void;
  compact?: boolean;
}) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    if (await verifyParentalPin(pin)) {
      setPin("");
      onUnlock();
    } else {
      setError("Incorrect PIN.");
    }
  };
  return (
    <form className={compact ? "panel space-y-3" : "panel mx-auto max-w-md space-y-4"} onSubmit={(event) => void submit(event)}>
      <div>
        <p className="mb-1 text-xs font-bold uppercase tracking-[.15em] text-amber-700">Parental controls</p>
        <h2 className="m-0 text-xl font-bold text-evergreen">Settings locked</h2>
        <p className="mb-0 mt-2 text-sm text-stone-600">Enter the PIN to edit settings for this session.</p>
      </div>
      <input className="field" type="password" inputMode="numeric" pattern="[0-9]*"
        autoComplete="off" aria-label="Parental control PIN" placeholder="PIN"
        value={pin} onChange={(event) => setPin(event.target.value.replace(/\D/g, "").slice(0, 12))} autoFocus />
      {error && <p className="m-0 text-sm font-semibold text-red-700">{error}</p>}
      <button className="button w-full" type="submit">Unlock settings</button>
    </form>
  );
}
