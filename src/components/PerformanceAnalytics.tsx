import { BarChart3, Clock, Eye, Target, TrendingUp } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { CategoryGroup, TestAttempt, TestScopeType } from '../types/exam';

interface PerformanceAnalyticsProps {
  attempts: TestAttempt[];
  onViewAttempt: (attempt: TestAttempt) => void;
}

type CategoryFilter = 'ALL' | CategoryGroup;
type ScopeFilter = 'ALL' | TestScopeType;

export function PerformanceAnalytics({ attempts, onViewAttempt }: PerformanceAnalyticsProps) {
  const [catFilter, setCatFilter] = useState<CategoryFilter>('ALL');
  const [scopeFilter, setScopeFilter] = useState<ScopeFilter>('ALL');

  const filteredAttempts = useMemo(() => {
    return attempts.filter((a) => {
      if (catFilter !== 'ALL' && a.categoryGroup !== catFilter) return false;
      const scope: TestScopeType =
        a.summary.subjectScope ??
        (a.engineMode === 'ORIGINAL_PYQ'
          ? 'HISTORICAL_PYQ'
          : a.testKind === 'COMPLETE_TRE4_SIMULATOR'
            ? 'COMPOSITE_TRE4_150'
            : 'ENGLISH_SUBJECT_ONLY');
      if (scopeFilter !== 'ALL' && scope !== scopeFilter) return false;
      return true;
    });
  }, [attempts, catFilter, scopeFilter]);

  // Chronological order (oldest -> newest) for trend chart
  const chronologicalScored = useMemo(() => {
    return [...filteredAttempts]
      .reverse()
      .filter((a) => a.summary.accuracyPercent !== null || a.summary.scoredQuestions > 0);
  }, [filteredAttempts]);

  const aggregateStats = useMemo(() => {
    let totalScoredQs = 0;
    let totalCorrect = 0;
    let totalWrong = 0;
    let totalTimeSec = 0;
    const topicAgg = new Map<string, { correct: number; total: number }>();

    for (const a of filteredAttempts) {
      totalTimeSec += a.timeTakenSeconds;
      totalScoredQs += a.summary.scoredQuestions;
      totalCorrect += a.summary.correctCount;
      totalWrong += a.summary.incorrectCount;

      for (const tb of a.summary.topicBreakdowns) {
        const cur = topicAgg.get(tb.topic) ?? { correct: 0, total: 0 };
        cur.correct += tb.correct;
        cur.total += tb.totalScored;
        topicAgg.set(tb.topic, cur);
      }
    }

    const overallAccuracy =
      totalCorrect + totalWrong > 0
        ? Number(((totalCorrect / (totalCorrect + totalWrong)) * 100).toFixed(1))
        : null;

    const topicRows = Array.from(topicAgg.entries())
      .map(([topic, d]) => ({
        topic,
        correct: d.correct,
        total: d.total,
        accuracy: d.total > 0 ? Math.round((d.correct / d.total) * 100) : 0,
      }))
      .sort((a, b) => b.accuracy - a.accuracy);

    return {
      totalAttempts: filteredAttempts.length,
      totalScoredQs,
      totalCorrect,
      overallAccuracy,
      totalStudyMinutes: Math.round(totalTimeSec / 60),
      topicRows,
    };
  }, [filteredAttempts]);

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
            <h2 style={{ margin: '0 0 4px', fontSize: '1.15rem' }}>
              Local Performance & Topic Analytics
            </h2>
            <p className="muted" style={{ margin: 0, fontSize: '0.86rem' }}>
              Stored locally on your device. Filter separately between Class 6–8 and Class 9–10.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {(
              [
                ['ALL', 'All Attempts'],
                ['class-6-8', 'Class 6–8 Only'],
                ['class-9-10', 'Class 9–10 Only'],
                ['PENDING_CLASS_VERIFICATION', 'Pending PYQ Vault'],
              ] as Array<[CategoryFilter, string]>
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

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
          {(
            [
              ['ALL', 'All Modes'],
              ['ENGLISH_SUBJECT_ONLY', 'English Subject Only (80-Q Track)'],
              ['COMPOSITE_TRE4_150', '150-Q Complete TRE-4 Simulator'],
              ['HISTORICAL_PYQ', 'Original PYQ Archive'],
            ] as Array<[ScopeFilter, string]>
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={`btn btn-sm ${scopeFilter === key ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setScopeFilter(key)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="kpi-grid" style={{ marginTop: 14 }}>
          <div className="kpi-box">
            <div className="kpi-value tabular-nums">{aggregateStats.totalAttempts}</div>
            <div className="kpi-label">Completed Tests</div>
          </div>
          <div className="kpi-box">
            <div className="kpi-value tabular-nums">
              {aggregateStats.overallAccuracy === null
                ? '—'
                : `${aggregateStats.overallAccuracy}%`}
            </div>
            <div className="kpi-label">Cumulative Accuracy</div>
          </div>
          <div className="kpi-box">
            <div className="kpi-value tabular-nums">{aggregateStats.totalScoredQs}</div>
            <div className="kpi-label">Verified Qs Attempted</div>
          </div>
          <div className="kpi-box">
            <div className="kpi-value tabular-nums">{aggregateStats.totalStudyMinutes} min</div>
            <div className="kpi-label">Total Practice Time</div>
          </div>
        </div>
      </div>

      {filteredAttempts.length === 0 ? (
        <div className="empty-state">
          <BarChart3 size={28} style={{ opacity: 0.6 }} />
          <h3 style={{ margin: '8px 0 4px' }}>No Test Attempts in This Filter Yet</h3>
          <p className="muted" style={{ margin: 0 }}>
            Complete a practice test or mock test to unlock accuracy charts and topic tracking.
          </p>
        </div>
      ) : (
        <>
          {/* SVG Accuracy Trend Chart */}
          <div className="card">
            <h3 style={{ marginTop: 0, fontSize: '1rem', display: 'flex', alignItems: 'center', gap: 6 }}>
              <TrendingUp size={17} /> Accuracy & Attempt Trend (%)
            </h3>
            {chronologicalScored.length === 0 ? (
              <p className="muted" style={{ margin: 0 }}>
                All tests in this filter contained only unverified PYQ questions (excluded from
                scoring). Verify answer keys in Local Admin to track scored accuracy.
              </p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <svg
                  viewBox="0 0 600 200"
                  role="img"
                  aria-label="Accuracy trend across attempts"
                  style={{ width: '100%', maxWidth: 680, height: 'auto', display: 'block' }}
                >
                  {/* Grid lines */}
                  {[0, 25, 50, 75, 100].map((val) => {
                    const y = 170 - (val / 100) * 140;
                    return (
                      <g key={val}>
                        <line
                          x1={42}
                          y1={y}
                          x2={580}
                          y2={y}
                          stroke="#e2e8f0"
                          strokeDasharray="3 3"
                        />
                        <text x={8} y={y + 4} fontSize={10} fill="#64748b">
                          {val}%
                        </text>
                      </g>
                    );
                  })}

                  {/* Bars for Attempt % and Polyline for Accuracy % */}
                  {chronologicalScored.map((a, i) => {
                    const step = 520 / Math.max(1, chronologicalScored.length);
                    const cx = 56 + i * step + step / 2 - 14;
                    const attemptH = (a.summary.attemptPercent / 100) * 140;
                    const acc = a.summary.accuracyPercent ?? 0;
                    const accH = (acc / 100) * 140;
                    return (
                      <g key={a.id}>
                        <rect
                          x={cx}
                          y={170 - attemptH}
                          width={12}
                          height={attemptH}
                          rx={3}
                          fill="#cbd5e1"
                        />
                        <rect
                          x={cx + 15}
                          y={170 - accH}
                          width={12}
                          height={accH}
                          rx={3}
                          fill="#1d4ed8"
                        />
                        <text
                          x={cx + 13}
                          y={188}
                          textAnchor="middle"
                          fontSize={10}
                          fill="#475569"
                        >
                          #{i + 1}
                        </text>
                      </g>
                    );
                  })}
                </svg>
                <div style={{ display: 'flex', gap: 14, fontSize: '0.8rem', marginTop: 6 }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <span
                      style={{ width: 12, height: 12, borderRadius: 3, background: '#1d4ed8' }}
                    />
                    Verified Accuracy %
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <span
                      style={{ width: 12, height: 12, borderRadius: 3, background: '#cbd5e1' }}
                    />
                    Attempt Rate %
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Topic Accuracy Bars */}
          <div className="card">
            <h3 style={{ marginTop: 0, fontSize: '1rem', display: 'flex', alignItems: 'center', gap: 6 }}>
              <Target size={17} /> Cumulative Topic Accuracy
            </h3>
            {aggregateStats.topicRows.length === 0 ? (
              <p className="muted" style={{ margin: 0 }}>
                No scored topic metrics yet for this filter.
              </p>
            ) : (
              <div className="stack" style={{ gap: 8 }}>
                {aggregateStats.topicRows.map((row) => {
                  const color =
                    row.accuracy >= 70 ? '#16a34a' : row.accuracy >= 50 ? '#d97706' : '#dc2626';
                  return (
                    <div key={row.topic}>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          fontSize: '0.85rem',
                          marginBottom: 4,
                        }}
                      >
                        <strong>{row.topic}</strong>
                        <span className="muted tabular-nums">
                          {row.correct}/{row.total} correct ({row.accuracy}%)
                        </span>
                      </div>
                      <div
                        style={{
                          height: 10,
                          borderRadius: 999,
                          background: 'var(--color-border)',
                          overflow: 'hidden',
                        }}
                      >
                        <div
                          style={{
                            width: `${row.accuracy}%`,
                            height: '100%',
                            background: color,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Recent Attempts Review List */}
          <div className="card">
            <h3 style={{ marginTop: 0, fontSize: '1rem', display: 'flex', alignItems: 'center', gap: 6 }}>
              <Clock size={17} /> Recorded Attempts
            </h3>
            <div className="stack" style={{ gap: 8 }}>
              {filteredAttempts.map((a) => (
                <div
                  key={a.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 10,
                    flexWrap: 'wrap',
                    padding: 10,
                    border: '1px solid var(--color-border)',
                    borderRadius: 8,
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600 }}>{a.testTitle}</div>
                    <div className="muted" style={{ fontSize: '0.8rem' }}>
                      {new Date(a.submittedAt).toLocaleString()} • {a.categoryGroup} • Score:{' '}
                      {a.summary.totalScore === null
                        ? 'Unverified Excluded'
                        : `${a.summary.totalScore}/${a.summary.maxScoredMarks}`}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => onViewAttempt(a)}
                  >
                    <Eye size={14} /> Open Full Report
                  </button>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
