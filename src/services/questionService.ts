import pyqBookletsRaw from '../data/pyqBooklets.json';
import pyqQuestionsRaw from '../data/pyqQuestions.json';
import starterPracticeRaw from '../data/starterPracticeQuestions.json';
import type {
  CategoryGroup,
  LocalQuestionOverride,
  PyqBookletMeta,
  QuestionRecord,
  TestAttempt,
  TestDefinition,
  VerifiedClassCategory,
} from '../types/exam';

export function getBookletsWithAssignments(
  assignments: Record<string, VerifiedClassCategory | null>,
): PyqBookletMeta[] {
  const base = pyqBookletsRaw as PyqBookletMeta[];
  return base.map((b) => {
    const assigned = assignments[b.code];
    if (assigned === 'class-6-8' || assigned === 'class-9-10') {
      return {
        ...b,
        classMappingStatus: 'VERIFIED_LOCAL',
        assignedClassCategory: assigned,
      };
    }
    return b;
  });
}

export function getMergedQuestions(
  overrides: Record<string, LocalQuestionOverride>,
  customQuestions: QuestionRecord[],
  bookletAssignments: Record<string, VerifiedClassCategory | null>,
): QuestionRecord[] {
  const basePyqs = pyqQuestionsRaw as QuestionRecord[];
  const baseDrafts = starterPracticeRaw as QuestionRecord[];

  const allBase = [...basePyqs, ...baseDrafts].map((q) => {
    const copy: QuestionRecord = { ...q };

    // Apply booklet-level class assignment if locally verified in Admin Manager
    if (q.questionType === 'ORIGINAL_PYQ') {
      const matchedBookletCode = Object.keys(bookletAssignments).find((code) =>
        q.sourceDocument.includes(code),
      );
      if (matchedBookletCode && bookletAssignments[matchedBookletCode]) {
        const assignedCat = bookletAssignments[matchedBookletCode]!;
        copy.categoryGroup = assignedCat;
        copy.verifiedClassCategory = assignedCat;
      }
    }

    const ov = overrides[q.id];
    if (ov) {
      if (ov.verifiedAnswer !== undefined) copy.verifiedAnswer = ov.verifiedAnswer;
      if (ov.verificationStatus !== undefined) copy.verificationStatus = ov.verificationStatus;
      if (ov.includeInScoredResults !== undefined)
        copy.includeInScoredResults = ov.includeInScoredResults;
      if (ov.approvedByLocalAdmin !== undefined) copy.approvedByLocalAdmin = ov.approvedByLocalAdmin;
      if (ov.provenanceLabel !== undefined) copy.provenanceLabel = ov.provenanceLabel;
      if (ov.categoryGroup !== undefined) copy.categoryGroup = ov.categoryGroup;
      if (ov.verifiedClassCategory !== undefined)
        copy.verifiedClassCategory = ov.verifiedClassCategory;
      if (ov.explanation !== undefined) copy.explanation = ov.explanation;
    }

    // Strict guard: never allow scored results if verificationStatus !== 'VERIFIED' or verifiedAnswer is null
    if (copy.verificationStatus !== 'VERIFIED' || copy.verifiedAnswer === null) {
      copy.includeInScoredResults = false;
    }

    return copy;
  });

  // Merge custom questions (override by id if matching)
  const map = new Map<string, QuestionRecord>();
  for (const q of allBase) map.set(q.id, q);
  for (const cq of customQuestions) {
    const safeCustom = { ...cq };
    if (safeCustom.verificationStatus !== 'VERIFIED' || safeCustom.verifiedAnswer === null) {
      safeCustom.includeInScoredResults = false;
    }
    map.set(safeCustom.id, safeCustom);
  }

  return Array.from(map.values());
}

function sortVerifiedFirst(list: QuestionRecord[]): QuestionRecord[] {
  return [...list].sort((a, b) => {
    const aVer = a.verificationStatus === 'VERIFIED' && a.verifiedAnswer !== null ? 0 : 1;
    const bVer = b.verificationStatus === 'VERIFIED' && b.verifiedAnswer !== null ? 0 : 1;
    return aVer - bVer;
  });
}

