export type OptionKey = 'A' | 'B' | 'C' | 'D' | 'E';

export type VerifiedClassCategory = 'class-6-8' | 'class-9-10';

export type CategoryGroup =
  | 'class-6-8'
  | 'class-9-10'
  | 'PENDING_CLASS_VERIFICATION';

export type PaperPart = 'Part-I' | 'Part-II' | 'Part-III';

export type QuestionOptionMode = 'tre4-skip-e' | 'legacy-5-option-de';

export type QuestionType =
  | 'ORIGINAL_PYQ'
  | 'PYQ_BASED_PRACTICE'
  | 'SYLLABUS_BASED_PRACTICE';

export type VerificationStatus =
  | 'VERIFIED'
  | 'UNVERIFIED_KEY_MISSING'
  | 'DRAFT_PENDING_APPROVAL';

export type ProvenanceLabel =
  | 'ORIGINAL PYQ — VERIFIED'
  | 'PENDING VERIFICATION'
  | 'PYQ-BASED PRACTICE — NOT ORIGINAL PYQ'
  | 'SYLLABUS-BASED PRACTICE';

export type DifficultyLevel = 'easy' | 'moderate' | 'hard';

export type TestEngineMode = 'TRE4_OFFICIAL' | 'ORIGINAL_PYQ';

export interface QuestionRecord {
  id: string;
  categoryGroup: CategoryGroup;
  verifiedClassCategory: VerifiedClassCategory | null;
  paperPart: PaperPart;
  subject: string;
  unit: string;
  topic: string;
  subtopic: string;
  passageId?: string;
  passageTitle?: string;
  passageText?: string;
  question: string;
  options: Record<OptionKey, string>;
  optionMode: QuestionOptionMode;
  verifiedAnswer: OptionKey | null;
  unverifiedReference?: OptionKey | null;
  explanation: string;
  difficulty: DifficultyLevel;
  questionType: QuestionType;
  provenanceLabel: ProvenanceLabel;
  examYear?: number;
  examCycle?: string;
  sourceDocument: string;
  sourcePage?: number;
  originalQuestionNumber?: string;
  verificationStatus: VerificationStatus;
  includeInScoredResults: boolean;
  isDraft?: boolean;
  approvedByLocalAdmin?: boolean;
  ocrNote?: string;
}

export interface PyqBookletMeta {
  code: string;
  series: string;
  coverTitle: string;
  examCycle: string;
  examYear: number;
  durationMinutes: number;
  maxMarks: number;
  totalQuestions: number;
  englishQuestionCount: number;
  partIEnglishRange?: string;
  subjectEnglishRange: string;
  historicalPresetKey: 'TRE-1-17MV' | 'TRE-2-MIV-MAV' | 'TRE-3-MIV-MAV';
  classMappingStatus: 'PENDING_CLASS_VERIFICATION' | 'VERIFIED_LOCAL';
  assignedClassCategory: VerifiedClassCategory | null;
  sourceNotes: string;
}

export interface PartScoringConfig {
  label: string;
  questionCount: number;
  englishCount?: number | null;
  languageChoiceCount?: number | null;
  englishCountStatus?: 'PENDING_OFFICIAL_CONFIRMATION' | 'USER_CONFIGURED' | 'CONFIRMED';
  qualifyingPercent?: number;
  includedInMerit: boolean;
  correctMark: number;
  negativeMarkingStatus: 'CONFIRMED' | 'PENDING_OFFICIAL_CONFIRMATION' | 'USER_CONFIGURED';
  wrongAnswerPenalty: number | null;
  unselectedBlankPenalty: number | null;
  skipOptionPenalty: number;
  autoApplyGlobalNegativeMarking?: boolean;
}

export interface HistoricalPyqPreset {
  label: string;
  optionsMode: 'legacy-5-option-de';
  negativeMarking: number;
  unselectedPenalty: number;
}

export interface ExamRulesConfig {
  authority: string;
  corrigendumVerificationStatus: 'VERIFICATION_PENDING' | 'VERIFIED';
  corrigendumNote: string;
  confirmedExamStructure: {
    durationMinutes: number;
    totalQuestions: number;
    totalMarks: number;
    meritMarks: number;
    optionsCount: number;
    skipOptionKey: 'E';
  };
  partScoring: {
    partI: PartScoringConfig;
    partII: PartScoringConfig;
    partIII: PartScoringConfig;
  };
  categoryQualifyingConfig: {
    keptSeparateFromPartI: boolean;
    cutoffsPercent: {
      UR: number;
      BC: number;
      EBC: number;
      SC_ST_WOMEN_PWBD: number;
    };
    denominatorStatus: 'PENDING_OFFICIAL_CLARIFICATION' | 'USER_CONFIGURED';
    denominatorMarks: 120 | 150 | null;
  };
  historicalPyqPresets: Record<string, HistoricalPyqPreset>;
}

export type PaletteStatus =
  | 'not-visited'
  | 'not-answered'
  | 'answered'
  | 'skipped-e'
  | 'marked-review'
  | 'answered-marked-review';

export interface QuestionResponseState {
  questionId: string;
  selectedOption: OptionKey | null;
  visited: boolean;
  markedForReview: boolean;
  timeSpentSeconds: number;
}

