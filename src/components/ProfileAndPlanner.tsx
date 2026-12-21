import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Bookmark,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Flame,
  Gift,
  HelpCircle,
  Laugh,
  Lightbulb,
  Lock,
  LogIn,
  LogOut,
  Moon,
  Plus,
  RefreshCw,
  Settings,
  ShieldCheck,
  Sparkles,
  Sun,
  Trash2,
  Trophy,
  User,
  X,
  Zap,
} from 'lucide-react';
import { TOPICS, YEAR_OPTIONS } from '../data/curriculum';
import { TROPHY_CATALOGUE } from '../data/rewardsAndGames';
import { useRLStore } from '../context/RLStoreContext';
import { usePWAInstall } from '../hooks/usePWAInstall';
import {
  APP_ICON_THEMES,
  BrandHeaderLockup,
  RL_ASSETS,
  SafeAssetImage,
  SubjectArtworkBadge,
} from './RLArtwork';

const AVATAR_CHOICES = [
  { id: 'riley-blue', label: 'Riley', src: RL_ASSETS.rileyAvatar },
  { id: 'riley-wave', label: 'Study Buddy', src: RL_ASSETS.rileyMascot },
  { id: 'rl-globe', label: 'Classic RL', src: RL_ASSETS.icons.classic },
  { id: 'rl-mascot', label: 'RL Mascot', src: RL_ASSETS.icons.mascot },
  { id: 'rl-summer', label: 'Summer', src: RL_ASSETS.icons.summer },
];

const getAvatarSrc = (avatarId?: string) =>
  AVATAR_CHOICES.find((a) => a.id === avatarId)?.src || RL_ASSETS.rileyAvatar;

