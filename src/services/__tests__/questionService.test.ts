import { describe, expect, it } from 'vitest';
import type { QuestionRecord } from '../../types/exam';
import {
  buildCatalogTests,
  getBookletsWithAssignments,
  getMergedQuestions,
  selectNonRepeatingDailyQuestions,
} from '../questionService';

describe('Stage 4: Question Bank & Category Isolation', () => {
  it('loads all 432 original PYQs into PENDING_CLASS_VERIFICATION with scored exclusion', () => {
    const booklets = getBookletsWithAssignments({});
    const questions = getMergedQuestions({}, [], {});

    expect(booklets).toHaveLength(5);
    expect(booklets.every((b) => b.classMappingStatus === 'PENDING_CLASS_VERIFICATION')).toBe(true);

    const pyqs = questions.filter((q) => q.questionType === 'ORIGINAL_PYQ');
    expect(pyqs).toHaveLength(432);
    expect(pyqs.every((q) => q.categoryGroup === 'PENDING_CLASS_VERIFICATION')).toBe(true);
    expect(pyqs.every((q) => q.verifiedAnswer === null)).toBe(true);
    expect(pyqs.every((q) => q.includeInScoredResults === false)).toBe(true);
    expect(pyqs.every((q) => q.optionMode === 'legacy-5-option-de')).toBe(true);
  });

  it('verifies all 20 starter practice questions while blocking unverified/draft items from scoring and isolating 6-8 from 9-10', () => {
    const unverifiedCustom: QuestionRecord = {
      id: 'test-unverified-blocked',
      categoryGroup: 'class-6-8',
      verifiedClassCategory: 'class-6-8',
      paperPart: 'Part-III',
      subject: 'English',
      unit: 'Grammar',
      topic: 'Grammar',
      subtopic: 'Guard Check',
      question: 'Unverified test guard question?',
      options: { A: '1', B: '2', C: '3', D: '4', E: 'Do not want to answer' },
      optionMode: 'tre4-skip-e',
      verifiedAnswer: null,
      explanation: '',
      difficulty: 'easy',
      questionType: 'SYLLABUS_BASED_PRACTICE',
      provenanceLabel: 'SYLLABUS-BASED PRACTICE',
      sourceDocument: 'Test',
      verificationStatus: 'DRAFT_PENDING_APPROVAL',
      includeInScoredResults: true, // should be forced false by getMergedQuestions
    };

    const questions = getMergedQuestions({}, [unverifiedCustom], {});
    const blocked = questions.find((q) => q.id === 'test-unverified-blocked');
    expect(blocked?.includeInScoredResults).toBe(false);

    const verifiedStarter = questions.filter(
      (q) =>
        q.questionType !== 'ORIGINAL_PYQ' &&
        q.id !== 'test-unverified-blocked',
    );
    expect(verifiedStarter).toHaveLength(20);
    expect(verifiedStarter.every((q) => q.verificationStatus === 'VERIFIED')).toBe(true);
    expect(verifiedStarter.every((q) => q.verifiedAnswer !== null)).toBe(true);
    expect(verifiedStarter.every((q) => q.includeInScoredResults === true)).toBe(true);

    const c68Ids = new Set(questions.filter((q) => q.categoryGroup === 'class-6-8').map((q) => q.id));
    const c910Ids = new Set(
      questions.filter((q) => q.categoryGroup === 'class-9-10').map((q) => q.id),
    );
    for (const id of c68Ids) {
      expect(c910Ids.has(id)).toBe(false);
    }

    const booklets = getBookletsWithAssignments({});
    const tests = buildCatalogTests(questions, booklets);
    expect(tests.some((t) => t.engineMode === 'ORIGINAL_PYQ')).toBe(true);
    expect(tests.some((t) => t.engineMode === 'TRE4_OFFICIAL')).toBe(true);
  });

  it('selects non-repeating daily practice questions when unseen items remain', () => {
    const questions = getMergedQuestions({}, [], {});
    const pool = questions.filter((q) => q.categoryGroup === 'class-6-8');
    const seen = pool.slice(0, 5).map((q) => q.id);
    const { selected } = selectNonRepeatingDailyQuestions(pool, seen, 5);
    expect(selected.every((q) => !seen.includes(q.id))).toBe(true);
  });

  it('reconciles 432 PYQs by Part-I/II/III accurately and separates 80-Q English Mocks from 150-Q Complete Simulators', () => {
    const booklets = getBookletsWithAssignments({});
    const questions = getMergedQuestions({}, [], {});
    const pyqs = questions.filter((q) => q.questionType === 'ORIGINAL_PYQ');

    expect(pyqs.filter((q) => q.paperPart === 'Part-I')).toHaveLength(32);
    expect(pyqs.filter((q) => q.paperPart === 'Part-II')).toHaveLength(80);
    expect(pyqs.filter((q) => q.paperPart === 'Part-III')).toHaveLength(320);

    const tests = buildCatalogTests(questions, booklets);
    const qMap = new Map(questions.map((q) => [q.id, q]));

    for (const cat of ['class-6-8', 'class-9-10'] as const) {
      const engFullMock = tests.find(
        (t) => t.categoryGroup === cat && t.testKind === 'ENGLISH_FULL_MOCK',
      );
      expect(engFullMock).toBeDefined();
      expect(engFullMock?.targetQuestionCount).toBe(80);
      expect(engFullMock?.durationMinutes).toBe(80);
      expect(engFullMock?.contentPending).toBe(true);
      expect(engFullMock?.verifiedAvailableCount).toBe(9);
      expect(engFullMock?.questionIds).toHaveLength(0);
      expect(engFullMock?.subjectScope).toBe('ENGLISH_SUBJECT_ONLY');

      for (const preset of [10, 20, 40]) {
        const pt = tests.find((t) => t.id === `${cat}-english-practice-${preset}`);
        expect(pt).toBeDefined();
        expect(pt?.targetQuestionCount).toBe(preset);
        expect(pt?.questionIds.every((id) => qMap.get(id)?.paperPart === 'Part-III')).toBe(true);
      }

      const sim = tests.find(
        (t) => t.categoryGroup === cat && t.testKind === 'COMPLETE_TRE4_SIMULATOR',
      );
      expect(sim).toBeDefined();
      expect(sim?.targetQuestionCount).toBe(150);
      expect(sim?.durationMinutes).toBe(150);
      expect(sim?.partBreakdownTarget).toEqual({ partI: 30, partII: 40, partIII: 80 });
      expect(sim?.contentPending).toBe(true);
    }
  });

  it('unlocks 80-Q English Full Mock for Class 6-8 ONLY when 80 verified Part-III questions exist while keeping Class 9-10 locked', () => {
    const booklets = getBookletsWithAssignments({});
    const custom80 = Array.from({ length: 80 }, (_, idx) => ({
      id: `verified-68-eng-${idx + 1}`,
      categoryGroup: 'class-6-8' as const,
      verifiedClassCategory: 'class-6-8' as const,
      paperPart: 'Part-III' as const,
      subject: 'English Subject',
      unit: 'Test Unit',
      topic: 'Grammar',
      subtopic: 'Verified Item',
      question: `Verified Q ${idx + 1}`,
      options: { A: 'Opt A', B: 'Opt B', C: 'Opt C', D: 'Opt D', E: 'Do not want to answer' },
      optionMode: 'tre4-skip-e' as const,
      verifiedAnswer: 'A' as const,
      explanation: 'Verified',
      difficulty: 'moderate' as const,
      questionType: 'SYLLABUS_BASED_PRACTICE' as const,
      provenanceLabel: 'SYLLABUS-BASED PRACTICE' as const,
      sourceDocument: 'Verified Test Fixture',
      verificationStatus: 'VERIFIED' as const,
      includeInScoredResults: true,
    }));

    const merged = getMergedQuestions({}, custom80, {});
    const tests = buildCatalogTests(merged, booklets);

    const c68Mock = tests.find((t) => t.id === 'class-6-8-english-full-mock-80');
    const c910Mock = tests.find((t) => t.id === 'class-9-10-english-full-mock-80');

    expect(c68Mock?.contentPending).toBe(false);
    expect(c68Mock?.verifiedAvailableCount).toBe(89);
    expect(c68Mock?.questionIds).toHaveLength(80);

    expect(c910Mock?.contentPending).toBe(true);
    expect(c910Mock?.verifiedAvailableCount).toBe(9);
    expect(c910Mock?.questionIds).toHaveLength(0);
  });
});
