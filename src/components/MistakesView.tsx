import { AlertTriangle, CheckCircle2, Play, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { CategoryGroup, OptionKey, QuestionRecord, TestDefinition } from '../types/exam';

interface MistakesViewProps {
  questions: QuestionRecord[];
  mistakes: string[];
  onToggleMistake: (questionId: string) => void;
  onStartRetry: (test: TestDefinition) => void;
}

export function MistakesView({
  questions,
  mistakes,
  onToggleMistake,
  onStartRetry,
}: MistakesViewProps) {
  const [catFilter, setCatFilter] = useState<'ALL' | CategoryGroup>('ALL');
  const [topicFilter, setTopicFilter] = useState<string>('ALL');

  const mistakeQuestions = useMemo(() => {
    const mSet = new Set(mistakes);
    return questions.filter((q) => mSet.has(q.id));
  }, [questions, mistakes]);

  const topics = useMemo(
    () => Array.from(new Set(mistakeQuestions.map((q) => q.topic))).sort(),
    [mistakeQuestions],
  );

  const filtered = useMemo(() => {
    return mistakeQuestions.filter((q) => {
      if (catFilter !== 'ALL' && q.categoryGroup !== catFilter) return false;
      if (topicFilter !== 'ALL' && q.topic !== topicFilter) return false;
      return true;
    });
  }, [mistakeQuestions, catFilter, topicFilter]);

  const handleRetryAll = () => {
    if (filtered.length === 0) return;
    onStartRetry({
      id: `mistakes-retry-${Date.now()}`,
      title: 'Mistake Book Revision Test',
      subtitle: `${filtered.length} question(s) from My Mistakes`,
      categoryGroup: catFilter === 'ALL' ? filtered[0].categoryGroup : catFilter,
      engineMode: 'TRE4_OFFICIAL',
      testKind: 'CUSTOM_TEST',
      durationMinutes: Math.max(5, filtered.length * 2),
      questionIds: filtered.map((q) => q.id),
    });
  };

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
              <AlertTriangle size={19} color="#dc2626" /> My Mistakes Book ({filtered.length})
            </h2>
            <p className="muted" style={{ margin: 0, fontSize: '0.86rem' }}>
              Verified incorrect test responses are automatically added here so you can drill weak
              spots until mastered.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            disabled={filtered.length === 0}
            onClick={handleRetryAll}
          >
            <Play size={15} /> Retry Mistakes ({filtered.length})
          </button>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
          <select
            aria-label="Filter mistakes by class"
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value as 'ALL' | CategoryGroup)}
            style={{ padding: 7, borderRadius: 6, border: '1px solid var(--color-border)' }}
          >
            <option value="ALL">All Categories</option>
            <option value="class-6-8">Class 6–8</option>
            <option value="class-9-10">Class 9–10</option>
            <option value="PENDING_CLASS_VERIFICATION">Pending Class PYQs</option>
          </select>

          <select
            aria-label="Filter mistakes by topic"
            value={topicFilter}
            onChange={(e) => setTopicFilter(e.target.value)}
            style={{ padding: 7, borderRadius: 6, border: '1px solid var(--color-border)' }}
          >
            <option value="ALL">All Topics</option>
            {topics.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <CheckCircle2 size={28} color="#16a34a" />
          <h3 style={{ margin: '8px 0 4px' }}>Mistake Book Is Clear</h3>
          <p className="muted" style={{ margin: 0 }}>
            Great job! Incorrect verified test questions or manually flagged questions appear here.
          </p>
        </div>
      ) : (
        <div className="stack" style={{ gap: 12 }}>
          {filtered.map((q) => (
            <div key={q.id} className="card">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: 8,
                  flexWrap: 'wrap',
                  marginBottom: 8,
                }}
              >
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <span className="badge badge-neutral">{q.categoryGroup}</span>
                  <span className="badge badge-primary">{q.topic}</span>
                  <span className="badge badge-info">{q.provenanceLabel}</span>
                </div>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => onToggleMistake(q.id)}
                >
                  <Trash2 size={14} /> Mark Mastered / Remove
                </button>
              </div>
              <div style={{ fontWeight: 500, marginBottom: 8, whiteSpace: 'pre-wrap' }}>
                {q.question}
              </div>
              <div className="stack" style={{ gap: 4, fontSize: '0.86rem' }}>
                {(['A', 'B', 'C', 'D', 'E'] as OptionKey[]).map((key) => (
                  <div key={key} style={{ padding: '4px 8px', background: 'var(--color-bg)', borderRadius: 6 }}>
                    <strong>({key})</strong> {q.options[key]}
                  </div>
                ))}
              </div>
              {q.verificationStatus === 'VERIFIED' && q.verifiedAnswer && (
                <div style={{ marginTop: 8, fontSize: '0.84rem' }}>
                  <strong>Verified Answer:</strong> ({q.verifiedAnswer}) — {q.explanation}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
