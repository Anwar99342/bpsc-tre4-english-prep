import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  BookMarked,
  BookOpen,
  ClipboardList,
  Database,
  Flame,
  GraduationCap,
  Share2,
  ShieldAlert,
  Sliders,
} from 'lucide-react';
import { OFFICIAL_NOTIFICATION_SUMMARY } from '../data/syllabusData';
import type { AppRoute, ExamRulesConfig, QuestionRecord, TestAttempt } from '../types/exam';

interface HomeDashboardProps {
  onNavigate: (route: AppRoute) => void;
  rulesConfig: ExamRulesConfig;
  allQuestions: QuestionRecord[];
  attempts: TestAttempt[];
  bookmarksCount: number;
  mistakesCount: number;
  onShareClick?: () => void;
}

export function HomeDashboard({
  onNavigate,
  rulesConfig,
  allQuestions,
  attempts,
  bookmarksCount,
  mistakesCount,
  onShareClick,
}: HomeDashboardProps) {
  const pendingPyqsCount = allQuestions.filter(
    (q) => q.categoryGroup === 'PENDING_CLASS_VERIFICATION',
  ).length;
  const c68English = allQuestions.filter(
    (q) => q.categoryGroup === 'class-6-8' && q.paperPart === 'Part-III',
  );
  const c68VerifiedEng = c68English.filter(
    (q) => q.verificationStatus === 'VERIFIED' && q.verifiedAnswer !== null && q.includeInScoredResults,
  ).length;
  const c68Drafts = allQuestions.filter(
    (q) => q.categoryGroup === 'class-6-8' && q.verificationStatus !== 'VERIFIED',
  ).length;
  const c68Attempts = attempts.filter((a) => a.categoryGroup === 'class-6-8');

  const c910English = allQuestions.filter(
    (q) => q.categoryGroup === 'class-9-10' && q.paperPart === 'Part-III',
  );
  const c910VerifiedEng = c910English.filter(
    (q) => q.verificationStatus === 'VERIFIED' && q.verifiedAnswer !== null && q.includeInScoredResults,
  ).length;
  const c910Drafts = allQuestions.filter(
    (q) => q.categoryGroup === 'class-9-10' && q.verificationStatus !== 'VERIFIED',
  ).length;
  const c910Attempts = attempts.filter((a) => a.categoryGroup === 'class-9-10');

  return (
    <div className="stack-lg">
      {/* Hero Banner */}
      <section
        className="card"
        style={{
          background: 'linear-gradient(135deg, #142952 0%, #1e3a6e 100%)',
          color: '#ffffff',
          border: 'none',
        }}
      >
        <div className="stack-md">
          <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
            <div>
              <span
                className="badge"
                style={{ background: 'rgba(255,255,255,0.16)', color: '#ffffff', marginBottom: 8 }}
              >
                {rulesConfig.authority}
              </span>
              <h1 style={{ margin: 0, fontSize: '1.45rem', lineHeight: 1.25 }}>
                BPSC TRE-4 English Prep
              </h1>
              <p style={{ margin: '6px 0 0', color: '#c7d8f5', fontSize: '0.92rem' }}>
                Prepare Smart. Practice More. Improve Every Day. — Independent, Zero-Cost, Login-Free
              </p>
            </div>
            <div className="row-wrap">
              <button
                type="button"
                className="btn btn-primary"
                style={{ background: '#00a8e8', borderColor: '#00a8e8' }}
                onClick={() => onNavigate('test-series')}
              >
                <ClipboardList size={17} />
                Open Test Series
              </button>
              <button
                type="button"
                className="btn btn-outline"
                style={{
                  background: 'rgba(255,255,255,0.1)',
                  borderColor: 'rgba(255,255,255,0.3)',
                  color: '#ffffff',
                }}
                onClick={() => onNavigate('daily-practice')}
              >
                <Flame size={17} />
                Daily Quiz
              </button>
            </div>
          </div>

          <div className="grid-4">
            <div
              style={{
                background: 'rgba(255,255,255,0.1)',
                borderRadius: '8px',
                padding: '10px 12px',
              }}
            >
              <div className="tabular-nums" style={{ fontSize: '1.25rem', fontWeight: 800 }}>
                80 Qs English Mock (Primary)
              </div>
              <div style={{ fontSize: '0.75rem', color: '#c7d8f5' }}>
                English Subject Mock: 80 Qs / 80 min • Optional Full Simulator: {rulesConfig.confirmedExamStructure.totalQuestions} Qs / {rulesConfig.confirmedExamStructure.durationMinutes} min
              </div>
            </div>
            <div
              style={{
                background: 'rgba(255,255,255,0.1)',
                borderRadius: '8px',
                padding: '10px 12px',
              }}
            >
              <div className="tabular-nums" style={{ fontSize: '1.2rem', fontWeight: 800 }}>
                {OFFICIAL_NOTIFICATION_SUMMARY.vacancies.class6To8English.toLocaleString('en-IN')}{' '}
                (6–8) •{' '}
                {OFFICIAL_NOTIFICATION_SUMMARY.vacancies.class9To10English.toLocaleString('en-IN')}{' '}
                (9–10)
              </div>
              <div style={{ fontSize: '0.75rem', color: '#c7d8f5' }}>
                Official English Vacancies (Advt. 15/2026, p. 2)
              </div>
            </div>
            <div
              style={{
                background: 'rgba(255,255,255,0.1)',
                borderRadius: '8px',
                padding: '10px 12px',
              }}
            >
              <div className="tabular-nums" style={{ fontSize: '1.3rem', fontWeight: 800 }}>
                {attempts.length}
              </div>
              <div style={{ fontSize: '0.75rem', color: '#c7d8f5' }}>Completed Tests (Local)</div>
            </div>
            <div
              style={{
                background: 'rgba(255,255,255,0.1)',
                borderRadius: '8px',
                padding: '10px 12px',
              }}
            >
              <div className="tabular-nums" style={{ fontSize: '1.3rem', fontWeight: 800 }}>
                {bookmarksCount} / {mistakesCount}
              </div>
              <div style={{ fontSize: '0.75rem', color: '#c7d8f5' }}>Bookmarks / Mistakes</div>
            </div>
          </div>
        </div>
      </section>

      {/* Independent Exam Categories + Pending PYQ Vault */}
      <section className="grid-3">
        <div className="card stack-md">
          <div className="card-header">
            <div>
              <span className="badge badge-primary">Category A • Isolated</span>
              <h2 className="card-title" style={{ marginTop: 6 }}>
                English Class 6–8
              </h2>
              <p className="card-subtitle">
                Middle School • Official Vacancies: 1,929 (Advt. 15/2026, p. 2)
              </p>
            </div>
            <GraduationCap size={24} color="var(--color-primary)" />
          </div>
          <div className="grid-2" style={{ gap: 8 }}>
            <div className="kpi-box">
              <div className="kpi-value tabular-nums">{c68VerifiedEng} / 80</div>
              <div className="kpi-label">
                Verified English Qs ({c68VerifiedEng >= 80 ? '80-Q Mock Ready' : '80-Q Mock Pending'})
              </div>
            </div>
            <div className="kpi-box">
              <div className="kpi-value tabular-nums">{c68Attempts.length} Tests</div>
              <div className="kpi-label">{c68Drafts} Draft Qs in Class 6–8 Bank</div>
            </div>
          </div>
          <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--color-text-secondary)' }}>
            Primary: 80-Q English Subject Mock (locked until 80 verified) + 10/20/40 practice sets.
            Separate optional 150-Q Composite Simulator.
          </p>
          <button type="button" className="btn btn-primary" onClick={() => onNavigate('class-6-8')}>
            Open Class 6–8 Prep <ArrowRight size={16} />
          </button>
        </div>

        <div className="card stack-md">
          <div className="card-header">
            <div>
              <span className="badge badge-review">Category B • Isolated</span>
              <h2 className="card-title" style={{ marginTop: 6 }}>
                English Class 9–10
              </h2>
              <p className="card-subtitle">
                Secondary School (TGT) • Official Vacancies: 696 (Advt. 15/2026, p. 2)
              </p>
            </div>
            <BookOpen size={24} color="var(--color-review)" />
          </div>
          <div className="grid-2" style={{ gap: 8 }}>
            <div className="kpi-box">
              <div className="kpi-value tabular-nums">{c910VerifiedEng} / 80</div>
              <div className="kpi-label">
                Verified English Qs ({c910VerifiedEng >= 80 ? '80-Q Mock Ready' : '80-Q Mock Pending'})
              </div>
            </div>
            <div className="kpi-box">
              <div className="kpi-value tabular-nums">{c910Attempts.length} Tests</div>
              <div className="kpi-label">{c910Drafts} Draft Qs in Class 9–10 Bank</div>
            </div>
          </div>
          <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--color-text-secondary)' }}>
            Isolated literary-history, comprehension &amp; grammar bank. Primary 80-Q English Mock
            stays locked until 80 verified questions exist for Class 9–10.
          </p>
          <button type="button" className="btn btn-primary" onClick={() => onNavigate('class-9-10')}>
            Open Class 9–10 Prep <ArrowRight size={16} />
          </button>
        </div>

        <div className="card stack-md" style={{ borderColor: '#f6d59f' }}>
          <div className="card-header">
            <div>
              <span className="badge badge-warning">Pending Verification</span>
              <h2 className="card-title" style={{ marginTop: 6 }}>
                Original PYQ Vault (5 Booklets)
              </h2>
              <p className="card-subtitle">{pendingPyqsCount} Extracted English PYQs (TRE-1/2/3)</p>
            </div>
            <ShieldAlert size={24} color="var(--color-warning)" />
          </div>
          <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--color-text-secondary)' }}>
            Original booklets preserve verbatim (A)–(E) options ((D) More than one / (E) None).
            Class categories &amp; official keys are pending verification (excluded from scored
            results).
          </p>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => onNavigate('pending-pyqs')}
          >
            Inspect PYQ Vault <ArrowRight size={16} />
          </button>
        </div>
      </section>

      {/* Quick Access Grid */}
      <section className="card stack-md">
        <div className="card-header">
          <div>
            <h2 className="card-title">All Preparation Tools</h2>
            <p className="card-subtitle">Complete Testbook-style local preparation suite</p>
          </div>
        </div>
        <div className="grid-4">
          <button
            type="button"
            className="btn btn-outline"
            style={{ justifyContent: 'flex-start' }}
            onClick={() => onNavigate('question-bank')}
          >
            <Database size={16} /> Search Question Bank
          </button>
          <button
            type="button"
            className="btn btn-outline"
            style={{ justifyContent: 'flex-start' }}
            onClick={() => onNavigate('bookmarks')}
          >
            <BookMarked size={16} /> Bookmarks ({bookmarksCount})
          </button>
          <button
            type="button"
            className="btn btn-outline"
            style={{ justifyContent: 'flex-start' }}
            onClick={() => onNavigate('mistakes')}
          >
            <AlertTriangle size={16} /> My Mistakes ({mistakesCount})
          </button>
          <button
            type="button"
            className="btn btn-outline"
            style={{ justifyContent: 'flex-start' }}
            onClick={() => onNavigate('analytics')}
          >
            <BarChart3 size={16} /> Performance Analysis
          </button>
          <button
            type="button"
            className="btn btn-outline"
            style={{ justifyContent: 'flex-start' }}
            onClick={() => onNavigate('resources')}
          >
            <BookOpen size={16} /> Official Rules &amp; Syllabi
          </button>
          <button
            type="button"
            className="btn btn-outline"
            style={{ justifyContent: 'flex-start' }}
            onClick={() => onNavigate('admin')}
          >
            <Sliders size={16} /> Local Admin &amp; Backups
          </button>
          {onShareClick && (
            <button
              type="button"
              className="btn btn-outline"
              style={{ justifyContent: 'flex-start' }}
              onClick={onShareClick}
            >
              <Share2 size={16} /> Share App Link
            </button>
          )}
        </div>
      </section>

      <div
        style={{
          padding: '10px 14px',
          borderRadius: 'var(--radius-sm)',
          background: 'var(--color-surface-muted)',
          border: '1px solid var(--color-border)',
          color: 'var(--color-text-secondary)',
          fontSize: '0.8rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 8,
        }}
      >
        <span>Your progress is saved on this device. Export a backup to transfer your data.</span>
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={() => onNavigate('admin')}
        >
          Backup / Restore
        </button>
      </div>
    </div>
  );
}
