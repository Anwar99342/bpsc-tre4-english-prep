import {
  AlertTriangle,
  ArrowLeft,
  BookMarked,
  CheckCircle2,
  Clock,
  HelpCircle,
  RotateCcw,
  Target,
  TrendingUp,
  XCircle,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import type {
  AppRoute,
  ExamRulesConfig,
  OptionKey,
  QuestionRecord,
  TestAttempt,
  TestDefinition,
} from '../types/exam';

interface ResultViewProps {
  attempt: TestAttempt;
  questions: QuestionRecord[];
  rulesConfig: ExamRulesConfig;
  bookmarks: string[];
  mistakes: string[];
  onToggleBookmark: (questionId: string) => void;
  onToggleMistake: (questionId: string) => void;
  onNavigate: (route: AppRoute) => void;
  onStartQuickRetry?: (test: TestDefinition) => void;
}

type ReviewFilter = 'ALL' | 'INCORRECT' | 'CORRECT' | 'UNATTEMPTED' | 'UNVERIFIED';

function formatDuration(sec: number): string {
  const mins = Math.floor(sec / 60);
  const rem = sec % 60;
  return `${mins}m ${rem}s`;
}

export function ResultView({
  attempt,
  questions,
  rulesConfig,
  bookmarks,
  mistakes,
  onToggleBookmark,
  onToggleMistake,
  onNavigate,
  onStartQuickRetry,
}: ResultViewProps) {
  const [filter, setFilter] = useState<ReviewFilter>('ALL');

  const { summary } = attempt;

  const wrongVerifiedIds = useMemo(() => {
    return questions
      .filter((q) => {
        if (!q.includeInScoredResults || !q.verifiedAnswer) return false;
        const selected = attempt.responses[q.id]?.selectedOption ?? null;
        if (!selected) return false;
        if (q.optionMode === 'tre4-skip-e' && selected === 'E') return false;
        return selected !== q.verifiedAnswer;
      })
      .map((q) => q.id);
  }, [questions, attempt.responses]);

  const filteredQuestions = useMemo(() => {
    return questions.filter((q) => {
      const resp = attempt.responses[q.id];
      const selected = resp?.selectedOption ?? null;
      const isScored =
        q.verificationStatus === 'VERIFIED' &&
        q.verifiedAnswer !== null &&
        q.includeInScoredResults;

      if (filter === 'UNVERIFIED') return !isScored;
      if (filter === 'ALL') return true;
      if (!isScored) return false;

      const isBlankOrE =
        selected === null || (q.optionMode === 'tre4-skip-e' && selected === 'E');
      if (filter === 'UNATTEMPTED') return isBlankOrE;
      if (filter === 'CORRECT') return !isBlankOrE && selected === q.verifiedAnswer;
      if (filter === 'INCORRECT') return !isBlankOrE && selected !== q.verifiedAnswer;
      return true;
    });
  }, [questions, attempt.responses, filter]);

  const handleRetryWrongQuestions = () => {
    if (!onStartQuickRetry || wrongVerifiedIds.length === 0) return;
    onStartQuickRetry({
      id: `retry-wrong-${attempt.id}`,
      title: `Mistake Retry: ${attempt.testTitle}`,
      subtitle: `${wrongVerifiedIds.length} verified incorrect question(s) from this attempt`,
      categoryGroup: attempt.categoryGroup,
      engineMode: attempt.engineMode,
      testKind: 'CUSTOM_TEST',
      durationMinutes: Math.max(5, wrongVerifiedIds.length),
      questionIds: wrongVerifiedIds,
    });
  };

  return (
    <div className="stack">
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => onNavigate('history')}
        >
          <ArrowLeft size={15} /> Back to Test History
        </button>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {wrongVerifiedIds.length > 0 && onStartQuickRetry && (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={handleRetryWrongQuestions}
            >
              <RotateCcw size={15} /> Retry {wrongVerifiedIds.length} Wrong Question(s)
            </button>
          )}
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onNavigate('analytics')}
          >
            <TrendingUp size={15} /> Performance Analytics
          </button>
        </div>
      </div>

      {/* Header Score Card */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
          <div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 6 }}>
              <span className="badge badge-primary">
                {attempt.engineMode === 'TRE4_OFFICIAL'
                  ? summary.subjectScope === 'COMPOSITE_TRE4_150'
                    ? 'Complete TRE-4 Simulator (150-Q Target)'
                    : 'English Subject Only (Part-III • 80-Q Full Mock Pattern)'
                  : 'Original PYQ Historical Engine'}
              </span>
              <span className="badge badge-neutral">{attempt.categoryGroup}</span>
              {summary.targetQuestionCount &&
                summary.totalQuestions < summary.targetQuestionCount && (
                  <span className="badge badge-warning">
                    CONTENT PENDING ({summary.totalQuestions}/{summary.targetQuestionCount} Loaded)
                  </span>
                )}
              {attempt.autoSubmitted && (
                <span className="badge badge-warning">Auto-Submitted on Timer Expiry</span>
              )}
            </div>
            <h2 style={{ margin: '0 0 4px', fontSize: '1.2rem' }}>{attempt.testTitle}</h2>
            <p className="muted" style={{ margin: 0, fontSize: '0.84rem' }}>
              Submitted: {new Date(attempt.submittedAt).toLocaleString()} • Time Taken:{' '}
              {formatDuration(attempt.timeTakenSeconds)} / {formatDuration(attempt.durationLimitSeconds)}
            </p>
          </div>
        </div>

        <div className="kpi-grid" style={{ marginTop: 14 }}>
          <div className="kpi-box">
            <div className="kpi-value tabular-nums">
              {summary.totalScore === null
                ? 'Excluded'
                : `${summary.totalScore} / ${summary.maxScoredMarks}`}
            </div>
            <div className="kpi-label">Verified Total Score</div>
          </div>
          <div className="kpi-box">
            <div className="kpi-value tabular-nums">
              {summary.meritScorePartIIAndIII === null
                ? 'N/A'
                : `${summary.meritScorePartIIAndIII} / ${summary.meritMaxMarks}`}
            </div>
            <div className="kpi-label">Part II + III Merit Marks</div>
          </div>
          <div className="kpi-box">
            <div className="kpi-value tabular-nums">
              {summary.accuracyPercent === null ? '—' : `${summary.accuracyPercent}%`}
            </div>
            <div className="kpi-label">Accuracy (Attempted)</div>
          </div>
          <div className="kpi-box">
            <div className="kpi-value tabular-nums">{summary.attemptPercent}%</div>
            <div className="kpi-label">Attempt Rate</div>
          </div>
        </div>

        <div className="kpi-grid" style={{ marginTop: 10 }}>
          <div className="kpi-box">
            <div className="kpi-value" style={{ color: 'var(--color-success)' }}>
              {summary.correctCount}
            </div>
            <div className="kpi-label">Correct</div>
          </div>
          <div className="kpi-box">
            <div className="kpi-value" style={{ color: 'var(--color-danger)' }}>
              {summary.incorrectCount}
            </div>
            <div className="kpi-label">Incorrect</div>
          </div>
          <div className="kpi-box">
            <div className="kpi-value">{summary.skippedViaECount}</div>
            <div className="kpi-label">Skipped via Option (E)</div>
          </div>
          <div className="kpi-box">
            <div className="kpi-value" style={{ color: 'var(--color-warning)' }}>
              {summary.unselectedBlankCount}
            </div>
            <div className="kpi-label">Left Blank (Unselected)</div>
          </div>
        </div>

        <div className="alert alert-info" style={{ marginTop: 14 }}>
          <HelpCircle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>Scoring Rule:</strong> {summary.rulesSnapshotNote}
            {summary.unverifiedExcludedQuestions > 0 && (
              <div style={{ marginTop: 4 }}>
                <strong>{summary.unverifiedExcludedQuestions}</strong> question(s) without verified
                official answer keys are excluded from scored totals.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Qualifying & Merit Separation Card */}
      <div className="grid-2">
        <div className="card">
          <h3 style={{ marginTop: 0, fontSize: '1rem', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Target size={17} /> Qualifying &amp; Merit Notes
          </h3>
          <div className="stack" style={{ gap: 10 }}>
            <div style={{ padding: 10, border: '1px solid var(--color-border)', borderRadius: 8 }}>
              <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>
                Part-I Language Qualifying Check (30% Minimum)
              </div>
              <div className="muted" style={{ fontSize: '0.82rem', marginTop: 4 }}>
                {summary.partIQualifyingPassed === null
                  ? summary.subjectScope === 'ENGLISH_SUBJECT_ONLY'
                    ? 'Not included — this is an English Subject (Part-III) test only.'
                    : 'Not applicable or no scored Part-I questions in this test.'
                  : summary.partIQualifyingPassed
                    ? 'Passed ≥ 30% on scored Part-I questions.'
                    : 'Below 30% on scored Part-I questions.'}
              </div>
              {(summary.partBreakdowns.some((b) => b.part === 'Part-I') ||
                summary.subjectScope === 'COMPOSITE_TRE4_150') && (
                <div style={{ marginTop: 6, fontSize: '0.78rem', color: 'var(--color-warning)' }}>
                  Part-I negative marking status: {rulesConfig.partScoring.partI.negativeMarkingStatus}
                </div>
              )}
            </div>

            <div style={{ padding: 10, border: '1px solid var(--color-border)', borderRadius: 8 }}>
              <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>
                Overall Category Qualifying Criteria (Separate from Part-I)
              </div>
              <div className="muted" style={{ fontSize: '0.82rem', marginTop: 4 }}>
                UR: {rulesConfig.categoryQualifyingConfig.cutoffsPercent.UR}% | BC:{' '}
                {rulesConfig.categoryQualifyingConfig.cutoffsPercent.BC}% | EBC:{' '}
                {rulesConfig.categoryQualifyingConfig.cutoffsPercent.EBC}% | SC/ST/Women/PwBD:{' '}
                {rulesConfig.categoryQualifyingConfig.cutoffsPercent.SC_ST_WOMEN_PWBD}%
              </div>
              <div style={{ marginTop: 6, fontSize: '0.78rem' }}>
                {rulesConfig.categoryQualifyingConfig.denominatorMarks === null ? (
                  <span style={{ color: 'var(--color-warning)', fontWeight: 600 }}>
                    Denominator (120 vs 150) is{' '}
                    {rulesConfig.categoryQualifyingConfig.denominatorStatus} — overall category
                    pass/fail badge is withheld until confirmed or configured in Local Admin.
                  </span>
                ) : (
                  <span>
                    Evaluated against configured denominator:{' '}
                    <strong>{rulesConfig.categoryQualifyingConfig.denominatorMarks} marks</strong>.
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Part-wise Breakdown */}
        <div className="card">
          <h3 style={{ marginTop: 0, fontSize: '1rem', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Clock size={17} /> Part-Wise Score Breakdown
          </h3>
          {summary.partBreakdowns.length === 0 ? (
            <p className="muted" style={{ margin: 0 }}>
              No part breakdown recorded.
            </p>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.83rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--color-border)', textAlign: 'left' }}>
                    <th style={{ padding: '6px 4px' }}>Part</th>
                    <th style={{ padding: '6px 4px' }}>Scored</th>
                    <th style={{ padding: '6px 4px' }}>+ / - / E / Blank</th>
                    <th style={{ padding: '6px 4px' }}>Marks</th>
                    <th style={{ padding: '6px 4px' }}>Neg. Status</th>
                  </tr>
                </thead>
                <tbody>
                  {summary.partBreakdowns.map((pb) => (
                    <tr key={pb.part} style={{ borderBottom: '1px solid var(--color-border)' }}>
                      <td style={{ padding: '8px 4px', fontWeight: 600 }}>{pb.part}</td>
                      <td style={{ padding: '8px 4px' }}>
                        {pb.scoredQuestionCount}/{pb.totalQuestions}
                      </td>
                      <td style={{ padding: '8px 4px' }} className="tabular-nums">
                        {pb.correctCount} / {pb.incorrectCount} / {pb.skippedViaECount} /{' '}
                        {pb.unselectedBlankCount}
                      </td>
                      <td style={{ padding: '8px 4px', fontWeight: 700 }} className="tabular-nums">
                        {pb.rawMarks} / {pb.maxScoredMarks}
                      </td>
                      <td style={{ padding: '8px 4px' }}>
                        <span
                          className={`badge ${
                            pb.negativeMarkingApplied ? 'badge-info' : 'badge-warning'
                          }`}
                        >
                          {pb.negativeMarkingStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Topic-Wise Performance & SVG Chart */}
      <div className="card">
        <h3 style={{ marginTop: 0, fontSize: '1rem' }}>Topic-Wise Performance & Recommendations</h3>
        {summary.topicBreakdowns.length === 0 ? (
          <p className="muted" style={{ margin: 0 }}>
            Topic accuracy requires questions with verified answer keys.
          </p>
        ) : (
          <div className="stack" style={{ gap: 12 }}>
            <div className="grid-2">
              <div style={{ padding: 10, background: 'var(--color-bg)', borderRadius: 8 }}>
                <div style={{ fontWeight: 700, fontSize: '0.84rem', color: 'var(--color-success)' }}>
                  Strong Topics (≥ 70%)
                </div>
                <div style={{ marginTop: 6, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {summary.strongTopics.length > 0 ? (
                    summary.strongTopics.map((t) => (
                      <span key={t} className="badge badge-success">
                        {t}
                      </span>
                    ))
                  ) : (
                    <span className="muted" style={{ fontSize: '0.82rem' }}>
                      None above 70% yet in this attempt.
                    </span>
                  )}
                </div>
              </div>
              <div style={{ padding: 10, background: 'var(--color-bg)', borderRadius: 8 }}>
                <div style={{ fontWeight: 700, fontSize: '0.84rem', color: 'var(--color-danger)' }}>
                  Weak Topics (&lt; 50% — Priority Revision)
                </div>
                <div style={{ marginTop: 6, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {summary.weakTopics.length > 0 ? (
                    summary.weakTopics.map((t) => (
                      <span key={t} className="badge badge-danger">
                        {t}
                      </span>
                    ))
                  ) : (
                    <span className="muted" style={{ fontSize: '0.82rem' }}>
                      No weak topics under 50% in this attempt.
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="stack" style={{ gap: 8 }}>
              {summary.topicBreakdowns.map((tb) => {
                const barColor =
                  tb.accuracyPercent >= 70
                    ? '#16a34a'
                    : tb.accuracyPercent >= 50
                      ? '#d97706'
                      : '#dc2626';
                return (
                  <div key={tb.topic}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: '0.84rem',
                        marginBottom: 4,
                      }}
                    >
                      <span style={{ fontWeight: 600 }}>{tb.topic}</span>
                      <span className="tabular-nums muted">
                        {tb.correct}/{tb.totalScored} correct • {tb.accuracyPercent}%
                      </span>
                    </div>
                    <div
                      style={{
                        height: 8,
                        borderRadius: 999,
                        background: 'var(--color-border)',
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          width: `${tb.accuracyPercent}%`,
                          height: '100%',
                          background: barColor,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Question-Wise Review */}
      <div className="card">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 10,
            flexWrap: 'wrap',
            marginBottom: 12,
          }}
        >
          <h3 style={{ margin: 0, fontSize: '1rem' }}>
            Question-Wise Solution Review ({filteredQuestions.length})
          </h3>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {(
              [
                ['ALL', 'All'],
                ['INCORRECT', 'Incorrect'],
                ['CORRECT', 'Correct'],
                ['UNATTEMPTED', 'Skipped / Blank'],
                ...(summary.unverifiedExcludedQuestions > 0
                  ? ([['UNVERIFIED', 'Answer Key Pending']] as Array<[ReviewFilter, string]>)
                  : []),
              ] as Array<[ReviewFilter, string]>
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={`btn btn-sm ${filter === key ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setFilter(key)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="stack" style={{ gap: 12 }}>
          {filteredQuestions.map((q, idx) => {
            const resp = attempt.responses[q.id];
            const selected = resp?.selectedOption ?? null;
            const isBookmarked = bookmarks.includes(q.id);
            const isMistake = mistakes.includes(q.id);
            const isScored =
              q.verificationStatus === 'VERIFIED' &&
              q.verifiedAnswer !== null &&
              q.includeInScoredResults;
            const isCorrect = isScored && selected === q.verifiedAnswer;
            const isWrong =
              isScored &&
              selected !== null &&
              !(q.optionMode === 'tre4-skip-e' && selected === 'E') &&
              selected !== q.verifiedAnswer;

            return (
              <div
                key={q.id}
                style={{
                  border: '1px solid var(--color-border)',
                  borderRadius: 10,
                  padding: 14,
                  background: 'var(--color-surface)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: 8,
                    flexWrap: 'wrap',
                    marginBottom: 8,
                  }}
                >
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                    <strong>Q{idx + 1}.</strong>
                    <span className="badge badge-neutral">{q.topic}</span>
                    <span
                      className={`badge ${
                        q.provenanceLabel === 'ORIGINAL PYQ — VERIFIED'
                          ? 'badge-success'
                          : q.provenanceLabel === 'PENDING VERIFICATION'
                            ? 'badge-warning'
                            : 'badge-primary'
                      }`}
                    >
                      {q.provenanceLabel}
                    </span>
                    {!isScored && (
                      <span className="badge badge-warning">Answer Key Pending (Not Scored)</span>
                    )}
                    {isCorrect && (
                      <span className="badge badge-success">
                        <CheckCircle2 size={12} /> Correct
                      </span>
                    )}
                    {isWrong && (
                      <span className="badge badge-danger">
                        <XCircle size={12} /> Incorrect
                      </span>
                    )}
                  </div>

                  <div style={{ display: 'flex', gap: 6 }}>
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
                      <AlertTriangle size={14} /> {isMistake ? 'In Mistakes' : 'Add Mistake'}
                    </button>
                  </div>
                </div>

                {q.passageText && (
                  <div
                    style={{
                      padding: 10,
                      background: 'var(--color-bg)',
                      borderRadius: 6,
                      marginBottom: 8,
                      fontSize: '0.84rem',
                      whiteSpace: 'pre-wrap',
                    }}
                  >
                    <strong>{q.passageTitle || 'Passage'}:</strong> {q.passageText}
                  </div>
                )}

                <div style={{ fontWeight: 500, marginBottom: 10, whiteSpace: 'pre-wrap' }}>
                  {q.question}
                </div>

                <div className="stack" style={{ gap: 6, marginBottom: 10 }}>
                  {(['A', 'B', 'C', 'D', 'E'] as OptionKey[]).map((key) => {
                    const isVerifiedRight = isScored && q.verifiedAnswer === key;
                    const isUserPick = selected === key;
                    return (
                      <div
                        key={key}
                        style={{
                          padding: '7px 10px',
                          borderRadius: 6,
                          border: `1px solid ${
                            isVerifiedRight
                              ? 'var(--color-success)'
                              : isUserPick && isWrong
                                ? 'var(--color-danger)'
                                : 'var(--color-border)'
                          }`,
                          background: isVerifiedRight
                            ? 'rgba(22, 163, 74, 0.08)'
                            : isUserPick && isWrong
                              ? 'rgba(220, 38, 38, 0.08)'
                              : 'transparent',
                          fontSize: '0.88rem',
                          display: 'flex',
                          justifyContent: 'space-between',
                          gap: 8,
                        }}
                      >
                        <span>
                          <strong>({key})</strong> {q.options[key]}
                        </span>
                        <span style={{ fontSize: '0.78rem', fontWeight: 600 }}>
                          {isVerifiedRight && 'Verified Answer '}
                          {isUserPick && '• Your Choice'}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div
                  style={{
                    padding: 10,
                    background: 'var(--color-bg)',
                    borderRadius: 6,
                    fontSize: '0.84rem',
                  }}
                >
                  <div>
                    <strong>Source:</strong> {q.sourceDocument}
                    {q.sourcePage ? ` (Page ${q.sourcePage})` : ''}
                    {q.examYear ? ` • Year ${q.examYear}` : ''}
                    {q.originalQuestionNumber ? ` • Orig. Q.${q.originalQuestionNumber}` : ''}
                  </div>
                  <div style={{ marginTop: 4 }}>
                    <strong>Explanation:</strong>{' '}
                    {q.explanation ||
                      'Explanation pending local Admin review / official answer verification.'}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
