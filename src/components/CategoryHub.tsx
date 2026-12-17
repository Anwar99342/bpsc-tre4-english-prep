import { AlertTriangle, BookOpen, ClipboardList, Play, ShieldCheck } from 'lucide-react';
import { INFERRED_TOPIC_MAPS, OFFICIAL_SYLLABUS_STATEMENTS } from '../data/syllabusData';
import type {
  AppRoute,
  QuestionRecord,
  TestAttempt,
  TestDefinition,
  VerifiedClassCategory,
} from '../types/exam';

interface CategoryHubProps {
  category: VerifiedClassCategory;
  questions: QuestionRecord[];
  tests: TestDefinition[];
  attempts: TestAttempt[];
  onStartTest: (test: TestDefinition) => void;
  onNavigate: (route: AppRoute) => void;
}

export function CategoryHub({
  category,
  questions,
  tests,
  attempts,
  onStartTest,
  onNavigate,
}: CategoryHubProps) {
  const isClass68 = category === 'class-6-8';
  const title = isClass68 ? 'BPSC TRE-4 English — Class 6–8' : 'BPSC TRE-4 English — Class 9–10';
  const subtitle = isClass68
    ? 'Middle School (Graduate Grade) • 1,929 English Posts (Advt. 15/2026)'
    : 'Secondary School (TGT) • 696 English Posts (Advt. 15/2026)';

  const officialStatements = isClass68
    ? OFFICIAL_SYLLABUS_STATEMENTS.class6To8
    : OFFICIAL_SYLLABUS_STATEMENTS.class9To10;
  const inferredUnits = isClass68
    ? INFERRED_TOPIC_MAPS.class6To8DraftScope
    : INFERRED_TOPIC_MAPS.class9To10DraftScope;

  const verifiedCount = questions.filter(
    (q) => q.verificationStatus === 'VERIFIED' && q.verifiedAnswer !== null,
  ).length;
  const verifiedEnglishSubjectCount = questions.filter(
    (q) =>
      q.paperPart === 'Part-III' &&
      q.verificationStatus === 'VERIFIED' &&
      q.verifiedAnswer !== null,
  ).length;
  const draftCount = questions.filter((q) => q.verificationStatus === 'DRAFT_PENDING_APPROVAL').length;
  const catAttempts = attempts.filter((a) => a.categoryGroup === category);

  const englishSubjectTests = tests.filter((t) => t.testKind !== 'COMPLETE_TRE4_SIMULATOR');
  const simulatorTests = tests.filter((t) => t.testKind === 'COMPLETE_TRE4_SIMULATOR');

  return (
    <div className="stack-lg">
      <div className="card stack-md">
        <div className="card-header">
          <div>
            <span className={`badge ${isClass68 ? 'badge-primary' : 'badge-review'}`}>
              {isClass68 ? 'Category A — Isolated Workspace' : 'Category B — Isolated Workspace'}
            </span>
            <h1 className="card-title" style={{ marginTop: 6 }}>
              {title}
            </h1>
            <p className="card-subtitle">{subtitle}</p>
          </div>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => onNavigate('admin')}>
            Review / Approve Drafts
          </button>
        </div>

        <div className="grid-4">
          <div className="card" style={{ padding: 12, background: 'var(--color-surface-muted)' }}>
            <div className="stat-value tabular-nums">{verifiedEnglishSubjectCount} / 80</div>
            <div className="stat-label">Verified English Qs (Full Mock Target)</div>
          </div>
          <div className="card" style={{ padding: 12, background: 'var(--color-surface-muted)' }}>
            <div className="stat-value tabular-nums">{verifiedCount}</div>
            <div className="stat-label">Total Verified in Category</div>
          </div>
          <div className="card" style={{ padding: 12, background: 'var(--color-surface-muted)' }}>
            <div className="stat-value tabular-nums">{draftCount}</div>
            <div className="stat-label">Drafts Pending Approval</div>
          </div>
          <div className="card" style={{ padding: 12, background: 'var(--color-surface-muted)' }}>
            <div className="stat-value tabular-nums">{catAttempts.length}</div>
            <div className="stat-label">Tests Completed</div>
          </div>
        </div>

        {draftCount > 0 && (
          <div className="alert alert-warning">
            <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong>Draft Starter Sets Included (Content Pending for 80-Q Bank):</strong>{' '}
              {draftCount} draft questions exist in this category. Full 80-question English Subject
              Mock and 150-question Complete TRE-4 Simulator display{' '}
              <strong>CONTENT PENDING</strong> until verified questions reach full target counts.
            </div>
          </div>
        )}
      </div>

      {/* English Subject Mock & Practice Tests (Part-III Only) */}
      <div className="card stack-md">
        <div className="card-header">
          <div>
            <h2 className="card-title">
              <ClipboardList size={18} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
              {isClass68 ? 'Class 6–8' : 'Class 9–10'} English Subject Mock &amp; Practice (Part-III Only)
            </h2>
            <p className="card-subtitle">
              Full Subject Mock = 80 English questions • Practice Sets = 10 / 20 / 40 Qs • PYQ-Based
              &amp; Syllabus-Based English only (never mixes Language 30 or GS 40)
            </p>
          </div>
        </div>

        {englishSubjectTests.length === 0 ? (
          <div className="empty-state">
            No English Subject tests assigned to this category yet.
          </div>
        ) : (
          <div className="grid-2">
            {englishSubjectTests.map((test) => (
              <div
                key={test.id}
                className="card stack-sm"
                style={{ background: 'var(--color-surface-muted)' }}
              >
                <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
                  <div className="row-wrap" style={{ gap: 6 }}>
                    <span className="badge badge-primary">{test.testKind.replace(/_/g, ' ')}</span>
                    {test.contentPending && (
                      <span className="badge badge-warning">CONTENT PENDING</span>
                    )}
                  </div>
                  <span className="badge badge-neutral">
                    Target: {test.targetQuestionCount ?? test.questionIds.length} Qs •{' '}
                    {test.durationMinutes} min
                  </span>
                </div>
                <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{test.title}</div>
                <div style={{ fontSize: '0.82rem', color: 'var(--color-text-secondary)' }}>
                  {test.subtitle}
                </div>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={
                    test.questionIds.length === 0 ||
                    (test.testKind === 'ENGLISH_FULL_MOCK' &&
                      (test.verifiedAvailableCount ?? 0) < 80)
                  }
                  onClick={() => onStartTest(test)}
                >
                  <Play size={14} />{' '}
                  {test.testKind === 'ENGLISH_FULL_MOCK' &&
                  (test.verifiedAvailableCount ?? 0) < 80
                    ? `Locked — Content Pending (${test.verifiedAvailableCount ?? 0}/80 Verified)`
                    : test.questionIds.length === 0
                      ? 'Content Pending (0 Loaded)'
                      : test.contentPending &&
                          test.targetQuestionCount &&
                          test.questionIds.length < test.targetQuestionCount
                        ? `Practice Available (${test.questionIds.length}/${test.targetQuestionCount})`
                        : 'Start Test'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Optional Separate 150-Question Complete TRE-4 Exam Simulator */}
      {simulatorTests.length > 0 && (
        <div className="card stack-md">
          <div className="card-header">
            <div>
              <span className="badge badge-review">Optional Separate Composite Simulator</span>
              <h2 className="card-title" style={{ marginTop: 6 }}>
                {isClass68 ? 'Class 6–8' : 'Class 9–10'} Complete TRE-4 Exam Simulator (150 Qs • 150 min)
              </h2>
              <p className="card-subtitle">
                Separate full-paper simulator: Part-I (30 Language) + Part-II (40 GS) + Part-III (80
                English Subject)
              </p>
            </div>
          </div>
          <div className="grid-2">
            {simulatorTests.map((test) => (
              <div
                key={test.id}
                className="card stack-sm"
                style={{ background: 'var(--color-surface-muted)' }}
              >
                <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
                  <span className="badge badge-warning">
                    {test.contentPending ? 'CONTENT PENDING' : 'READY'}
                  </span>
                  <span className="badge badge-neutral">150 Qs Target • 150 min</span>
                </div>
                <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{test.title}</div>
                <div style={{ fontSize: '0.82rem', color: 'var(--color-text-secondary)' }}>
                  {test.subtitle}
                </div>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={test.questionIds.length === 0}
                  onClick={() => onStartTest(test)}
                >
                  <Play size={14} /> Preview Available ({test.questionIds.length}/150)
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Separate Official Statement vs Inferred Topic Map */}
      <div className="grid-2">
        <div className="card stack-sm">
          <div className="card-header">
            <div>
              <h2 className="card-title">
                <ShieldCheck size={17} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
                Official Syllabus Scope
              </h2>
              <p className="card-subtitle">Advt. No. 15/2026 (pp. 13–14)</p>
            </div>
            <span className="badge badge-success">Official</span>
          </div>
          {officialStatements.map((item) => (
            <div
              key={item.part}
              className="card"
              style={{ padding: 12, background: 'var(--color-surface-muted)' }}
            >
              <div style={{ fontWeight: 700, fontSize: '0.86rem' }}>
                {item.part} — {item.questions} Qs
              </div>
              <p style={{ margin: '4px 0', fontSize: '0.83rem' }}>{item.statement}</p>
              <div style={{ fontSize: '0.73rem', color: 'var(--color-text-muted)' }}>
                {item.sourcePage}
              </div>
            </div>
          ))}
        </div>

        <div className="card stack-sm">
          <div className="card-header">
            <div>
              <h2 className="card-title">
                <BookOpen size={17} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
                Inferred Practice Topic Map
              </h2>
              <p className="card-subtitle">Not an official syllabus — derived from PYQ trends</p>
            </div>
            <span className="badge badge-warning">Inferred</span>
          </div>
          {inferredUnits.map((u) => (
            <div key={u.unit} className="card" style={{ padding: 12 }}>
              <div style={{ fontWeight: 700, fontSize: '0.86rem' }}>{u.unit}</div>
              <div style={{ fontSize: '0.81rem', color: 'var(--color-primary)' }}>{u.topics}</div>
              <div style={{ fontSize: '0.79rem', color: 'var(--color-text-secondary)', marginTop: 3 }}>
                {u.subtopics}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
