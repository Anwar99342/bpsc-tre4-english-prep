import { useEffect, useMemo, useState } from 'react';
import { AboutView } from './components/AboutView';
import { AdminManagerView } from './components/AdminManagerView';
import { AppShell } from './components/AppShell';
import { BookmarksView } from './components/BookmarksView';
import { CategoryHub } from './components/CategoryHub';
import { DailyPracticeView } from './components/DailyPracticeView';
import { HistoryView } from './components/HistoryView';
import { HomeDashboard } from './components/HomeDashboard';
import { MistakesView } from './components/MistakesView';
import { OriginalPyqReviewView } from './components/OriginalPyqReviewView';
import { PendingPyqVault } from './components/PendingPyqVault';
import { PerformanceAnalytics } from './components/PerformanceAnalytics';
import { QuestionBankView } from './components/QuestionBankView';
import { ResourcesView } from './components/ResourcesView';
import { ResultView } from './components/ResultView';
import { ShareAppModal } from './components/ShareAppModal';
import { TestRunner } from './components/TestRunner';
import { TestSeriesView } from './components/TestSeriesView';
import {
  buildCatalogTests,
  getBookletsWithAssignments,
  getMergedQuestions,
} from './services/questionService';
import { registerPwaServiceWorker, type BeforeInstallPromptEvent } from './services/pwa';
import { scoreAttempt } from './services/scoringEngine';
import {
  clearAttempts,
  deleteCustomQuestion,
  getDefaultExamRulesConfig,
  loadAttempts,
  loadBookletAssignments,
  loadBookmarks,
  loadCustomQuestions,
  loadDailySeenIds,
  loadInProgressTest,
  loadMistakes,
  loadQuestionOverrides,
  loadRulesConfig,
  resetRulesConfig,
  saveAttempt,
  saveBookletAssignments,
  saveBookmarks,
  saveCustomQuestion,
  saveDailySeenIds,
  saveInProgressTest,
  saveMistakes,
  saveQuestionOverrides,
  saveRulesConfig,
} from './services/storage';
import type {
  AppRoute,
  ExamRulesConfig,
  InProgressTestSession,
  LocalQuestionOverride,
  QuestionRecord,
  QuestionResponseState,
  TestAttempt,
  TestDefinition,
  VerifiedClassCategory,
} from './types/exam';

const ROUTE_TITLES: Record<AppRoute, string> = {
  home: 'Home Dashboard',
  'class-6-8': 'Class 6–8 English Preparation',
  'class-9-10': 'Class 9–10 English Preparation',
  'pending-pyqs': 'Pending Class Verification — PYQ Vault',
  'test-series': 'Test Series',
  'daily-practice': 'Daily Practice Quiz',
  'question-bank': 'Question Bank Search',
  bookmarks: 'Bookmarks',
  mistakes: 'My Mistakes',
  history: 'Test History',
  analytics: 'Performance Analysis',
  resources: 'Study Resources & Official Rules',
  admin: 'Local Admin & Backups',
  about: 'About the App',
  'test-runner': 'Exam Interface',
  'test-result': 'Test Result & Analysis',
  'pyq-review': 'Original PYQ Paper Review',
};

const PERSISTENT_ROUTES = new Set<AppRoute>([
  'home',
  'class-6-8',
  'class-9-10',
  'pending-pyqs',
  'test-series',
  'daily-practice',
  'question-bank',
  'bookmarks',
  'mistakes',
  'history',
  'analytics',
  'resources',
  'admin',
  'about',
]);

