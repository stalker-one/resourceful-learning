import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { YEAR_OPTIONS } from '../data/curriculum';
import { DAILY_REWARDS_POOL } from '../data/rewardsAndGames';
import type {
  AppIconTheme,
  AppTab,
  DailyRewardItem,
  KeyStageId,
  PlannerTask,
  RileyMessage,
  RileyPersonalityId,
  SkillQuestStage,
  StudentProfile,
  TopicProgress,
} from '../types/rl';

export type AppEntryPhase = 'splash' | 'welcome' | 'onboarding' | 'app';

export type ActiveOverlay =
  | { type: 'none' }
  | { type: 'search'; initialQuery?: string }
  | { type: 'subject'; subjectId: string }
  | { type: 'unit'; unitId: string }
  | { type: 'topic'; topicId: string }
  | { type: 'lesson'; topicId: string; stage: SkillQuestStage }
  | { type: 'english-hub'; initialSlug?: string; initialSection?: string }
  | { type: 'daily5' }
  | { type: 'scanner' }
  | { type: 'game'; gameId: 'buzz-off' | 'megamind' | 'word-shift' }
  | { type: 'tool'; toolId: 'test-me' | 'roulette' | 'grade-calc' | 'exam-plan' }
  | { type: 'planner' }
  | { type: 'progress' }
  | { type: 'achievements' }
  | { type: 'saved' }
  | { type: 'settings' };

interface PersistedState {
  phase: AppEntryPhase;
  profile: StudentProfile;
  xp: number;
  streakCount: number;
  streakClaimedToday: boolean;
  dailyRewardSeed: number;
  daily5CompletedIds: string[];
  topicProgress: Record<string, TopicProgress>;
  awardedTransactions: string[];
  savedTopicIds: string[];
  recentSearches: string[];
  plannerTasks: PlannerTask[];
  englishSavedQuotes: string[];
  englishLearnedQuotes: string[];
  englishCompletedSections: string[];
  rileyMessages: RileyMessage[];
  darkMode: boolean;
  bestScores: {
    megamind: number;
    buzzOff: number;
    wordShiftMoves: number | null;
  };
  syncConnectedEmail: string | null;
  lastSyncedAt: string;
}

const STORAGE_KEY = 'rl_mobile_app_state_v1';

const DEFAULT_STATE: PersistedState = {
  phase: 'welcome',
  profile: {
    name: 'Amaan',
    email: 'amaan@resourcefullearning.co.uk',
    avatarId: 'riley-blue',
    yearGroup: 'Year 11',
    keyStage: 'gcse',
    subjects: ['maths', 'biology', 'chemistry', 'physics', 'english'],
    goals: ['Improve my grades', 'Feel more confident in lessons'],
    dailyMinutesGoal: 10,
    rileyPersonality: 'balanced',
    appIconTheme: 'classic',
    isPremium: true,
    reminders: {
      homework: true,
      dailyGoal: false,
      exams: true,
      revision: false,
    },
  },
  xp: 1250,
  streakCount: 12,
  streakClaimedToday: false,
  dailyRewardSeed: 0,
  daily5CompletedIds: ['d5-1', 'd5-2', 'd5-3'],
  topicProgress: {
    'ordering-numbers': { video: true, slides: false, practise: false, quiz: false },
    'energy-transfers': { video: true, slides: true, practise: true, practiseSource: 'worksheet', quiz: false },
    'adding-fractions': { video: true, slides: true, practise: false, quiz: false },
    'averages-range': { video: true, slides: false, practise: false, quiz: false },
  },
  awardedTransactions: ['stage:ordering-numbers:video', 'stage:energy-transfers:video', 'stage:energy-transfers:slides', 'stage:energy-transfers:practise'],
  savedTopicIds: ['ordering-numbers', 'averages-range', 'plant-organisation'],
  recentSearches: ['Quadratic equations', 'Macbeth quotes', 'Electricity'],
  plannerTasks: [
    {
      id: 'pt-1',
      title: 'Maths homework',
      subject: 'Maths',
      type: 'Homework',
      date: '2026-12-17',
      time: '16:00',
      reminder: true,
      notes: 'Complete simultaneous equations practice questions',
      completed: false,
    },
    {
      id: 'pt-2',
      title: 'Revise cell structure',
      subject: 'Biology',
      type: 'Revision',
      date: '2026-12-17',
      time: '17:30',
      reminder: true,
      completed: false,
    },
    {
      id: 'pt-3',
      title: 'Complete English quiz',
      subject: 'English',
      type: 'Quiz',
      date: '2026-12-17',
      time: '18:00',
      reminder: false,
      completed: true,
    },
    {
      id: 'pt-4',
      title: 'Chemistry homework',
      subject: 'Chemistry',
      type: 'Homework',
      date: '2026-12-18',
      time: '16:30',
      reminder: true,
      completed: false,
    },
    {
      id: 'pt-5',
      title: 'Physics revision',
      subject: 'Physics',
      type: 'Revision',
      date: '2026-12-19',
      time: '15:00',
      reminder: false,
      completed: false,
    },
    {
      id: 'pt-6',
      title: 'Maths mock exam',
      subject: 'Maths',
      type: 'Exam',
      date: '2026-12-21',
      time: '09:00',
      reminder: true,
      completed: false,
    },
  ],
  englishSavedQuotes: ['vaulting-ambition'],
  englishLearnedQuotes: ['fair-is-foul'],
  englishCompletedSections: ['plot', 'characters'],
  rileyMessages: [],
  darkMode: false,
  bestScores: {
    megamind: 140,
    buzzOff: 180,
    wordShiftMoves: 4,
  },
  syncConnectedEmail: null,
  lastSyncedAt: new Date().toISOString(),
};