export type TestScopeType =
  | 'ENGLISH_SUBJECT_ONLY'
  | 'COMPOSITE_TRE4_150'
  | 'HISTORICAL_PYQ';

export interface TestDefinition {
  id: string;
  title: string;
  subtitle: string;
  categoryGroup: CategoryGroup;
  engineMode: TestEngineMode;
  historicalPresetKey?: string;
  testKind:
    | 'ENGLISH_FULL_MOCK'
    | 'ENGLISH_PRACTICE'
    | 'COMPLETE_TRE4_SIMULATOR'
    | 'FULL_MOCK'
    | 'ORIGINAL_PYQ_PAPER'
    | 'PYQ_BASED_MOCK'
    | 'SYLLABUS_MOCK'
    | 'CHAPTER_TEST'
    | 'TOPIC_TEST'
    | 'DAILY_QUIZ'
    | 'CUSTOM_TEST';
  subjectScope?: TestScopeType;
  targetQuestionCount?: number;
  verifiedAvailableCount?: number;
  contentPending?: boolean;
  partBreakdownTarget?: {
    partI: number;
    partII: number;
    partIII: number;
  };
  partAvailability?: {
    partI: { verified: number; draft: number };
    partII: { verified: number; draft: number };
    partIII: { verified: number; draft: number };
  };
  durationMinutes: number;
  questionIds: string[];
  bookletCode?: string;
}

export interface PartScoreBreakdown {
  part: PaperPart;
  totalQuestions: number;
  scoredQuestionCount: number;
  unverifiedQuestionCount: number;
  correctCount: number;
  incorrectCount: number;
  skippedViaECount: number;
  unselectedBlankCount: number;
  rawMarks: number;
  maxScoredMarks: number;
  negativeMarkingApplied: boolean;
  negativeMarkingStatus: string;
}

export interface TopicPerformance {
  topic: string;
  totalScored: number;
  correct: number;
  incorrect: number;
  skippedOrBlank: number;
  accuracyPercent: number;
}

export interface TestAttempt {
  id: string;
  testId: string;
  testTitle: string;
  categoryGroup: CategoryGroup;
  engineMode: TestEngineMode;
  testKind: TestDefinition['testKind'];
  startedAt: string;
  submittedAt: string;
  autoSubmitted: boolean;
  durationLimitSeconds: number;
  timeTakenSeconds: number;
  responses: Record<string, QuestionResponseState>;
  summary: {
    subjectScope?: TestScopeType;
    targetQuestionCount?: number;
    totalQuestions: number;
    scoredQuestions: number;
    unverifiedExcludedQuestions: number;
    correctCount: number;
    incorrectCount: number;
    skippedViaECount: number;
    unselectedBlankCount: number;
    totalScore: number | null;
    maxScoredMarks: number;
    meritScorePartIIAndIII: number | null;
    meritMaxMarks: number;
    accuracyPercent: number | null;
    attemptPercent: number;
    partIQualifyingPassed: boolean | null;
    partBreakdowns: PartScoreBreakdown[];
    topicBreakdowns: TopicPerformance[];
    strongTopics: string[];
    weakTopics: string[];
    rulesSnapshotNote: string;
  };
}

export interface InProgressTestSession {
  test: TestDefinition;
  currentIndex: number;
  remainingSeconds: number;
  startedAt: string;
  lastSavedAt: string;
  responses: Record<string, QuestionResponseState>;
}

export interface LocalQuestionOverride {
  questionId: string;
  verifiedAnswer?: OptionKey | null;
  verificationStatus?: VerificationStatus;
  includeInScoredResults?: boolean;
  approvedByLocalAdmin?: boolean;
  provenanceLabel?: ProvenanceLabel;
  categoryGroup?: CategoryGroup;
  verifiedClassCategory?: VerifiedClassCategory | null;
  explanation?: string;
  editedAt: string;
}

export interface LocalProfile {
  displayName: string;
  createdAt: string;
  preferredCategory: CategoryGroup;
  targetCutCategory: 'UR' | 'BC' | 'EBC' | 'SC_ST_WOMEN_PWBD';
}

export interface StudentBackupPayload {
  schemaVersion: 1;
  exportedAt: string;
  app: 'BPSC TRE-4 English Prep';
  profile: LocalProfile;
  bookmarks: string[];
  mistakes: string[];
  attempts: TestAttempt[];
  dailySeenQuestionIds: string[];
}

export interface AdminBankBackupPayload {
  schemaVersion: 1;
  exportedAt: string;
  app: 'BPSC TRE-4 English Prep';
  notice: string;
  rulesConfig: ExamRulesConfig;
  bookletAssignments: Record<string, VerifiedClassCategory | null>;
  questionOverrides: Record<string, LocalQuestionOverride>;
  customQuestions: QuestionRecord[];
}

export type AppRoute =
  | 'home'
  | 'class-6-8'
  | 'class-9-10'
  | 'pending-pyqs'
  | 'test-series'
  | 'daily-practice'
  | 'question-bank'
  | 'bookmarks'
  | 'mistakes'
  | 'history'
  | 'analytics'
  | 'resources'
  | 'admin'
  | 'about'
  | 'test-runner'
  | 'test-result'
  | 'pyq-review';
