import { openDB, type IDBPDatabase } from 'idb';
import defaultRulesConfig from '../data/examRulesConfig.json';
import type {
  AdminBankBackupPayload,
  ExamRulesConfig,
  InProgressTestSession,
  LocalProfile,
  LocalQuestionOverride,
  QuestionRecord,
  StudentBackupPayload,
  TestAttempt,
  VerifiedClassCategory,
} from '../types/exam';

const DB_NAME = 'bpsc-tre4-english-prep-db';
const DB_VERSION = 1;

const DEFAULT_PROFILE: LocalProfile = {
  displayName: 'BPSC Aspirant (Local Device)',
  createdAt: new Date().toISOString(),
  preferredCategory: 'class-6-8',
  targetCutCategory: 'UR',
};

interface AppDbSchema {
  kv: {
    key: string;
    value: unknown;
  };
  attempts: {
    key: string;
    value: TestAttempt;
  };
  customQuestions: {
    key: string;
    value: QuestionRecord;
  };
}

let dbPromise: Promise<IDBPDatabase<AppDbSchema>> | null = null;

function getDb(): Promise<IDBPDatabase<AppDbSchema>> {
  if (!dbPromise) {
    dbPromise = openDB<AppDbSchema>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('kv')) {
          db.createObjectStore('kv');
        }
        if (!db.objectStoreNames.contains('attempts')) {
          db.createObjectStore('attempts', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('customQuestions')) {
          db.createObjectStore('customQuestions', { keyPath: 'id' });
        }
      },
    });
  }
  return dbPromise;
}

export function getDefaultExamRulesConfig(): ExamRulesConfig {
  return JSON.parse(JSON.stringify(defaultRulesConfig)) as ExamRulesConfig;
}

export async function loadProfile(): Promise<LocalProfile> {
  const db = await getDb();
  const saved = (await db.get('kv', 'profile')) as LocalProfile | undefined;
  if (saved) return saved;
  await db.put('kv', DEFAULT_PROFILE, 'profile');
  return DEFAULT_PROFILE;
}

export async function saveProfile(profile: LocalProfile): Promise<void> {
  const db = await getDb();
  await db.put('kv', profile, 'profile');
}

export async function loadRulesConfig(): Promise<ExamRulesConfig> {
  const db = await getDb();
  const saved = (await db.get('kv', 'rulesConfig')) as ExamRulesConfig | undefined;
  return saved ?? getDefaultExamRulesConfig();
}

export async function saveRulesConfig(config: ExamRulesConfig): Promise<void> {
  const db = await getDb();
  await db.put('kv', config, 'rulesConfig');
}

export async function resetRulesConfig(): Promise<ExamRulesConfig> {
  const db = await getDb();
  const defaults = getDefaultExamRulesConfig();
  await db.put('kv', defaults, 'rulesConfig');
  return defaults;
}

export async function loadBookmarks(): Promise<string[]> {
  const db = await getDb();
  return ((await db.get('kv', 'bookmarks')) as string[] | undefined) ?? [];
}

export async function saveBookmarks(ids: string[]): Promise<void> {
  const db = await getDb();
  await db.put('kv', Array.from(new Set(ids)), 'bookmarks');
}

export async function loadMistakes(): Promise<string[]> {
  const db = await getDb();
  return ((await db.get('kv', 'mistakes')) as string[] | undefined) ?? [];
}

export async function saveMistakes(ids: string[]): Promise<void> {
  const db = await getDb();
  await db.put('kv', Array.from(new Set(ids)), 'mistakes');
}

export async function loadDailySeenIds(): Promise<string[]> {
  const db = await getDb();
  return ((await db.get('kv', 'dailySeenIds')) as string[] | undefined) ?? [];
}

export async function saveDailySeenIds(ids: string[]): Promise<void> {
  const db = await getDb();
  await db.put('kv', Array.from(new Set(ids)), 'dailySeenIds');
}

