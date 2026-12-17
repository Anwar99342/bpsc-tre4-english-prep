import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileJson,
  FolderGit2,
  Plus,
  RotateCcw,
  Save,
  ShieldCheck,
  Sliders,
  Trash2,
  Upload,
} from 'lucide-react';
import { useMemo, useState, type ChangeEvent } from 'react';
import {
  exportAdminBankBackup,
  exportStudentBackup,
  importAdminBankBackup,
  restoreStudentBackup,
} from '../services/storage';
import type {
  CategoryGroup,
  DifficultyLevel,
  ExamRulesConfig,
  LocalQuestionOverride,
  OptionKey,
  PaperPart,
  PyqBookletMeta,
  QuestionOptionMode,
  QuestionRecord,
  QuestionType,
  TestAttempt,
  VerifiedClassCategory,
} from '../types/exam';

interface AdminManagerViewProps {
  booklets: PyqBookletMeta[];
  allQuestions: QuestionRecord[];
  customQuestions: QuestionRecord[];
  overrides: Record<string, LocalQuestionOverride>;
  bookletAssignments: Record<string, VerifiedClassCategory | null>;
  rulesConfig: ExamRulesConfig;
  bookmarks: string[];
  attempts: TestAttempt[];
  onUpdateOverride: (questionId: string, override: LocalQuestionOverride | null) => void;
  onUpdateBookletAssignment: (bookletCode: string, category: VerifiedClassCategory | null) => void;
  onSaveCustomQuestion: (question: QuestionRecord) => void;
  onDeleteCustomQuestion: (questionId: string) => void;
  onSaveRulesConfig: (cfg: ExamRulesConfig) => void;
  onResetRulesConfig: () => void;
  onStudentBackupRestored: () => void;
  onAdminBankImported: () => void;
}

type AdminTab = 'verify' | 'booklets' | 'custom' | 'rules' | 'backup';

