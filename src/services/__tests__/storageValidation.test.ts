import { describe, expect, it } from 'vitest';
import rulesConfig from '../../data/examRulesConfig.json';
import {
  validateAdminBankBackupPayload,
  validateStudentBackupPayload,
} from '../storage';

describe('Stage 2: Config & Backup Validation', () => {
  it('keeps Part-I, Part-II, and Part-III scoring configs strictly separated with Part-I negative marking PENDING', () => {
    expect(rulesConfig.authority).toBe('BPSC Advt. No. 15/2026 (22.09.2026)');
    expect(rulesConfig.corrigendumVerificationStatus).toBe('VERIFICATION_PENDING');
    expect(rulesConfig.confirmedExamStructure.durationMinutes).toBe(150);
    expect(rulesConfig.partScoring.partI.negativeMarkingStatus).toBe('PENDING_OFFICIAL_CONFIRMATION');
    expect(rulesConfig.partScoring.partI.autoApplyGlobalNegativeMarking).toBe(false);
    expect(rulesConfig.partScoring.partI.wrongAnswerPenalty).toBeNull();
    expect(rulesConfig.partScoring.partII.negativeMarkingStatus).toBe('CONFIRMED');
    expect(rulesConfig.partScoring.partIII.negativeMarkingStatus).toBe('CONFIRMED');
    expect(rulesConfig.categoryQualifyingConfig.denominatorStatus).toBe(
      'PENDING_OFFICIAL_CLARIFICATION',
    );
    expect(rulesConfig.categoryQualifyingConfig.denominatorMarks).toBeNull();
  });

  it('rejects corrupted student backup JSON safely', () => {
    expect(validateStudentBackupPayload(null).valid).toBe(false);
    expect(validateStudentBackupPayload({ schemaVersion: 99 }).valid).toBe(false);
    expect(
      validateStudentBackupPayload({
        schemaVersion: 1,
        app: 'BPSC TRE-4 English Prep',
        profile: { displayName: 'Test' },
        bookmarks: [123],
        mistakes: [],
        attempts: [],
      }).valid,
    ).toBe(false);
  });

  it('accepts valid student and admin backup payloads', () => {
    const validStudent = validateStudentBackupPayload({
      schemaVersion: 1,
      exportedAt: '2026-12-17T00:00:00Z',
      app: 'BPSC TRE-4 English Prep',
      profile: {
        displayName: 'Aspirant',
        createdAt: '2026-12-17T00:00:00Z',
        preferredCategory: 'class-6-8',
        targetCutCategory: 'UR',
      },
      bookmarks: ['q1'],
      mistakes: [],
      attempts: [],
      dailySeenQuestionIds: [],
    });
    expect(validStudent.valid).toBe(true);

    const validAdmin = validateAdminBankBackupPayload({
      schemaVersion: 1,
      exportedAt: '2026-12-17T00:00:00Z',
      app: 'BPSC TRE-4 English Prep',
      notice: 'Local only',
      rulesConfig,
      bookletAssignments: {},
      questionOverrides: {},
      customQuestions: [],
    });
    expect(validAdmin.valid).toBe(true);
  });
});