export function buildCatalogTests(
  questions: QuestionRecord[],
  booklets: PyqBookletMeta[],
): TestDefinition[] {
  const tests: TestDefinition[] = [];

  // 1. Original PYQ Paper Tests (Historical Engine — Kept Strictly Separate)
  for (const bk of booklets) {
    const bkQuestions = questions.filter(
      (q) => q.questionType === 'ORIGINAL_PYQ' && q.sourceDocument.includes(bk.code),
    );
    if (bkQuestions.length > 0) {
      const targetGroup: CategoryGroup = bk.assignedClassCategory ?? 'PENDING_CLASS_VERIFICATION';
      const verifiedCount = bkQuestions.filter(
        (q) => q.verificationStatus === 'VERIFIED' && q.verifiedAnswer !== null,
      ).length;
      tests.push({
        id: `pyq-paper-${bk.code.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
        title: `${bk.examCycle} (${bk.examYear}) — ${bk.code} (Series ${bk.series})`,
        subtitle: `Original English Questions (${bkQuestions.length} Qs) • ${bk.classMappingStatus === 'VERIFIED_LOCAL' ? `Assigned: ${bk.assignedClassCategory}` : 'PENDING CLASS VERIFICATION'}`,
        categoryGroup: targetGroup,
        engineMode: 'ORIGINAL_PYQ',
        historicalPresetKey: bk.historicalPresetKey,
        testKind: 'ORIGINAL_PYQ_PAPER',
        subjectScope: 'HISTORICAL_PYQ',
        targetQuestionCount: bkQuestions.length,
        verifiedAvailableCount: verifiedCount,
        contentPending: verifiedCount < bkQuestions.length,
        durationMinutes: bk.code === '17/MV/M-2023-07' ? 80 : 90,
        questionIds: bkQuestions.map((q) => q.id),
        bookletCode: bk.code,
      });
    }
  }

  // 2. Category-specific TRE-4 English Subject Tests (Part-III ONLY — Target: 80 Qs Full Mock)
  // Plus Optional Separate 150-Q Complete TRE-4 Simulator (30 Language + 40 GS + 80 English)
  const categories: VerifiedClassCategory[] = ['class-6-8', 'class-9-10'];
  for (const cat of categories) {
    const label = cat === 'class-6-8' ? 'Class 6–8' : 'Class 9–10';
    const catQuestions = questions.filter((q) => q.categoryGroup === cat);

    // Strictly English Subject (Part-III) only — never mix 30 Language or 40 GS
    const englishSubjectPool = sortVerifiedFirst(
      catQuestions.filter((q) => q.paperPart === 'Part-III'),
    );
    const verifiedEnglishPool = englishSubjectPool.filter(
      (q) =>
        q.verificationStatus === 'VERIFIED' &&
        q.verifiedAnswer !== null &&
        q.includeInScoredResults,
    );
    const verifiedEnglishCount = verifiedEnglishPool.length;
    const is80MockReady = verifiedEnglishCount >= 80;

    // 2A. English Subject Full Mock Test — Strictly locked until 80 eligible verified English Qs exist
    const fullMockIds = is80MockReady ? verifiedEnglishPool.slice(0, 80).map((q) => q.id) : [];
    tests.push({
      id: `${cat}-english-full-mock-80`,
      title: `${label} — English Subject Full Mock Test (80 Qs)`,
      subtitle: is80MockReady
        ? '80 Eligible Verified English Subject (Part-III) Questions • 80 min'
        : `CONTENT PENDING • ${verifiedEnglishCount}/80 Verified English Subject Qs (${englishSubjectPool.length} Draft/Unverified in Bank) • Locked until 80 verified questions exist`,
      categoryGroup: cat,
      engineMode: 'TRE4_OFFICIAL',
      testKind: 'ENGLISH_FULL_MOCK',
      subjectScope: 'ENGLISH_SUBJECT_ONLY',
      targetQuestionCount: 80,
      verifiedAvailableCount: verifiedEnglishCount,
      contentPending: !is80MockReady,
      durationMinutes: 80,
      questionIds: fullMockIds,
    });

    // 2B. English Subject Practice Tests (10, 20, 40 Question Presets — Part-III Only)
    for (const presetCount of [10, 20, 40]) {
      const subsetIds = englishSubjectPool.slice(0, presetCount).map((q) => q.id);
      const isPending = verifiedEnglishCount < presetCount || subsetIds.length < presetCount;
      tests.push({
        id: `${cat}-english-practice-${presetCount}`,
        title: `${label} — English Subject Practice (${presetCount} Qs)`,
        subtitle: !isPending
          ? `${presetCount} Verified English Subject (Part-III) Questions • ${presetCount} min`
          : `CONTENT PENDING • ${verifiedEnglishCount}/${presetCount} Verified (${subsetIds.length}/${presetCount} Loaded) • English Subject Only`,
        categoryGroup: cat,
        engineMode: 'TRE4_OFFICIAL',
        testKind: 'ENGLISH_PRACTICE',
        subjectScope: 'ENGLISH_SUBJECT_ONLY',
        targetQuestionCount: presetCount,
        verifiedAvailableCount: verifiedEnglishCount,
        contentPending: isPending,
        durationMinutes: presetCount,
        questionIds: subsetIds,
      });
    }

    // 2C. PYQ-Based English Practice (Part-III English Subject Only)
    const pyqBasedEnglish = sortVerifiedFirst(
      englishSubjectPool.filter((q) => q.questionType === 'PYQ_BASED_PRACTICE'),
    );
    const verifiedPyqBased = pyqBasedEnglish.filter(
      (q) => q.verificationStatus === 'VERIFIED' && q.verifiedAnswer !== null,
    ).length;
    tests.push({
      id: `${cat}-pyq-based-english`,
      title: `${label} — PYQ-Based English Practice`,
      subtitle: `${pyqBasedEnglish.length} English Subject Qs (${verifiedPyqBased} Verified) • PYQ-BASED PRACTICE — NOT ORIGINAL PYQ`,
      categoryGroup: cat,
      engineMode: 'TRE4_OFFICIAL',
      testKind: 'PYQ_BASED_MOCK',
      subjectScope: 'ENGLISH_SUBJECT_ONLY',
      targetQuestionCount: Math.max(10, pyqBasedEnglish.length),
      verifiedAvailableCount: verifiedPyqBased,
      contentPending: verifiedPyqBased === 0,
      durationMinutes: Math.max(10, pyqBasedEnglish.length * 2),
      questionIds: pyqBasedEnglish.map((q) => q.id),
    });

    // 2D. Syllabus-Based English Practice (Part-III English Subject Only)
    const syllabusBasedEnglish = sortVerifiedFirst(
      englishSubjectPool.filter((q) => q.questionType === 'SYLLABUS_BASED_PRACTICE'),
    );
    const verifiedSyllabusBased = syllabusBasedEnglish.filter(
      (q) => q.verificationStatus === 'VERIFIED' && q.verifiedAnswer !== null,
    ).length;
    tests.push({
      id: `${cat}-syllabus-based-english`,
      title: `${label} — Syllabus-Based English Practice`,
      subtitle: `${syllabusBasedEnglish.length} English Subject Qs (${verifiedSyllabusBased} Verified) • SYLLABUS-BASED PRACTICE`,
      categoryGroup: cat,
      engineMode: 'TRE4_OFFICIAL',
      testKind: 'SYLLABUS_MOCK',
      subjectScope: 'ENGLISH_SUBJECT_ONLY',
      targetQuestionCount: Math.max(10, syllabusBasedEnglish.length),
      verifiedAvailableCount: verifiedSyllabusBased,
      contentPending: verifiedSyllabusBased === 0,
      durationMinutes: Math.max(10, syllabusBasedEnglish.length * 2),
      questionIds: syllabusBasedEnglish.map((q) => q.id),
    });

    // 2E. Topic-wise English Subject Tests (Part-III Only)
    const topics = Array.from(new Set(englishSubjectPool.map((q) => q.topic)));
    for (const topic of topics) {
      const topicQs = englishSubjectPool.filter((q) => q.topic === topic);
      if (topicQs.length >= 2) {
        const verifiedTopic = topicQs.filter(
          (q) => q.verificationStatus === 'VERIFIED' && q.verifiedAnswer !== null,
        ).length;
        tests.push({
          id: `${cat}-topic-${topic.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
          title: `${label} — ${topic}`,
          subtitle: `${topicQs.length} English Subject Qs (${verifiedTopic} Verified) • Topic-wise Practice`,
          categoryGroup: cat,
          engineMode: 'TRE4_OFFICIAL',
          testKind: 'TOPIC_TEST',
          subjectScope: 'ENGLISH_SUBJECT_ONLY',
          targetQuestionCount: topicQs.length,
          verifiedAvailableCount: verifiedTopic,
          contentPending: verifiedTopic < topicQs.length,
          durationMinutes: Math.max(5, topicQs.length * 2),
          questionIds: topicQs.map((q) => q.id),
        });
      }
    }

    // 3. OPTIONAL SEPARATE FEATURE: Complete TRE-4 Exam Simulator (150 Qs: 30 Language + 40 GS + 80 English)
    const partIPool = sortVerifiedFirst(
      catQuestions.filter((q) => q.paperPart === 'Part-I'),
    ).slice(0, 30);
    const partIIPool = sortVerifiedFirst(
      catQuestions.filter((q) => q.paperPart === 'Part-II'),
    ).slice(0, 40);
    const partIIIPool = englishSubjectPool.slice(0, 80);

    const p1Ver = partIPool.filter(
      (q) => q.verificationStatus === 'VERIFIED' && q.verifiedAnswer !== null,
    ).length;
    const p2Ver = partIIPool.filter(
      (q) => q.verificationStatus === 'VERIFIED' && q.verifiedAnswer !== null,
    ).length;
    const p3Ver = partIIIPool.filter(
      (q) => q.verificationStatus === 'VERIFIED' && q.verifiedAnswer !== null,
    ).length;

    const simIds = [...partIPool, ...partIIPool, ...partIIIPool].map((q) => q.id);
    const simVerifiedTotal = p1Ver + p2Ver + p3Ver;

    tests.push({
      id: `${cat}-complete-tre4-simulator-150`,
      title: `${label} — Complete TRE-4 Exam Simulator (150 Qs)`,
      subtitle: `Part-I (30 Language) + Part-II (40 GS) + Part-III (80 English) • 150 min • ${
        simVerifiedTotal >= 150
          ? 'All 150 Verified Qs Ready'
          : `CONTENT PENDING (${simVerifiedTotal}/150 Verified)`
      }`,
      categoryGroup: cat,
      engineMode: 'TRE4_OFFICIAL',
      testKind: 'COMPLETE_TRE4_SIMULATOR',
      subjectScope: 'COMPOSITE_TRE4_150',
      targetQuestionCount: 150,
      verifiedAvailableCount: simVerifiedTotal,
      contentPending: simVerifiedTotal < 150,
      partBreakdownTarget: { partI: 30, partII: 40, partIII: 80 },
      partAvailability: {
        partI: { verified: p1Ver, draft: partIPool.length - p1Ver },
        partII: { verified: p2Ver, draft: partIIPool.length - p2Ver },
        partIII: { verified: p3Ver, draft: partIIIPool.length - p3Ver },
      },
      durationMinutes: 150,
      questionIds: simIds,
    });
  }

  return tests;
}

export function selectNonRepeatingDailyQuestions(
  pool: QuestionRecord[],
  seenIds: string[],
  count: number,
): { selected: QuestionRecord[]; resetRequired: boolean } {
  const seenSet = new Set(seenIds);
  const unseen = pool.filter((q) => !seenSet.has(q.id));
  if (unseen.length >= count) {
    return { selected: unseen.slice(0, count), resetRequired: false };
  }
  const remainder = pool.filter((q) => seenSet.has(q.id)).slice(0, count - unseen.length);
  return { selected: [...unseen, ...remainder], resetRequired: true };
}

export function filterAttemptsByCategory(
  attempts: TestAttempt[],
  category: CategoryGroup,
): TestAttempt[] {
  return attempts.filter((a) => a.categoryGroup === category);
}
