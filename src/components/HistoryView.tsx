import { Eye, History as HistoryIcon, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { CategoryGroup, TestAttempt } from '../types/exam';

interface HistoryViewProps {
  attempts: TestAttempt[];
  onViewAttempt: (attempt: TestAttempt) => void;
  onClearHistory: () => void;
}

export function HistoryView({
  attempts,
  onViewAttempt,
  onClearHistory,
}: HistoryViewProps) {
  const [catFilter, setCatFilter] = useState<'ALL' | CategoryGroup>('ALL');
  const [confirmClear, setConfirmClear] = useState(false);

  const filtered = useMemo(() => {
    if (catFilter === 'ALL') return attempts;
    return attempts.filter((a) => a.categoryGroup === catFilter);
  }, [attempts, catFilter]);

  return (
    <div className="stack">
      <div className="card">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 10,
            flexWrap: 'wrap',
          }}
        >
          <div>
            <h2 style={{ margin: '0 0 4px', fontSize: '1.15rem', display: 'flex', gap: 8, alignItems: 'center' }}>
              <HistoryIcon size={19} /> Local Test History ({filtered.length})
            </h2>
            <p className="muted" style={{ margin: 0, fontSize: '0.86rem' }}>
              All completed test attempts saved privately in this browser&apos;s IndexedDB.
            </p>
          </div>
          {attempts.length > 0 && !confirmClear && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setConfirmClear(true)}
            >
              <Trash2 size={14} /> Clear All History
            </button>
          )}
          {confirmClear && (
            <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--color-danger)' }}>
                Confirm clear all?
              </span>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => {
                  onClearHistory();
                  setConfirmClear(false);
                }}
              >
                Yes, Clear
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setConfirmClear(false)}
              >
                Cancel
              </button>
            </div>
          )}
        </div>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 12 }}>
          {(
            [
              ['ALL', 'All'],
              ['class-6-8', 'Class 6–8'],
              ['class-9-10', 'Class 9–10'],
              ['PENDING_CLASS_VERIFICATION', 'Pending PYQ Vault'],
            ] as Array<['ALL' | CategoryGroup, string]>
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={`btn btn-sm ${catFilter === key ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setCatFilter(key)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <h3 style={{ margin: '0 0 4px' }}>No Test History Recorded Yet</h3>
          <p className="muted" style={{ margin: 0 }}>
            Submit any practice or mock test from Test Series or Daily Practice to inspect past
            solutions and performance.
          </p>
        </div>
      ) : (
        <div className="stack" style={{ gap: 10 }}>
          {filtered.map((a) => (
            <div
              key={a.id}
              className="card"
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 12,
                flexWrap: 'wrap',
              }}
            >
              <div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 4 }}>
                  <span className="badge badge-primary">{a.engineMode}</span>
                  <span className="badge badge-neutral">{a.categoryGroup}</span>
                  {a.autoSubmitted && <span className="badge badge-warning">Auto-Submitted</span>}
                </div>
                <div style={{ fontWeight: 700 }}>{a.testTitle}</div>
                <div className="muted" style={{ fontSize: '0.82rem' }}>
                  {new Date(a.submittedAt).toLocaleString()} • Time:{' '}
                  {Math.floor(a.timeTakenSeconds / 60)}m {a.timeTakenSeconds % 60}s • Score:{' '}
                  {a.summary.totalScore === null
                    ? `Unverified (${a.summary.unverifiedExcludedQuestions} excluded)`
                    : `${a.summary.totalScore} / ${a.summary.maxScoredMarks}`}{' '}
                  • Accuracy:{' '}
                  {a.summary.accuracyPercent === null ? '—' : `${a.summary.accuracyPercent}%`}
                </div>
              </div>

              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => onViewAttempt(a)}
              >
                <Eye size={14} /> Review Result
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