const AccountAuthDialog: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { state, loginAccount, registerAccount } = useRLStore();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState(state.profile.name || '');
  const [email, setEmail] = useState(state.profile.email || '');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res =
        mode === 'login'
          ? await loginAccount(email, password)
          : await registerAccount({
              name: name || email.split('@')[0],
              email,
              password,
              yearGroup: state.profile.yearGroup,
              keyStage: state.profile.keyStage,
            });
      if (!res.ok) {
        setError(res.error || 'Unable to sign in.');
      } else {
        onClose();
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] bg-black/55 backdrop-blur-sm flex items-center justify-center p-4 pt-safe pb-safe">
      <div className="w-full max-w-md max-h-[88dvh] touch-scroll bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <BrandHeaderLockup />
          <button
            type="button"
            onClick={onClose}
            className="text-sm text-slate-500 hover:text-slate-900 dark:hover:text-white px-2 py-1"
          >
            Close
          </button>
        </div>

        <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 mb-4">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`py-2 rounded-lg text-xs font-semibold transition-colors ${
              mode === 'login'
                ? 'bg-white dark:bg-slate-900 text-[#0056D2] dark:text-sky-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
            }}
            className={`py-2 rounded-lg text-xs font-semibold transition-colors ${
              mode === 'register'
                ? 'bg-white dark:bg-slate-900 text-[#0056D2] dark:text-sky-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Create Account
          </button>
        </div>

        <h3 className="font-display text-lg font-bold text-[#0D1B3E] dark:text-white">
          {mode === 'login' ? 'Sign in to Resourceful Learning' : 'Create your RL account'}
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Connected live with learning.resourcefullearning.co.uk
        </p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          {mode === 'register' && (
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-[#0D1B3E] dark:text-white"
              />
            </div>
          )}
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-[#0D1B3E] dark:text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-[#0D1B3E] dark:text-white"
            />
          </div>
          {error && (
            <p className="text-xs text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 p-2.5 rounded-lg">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[46px] rounded-xl bg-[#0056D2] hover:bg-[#0046AD] text-white text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
          >
            <Lock className="w-4 h-4" />
            <span>
              {submitting
                ? 'Connecting...'
                : mode === 'login'
                ? 'Sign in & Sync'
                : 'Create Account & Sync'}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
};

function getTodayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function getMondayOfWeek(refDate: Date): Date {
  const d = new Date(refDate);
  const day = d.getDay(); // 0 = Sun, 1 = Mon...
  const diff = (day === 0 ? -6 : 1) - day;
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

export const ProfileHubView: React.FC = () => {
  const {
    state,
    setOverlay,
    claimDailyStreakOrReward,
    setPhase,
    toggleDarkMode,
    logoutAccount,
  } = useRLStore();

  const [brainAnswerShown, setBrainAnswerShown] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const profileLabel = state.profile.name.trim() || state.syncConnectedEmail || 'RL Learner';

  const completedTopicsCount = Object.values(state.topicProgress).filter((p) => p.quiz).length;
  const unlockedTrophies = TROPHY_CATALOGUE.filter((tr) =>
    TOPICS.some((t) => t.unitId === tr.unitId && state.topicProgress[t.id]?.quiz),
  ).length;
  const todayTasksCount = state.plannerTasks.filter(
    (t) => t.date === getTodayIso() && !t.completed,
  ).length;

  return (
    <div className="space-y-5 pb-8">
      {/* Header (PDF p.36) */}
      <div className="flex items-center justify-between gap-2">
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0D1B3E] dark:text-white">
          Profile
        </h1>
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={toggleDarkMode}
            aria-label="Toggle dark mode"
            className="min-w-[42px] min-h-[42px] rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center"
          >
            {state.darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
          </button>
          <button
            onClick={() => setOverlay({ type: 'settings' })}
            aria-label="Open settings"
            className="min-w-[42px] min-h-[42px] rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center"
          >
            <Settings className="w-4 h-4 text-slate-600 dark:text-slate-300" />
          </button>
        </div>
      </div>

      {/* Student Card */}
      <div className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3.5 min-w-0 flex-1">
          <SafeAssetImage
            src={getAvatarSrc(state.profile.avatarId)}
            alt={profileLabel}
            className="w-14 h-14 sm:w-16 sm:h-16 rounded-full object-cover border-2 border-[#0056D2]/20 shrink-0"
          />
          <div className="min-w-0 flex-1">
            <div className="font-display text-lg sm:text-xl font-extrabold text-[#0D1B3E] dark:text-white truncate">
              {profileLabel}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
              {state.profile.yearGroup} · {state.profile.keyStage.toUpperCase()}
              {state.profile.isPremium && ' · RL Premium'}
            </div>
            <div
              className={`text-xs mt-0.5 truncate ${
                state.syncConnectedEmail
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {state.syncConnectedEmail
                ? `Synced with ${state.syncConnectedEmail}`
                : 'Guest mode · Sign in to sync live progress'}
            </div>
          </div>
        </div>
        <button
          onClick={() => setOverlay({ type: 'settings' })}
          className="min-h-[40px] px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-[#0D1B3E] dark:text-white shrink-0"
        >
          Edit
        </button>
      </div>

      {/* Streak & Claim Reward Spec (PDF p.38) */}
      <div className="grid grid-cols-1 min-[340px]:grid-cols-2 gap-2.5 sm:gap-3">
        <button
          onClick={() => setOverlay({ type: 'progress' })}
          className="p-3.5 sm:p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center gap-3 text-left min-w-0"
        >
          <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-500 flex items-center justify-center shrink-0">
            <Flame className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="font-display font-extrabold text-sm sm:text-base text-[#0D1B3E] dark:text-white tabular-nums truncate">
              {state.streakCount} day streak
            </div>
            <div className="text-xs text-slate-500 truncate">
              {state.streakCount > 0 ? 'Keep it up!' : 'Start your streak'}
            </div>
          </div>
        </button>

        <button
          onClick={claimDailyStreakOrReward}
          className={`p-3.5 sm:p-4 rounded-2xl text-left flex items-center gap-3 transition-colors min-w-0 ${
            state.streakClaimedToday
              ? 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800'
              : 'bg-gradient-to-r from-[#0056D2] to-[#1D7AFC] text-white'
          }`}
        >
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              state.streakClaimedToday ? 'bg-sky-50 text-[#0056D2]' : 'bg-white/20 text-white'
            }`}
          >
            <Gift className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="font-display font-bold text-sm sm:text-base truncate">
              {state.streakClaimedToday ? 'Claim reward' : 'Claim streak'}
            </div>
            <div className={`text-xs truncate ${state.streakClaimedToday ? 'text-slate-500' : 'text-sky-100'}`}>
              Your daily reward is ready!
            </div>
          </div>
        </button>
      </div>

      {/* KPI Strip */}
      <button
        onClick={() => setOverlay({ type: 'progress' })}
        className="w-full p-3.5 sm:p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 grid grid-cols-3 gap-2 text-center"
      >
        <div className="min-w-0">
          <div className="font-display text-lg sm:text-xl font-extrabold tabular-nums text-[#0D1B3E] dark:text-white">
            {completedTopicsCount}
          </div>
          <div className="text-[11px] sm:text-xs text-slate-500 leading-tight">Topics completed</div>
        </div>
        <div className="min-w-0">
          <div className="font-display text-lg sm:text-xl font-extrabold tabular-nums text-[#0056D2] dark:text-sky-400">
            {state.xp.toLocaleString()}
          </div>
          <div className="text-[11px] sm:text-xs text-slate-500 leading-tight">Total XP</div>
        </div>
        <div className="min-w-0">
          <div className="font-display text-lg sm:text-xl font-extrabold tabular-nums text-amber-600 dark:text-amber-400">
            {unlockedTrophies}
          </div>
          <div className="text-[11px] sm:text-xs text-slate-500 leading-tight">Trophies</div>
        </div>
      </button>

      {/* My Learning Menu (PDF p.36) */}
      <section className="space-y-2.5">
        <h2 className="font-display text-base font-bold text-[#0D1B3E] dark:text-white">My Learning</h2>
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
          {[
            {
              title: 'My Planner',
              sub: 'Homework, revision and exams',
              badge:
                todayTasksCount > 0
                  ? `${todayTasksCount} due today`
                  : `${state.plannerTasks.filter((t) => !t.completed).length} tasks`,
              icon: Calendar,
              colorBg: 'bg-sky-50 dark:bg-sky-950/50 text-[#0056D2] dark:text-sky-400',
              action: () => setOverlay({ type: 'planner' }),
            },
            {
              title: 'My Progress',
              sub: 'Track your learning across subjects',
              icon: BarChart3,
              colorBg: 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400',
              action: () => setOverlay({ type: 'progress' }),
            },
            {
              title: 'My Achievements',
              sub: 'XP, trophies and rewards',
              icon: Trophy,
              colorBg: 'bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400',
              action: () => setOverlay({ type: 'achievements' }),
            },
            {
              title: 'Saved Resources',
              sub: 'Your saved lessons and materials',
              badge: `${state.savedTopicIds.length} saved`,
              icon: Bookmark,
              colorBg: 'bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400',
              action: () => setOverlay({ type: 'saved' }),
            },
          ].map((row) => (
            <button
              key={row.title}
              onClick={row.action}
              className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/40"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${row.colorBg}`}>
                  <row.icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="font-semibold text-sm text-[#0D1B3E] dark:text-white truncate">{row.title}</div>
                  <div className="text-xs text-slate-500 truncate">{row.sub}</div>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {row.badge && (
                  <span className="text-xs font-semibold text-[#0056D2] dark:text-sky-400 whitespace-nowrap">
                    {row.badge}
                  </span>
                )}
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Account 2-Column Grid (PDF p.36) */}
      <section className="space-y-2.5">
        <h2 className="font-display text-base font-bold text-[#0D1B3E] dark:text-white">Account</h2>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            onClick={() => (state.syncConnectedEmail ? setOverlay({ type: 'settings' }) : setShowAuthModal(true))}
            className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 text-left"
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-lg bg-sky-50 dark:bg-sky-950/50 text-[#0056D2] dark:text-sky-400 flex items-center justify-center shrink-0">
                {state.syncConnectedEmail ? <User className="w-4 h-4" /> : <LogIn className="w-4 h-4" />}
              </span>
              <span className="font-semibold text-xs sm:text-sm text-[#0D1B3E] dark:text-white truncate">
                {state.syncConnectedEmail ? 'My Account' : 'Sign in'}
              </span>
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          </button>
          <button
            onClick={() => setOverlay({ type: 'settings' })}
            className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 text-left"
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0">
                <Settings className="w-4 h-4" />
              </span>
              <span className="font-semibold text-xs sm:text-sm text-[#0D1B3E] dark:text-white truncate">
                Settings
              </span>
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          </button>
        </div>

        {state.syncConnectedEmail ? (
          <button
            disabled={loggingOut}
            onClick={async () => {
              setLoggingOut(true);
              await logoutAccount();
              setLoggingOut(false);
            }}
            className="w-full min-h-[46px] px-4 rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/60 text-rose-700 dark:text-rose-300 font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-60"
          >
            <LogOut className="w-4 h-4" />
            <span>{loggingOut ? 'Signing out...' : 'Log out'}</span>
          </button>
        ) : (
          <button
            onClick={() => setShowAuthModal(true)}
            className="w-full min-h-[46px] px-4 rounded-2xl bg-[#0056D2] hover:bg-[#0046AD] text-white font-semibold text-sm flex items-center justify-center gap-2"
          >
            <LogIn className="w-4 h-4" />
            <span>Sign in or Create RL Account</span>
          </button>
        )}
      </section>

      {/* Interactive Home Screen Widgets Preview (PDF p.39) */}
      <section className="space-y-3">
        <h2 className="font-display text-base font-bold text-[#0D1B3E] dark:text-white">
          Home Screen Widgets
        </h2>
        <div className="grid sm:grid-cols-2 gap-3">
          {/* My Day Widget (PDF p.39) */}
          <button
            onClick={() => setOverlay({ type: 'planner' })}
            className="p-4 rounded-2xl bg-gradient-to-br from-sky-50 to-blue-50 dark:from-sky-950/30 dark:to-blue-950/30 border border-sky-200 dark:border-sky-800/50 text-left space-y-2"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#0056D2] dark:text-sky-300">My Day</span>
              <Calendar className="w-4 h-4 text-[#0056D2]" />
            </div>
            <div className="font-display font-extrabold text-lg text-[#0D1B3E] dark:text-white tabular-nums">
              {todayTasksCount} {todayTasksCount === 1 ? 'task' : 'tasks'} today
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400">
              {todayTasksCount > 0
                ? state.plannerTasks.find((t) => t.date === getTodayIso() && !t.completed)?.title || 'Open planner'
                : 'All caught up — tap to add a task'}
            </div>
          </button>

          {/* Exam Countdown Widget (PDF p.39) */}
          <button
            onClick={() => setOverlay({ type: 'tool', toolId: 'exam-plan' })}
            className="p-4 rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/30 dark:to-teal-950/30 border border-emerald-200 dark:border-emerald-800/50 text-left space-y-2"
          >
            {(() => {
              const todayMs = new Date(`${getTodayIso()}T00:00:00`).getTime();
              const nextExam = state.plannerTasks
                .filter((t) => t.type === 'Exam' && !t.completed)
                .sort((a, b) => a.date.localeCompare(b.date))[0];
              const daysLeft = nextExam
                ? Math.max(0, Math.round((new Date(`${nextExam.date}T00:00:00`).getTime() - todayMs) / 86400000))
                : null;
              return (
                <>
                  <div className="text-xs font-bold text-emerald-700 dark:text-emerald-300">Exam Countdown</div>
                  <div className="font-display font-extrabold text-lg text-[#0D1B3E] dark:text-white tabular-nums">
                    {daysLeft !== null ? `${daysLeft} days left` : 'Set exam date'}
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-400 truncate">
                    {nextExam ? nextExam.title : 'Tap to plan your upcoming exams'}
                  </div>
                </>
              );
            })()}
          </button>

          <div className="p-4 rounded-2xl bg-gradient-to-br from-violet-50 to-purple-50 dark:from-violet-950/30 dark:to-purple-950/30 border border-purple-200 dark:border-purple-800/50 space-y-2.5">
            <div className="text-xs font-bold text-purple-700 dark:text-purple-300">Brain Boost</div>
            <div className="font-bold text-sm text-[#0D1B3E] dark:text-white">
              Which number becomes smaller when you turn it upside down?
            </div>
            {brainAnswerShown ? (
              <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                Answer: 9 (turns into 6!)
              </div>
            ) : (
              <button
                onClick={() => setBrainAnswerShown(true)}
                className="px-3.5 py-1.5 rounded-xl bg-purple-600 text-white text-xs font-semibold"
              >
                Reveal answer →
              </button>
            )}
          </div>

          <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/30 dark:to-orange-950/30 border border-amber-200 dark:border-amber-800/50 flex items-center justify-between gap-3">
            <div>
              <div className="font-display font-extrabold text-lg text-[#0D1B3E] dark:text-white">
                {state.streakCount}-day streak
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                M · T · W · T · F · S · S
              </div>
              <button
                onClick={claimDailyStreakOrReward}
                className="mt-2.5 px-3.5 py-1.5 rounded-xl bg-[#0056D2] text-white text-xs font-semibold"
              >
                {state.streakClaimedToday ? 'Claim reward →' : 'Claim streak →'}
              </button>
            </div>
            <Flame className="w-10 h-10 text-amber-500 shrink-0" />
          </div>
        </div>
      </section>

      <button
        onClick={() => setPhase('onboarding')}
        className="w-full px-4 py-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between text-left"
      >
        <span className="flex items-center gap-3 text-sm font-semibold text-[#0056D2]">
          <RefreshCw className="w-4 h-4" />
          <span>Update Year Group &amp; Preferences</span>
        </span>
        <ArrowRight className="w-4 h-4 text-slate-400" />
      </button>

      {showAuthModal && <AccountAuthDialog onClose={() => setShowAuthModal(false)} />}
    </div>
  );
};

