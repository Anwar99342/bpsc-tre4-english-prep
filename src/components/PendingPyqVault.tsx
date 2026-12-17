import { AlertTriangle, BookOpen, FileText, Play, ShieldAlert, Sliders } from 'lucide-react';
import type {
  AppRoute,
  PyqBookletMeta,
  QuestionRecord,
  TestDefinition,
} from '../types/exam';

interface PendingPyqVaultProps {
  booklets: PyqBookletMeta[];
  questions: QuestionRecord[];
  pyqTests: TestDefinition[];
  onStartTest: (test: TestDefinition) => void;
  onReviewBooklet: (bookletCode: string) => void;
  onNavigate: (route: AppRoute) => void;
}

export function PendingPyqVault({
  booklets,
  questions,
  pyqTests,
  onStartTest,
  onReviewBooklet,
  onNavigate,
}: PendingPyqVaultProps) {
  const pendingQuestions = questions.filter(
    (q) => q.categoryGroup === 'PENDING_CLASS_VERIFICATION',
  );
  const verifiedKeyCount = questions.filter(
    (q) => q.questionType === 'ORIGINAL_PYQ' && q.verificationStatus === 'VERIFIED',
  ).length;

  return (
    <div className="stack-lg">
      <div className="card stack-md">
        <div className="card-header">
          <div>
            <span className="badge badge-warning">PENDING CLASS VERIFICATION</span>
            <h1 className="card-title" style={{ marginTop: 6 }}>
              Original PYQ Vault (5 Uploaded Booklets — 432 English Questions)
            </h1>
            <p className="card-subtitle">
              Preserves exact original wording and 5-option `(D) More than one / (E) None` format
            </p>
          </div>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => onNavigate('admin')}
          >
            <Sliders size={15} /> Verify Keys / Assign Classes
          </button>
        </div>

        <div className="alert alert-warning">
          <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>Why these booklets are grouped separately:</strong> None of the 5 PYQ cover
            pages print &ldquo;Class 6–8&rdquo; or &ldquo;Class 9–10&rdquo; explicitly, and{' '}
            <strong>{432 - verifiedKeyCount}/432</strong> questions do not yet have uploaded
            official BPSC answer keys. Unverified questions <strong>do not affect scored test results</strong>{' '}
            and run in Original PYQ Review/Practice mode.
          </div>
        </div>

        <div className="grid-3">
          <div className="card" style={{ padding: 12, background: 'var(--color-surface-muted)' }}>
            <div className="stat-value tabular-nums">{booklets.length}</div>
            <div className="stat-label">Uploaded PYQ Booklets</div>
          </div>
          <div className="card" style={{ padding: 12, background: 'var(--color-surface-muted)' }}>
            <div className="stat-value tabular-nums">{pendingQuestions.length}</div>
            <div className="stat-label">In Pending Class Verification</div>
          </div>
          <div className="card" style={{ padding: 12, background: 'var(--color-surface-muted)' }}>
            <div className="stat-value tabular-nums">{verifiedKeyCount} / 432</div>
            <div className="stat-label">Official Keys Verified</div>
          </div>
        </div>
      </div>

      {/* Booklet Cards */}
      <div className="grid-2">
        {booklets.map((bk) => {
          const matchedTest = pyqTests.find((t) => t.bookletCode === bk.code);
          const bkQs = questions.filter(
            (q) => q.questionType === 'ORIGINAL_PYQ' && q.sourceDocument.includes(bk.code),
          );
          const bkVerified = bkQs.filter((q) => q.verificationStatus === 'VERIFIED').length;

          return (
            <div key={bk.code} className="card stack-md">
              <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
                <span className="badge badge-primary">
                  {bk.examCycle} ({bk.examYear})
                </span>
                <span
                  className={`badge ${
                    bk.classMappingStatus === 'VERIFIED_LOCAL' ? 'badge-success' : 'badge-warning'
                  }`}
                >
                  <ShieldAlert size={12} />
                  {bk.classMappingStatus === 'VERIFIED_LOCAL'
                    ? `Assigned: ${bk.assignedClassCategory}`
                    : 'PENDING CLASS VERIFICATION'}
                </span>
              </div>

              <div>
                <h2 className="card-title">
                  <FileText size={16} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
                  {bk.code} (Series {bk.series})
                </h2>
                <p className="card-subtitle">{bk.coverTitle}</p>
              </div>

              <ul style={{ margin: 0, paddingLeft: 18, fontSize: '0.84rem', color: 'var(--color-text-secondary)' }}>
                <li>
                  <strong>English Questions:</strong> {bkQs.length} ({bk.partIEnglishRange ? `Part-I: ${bk.partIEnglishRange}; ` : ''}{bk.subjectEnglishRange})
                </li>
                <li>
                  <strong>Original Exam Rules:</strong> {bk.durationMinutes} min • Max {bk.maxMarks} marks •{' '}
                  {bk.historicalPresetKey === 'TRE-1-17MV'
                    ? 'Historical -1/4 negative marking'
                    : 'Historical 0 negative marking'}
                </li>
                <li>
                  <strong>Verified Keys:</strong> {bkVerified} / {bkQs.length}
                </li>
                <li>
                  <strong>Source Note:</strong> {bk.sourceNotes}
                </li>
              </ul>

              <div className="row-wrap">
                {matchedTest && (
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => onStartTest(matchedTest)}
                  >
                    <Play size={14} /> Open in Original PYQ Engine
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => onReviewBooklet(bk.code)}
                >
                  <BookOpen size={14} /> Review Paper (Read-Only)
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