function downloadJson(filename: string, data: unknown) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function AdminManagerView({
  booklets,
  allQuestions,
  customQuestions,
  overrides,
  bookletAssignments,
  rulesConfig,
  bookmarks,
  attempts,
  onUpdateOverride,
  onUpdateBookletAssignment,
  onSaveCustomQuestion,
  onDeleteCustomQuestion,
  onSaveRulesConfig,
  onResetRulesConfig,
  onStudentBackupRestored,
  onAdminBankImported,
}: AdminManagerViewProps) {
  const [tab, setTab] = useState<AdminTab>('verify');
  const [bannerMsg, setBannerMsg] = useState<{ kind: 'info' | 'warning'; text: string } | null>(
    null,
  );

  // Verify queue state
  const [queueFilter, setQueueFilter] = useState<'UNVERIFIED_PYQS' | 'DRAFTS' | 'ALL'>(
    'UNVERIFIED_PYQS',
  );
  const [queueSearch, setQueueSearch] = useState('');
  const [queuePage, setQueuePage] = useState(1);
  const [draftEdits, setDraftEdits] = useState<
    Record<string, { answer: OptionKey | ''; explanation: string }>
  >({});

  // Custom question form state
  const [editCustomId, setEditCustomId] = useState<string | null>(null);
  const [cqCategory, setCqCategory] = useState<CategoryGroup>('class-6-8');
  const [cqPart, setCqPart] = useState<PaperPart>('Part-III');
  const [cqType, setCqType] = useState<QuestionType>('SYLLABUS_BASED_PRACTICE');
  const [cqTopic, setCqTopic] = useState('Grammar — Subject-Verb Agreement');
  const [cqSubtopic, setCqSubtopic] = useState('Agreement Rules');
  const [cqDiff, setCqDiff] = useState<DifficultyLevel>('moderate');
  const [cqOptionMode, setCqOptionMode] = useState<QuestionOptionMode>('tre4-skip-e');
  const [cqStem, setCqStem] = useState('');
  const [cqOptA, setCqOptA] = useState('');
  const [cqOptB, setCqOptB] = useState('');
  const [cqOptC, setCqOptC] = useState('');
  const [cqOptD, setCqOptD] = useState('');
  const [cqOptE, setCqOptE] = useState('I do not want to attempt / Skip this question');
  const [cqAnswer, setCqAnswer] = useState<OptionKey | ''>('A');
  const [cqExplanation, setCqExplanation] = useState('');
  const [cqApproveNow, setCqApproveNow] = useState(false);

  // Editable rules state copy synced when saving
  const [localRules, setLocalRules] = useState<ExamRulesConfig>(rulesConfig);

  const verifyQueue = useMemo(() => {
    const qLower = queueSearch.trim().toLowerCase();
    return allQuestions.filter((q) => {
      if (queueFilter === 'UNVERIFIED_PYQS') {
        if (q.questionType !== 'ORIGINAL_PYQ') return false;
      } else if (queueFilter === 'DRAFTS') {
        if (q.questionType === 'ORIGINAL_PYQ') return false;
      }
      if (qLower) {
        const hay = `${q.id} ${q.question} ${q.topic} ${q.sourceDocument}`.toLowerCase();
        if (!hay.includes(qLower)) return false;
      }
      return true;
    });
  }, [allQuestions, queueFilter, queueSearch]);

  const queuePages = Math.max(1, Math.ceil(verifyQueue.length / 12));
  const safeQueuePage = Math.min(queuePage, queuePages);
  const queueItems = verifyQueue.slice((safeQueuePage - 1) * 12, safeQueuePage * 12);

  const getDraftState = (q: QuestionRecord) => {
    return (
      draftEdits[q.id] ?? {
        answer: q.verifiedAnswer ?? '',
        explanation: q.explanation ?? '',
      }
    );
  };

  const handleApproveQuestion = (q: QuestionRecord) => {
    const draft = getDraftState(q);
    if (!draft.answer) {
      setBannerMsg({
        kind: 'warning',
        text: `Select an authoritative verified answer (A–E) before approving ${q.id}.`,
      });
      return;
    }
    const provenance =
      q.questionType === 'ORIGINAL_PYQ'
        ? 'ORIGINAL PYQ — VERIFIED'
        : q.questionType === 'PYQ_BASED_PRACTICE'
          ? 'PYQ-BASED PRACTICE — NOT ORIGINAL PYQ'
          : 'SYLLABUS-BASED PRACTICE';

    onUpdateOverride(q.id, {
      questionId: q.id,
      verifiedAnswer: draft.answer,
      verificationStatus: 'VERIFIED',
      includeInScoredResults: true,
      approvedByLocalAdmin: true,
      provenanceLabel: provenance,
      explanation: draft.explanation,
      editedAt: new Date().toISOString(),
    });
    setBannerMsg({
      kind: 'info',
      text: `Saved local verification for ${q.id} (Answer: ${draft.answer}). Remember: stored in this browser only unless exported & committed to GitHub.`,
    });
  };

  const handleResetQuestionOverride = (qId: string) => {
    onUpdateOverride(qId, null);
    setBannerMsg({ kind: 'info', text: `Reverted ${qId} to default shipped state.` });
  };

  const handleSaveCustomForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cqStem.trim() || !cqOptA.trim() || !cqOptB.trim() || !cqOptC.trim()) {
      setBannerMsg({
        kind: 'warning',
        text: 'Please provide question stem and options A, B, and C at minimum.',
      });
      return;
    }
    const id = editCustomId ?? `custom-${Date.now()}`;
    const provenance =
      cqType === 'ORIGINAL_PYQ'
        ? cqApproveNow && cqAnswer
          ? 'ORIGINAL PYQ — VERIFIED'
          : 'PENDING VERIFICATION'
        : cqType === 'PYQ_BASED_PRACTICE'
          ? 'PYQ-BASED PRACTICE — NOT ORIGINAL PYQ'
          : 'SYLLABUS-BASED PRACTICE';

    const record: QuestionRecord = {
      id,
      categoryGroup: cqCategory,
      verifiedClassCategory:
        cqCategory === 'PENDING_CLASS_VERIFICATION' ? null : cqCategory,
      paperPart: cqPart,
      subject: cqPart === 'Part-III' ? 'English Subject' : cqPart,
      unit: 'Local Admin Added',
      topic: cqTopic.trim() || 'General English',
      subtopic: cqSubtopic.trim() || 'Practice',
      question: cqStem.trim(),
      options: {
        A: cqOptA.trim(),
        B: cqOptB.trim(),
        C: cqOptC.trim(),
        D: cqOptD.trim() || 'More than one of the above',
        E: cqOptE.trim() || 'I do not want to attempt / Skip this question',
      },
      optionMode: cqOptionMode,
      verifiedAnswer: cqAnswer || null,
      explanation: cqExplanation.trim(),
      difficulty: cqDiff,
      questionType: cqType,
      provenanceLabel: provenance,
      sourceDocument: 'Local Admin Content Manager',
      verificationStatus:
        cqApproveNow && cqAnswer
          ? 'VERIFIED'
          : cqType === 'ORIGINAL_PYQ'
            ? 'UNVERIFIED_KEY_MISSING'
            : 'DRAFT_PENDING_APPROVAL',
      includeInScoredResults: Boolean(cqApproveNow && cqAnswer),
      isDraft: !(cqApproveNow && cqAnswer),
      approvedByLocalAdmin: Boolean(cqApproveNow && cqAnswer),
    };

    onSaveCustomQuestion(record);
    setEditCustomId(null);
    setCqStem('');
    setCqOptA('');
    setCqOptB('');
    setCqOptC('');
    setCqOptD('');
    setCqExplanation('');
    setBannerMsg({
      kind: 'info',
      text: `Saved custom question ${id} to local IndexedDB.`,
    });
  };

  const handleLoadEditCustom = (q: QuestionRecord) => {
    setEditCustomId(q.id);
    setCqCategory(q.categoryGroup);
    setCqPart(q.paperPart);
    setCqType(q.questionType);
    setCqTopic(q.topic);
    setCqSubtopic(q.subtopic);
    setCqDiff(q.difficulty);
    setCqOptionMode(q.optionMode);
    setCqStem(q.question);
    setCqOptA(q.options.A);
    setCqOptB(q.options.B);
    setCqOptC(q.options.C);
    setCqOptD(q.options.D);
    setCqOptE(q.options.E);
    setCqAnswer(q.verifiedAnswer ?? '');
    setCqExplanation(q.explanation);
    setCqApproveNow(q.includeInScoredResults);
    setTab('custom');
  };

  const handleStudentRestoreUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as unknown;
      const restored = await restoreStudentBackup(parsed);
      onStudentBackupRestored();
      setBannerMsg({
        kind: 'info',
        text: `Restored student backup (${restored.attempts.length} attempts, ${restored.bookmarks.length} bookmarks, ${restored.mistakes.length} mistakes).`,
      });
    } catch (err) {
      setBannerMsg({
        kind: 'warning',
        text: `Restore rejected — existing data left untouched: ${
          err instanceof Error ? err.message : 'Invalid JSON file'
        }`,
      });
    }
  };

  const handleAdminImportUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as unknown;
      const imported = await importAdminBankBackup(parsed);
      onAdminBankImported();
      setBannerMsg({
        kind: 'info',
        text: `Imported Admin bank (${Object.keys(imported.questionOverrides).length} question overrides, ${imported.customQuestions.length} custom questions).`,
      });
    } catch (err) {
      setBannerMsg({
        kind: 'warning',
        text: `Admin import rejected — existing bank preserved: ${
          err instanceof Error ? err.message : 'Invalid JSON file'
        }`,
      });
    }
  };

  return (
    <div className="stack">
      <div className="alert alert-warning">
        <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
        <div>
          <strong>Local-Only Browser Storage Notice (No Cloud Sync):</strong> Changes made in Local
          Admin Manager (question approvals, booklet class assignments, rules configuration, custom
          questions) are stored <strong>only in this device&apos;s IndexedDB</strong>. They do NOT
          automatically synchronize to other student browsers or devices. To distribute verified
          updates to all students, use <strong>Export Admin Bank JSON</strong> below, merge/update the
          repository JSON files on GitHub, and redeploy. No API keys, credentials, or passwords are
          stored in this frontend code.
        </div>
      </div>

      {bannerMsg && (
        <div
          className={`alert ${bannerMsg.kind === 'warning' ? 'alert-warning' : 'alert-info'}`}
        >
          <span>{bannerMsg.text}</span>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="card" style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {(
          [
            ['verify', `Verify PYQs & Approve Drafts (${allQuestions.length})`],
            ['booklets', `Booklet Class Mapping (${booklets.length})`],
            ['custom', `Custom Questions (${customQuestions.length})`],
            ['rules', 'Configurable Rules'],
            ['backup', 'JSON Backups & Publishing'],
          ] as Array<[AdminTab, string]>
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            className={`btn btn-sm ${tab === key ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => {
              if (key === 'rules') setLocalRules(rulesConfig);
              setTab(key);
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {/* TAB 1: VERIFY & APPROVE */}
      {tab === 'verify' && (
        <div className="card stack">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              gap: 8,
              flexWrap: 'wrap',
              alignItems: 'center',
            }}
          >
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <button
                type="button"
                className={`btn btn-sm ${
                  queueFilter === 'UNVERIFIED_PYQS' ? 'btn-primary' : 'btn-secondary'
                }`}
                onClick={() => {
                  setQueueFilter('UNVERIFIED_PYQS');
                  setQueuePage(1);
                }}
              >
                Original PYQs (432)
              </button>
              <button
                type="button"
                className={`btn btn-sm ${
                  queueFilter === 'DRAFTS' ? 'btn-primary' : 'btn-secondary'
                }`}
                onClick={() => {
                  setQueueFilter('DRAFTS');
                  setQueuePage(1);
                }}
              >
                Practice Drafts & Custom
              </button>
              <button
                type="button"
                className={`btn btn-sm ${queueFilter === 'ALL' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => {
                  setQueueFilter('ALL');
                  setQueuePage(1);
                }}
              >
                All ({allQuestions.length})
              </button>
            </div>
            <input
              type="search"
              value={queueSearch}
              onChange={(e) => {
                setQueueSearch(e.target.value);
                setQueuePage(1);
              }}
              placeholder="Filter ID, question, source..."
              style={{
                padding: '7px 10px',
                borderRadius: 6,
                border: '1px solid var(--color-border)',
                minWidth: 220,
              }}
            />
          </div>

          <div className="stack" style={{ gap: 10 }}>
            {queueItems.map((q) => {
              const draft = getDraftState(q);
              const hasOverride = Boolean(overrides[q.id]);
              return (
                <div
                  key={q.id}
                  style={{
                    border: '1px solid var(--color-border)',
                    borderRadius: 8,
                    padding: 12,
                    background: 'var(--color-bg)',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: 8,
                      flexWrap: 'wrap',
                      marginBottom: 6,
                    }}
                  >
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <span className="badge badge-neutral">{q.id}</span>
                      <span
                        className={`badge ${
                          q.verificationStatus === 'VERIFIED' ? 'badge-success' : 'badge-warning'
                        }`}
                      >
                        {q.verificationStatus}
                      </span>
                      <span className="badge badge-neutral">{q.categoryGroup}</span>
                      <span className="badge badge-info">
                        {q.includeInScoredResults ? 'Scored' : 'Excluded from Score'}
                      </span>
                    </div>
                    <span className="muted" style={{ fontSize: '0.78rem' }}>
                      {q.sourceDocument}
                    </span>
                  </div>

                  <div style={{ fontWeight: 500, fontSize: '0.9rem', marginBottom: 8 }}>
                    {q.question}
                  </div>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                      gap: 8,
                      alignItems: 'end',
                    }}
                  >
                    <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>
                      Verified Key (from official answer key):
                      <select
                        value={draft.answer}
                        onChange={(e) =>
                          setDraftEdits((prev) => ({
                            ...prev,
                            [q.id]: {
                              answer: e.target.value as OptionKey | '',
                              explanation: draft.explanation,
                            },
                          }))
                        }
                        style={{
                          width: '100%',
                          padding: 6,
                          marginTop: 4,
                          borderRadius: 6,
                          border: '1px solid var(--color-border)',
                        }}
                      >
                        <option value="">— Pending / None —</option>
                        {(['A', 'B', 'C', 'D', 'E'] as OptionKey[]).map((k) => (
                          <option key={k} value={k}>
                            Option ({k}): {q.options[k].slice(0, 45)}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>
                      Explanation:
                      <input
                        type="text"
                        value={draft.explanation}
                        onChange={(e) =>
                          setDraftEdits((prev) => ({
                            ...prev,
                            [q.id]: {
                              answer: draft.answer,
                              explanation: e.target.value,
                            },
                          }))
                        }
                        placeholder="Add official key note or explanation..."
                        style={{
                          width: '100%',
                          padding: 6,
                          marginTop: 4,
                          borderRadius: 6,
                          border: '1px solid var(--color-border)',
                        }}
                      />
                    </label>

                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => handleApproveQuestion(q)}
                      >
                        <CheckCircle2 size={14} /> Verify & Approve
                      </button>
                      {hasOverride && (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleResetQuestionOverride(q.id)}
                        >
                          <RotateCcw size={14} /> Revert
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={safeQueuePage <= 1}
              onClick={() => setQueuePage((p) => Math.max(1, p - 1))}
            >
              Prev
            </button>
            <span className="muted" style={{ fontSize: '0.84rem' }}>
              Page {safeQueuePage} / {queuePages}
            </span>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={safeQueuePage >= queuePages}
              onClick={() => setQueuePage((p) => Math.min(queuePages, p + 1))}
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* TAB 2: BOOKLETS */}
      {tab === 'booklets' && (
        <div className="card stack">
          <h3 style={{ margin: 0 }}>Assign PYQ Booklets After Official Cover Verification</h3>
          <p className="muted" style={{ margin: 0, fontSize: '0.86rem' }}>
            All 5 uploaded booklets default to <strong>PENDING CLASS VERIFICATION</strong> because
            MIV/MAV/MV booklet labels alone do not conclusively separate Class 6–8 vs Class 9–10.
            Assign a category only when verified from an official exam notice or key.
          </p>
          {booklets.map((bk) => {
            const assigned = bookletAssignments[bk.code] ?? null;
            return (
              <div
                key={bk.code}
                style={{
                  border: '1px solid var(--color-border)',
                  borderRadius: 8,
                  padding: 12,
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: 12,
                  flexWrap: 'wrap',
                  alignItems: 'center',
                }}
              >
                <div style={{ maxWidth: 640 }}>
                  <div style={{ fontWeight: 700 }}>
                    {bk.code} ({bk.series}) — {bk.examCycle}
                  </div>
                  <div className="muted" style={{ fontSize: '0.82rem' }}>
                    {bk.coverTitle} • {bk.englishQuestionCount} Qs • {bk.sourceNotes}
                  </div>
                </div>
                <select
                  aria-label={`Assign class category for ${bk.code}`}
                  value={assigned ?? 'PENDING'}
                  onChange={(e) => {
                    const val = e.target.value;
                    onUpdateBookletAssignment(
                      bk.code,
                      val === 'PENDING' ? null : (val as VerifiedClassCategory),
                    );
                  }}
                  style={{ padding: 8, borderRadius: 6, border: '1px solid var(--color-border)' }}
                >
                  <option value="PENDING">PENDING CLASS VERIFICATION</option>
                  <option value="class-6-8">Assign to Class 6–8 (6 to 8)</option>
                  <option value="class-9-10">Assign to Class 9–10 (9 to 10)</option>
                </select>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 3: CUSTOM QUESTIONS */}
      {tab === 'custom' && (
        <div className="stack">
          <form className="card stack" onSubmit={handleSaveCustomForm}>
            <h3 style={{ margin: 0 }}>
              {editCustomId ? `Editing ${editCustomId}` : 'Add Local Practice / Verified Question'}
            </h3>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: 8,
              }}
            >
              <label style={{ fontSize: '0.82rem', fontWeight: 600 }}>
                Category:
                <select
                  value={cqCategory}
                  onChange={(e) => setCqCategory(e.target.value as CategoryGroup)}
                  style={{ width: '100%', padding: 6, marginTop: 4 }}
                >
                  <option value="class-6-8">Class 6–8</option>
                  <option value="class-9-10">Class 9–10</option>
                  <option value="PENDING_CLASS_VERIFICATION">Pending Verification</option>
                </select>
              </label>

              <label style={{ fontSize: '0.82rem', fontWeight: 600 }}>
                Paper Part:
                <select
                  value={cqPart}
                  onChange={(e) => setCqPart(e.target.value as PaperPart)}
                  style={{ width: '100%', padding: 6, marginTop: 4 }}
                >
                  <option value="Part-I">Part-I (Language)</option>
                  <option value="Part-II">Part-II (General Studies)</option>
                  <option value="Part-III">Part-III (English Subject)</option>
                </select>
              </label>

              <label style={{ fontSize: '0.82rem', fontWeight: 600 }}>
                Provenance Type:
                <select
                  value={cqType}
                  onChange={(e) => setCqType(e.target.value as QuestionType)}
                  style={{ width: '100%', padding: 6, marginTop: 4 }}
                >
                  <option value="SYLLABUS_BASED_PRACTICE">SYLLABUS-BASED PRACTICE</option>
                  <option value="PYQ_BASED_PRACTICE">PYQ-BASED PRACTICE — NOT ORIGINAL PYQ</option>
                  <option value="ORIGINAL_PYQ">ORIGINAL PYQ</option>
                </select>
              </label>

              <label style={{ fontSize: '0.82rem', fontWeight: 600 }}>
                Option Format:
                <select
                  value={cqOptionMode}
                  onChange={(e) => setCqOptionMode(e.target.value as QuestionOptionMode)}
                  style={{ width: '100%', padding: 6, marginTop: 4 }}
                >
                  <option value="tre4-skip-e">TRE-4 (E = Skip)</option>
                  <option value="legacy-5-option-de">Legacy 5-Option (D/E)</option>
                </select>
              </label>

              <label style={{ fontSize: '0.82rem', fontWeight: 600 }}>
                Topic:
                <input
                  type="text"
                  value={cqTopic}
                  onChange={(e) => setCqTopic(e.target.value)}
                  style={{ width: '100%', padding: 6, marginTop: 4 }}
                />
              </label>

              <label style={{ fontSize: '0.82rem', fontWeight: 600 }}>
                Subtopic:
                <input
                  type="text"
                  value={cqSubtopic}
                  onChange={(e) => setCqSubtopic(e.target.value)}
                  style={{ width: '100%', padding: 6, marginTop: 4 }}
                />
              </label>

              <label style={{ fontSize: '0.82rem', fontWeight: 600 }}>
                Difficulty:
                <select
                  value={cqDiff}
                  onChange={(e) => setCqDiff(e.target.value as DifficultyLevel)}
                  style={{ width: '100%', padding: 6, marginTop: 4 }}
                >
                  <option value="easy">Easy</option>
                  <option value="moderate">Moderate</option>
                  <option value="hard">Hard</option>
                </select>
              </label>
            </div>

            <label style={{ fontSize: '0.82rem', fontWeight: 600 }}>
              Question Stem:
              <textarea
                rows={3}
                value={cqStem}
                onChange={(e) => setCqStem(e.target.value)}
                style={{ width: '100%', padding: 8, marginTop: 4 }}
              />
            </label>

            <div className="grid-2">
              <label style={{ fontSize: '0.82rem', fontWeight: 600 }}>
                Option (A):
                <input
                  type="text"
                  value={cqOptA}
                  onChange={(e) => setCqOptA(e.target.value)}
                  style={{ width: '100%', padding: 6, marginTop: 4 }}
                />
              </label>
              <label style={{ fontSize: '0.82rem', fontWeight: 600 }}>
                Option (B):
                <input
                  type="text"
                  value={cqOptB}
                  onChange={(e) => setCqOptB(e.target.value)}
                  style={{ width: '100%', padding: 6, marginTop: 4 }}
                />
              </label>
              <label style={{ fontSize: '0.82rem', fontWeight: 600 }}>
                Option (C):
                <input
                  type="text"
                  value={cqOptC}
                  onChange={(e) => setCqOptC(e.target.value)}
                  style={{ width: '100%', padding: 6, marginTop: 4 }}
                />
              </label>
              <label style={{ fontSize: '0.82rem', fontWeight: 600 }}>
                Option (D):
                <input
                  type="text"
                  value={cqOptD}
                  onChange={(e) => setCqOptD(e.target.value)}
                  style={{ width: '100%', padding: 6, marginTop: 4 }}
                />
              </label>
              <label style={{ fontSize: '0.82rem', fontWeight: 600 }}>
                Option (E):
                <input
                  type="text"
                  value={cqOptE}
                  onChange={(e) => setCqOptE(e.target.value)}
                  style={{ width: '100%', padding: 6, marginTop: 4 }}
                />
              </label>
              <label style={{ fontSize: '0.82rem', fontWeight: 600 }}>
                Correct Answer:
                <select
                  value={cqAnswer}
                  onChange={(e) => setCqAnswer(e.target.value as OptionKey | '')}
                  style={{ width: '100%', padding: 6, marginTop: 4 }}
                >
                  <option value="">None (Unverified)</option>
                  {(['A', 'B', 'C', 'D', 'E'] as OptionKey[]).map((k) => (
                    <option key={k} value={k}>
                      ({k})
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label style={{ fontSize: '0.82rem', fontWeight: 600 }}>
              Explanation:
              <input
                type="text"
                value={cqExplanation}
                onChange={(e) => setCqExplanation(e.target.value)}
                style={{ width: '100%', padding: 6, marginTop: 4 }}
              />
            </label>

            <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: '0.86rem' }}>
              <input
                type="checkbox"
                checked={cqApproveNow}
                onChange={(e) => setCqApproveNow(e.target.checked)}
              />
              <span>Approve immediately and include in scored results (requires Correct Answer)</span>
            </label>

            <div style={{ display: 'flex', gap: 8 }}>
              <button type="submit" className="btn btn-primary">
                <Plus size={15} /> {editCustomId ? 'Update Custom Question' : 'Save Custom Question'}
              </button>
              {editCustomId && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setEditCustomId(null);
                    setCqStem('');
                  }}
                >
                  Cancel Edit
                </button>
              )}
            </div>
          </form>

          {customQuestions.length > 0 && (
            <div className="card stack">
              <h3 style={{ margin: 0 }}>Saved Custom Questions ({customQuestions.length})</h3>
              {customQuestions.map((q) => (
                <div
                  key={q.id}
                  style={{
                    padding: 10,
                    border: '1px solid var(--color-border)',
                    borderRadius: 8,
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: 8,
                    flexWrap: 'wrap',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600 }}>{q.question}</div>
                    <div className="muted" style={{ fontSize: '0.8rem' }}>
                      {q.id} • {q.categoryGroup} • {q.topic} • {q.verificationStatus}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => handleLoadEditCustom(q)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => onDeleteCustomQuestion(q.id)}
                    >
                      <Trash2 size={14} /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: CONFIGURABLE RULES */}
      {tab === 'rules' && (
        <div className="card stack">
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
            <h3 style={{ margin: 0, display: 'flex', gap: 6, alignItems: 'center' }}>
              <Sliders size={18} /> Pending Official Rules Configuration
            </h3>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                onResetRulesConfig();
                setBannerMsg({ kind: 'info', text: 'Reset rules to default Advertisement No. 15/2026 baseline.' });
              }}
            >
              <RotateCcw size={14} /> Reset Defaults
            </button>
          </div>

          <div className="grid-2">
            <label style={{ fontSize: '0.84rem', fontWeight: 600 }}>
              Part-I Negative Marking Status (Independent of Part II/III):
              <select
                value={localRules.partScoring.partI.negativeMarkingStatus}
                onChange={(e) => {
                  const status = e.target.value as
                    | 'PENDING_OFFICIAL_CONFIRMATION'
                    | 'USER_CONFIGURED'
                    | 'CONFIRMED';
                  setLocalRules((prev) => ({
                    ...prev,
                    partScoring: {
                      ...prev.partScoring,
                      partI: {
                        ...prev.partScoring.partI,
                        negativeMarkingStatus: status,
                        wrongAnswerPenalty:
                          status === 'PENDING_OFFICIAL_CONFIRMATION'
                            ? null
                            : prev.partScoring.partI.wrongAnswerPenalty ?? 0,
                        unselectedBlankPenalty:
                          status === 'PENDING_OFFICIAL_CONFIRMATION'
                            ? null
                            : prev.partScoring.partI.unselectedBlankPenalty ?? 0,
                      },
                    },
                  }));
                }}
                style={{ width: '100%', padding: 7, marginTop: 4 }}
              >
                <option value="PENDING_OFFICIAL_CONFIRMATION">
                  PENDING OFFICIAL CONFIRMATION (Default — Do NOT auto-apply penalty)
                </option>
                <option value="USER_CONFIGURED">USER CONFIGURED (Explicit override)</option>
                <option value="CONFIRMED">CONFIRMED via Official Notice</option>
              </select>
            </label>

            <label style={{ fontSize: '0.84rem', fontWeight: 600 }}>
              Category Qualifying Denominator (120 vs 150):
              <select
                value={
                  localRules.categoryQualifyingConfig.denominatorMarks === null
                    ? 'PENDING'
                    : String(localRules.categoryQualifyingConfig.denominatorMarks)
                }
                onChange={(e) => {
                  const val = e.target.value;
                  setLocalRules((prev) => ({
                    ...prev,
                    categoryQualifyingConfig: {
                      ...prev.categoryQualifyingConfig,
                      denominatorStatus:
                        val === 'PENDING' ? 'PENDING_OFFICIAL_CLARIFICATION' : 'USER_CONFIGURED',
                      denominatorMarks: val === 'PENDING' ? null : (Number(val) as 120 | 150),
                    },
                  }));
                }}
                style={{ width: '100%', padding: 7, marginTop: 4 }}
              >
                <option value="PENDING">PENDING OFFICIAL CLARIFICATION</option>
                <option value="120">120 Marks (Part-II + Part-III Merit Total)</option>
                <option value="150">150 Marks (Full Paper Total)</option>
              </select>
            </label>

            <label style={{ fontSize: '0.84rem', fontWeight: 600 }}>
              Part-I Wrong Answer Penalty (when not Pending):
              <input
                type="number"
                step="0.01"
                disabled={
                  localRules.partScoring.partI.negativeMarkingStatus ===
                  'PENDING_OFFICIAL_CONFIRMATION'
                }
                value={localRules.partScoring.partI.wrongAnswerPenalty ?? ''}
                onChange={(e) =>
                  setLocalRules((prev) => ({
                    ...prev,
                    partScoring: {
                      ...prev.partScoring,
                      partI: {
                        ...prev.partScoring.partI,
                        wrongAnswerPenalty:
                          e.target.value === '' ? null : Number(e.target.value),
                      },
                    },
                  }))
                }
                style={{ width: '100%', padding: 7, marginTop: 4 }}
              />
            </label>

            <label style={{ fontSize: '0.84rem', fontWeight: 600 }}>
              Subsequent BPSC Corrigendum Verification:
              <select
                value={localRules.corrigendumVerificationStatus}
                onChange={(e) =>
                  setLocalRules((prev) => ({
                    ...prev,
                    corrigendumVerificationStatus: e.target.value as
                      | 'VERIFICATION_PENDING'
                      | 'VERIFIED',
                  }))
                }
                style={{ width: '100%', padding: 7, marginTop: 4 }}
              >
                <option value="VERIFICATION_PENDING">VERIFICATION_PENDING</option>
                <option value="VERIFIED">VERIFIED (Official Notice Reviewed)</option>
              </select>
            </label>
          </div>

          <div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                onSaveRulesConfig(localRules);
                setBannerMsg({ kind: 'info', text: 'Saved local rules configuration.' });
              }}
            >
              <Save size={15} /> Save Rules Configuration
            </button>
          </div>
        </div>
      )}

      {/* TAB 5: BACKUPS & PUBLISHING */}
      {tab === 'backup' && (
        <div className="stack">
          <div className="grid-2">
            <div className="card stack">
              <h3 style={{ margin: 0, display: 'flex', gap: 6, alignItems: 'center' }}>
                <FileJson size={18} /> Student Progress Backup & Restore
              </h3>
              <p className="muted" style={{ margin: 0, fontSize: '0.84rem' }}>
                Students can export or restore their profile, bookmarks ({bookmarks.length}),
                mistakes, and test history ({attempts.length}) safely across browsers/phones.
              </p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={async () => {
                    const data = await exportStudentBackup();
                    downloadJson('bpsc-tre4-student-backup.json', data);
                  }}
                >
                  <Download size={14} /> Export Full Student Backup
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() =>
                    downloadJson('bpsc-tre4-bookmarks.json', {
                      app: 'BPSC TRE-4 English Prep',
                      exportedAt: new Date().toISOString(),
                      bookmarks,
                    })
                  }
                >
                  <Download size={14} /> Export Bookmarks
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() =>
                    downloadJson('bpsc-tre4-history.json', {
                      app: 'BPSC TRE-4 English Prep',
                      exportedAt: new Date().toISOString(),
                      attempts,
                    })
                  }
                >
                  <Download size={14} /> Export History
                </button>
              </div>
              <label style={{ fontSize: '0.84rem', fontWeight: 600 }}>
                Restore Student Backup JSON (validated before overwrite):
                <div style={{ marginTop: 6 }}>
                  <input
                    type="file"
                    accept="application/json,.json"
                    onChange={handleStudentRestoreUpload}
                  />
                </div>
              </label>
            </div>

            <div className="card stack">
              <h3 style={{ margin: 0, display: 'flex', gap: 6, alignItems: 'center' }}>
                <ShieldCheck size={18} /> Admin Bank Export & Import
              </h3>
              <p className="muted" style={{ margin: 0, fontSize: '0.84rem' }}>
                Export all local verified answer keys, booklet mappings, rules overrides, and custom
                questions for maintainer review or repository publishing.
              </p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={async () => {
                    const data = await exportAdminBankBackup();
                    downloadJson('bpsc-tre4-admin-bank-export.json', data);
                  }}
                >
                  <Download size={14} /> Export Admin Bank JSON
                </button>
              </div>
              <label style={{ fontSize: '0.84rem', fontWeight: 600 }}>
                Import Admin Bank JSON:
                <div style={{ marginTop: 6, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Upload size={15} />
                  <input
                    type="file"
                    accept="application/json,.json"
                    onChange={handleAdminImportUpload}
                  />
                </div>
              </label>
            </div>
          </div>

          <div className="card stack">
            <h3 style={{ margin: 0, display: 'flex', gap: 6, alignItems: 'center' }}>
              <FolderGit2 size={18} /> How to Publish Approved Updates to All Students (Zero-Cost
              GitHub Workflow)
            </h3>
            <ol style={{ margin: 0, paddingLeft: 20, fontSize: '0.86rem' }}>
              <li>
                Verify official answer keys, approve draft starter sets, or assign booklet classes
                above and click <strong>Export Admin Bank JSON</strong>.
              </li>
              <li>
                Update <code>src/data/pyqQuestions.json</code>,{' '}
                <code>src/data/starterPracticeQuestions.json</code>,{' '}
                <code>src/data/pyqBooklets.json</code>, or <code>src/data/examRulesConfig.json</code>{' '}
                in your GitHub repository with the verified values.
              </li>
              <li>
                Run <code>npm run build</code> locally to verify TypeScript and question-bank JSON
                checks, commit, and push to GitHub (GitHub Pages / Cloudflare Pages auto-deploys for
                ₹0).
              </li>
              <li>
                Students receive the newly published verified sets automatically on the next app
                update without needing any backend database.
              </li>
            </ol>
          </div>
        </div>
      )}
    </div>
  );
}
