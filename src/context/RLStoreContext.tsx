import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { SUBJECTS, YEAR_OPTIONS } from '../data/curriculum';
import { DAILY_REWARDS_POOL } from '../data/rewardsAndGames';
import type {
  AppIconTheme,
  AppTab,
  DailyRewardItem,
  KeyStageId,
  LiveCurriculumState,
  PlannerTask,
  RileyConversation,
  RileyMessage,
  RileyPersonalityId,
  SkillQuestStage,
  StudentProfile,
  SubjectItem,
  TopicProgress,
} from '../types/rl';
import { isNativeMobileRuntime, RL_LIVE_ORIGIN, rlLiveUrl } from '../utils/api';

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
  lastStreakDate: string | null;
  dailyRewardSeed: number;
  daily5Date: string;
  daily5CompletedIds: string[];
  topicProgress: Record<string, TopicProgress>;
  awardedTransactions: string[];
  activityLog: Record<string, number>;
  savedTopicIds: string[];
  recentSearches: string[];
  plannerTasks: PlannerTask[];
  englishSavedQuotes: string[];
  englishLearnedQuotes: string[];
  englishCompletedSections: string[];
  rileyMessages: RileyMessage[];
  rileyHistory: RileyConversation[];
  darkMode: boolean;
  bestScores: {
    megamind: number;
    buzzOff: number;
    wordShiftMoves: number | null;
  };
  syncConnectedEmail: string | null;
  authToken: string | null;
  sessionCookie: string | null;
  lastSyncedAt: string;
}

const STORAGE_KEY = 'rl_mobile_app_state_v2';
const CURRICULUM_CACHE_KEY = 'rl_live_curriculum_cache_v1';

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

const INITIAL_CURRICULUM: LiveCurriculumState = {
  loaded: false,
  source: RL_LIVE_ORIGIN,
  subjects: [],
  keyStages: [],
  features: {},
};

const DEFAULT_STATE: PersistedState = {
  phase: 'splash',
  profile: {
    name: '',
    email: '',
    avatarId: 'riley-blue',
    yearGroup: 'Year 11',
    keyStage: 'gcse',
    subjects: ['maths', 'biology', 'chemistry', 'physics', 'english'],
    goals: ['Improve my grades', 'Feel more confident in lessons'],
    dailyMinutesGoal: 10,
    rileyPersonality: 'balanced',
    appIconTheme: 'classic',
    isPremium: false,
    reminders: {
      homework: true,
      dailyGoal: false,
      exams: true,
      revision: false,
    },
  },
  xp: 0,
  streakCount: 0,
  streakClaimedToday: false,
  lastStreakDate: null,
  dailyRewardSeed: 0,
  daily5Date: todayIso(),
  daily5CompletedIds: [],
  topicProgress: {},
  awardedTransactions: [],
  activityLog: {},
  savedTopicIds: [],
  recentSearches: [],
  plannerTasks: [],
  englishSavedQuotes: [],
  englishLearnedQuotes: [],
  englishCompletedSections: [],
  rileyMessages: [],
  rileyHistory: [],
  darkMode: false,
  bestScores: {
    megamind: 0,
    buzzOff: 0,
    wordShiftMoves: null,
  },
  syncConnectedEmail: null,
  authToken: null,
  sessionCookie: null,
  lastSyncedAt: '',
};

interface RLStoreContextValue {
  state: PersistedState;
  liveCurriculum: LiveCurriculumState;
  resolvedSubjects: SubjectItem[];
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
  loadRileyConversation: (id: string) => void;
  deleteRileyConversation: (id: string) => void;
  askRileyWithPrompt: (prompt: string) => void;
  queuedRileyPrompt: string | null;
  consumeQueuedRileyPrompt: () => void;
  toggleDarkMode: () => void;
  updateBestScore: (game: 'megamind' | 'buzzOff' | 'wordShiftMoves', score: number) => void;
  setSyncConnectedEmail: (email: string | null) => void;
  setAuthSession: (payload: {
    email: string;
    token?: string | null;
    sessionCookie?: string | null;
    user?: Record<string, unknown>;
  }) => void;
  loginAccount: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  registerAccount: (payload: {
    name: string;
    email: string;
    password: string;
    yearGroup: string;
    keyStage: KeyStageId;
  }) => Promise<{ ok: boolean; error?: string }>;
  syncAccountFromServer: () => Promise<boolean>;
  logoutAccount: () => Promise<void>;
  resetAccount: () => void;
}

