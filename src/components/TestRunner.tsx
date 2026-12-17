import {
  AlertTriangle,
  BookMarked,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eraser,
  Flag,
  Grid,
  Send,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { getPaletteStatus } from '../services/scoringEngine';
import type {
  InProgressTestSession,
  OptionKey,
  PaletteStatus,
  QuestionRecord,
  QuestionResponseState,
  TestDefinition,
} from '../types/exam';

interface TestRunnerProps {
  test: TestDefinition;
  questions: QuestionRecord[];
  initialSession?: InProgressTestSession | null;
  bookmarks: string[];
  onToggleBookmark: (questionId: string) => void;
  onAutoSave: (session: InProgressTestSession) => void;
  onSubmitTest: (params: {
    responses: Record<string, QuestionResponseState>;
    autoSubmitted: boolean;
    startedAt: string;
    timeTakenSeconds: number;
  }) => void;
  onExitWithoutSubmit: () => void;
}

const OPTION_KEYS: OptionKey[] = ['A', 'B', 'C', 'D', 'E'];

function formatTimer(totalSec: number): string {
  const s = Math.max(0, totalSec);
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return hrs > 0 ? `${pad(hrs)}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
}

const PALETTE_STYLE: Record<PaletteStatus, { bg: string; fg: string; border: string; label: string }> = {
  answered: { bg: '#0e9f6e', fg: '#ffffff', border: '#0e9f6e', label: 'Answered' },
  'skipped-e': { bg: '#0284c7', fg: '#ffffff', border: '#0284c7', label: 'Option (E) Skip (0)' },
  'not-answered': { bg: '#dc2626', fg: '#ffffff', border: '#dc2626', label: 'Unselected Blank' },
  'marked-review': { bg: '#7c3aed', fg: '#ffffff', border: '#7c3aed', label: 'Marked for Review' },
  'answered-marked-review': {
    bg: '#5b21b6',
    fg: '#ffffff',
    border: '#0e9f6e',
    label: 'Answered & Marked',
  },
  'not-visited': { bg: '#e5ebf4', fg: '#334155', border: '#cbd5e1', label: 'Not Visited' },
};

export function TestRunner({
  test,
  questions,
  initialSession,
  bookmarks,
  onToggleBookmark,
  onAutoSave,
  onSubmitTest,
  onExitWithoutSubmit,
}: TestRunnerProps) {
  const [currentIndex, setCurrentIndex] = useState<number>(initialSession?.currentIndex ?? 0);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(
    initialSession?.remainingSeconds ?? test.durationMinutes * 60,
  );
  const [startedAt] = useState<string>(() => initialSession?.startedAt ?? new Date().toISOString());
  const [responses, setResponses] = useState<Record<string, QuestionResponseState>>(() => {
    if (initialSession?.responses) return initialSession.responses;
    const init: Record<string, QuestionResponseState> = {};
    questions.forEach((q, idx) => {
      init[q.id] = {
        questionId: q.id,
        selectedOption: null,
        visited: idx === 0,
        markedForReview: false,
        timeSpentSeconds: 0,
      };
    });
    return init;
  });

  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [mobilePaletteOpen, setMobilePaletteOpen] = useState(false);
  const submittedRef = useRef(false);

  const currentQuestion = questions[currentIndex];
  const currentResponse = currentQuestion ? responses[currentQuestion.id] : undefined;

  const navigateToQuestion = (targetIdx: number) => {
    const clamped = Math.max(0, Math.min(questions.length - 1, targetIdx));
    const targetQ = questions[clamped];
    setCurrentIndex(clamped);
    if (targetQ) {
      setResponses((prev) => {
        const existing = prev[targetQ.id];
        if (existing?.visited) return prev;
        return {
          ...prev,
          [targetQ.id]: {
            questionId: targetQ.id,
            selectedOption: existing?.selectedOption ?? null,
            visited: true,
            markedForReview: existing?.markedForReview ?? false,
            timeSpentSeconds: existing?.timeSpentSeconds ?? 0,
          },
        };
      });
    }
  };

  // Countdown timer + per-second time tracking + auto-submit
  useEffect(() => {
    const interval = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          if (!submittedRef.current) {
            submittedRef.current = true;
            onSubmitTest({
              responses,
              autoSubmitted: true,
              startedAt,
              timeTakenSeconds: test.durationMinutes * 60,
            });
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [onSubmitTest, responses, startedAt, test.durationMinutes]);

  // Auto-save whenever answers or index change (and every 10s)
  useEffect(() => {
    onAutoSave({
      test,
      currentIndex,
      remainingSeconds,
      startedAt,
      lastSavedAt: new Date().toISOString(),
      responses,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentIndex, responses]);

  const paletteCounts = useMemo(() => {
    const counts: Record<PaletteStatus, number> = {
      answered: 0,
      'skipped-e': 0,
      'not-answered': 0,
      'marked-review': 0,
      'answered-marked-review': 0,
      'not-visited': 0,
    };
    for (const q of questions) {
      counts[getPaletteStatus(q, responses[q.id], test.engineMode)] += 1;
    }
    return counts;
  }, [questions, responses, test.engineMode]);

  const unselectedMeritRiskCount = useMemo(() => {
    if (test.engineMode !== 'TRE4_OFFICIAL') return 0;
    return questions.filter((q) => {
      if (q.paperPart === 'Part-I') return false;
      return (responses[q.id]?.selectedOption ?? null) === null;
    }).length;
  }, [questions, responses, test.engineMode]);

  if (!currentQuestion) {
    return (
      <div className="empty-state" style={{ margin: 24 }}>
        No questions found for this test.
        <div style={{ marginTop: 12 }}>
          <button type="button" className="btn btn-primary" onClick={onExitWithoutSubmit}>
            Back
          </button>
        </div>
      </div>
    );
  }

  const updateCurrentSelection = (opt: OptionKey | null) => {
    setResponses((prev) => ({
      ...prev,
      [currentQuestion.id]: {
        questionId: currentQuestion.id,
        selectedOption: opt,
        visited: true,
        markedForReview: prev[currentQuestion.id]?.markedForReview ?? false,
        timeSpentSeconds: prev[currentQuestion.id]?.timeSpentSeconds ?? 0,
      },
    }));
  };

  const handleMarkForReviewAndNext = () => {
    setResponses((prev) => ({
      ...prev,
      [currentQuestion.id]: {
        questionId: currentQuestion.id,
        selectedOption: prev[currentQuestion.id]?.selectedOption ?? null,
        visited: true,
        markedForReview: true,
        timeSpentSeconds: prev[currentQuestion.id]?.timeSpentSeconds ?? 0,
      },
    }));
    if (currentIndex < questions.length - 1) navigateToQuestion(currentIndex + 1);
  };

  const handleSaveAndNext = () => {
    if (currentIndex < questions.length - 1) navigateToQuestion(currentIndex + 1);
  };

  const handleConfirmManualSubmit = () => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    const elapsed = Math.max(1, test.durationMinutes * 60 - remainingSeconds);
    onSubmitTest({
      responses,
      autoSubmitted: false,
      startedAt,
      timeTakenSeconds: elapsed,
    });
  };

  const isBookmarked = bookmarks.includes(currentQuestion.id);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      {/* Top Exam Header */}
      <header
        style={{
          background: 'var(--color-navy-900)',
          color: '#ffffff',
          padding: '10px 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          flexWrap: 'wrap',
          position: 'sticky',
          top: 0,
          zIndex: 30,
        }}
      >
        <div style={{ minWidth: 0 }}>
          <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{test.title}</div>
          <div style={{ fontSize: '0.74rem', color: '#b4c8ec' }}>
            {test.engineMode === 'TRE4_OFFICIAL'
              ? test.subjectScope === 'COMPOSITE_TRE4_150'
                ? 'Complete TRE-4 Composite Simulator (150 Qs Target • Part-I Negative Marking Pending)'
                : 'English Subject Mode (Part-III Only • Option E = Skip • Unselected Blank = -1/3)'
              : 'Original PYQ Engine (Historical Options Preserved verbatim)'}
          </div>
        </div>

        <div className="row-wrap">
          <div
            className="tabular-nums"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '6px 12px',
              borderRadius: 6,
              background: remainingSeconds <= 300 ? '#dc2626' : 'rgba(255,255,255,0.14)',
              fontWeight: 700,
              fontSize: '0.95rem',
            }}
          >
            <Clock size={16} />
            {formatTimer(remainingSeconds)}
          </div>

          <button
            type="button"
            className="btn btn-sm btn-outline"
            style={{ color: '#fff', borderColor: 'rgba(255,255,255,0.3)', background: 'transparent' }}
            onClick={() => setMobilePaletteOpen(true)}
          >
            <Grid size={15} /> Palette ({currentIndex + 1}/{questions.length})
          </button>

          <button
            type="button"
            className="btn btn-sm btn-success"
            onClick={() => setShowConfirmModal(true)}
          >
            <Send size={14} /> Submit Test
          </button>
        </div>
      </header>

      {/* Main Split Body */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr) 310px',
          gap: 16,
          padding: 16,
          maxWidth: 1320,
          width: '100%',
          margin: '0 auto',
          flex: 1,
        }}
        className="exam-grid"
      >
        {/* Question Area */}
        <div className="stack-md">
          {/* Progress bar */}
          <div style={{ background: '#dde4f0', height: 6, borderRadius: 99, overflow: 'hidden' }}>
            <div
              style={{
                width: `${Math.round(((currentIndex + 1) / questions.length) * 100)}%`,
                height: '100%',
                background: 'var(--color-primary)',
              }}
            />
          </div>

          {test.contentPending && test.targetQuestionCount && (
            <div className="alert alert-warning">
              <AlertTriangle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <strong>CONTENT PENDING ({questions.length}/{test.targetQuestionCount} Loaded):</strong>{' '}
                Showing {questions.length} available question(s) without duplicating or fabricating
                missing questions. Verified items ready: {test.verifiedAvailableCount ?? 0}/
                {test.targetQuestionCount}.
              </div>
            </div>
          )}

          {currentQuestion.passageText && (
            <div className="card" style={{ background: '#fbfcfe', maxHeight: 260, overflowY: 'auto' }}>
              <div style={{ fontWeight: 700, fontSize: '0.85rem', marginBottom: 6, color: 'var(--color-navy-800)' }}>
                {currentQuestion.passageTitle || 'Reading Comprehension Passage'}
              </div>
              <div style={{ fontSize: '0.88rem', whiteSpace: 'pre-line', lineHeight: 1.65 }}>
                {currentQuestion.passageText}
              </div>
            </div>
          )}

          <div className="card stack-md">
            <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
              <div className="row-wrap">
                <span className="badge badge-primary tabular-nums">
                  Question {currentIndex + 1} of {questions.length}
                </span>
                <span className="badge badge-neutral">{currentQuestion.paperPart}</span>
                <span
                  className={`badge ${
                    currentQuestion.verificationStatus === 'VERIFIED'
                      ? 'badge-success'
                      : 'badge-warning'
                  }`}
                >
                  {currentQuestion.provenanceLabel}
                  {currentQuestion.verificationStatus !== 'VERIFIED' ? ' (Not Scored)' : ''}
                </span>
              </div>

              <button
                type="button"
                className={`btn btn-sm ${isBookmarked ? 'btn-warning' : 'btn-outline'}`}
                onClick={() => onToggleBookmark(currentQuestion.id)}
              >
                <BookMarked size={14} /> {isBookmarked ? 'Bookmarked' : 'Bookmark'}
              </button>
            </div>

            <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>
              {currentQuestion.topic} • {currentQuestion.sourceDocument}
              {currentQuestion.originalQuestionNumber
                ? ` • Orig Q.${currentQuestion.originalQuestionNumber}`
                : ''}
              {currentQuestion.sourcePage ? ` (p. ${currentQuestion.sourcePage})` : ''}
            </div>

            <div style={{ fontSize: '1.02rem', fontWeight: 600, lineHeight: 1.55 }}>
              {currentQuestion.question}
            </div>

            {/* 5 Options */}
            <div className="stack-sm">
              {OPTION_KEYS.map((key) => {
                const selected = currentResponse?.selectedOption === key;
                const isTre4Skip = test.engineMode === 'TRE4_OFFICIAL' && key === 'E';
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => updateCurrentSelection(key)}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 12,
                      textAlign: 'left',
                      padding: '11px 14px',
                      borderRadius: 8,
                      border: `2px solid ${
                        selected
                          ? isTre4Skip
                            ? 'var(--color-skip-e)'
                            : 'var(--color-primary)'
                          : 'var(--color-border)'
                      }`,
                      background: selected
                        ? isTre4Skip
                          ? 'var(--color-skip-e-soft)'
                          : 'var(--color-primary-soft)'
                        : isTre4Skip
                          ? '#f7fbff'
                          : 'var(--color-surface)',
                    }}
                  >
                    <span
                      style={{
                        width: 26,
                        height: 26,
                        borderRadius: '50%',
                        flexShrink: 0,
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 700,
                        fontSize: '0.8rem',
                        background: selected
                          ? isTre4Skip
                            ? 'var(--color-skip-e)'
                            : 'var(--color-primary)'
                          : '#e9eff7',
                        color: selected ? '#fff' : 'var(--color-text)',
                      }}
                    >
                      {key}
                    </span>
                    <span style={{ paddingTop: 2, fontSize: '0.93rem' }}>
                      {currentQuestion.options[key]}
                      {isTre4Skip && (
                        <span
                          style={{
                            display: 'block',
                            fontSize: '0.74rem',
                            color: 'var(--color-skip-e)',
                            fontWeight: 600,
                          }}
                        >
                          Prescribed TRE-4 Skip Option (0 negative marking; prevents -1/3 blank penalty)
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Action Buttons */}
            <div
              className="row-wrap"
              style={{
                justifyContent: 'space-between',
                borderTop: '1px solid var(--color-border)',
                paddingTop: 12,
              }}
            >
              <div className="row-wrap">
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  disabled={currentIndex === 0}
                  onClick={() => navigateToQuestion(currentIndex - 1)}
                >
                  <ChevronLeft size={15} /> Previous
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => updateCurrentSelection(null)}
                >
                  <Eraser size={14} /> Clear Response
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  style={{ borderColor: 'var(--color-review)', color: 'var(--color-review)' }}
                  onClick={handleMarkForReviewAndNext}
                >
                  <Flag size={14} /> Mark for Review &amp; Next
                </button>
              </div>

              <button type="button" className="btn btn-primary" onClick={handleSaveAndNext}>
                Save &amp; Next <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>

        {/* Desktop Question Palette */}
        <aside
          className={`card stack-md ${mobilePaletteOpen ? 'palette-open' : 'palette-desktop'}`}
          style={{ alignSelf: 'start', position: 'sticky', top: 76 }}
        >
          <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
            <h2 className="card-title" style={{ fontSize: '0.95rem' }}>
              Question Palette
            </h2>
            {mobilePaletteOpen && (
              <button
                type="button"
                className="btn btn-sm btn-outline"
                onClick={() => setMobilePaletteOpen(false)}
              >
                <X size={14} />
              </button>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 6 }}>
            {questions.map((q, idx) => {
              const st = getPaletteStatus(q, responses[q.id], test.engineMode);
              const sty = PALETTE_STYLE[st];
              const isCurrent = idx === currentIndex;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => {
                    navigateToQuestion(idx);
                    setMobilePaletteOpen(false);
                  }}
                  className="tabular-nums"
                  style={{
                    height: 36,
                    borderRadius: 6,
                    background: sty.bg,
                    color: sty.fg,
                    border: isCurrent ? '2px solid #0f1f3d' : `1px solid ${sty.border}`,
                    fontWeight: 700,
                    fontSize: '0.8rem',
                    boxShadow: isCurrent ? '0 0 0 2px rgba(20,99,255,0.3)' : undefined,
                  }}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <div className="stack-sm" style={{ fontSize: '0.76rem', borderTop: '1px solid var(--color-border)', paddingTop: 10 }}>
            {(Object.keys(PALETTE_STYLE) as PaletteStatus[])
              .filter((k) => test.engineMode === 'TRE4_OFFICIAL' || k !== 'skipped-e')
              .map((key) => (
                <div key={key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <span
                      style={{
                        width: 12,
                        height: 12,
                        borderRadius: 3,
                        background: PALETTE_STYLE[key].bg,
                        display: 'inline-block',
                      }}
                    />
                    {PALETTE_STYLE[key].label}
                  </span>
                  <strong className="tabular-nums">{paletteCounts[key]}</strong>
                </div>
              ))}
          </div>

          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={onExitWithoutSubmit}
          >
            Save &amp; Exit to Menu
          </button>
        </aside>
      </div>

      {/* Confirmation Modal before Manual Submit */}
      {showConfirmModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(10, 20, 40, 0.55)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
            zIndex: 60,
          }}
        >
          <div className="card stack-md" style={{ maxWidth: 480, width: '100%' }}>
            <h2 className="card-title">Confirm Test Submission</h2>
            <div style={{ fontSize: '0.88rem' }} className="stack-sm">
              <div>
                Answered (A–D): <strong>{paletteCounts.answered + paletteCounts['answered-marked-review']}</strong>
              </div>
              {test.engineMode === 'TRE4_OFFICIAL' && (
                <div>
                  Skipped via Option (E) (0 penalty): <strong>{paletteCounts['skipped-e']}</strong>
                </div>
              )}
              <div>
                Unselected / Not Visited:{' '}
                <strong>{paletteCounts['not-answered'] + paletteCounts['not-visited']}</strong>
              </div>
            </div>

            {unselectedMeritRiskCount > 0 && (
              <div className="alert alert-danger">
                <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <strong>TRE-4 Warning:</strong> You have{' '}
                  <strong>{unselectedMeritRiskCount}</strong> Part-II/Part-III question(s) with all
                  5 options left unselected. Under Advt. 15/2026, unselected questions incur{' '}
                  <strong>-1/3 negative marking</strong> (select Option E to skip without penalty).
                </div>
              </div>
            )}

            <div className="row-wrap" style={{ justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setShowConfirmModal(false)}
              >
                Continue Test
              </button>
              <button type="button" className="btn btn-success" onClick={handleConfirmManualSubmit}>
                Confirm &amp; Submit
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @media (max-width: 960px) {
          .exam-grid {
            grid-template-columns: 1fr !important;
          }
          .palette-desktop {
            display: none !important;
          }
          .palette-open {
            position: fixed !important;
            inset: 16px !important;
            z-index: 55 !important;
            overflow-y: auto;
          }
        }
      `}</style>
    </div>
  );
}
