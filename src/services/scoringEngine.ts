import type {
  ExamRulesConfig,
  PaletteStatus,
  PaperPart,
  PartScoreBreakdown,
  QuestionRecord,
  QuestionResponseState,
  TestAttempt,
  TestDefinition,
  TopicPerformance,
} from '../types/exam';

export function getPaletteStatus(
  q: QuestionRecord,
  resp: QuestionResponseState | undefined,
  engineMode: TestDefinition['engineMode'],
): PaletteStatus {
  if (!resp || !resp.visited) return 'not-visited';

  const hasSelection = resp.selectedOption !== null;
  if (
    engineMode === 'TRE4_OFFICIAL' &&
    q.optionMode === 'tre4-skip-e' &&
    resp.selectedOption === 'E' &&
    !resp.markedForReview
  ) {
    return 'skipped-e';
  }
  if (resp.markedForReview && hasSelection) return 'answered-marked-review';
  if (resp.markedForReview && !hasSelection) return 'marked-review';
  if (hasSelection) return 'answered';
  return 'not-answered';
}

function isQuestionScored(q: QuestionRecord): boolean {
  return (
    q.verificationStatus === 'VERIFIED' &&
    q.verifiedAnswer !== null &&
    q.includeInScoredResults === true
  );
}

function computeTopicPerformance(
  questions: QuestionRecord[],
  responses: Record<string, QuestionResponseState>,
  engineMode: TestDefinition['engineMode'],
): {
  topicBreakdowns: TopicPerformance[];
  strongTopics: string[];
  weakTopics: string[];
} {
  const byTopic = new Map<
    string,
    { totalScored: number; correct: number; incorrect: number; skippedOrBlank: number }
  >();

  for (const q of questions) {
    if (!isQuestionScored(q)) continue;
    const entry = byTopic.get(q.topic) ?? {
      totalScored: 0,
      correct: 0,
      incorrect: 0,
      skippedOrBlank: 0,
    };
    entry.totalScored += 1;

    const sel = responses[q.id]?.selectedOption ?? null;
    if (sel === null || (engineMode === 'TRE4_OFFICIAL' && sel === 'E')) {
      entry.skippedOrBlank += 1;
    } else if (sel === q.verifiedAnswer) {
      entry.correct += 1;
    } else {
      entry.incorrect += 1;
    }
    byTopic.set(q.topic, entry);
  }

  const topicBreakdowns: TopicPerformance[] = Array.from(byTopic.entries()).map(([topic, d]) => {
    const attempted = d.correct + d.incorrect;
    const accuracyPercent = attempted > 0 ? Math.round((d.correct / attempted) * 100) : 0;
    return { topic, ...d, accuracyPercent };
  });

  const strongTopics = topicBreakdowns
    .filter((t) => t.correct + t.incorrect > 0 && t.accuracyPercent >= 70)
    .map((t) => t.topic);
  const weakTopics = topicBreakdowns
    .filter((t) => t.correct + t.incorrect > 0 && t.accuracyPercent < 50)
    .map((t) => t.topic);

  return { topicBreakdowns, strongTopics, weakTopics };
}

/**
 * Independent TRE-4 Official Mock Engine Scorer.
 * - Uses separate Part-I, Part-II, and Part-III configurations from ExamRulesConfig.
 * - Never auto-applies negative marking to Part-I when Part-I status is PENDING.
 * - Never includes unverified questions in scored totals.
 */