interface RLStoreContextValue {
  state: PersistedState;
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  overlay: ActiveOverlay;
  setOverlay: (overlay: ActiveOverlay) => void;
  dailyRewardModal: DailyRewardItem | null;
  closeDailyRewardModal: () => void;
  setPhase: (phase: AppEntryPhase) => void;
  updateProfile: (patch: Partial<StudentProfile>) => void;
  setYearAndKeyStage: (yearLabel: string) => void;
  toggleSubject: (subjectId: string) => void;
  setRileyPersonality: (p: RileyPersonalityId) => void;
  setAppIconTheme: (theme: AppIconTheme) => void;
  completeTopicStage: (
    topicId: string,
    stage: SkillQuestStage,
    opts?: { source?: 'flashcards' | 'worksheet'; quizScore?: number; xpAmount?: number },
  ) => { xpAwarded: number };
  awardUniqueXp: (txKey: string, amount: number) => boolean;
  toggleSaveTopic: (topicId: string) => void;
  addRecentSearch: (q: string) => void;
  clearRecentSearches: () => void;
  claimDailyStreakOrReward: () => void;
  markDaily5QuestionDone: (qId: string) => void;
  addPlannerTask: (task: Omit<PlannerTask, 'id' | 'completed'>) => void;
  togglePlannerTask: (id: string) => void;
  deletePlannerTask: (id: string) => void;
  toggleEnglishQuoteSaved: (key: string) => void;
  toggleEnglishQuoteLearned: (key: string) => void;
  markEnglishSectionCompleted: (key: string) => void;
  pushRileyMessages: (msgs: RileyMessage[]) => void;
  clearRileyMessages: () => void;
  askRileyWithPrompt: (prompt: string) => void;
  queuedRileyPrompt: string | null;
  consumeQueuedRileyPrompt: () => void;
  toggleDarkMode: () => void;
  updateBestScore: (game: 'megamind' | 'buzzOff' | 'wordShiftMoves', score: number) => void;
  setSyncConnectedEmail: (email: string | null) => void;
  resetAccountDemo: () => void;
}

const RLStoreContext = createContext<RLStoreContextValue | null>(null);