export async function loadAttempts(): Promise<TestAttempt[]> {
  const db = await getDb();
  const all = await db.getAll('attempts');
  return all.sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
}

export async function saveAttempt(attempt: TestAttempt): Promise<void> {
  const db = await getDb();
  await db.put('attempts', attempt);
}

export async function clearAttempts(): Promise<void> {
  const db = await getDb();
  await db.clear('attempts');
}

export async function loadInProgressTest(): Promise<InProgressTestSession | null> {
  const db = await getDb();
  return ((await db.get('kv', 'inProgressTest')) as InProgressTestSession | undefined) ?? null;
}

export async function saveInProgressTest(session: InProgressTestSession | null): Promise<void> {
  const db = await getDb();
  if (session === null) {
    await db.delete('kv', 'inProgressTest');
  } else {
    await db.put('kv', session, 'inProgressTest');
  }
}

export async function loadQuestionOverrides(): Promise<Record<string, LocalQuestionOverride>> {
  const db = await getDb();
  return ((await db.get('kv', 'questionOverrides')) as Record<string, LocalQuestionOverride> | undefined) ?? {};
}

export async function saveQuestionOverrides(
  overrides: Record<string, LocalQuestionOverride>,
): Promise<void> {
  const db = await getDb();
  await db.put('kv', overrides, 'questionOverrides');
}

export async function loadBookletAssignments(): Promise<Record<string, VerifiedClassCategory | null>> {
  const db = await getDb();
  return (
    ((await db.get('kv', 'bookletAssignments')) as Record<string, VerifiedClassCategory | null> | undefined) ??
    {}
  );
}

export async function saveBookletAssignments(
  assignments: Record<string, VerifiedClassCategory | null>,
): Promise<void> {
  const db = await getDb();
  await db.put('kv', assignments, 'bookletAssignments');
}

export async function loadCustomQuestions(): Promise<QuestionRecord[]> {
  const db = await getDb();
  return db.getAll('customQuestions');
}

export async function saveCustomQuestion(q: QuestionRecord): Promise<void> {
  const db = await getDb();
  await db.put('customQuestions', q);
}

export async function deleteCustomQuestion(id: string): Promise<void> {
  const db = await getDb();
  await db.delete('customQuestions', id);
}

export function validateStudentBackupPayload(raw: unknown): {
  valid: boolean;
  error?: string;
  payload?: StudentBackupPayload;
} {
  if (!raw || typeof raw !== 'object') {
    return { valid: false, error: 'Backup file must be a JSON object.' };
  }
  const obj = raw as Record<string, unknown>;
  if (obj.schemaVersion !== 1 || obj.app !== 'BPSC TRE-4 English Prep') {
    return { valid: false, error: 'Invalid backup header or unsupported schemaVersion.' };
  }
  if (!obj.profile || typeof obj.profile !== 'object') {
    return { valid: false, error: 'Missing student profile object.' };
  }
  if (!Array.isArray(obj.bookmarks) || !Array.isArray(obj.mistakes) || !Array.isArray(obj.attempts)) {
    return { valid: false, error: 'bookmarks, mistakes, and attempts must be arrays.' };
  }
  for (const b of obj.bookmarks) {
    if (typeof b !== 'string') return { valid: false, error: 'All bookmark IDs must be strings.' };
  }
  for (const m of obj.mistakes) {
    if (typeof m !== 'string') return { valid: false, error: 'All mistake IDs must be strings.' };
  }
  for (const a of obj.attempts) {
    if (!a || typeof a !== 'object' || typeof (a as TestAttempt).id !== 'string') {
      return { valid: false, error: 'Invalid test attempt entry in backup.' };
    }
  }
  return { valid: true, payload: obj as unknown as StudentBackupPayload };
}

