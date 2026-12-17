import {
  AlertTriangle,
  BookMarked,
  ChevronDown,
  ChevronUp,
  Search,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import type {
  CategoryGroup,
  DifficultyLevel,
  OptionKey,
  QuestionRecord,
  QuestionType,
  VerificationStatus,
} from '../types/exam';

interface QuestionBankViewProps {
  questions: QuestionRecord[];
  bookmarks: string[];
  mistakes: string[];
  onToggleBookmark: (questionId: string) => void;
  onToggleMistake: (questionId: string) => void;
}

const PAGE_SIZE = 20;

export function QuestionBankView({
  questions,
  bookmarks,
  mistakes,
  onToggleBookmark,
  onToggleMistake,
}: QuestionBankViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | CategoryGroup>('ALL');
  const [topicFilter, setTopicFilter] = useState<string>('ALL');
  const [subtopicFilter, setSubtopicFilter] = useState<string>('ALL');
  const [typeFilter, setTypeFilter] = useState<'ALL' | QuestionType>('ALL');
  const [yearFilter, setYearFilter] = useState<string>('ALL');
  const [diffFilter, setDiffFilter] = useState<'ALL' | DifficultyLevel>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | VerificationStatus>('ALL');
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [page, setPage] = useState(1);

  const uniqueTopics = useMemo(
    () => Array.from(new Set(questions.map((q) => q.topic))).sort(),
    [questions],
  );

  const uniqueSubtopics = useMemo(() => {
    const src =
      topicFilter === 'ALL' ? questions : questions.filter((q) => q.topic === topicFilter);
    return Array.from(new Set(src.map((q) => q.subtopic).filter(Boolean))).sort();
  }, [questions, topicFilter]);

  const uniqueYears = useMemo(
    () =>
      Array.from(
        new Set(questions.map((q) => q.examYear).filter((y): y is number => typeof y === 'number')),
      ).sort((a, b) => b - a),
    [questions],
  );

  const filtered = useMemo(() => {
    const qLower = searchQuery.trim().toLowerCase();
    return questions.filter((q) => {
      if (categoryFilter !== 'ALL' && q.categoryGroup !== categoryFilter) return false;
      if (topicFilter !== 'ALL' && q.topic !== topicFilter) return false;
      if (subtopicFilter !== 'ALL' && q.subtopic !== subtopicFilter) return false;
      if (typeFilter !== 'ALL' && q.questionType !== typeFilter) return false;
      if (yearFilter !== 'ALL' && String(q.examYear ?? '') !== yearFilter) return false;
      if (diffFilter !== 'ALL' && q.difficulty !== diffFilter) return false;
      if (statusFilter !== 'ALL' && q.verificationStatus !== statusFilter) return false;
      if (qLower) {
        const hay = `${q.id} ${q.question} ${q.passageText ?? ''} ${q.topic} ${q.subtopic} ${q.sourceDocument} ${Object.values(q.options).join(' ')}`.toLowerCase();
        if (!hay.includes(qLower)) return false;
      }
      return true;
    });
  }, [
    questions,
    searchQuery,
    categoryFilter,
    topicFilter,
    subtopicFilter,
    typeFilter,
    yearFilter,
    diffFilter,
    statusFilter,
  ]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const clearFilters = () => {
    setSearchQuery('');
    setCategoryFilter('ALL');
    setTopicFilter('ALL');
    setSubtopicFilter('ALL');
    setTypeFilter('ALL');
    setYearFilter('ALL');
    setDiffFilter('ALL');
    setStatusFilter('ALL');
    setPage(1);
  };

  return (
    <div className="stack">
      <div className="card">
        <h2 style={{ margin: '0 0 8px', fontSize: '1.15rem' }}>
          Searchable Question Bank ({filtered.length} matching / {questions.length} total)
        </h2>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
          <div style={{ flex: '1 1 260px', position: 'relative' }}>
            <Search
              size={16}
              style={{
                position: 'absolute',
                left: 10,
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--color-text-muted)',
              }}
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search question text, option, passage, topic, source, or ID..."
              style={{
                width: '100%',
                padding: '9px 12px 9px 34px',
                borderRadius: 8,
                border: '1px solid var(--color-border)',
                background: 'var(--color-bg)',
              }}
            />
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={clearFilters}>
            Reset Filters
          </button>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
            gap: 8,
          }}
        >
          <select
            aria-label="Filter by Class Category"
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value as 'ALL' | CategoryGroup);
              setPage(1);
            }}
            style={{ padding: 7, borderRadius: 6, border: '1px solid var(--color-border)' }}
          >
            <option value="ALL">All Categories</option>
            <option value="class-6-8">Class 6–8</option>
            <option value="class-9-10">Class 9–10</option>
            <option value="PENDING_CLASS_VERIFICATION">Pending Class PYQs</option>
          </select>

          <select
            aria-label="Filter by Topic"
            value={topicFilter}
            onChange={(e) => {
              setTopicFilter(e.target.value);
              setSubtopicFilter('ALL');
              setPage(1);
            }}
            style={{ padding: 7, borderRadius: 6, border: '1px solid var(--color-border)' }}
          >
            <option value="ALL">All Topics</option>
            {uniqueTopics.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by Subtopic"
            value={subtopicFilter}
            onChange={(e) => {
              setSubtopicFilter(e.target.value);
              setPage(1);
            }}
            style={{ padding: 7, borderRadius: 6, border: '1px solid var(--color-border)' }}
          >
            <option value="ALL">All Subtopics</option>
            {uniqueSubtopics.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by Question Type"
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value as 'ALL' | QuestionType);
              setPage(1);
            }}
            style={{ padding: 7, borderRadius: 6, border: '1px solid var(--color-border)' }}
          >
            <option value="ALL">All Provenance Types</option>
            <option value="ORIGINAL_PYQ">Original PYQ</option>
            <option value="PYQ_BASED_PRACTICE">PYQ-Based Practice</option>
            <option value="SYLLABUS_BASED_PRACTICE">Syllabus-Based Practice</option>
          </select>

          <select
            aria-label="Filter by Exam Year"
            value={yearFilter}
            onChange={(e) => {
              setYearFilter(e.target.value);
              setPage(1);
            }}
            style={{ padding: 7, borderRadius: 6, border: '1px solid var(--color-border)' }}
          >
            <option value="ALL">All Years</option>
            {uniqueYears.map((y) => (
              <option key={y} value={String(y)}>
                {y}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by Difficulty"
            value={diffFilter}
            onChange={(e) => {
              setDiffFilter(e.target.value as 'ALL' | DifficultyLevel);
              setPage(1);
            }}
            style={{ padding: 7, borderRadius: 6, border: '1px solid var(--color-border)' }}
          >
            <option value="ALL">All Difficulties</option>
            <option value="easy">Easy</option>
            <option value="moderate">Moderate</option>
            <option value="hard">Hard</option>
          </select>

          <select
            aria-label="Filter by Verification Status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as 'ALL' | VerificationStatus);
              setPage(1);
            }}
            style={{ padding: 7, borderRadius: 6, border: '1px solid var(--color-border)' }}
          >
            <option value="ALL">All Verification States</option>
            <option value="VERIFIED">Verified</option>
            <option value="UNVERIFIED_KEY_MISSING">Unverified Key Missing</option>
            <option value="DRAFT_PENDING_APPROVAL">Draft Pending Approval</option>
          </select>
        </div>
      </div>

      {pageItems.length === 0 ? (
        <div className="empty-state">
          <h3 style={{ margin: '0 0 4px' }}>No Matching Questions</h3>
          <p className="muted" style={{ margin: 0 }}>
            Try widening one of your filters or clearing the search term.
          </p>
        </div>
      ) : (
        <div className="stack" style={{ gap: 12 }}>
          {pageItems.map((q) => {
            const isBookmarked = bookmarks.includes(q.id);
            const isMistake = mistakes.includes(q.id);
            const isOpen = Boolean(revealedIds[q.id]);

            return (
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
                    <span
                      className={`badge ${
                        q.verificationStatus === 'VERIFIED' ? 'badge-success' : 'badge-warning'
                      }`}
                    >
                      {q.provenanceLabel}
                    </span>
                    <span className="badge badge-neutral">{q.difficulty}</span>
                    {q.examYear && <span className="badge badge-neutral">{q.examYear}</span>}
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      className={`btn btn-sm ${isBookmarked ? 'btn-primary' : 'btn-secondary'}`}
                      onClick={() => onToggleBookmark(q.id)}
                    >
                      <BookMarked size={13} /> {isBookmarked ? 'Saved' : 'Bookmark'}
                    </button>
                    <button
                      type="button"
                      className={`btn btn-sm ${isMistake ? 'btn-danger' : 'btn-secondary'}`}
                      onClick={() => onToggleMistake(q.id)}
                    >
                      <AlertTriangle size={13} /> {isMistake ? 'Mistake' : '+ Mistake'}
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

                <div style={{ fontWeight: 500, marginBottom: 8, whiteSpace: 'pre-wrap' }}>
                  {q.question}
                </div>

                <div className="stack" style={{ gap: 4, fontSize: '0.88rem', marginBottom: 8 }}>
                  {(['A', 'B', 'C', 'D', 'E'] as OptionKey[]).map((key) => (
                    <div key={key} style={{ padding: '4px 8px', background: 'var(--color-bg)', borderRadius: 6 }}>
                      <strong>({key})</strong> {q.options[key]}
                    </div>
                  ))}
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: 8,
                    fontSize: '0.8rem',
                  }}
                >
                  <span className="muted">
                    {q.id} • {q.sourceDocument}
                    {q.sourcePage ? ` p.${q.sourcePage}` : ''}
                    {q.originalQuestionNumber ? ` • Q.${q.originalQuestionNumber}` : ''}
                  </span>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() =>
                      setRevealedIds((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                    }
                  >
                    {isOpen ? (
                      <>
                        <ChevronUp size={14} /> Hide Details
                      </>
                    ) : (
                      <>
                        <ChevronDown size={14} /> View Verification & Explanation
                      </>
                    )}
                  </button>
                </div>

                {isOpen && (
                  <div
                    style={{
                      marginTop: 10,
                      padding: 10,
                      borderRadius: 6,
                      background: 'var(--color-bg)',
                      border: '1px solid var(--color-border)',
                      fontSize: '0.86rem',
                    }}
                  >
                    {q.verificationStatus === 'VERIFIED' && q.verifiedAnswer ? (
                      <div>
                        <strong>Verified Answer:</strong> ({q.verifiedAnswer})
                      </div>
                    ) : (
                      <div style={{ color: 'var(--color-warning)', fontWeight: 600 }}>
                        Status: {q.verificationStatus} — No scored official answer key attached yet.
                      </div>
                    )}
                    <div style={{ marginTop: 4 }}>
                      <strong>Explanation:</strong>{' '}
                      {q.explanation || 'Pending official key or local Admin annotation.'}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div
          className="card"
          style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
        >
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Previous
          </button>
          <span className="muted" style={{ fontSize: '0.85rem' }}>
            Page {safePage} of {totalPages}
          </span>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
