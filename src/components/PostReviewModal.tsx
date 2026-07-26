import { useState } from "react";
import type { AnalysisResult, Reminder } from "../types";
import { ReminderCard } from "./ReminderCard";

const EXTENDED_WARNINGS = [
  {
    title: "Are you sure you want to post this?",
    message: "Allah (SWT) is always watching.",
    detail: "Your words can affect both you and others."
  },
  {
    title: "Your words may outlast this moment.",
    message: "What you post can be copied, shared, and remembered.",
    detail: "Consider the long-term effect on your reputation and the person receiving it."
  },
  {
    title: "Pause before you make it permanent.",
    message: "Could this harm, humiliate, expose, or mislead someone?",
    detail: "You can still go back, revise the draft, or choose not to post."
  },
  {
    title: "Final warning",
    message: "DON'T DO IT",
    detail: "Take the safer path and return to your draft. The final decision remains yours."
  }
];

export function PostReviewModal({ result, reminder, mostafizChowdhuryMode = false, onEdit, onCancel, onPost }: {
  result: AnalysisResult;
  reminder: Reminder;
  mostafizChowdhuryMode?: boolean;
  onEdit: (rewrite?: string) => void;
  onCancel: () => void;
  onPost: () => void;
}) {
  const [confirmationStep, setConfirmationStep] = useState<number | null>(null);
  const warnings = mostafizChowdhuryMode ? EXTENDED_WARNINGS : EXTENDED_WARNINGS.slice(0, 1);
  if (confirmationStep !== null) {
    const warning = warnings[confirmationStep];
    const isFinalStep = confirmationStep === warnings.length - 1;
    return (
      <div className="mw-backdrop" role="presentation">
        <section className="mw-modal mw-confirm" role="alertdialog" aria-modal="true" aria-labelledby="mw-confirm-title">
          <span className={`mw-risk ${result.risk}`}>
            {mostafizChowdhuryMode ? `Warning ${confirmationStep + 1} of ${warnings.length}` : "One more pause"}
          </span>
          <h2 id="mw-confirm-title">{warning.title}</h2>
          <p className={`mw-watch-reminder ${isFinalStep && mostafizChowdhuryMode ? "mw-final-warning" : ""}`}>{warning.message}</p>
          <p className="mw-reason">{warning.detail}</p>
          <div className="mw-actions">
            <button className="mw-btn secondary" onClick={() => setConfirmationStep(null)}>Go back and review</button>
            {isFinalStep
              ? <button className="mw-btn primary" onClick={onPost}>I understand — post anyway</button>
              : <button className="mw-btn primary" onClick={() => setConfirmationStep(confirmationStep + 1)}>Continue</button>}
          </div>
        </section>
      </div>
    );
  }
  return (
    <div className="mw-backdrop" role="presentation">
      <section className="mw-modal" role="dialog" aria-modal="true" aria-labelledby="mw-review-title">
        <div className="mw-row">
          <div>
            <span className={`mw-risk ${result.risk}`}>{result.risk} risk</span>
            <h2 id="mw-review-title">Take a breath before posting</h2>
          </div>
          <button className="mw-icon" onClick={onCancel} aria-label="Close">×</button>
        </div>
        <p className="mw-reason">{result.reason}</p>
        {result.better_version && (
          <div className="mw-rewrite">
            <strong>Suggested rewrite — review before using</strong>
            <p>{result.better_version}</p>
          </div>
        )}
        <ReminderCard reminder={reminder} compact />
        <p className="mw-note">This is a reflective aid, not a religious ruling. You always choose what to post.</p>
        <div className="mw-actions">
          <button className="mw-btn secondary" onClick={() => onEdit(result.better_version)}>Use rewrite & edit</button>
          <button className="mw-btn secondary" onClick={onCancel}>Cancel</button>
          <button className="mw-btn primary" onClick={() => setConfirmationStep(0)}>Post anyway</button>
        </div>
      </section>
    </div>
  );
}