export function validateAdminBankBackupPayload(raw: unknown): {
  valid: boolean;
  error?: string;
  payload?: AdminBankBackupPayload;
} {
  if (!raw || typeof raw !== 'object') {
    return { valid: false, error: 'Admin bank JSON must be an object.' };
  }
  const obj = raw as Record<string, unknown>;
  if (obj.schemaVersion !== 1 || obj.app !== 'BPSC TRE-4 English Prep') {
    return { valid: false, error: 'Invalid admin bank header or unsupported schemaVersion.' };
  }
  if (!obj.rulesConfig || typeof obj.rulesConfig !== 'object') {
    return { valid: false, error: 'Missing rulesConfig object.' };
  }
  const rc = obj.rulesConfig as Record<string, unknown>;
  if (!rc.partScoring || typeof rc.partScoring !== 'object') {
    return { valid: false, error: 'rulesConfig.partScoring is missing.' };
  }
  if (!obj.questionOverrides || typeof obj.questionOverrides !== 'object') {
    return { valid: false, error: 'questionOverrides must be an object.' };
  }
  if (!Array.isArray(obj.customQuestions)) {
    return { valid: false, error: 'customQuestions must be an array.' };
  }
  for (const q of obj.customQuestions) {
    if (
      !q ||
      typeof q !== 'object' ||
      typeof (q as QuestionRecord).id !== 'string' ||
      typeof (q as QuestionRecord).question !== 'string' ||
      !(q as QuestionRecord).options
    ) {
      return { valid: false, error: 'Invalid custom question object found.' };
    }
  }
  return { valid: true, payload: obj as unknown as AdminBankBackupPayload };
}

export async function exportStudentBackup(): Promise<StudentBackupPayload> {
  const [profile, bookmarks, mistakes, attempts, dailySeenQuestionIds] = await Promise.all([
    loadProfile(),
    loadBookmarks(),
    loadMistakes(),
    loadAttempts(),
    loadDailySeenIds(),
  ]);
  return {
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    app: 'BPSC TRE-4 English Prep',
    profile,
    bookmarks,
    mistakes,
    attempts,
    dailySeenQuestionIds,
  };
}

export async function restoreStudentBackup(raw: unknown): Promise<StudentBackupPayload> {
  const check = validateStudentBackupPayload(raw);
  if (!check.valid || !check.payload) {
    throw new Error(check.error ?? 'Invalid student backup JSON.');
  }
  const payload = check.payload;
  const db = await getDb();
  await Promise.all([
    saveProfile(payload.profile),
    saveBookmarks(payload.bookmarks),
    saveMistakes(payload.mistakes),
    saveDailySeenIds(payload.dailySeenQuestionIds ?? []),
    (async () => {
      await db.clear('attempts');
      for (const attempt of payload.attempts) {
        await db.put('attempts', attempt);
      }
    })(),
  ]);
  return payload;
}

export async function exportAdminBankBackup(): Promise<AdminBankBackupPayload> {
  const [rulesConfig, bookletAssignments, questionOverrides, customQuestions] = await Promise.all([
    loadRulesConfig(),
    loadBookletAssignments(),
    loadQuestionOverrides(),
    loadCustomQuestions(),
  ]);
  return {
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    app: 'BPSC TRE-4 English Prep',
    notice:
      'Local Admin export only. Commit updated JSON datasets to the GitHub repository and redeploy to distribute changes to all students.',
    rulesConfig,
    bookletAssignments,
    questionOverrides,
    customQuestions,
  };
}

export async function importAdminBankBackup(raw: unknown): Promise<AdminBankBackupPayload> {
  const check = validateAdminBankBackupPayload(raw);
  if (!check.valid || !check.payload) {
    throw new Error(check.error ?? 'Invalid admin bank JSON.');
  }
  const payload = check.payload;
  const db = await getDb();
  await Promise.all([
    saveRulesConfig(payload.rulesConfig),
    saveBookletAssignments(payload.bookletAssignments ?? {}),
    saveQuestionOverrides(payload.questionOverrides),
    (async () => {
      await db.clear('customQuestions');
      for (const q of payload.customQuestions) {
        await db.put('customQuestions', q);
      }
    })(),
  ]);
  return payload;
}