const RLStoreContext = createContext<RLStoreContextValue | null>(null);

function normalizeYearFromServer(rawYear: unknown, rawKeyStage: unknown): { yearGroup: string; keyStage: KeyStageId } {
  const yearStr = typeof rawYear === 'string' ? rawYear.trim() : '';
  const ksStr = typeof rawKeyStage === 'string' ? rawKeyStage.toLowerCase() : '';
  const matched = YEAR_OPTIONS.find(
    (y) => y.label.toLowerCase() === yearStr.toLowerCase() || yearStr.toLowerCase().includes(y.label.toLowerCase()),
  );
  if (matched) return { yearGroup: matched.label, keyStage: matched.keyStage };
  if (ksStr.includes('1') || ksStr.includes('2') || ksStr.includes('primary')) {
    return { yearGroup: yearStr || 'Year 5', keyStage: 'primary' };
  }
  if (ksStr.includes('3')) return { yearGroup: yearStr || 'Year 8', keyStage: 'ks3' };
  if (ksStr.includes('a-level') || ksStr.includes('alevel') || ksStr.includes('5')) {
    return { yearGroup: yearStr || 'Year 12', keyStage: 'alevel' };
  }
  return { yearGroup: yearStr || 'Year 11', keyStage: 'gcse' };
}

