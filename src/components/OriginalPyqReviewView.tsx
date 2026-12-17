import {
  AlertTriangle,
  ArrowLeft,
  BookMarked,
  FileText,
  Play,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import type {
  OptionKey,
  PaperPart,
  PyqBookletMeta,
  QuestionRecord,
  TestDefinition,
} from '../types/exam';

interface OriginalPyqReviewViewProps {
  booklet: PyqBookletMeta;
  questions: QuestionRecord[];
  matchedTest?: TestDefinition;
  bookmarks: string[];
  mistakes: string[];
  onToggleBookmark: (questionId: string) => void;
  onToggleMistake: (questionId: string) => void;
  onStartPyqTest: (test: TestDefinition) => void;
  onBack: () => void;
}

export function OriginalPyqReviewView({
  booklet,
  questions,
  matchedTest,
  bookmarks,
  mistakes,
  onToggleBookmark,
  onToggleMistake,
  onStartPyqTest,
  onBack,
}: OriginalPyqReviewViewProps) {
  const [partFilter, setPartFilter] = useState<'ALL' | PaperPart>('ALL');

  const partCounts = useMemo(() => {
    return {
      partI: questions.filter((q) => q.paperPart === 'Part-I').length,
      partII: questions.filter((q) => q.paperPart === 'Part-II').length,
      partIII: questions.filter((q) => q.paperPart === 'Part-III').length,
    };
  }, [questions]);

  const filtered = useMemo(() => {
    if (partFilter === 'ALL') return questions;
    return questions.filter((q) => q.paperPart === partFilter);
  }, [questions, partFilter]);

  return (
    <div className="stack-lg">
      <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
        <button type="button" className="btn btn-secondary btn-sm" onClick={onBack}>
          <ArrowLeft size={15} /> Back
        </button>
        {matchedTest && (
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => onStartPyqTest(matchedTest)}
          >
            <Play size={14} /> Open in Original PYQ Test Engine ({questions.length} Qs)
          </button>
        )}
      </div>

      <div className="card stack-md">
        <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
          <div>
            <div className="row-wrap" style={{ marginBottom: 6 }}>
              <span className="badge badge-primary">
                {booklet.examCycle} ({booklet.examYear})
              </span>
              <span className="badge badge-warning">
                {booklet.classMappingStatus === 'VERIFIED_LOCAL'
                  ? `Assigned: ${booklet.assignedClassCategory}`
                  : 'PENDING CLASS VERIFICATION'}
              </span>
              <span className="badge badge-neutral">Original Historical Options (D)/(E)</span>
            </div>
            <h1 className="card-title">
              <FileText size={18} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
              {booklet.code} (Series {booklet.series}) — Read-Only Paper Review
            </h1>
            <p className="card-subtitle">
              {booklet.coverTitle} • {questions.length} Extracted Original English Questions •{' '}
              {booklet.historicalPresetKey === 'TRE-1-17MV'
                ? 'Historical -1/4 negative marking'
                : 'Historical 0 negative marking'}
            </p>
          </div>
        </div>

        <div className="alert alert-warning">
          <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>Pending Answer Key &amp; Verbatim Preservation Notice:</strong> Every question
            below preserves original PDF wording and the historical 5-option convention (
            <code>(D) More than one of the above</code> / <code>(E) None of the above</code>).
            Questions marked <strong>PENDING VERIFICATION</strong> have no uploaded official BPSC
            answer key and are excluded from scored totals.
          </div>
        </div>

        <div className="row-wrap">
          <button
            type="button"
            className={`btn btn-sm ${partFilter === 'ALL' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setPartFilter('ALL')}
          >
            All Extracted English ({questions.length})
          </button>
          {partCounts.partI > 0 && (
            <button
              type="button"
              className={`btn btn-sm ${partFilter === 'Part-I' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setPartFilter('Part-I')}
            >
              Part-I Language ({partCounts.partI})
            </button>
          )}
          {partCounts.partII > 0 && (
            <button
              type="button"
              className={`btn btn-sm ${partFilter === 'Part-II' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setPartFilter('Part-II')}
            >
              Part-II English Subject ({partCounts.partII})
            </button>
          )}
          {partCounts.partIII > 0 && (
            <button
              type="button"
              className={`btn btn-sm ${partFilter === 'Part-III' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setPartFilter('Part-III')}
            >
              Part-III English Subject ({partCounts.partIII})
            </button>
          )}
        </div>
      </div>

      <div className="stack-md">
        {filtered.map((q) => {
          const isBookmarked = bookmarks.includes(q.id);
          const isMistake = mistakes.includes(q.id);
          const isVerified = q.verificationStatus === 'VERIFIED' && q.verifiedAnswer !== null;

          return (
            <div key={q.id} className="card stack-sm">
              <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
                <div className="row-wrap">
                  <span className="badge badge-primary">
                    Orig. Q.{q.originalQuestionNumber ?? '—'}
                  </span>
                  <span className="badge badge-neutral">{q.paperPart}</span>
                  <span className="badge badge-neutral">{q.topic}</span>
                  <span
                    className={`badge ${isVerified ? 'badge-success' : 'badge-warning'}`}
                  >
                    {isVerified ? 'ORIGINAL PYQ — VERIFIED' : 'PENDING VERIFICATION (Not Scored)'}
                  </span>
                </div>
                <div className="row-wrap">
                  <button
                    type="button"
                    className={`btn btn-sm ${isBookmarked ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => onToggleBookmark(q.id)}
                  >
                    <BookMarked size={14} /> {isBookmarked ? 'Bookmarked' : 'Bookmark'}
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm ${isMistake ? 'btn-danger' : 'btn-secondary'}`}
                    onClick={() => onToggleMistake(q.id)}
                  >
                    <AlertTriangle size={14} /> {isMistake ? 'In Mistakes' : '+ Mistake'}
                  </button>
                </div>
              </div>

              {q.passageText && (
                <div
                  style={{
                    padding: 10,
                    background: 'var(--color-surface-muted)',
                    borderRadius: 6,
                    fontSize: '0.85rem',
                    whiteSpace: 'pre-wrap',
                  }}
                >
                  <strong>{q.passageTitle || 'Passage'}:</strong> {q.passageText}
                </div>
              )}

              <div style={{ fontWeight: 500, whiteSpace: 'pre-wrap' }}>{q.question}</div>

              <div className="stack-sm" style={{ gap: 5 }}>
                {(['A', 'B', 'C', 'D', 'E'] as OptionKey[]).map((k) => {
                  const isRight = isVerified && q.verifiedAnswer === k;
                  return (
                    <div
                      key={k}
                      style={{
                        padding: '6px 10px',
                        borderRadius: 6,
                        border: `1px solid ${
                          isRight ? 'var(--color-success)' : 'var(--color-border)'
                        }`,
                        background: isRight ? 'rgba(22, 163, 74, 0.08)' : 'var(--color-bg)',
                        fontSize: '0.88rem',
                      }}
                    >
                      <strong>({k})</strong> {q.options[k]}
                      {isRight && (
                        <span style={{ marginLeft: 8, fontWeight: 700, color: 'var(--color-success)' }}>
                          (Verified Key)
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="muted" style={{ fontSize: '0.8rem' }}>
                Source: {q.sourceDocument}
                {q.sourcePage ? ` • PDF Page ${q.sourcePage}` : ''}
                {!isVerified && ' • Official Answer Key Pending Upload (Excluded from Scoring)'}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