function readRouteFromHash(): AppRoute {
  if (typeof window === 'undefined') return 'home';
  const raw = window.location.hash.replace(/^#\/?/, '').trim() as AppRoute;
  if (raw && PERSISTENT_ROUTES.has(raw)) {
    return raw;
  }
  return 'home';
}

export function App() {
  const [route, setRouteState] = useState<AppRoute>(() => readRouteFromHash());

  const setRoute = (nextRoute: AppRoute) => {
    setRouteState(nextRoute);
    if (typeof window !== 'undefined' && PERSISTENT_ROUTES.has(nextRoute)) {
      const targetHash = nextRoute === 'home' ? '#/' : `#/${nextRoute}`;
      if (window.location.hash !== targetHash) {
        window.location.hash = targetHash;
      }
    }
  };
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );
  const [rulesConfig, setRulesConfig] = useState<ExamRulesConfig>(getDefaultExamRulesConfig());
  const [attempts, setAttempts] = useState<TestAttempt[]>([]);
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [mistakes, setMistakes] = useState<string[]>([]);
  const [dailySeenIds, setDailySeenIds] = useState<string[]>([]);
  const [overrides, setOverrides] = useState<Record<string, LocalQuestionOverride>>({});
  const [customQuestions, setCustomQuestions] = useState<QuestionRecord[]>([]);
  const [bookletAssignments, setBookletAssignments] = useState<
    Record<string, VerifiedClassCategory | null>
  >({});
  const [inProgressSession, setInProgressSession] = useState<InProgressTestSession | null>(null);
  const [activeTest, setActiveTest] = useState<TestDefinition | null>(null);
  const [resumeSessionForRunner, setResumeSessionForRunner] =
    useState<InProgressTestSession | null>(null);
  const [selectedAttempt, setSelectedAttempt] = useState<TestAttempt | null>(null);
  const [reviewBookletCode, setReviewBookletCode] = useState<string | null>(null);
  const [reviewReturnRoute, setReviewReturnRoute] = useState<AppRoute>('pending-pyqs');
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [offlineCached, setOfflineCached] = useState(false);
  const [deferredInstallPrompt, setDeferredInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [applySwUpdate, setApplySwUpdate] = useState<(() => void) | null>(null);
  const [shareModalOpen, setShareModalOpen] = useState(false);

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    const onBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredInstallPrompt(e as BeforeInstallPromptEvent);
    };
    const onHashChange = () => {
      const next = readRouteFromHash();
      setRouteState(next);
    };
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt);
    window.addEventListener('hashchange', onHashChange);

    const unregisterSw = registerPwaServiceWorker({
      onCachedReady: () => setOfflineCached(true),
      onUpdateAvailable: (updater) => setApplySwUpdate(() => updater),
    });

    Promise.all([
      loadRulesConfig(),
      loadAttempts(),
      loadBookmarks(),
      loadMistakes(),
      loadDailySeenIds(),
      loadQuestionOverrides(),
      loadCustomQuestions(),
      loadBookletAssignments(),
      loadInProgressTest(),
    ])
      .then(([cfg, loadedAttempts, bms, mks, seen, ovs, cqs, bkAssign, savedSession]) => {
        setRulesConfig(cfg);
        setAttempts(loadedAttempts);
        setBookmarks(bms);
        setMistakes(mks);
        setDailySeenIds(seen);
        setOverrides(ovs);
        setCustomQuestions(cqs);
        setBookletAssignments(bkAssign);
        setInProgressSession(savedSession);
      })
      .catch(() => {
        // Ignore IndexedDB errors in constrained test environments
      });

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt);
      window.removeEventListener('hashchange', onHashChange);
      unregisterSw();
    };
  }, []);

  const booklets = useMemo(
    () => getBookletsWithAssignments(bookletAssignments),
    [bookletAssignments],
  );
  const allQuestions = useMemo(
    () => getMergedQuestions(overrides, customQuestions, bookletAssignments),
    [overrides, customQuestions, bookletAssignments],
  );
  const catalogTests = useMemo(
    () => buildCatalogTests(allQuestions, booklets),
    [allQuestions, booklets],
  );
  const questionMap = useMemo(
    () => new Map(allQuestions.map((q) => [q.id, q])),
    [allQuestions],
  );

  const handleToggleBookmark = (questionId: string) => {
    setBookmarks((prev) => {
      const next = prev.includes(questionId)
        ? prev.filter((id) => id !== questionId)
        : [questionId, ...prev];
      saveBookmarks(next).catch(() => {});
      return next;
    });
  };

  const handleToggleMistake = (questionId: string) => {
    setMistakes((prev) => {
      const next = prev.includes(questionId)
        ? prev.filter((id) => id !== questionId)
        : [questionId, ...prev];
      saveMistakes(next).catch(() => {});
      return next;
    });
  };

  const handleStartTest = (test: TestDefinition) => {
    if (test.testKind === 'ENGLISH_FULL_MOCK' && (test.verifiedAvailableCount ?? 0) < 80) {
      setStatusNotice(
        `"${test.title}" is locked (CONTENT PENDING): ${test.verifiedAvailableCount ?? 0}/80 eligible verified English Subject questions available.`,
      );
      return;
    }
    if (test.questionIds.length === 0) {
      setStatusNotice(`"${test.title}" has no questions yet (CONTENT PENDING).`);
      return;
    }
    setStatusNotice(null);
    setActiveTest(test);
    setResumeSessionForRunner(null);
    setRoute('test-runner');
  };

  const handleResumeTest = () => {
    if (!inProgressSession) return;
    setStatusNotice(null);
    setActiveTest(inProgressSession.test);
    setResumeSessionForRunner(inProgressSession);
    setRoute('test-runner');
  };

  const handleDiscardSession = () => {
    setInProgressSession(null);
    saveInProgressTest(null).catch(() => {});
  };

  const handleAutoSaveSession = (session: InProgressTestSession) => {
    setInProgressSession(session);
    saveInProgressTest(session).catch(() => {});
  };

  const handleSubmitTest = ({
    responses,
    autoSubmitted,
    startedAt,
    timeTakenSeconds,
  }: {
    responses: Record<string, QuestionResponseState>;
    autoSubmitted: boolean;
    startedAt: string;
    timeTakenSeconds: number;
  }) => {
    if (!activeTest) return;
    const testQuestions = activeTest.questionIds
      .map((id) => questionMap.get(id))
      .filter((q): q is QuestionRecord => Boolean(q));

    const attempt = scoreAttempt(activeTest, testQuestions, responses, rulesConfig, {
      startedAt,
      submittedAt: new Date().toISOString(),
      autoSubmitted,
      timeTakenSeconds,
    });

    setAttempts((prev) => [attempt, ...prev]);
    saveAttempt(attempt).catch(() => {});

    // Auto-record verified incorrect answers into My Mistakes
    const newlyWrongIds = testQuestions
      .filter((q) => {
        if (!q.includeInScoredResults || !q.verifiedAnswer) return false;
        const selected = responses[q.id]?.selectedOption ?? null;
        if (!selected) return false;
        if (q.optionMode === 'tre4-skip-e' && selected === 'E') return false;
        return selected !== q.verifiedAnswer;
      })
      .map((q) => q.id);

    if (newlyWrongIds.length > 0) {
      setMistakes((prev) => {
        const next = Array.from(new Set([...newlyWrongIds, ...prev]));
        saveMistakes(next).catch(() => {});
        return next;
      });
    }

    setInProgressSession(null);
    setResumeSessionForRunner(null);
    saveInProgressTest(null).catch(() => {});

    setSelectedAttempt(attempt);
    setActiveTest(null);
    setRoute('test-result');
  };

  const handleExitTestRunner = () => {
    setRoute('test-series');
  };

  const handleRecordDailySeen = (newIds: string[], resetFirst: boolean) => {
    setDailySeenIds((prev) => {
      const next = resetFirst ? newIds : Array.from(new Set([...prev, ...newIds]));
      saveDailySeenIds(next).catch(() => {});
      return next;
    });
  };

  const handleClearHistory = () => {
    setAttempts([]);
    clearAttempts().catch(() => {});
  };

  const handleUpdateOverride = (questionId: string, override: LocalQuestionOverride | null) => {
    setOverrides((prev) => {
      const next = { ...prev };
      if (override === null) {
        delete next[questionId];
      } else {
        next[questionId] = override;
      }
      saveQuestionOverrides(next).catch(() => {});
      return next;
    });
  };

  const handleUpdateBookletAssignment = (
    bookletCode: string,
    category: VerifiedClassCategory | null,
  ) => {
    setBookletAssignments((prev) => {
      const next = { ...prev, [bookletCode]: category };
      saveBookletAssignments(next).catch(() => {});
      return next;
    });
  };

  const handleSaveCustomQuestion = (q: QuestionRecord) => {
    setCustomQuestions((prev) => {
      const exists = prev.some((item) => item.id === q.id);
      const next = exists ? prev.map((item) => (item.id === q.id ? q : item)) : [q, ...prev];
      saveCustomQuestion(q).catch(() => {});
      return next;
    });
  };

  const handleDeleteCustomQuestion = (questionId: string) => {
    setCustomQuestions((prev) => {
      const next = prev.filter((item) => item.id !== questionId);
      deleteCustomQuestion(questionId).catch(() => {});
      return next;
    });
  };

  const handleSaveRules = (cfg: ExamRulesConfig) => {
    setRulesConfig(cfg);
    saveRulesConfig(cfg).catch(() => {});
  };

  const handleResetRules = () => {
    resetRulesConfig()
      .then((cfg) => setRulesConfig(cfg))
      .catch(() => setRulesConfig(getDefaultExamRulesConfig()));
  };

  const handleStudentBackupRestored = () => {
    Promise.all([loadAttempts(), loadBookmarks(), loadMistakes(), loadDailySeenIds()])
      .then(([a, b, m, d]) => {
        setAttempts(a);
        setBookmarks(b);
        setMistakes(m);
        setDailySeenIds(d);
      })
      .catch(() => {});
  };

  const handleAdminBankImported = () => {
    Promise.all([
      loadRulesConfig(),
      loadBookletAssignments(),
      loadQuestionOverrides(),
      loadCustomQuestions(),
    ])
      .then(([cfg, bk, ovs, cqs]) => {
        setRulesConfig(cfg);
        setBookletAssignments(bk);
        setOverrides(ovs);
        setCustomQuestions(cqs);
      })
      .catch(() => {});
  };

  const renderPage = () => {
    if (route === 'home') {
      return (
        <HomeDashboard
          onNavigate={setRoute}
          rulesConfig={rulesConfig}
          allQuestions={allQuestions}
          attempts={attempts}
          bookmarksCount={bookmarks.length}
          mistakesCount={mistakes.length}
          onShareClick={() => setShareModalOpen(true)}
        />
      );
    }
    if (route === 'class-6-8' || route === 'class-9-10') {
      return (
        <CategoryHub
          category={route}
          questions={allQuestions.filter((q) => q.categoryGroup === route)}
          tests={catalogTests.filter((t) => t.categoryGroup === route)}
          attempts={attempts}
          onStartTest={handleStartTest}
          onNavigate={setRoute}
        />
      );
    }
    if (route === 'pending-pyqs') {
      return (
        <PendingPyqVault
          booklets={booklets}
          questions={allQuestions}
          pyqTests={catalogTests.filter((t) => t.engineMode === 'ORIGINAL_PYQ')}
          onStartTest={handleStartTest}
          onReviewBooklet={(code) => {
            setReviewBookletCode(code);
            setReviewReturnRoute('pending-pyqs');
            setRoute('pyq-review');
          }}
          onNavigate={setRoute}
        />
      );
    }
    if (route === 'pyq-review' && reviewBookletCode) {
      const targetBooklet = booklets.find((b) => b.code === reviewBookletCode);
      const bookletQuestions = allQuestions.filter(
        (q) => q.questionType === 'ORIGINAL_PYQ' && q.sourceDocument.includes(reviewBookletCode),
      );
      const matchedTest = catalogTests.find(
        (t) => t.engineMode === 'ORIGINAL_PYQ' && t.bookletCode === reviewBookletCode,
      );
      if (targetBooklet) {
        return (
          <OriginalPyqReviewView
            booklet={targetBooklet}
            questions={bookletQuestions}
            matchedTest={matchedTest}
            bookmarks={bookmarks}
            mistakes={mistakes}
            onToggleBookmark={handleToggleBookmark}
            onToggleMistake={handleToggleMistake}
            onStartPyqTest={handleStartTest}
            onBack={() => setRoute(reviewReturnRoute)}
          />
        );
      }
    }
    if (route === 'test-series') {
      return (
        <TestSeriesView
          tests={catalogTests}
          allQuestions={allQuestions}
          inProgressSession={inProgressSession}
          onStartTest={handleStartTest}
          onReviewBooklet={(code) => {
            setReviewBookletCode(code);
            setReviewReturnRoute('test-series');
            setRoute('pyq-review');
          }}
          onResumeTest={handleResumeTest}
          onDiscardSession={handleDiscardSession}
        />
      );
    }
    if (route === 'test-runner' && activeTest) {
      const runnerQuestions = activeTest.questionIds
        .map((id) => questionMap.get(id))
        .filter((q): q is QuestionRecord => Boolean(q));
      return (
        <TestRunner
          test={activeTest}
          questions={runnerQuestions}
          initialSession={
            resumeSessionForRunner?.test.id === activeTest.id ? resumeSessionForRunner : null
          }
          bookmarks={bookmarks}
          onToggleBookmark={handleToggleBookmark}
          onAutoSave={handleAutoSaveSession}
          onSubmitTest={handleSubmitTest}
          onExitWithoutSubmit={handleExitTestRunner}
        />
      );
    }
    if (route === 'test-result' && selectedAttempt) {
      const attemptQuestions = Object.keys(selectedAttempt.responses)
        .map((id) => questionMap.get(id))
        .filter((q): q is QuestionRecord => Boolean(q));
      return (
        <ResultView
          attempt={selectedAttempt}
          questions={attemptQuestions}
          rulesConfig={rulesConfig}
          bookmarks={bookmarks}
          mistakes={mistakes}
          onToggleBookmark={handleToggleBookmark}
          onToggleMistake={handleToggleMistake}
          onNavigate={setRoute}
          onStartQuickRetry={handleStartTest}
        />
      );
    }
    if (route === 'analytics') {
      return (
        <PerformanceAnalytics
          attempts={attempts}
          onViewAttempt={(attempt) => {
            setSelectedAttempt(attempt);
            setRoute('test-result');
          }}
        />
      );
    }
    if (route === 'daily-practice') {
      return (
        <DailyPracticeView
          allQuestions={allQuestions}
          mistakes={mistakes}
          dailySeenIds={dailySeenIds}
          onRecordDailySeen={handleRecordDailySeen}
          onStartDailyTest={handleStartTest}
        />
      );
    }
    if (route === 'question-bank') {
      return (
        <QuestionBankView
          questions={allQuestions}
          bookmarks={bookmarks}
          mistakes={mistakes}
          onToggleBookmark={handleToggleBookmark}
          onToggleMistake={handleToggleMistake}
        />
      );
    }
    if (route === 'bookmarks') {
      return (
        <BookmarksView
          questions={allQuestions}
          bookmarks={bookmarks}
          onToggleBookmark={handleToggleBookmark}
          onStartPractice={handleStartTest}
        />
      );
    }
    if (route === 'mistakes') {
      return (
        <MistakesView
          questions={allQuestions}
          mistakes={mistakes}
          onToggleMistake={handleToggleMistake}
          onStartRetry={handleStartTest}
        />
      );
    }
    if (route === 'history') {
      return (
        <HistoryView
          attempts={attempts}
          onViewAttempt={(attempt) => {
            setSelectedAttempt(attempt);
            setRoute('test-result');
          }}
          onClearHistory={handleClearHistory}
        />
      );
    }
    if (route === 'admin') {
      return (
        <AdminManagerView
          booklets={booklets}
          allQuestions={allQuestions}
          customQuestions={customQuestions}
          overrides={overrides}
          bookletAssignments={bookletAssignments}
          rulesConfig={rulesConfig}
          bookmarks={bookmarks}
          attempts={attempts}
          onUpdateOverride={handleUpdateOverride}
          onUpdateBookletAssignment={handleUpdateBookletAssignment}
          onSaveCustomQuestion={handleSaveCustomQuestion}
          onDeleteCustomQuestion={handleDeleteCustomQuestion}
          onSaveRulesConfig={handleSaveRules}
          onResetRulesConfig={handleResetRules}
          onStudentBackupRestored={handleStudentBackupRestored}
          onAdminBankImported={handleAdminBankImported}
        />
      );
    }
    if (route === 'resources') {
      return <ResourcesView rulesConfig={rulesConfig} />;
    }
    if (route === 'about') {
      return <AboutView onShareClick={() => setShareModalOpen(true)} />;
    }
    return (
      <div className="empty-state">
        <h2 style={{ marginTop: 0 }}>{ROUTE_TITLES[route]}</h2>
        <p style={{ marginBottom: 0 }}>
          No active test session or result selected. Choose a test from Test Series or Home Dashboard.
        </p>
      </div>
    );
  };

  const handleInstallApp = () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt
      .prompt()
      .then(() => deferredInstallPrompt.userChoice)
      .then(() => setDeferredInstallPrompt(null))
      .catch(() => setDeferredInstallPrompt(null));
  };

  return (
    <AppShell
      currentRoute={route}
      onNavigate={setRoute}
      isOnline={isOnline}
      offlineCached={offlineCached}
      canInstall={Boolean(deferredInstallPrompt)}
      onInstallClick={handleInstallApp}
      updateAvailable={Boolean(applySwUpdate)}
      onApplyUpdate={applySwUpdate ?? undefined}
      onShareClick={() => setShareModalOpen(true)}
      hideChrome={route === 'test-runner'}
      pageTitle={ROUTE_TITLES[route]}
    >
      {statusNotice && (
        <div className="alert alert-info" style={{ marginBottom: 14 }}>
          <span>{statusNotice}</span>
        </div>
      )}
      {renderPage()}
      {shareModalOpen && <ShareAppModal onClose={() => setShareModalOpen(false)} />}
    </AppShell>
  );
}

export default App;
