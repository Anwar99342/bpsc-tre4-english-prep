import { describe, expect, it } from 'vitest';
import defaultRules from '../../data/examRulesConfig.json';
import type { ExamRulesConfig, QuestionRecord, QuestionResponseState, TestDefinition } from '../../types/exam';
import { scoreOriginalPyqAttempt, scoreTre4OfficialAttempt } from '../scoringEngine';

const rules = defaultRules as ExamRulesConfig;

function makeQuestion(overrides: Partial<QuestionRecord>): QuestionRecord {
  return {
    id: 'q1',
    categoryGroup: 'class-6-8',
    verifiedClassCategory: 'class-6-8',
    paperPart: 'Part-III',
    subject: 'English',
    unit: 'Grammar',
    topic: 'Articles',
    subtopic: 'Indefinite',
    question: 'Sample?',
    options: { A: 'a', B: 'an', C: 'the', D: 'none', E: 'Do not want to answer' },
    optionMode: 'tre4-skip-e',
    verifiedAnswer: 'B',
    explanation: '',
    difficulty: 'easy',
    questionType: 'SYLLABUS_BASED_PRACTICE',
    provenanceLabel: 'SYLLABUS-BASED PRACTICE',
    sourceDocument: 'Test',
    verificationStatus: 'VERIFIED',
    includeInScoredResults: true,
    ...overrides,
  };
}

describe('Stage 5: Separate TRE-4 & Original PYQ Scoring Engines', () => {
  it('excludes unverified questions from scored test results', () => {
    const qVerified = makeQuestion({ id: 'qv', verifiedAnswer: 'B' });
    const qUnverified = makeQuestion({
      id: 'qu',
      verifiedAnswer: null,
      verificationStatus: 'UNVERIFIED_KEY_MISSING',
      includeInScoredResults: false,
    });
    const test: TestDefinition = {
      id: 't1',
      title: 'Mixed Test',
      subtitle: '',
      categoryGroup: 'class-6-8',
      engineMode: 'TRE4_OFFICIAL',
      testKind: 'SYLLABUS_MOCK',
      durationMinutes: 10,
      questionIds: ['qv', 'qu'],
    };
    const responses: Record<string, QuestionResponseState> = {
      qv: { questionId: 'qv', selectedOption: 'B', visited: true, markedForReview: false, timeSpentSeconds: 5 },
      qu: { questionId: 'qu', selectedOption: 'A', visited: true, markedForReview: false, timeSpentSeconds: 5 },
    };

    const res = scoreTre4OfficialAttempt(test, [qVerified, qUnverified], responses, rules, {
      startedAt: '2026-12-17T00:00:00Z',
      submittedAt: '2026-12-17T00:01:00Z',
      autoSubmitted: false,
      timeTakenSeconds: 60,
    });

    expect(res.summary.scoredQuestions).toBe(1);
    expect(res.summary.unverifiedExcludedQuestions).toBe(1);
    expect(res.summary.totalScore).toBe(1);
    expect(res.summary.maxScoredMarks).toBe(1);
  });

  it('never applies global negative marking to Part-I while Part-I negative status is PENDING', () => {
    const qPart1Wrong = makeQuestion({ id: 'p1', paperPart: 'Part-I', verifiedAnswer: 'A' });
    const qPart3Wrong = makeQuestion({ id: 'p3w', paperPart: 'Part-III', verifiedAnswer: 'A' });
    const qPart3SkipE = makeQuestion({ id: 'p3e', paperPart: 'Part-III', verifiedAnswer: 'A' });
    const qPart3Blank = makeQuestion({ id: 'p3b', paperPart: 'Part-III', verifiedAnswer: 'A' });

    const test: TestDefinition = {
      id: 't2',
      title: 'TRE-4 Scoring Check',
      subtitle: '',
      categoryGroup: 'class-6-8',
      engineMode: 'TRE4_OFFICIAL',
      testKind: 'FULL_MOCK',
      durationMinutes: 150,
      questionIds: ['p1', 'p3w', 'p3e', 'p3b'],
    };
    const responses: Record<string, QuestionResponseState> = {
      p1: { questionId: 'p1', selectedOption: 'B', visited: true, markedForReview: false, timeSpentSeconds: 5 },
      p3w: { questionId: 'p3w', selectedOption: 'B', visited: true, markedForReview: false, timeSpentSeconds: 5 },
      p3e: { questionId: 'p3e', selectedOption: 'E', visited: true, markedForReview: false, timeSpentSeconds: 5 },
      p3b: { questionId: 'p3b', selectedOption: null, visited: true, markedForReview: false, timeSpentSeconds: 5 },
    };

    const res = scoreTre4OfficialAttempt(
      test,
      [qPart1Wrong, qPart3Wrong, qPart3SkipE, qPart3Blank],
      responses,
      rules,
      {
        startedAt: '2026-12-17T00:00:00Z',
        submittedAt: '2026-12-17T00:01:00Z',
        autoSubmitted: false,
        timeTakenSeconds: 60,
      },
    );

    const p1Breakdown = res.summary.partBreakdowns.find((b) => b.part === 'Part-I')!;
    const p3Breakdown = res.summary.partBreakdowns.find((b) => b.part === 'Part-III')!;

    expect(p1Breakdown.negativeMarkingApplied).toBe(false);
    expect(p1Breakdown.rawMarks).toBe(0); // no -1/3 deduction on Part-I!

    expect(p3Breakdown.negativeMarkingApplied).toBe(true);
    // p3w (-1/3) + p3e (0) + p3b (-1/3) = -0.67
    expect(p3Breakdown.rawMarks).toBe(-0.67);
  });

  it('uses historical 1/4 negative marking for TRE-1 PYQs without TRE-4 blank penalty', () => {
    const q1 = makeQuestion({
      id: 'pyq1',
      questionType: 'ORIGINAL_PYQ',
      optionMode: 'legacy-5-option-de',
      verifiedAnswer: 'A',
    });
    const q2 = makeQuestion({
      id: 'pyq2',
      questionType: 'ORIGINAL_PYQ',
      optionMode: 'legacy-5-option-de',
      verifiedAnswer: 'C',
    });
    const test: TestDefinition = {
      id: 't-pyq',
      title: 'TRE-1 Paper',
      subtitle: '',
      categoryGroup: 'PENDING_CLASS_VERIFICATION',
      engineMode: 'ORIGINAL_PYQ',
      historicalPresetKey: 'TRE-1-17MV',
      testKind: 'ORIGINAL_PYQ_PAPER',
      durationMinutes: 80,
      questionIds: ['pyq1', 'pyq2'],
    };
    const responses: Record<string, QuestionResponseState> = {
      pyq1: { questionId: 'pyq1', selectedOption: 'B', visited: true, markedForReview: false, timeSpentSeconds: 5 },
      pyq2: { questionId: 'pyq2', selectedOption: null, visited: true, markedForReview: false, timeSpentSeconds: 5 },
    };

    const res = scoreOriginalPyqAttempt(test, [q1, q2], responses, rules, {
      startedAt: '2026-12-17T00:00:00Z',
      submittedAt: '2026-12-17T00:01:00Z',
      autoSubmitted: false,
      timeTakenSeconds: 60,
    });
    expect(res.summary.totalScore).toBe(-0.25);
  });
});