export function scoreTre4OfficialAttempt(
  test: TestDefinition,
  questions: QuestionRecord[],
  responses: Record<string, QuestionResponseState>,
  rulesConfig: ExamRulesConfig,
  meta: { startedAt: string; submittedAt: string; autoSubmitted: boolean; timeTakenSeconds: number },
): TestAttempt {
  const parts: PaperPart[] = ['Part-I', 'Part-II', 'Part-III'];
  const partBreakdowns: PartScoreBreakdown[] = [];

  let totalScored = 0;
  let totalUnverified = 0;
  let correctCount = 0;
  let incorrectCount = 0;
  let skippedViaECount = 0;
  let unselectedBlankCount = 0;

  for (const part of parts) {
    const partQs = questions.filter((q) => q.paperPart === part);
    if (partQs.length === 0) continue;

    const cfg =
      part === 'Part-I'
        ? rulesConfig.partScoring.partI
        : part === 'Part-II'
          ? rulesConfig.partScoring.partII
          : rulesConfig.partScoring.partIII;

    // Crucial Guard: Do NOT auto-apply global negative marking to Part-I while PENDING
    const negEnabled =
      part === 'Part-I'
        ? cfg.negativeMarkingStatus === 'CONFIRMED' || cfg.negativeMarkingStatus === 'USER_CONFIGURED'
        : cfg.negativeMarkingStatus === 'CONFIRMED' || cfg.negativeMarkingStatus === 'USER_CONFIGURED';

    const wrongPenalty = negEnabled && cfg.wrongAnswerPenalty !== null ? cfg.wrongAnswerPenalty : 0;
    const blankPenalty =
      negEnabled && cfg.unselectedBlankPenalty !== null ? cfg.unselectedBlankPenalty : 0;

    let pScored = 0;
    let pUnverified = 0;
    let pCorrect = 0;
    let pIncorrect = 0;
    let pSkippedE = 0;
    let pBlank = 0;
    let pMarks = 0;
    let pMaxMarks = 0;

    for (const q of partQs) {
      const sel = responses[q.id]?.selectedOption ?? null;

      if (!isQuestionScored(q)) {
        pUnverified += 1;
        totalUnverified += 1;
        continue;
      }

      pScored += 1;
      totalScored += 1;
      pMaxMarks += cfg.correctMark;

      if (sel === 'E') {
        pSkippedE += 1;
        skippedViaECount += 1;
        pMarks -= cfg.skipOptionPenalty;
      } else if (sel === null) {
        pBlank += 1;
        unselectedBlankCount += 1;
        pMarks -= blankPenalty;
      } else if (sel === q.verifiedAnswer) {
        pCorrect += 1;
        correctCount += 1;
        pMarks += cfg.correctMark;
      } else {
        pIncorrect += 1;
        incorrectCount += 1;
        pMarks -= wrongPenalty;
      }
    }

    partBreakdowns.push({
      part,
      totalQuestions: partQs.length,
      scoredQuestionCount: pScored,
      unverifiedQuestionCount: pUnverified,
      correctCount: pCorrect,
      incorrectCount: pIncorrect,
      skippedViaECount: pSkippedE,
      unselectedBlankCount: pBlank,
      rawMarks: Number(pMarks.toFixed(2)),
      maxScoredMarks: pMaxMarks,
      negativeMarkingApplied: negEnabled,
      negativeMarkingStatus: cfg.negativeMarkingStatus,
    });
  }

  const scoredParts = partBreakdowns.filter((b) => b.scoredQuestionCount > 0);
  const maxScoredMarks = scoredParts.reduce((acc, b) => acc + b.maxScoredMarks, 0);
  const totalScore =
    totalScored > 0
      ? Number(scoredParts.reduce((acc, b) => acc + b.rawMarks, 0).toFixed(2))
      : null;

  const meritParts = partBreakdowns.filter((b) => b.part === 'Part-II' || b.part === 'Part-III');
  const meritMaxMarks = meritParts.reduce((acc, b) => acc + b.maxScoredMarks, 0);
  const meritScorePartIIAndIII =
    meritMaxMarks > 0
      ? Number(meritParts.reduce((acc, b) => acc + b.rawMarks, 0).toFixed(2))
      : null;

  const partIBreakdown = partBreakdowns.find((b) => b.part === 'Part-I');
  const partIQualifyingPassed =
    partIBreakdown && partIBreakdown.scoredQuestionCount > 0 && partIBreakdown.maxScoredMarks > 0
      ? (partIBreakdown.rawMarks / partIBreakdown.maxScoredMarks) * 100 >=
        (rulesConfig.partScoring.partI.qualifyingPercent ?? 30)
      : null;

  const attemptedScored = correctCount + incorrectCount;
  const accuracyPercent =
    totalScored > 0 && attemptedScored > 0 ? Math.round((correctCount / attemptedScored) * 100) : null;

  const totalAttemptedInTest = questions.filter((q) => {
    const sel = responses[q.id]?.selectedOption ?? null;
    return sel !== null && sel !== 'E';
  }).length;
  const attemptPercent =
    questions.length > 0 ? Math.round((totalAttemptedInTest / questions.length) * 100) : 0;

  const { topicBreakdowns, strongTopics, weakTopics } = computeTopicPerformance(
    questions,
    responses,
    'TRE4_OFFICIAL',
  );

  return {
    id: `attempt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    testId: test.id,
    testTitle: test.title,
    categoryGroup: test.categoryGroup,
    engineMode: 'TRE4_OFFICIAL',
    testKind: test.testKind,
    startedAt: meta.startedAt,
    submittedAt: meta.submittedAt,
    autoSubmitted: meta.autoSubmitted,
    durationLimitSeconds: test.durationMinutes * 60,
    timeTakenSeconds: meta.timeTakenSeconds,
    responses,
    summary: {
      subjectScope: test.subjectScope ?? 'ENGLISH_SUBJECT_ONLY',
      targetQuestionCount: test.targetQuestionCount,
      totalQuestions: questions.length,
      scoredQuestions: totalScored,
      unverifiedExcludedQuestions: totalUnverified,
      correctCount,
      incorrectCount,
      skippedViaECount,
      unselectedBlankCount,
      totalScore,
      maxScoredMarks,
      meritScorePartIIAndIII,
      meritMaxMarks,
      accuracyPercent,
      attemptPercent,
      partIQualifyingPassed,
      partBreakdowns,
      topicBreakdowns,
      strongTopics,
      weakTopics,
      rulesSnapshotNote:
        test.subjectScope === 'ENGLISH_SUBJECT_ONLY'
          ? `TRE-4 English Subject Mode (${rulesConfig.authority}): +1 Correct, -1/3 Incorrect, -1/3 Unselected Blank, Option (E) Skip = 0 penalty.`
          : `TRE-4 Official Engine (${rulesConfig.authority}). Part-I Negative Marking: ${rulesConfig.partScoring.partI.negativeMarkingStatus}. Category Cutoff Denominator: ${rulesConfig.categoryQualifyingConfig.denominatorStatus}.`,
    },
  };
}

/**
 * Independent Original PYQ Test Engine Scorer.
 * - Preserves historical (A)-(E) options ((D) More than one / (E) None) and historical negative marking.
 * - Never mixes TRE-4 Option-(E)-skip or unselected-blank penalties.
 * - Excludes any unverified questions from scored totals.
 */
export function scoreOriginalPyqAttempt(
  test: TestDefinition,
  questions: QuestionRecord[],
  responses: Record<string, QuestionResponseState>,
  rulesConfig: ExamRulesConfig,
  meta: { startedAt: string; submittedAt: string; autoSubmitted: boolean; timeTakenSeconds: number },
): TestAttempt {
  const presetKey = test.historicalPresetKey ?? 'TRE-3-MIV-MAV';
  const preset = rulesConfig.historicalPyqPresets[presetKey] ?? {
    label: 'Historical PYQ Preset',
    optionsMode: 'legacy-5-option-de' as const,
    negativeMarking: 0,
    unselectedPenalty: 0,
  };

  let totalScored = 0;
  let totalUnverified = 0;
  let correctCount = 0;
  let incorrectCount = 0;
  let unattemptedCount = 0;
  let rawMarks = 0;

  const partMap = new Map<PaperPart, PartScoreBreakdown>();

  for (const q of questions) {
    const part = q.paperPart;
    const pb = partMap.get(part) ?? {
      part,
      totalQuestions: 0,
      scoredQuestionCount: 0,
      unverifiedQuestionCount: 0,
      correctCount: 0,
      incorrectCount: 0,
      skippedViaECount: 0,
      unselectedBlankCount: 0,
      rawMarks: 0,
      maxScoredMarks: 0,
      negativeMarkingApplied: preset.negativeMarking > 0,
      negativeMarkingStatus: `HISTORICAL_${presetKey}`,
    };
    pb.totalQuestions += 1;

    if (!isQuestionScored(q)) {
      pb.unverifiedQuestionCount += 1;
      totalUnverified += 1;
      partMap.set(part, pb);
      continue;
    }

    pb.scoredQuestionCount += 1;
    pb.maxScoredMarks += 1;
    totalScored += 1;

    const sel = responses[q.id]?.selectedOption ?? null;
    if (sel === null) {
      pb.unselectedBlankCount += 1;
      unattemptedCount += 1;
      pb.rawMarks -= preset.unselectedPenalty;
      rawMarks -= preset.unselectedPenalty;
    } else if (sel === q.verifiedAnswer) {
      pb.correctCount += 1;
      correctCount += 1;
      pb.rawMarks += 1;
      rawMarks += 1;
    } else {
      pb.incorrectCount += 1;
      incorrectCount += 1;
      pb.rawMarks -= preset.negativeMarking;
      rawMarks -= preset.negativeMarking;
    }

    partMap.set(part, pb);
  }

  const partBreakdowns = Array.from(partMap.values()).map((b) => ({
    ...b,
    rawMarks: Number(b.rawMarks.toFixed(2)),
  }));

  const attemptedScored = correctCount + incorrectCount;
  const accuracyPercent =
    totalScored > 0 && attemptedScored > 0 ? Math.round((correctCount / attemptedScored) * 100) : null;

  const totalSelectedInTest = questions.filter(
    (q) => (responses[q.id]?.selectedOption ?? null) !== null,
  ).length;
  const attemptPercent =
    questions.length > 0 ? Math.round((totalSelectedInTest / questions.length) * 100) : 0;

  const { topicBreakdowns, strongTopics, weakTopics } = computeTopicPerformance(
    questions,
    responses,
    'ORIGINAL_PYQ',
  );

  return {
    id: `attempt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    testId: test.id,
    testTitle: test.title,
    categoryGroup: test.categoryGroup,
    engineMode: 'ORIGINAL_PYQ',
    testKind: test.testKind,
    startedAt: meta.startedAt,
    submittedAt: meta.submittedAt,
    autoSubmitted: meta.autoSubmitted,
    durationLimitSeconds: test.durationMinutes * 60,
    timeTakenSeconds: meta.timeTakenSeconds,
    responses,
    summary: {
      subjectScope: test.subjectScope ?? 'HISTORICAL_PYQ',
      targetQuestionCount: test.targetQuestionCount,
      totalQuestions: questions.length,
      scoredQuestions: totalScored,
      unverifiedExcludedQuestions: totalUnverified,
      correctCount,
      incorrectCount,
      skippedViaECount: 0,
      unselectedBlankCount: unattemptedCount,
      totalScore: totalScored > 0 ? Number(rawMarks.toFixed(2)) : null,
      maxScoredMarks: totalScored,
      meritScorePartIIAndIII: null,
      meritMaxMarks: 0,
      accuracyPercent,
      attemptPercent,
      partIQualifyingPassed: null,
      partBreakdowns,
      topicBreakdowns,
      strongTopics,
      weakTopics,
      rulesSnapshotNote: `Original PYQ Engine (${preset.label}). Negative Marking: -${preset.negativeMarking}. Unverified questions excluded from score.`,
    },
  };
}

export function scoreAttempt(
  test: TestDefinition,
  questions: QuestionRecord[],
  responses: Record<string, QuestionResponseState>,
  rulesConfig: ExamRulesConfig,
  meta: { startedAt: string; submittedAt: string; autoSubmitted: boolean; timeTakenSeconds: number },
): TestAttempt {
  if (test.engineMode === 'ORIGINAL_PYQ') {
    return scoreOriginalPyqAttempt(test, questions, responses, rulesConfig, meta);
  }
  return scoreTre4OfficialAttempt(test, questions, responses, rulesConfig, meta);
}