// DAILY REWARD MODAL (PDF p.38)
export const DailyRewardModal: React.FC = () => {
  const { dailyRewardModal, closeDailyRewardModal } = useRLStore();
  if (!dailyRewardModal) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-sm max-h-[90dvh] touch-scroll bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 text-center space-y-4 shadow-xl">
        <div className="flex justify-end">
          <button onClick={closeDailyRewardModal} aria-label="Close" className="p-1">
            <X className="w-5 h-5 text-slate-400" />
          </button>
        </div>
        {dailyRewardModal.type === 'meme' ? (
          <SafeAssetImage
            src={RL_ASSETS.revisionMeme}
            alt="Revision Meme"
            className="w-full max-h-48 rounded-2xl object-contain bg-slate-950 mx-auto"
          />
        ) : dailyRewardModal.type === 'xp' ? (
          <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-[#0056D2] to-amber-400 text-white flex flex-col items-center justify-center mx-auto shadow-sm">
            <Zap className="w-7 h-7 mb-0.5 fill-current" />
            <span className="font-display font-extrabold text-lg">+10 XP</span>
          </div>
        ) : dailyRewardModal.type === 'joke' ? (
          <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-amber-300 to-orange-400 text-slate-900 flex items-center justify-center mx-auto">
            <Laugh className="w-10 h-10" />
          </div>
        ) : dailyRewardModal.type === 'riddle' ? (
          <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-purple-500 to-indigo-600 text-white flex items-center justify-center mx-auto">
            <HelpCircle className="w-10 h-10" />
          </div>
        ) : (
          <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-amber-400 to-yellow-500 text-white flex items-center justify-center mx-auto">
            <Lightbulb className="w-10 h-10" />
          </div>
        )}
        <div>
          <h3 className="font-display text-2xl font-extrabold text-[#0D1B3E] dark:text-white">
            {dailyRewardModal.title}
          </h3>
          <p className="text-xs text-slate-500 mt-1">{dailyRewardModal.subtitle}</p>
        </div>
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 text-sm text-[#0D1B3E] dark:text-slate-100 whitespace-pre-line">
          {dailyRewardModal.body}
        </div>
        <button
          onClick={closeDailyRewardModal}
          className="w-full min-h-[46px] rounded-xl bg-[#0056D2] text-white font-semibold text-sm"
        >
          Awesome!
        </button>
      </div>
    </div>
  );
};

// MY PLANNER MODAL (PDF p.36)
export const MyPlannerModal: React.FC = () => {
  const {
    state,
    resolvedSubjects,
    setOverlay,
    addPlannerTask,
    togglePlannerTask,
    deletePlannerTask,
  } = useRLStore();

  const todayStr = getTodayIso();
  const [weekOffset, setWeekOffset] = useState(0);
  const [selectedDate, setSelectedDate] = useState(todayStr);

  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState(resolvedSubjects[0]?.name || 'Maths');
  const [type, setType] = useState<'Homework' | 'Revision' | 'Exam' | 'Quiz'>('Homework');
  const [date, setDate] = useState(todayStr);
  const [time, setTime] = useState('16:00');
  const [reminder, setReminder] = useState(true);
  const [notes, setNotes] = useState('');

  const weekDays = useMemo(() => {
    const base = new Date();
    base.setDate(base.getDate() + weekOffset * 7);
    const monday = getMondayOfWeek(base);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      const iso = d.toISOString().slice(0, 10);
      return {
        iso,
        shortDay: d.toLocaleDateString('en-GB', { weekday: 'short' }),
        dayNum: d.getDate(),
        hasTask: state.plannerTasks.some((t) => t.date === iso),
      };
    });
  }, [weekOffset, state.plannerTasks]);

  const monthHeading = useMemo(() => {
    const mid = new Date(weekDays[2]?.iso || todayStr);
    return mid.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
  }, [weekDays, todayStr]);

  const selectedDayTasks = state.plannerTasks.filter((t) => t.date === selectedDate);
  const selectedDayDone = selectedDayTasks.filter((t) => t.completed).length;
  const upcomingTasks = state.plannerTasks
    .filter((t) => t.date > selectedDate)
    .sort((a, b) => a.date.localeCompare(b.date));

  return (
    <div className="fixed inset-y-0 left-1/2 -translate-x-1/2 w-full sm:max-w-[430px] z-50 bg-[#F6F9FE] dark:bg-slate-950 touch-scroll pt-safe pb-safe sm:shadow-2xl">
      <div className="px-4 py-4 space-y-5 pb-28">
        <div className="flex items-center justify-between">
          <button
            onClick={() => setOverlay({ type: 'none' })}
            className="min-w-[44px] min-h-[44px] rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="text-center">
            <div className="font-display font-bold text-base">My Planner</div>
            <div className="text-[11px] text-slate-500">Your tasks, homework and key dates</div>
          </div>
          <div className="w-10" />
        </div>

        {/* Streak callout with Riley */}
        <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Flame className="w-6 h-6 text-amber-500 shrink-0" />
            <div>
              <div className="font-bold text-sm">{state.streakCount} day streak</div>
              <div className="text-xs text-slate-600 dark:text-slate-400">
                {state.streakCount > 0
                  ? 'Keep learning to grow your streak!'
                  : 'Complete a task or lesson today to start!'}
              </div>
            </div>
          </div>
          <SafeAssetImage
            src={RL_ASSETS.rileyAvatar}
            alt="Riley"
            className="w-10 h-10 rounded-full object-cover shrink-0"
          />
        </div>

        {/* Week Strip (PDF p.36 middle) */}
        <div className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setWeekOffset((w) => w - 1)}
              aria-label="Previous week"
              className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-display font-bold text-sm text-[#0D1B3E] dark:text-white">
              {monthHeading}
            </span>
            <button
              onClick={() => setWeekOffset((w) => w + 1)}
              aria-label="Next week"
              className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center">
            {weekDays.map((wd) => {
              const active = wd.iso === selectedDate;
              return (
                <button
                  key={wd.iso}
                  onClick={() => {
                    setSelectedDate(wd.iso);
                    setDate(wd.iso);
                  }}
                  className={`py-2 rounded-2xl flex flex-col items-center gap-1 transition-colors ${
                    active
                      ? 'bg-[#0056D2] text-white'
                      : wd.iso === todayStr
                      ? 'bg-sky-50 dark:bg-sky-950/40 text-[#0056D2] dark:text-sky-300'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <span className="text-[10px] font-medium opacity-80">{wd.shortDay}</span>
                  <span className="font-display font-bold text-sm tabular-nums">{wd.dayNum}</span>
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      wd.hasTask
                        ? active
                          ? 'bg-white'
                          : 'bg-[#0056D2]'
                        : 'bg-transparent'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Day Tasks */}
        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-lg">
              {selectedDate === todayStr
                ? 'Today'
                : new Date(selectedDate).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}
            </h2>
            <span className="text-xs font-semibold text-slate-500 tabular-nums">
              {selectedDayDone} of {selectedDayTasks.length} completed
            </span>
          </div>

          {selectedDayTasks.length === 0 ? (
            <div className="py-6 text-center text-xs text-slate-500">
              No tasks scheduled for this day yet. Tap &ldquo;+ Add task&rdquo; below to plan your homework or revision.
            </div>
          ) : (
            <div className="space-y-2">
              {selectedDayTasks.map((task) => (
                <div
                  key={task.id}
                  className="p-3 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3"
                >
                  <button
                    onClick={() => togglePlannerTask(task.id)}
                    className="flex items-center gap-3 text-left flex-1 min-w-0"
                  >
                    <span
                      className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 ${
                        task.completed
                          ? 'bg-[#0056D2] border-[#0056D2] text-white'
                          : 'border-slate-300 dark:border-slate-600'
                      }`}
                    >
                      {task.completed && <Check className="w-4 h-4" />}
                    </span>
                    <div className="min-w-0">
                      <div
                        className={`text-sm font-semibold truncate ${
                          task.completed ? 'line-through text-slate-400' : 'text-[#0D1B3E] dark:text-white'
                        }`}
                      >
                        {task.title}
                      </div>
                      <div className="text-xs text-slate-500">
                        {task.subject} · {task.type} {task.time ? `· ${task.time}` : ''}
                      </div>
                    </div>
                  </button>
                  <button
                    onClick={() => deletePlannerTask(task.id)}
                    aria-label="Delete task"
                    className="p-2 text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Upcoming */}
        <div className="space-y-2.5">
          <h2 className="font-display font-bold text-base">Upcoming</h2>
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
            {upcomingTasks.length === 0 ? (
              <div className="px-4 py-5 text-xs text-slate-500 text-center">
                No upcoming deadlines scheduled after this date.
              </div>
            ) : (
              upcomingTasks.map((t) => (
                <div key={t.id} className="px-4 py-3.5 flex items-center justify-between gap-3">
                  <button
                    onClick={() => togglePlannerTask(t.id)}
                    className="flex items-center gap-3 text-left flex-1 min-w-0"
                  >
                    <Calendar className="w-5 h-5 text-[#0056D2] shrink-0" />
                    <div className="min-w-0">
                      <div className={`text-sm font-semibold truncate ${t.completed ? 'line-through text-slate-400' : ''}`}>
                        {t.title}
                      </div>
                      <div className="text-xs text-slate-500 truncate">
                        {t.date} · {t.subject} · {t.type}
                      </div>
                    </div>
                  </button>
                  <button
                    onClick={() => deletePlannerTask(t.id)}
                    aria-label="Delete task"
                    className="p-2 text-slate-400 hover:text-rose-600 shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Fixed Bottom Add Task CTA (PDF p.36) */}
      <div className="sticky bottom-0 px-4 py-3 bg-[#F6F9FE]/95 dark:bg-slate-950/95 backdrop-blur-sm border-t border-slate-200/70 dark:border-slate-800">
        <button
          onClick={() => setShowAdd(true)}
          className="w-full min-h-[48px] rounded-2xl bg-[#0056D2] hover:bg-[#0046AD] text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-sm"
        >
          <Plus className="w-5 h-5" />
          <span>Add task</span>
        </button>
      </div>

      {/* Add Task Sheet (PDF p.36 right) */}
      {showAdd && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!title.trim()) return;
              addPlannerTask({ title: title.trim(), subject, type, date, time, reminder, notes });
              setSelectedDate(date);
              setTitle('');
              setNotes('');
              setShowAdd(false);
            }}
            className="w-full max-w-md max-h-[88dvh] touch-scroll bg-white dark:bg-slate-900 rounded-3xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-lg">Add Task</h3>
              <button type="button" onClick={() => setShowAdd(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Task name *
              </label>
              <input
                required
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Maths homework"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Subject
                </label>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                >
                  {resolvedSubjects.map((s) => (
                    <option key={s.id} value={s.name}>{s.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Type
                </label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as 'Homework' | 'Revision' | 'Exam' | 'Quiz')}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                >
                  <option>Homework</option>
                  <option>Revision</option>
                  <option>Exam</option>
                  <option>Quiz</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-3">
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full min-w-0 min-h-[44px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              />
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full min-w-0 min-h-[44px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              />
            </div>
            <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs font-semibold">
              <span>Reminder (10 minutes before)</span>
              <input
                type="checkbox"
                checked={reminder}
                onChange={(e) => setReminder(e.target.checked)}
                className="w-4 h-4 accent-[#0056D2]"
              />
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add any extra details... (optional)"
              className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
            />
            <button
              type="submit"
              className="w-full min-h-[46px] rounded-xl bg-[#0056D2] text-white font-semibold text-sm"
            >
              Add task
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

// MY PROGRESS & ACHIEVEMENTS MODALS (PDF p.37)
export const ProgressAndAchievementsModal: React.FC<{ mode: 'progress' | 'achievements' | 'saved' }> = ({
  mode,
}) => {
  const { state, resolvedSubjects, setOverlay, toggleSaveTopic } = useRLStore();
  const [achieveTab, setAchieveTab] = useState<'trophies' | 'achievements'>('trophies');

  const level = Math.floor(state.xp / 200) + 1;
  const xpIntoLevel = state.xp % 200;

  const completedTopicsCount = Object.values(state.topicProgress).filter((p) => p.quiz).length;
  const activitiesCompleted = Object.values(state.activityLog).reduce((sum, n) => sum + n, 0);

  // Real Mon–Sun bars derived from state.activityLog
  const weeklyBars = useMemo(() => {
    const monday = getMondayOfWeek(new Date());
    const days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      const iso = d.toISOString().slice(0, 10);
      return {
        day: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i],
        count: state.activityLog[iso] ?? 0,
      };
    });
    const maxCount = Math.max(1, ...days.map((d) => d.count));
    return days.map((d) => ({
      ...d,
      heightPct: d.count > 0 ? Math.max(18, Math.round((d.count / maxCount) * 100)) : 8,
    }));
  }, [state.activityLog]);

  // Real per-subject completion %
  const subjectProgressRows = useMemo(() => {
    return resolvedSubjects
      .filter((s) => state.profile.subjects.includes(s.id))
      .slice(0, 4)
      .map((s) => {
        const subTopics = TOPICS.filter((t) => t.subjectId === s.id);
        const totalStages = Math.max(1, subTopics.length * 4);
        const doneStages = subTopics.reduce((acc, t) => {
          const p = state.topicProgress[t.id];
          if (!p) return acc;
          return acc + (p.video ? 1 : 0) + (p.slides ? 1 : 0) + (p.practise ? 1 : 0) + (p.quiz ? 1 : 0);
        }, 0);
        const doneTopics = subTopics.filter((t) => state.topicProgress[t.id]?.quiz).length;
        const pct = subTopics.length ? Math.round((doneStages / totalStages) * 100) : 0;
        return { subject: s, doneTopics, totalTopics: subTopics.length, pct };
      });
  }, [resolvedSubjects, state.profile.subjects, state.topicProgress]);

  const continueTopic = useMemo(() => {
    return TOPICS.find((t) => !state.topicProgress[t.id]?.quiz) || TOPICS[0];
  }, [state.topicProgress]);

  const trophyStates = useMemo(() => {
    return TROPHY_CATALOGUE.map((tr) => ({
      ...tr,
      unlocked: TOPICS.some((t) => t.unitId === tr.unitId && state.topicProgress[t.id]?.quiz),
    }));
  }, [state.topicProgress]);

  const unlockedCount = trophyStates.filter((t) => t.unlocked).length;
  const nextLockedTrophy = trophyStates.find((t) => !t.unlocked);

  const achievementsList = [
    {
      title: 'First Step',
      desc: 'Complete your first learning activity',
      done: activitiesCompleted >= 1,
    },
    {
      title: 'Quiz Finisher',
      desc: 'Complete your first topic quiz',
      done: completedTopicsCount >= 1,
    },
    {
      title: '5-Day Streak',
      desc: 'Learn 5 days in a row',
      done: state.streakCount >= 5,
    },
    {
      title: 'Daily 5 Finisher',
      desc: 'Finish all 5 Daily 5 questions in a day',
      done: state.daily5CompletedIds.length >= 5,
    },
    {
      title: '100 XP Club',
      desc: 'Earn 100 XP across lessons and quizzes',
      done: state.xp >= 100,
    },
    {
      title: 'English Hub Scholar',
      desc: 'Complete an English Literature section',
      done: state.englishCompletedSections.length >= 1,
    },
  ];

  return (
    <div className="fixed inset-y-0 left-1/2 -translate-x-1/2 w-full sm:max-w-[430px] z-50 bg-[#F6F9FE] dark:bg-slate-950 touch-scroll pt-safe pb-safe sm:shadow-2xl">
      <div className="px-4 py-4 space-y-5 pb-12">
        <div className="flex items-center justify-between">
          <button
            onClick={() => setOverlay({ type: 'none' })}
            className="min-w-[44px] min-h-[44px] rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <span className="font-display font-bold text-base">
            {mode === 'progress'
              ? 'My Progress'
              : mode === 'achievements'
              ? 'My Achievements'
              : 'Saved Resources'}
          </span>
          <div className="w-10" />
        </div>

        {mode === 'progress' && (
          <>
            <div className="p-5 rounded-3xl bg-gradient-to-r from-[#0056D2] to-[#1D7AFC] text-white space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="font-display text-2xl font-extrabold">Level {level}</div>
                  <div className="text-xs text-sky-100 tabular-nums">{state.xp.toLocaleString()} XP</div>
                </div>
                <span className="text-xs font-semibold tabular-nums bg-white/15 px-3 py-1 rounded-full">
                  {200 - xpIntoLevel} XP to Level {level + 1}
                </span>
              </div>
              <div className="h-2.5 bg-white/20 rounded-full overflow-hidden">
                <div className="h-full bg-white rounded-full transition-all" style={{ width: `${(xpIntoLevel / 200) * 100}%` }} />
              </div>
            </div>

            {/* Your learning this week (PDF p.37) */}
            <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
              <h2 className="font-display font-bold text-base">Your learning this week</h2>
              <div className="grid grid-cols-[auto_1fr] gap-4 items-end">
                <div className="space-y-2.5 pr-2">
                  <div>
                    <div className="font-display text-xl font-extrabold tabular-nums text-[#0D1B3E] dark:text-white">
                      {completedTopicsCount}
                    </div>
                    <div className="text-[11px] text-slate-500 leading-tight">Topics completed</div>
                  </div>
                  <div>
                    <div className="font-display text-xl font-extrabold tabular-nums text-[#0056D2] dark:text-sky-400">
                      {activitiesCompleted}
                    </div>
                    <div className="text-[11px] text-slate-500 leading-tight">Activities completed</div>
                  </div>
                </div>

                <div className="grid grid-cols-7 gap-1.5 items-end h-24 pt-2">
                  {weeklyBars.map((bar) => (
                    <div key={bar.day} className="flex flex-col items-center gap-1.5 h-full justify-end">
                      <div
                        title={`${bar.day}: ${bar.count} activities`}
                        className={`w-full max-w-[20px] rounded-t-lg transition-all ${
                          bar.count > 0 ? 'bg-[#0056D2]' : 'bg-slate-200 dark:bg-slate-800'
                        }`}
                        style={{ height: `${bar.heightPct}%` }}
                      />
                      <span className="text-[10px] text-slate-500">{bar.day}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Subject Progress (PDF p.37) */}
            <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3.5">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-base">Subject Progress</h2>
                <button
                  onClick={() => setOverlay({ type: 'none' })}
                  className="text-xs font-semibold text-[#0056D2]"
                >
                  See all subjects →
                </button>
              </div>
              {subjectProgressRows.map(({ subject, doneTopics, totalTopics, pct }) => (
                <button
                  key={subject.id}
                  onClick={() => setOverlay({ type: 'subject', subjectId: subject.id })}
                  className="w-full text-left flex items-center gap-3 py-1"
                >
                  <SubjectArtworkBadge
                    iconKey={subject.iconKey}
                    imageUrl={subject.imageUrl}
                    accentBg={subject.accentBg}
                    accentText={subject.accentText}
                    name={subject.name}
                    boxClassName="w-9 h-9 rounded-xl"
                    iconClassName="w-4 h-4"
                  />
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="truncate">{subject.name}</span>
                      <span className="tabular-nums text-slate-500">
                        {doneTopics}/{totalTopics} · {pct}%
                      </span>
                    </div>
                    <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-[#0056D2] rounded-full transition-all" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                </button>
              ))}
            </div>

            {/* Keep it going! (PDF p.37) */}
            {continueTopic && (
              <div className="p-4 rounded-3xl bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-950/30 dark:to-orange-950/30 border border-amber-200 dark:border-amber-800/50 flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-amber-700 dark:text-amber-400">
                    <Flame className="w-4 h-4" />
                    <span>Keep it going!</span>
                  </div>
                  <div className="font-display font-bold text-sm text-[#0D1B3E] dark:text-white truncate mt-0.5">
                    {continueTopic.title}
                  </div>
                  <button
                    onClick={() => setOverlay({ type: 'topic', topicId: continueTopic.id })}
                    className="mt-2.5 min-h-[36px] px-3.5 py-1.5 rounded-full bg-[#0056D2] text-white text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <span>Continue learning →</span>
                  </button>
                </div>
                <SafeAssetImage
                  src={RL_ASSETS.rileyAvatar}
                  alt="Riley"
                  className="w-14 h-14 rounded-2xl object-cover shrink-0"
                />
              </div>
            )}
          </>
        )}

        {mode === 'achievements' && (
          <div className="space-y-4">
            <div className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
              <div>
                <div className="font-display font-extrabold text-lg">Level {level}</div>
                <div className="text-xs text-slate-500 tabular-nums">{state.xp.toLocaleString()} XP</div>
              </div>
              <div className="flex-1 max-w-[160px] space-y-1">
                <div className="text-[11px] text-right text-slate-500 tabular-nums">
                  {200 - xpIntoLevel} XP to Level {level + 1}
                </div>
                <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-[#0056D2] rounded-full" style={{ width: `${(xpIntoLevel / 200) * 100}%` }} />
                </div>
              </div>
            </div>

            {/* Trophies / Achievements toggle tabs (PDF p.37) */}
            <div className="grid grid-cols-2 p-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <button
                onClick={() => setAchieveTab('trophies')}
                className={`py-2 rounded-lg text-xs font-semibold ${
                  achieveTab === 'trophies'
                    ? 'bg-sky-50 dark:bg-sky-950/60 text-[#0056D2] dark:text-sky-300'
                    : 'text-slate-500'
                }`}
              >
                Trophies ({unlockedCount}/{trophyStates.length})
              </button>
              <button
                onClick={() => setAchieveTab('achievements')}
                className={`py-2 rounded-lg text-xs font-semibold ${
                  achieveTab === 'achievements'
                    ? 'bg-sky-50 dark:bg-sky-950/60 text-[#0056D2] dark:text-sky-300'
                    : 'text-slate-500'
                }`}
              >
                Achievements
              </button>
            </div>

            {achieveTab === 'trophies' ? (
              <>
                <div className="grid grid-cols-2 gap-3">
                  {trophyStates.map((tr) => (
                    <div
                      key={tr.id}
                      className={`p-4 rounded-3xl bg-white dark:bg-slate-900 border text-center space-y-2.5 relative ${
                        tr.unlocked
                          ? 'border-sky-200 dark:border-sky-800'
                          : 'border-slate-200 dark:border-slate-800 opacity-75'
                      }`}
                    >
                      <span
                        className={`absolute top-3 right-3 w-5 h-5 rounded-full flex items-center justify-center ${
                          tr.unlocked
                            ? 'bg-[#0056D2] text-white'
                            : 'bg-slate-200 dark:bg-slate-800 text-slate-400'
                        }`}
                      >
                        {tr.unlocked ? <Check className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                      </span>
                      <div
                        className={`w-14 h-14 rounded-2xl flex items-center justify-center mx-auto ${
                          tr.unlocked
                            ? `bg-gradient-to-br ${tr.color} text-white`
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                        }`}
                      >
                        <Trophy className="w-7 h-7" />
                      </div>
                      <div className="font-display font-bold text-sm">{tr.title}</div>
                      <div className="text-xs text-slate-500">{tr.subtitle}</div>
                    </div>
                  ))}
                </div>

                {nextLockedTrophy && (
                  <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-bold text-[#0056D2]">Next Trophy</div>
                      <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                        Complete the quiz in <strong>{nextLockedTrophy.title}</strong> to unlock this trophy.
                      </div>
                    </div>
                    <div className="w-11 h-11 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center shrink-0">
                      <Lock className="w-5 h-5" />
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="space-y-2.5">
                {achievementsList.map((a) => (
                  <div
                    key={a.title}
                    className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="font-bold text-sm text-[#0D1B3E] dark:text-white">{a.title}</div>
                      <div className="text-xs text-slate-500">{a.desc}</div>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold shrink-0 ${
                        a.done
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                          : 'bg-slate-100 text-slate-500 dark:bg-slate-800'
                      }`}
                    >
                      {a.done ? 'Earned ✓' : 'In progress'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {mode === 'saved' && (
          <div className="space-y-3">
            {state.savedTopicIds.length === 0 ? (
              <div className="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center text-sm text-slate-500">
                No saved resources yet. Tap the bookmark icon inside any lesson to save it here.
              </div>
            ) : (
              state.savedTopicIds.map((id) => {
                const t = TOPICS.find((item) => item.id === id);
                if (!t) return null;
                return (
                  <div
                    key={id}
                    className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3"
                  >
                    <button
                      onClick={() => setOverlay({ type: 'topic', topicId: t.id })}
                      className="text-left flex-1"
                    >
                      <div className="font-bold text-sm">{t.title}</div>
                      <div className="text-xs text-slate-500">{t.yearLabel}</div>
                    </button>
                    <button
                      onClick={() => toggleSaveTopic(id)}
                      className="text-xs text-rose-600 font-semibold px-2 py-1"
                    >
                      Remove
                    </button>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
};

// SETTINGS, COMPLIANCE & APP STORE / BACKEND SYNC MODAL (PDF p.2-3, p.47)
export const SettingsModal: React.FC = () => {
  const {
    state,
    setOverlay,
    updateProfile,
    setYearAndKeyStage,
    setAppIconTheme,
    toggleDarkMode,
    syncAccountFromServer,
    logoutAccount,
    resetAccount,
  } = useRLStore();

  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [restoreMsg, setRestoreMsg] = useState('');
  const [syncingNow, setSyncingNow] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleSyncNow = async () => {
    setSyncingNow(true);
    const ok = await syncAccountFromServer();
    setSyncingNow(false);
    setRestoreMsg(
      ok
        ? 'Account synced with learning.resourcefullearning.co.uk.'
        : 'Sign in with your Resourceful Learning account to enable cloud sync.',
    );
  };

  return (
    <div className="fixed inset-y-0 left-1/2 -translate-x-1/2 w-full sm:max-w-[430px] z-50 bg-[#F6F9FE] dark:bg-slate-950 touch-scroll pt-safe pb-safe sm:shadow-2xl">
      <div className="px-4 py-4 space-y-5 pb-12">
        <div className="flex items-center justify-between">
          <button
            onClick={() => setOverlay({ type: 'none' })}
            className="min-w-[44px] min-h-[44px] rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <span className="font-display font-bold text-base">Account &amp; Settings</span>
          <div className="w-10" />
        </div>

        {/* Profile Edit */}
        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
          <h2 className="font-display font-bold text-base">Student Details</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-slate-500 mb-1">Display Name</label>
              <input
                type="text"
                value={state.profile.name}
                onChange={(e) => updateProfile({ name: e.target.value })}
                className="w-full min-h-[42px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">Year Group &amp; Key Stage</label>
              <select
                value={state.profile.yearGroup}
                onChange={(e) => setYearAndKeyStage(e.target.value)}
                className="w-full min-h-[42px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              >
                {YEAR_OPTIONS.map((y) => (
                  <option key={y.label} value={y.label}>{y.badge}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="space-y-2 pt-1">
            <label className="block text-xs text-slate-500">Profile Avatar</label>
            <div className="grid grid-cols-5 gap-2">
              {AVATAR_CHOICES.map((av) => {
                const active = (state.profile.avatarId || 'riley-blue') === av.id;
                return (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => updateProfile({ avatarId: av.id })}
                    className={`p-1 rounded-2xl border transition-colors ${
                      active ? 'border-[#0056D2] bg-sky-50 dark:bg-sky-950/40' : 'border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <SafeAssetImage
                      src={av.src}
                      alt={av.label}
                      className="w-11 h-11 rounded-full object-cover mx-auto"
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Seasonal App Icon Personalisation (PDF p.2-3) */}
        <div className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
          <h2 className="font-display font-bold text-base">App Icon Style</h2>
          <div className="grid grid-cols-4 gap-1.5 sm:gap-2.5">
            {APP_ICON_THEMES.map((theme) => {
              const active = state.profile.appIconTheme === theme.id;
              return (
                <button
                  key={theme.id}
                  onClick={() => setAppIconTheme(theme.id)}
                  className={`p-1.5 sm:p-2 rounded-2xl border text-center space-y-1.5 min-w-0 ${
                    active ? 'border-[#0056D2] bg-sky-50/70 dark:bg-sky-950/30' : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <SafeAssetImage
                    src={theme.image}
                    alt={theme.label}
                    className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl object-cover mx-auto shadow-xs"
                  />
                  <div className="text-[10px] sm:text-[11px] font-semibold truncate">{theme.label}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Appearance & PWA Install */}
        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-semibold text-sm">Dark Mode</div>
              <div className="text-xs text-slate-500">Switch between light and dark surfaces</div>
            </div>
            <button
              onClick={toggleDarkMode}
              className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold"
            >
              {state.darkMode ? 'Dark On' : 'Light On'}
            </button>
          </div>

          {!isInstalled && (
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
              <div>
                <div className="font-semibold text-sm">Install RL App (Android &amp; iOS)</div>
                <div className="text-xs text-slate-500">
                  {isIOS
                    ? 'iOS Safari: Tap Share → Add to Home Screen'
                    : isInstallable
                    ? 'Ready to install directly to your home screen'
                    : 'Android Chrome: Menu (⋮) → Install app / Add to Home screen'}
                </div>
              </div>
              {isInstallable && (
                <button
                  onClick={() => void install()}
                  className="px-4 py-2 rounded-xl bg-[#0056D2] text-white text-xs font-semibold shrink-0"
                >
                  Install App
                </button>
              )}
            </div>
          )}
        </div>

        {/* Store Compliance & Account Safety (PDF p.47) */}
        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
          <h2 className="font-display font-bold text-base">Account Sync &amp; Privacy</h2>
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-slate-600 dark:text-slate-400 truncate">
              {state.syncConnectedEmail
                ? `Signed in: ${state.syncConnectedEmail}`
                : 'Not signed in (sign in to sync across devices)'}
            </span>
            <span
              className={`inline-flex items-center gap-1 text-xs font-semibold shrink-0 ${
                state.syncConnectedEmail ? 'text-emerald-600' : 'text-slate-500'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{state.syncConnectedEmail ? 'Connected' : 'Guest'}</span>
            </span>
          </div>
          <div className="flex flex-wrap gap-2.5 pt-1">
            {state.syncConnectedEmail ? (
              <>
                <button
                  disabled={syncingNow}
                  onClick={handleSyncNow}
                  className="px-3.5 py-2 rounded-xl bg-[#0056D2] text-white text-xs font-semibold disabled:opacity-50"
                >
                  {syncingNow ? 'Syncing...' : 'Sync Now'}
                </button>
                <button
                  disabled={loggingOut}
                  onClick={async () => {
                    setLoggingOut(true);
                    await logoutAccount();
                    setLoggingOut(false);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-300 text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-50"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{loggingOut ? 'Signing out...' : 'Log out'}</span>
                </button>
              </>
            ) : (
              <button
                onClick={() => setShowAuthModal(true)}
                className="px-3.5 py-2 rounded-xl bg-[#0056D2] text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign in / Create Account</span>
              </button>
            )}
            <a
              href="https://learning.resourcefullearning.co.uk/privacy-policy"
              target="_blank"
              rel="noreferrer"
              className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold"
            >
              Privacy Policy
            </a>
            <button
              onClick={async () => {
                setSyncingNow(true);
                const ok = await syncAccountFromServer();
                setSyncingNow(false);
                setRestoreMsg(
                  ok
                    ? 'Subscription & account entitlements restored from Resourceful Learning.'
                    : 'No active purchase session found. Sign in to restore your RL Premium plan.',
                );
              }}
              className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold"
            >
              Restore Purchases
            </button>
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="px-3.5 py-2 rounded-xl border border-rose-200 text-rose-600 text-xs font-semibold"
            >
              Delete / Reset Account
            </button>
          </div>
          {restoreMsg && <p className="text-xs text-emerald-600 font-semibold">{restoreMsg}</p>}
          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed pt-1">
            No ads or third-party tracking. AI responses follow UK safeguarding rules — use the Report button inside Ask Riley if any reply looks unsuitable.
          </p>
        </div>

        {/* Open on Resourceful Learning Web (PDF p.48-52) */}
        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
          <h2 className="font-display font-bold text-base">Resourceful Learning Website</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Access full worksheets, calendar sync, parent/teacher tools and account deletion on the web.
          </p>
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: 'RL Dashboard', url: 'https://learning.resourcefullearning.co.uk/' },
              { label: 'Skill Quest Web', url: 'https://learning.resourcefullearning.co.uk/skillquest' },
              { label: 'Revision Calendar', url: 'https://learning.resourcefullearning.co.uk/calendar' },
              { label: 'Safeguarding & Help', url: 'https://learning.resourcefullearning.co.uk/privacy-policy' },
            ].map((link) => (
              <a
                key={link.label}
                href={link.url}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-[#0056D2] dark:text-sky-400 text-center"
              >
                {link.label} ↗
              </a>
            ))}
          </div>
        </div>

        {showDeleteConfirm && (
          <div className="p-5 rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 space-y-3">
            <div className="font-bold text-sm text-rose-900 dark:text-rose-200">
              Clear local data or permanently delete your account?
            </div>
            <p className="text-xs text-rose-800/80 dark:text-rose-300/80">
              Confirming clears this device’s saved data and signs you out. To permanently erase your cloud account, use the link below.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="px-4 py-2 rounded-xl bg-white dark:bg-slate-800 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={resetAccount}
                className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold"
              >
                Sign out &amp; Reset Device
              </button>
              <a
                href="https://learning.resourcefullearning.co.uk/settings"
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2 rounded-xl border border-rose-300 text-rose-700 dark:text-rose-300 text-xs font-semibold"
              >
                Manage Cloud Deletion ↗
              </a>
            </div>
          </div>
        )}
      </div>

      {showAuthModal && <AccountAuthDialog onClose={() => setShowAuthModal(false)} />}
    </div>
  );
};