export const RLStoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<PersistedState>;
        const today = todayIso();
        const sameDay5 = parsed.daily5Date === today;
        const claimedToday = parsed.lastStreakDate === today;
        const mergedProfile = { ...DEFAULT_STATE.profile, ...parsed.profile };
        if (mergedProfile.name === 'Student' && !parsed.syncConnectedEmail) {
          mergedProfile.name = '';
        }
        return {
          ...DEFAULT_STATE,
          ...parsed,
          daily5Date: today,
          daily5CompletedIds: sameDay5 ? parsed.daily5CompletedIds ?? [] : [],
          streakClaimedToday: claimedToday,
          profile: mergedProfile,
        };
      }
    } catch {
      // Fallback to clean initial state
    }
    return DEFAULT_STATE;
  });

  const [liveCurriculum, setLiveCurriculum] = useState<LiveCurriculumState>(() => {
    try {
      const cached = localStorage.getItem(CURRICULUM_CACHE_KEY);
      if (cached) return JSON.parse(cached) as LiveCurriculumState;
    } catch {
      // Ignore cache error
    }
    return INITIAL_CURRICULUM;
  });

  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [overlay, setOverlay] = useState<ActiveOverlay>({ type: 'none' });
  const [dailyRewardModal, setDailyRewardModal] = useState<DailyRewardItem | null>(null);
  const [queuedRileyPrompt, setQueuedRileyPrompt] = useState<string | null>(null);

  // Hydrate real subjects, units, key stages, and features from learning.resourcefullearning.co.uk
  useEffect(() => {
    let cancelled = false;

    const loadCurriculum = async () => {
      try {
        let next: LiveCurriculumState | null = null;
        if (isNativeMobileRuntime()) {
          const [subjRes, ksRes, featRes] = await Promise.all([
            fetch(rlLiveUrl('/api/skillquest/subjects')).catch(() => null),
            fetch(rlLiveUrl('/api/key-stages')).catch(() => null),
            fetch(rlLiveUrl('/api/features')).catch(() => null),
          ]);
          const subjJson =
            subjRes && subjRes.ok
              ? ((await subjRes.json().catch(() => ({}))) as { subjects?: Array<Record<string, unknown>> })
              : { subjects: [] };
          const ksJson = ksRes && ksRes.ok ? await ksRes.json().catch(() => []) : [];
          const featJson =
            featRes && featRes.ok
              ? ((await featRes.json().catch(() => ({}))) as { features?: Record<string, unknown> })
              : { features: {} };
          if (Array.isArray(subjJson.subjects) && subjJson.subjects.length > 0) {
            next = {
              loaded: true,
              source: RL_LIVE_ORIGIN,
              fetchedAt: new Date().toISOString(),
              subjects: subjJson.subjects.map((s) => {
                const rawImage = typeof s.imageUrl === 'string' ? s.imageUrl : '';
                const fullImageUrl = rawImage
                  ? `${RL_LIVE_ORIGIN}${rawImage.startsWith('/') ? rawImage : `/${rawImage}`}`
                  : '';
                return {
                  ...(s as unknown as LiveCurriculumState['subjects'][number]),
                  fullImageUrl,
                  proxiedImageUrl: fullImageUrl,
                };
              }),
              keyStages: Array.isArray(ksJson) ? ksJson : [],
              features: (featJson.features ?? {}) as LiveCurriculumState['features'],
            };
          }
        } else {
          const res = await fetch(rlLiveUrl('/api/skillquest/subjects', '/api/rl-proxy/curriculum'));
          if (res.ok) {
            const data = await res.json();
            if (Array.isArray(data?.subjects)) {
              next = {
                loaded: true,
                source: data.source || RL_LIVE_ORIGIN,
                fetchedAt: data.fetchedAt || new Date().toISOString(),
                subjects: data.subjects,
                keyStages: data.keyStages || [],
                features: data.features || {},
              };
            }
          }
        }

        if (next && !cancelled) {
          setLiveCurriculum(next);
          try {
            localStorage.setItem(CURRICULUM_CACHE_KEY, JSON.stringify(next));
          } catch {
            // Ignore quota error
          }
        }
      } catch {
        // Keep cached curriculum when offline
      }
    };

    void loadCurriculum();
    return () => {
      cancelled = true;
    };
  }, []);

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

  // Merge live backend subject artwork URLs & counts onto local interactive curriculum subjects
  const resolvedSubjects = useMemo<SubjectItem[]>(() => {
    const liveMap = new Map(liveCurriculum.subjects.map((s) => [s.key.toLowerCase(), s]));
    return SUBJECTS.map((subj) => {
      const liveMatch =
        liveMap.get(subj.id.toLowerCase()) ||
        (subj.id === 'maths' ? liveMap.get('math') : undefined);
      const imgUrl = isNativeMobileRuntime()
        ? liveMatch?.fullImageUrl || liveMatch?.imageUrl || liveMatch?.proxiedImageUrl
        : liveMatch?.proxiedImageUrl || liveMatch?.fullImageUrl;
      return {
        ...subj,
        ...(imgUrl ? { imageUrl: imgUrl } : {}),
      };
    });
  }, [liveCurriculum.subjects]);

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
    const day = todayIso();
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
        activityLog: {
          ...s.activityLog,
          [day]: (s.activityLog[day] ?? 0) + 1,
        },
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
    const day = todayIso();
    setState((s) => {
      if (s.awardedTransactions.includes(txKey)) return s;
      granted = true;
      return {
        ...s,
        xp: s.xp + amount,
        awardedTransactions: [...s.awardedTransactions, txKey],
        activityLog: {
          ...s.activityLog,
          [day]: (s.activityLog[day] ?? 0) + 1,
        },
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
    const day = todayIso();
    setState((s) => {
      const todayTx = `daily-streak:${day}`;
      const firstClaim = s.lastStreakDate !== day;
      const xpTx = `${todayTx}:xp`;
      const addXp = reward.xpBonus && !s.awardedTransactions.includes(xpTx) ? reward.xpBonus : 0;
      return {
        ...s,
        streakClaimedToday: true,
        lastStreakDate: day,
        streakCount: firstClaim ? s.streakCount + 1 : s.streakCount,
        dailyRewardSeed: (s.dailyRewardSeed + 1) % DAILY_REWARDS_POOL.length,
        xp: s.xp + addXp,
        awardedTransactions: addXp ? [...s.awardedTransactions, xpTx] : s.awardedTransactions,
        activityLog: firstClaim
          ? { ...s.activityLog, [day]: (s.activityLog[day] ?? 0) + 1 }
          : s.activityLog,
        lastSyncedAt: new Date().toISOString(),
      };
    });
    setDailyRewardModal(reward);
  };

  const closeDailyRewardModal = () => setDailyRewardModal(null);

  const markDaily5QuestionDone = (qId: string) =>
    setState((s) => {
      const day = todayIso();
      if (s.daily5CompletedIds.includes(qId)) return s;
      const txKey = `daily5:${day}:${qId}`;
      const bonus = s.awardedTransactions.includes(txKey) ? 0 : 10;
      return {
        ...s,
        daily5Date: day,
        daily5CompletedIds: [...s.daily5CompletedIds, qId],
        xp: s.xp + bonus,
        awardedTransactions: bonus ? [...s.awardedTransactions, txKey] : s.awardedTransactions,
        activityLog: { ...s.activityLog, [day]: (s.activityLog[day] ?? 0) + 1 },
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
    setState((s) => {
      const day = todayIso();
      if (s.englishCompletedSections.includes(key)) return s;
      return {
        ...s,
        englishCompletedSections: [...s.englishCompletedSections, key],
        activityLog: { ...s.activityLog, [day]: (s.activityLog[day] ?? 0) + 1 },
      };
    });

  const pushRileyMessages = (msgs: RileyMessage[]) =>
    setState((s) => ({
      ...s,
      rileyMessages: [...s.rileyMessages, ...msgs].slice(-40),
    }));

  const clearRileyMessages = () =>
    setState((s) => {
      if (s.rileyMessages.length === 0) return s;
      const firstUser = s.rileyMessages.find((m) => m.role === 'user');
      const title = firstUser
        ? firstUser.text.slice(0, 48) + (firstUser.text.length > 48 ? '…' : '')
        : 'Study chat';
      const archived: RileyConversation = {
        id: `conv-${Date.now()}`,
        title,
        updatedAt: new Date().toISOString(),
        messages: s.rileyMessages,
      };
      return {
        ...s,
        rileyMessages: [],
        rileyHistory: [archived, ...(s.rileyHistory || [])].slice(0, 15),
      };
    });

  const loadRileyConversation = (id: string) =>
    setState((s) => {
      const target = (s.rileyHistory || []).find((c) => c.id === id);
      if (!target) return s;
      let nextHistory = (s.rileyHistory || []).filter((c) => c.id !== id);
      if (s.rileyMessages.length > 0) {
        const firstUser = s.rileyMessages.find((m) => m.role === 'user');
        const currentArchived: RileyConversation = {
          id: `conv-${Date.now()}`,
          title: firstUser
            ? firstUser.text.slice(0, 48) + (firstUser.text.length > 48 ? '…' : '')
            : 'Study chat',
          updatedAt: new Date().toISOString(),
          messages: s.rileyMessages,
        };
        nextHistory = [currentArchived, ...nextHistory].slice(0, 15);
      }
      return {
        ...s,
        rileyMessages: target.messages,
        rileyHistory: nextHistory,
      };
    });

  const deleteRileyConversation = (id: string) =>
    setState((s) => ({
      ...s,
      rileyHistory: (s.rileyHistory || []).filter((c) => c.id !== id),
    }));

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

  const setAuthSession = ({
    email,
    token,
    sessionCookie,
    user,
  }: {
    email: string;
    token?: string | null;
    sessionCookie?: string | null;
    user?: Record<string, unknown>;
  }) => {
    setState((s) => {
      const serverName =
        (typeof user?.name === 'string' && user.name.trim()) ||
        (typeof user?.firstName === 'string' &&
          `${user.firstName}${typeof user?.lastName === 'string' ? ` ${user.lastName}` : ''}`.trim()) ||
        (typeof user?.username === 'string' && user.username.trim()) ||
        email.split('@')[0] ||
        s.profile.name;

      const isDifferentAccount =
        Boolean(s.syncConnectedEmail) && s.syncConnectedEmail?.toLowerCase() !== email.toLowerCase();
      const normalized = normalizeYearFromServer(user?.yearGroup ?? user?.grade, user?.keyStage);
      const serverXp = typeof user?.xp === 'number' ? user.xp : undefined;
      const serverStreak = typeof user?.streak === 'number' ? user.streak : undefined;
      const serverPlan = typeof user?.plan === 'string' ? user.plan.toLowerCase() : '';
      const hasPremium = Boolean(
        user?.isPremium ||
          (serverPlan && serverPlan !== 'free' && serverPlan !== 'none'),
      );

      return {
        ...s,
        syncConnectedEmail: email,
        authToken: token !== undefined ? token : isDifferentAccount ? null : s.authToken,
        sessionCookie: sessionCookie !== undefined ? sessionCookie : isDifferentAccount ? null : s.sessionCookie,
        xp:
          serverXp !== undefined
            ? isDifferentAccount
              ? serverXp
              : Math.max(s.xp, serverXp)
            : isDifferentAccount
            ? 0
            : s.xp,
        streakCount:
          serverStreak !== undefined
            ? isDifferentAccount
              ? serverStreak
              : Math.max(s.streakCount, serverStreak)
            : isDifferentAccount
            ? 0
            : s.streakCount,
        profile: {
          ...s.profile,
          name: serverName,
          email,
          yearGroup: user?.yearGroup || user?.grade || user?.keyStage ? normalized.yearGroup : s.profile.yearGroup,
          keyStage: user?.yearGroup || user?.grade || user?.keyStage ? normalized.keyStage : s.profile.keyStage,
          isPremium: isDifferentAccount ? hasPremium : hasPremium || s.profile.isPremium,
        },
        lastSyncedAt: new Date().toISOString(),
      };
    });
  };

  const loginAccount = async (email: string, password: string): Promise<{ ok: boolean; error?: string }> => {
    try {
      const res = await fetch(rlLiveUrl('/api/auth/login', '/api/rl-proxy/login'), {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
      if (!res.ok) {
        return {
          ok: false,
          error: (data.error as string) || (data.message as string) || 'Invalid email or password.',
        };
      }

      let userObj = ((data.user || data.student || data) as Record<string, unknown>) || {};
      const token =
        (typeof data.token === 'string' && data.token) ||
        (typeof data.accessToken === 'string' && data.accessToken) ||
        null;
      const sessionCookie =
        (typeof data.sessionCookie === 'string' && data.sessionCookie) ||
        res.headers.get('X-RL-Session') ||
        null;
      const summary = data.summary as { totalXp?: number; streak?: number } | undefined;
      let revisionPlans: unknown = data.revisionPlans;

      // On native Android/iOS, CapacitorHttp holds session cookies automatically; hydrate /api/auth/me + summary + plans
      if (isNativeMobileRuntime()) {
        const headers: Record<string, string> = {};
        if (token) headers.Authorization = `Bearer ${token}`;
        const [meRes, sumRes, plansRes] = await Promise.all([
          fetch(rlLiveUrl('/api/auth/me'), { credentials: 'include', headers }).catch(() => null),
          fetch(rlLiveUrl('/api/skillquest/summary'), { credentials: 'include', headers }).catch(() => null),
          fetch(rlLiveUrl('/api/learning/revision-plans'), { credentials: 'include', headers }).catch(() => null),
        ]);
        if (meRes && meRes.ok) {
          const meJson = (await meRes.json().catch(() => null)) as Record<string, unknown> | null;
          if (meJson) userObj = ((meJson.user as Record<string, unknown>) || meJson);
        }
        if (sumRes && sumRes.ok) {
          const sumJson = (await sumRes.json().catch(() => null)) as { totalXp?: number; streak?: number } | null;
          if (typeof sumJson?.totalXp === 'number') userObj = { ...userObj, xp: sumJson.totalXp };
          if (typeof sumJson?.streak === 'number') userObj = { ...userObj, streak: sumJson.streak };
        }
        if (plansRes && plansRes.ok) {
          revisionPlans = await plansRes.json().catch(() => null);
        }
      }

      if (typeof summary?.totalXp === 'number') userObj = { ...userObj, xp: summary.totalXp };
      if (typeof summary?.streak === 'number') userObj = { ...userObj, streak: summary.streak };

      setAuthSession({
        email: (typeof userObj.email === 'string' && userObj.email) || email.trim(),
        token,
        sessionCookie,
        user: userObj,
      });
      if (revisionPlans) mergeServerRevisionPlans(revisionPlans);
      return { ok: true };
    } catch {
      return {
        ok: false,
        error: 'Unable to reach learning.resourcefullearning.co.uk. Please check your connection and try again.',
      };
    }
  };

  const registerAccount = async ({
    name,
    email,
    password,
    yearGroup,
    keyStage,
  }: {
    name: string;
    email: string;
    password: string;
    yearGroup: string;
    keyStage: KeyStageId;
  }): Promise<{ ok: boolean; error?: string }> => {
    try {
      const res = await fetch(rlLiveUrl('/api/auth/register', '/api/rl-proxy/register'), {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password,
          yearGroup,
          keyStage,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
      if (!res.ok) {
        return {
          ok: false,
          error: (data.error as string) || (data.message as string) || 'Unable to create account right now.',
        };
      }
      let userObj = ((data.user || data.student || data) as Record<string, unknown>) || {};
      const token =
        (typeof data.token === 'string' && data.token) ||
        (typeof data.accessToken === 'string' && data.accessToken) ||
        null;
      const sessionCookie =
        (typeof data.sessionCookie === 'string' && data.sessionCookie) ||
        res.headers.get('X-RL-Session') ||
        null;
      const summary = data.summary as { totalXp?: number; streak?: number } | undefined;
      let revisionPlans: unknown = data.revisionPlans;

      if (isNativeMobileRuntime()) {
        const headers: Record<string, string> = {};
        if (token) headers.Authorization = `Bearer ${token}`;
        const [meRes, sumRes, plansRes] = await Promise.all([
          fetch(rlLiveUrl('/api/auth/me'), { credentials: 'include', headers }).catch(() => null),
          fetch(rlLiveUrl('/api/skillquest/summary'), { credentials: 'include', headers }).catch(() => null),
          fetch(rlLiveUrl('/api/learning/revision-plans'), { credentials: 'include', headers }).catch(() => null),
        ]);
        if (meRes && meRes.ok) {
          const meJson = (await meRes.json().catch(() => null)) as Record<string, unknown> | null;
          if (meJson) userObj = ((meJson.user as Record<string, unknown>) || meJson);
        }
        if (sumRes && sumRes.ok) {
          const sumJson = (await sumRes.json().catch(() => null)) as { totalXp?: number; streak?: number } | null;
          if (typeof sumJson?.totalXp === 'number') userObj = { ...userObj, xp: sumJson.totalXp };
          if (typeof sumJson?.streak === 'number') userObj = { ...userObj, streak: sumJson.streak };
        }
        if (plansRes && plansRes.ok) {
          revisionPlans = await plansRes.json().catch(() => null);
        }
      }

      if (typeof summary?.totalXp === 'number') userObj = { ...userObj, xp: summary.totalXp };
      if (typeof summary?.streak === 'number') userObj = { ...userObj, streak: summary.streak };

      setAuthSession({
        email: (typeof userObj.email === 'string' && userObj.email) || email.trim(),
        token,
        sessionCookie,
        user: { name: name.trim(), yearGroup, keyStage, ...userObj },
      });
      if (revisionPlans) mergeServerRevisionPlans(revisionPlans);
      return { ok: true };
    } catch {
      return {
        ok: false,
        error: 'Unable to connect to Resourceful Learning right now. Please try again.',
      };
    }
  };

  const mergeServerRevisionPlans = (rawPlans: unknown) => {
    const list = Array.isArray(rawPlans)
      ? rawPlans
      : rawPlans && typeof rawPlans === 'object' && Array.isArray((rawPlans as { plans?: unknown[] }).plans)
      ? (rawPlans as { plans: unknown[] }).plans
      : [];
    if (!list.length) return;
    setState((s) => {
      const existingIds = new Set(s.plannerTasks.map((t) => t.id));
      const mapped: PlannerTask[] = [];
      for (const item of list) {
        if (!item || typeof item !== 'object') continue;
        const p = item as Record<string, unknown>;
        const id = `rl-plan-${String(p.id || p._id || '')}`;
        if (!p.id && !p._id) continue;
        if (existingIds.has(id)) continue;
        const rawType = String(p.type || 'Revision').toLowerCase();
        const type: PlannerTask['type'] = rawType.includes('exam')
          ? 'Exam'
          : rawType.includes('homework')
          ? 'Homework'
          : rawType.includes('quiz')
          ? 'Quiz'
          : 'Revision';
        mapped.push({
          id,
          title: String(p.title || p.name || p.topic || 'Revision Session'),
          subject: String(p.subject || 'General'),
          type,
          date:
            typeof p.date === 'string' && /^\d{4}-\d{2}-\d{2}/.test(p.date)
              ? p.date.slice(0, 10)
              : typeof p.dueDate === 'string' && /^\d{4}-\d{2}-\d{2}/.test(p.dueDate)
              ? p.dueDate.slice(0, 10)
              : todayIso(),
          time: typeof p.time === 'string' ? p.time : undefined,
          reminder: Boolean(p.reminder),
          notes: typeof p.notes === 'string' ? p.notes : undefined,
          completed: Boolean(p.completed),
        });
      }
      if (!mapped.length) return s;
      return {
        ...s,
        plannerTasks: [...mapped, ...s.plannerTasks],
        lastSyncedAt: new Date().toISOString(),
      };
    });
  };

  const syncAccountFromServer = async (): Promise<boolean> => {
    if (!state.authToken && !state.sessionCookie && !isNativeMobileRuntime()) return false;
    try {
      const headers: Record<string, string> = {};
      if (state.authToken) headers.Authorization = `Bearer ${state.authToken}`;
      if (state.sessionCookie && !isNativeMobileRuntime()) {
        headers['X-RL-Cookie'] = state.sessionCookie;
      }

      if (isNativeMobileRuntime()) {
        const [meRes, sumRes, plansRes] = await Promise.all([
          fetch(rlLiveUrl('/api/auth/me'), { credentials: 'include', headers }),
          fetch(rlLiveUrl('/api/skillquest/summary'), { credentials: 'include', headers }).catch(() => null),
          fetch(rlLiveUrl('/api/learning/revision-plans'), { credentials: 'include', headers }).catch(() => null),
        ]);
        if (meRes.status === 401 || meRes.status === 403) {
          setState((s) => ({ ...s, syncConnectedEmail: null, authToken: null, sessionCookie: null }));
          return false;
        }
        if (!meRes.ok) return false;
        const rawMe = (await meRes.json().catch(() => null)) as Record<string, unknown> | null;
        const user = rawMe ? ((rawMe.user as Record<string, unknown>) || rawMe) : null;
        const sumJson = sumRes && sumRes.ok ? ((await sumRes.json().catch(() => null)) as { totalXp?: number; streak?: number } | null) : null;
        const plansJson = plansRes && plansRes.ok ? await plansRes.json().catch(() => null) : null;
        if (user) {
          const email = (typeof user.email === 'string' && user.email) || state.syncConnectedEmail || '';
          if (!email) return false;
          setAuthSession({
            email,
            token: state.authToken,
            user: {
              ...user,
              ...(typeof sumJson?.totalXp === 'number' ? { xp: sumJson.totalXp } : {}),
              ...(typeof sumJson?.streak === 'number' ? { streak: sumJson.streak } : {}),
            },
          });
          if (plansJson) mergeServerRevisionPlans(plansJson);
        }
        return Boolean(user);
      }

      const res = await fetch(rlLiveUrl('/api/auth/me', '/api/rl-proxy/me'), {
        credentials: 'include',
        headers,
      });
      if (res.status === 401 || res.status === 403) {
        setState((s) => ({ ...s, syncConnectedEmail: null, authToken: null, sessionCookie: null }));
        return false;
      }
      if (!res.ok) return false;
      const data = (await res.json()) as {
        user?: Record<string, unknown>;
        summary?: { totalXp?: number; streak?: number };
        revisionPlans?: unknown;
      };
      if (data.user) {
        const email =
          (typeof data.user.email === 'string' && data.user.email) || state.syncConnectedEmail || '';
        setAuthSession({
          email,
          token: state.authToken,
          sessionCookie: state.sessionCookie,
          user: {
            ...data.user,
            ...(typeof data.summary?.totalXp === 'number' ? { xp: data.summary.totalXp } : {}),
            ...(typeof data.summary?.streak === 'number' ? { streak: data.summary.streak } : {}),
          },
        });
        if (data.revisionPlans) mergeServerRevisionPlans(data.revisionPlans);
      }
      return true;
    } catch {
      return false;
    }
  };

  // Auto-sync live session from learning.resourcefullearning.co.uk on app launch
  useEffect(() => {
    if (state.authToken || state.sessionCookie || state.syncConnectedEmail) {
      void syncAccountFromServer();
    }
    // Run once on mount to verify live session freshness
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const logoutAccount = async () => {
    const headers: Record<string, string> = {};
    if (state.authToken) headers.Authorization = `Bearer ${state.authToken}`;
    if (state.sessionCookie && !isNativeMobileRuntime()) {
      headers['X-RL-Cookie'] = state.sessionCookie;
    }
    try {
      await fetch(rlLiveUrl('/api/auth/logout', '/api/rl-proxy/logout'), {
        method: 'POST',
        credentials: 'include',
        headers,
      });
    } catch {
      // Clear local session cleanly even if offline
    }
    localStorage.removeItem(STORAGE_KEY);
    setState({ ...DEFAULT_STATE, phase: 'welcome' });
    setOverlay({ type: 'none' });
    setActiveTab('home');
  };

  const resetAccount = () => {
    void logoutAccount();
  };

  const value = useMemo(
    () => ({
      state,
      liveCurriculum,
      resolvedSubjects,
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
      loadRileyConversation,
      deleteRileyConversation,
      askRileyWithPrompt,
      queuedRileyPrompt,
      consumeQueuedRileyPrompt,
      toggleDarkMode,
      updateBestScore,
      setSyncConnectedEmail,
      setAuthSession,
      loginAccount,
      registerAccount,
      syncAccountFromServer,
      logoutAccount,
      resetAccount,
    }),
    [state, liveCurriculum, resolvedSubjects, activeTab, overlay, dailyRewardModal, queuedRileyPrompt],
  );

  return <RLStoreContext.Provider value={value}>{children}</RLStoreContext.Provider>;
};

export function useRLStore(): RLStoreContextValue {
  const ctx = useContext(RLStoreContext);
  if (!ctx) throw new Error('useRLStore must be used inside RLStoreProvider');
  return ctx;
}
