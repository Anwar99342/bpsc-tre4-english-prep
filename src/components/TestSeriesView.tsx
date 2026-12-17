import {
  AlertTriangle,
  BookOpen,
  ClipboardList,
  Layers,
  Play,
  RotateCcw,
  ShieldAlert,
  Sliders,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import type {
  CategoryGroup,
  InProgressTestSession,
  QuestionRecord,
  TestDefinition,
  VerifiedClassCategory,
} from '../types/exam';

interface TestSeriesViewProps {
  tests: TestDefinition[];
  allQuestions: QuestionRecord[];
  inProgressSession: InProgressTestSession | null;
  onStartTest: (test: TestDefinition) => void;
  onReviewBooklet: (bookletCode: string) => void;
  onResumeTest: () => void;
  onDiscardSession: () => void;
}

export function TestSeriesView({
  tests,
  allQuestions,
  inProgressSession,
  onStartTest,
  onReviewBooklet,
  onResumeTest,
  onDiscardSession,
}: TestSeriesViewProps) {
  const [catFilter, setCatFilter] = useState<'ALL' | CategoryGroup>('ALL');
  const [kindFilter, setKindFilter] = useState<string>('ALL');

  // Custom English Subject Test Builder state (strictly Part-III English Subject)
  const [customCategory, setCustomCategory] = useState<VerifiedClassCategory>('class-6-8');
  const [customType, setCustomType] = useState<
    'ALL' | 'PYQ_BASED_PRACTICE' | 'SYLLABUS_BASED_PRACTICE'
  >('ALL');
  const [customTopic, setCustomTopic] = useState<string>('ALL');
  const [customCount, setCustomCount] = useState<number>(10);
  const [customMinutes, setCustomMinutes] = useState<number>(10);

  const filteredTests = useMemo(() => {
    return tests.filter((t) => {
      if (catFilter !== 'ALL' && t.categoryGroup !== catFilter) return false;
      if (kindFilter !== 'ALL' && t.testKind !== kindFilter) return false;
      return true;
    });
  }, [tests, catFilter, kindFilter]);

  // Strictly separated sections so Original PYQs and 150-Q Simulator NEVER mix into English Subject Mocks
  const englishSubjectTests = useMemo(
    () =>
      filteredTests.filter(
        (t) =>
          t.engineMode === 'TRE4_OFFICIAL' &&
          t.testKind !== 'COMPLETE_TRE4_SIMULATOR',
      ),
    [filteredTests],
  );

  const compositeSimulatorTests = useMemo(
    () => filteredTests.filter((t) => t.testKind === 'COMPLETE_TRE4_SIMULATOR'),
    [filteredTests],
  );

  const originalPyqTests = useMemo(
    () => filteredTests.filter((t) => t.engineMode === 'ORIGINAL_PYQ'),
    [filteredTests],
  );

  // Strictly Part-III English Subject only in Custom Builder
  const customPool = useMemo(() => {
    return allQuestions.filter((q) => {
      if (q.categoryGroup !== customCategory) return false;
      if (q.paperPart !== 'Part-III') return false;
      if (customType !== 'ALL' && q.questionType !== customType) return false;
      if (customTopic !== 'ALL' && q.topic !== customTopic) return false;
      return true;
    });
  }, [allQuestions, customCategory, customType, customTopic]);

  const customVerifiedCount = useMemo(
    () =>
      customPool.filter(
        (q) =>
          q.verificationStatus === 'VERIFIED' &&
          q.verifiedAnswer !== null &&
          q.includeInScoredResults,
      ).length,
    [customPool],
  );

  const availableTopicsForCustom = useMemo(() => {
    const qs = allQuestions.filter(
      (q) => q.categoryGroup === customCategory && q.paperPart === 'Part-III',
    );
    return Array.from(new Set(qs.map((q) => q.topic)));
  }, [allQuestions, customCategory]);

  const handleLaunchCustom = () => {
    if (customPool.length === 0) return;
    const picked = customPool.slice(0, Math.min(customCount, customPool.length));
    const isShort = customVerifiedCount < customCount || picked.length < customCount;
    onStartTest({
      id: `custom-eng-${customCategory}-${Date.now()}`,
      title: `English Subject Practice — ${
        customCategory === 'class-6-8' ? 'Class 6–8' : 'Class 9–10'
      } (${customCount} Qs Target)`,
      subtitle: `Part-III English Subject Only • Loaded: ${picked.length}/${customCount} (${customVerifiedCount} Verified) • Topic: ${customTopic}`,
      categoryGroup: customCategory,
      engineMode: 'TRE4_OFFICIAL',
      testKind: customCount === 80 ? 'ENGLISH_FULL_MOCK' : 'ENGLISH_PRACTICE',
      subjectScope: 'ENGLISH_SUBJECT_ONLY',
      targetQuestionCount: customCount,
      verifiedAvailableCount: customVerifiedCount,
      contentPending: isShort,
      durationMinutes: customMinutes,
      questionIds: picked.map((q) => q.id),
    });
  };

  return (
    <div className="stack-lg">
      {inProgressSession && (
        <div
          className="card"
          style={{ borderColor: 'var(--color-primary)', background: 'var(--color-primary-soft)' }}
        >
          <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
            <div>
              <span className="badge badge-primary">Auto-Saved Session Found</span>
              <h2 className="card-title" style={{ marginTop: 6 }}>
                {inProgressSession.test.title}
              </h2>
              <p className="card-subtitle">
                Remaining Time: {Math.floor(inProgressSession.remainingSeconds / 60)}m{' '}
                {inProgressSession.remainingSeconds % 60}s • Last saved:{' '}
                {new Date(inProgressSession.lastSavedAt).toLocaleTimeString()}
              </p>
            </div>
            <div className="row-wrap">
              <button type="button" className="btn btn-primary" onClick={onResumeTest}>
                <RotateCcw size={16} /> Resume Test
              </button>
              <button type="button" className="btn btn-outline" onClick={onDiscardSession}>
                Discard Saved
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Filter Header */}
      <div className="card stack-md">
        <div className="card-header">
          <div>
            <h1 className="card-title">
              <ClipboardList size={18} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
              Test Series Directory
            </h1>
            <p className="card-subtitle">
              Strictly separated sections: English Subject Mocks (80 Qs), Complete TRE-4 Exam
              Simulator (150 Qs), and Original PYQ Archive.
            </p>
          </div>
        </div>

        <div className="grid-2">
          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: 4 }}>
              Category Group
            </label>
            <select
              aria-label="Category Group"
              className="select"
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value as 'ALL' | CategoryGroup)}
            >
              <option value="ALL">All Categories</option>
              <option value="class-6-8">Class 6–8 English</option>
              <option value="class-9-10">Class 9–10 English</option>
              <option value="PENDING_CLASS_VERIFICATION">
                Pending Class Verification (Original PYQs)
              </option>
            </select>
          </div>
          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: 4 }}>
              Test Type
            </label>
            <select
              aria-label="Test Type"
              className="select"
              value={kindFilter}
              onChange={(e) => setKindFilter(e.target.value)}
            >
              <option value="ALL">All Test Types</option>
              <option value="ENGLISH_FULL_MOCK">English Subject Full Mock (80 Qs Target)</option>
              <option value="ENGLISH_PRACTICE">English Subject Practice (10 / 20 / 40 Qs)</option>
              <option value="PYQ_BASED_MOCK">PYQ-Based English Practice</option>
              <option value="SYLLABUS_MOCK">Syllabus-Based English Practice</option>
              <option value="TOPIC_TEST">Topic-Wise English Practice</option>
              <option value="COMPLETE_TRE4_SIMULATOR">
                Complete TRE-4 Exam Simulator (150 Qs)
              </option>
              <option value="ORIGINAL_PYQ_PAPER">Original PYQ Papers (Historical Engine)</option>
            </select>
          </div>
        </div>
      </div>

      {/* SECTION 1: TRE-4 ENGLISH SUBJECT MOCK & PRACTICE TESTS (80-Q Subject Pattern) */}
      {(englishSubjectTests.length > 0 || kindFilter === 'ALL') && (
        <section className="card stack-md" aria-label="TRE-4 Official Pattern Mock Tests">
          <div className="card-header">
            <div>
              <span className="badge badge-primary">
                Part-III English Subject Only • 80 Qs Full Mock Target
              </span>
              <h2 className="card-title" style={{ marginTop: 6 }}>
                TRE-4 Official Pattern Mock &amp; Practice Tests (English Subject)
              </h2>
              <p className="card-subtitle">
                Contains English Subject questions only (never mixes Part-I 30 Language or Part-II
                40 GS). Full-length subject mock pattern: <strong>80 questions • 80 minutes</strong>.
              </p>
            </div>
          </div>

          {englishSubjectTests.length === 0 ? (
            <div className="empty-state">
              No English Subject tests match the current filter. Select Class 6–8 English or Class
              9–10 English (pending-class PYQs live separately in the Original PYQ section below).
            </div>
          ) : (
            <div className="grid-2">
              {englishSubjectTests.map((t) => (
                <div
                  key={t.id}
                  className="card stack-sm"
                  style={{ background: 'var(--color-surface-muted)' }}
                >
                  <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
                    <div className="row-wrap" style={{ gap: 6 }}>
                      <span className="badge badge-primary">{t.testKind.replace(/_/g, ' ')}</span>
                      {t.contentPending && (
                        <span className="badge badge-warning">CONTENT PENDING</span>
                      )}
                    </div>
                    <span className="badge badge-neutral">
                      Target: {t.targetQuestionCount ?? t.questionIds.length} Qs •{' '}
                      {t.durationMinutes} min
                    </span>
                  </div>
                  <h3 className="card-title" style={{ fontSize: '0.96rem' }}>
                    {t.title}
                  </h3>
                  <p className="card-subtitle">{t.subtitle}</p>
                  <div className="row-wrap" style={{ marginTop: 4 }}>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      disabled={t.questionIds.length === 0}
                      onClick={() => onStartTest(t)}
                    >
                      <Play size={14} />{' '}
                      {t.testKind === 'ENGLISH_FULL_MOCK' && (t.verifiedAvailableCount ?? 0) < 80
                        ? `Locked (${t.verifiedAvailableCount ?? 0}/80 Verified)`
                        : t.questionIds.length === 0
                          ? 'Content Pending (0 Loaded)'
                          : t.contentPending &&
                              t.targetQuestionCount &&
                              t.questionIds.length < t.targetQuestionCount
                            ? `Practice Available (${t.questionIds.length}/${t.targetQuestionCount})`
                            : 'Start Test'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* SECTION 2: OPTIONAL SEPARATE 150-Q COMPLETE TRE-4 EXAM SIMULATOR */}
      {compositeSimulatorTests.length > 0 && (
        <section className="card stack-md" aria-label="Complete TRE-4 Exam Simulator">
          <div className="card-header">
            <div>
              <span className="badge badge-review">
                <Layers size={12} /> Optional Separate Composite Simulator
              </span>
              <h2 className="card-title" style={{ marginTop: 6 }}>
                Complete TRE-4 Exam Simulator (150 Qs • 150 min)
              </h2>
              <p className="card-subtitle">
                Full BPSC Advt. 15/2026 composite structure kept separate from 80-Q English Subject
                Mocks: <strong>Part-I (30 Language) + Part-II (40 GS) + Part-III (80 English)</strong>.
              </p>
            </div>
          </div>

          <div className="alert alert-warning">
            <AlertTriangle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong>No Question Fabrication Policy:</strong> Part-I negative marking stays{' '}
              <code>PENDING_OFFICIAL_CONFIRMATION</code>. Missing verified Part-I, Part-II (GS),
              and Part-III banks are marked <strong>CONTENT PENDING</strong> rather than padded.
            </div>
          </div>

          <div className="grid-2">
            {compositeSimulatorTests.map((t) => (
              <div
                key={t.id}
                className="card stack-sm"
                style={{ background: 'var(--color-surface-muted)' }}
              >
                <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
                  <span className="badge badge-warning">
                    {t.contentPending ? 'CONTENT PENDING' : 'SIMULATOR READY'}
                  </span>
                  <span className="badge badge-neutral">150 Qs Target • 150 min</span>
                </div>
                <h3 className="card-title" style={{ fontSize: '0.96rem' }}>
                  {t.title}
                </h3>
                <p className="card-subtitle">{t.subtitle}</p>
                {t.partAvailability && (
                  <div className="row-wrap" style={{ fontSize: '0.78rem' }}>
                    <span className="badge badge-neutral">
                      Part-I: {t.partAvailability.partI.verified}/30 ver (
                      {t.partAvailability.partI.draft} draft)
                    </span>
                    <span className="badge badge-neutral">
                      Part-II GS: {t.partAvailability.partII.verified}/40 ver
                    </span>
                    <span className="badge badge-neutral">
                      Part-III Eng: {t.partAvailability.partIII.verified}/80 ver (
                      {t.partAvailability.partIII.draft} draft)
                    </span>
                  </div>
                )}
                <div className="row-wrap" style={{ marginTop: 4 }}>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    disabled={t.questionIds.length === 0}
                    onClick={() => onStartTest(t)}
                  >
                    <Play size={14} />{' '}
                    {t.questionIds.length < 150
                      ? `Preview Available (${t.questionIds.length}/150 Loaded)`
                      : 'Launch 150-Q Simulator'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* SECTION 3: ORIGINAL PYQ PAPERS (SEPARATE HISTORICAL ARCHIVE) */}
      {(originalPyqTests.length > 0 || kindFilter === 'ALL') && (
        <section className="card stack-md" aria-label="Original PYQ Papers">
          <div className="card-header">
            <div>
              <span className="badge badge-warning">
                <ShieldAlert size={12} /> Historical Archive — Preserved Verbatim
              </span>
              <h2 className="card-title" style={{ marginTop: 6 }}>
                Original PYQ Papers (Separate from TRE-4 Mock Tests)
              </h2>
              <p className="card-subtitle">
                Preserves original TRE-1/2/3 `(D) More than one / (E) None` options and printed
                counts (`88` English Qs per MIV/MAV booklet = `8` Part-I + `80` Part-III; `80`
                Subject Qs in `17/MV`). Unverified answers are excluded from scored totals.
              </p>
            </div>
          </div>

          {originalPyqTests.length === 0 ? (
            <div className="empty-state">
              No Original PYQ booklets are assigned to the selected category filter (all 5 booklets
              are currently held in Pending Class Verification).
            </div>
          ) : (
            <div className="grid-2">
              {originalPyqTests.map((t) => (
                <div
                  key={t.id}
                  className="card stack-sm"
                  style={{ background: 'var(--color-surface-muted)' }}
                >
                  <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
                    <span className="badge badge-warning">Original PYQ Engine</span>
                    <span className="badge badge-neutral">
                      {t.questionIds.length} Qs • {t.durationMinutes} min
                    </span>
                  </div>
                  <h3 className="card-title" style={{ fontSize: '0.96rem' }}>
                    {t.title}
                  </h3>
                  <p className="card-subtitle">{t.subtitle}</p>
                  <div className="row-wrap" style={{ marginTop: 4 }}>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => onStartTest(t)}
                    >
                      <Play size={14} /> Open PYQ Engine
                    </button>
                    {t.bookletCode && (
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => onReviewBooklet(t.bookletCode!)}
                      >
                        <BookOpen size={14} /> Review Paper (Read-Only)
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Custom English Subject Test Builder */}
      <div className="card stack-md">
        <div className="card-header">
          <div>
            <h2 className="card-title">
              <Sliders size={17} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
              English Subject Custom Practice Builder (Part-III Only)
            </h2>
            <p className="card-subtitle">
              Configure 10, 20, 40, or 80-question English Subject tests within Class 6–8 or Class
              9–10 (no Part-I Language or Part-II GS mixed in)
            </p>
          </div>
        </div>

        <div className="row-wrap">
          <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>Quick Presets:</span>
          {[10, 20, 40, 80].map((preset) => (
            <button
              key={preset}
              type="button"
              className={`btn btn-sm ${customCount === preset ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => {
                setCustomCount(preset);
                setCustomMinutes(preset);
              }}
            >
              {preset === 80 ? '80 Qs (Full English Mock)' : `${preset} Qs`}
            </button>
          ))}
        </div>

        <div className="grid-3">
          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: 4 }}>
              Exam Category
            </label>
            <select
              className="select"
              value={customCategory}
              onChange={(e) => {
                setCustomCategory(e.target.value as VerifiedClassCategory);
                setCustomTopic('ALL');
              }}
            >
              <option value="class-6-8">Class 6–8 English</option>
              <option value="class-9-10">Class 9–10 English</option>
            </select>
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: 4 }}>
              English Question Source
            </label>
            <select
              className="select"
              value={customType}
              onChange={(e) =>
                setCustomType(
                  e.target.value as 'ALL' | 'PYQ_BASED_PRACTICE' | 'SYLLABUS_BASED_PRACTICE',
                )
              }
            >
              <option value="ALL">All Available English Subject</option>
              <option value="PYQ_BASED_PRACTICE">PYQ-Based English Practice Only</option>
              <option value="SYLLABUS_BASED_PRACTICE">Syllabus-Based English Practice Only</option>
            </select>
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: 4 }}>
              Topic Filter
            </label>
            <select
              className="select"
              value={customTopic}
              onChange={(e) => setCustomTopic(e.target.value)}
            >
              <option value="ALL">All English Topics</option>
              {availableTopicsForCustom.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid-2">
          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: 4 }}>
              Target Question Count ({customPool.length} English Subject Qs Loaded •{' '}
              {customVerifiedCount} Verified)
            </label>
            <input
              type="number"
              className="input"
              min={1}
              max={80}
              value={customCount}
              onChange={(e) => setCustomCount(Math.max(1, Number(e.target.value) || 1))}
            />
          </div>
          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: 4 }}>
              Time Limit (Minutes)
            </label>
            <input
              type="number"
              className="input"
              min={2}
              max={150}
              value={customMinutes}
              onChange={(e) => setCustomMinutes(Math.max(2, Number(e.target.value) || 2))}
            />
          </div>
        </div>

        {(customVerifiedCount < customCount || customPool.length < customCount) && (
          <div className="muted" style={{ fontSize: '0.82rem' }}>
            <strong>CONTENT PENDING:</strong> Verified English Subject Qs ({customVerifiedCount}/
            {customCount}); total available Part-III items ({customPool.length}/{customCount}).
            Launching starts with the {Math.min(customCount, customPool.length)} loaded question(s)
            without duplicating or fabricating questions.
          </div>
        )}

        <div className="row-wrap">
          <button
            type="button"
            className="btn btn-primary"
            disabled={customPool.length === 0 || (customCount >= 80 && customVerifiedCount < 80)}
            onClick={handleLaunchCustom}
          >
            <Play size={16} />{' '}
            {customCount >= 80 && customVerifiedCount < 80
              ? `Locked (${customVerifiedCount}/80 Verified English Qs Needed)`
              : `Launch Custom English Test (${Math.min(customCount, customPool.length)}/${customCount} Qs • ${customMinutes} min)`}
          </button>
        </div>
      </div>
    </div>
  );
}
