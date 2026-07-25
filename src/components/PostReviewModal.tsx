import type { AnalysisResult, Reminder } from "../types";
import { ReminderCard } from "./ReminderCard";

export function PostReviewModal({ result, reminder, onEdit, onCancel, onPost }: {
  result: AnalysisResult;
  reminder: Reminder;
  onEdit: (rewrite?: string) => void;
  onCancel: () => void;
  onPost: () => void;
}) {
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
          <button className="mw-btn primary" onClick={onPost}>Post anyway</button>
        </div>
      </section>
    </div>
  );
}
