import { Flame, Play, RefreshCw, Shuffle, Sparkles, Zap } from 'lucide-react';
import { useMemo, useState } from 'react';
import { selectNonRepeatingDailyQuestions } from '../services/questionService';
import type {
  QuestionRecord,
  TestDefinition,
  VerifiedClassCategory,
} from '../types/exam';

interface DailyPracticeViewProps {
  allQuestions: QuestionRecord[];
  mistakes: string[];
  dailySeenIds: string[];
  onRecordDailySeen: (newIds: string[], resetFirst: boolean) => void;
  onStartDailyTest: (test: TestDefinition) => void;
}

export function DailyPracticeView({
  allQuestions,
  mistakes,
  dailySeenIds,
  onRecordDailySeen,
  onStartDailyTest,
}: DailyPracticeViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<VerifiedClassCategory>('class-6-8');

  const categoryPool = useMemo(() => {
    return allQuestions.filter(
      (q) =>
        q.categoryGroup === selectedCategory &&
        q.paperPart === 'Part-III' &&
        q.questionType !== 'ORIGINAL_PYQ',
    );
  }, [allQuestions, selectedCategory]);

  const grammarPool = useMemo(() => {
    return categoryPool.filter((q) =>
      /grammar|voice|narration|tense|clause|preposition|determiner|subject-verb|syntax|error/i.test(
        `${q.unit} ${q.topic} ${q.subtopic}`,
      ),
    );
  }, [categoryPool]);

  const vocabPool = useMemo(() => {
    return categoryPool.filter((q) =>
      /vocab|idiom|synonym|antonym|one-word|phrase|figurative/i.test(
        `${q.unit} ${q.topic} ${q.subtopic}`,
      ),
    );
  }, [categoryPool]);

  const mistakePool = useMemo(() => {
    const mSet = new Set(mistakes);
    return allQuestions.filter((q) => mSet.has(q.id));
  }, [allQuestions, mistakes]);

  const seenInCatCount = useMemo(() => {
    const seen = new Set(dailySeenIds);
    return categoryPool.filter((q) => seen.has(q.id)).length;
  }, [categoryPool, dailySeenIds]);

  const launchChallenge = (
    title: string,
    pool: QuestionRecord[],
    count: number,
    shuffle = false,
  ) => {
    const workingPool = shuffle
      ? [...pool].sort((a, b) => a.topic.localeCompare(b.topic) || a.id.localeCompare(b.id))
      : pool;
    const { selected, resetRequired } = selectNonRepeatingDailyQuestions(
      workingPool,
      dailySeenIds,
      Math.min(count, workingPool.length),
    );
    if (selected.length === 0) return;

    onRecordDailySeen(
      selected.map((q) => q.id),
      resetRequired,
    );

    onStartDailyTest({
      id: `daily-${Date.now()}`,
      title,
      subtitle: `${selected.length} Qs • Non-repeating Daily Practice (${
        selectedCategory === 'class-6-8' ? 'Class 6–8' : 'Class 9–10'
      })`,
      categoryGroup: selectedCategory,
      engineMode: 'TRE4_OFFICIAL',
      testKind: 'DAILY_QUIZ',
      durationMinutes: Math.max(5, selected.length * 2),
      questionIds: selected.map((q) => q.id),
    });
  };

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
            <h2 style={{ margin: '0 0 4px', fontSize: '1.15rem', display: 'flex', gap: 8, alignItems: 'center' }}>
              <Flame size={20} color="#ea580c" /> Daily English Practice Arena
            </h2>
            <p className="muted" style={{ margin: 0, fontSize: '0.86rem' }}>
              Classes remain completely separated. Questions seen recently are avoided automatically
              until the active pool cycles.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              type="button"
              className={`btn btn-sm ${
                selectedCategory === 'class-6-8' ? 'btn-primary' : 'btn-secondary'
              }`}
              onClick={() => setSelectedCategory('class-6-8')}
            >
              Class 6–8 Track
            </button>
            <button
              type="button"
              className={`btn btn-sm ${
                selectedCategory === 'class-9-10' ? 'btn-primary' : 'btn-secondary'
              }`}
              onClick={() => setSelectedCategory('class-9-10')}
            >
              Class 9–10 Track
            </button>
          </div>
        </div>

        <div className="kpi-grid" style={{ marginTop: 14 }}>
          <div className="kpi-box">
            <div className="kpi-value tabular-nums">{categoryPool.length}</div>
            <div className="kpi-label">Available Track Questions</div>
          </div>
          <div className="kpi-box">
            <div className="kpi-value tabular-nums">
              {seenInCatCount} / {categoryPool.length}
            </div>
            <div className="kpi-label">Cycle Coverage</div>
          </div>
          <div className="kpi-box">
            <div className="kpi-value tabular-nums">{mistakePool.length}</div>
            <div className="kpi-label">Saved Mistakes Ready</div>
          </div>
          <div className="kpi-box">
            <div className="kpi-value tabular-nums">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => onRecordDailySeen([], true)}
                disabled={dailySeenIds.length === 0}
              >
                <RefreshCw size={13} /> Reset Cycle
              </button>
            </div>
            <div className="kpi-label">Clear Seen History</div>
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="badge badge-info" style={{ marginBottom: 8 }}>
            Daily Quiz
          </div>
          <h3 style={{ margin: '0 0 6px' }}>Quick 10-Question Daily Quiz</h3>
          <p className="muted" style={{ fontSize: '0.86rem', marginBottom: 12 }}>
            Balanced practice from{' '}
            {selectedCategory === 'class-6-8' ? 'Class 6–8' : 'Class 9–10'} practice bank (cycles
            unseen items first).
          </p>
          <button
            type="button"
            className="btn btn-primary"
            disabled={categoryPool.length === 0}
            onClick={() =>
              launchChallenge(
                `Daily 10-Question Quiz (${selectedCategory === 'class-6-8' ? 'Class 6–8' : 'Class 9–10'})`,
                categoryPool,
                10,
              )
            }
          >
            <Play size={15} /> Start 10-Question Quiz
          </button>
        </div>

        <div className="card">
          <div className="badge badge-primary" style={{ marginBottom: 8 }}>
            Topic Rotation
          </div>
          <h3 style={{ margin: '0 0 6px' }}>Random Topic Sprint (5 Qs)</h3>
          <p className="muted" style={{ fontSize: '0.86rem', marginBottom: 12 }}>
            Mixes unseen topics across Grammar, Vocabulary, Comprehension, and Literature.
          </p>
          <button
            type="button"
            className="btn btn-primary"
            disabled={categoryPool.length === 0}
            onClick={() =>
              launchChallenge(
                `Random Topic Sprint (${selectedCategory === 'class-6-8' ? 'Class 6–8' : 'Class 9–10'})`,
                categoryPool,
                5,
                true,
              )
            }
          >
            <Shuffle size={15} /> Start Topic Sprint
          </button>
        </div>

        <div className="card">
          <div className="badge badge-success" style={{ marginBottom: 8 }}>
            Grammar Focus
          </div>
          <h3 style={{ margin: '0 0 6px' }}>Grammar Challenge</h3>
          <p className="muted" style={{ fontSize: '0.86rem', marginBottom: 12 }}>
            Targeted grammar drills ({grammarPool.length} question(s) in current track).
          </p>
          <button
            type="button"
            className="btn btn-secondary"
            disabled={grammarPool.length === 0}
            onClick={() =>
              launchChallenge(
                `Grammar Challenge (${selectedCategory === 'class-6-8' ? 'Class 6–8' : 'Class 9–10'})`,
                grammarPool,
                10,
              )
            }
          >
            <Zap size={15} /> Launch Grammar ({Math.min(10, grammarPool.length)} Qs)
          </button>
        </div>

        <div className="card">
          <div className="badge badge-warning" style={{ marginBottom: 8 }}>
            Lexicon & Errors
          </div>
          <h3 style={{ margin: '0 0 6px' }}>Vocabulary & Mistake Drills</h3>
          <p className="muted" style={{ fontSize: '0.86rem', marginBottom: 12 }}>
            Vocab items available: {vocabPool.length} • Mistakes recorded: {mistakePool.length}.
          </p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-secondary"
              disabled={vocabPool.length === 0}
              onClick={() =>
                launchChallenge(
                  `Vocabulary Challenge (${selectedCategory === 'class-6-8' ? 'Class 6–8' : 'Class 9–10'})`,
                  vocabPool,
                  10,
                )
              }
            >
              <Sparkles size={15} /> Vocab ({vocabPool.length})
            </button>
            <button
              type="button"
              className="btn btn-primary"
              disabled={mistakePool.length === 0}
              onClick={() => {
                onStartDailyTest({
                  id: `mistakes-daily-${Date.now()}`,
                  title: 'Previous Mistakes Revision Drill',
                  subtitle: `${mistakePool.length} saved mistake question(s)`,
                  categoryGroup: mistakePool[0].categoryGroup,
                  engineMode: 'TRE4_OFFICIAL',
                  testKind: 'DAILY_QUIZ',
                  durationMinutes: Math.max(5, mistakePool.length * 2),
                  questionIds: mistakePool.map((q) => q.id),
                });
              }}
            >
              <Play size={15} /> Practice Mistakes ({mistakePool.length})
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