export const RLStoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<PersistedState>;
        return { ...DEFAULT_STATE, ...parsed, profile: { ...DEFAULT_STATE.profile, ...parsed.profile } };
      }
    } catch {
      // Fallback to default state
    }
    return DEFAULT_STATE;
  });

  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [overlay, setOverlay] = useState<ActiveOverlay>({ type: 'none' });
  const [dailyRewardModal, setDailyRewardModal] = useState<DailyRewardItem | null>(null);
  const [queuedRileyPrompt, setQueuedRileyPrompt] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.darkMode]);

  const setPhase = (phase: AppEntryPhase) => setState((s) => ({ ...s, phase }));

  const updateProfile = (patch: Partial<StudentProfile>) =>
    setState((s) => ({
      ...s,
      profile: { ...s.profile, ...patch },
      lastSyncedAt: new Date().toISOString(),
    }));

  const setYearAndKeyStage = (yearLabel: string) => {
    const found = YEAR_OPTIONS.find((y) => y.label === yearLabel);
    const keyStage: KeyStageId = found?.keyStage ?? 'gcse';
    setState((s) => ({
      ...s,
      profile: { ...s.profile, yearGroup: yearLabel, keyStage },
      lastSyncedAt: new Date().toISOString(),
    }));
  };

  const toggleSubject = (subjectId: string) =>
    setState((s) => {
      const exists = s.profile.subjects.includes(subjectId);
      const next = exists
        ? s.profile.subjects.filter((id) => id !== subjectId)
        : [...s.profile.subjects, subjectId];
      return {
        ...s,
        profile: { ...s.profile, subjects: next.length ? next : [subjectId] },
        lastSyncedAt: new Date().toISOString(),
      };
    });

  const setRileyPersonality = (p: RileyPersonalityId) => updateProfile({ rileyPersonality: p });
  const setAppIconTheme = (theme: AppIconTheme) => updateProfile({ appIconTheme: theme });

  const completeTopicStage = (
    topicId: string,
    stage: SkillQuestStage,
    opts?: { source?: 'flashcards' | 'worksheet'; quizScore?: number; xpAmount?: number },
  ) => {
    const txKey = `stage:${topicId}:${stage}`;
    let xpAwarded = 0;
    setState((s) => {
      const prevProg = s.topicProgress[topicId] ?? {
        video: false,
        slides: false,
        practise: false,
        quiz: false,
      };
      const alreadyRewarded = s.awardedTransactions.includes(txKey);
      const bonus = alreadyRewarded ? 0 : opts?.xpAmount ?? 25;
      xpAwarded = bonus;
      return {
        ...s,
        xp: s.xp + bonus,
        awardedTransactions: alreadyRewarded ? s.awardedTransactions : [...s.awardedTransactions, txKey],
        topicProgress: {
          ...s.topicProgress,
          [topicId]: {
            ...prevProg,
            [stage]: true,
            ...(stage === 'practise' ? { practiseSource: opts?.source ?? 'flashcards' } : {}),
            ...(stage === 'quiz' && opts?.quizScore !== undefined ? { quizScore: opts.quizScore } : {}),
          },
        },
        lastSyncedAt: new Date().toISOString(),
      };
    });
    return { xpAwarded };
  };

  const awardUniqueXp = (txKey: string, amount: number) => {
    let granted = false;
    setState((s) => {
      if (s.awardedTransactions.includes(txKey)) return s;
      granted = true;
      return {
        ...s,
        xp: s.xp + amount,
        awardedTransactions: [...s.awardedTransactions, txKey],
        lastSyncedAt: new Date().toISOString(),
      };
    });
    return granted;
  };

  const toggleSaveTopic = (topicId: string) =>
    setState((s) => ({
      ...s,
      savedTopicIds: s.savedTopicIds.includes(topicId)
        ? s.savedTopicIds.filter((id) => id !== topicId)
        : [...s.savedTopicIds, topicId],
    }));

  const addRecentSearch = (q: string) => {
    const trimmed = q.trim();
    if (!trimmed) return;
    setState((s) => ({
      ...s,
      recentSearches: [trimmed, ...s.recentSearches.filter((x) => x.toLowerCase() !== trimmed.toLowerCase())].slice(0, 6),
    }));
  };

  const clearRecentSearches = () => setState((s) => ({ ...s, recentSearches: [] }));

  const claimDailyStreakOrReward = () => {
    const reward = DAILY_REWARDS_POOL[state.dailyRewardSeed % DAILY_REWARDS_POOL.length];
    setState((s) => {
      const todayTx = `daily-streak:${new Date().toISOString().slice(0, 10)}`;
      const firstClaim = !s.streakClaimedToday;
      const xpTx = `${todayTx}:xp`;
      const addXp = reward.xpBonus && !s.awardedTransactions.includes(xpTx) ? reward.xpBonus : 0;
      return {
        ...s,
        streakClaimedToday: true,
        streakCount: firstClaim ? s.streakCount + 1 : s.streakCount,
        dailyRewardSeed: (s.dailyRewardSeed + 1) % DAILY_REWARDS_POOL.length,
        xp: s.xp + addXp,
        awardedTransactions: addXp ? [...s.awardedTransactions, xpTx] : s.awardedTransactions,
        lastSyncedAt: new Date().toISOString(),
      };
    });
    setDailyRewardModal(reward);
  };

  const closeDailyRewardModal = () => setDailyRewardModal(null);

  const markDaily5QuestionDone = (qId: string) =>
    setState((s) => {
      if (s.daily5CompletedIds.includes(qId)) return s;
      const txKey = `daily5:${new Date().toISOString().slice(0, 10)}:${qId}`;
      const bonus = s.awardedTransactions.includes(txKey) ? 0 : 10;
      return {
        ...s,
        daily5CompletedIds: [...s.daily5CompletedIds, qId],
        xp: s.xp + bonus,
        awardedTransactions: bonus ? [...s.awardedTransactions, txKey] : s.awardedTransactions,
      };
    });

  const addPlannerTask = (task: Omit<PlannerTask, 'id' | 'completed'>) =>
    setState((s) => ({
      ...s,
      plannerTasks: [
        { ...task, id: `pt-${Date.now()}`, completed: false },
        ...s.plannerTasks,
      ],
      lastSyncedAt: new Date().toISOString(),
    }));

  const togglePlannerTask = (id: string) =>
    setState((s) => ({
      ...s,
      plannerTasks: s.plannerTasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)),
      lastSyncedAt: new Date().toISOString(),
    }));

  const deletePlannerTask = (id: string) =>
    setState((s) => ({
      ...s,
      plannerTasks: s.plannerTasks.filter((t) => t.id !== id),
    }));

  const toggleEnglishQuoteSaved = (key: string) =>
    setState((s) => ({
      ...s,
      englishSavedQuotes: s.englishSavedQuotes.includes(key)
        ? s.englishSavedQuotes.filter((k) => k !== key)
        : [...s.englishSavedQuotes, key],
    }));

  const toggleEnglishQuoteLearned = (key: string) =>
    setState((s) => ({
      ...s,
      englishLearnedQuotes: s.englishLearnedQuotes.includes(key)
        ? s.englishLearnedQuotes.filter((k) => k !== key)
        : [...s.englishLearnedQuotes, key],
    }));

  const markEnglishSectionCompleted = (key: string) =>
    setState((s) => ({
      ...s,
      englishCompletedSections: s.englishCompletedSections.includes(key)
        ? s.englishCompletedSections
        : [...s.englishCompletedSections, key],
    }));

  const pushRileyMessages = (msgs: RileyMessage[]) =>
    setState((s) => ({
      ...s,
      rileyMessages: [...s.rileyMessages, ...msgs].slice(-40),
    }));

  const clearRileyMessages = () => setState((s) => ({ ...s, rileyMessages: [] }));

  const askRileyWithPrompt = (prompt: string) => {
    setQueuedRileyPrompt(prompt);
    setOverlay({ type: 'none' });
    setActiveTab('ask');
  };

  const consumeQueuedRileyPrompt = () => setQueuedRileyPrompt(null);

  const toggleDarkMode = () => setState((s) => ({ ...s, darkMode: !s.darkMode }));

  const updateBestScore = (game: 'megamind' | 'buzzOff' | 'wordShiftMoves', score: number) =>
    setState((s) => {
      if (game === 'wordShiftMoves') {
        const prev = s.bestScores.wordShiftMoves;
        return {
          ...s,
          bestScores: { ...s.bestScores, wordShiftMoves: prev === null ? score : Math.min(prev, score) },
        };
      }
      return {
        ...s,
        bestScores: { ...s.bestScores, [game]: Math.max(s.bestScores[game], score) },
      };
    });

  const setSyncConnectedEmail = (email: string | null) =>
    setState((s) => ({ ...s, syncConnectedEmail: email, lastSyncedAt: new Date().toISOString() }));

  const resetAccountDemo = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(DEFAULT_STATE);
    setOverlay({ type: 'none' });
    setActiveTab('home');
  };

  const value = useMemo(
    () => ({
      state,
      activeTab,
      setActiveTab,
      overlay,
      setOverlay,
      dailyRewardModal,
      closeDailyRewardModal,
      setPhase,
      updateProfile,
      setYearAndKeyStage,
      toggleSubject,
      setRileyPersonality,
      setAppIconTheme,
      completeTopicStage,
      awardUniqueXp,
      toggleSaveTopic,
      addRecentSearch,
      clearRecentSearches,
      claimDailyStreakOrReward,
      markDaily5QuestionDone,
      addPlannerTask,
      togglePlannerTask,
      deletePlannerTask,
      toggleEnglishQuoteSaved,
      toggleEnglishQuoteLearned,
      markEnglishSectionCompleted,
      pushRileyMessages,
      clearRileyMessages,
      askRileyWithPrompt,
      queuedRileyPrompt,
      consumeQueuedRileyPrompt,
      toggleDarkMode,
      updateBestScore,
      setSyncConnectedEmail,
      resetAccountDemo,
    }),
    [state, activeTab, overlay, dailyRewardModal, queuedRileyPrompt],
  );

  return <RLStoreContext.Provider value={value}>{children}</RLStoreContext.Provider>;
};

export function useRLStore(): RLStoreContextValue {
  const ctx = useContext(RLStoreContext);
  if (!ctx) throw new Error('useRLStore must be used inside RLStoreProvider');
  return ctx;
}
