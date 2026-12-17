import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BarChart3,
  Bookmark,
  Calendar,
  Check,
  CheckCircle2,
  Crown,
  Flame,
  Gift,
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
} from 'lucide-react';
import { SUBJECTS, TOPICS, YEAR_OPTIONS } from '../data/curriculum';
import { TROPHY_CATALOGUE } from '../data/rewardsAndGames';
import { useRLStore } from '../context/RLStoreContext';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { APP_ICON_THEMES, RL_ASSETS, SafeAssetImage } from './RLArtwork';

export const ProfileHubView: React.FC = () => {
  const {
    state,
    setOverlay,
    claimDailyStreakOrReward,
    setPhase,
    toggleDarkMode,
  } = useRLStore();

  const [brainAnswerShown, setBrainAnswerShown] = useState(false);

  const completedTopicsCount = Object.values(state.topicProgress).filter((p) => p.quiz).length + 22;
  const unlockedTrophies = TROPHY_CATALOGUE.filter((tr) =>
    TOPICS.some((t) => t.unitId === tr.unitId && state.topicProgress[t.id]?.quiz),
  ).length + 5;

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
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
      <div className="p-4 sm:p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3.5 min-w-0 flex-1">
          <SafeAssetImage
            src={RL_ASSETS.rileyAvatar}
            alt={state.profile.name}
            className="w-14 h-14 sm:w-16 sm:h-16 rounded-full object-cover border-2 border-[#0056D2]/20 shrink-0"
          />
          <div className="min-w-0 flex-1">
            <div className="font-display text-lg sm:text-xl font-extrabold text-[#0D1B3E] dark:text-white truncate">
              {state.profile.name}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
              {state.profile.yearGroup} · {state.profile.keyStage.toUpperCase()}
              {state.profile.isPremium && ' · RL Premium'}
            </div>
            {state.syncConnectedEmail && (
              <div className="text-xs text-emerald-600 dark:text-emerald-400 mt-0.5 truncate">
                Synced with {state.syncConnectedEmail}
              </div>
            )}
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
            <div className="text-xs text-slate-500 truncate">Keep it up!</div>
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
          <div className="text-[11px] sm:text-xs text-slate-500 leading-tight">Topics done</div>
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
              badge: `${state.plannerTasks.filter((t) => !t.completed).length} tasks`,
              icon: Calendar,
              action: () => setOverlay({ type: 'planner' }),
            },
            {
              title: 'My Progress',
              sub: 'Track your learning across subjects',
              icon: BarChart3,
              action: () => setOverlay({ type: 'progress' }),
            },
            {
              title: 'My Achievements',
              sub: 'XP, trophies and rewards',
              icon: Trophy,
              action: () => setOverlay({ type: 'achievements' }),
            },
            {
              title: 'Saved Resources',
              sub: 'Your saved lessons and materials',
              badge: `${state.savedTopicIds.length} saved`,
              icon: Bookmark,
              action: () => setOverlay({ type: 'saved' }),
            },
          ].map((row) => (
            <button
              key={row.title}
              onClick={row.action}
              className="w-full px-4 py-4 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/40"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <row.icon className="w-5 h-5 text-[#0056D2] dark:text-sky-400 shrink-0" />
                <div className="min-w-0">
                  <div className="font-semibold text-sm text-[#0D1B3E] dark:text-white truncate">{row.title}</div>
                  <div className="text-xs text-slate-500 truncate">{row.sub}</div>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {row.badge && (
                  <span className="text-xs font-semibold text-[#0056D2] dark:text-sky-400 whitespace-nowrap">{row.badge}</span>
                )}
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Interactive Home Screen Widgets Preview (PDF p.39) */}
      <section className="space-y-3">
        <h2 className="font-display text-base font-bold text-[#0D1B3E] dark:text-white">
          Home Screen Widgets
        </h2>
        <div className="grid sm:grid-cols-2 gap-3">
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

      {/* Account Actions */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
        <button
          onClick={() => setOverlay({ type: 'settings' })}
          className="w-full px-4 py-4 flex items-center justify-between text-left"
        >
          <span className="flex items-center gap-3 text-sm font-semibold">
            <Settings className="w-5 h-5 text-slate-500" />
            <span>Account, Sync &amp; App Preferences</span>
          </span>
          <ArrowRight className="w-4 h-4 text-slate-400" />
        </button>
        <button
          onClick={() => setPhase('onboarding')}
          className="w-full px-4 py-4 flex items-center justify-between text-left"
        >
          <span className="flex items-center gap-3 text-sm font-semibold text-[#0056D2]">
            <RefreshCw className="w-5 h-5" />
            <span>Replay Onboarding Setup</span>
          </span>
          <ArrowRight className="w-4 h-4 text-slate-400" />
        </button>
      </div>
    </div>
  );
};

// DAILY REWARD MODAL (PDF p.38)
export const DailyRewardModal: React.FC = () => {
  const { dailyRewardModal, closeDailyRewardModal } = useRLStore();
  if (!dailyRewardModal) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-sm max-h-[90dvh] overflow-y-auto bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 text-center space-y-4 shadow-xl">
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
        ) : (
          <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-[#0056D2] to-amber-400 text-white flex items-center justify-center mx-auto">
            {dailyRewardModal.type === 'xp' ? (
              <span className="font-display font-extrabold text-xl">+10 XP</span>
            ) : (
              <Sparkles className="w-9 h-9" />
            )}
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
  const { state, setOverlay, addPlannerTask, togglePlannerTask, deletePlannerTask } = useRLStore();
  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('Maths');
  const [type, setType] = useState<'Homework' | 'Revision' | 'Exam' | 'Quiz'>('Homework');
  const [date, setDate] = useState('2026-12-17');
  const [time, setTime] = useState('16:00');
  const [reminder, setReminder] = useState(true);
  const [notes, setNotes] = useState('');

  const todayTasks = state.plannerTasks.filter((t) => t.date === '2026-12-17');
  const todayDone = todayTasks.filter((t) => t.completed).length;

  return (
    <div className="fixed inset-y-0 left-1/2 -translate-x-1/2 w-full sm:max-w-[430px] z-50 bg-[#F6F9FE] dark:bg-slate-950 overflow-y-auto overflow-x-hidden sm:shadow-2xl">
      <div className="px-4 py-5 space-y-5 pb-20">
        <div className="flex items-center justify-between">
          <button
            onClick={() => setOverlay({ type: 'none' })}
            className="min-w-[44px] min-h-[44px] rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <span className="font-display font-bold text-base">My Planner</span>
          <button
            onClick={() => setShowAdd(true)}
            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#0056D2] text-white text-xs font-semibold inline-flex items-center gap-1"
          >
            <Plus className="w-4 h-4" />
            <span>Add task</span>
          </button>
        </div>

        <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 flex items-center gap-3">
          <Flame className="w-6 h-6 text-amber-500" />
          <div>
            <div className="font-bold text-sm">{state.streakCount} day streak</div>
            <div className="text-xs text-slate-600 dark:text-slate-400">
              Same calendar database synced across RL Website &amp; App.
            </div>
          </div>
        </div>

        {/* Today */}
        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-lg">Today</h2>
            <span className="text-xs font-semibold text-slate-500 tabular-nums">
              {todayDone} of {todayTasks.length} completed
            </span>
          </div>
          <div className="space-y-2">
            {todayTasks.map((task) => (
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
        </div>

        {/* Upcoming */}
        <div className="space-y-2.5">
          <h2 className="font-display font-bold text-base">Upcoming</h2>
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
            {state.plannerTasks
              .filter((t) => t.date !== '2026-12-17')
              .map((t) => (
                <div key={t.id} className="px-4 py-3.5 flex items-center justify-between gap-3">
                  <button
                    onClick={() => togglePlannerTask(t.id)}
                    className="flex items-center gap-3 text-left flex-1"
                  >
                    <Calendar className="w-5 h-5 text-[#0056D2] shrink-0" />
                    <div>
                      <div className={`text-sm font-semibold ${t.completed ? 'line-through text-slate-400' : ''}`}>
                        {t.title}
                      </div>
                      <div className="text-xs text-slate-500">
                        {t.date} · {t.subject} · {t.type}
                      </div>
                    </div>
                  </button>
                  <button
                    onClick={() => deletePlannerTask(t.id)}
                    aria-label="Delete task"
                    className="p-2 text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
          </div>
        </div>

        {/* Add Task Sheet (PDF p.36 right) */}
        {showAdd && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!title.trim()) return;
                addPlannerTask({ title: title.trim(), subject, type, date, time, reminder, notes });
                setTitle('');
                setNotes('');
                setShowAdd(false);
              }}
              className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-lg">Add Task</h3>
                <button type="button" onClick={() => setShowAdd(false)}>
                  <X className="w-5 h-5" />
                </button>
              </div>
              <input
                required
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Maths homework"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="min-h-[44px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                >
                  {SUBJECTS.map((s) => (
                    <option key={s.id} value={s.name}>{s.name}</option>
                  ))}
                </select>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as 'Homework' | 'Revision' | 'Exam' | 'Quiz')}
                  className="min-h-[44px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                >
                  <option>Homework</option>
                  <option>Revision</option>
                  <option>Exam</option>
                  <option>Quiz</option>
                </select>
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
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Notes (optional)"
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
    </div>
  );
};

// MY PROGRESS & ACHIEVEMENTS MODALS (PDF p.37)
export const ProgressAndAchievementsModal: React.FC<{ mode: 'progress' | 'achievements' | 'saved' }> = ({
  mode,
}) => {
  const { state, setOverlay, toggleSaveTopic } = useRLStore();
  const level = Math.floor(state.xp / 200) + 2;
  const xpIntoLevel = state.xp % 200;

  return (
    <div className="fixed inset-y-0 left-1/2 -translate-x-1/2 w-full sm:max-w-[430px] z-50 bg-[#F6F9FE] dark:bg-slate-950 overflow-y-auto overflow-x-hidden sm:shadow-2xl">
      <div className="px-4 py-5 space-y-5 pb-12">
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
            <div className="p-6 rounded-3xl bg-gradient-to-r from-[#0056D2] to-[#1D7AFC] text-white space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-display text-2xl font-extrabold">Level {level}</div>
                  <div className="text-xs text-sky-100 tabular-nums">{state.xp.toLocaleString()} XP</div>
                </div>
                <span className="text-xs font-semibold tabular-nums">
                  {200 - xpIntoLevel} XP to Level {level + 1}
                </span>
              </div>
              <div className="h-2.5 bg-white/20 rounded-full overflow-hidden">
                <div className="h-full bg-white rounded-full" style={{ width: `${(xpIntoLevel / 200) * 100}%` }} />
              </div>
            </div>

            <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
              <h2 className="font-display font-bold text-base">Your learning this week</h2>
              <div className="grid grid-cols-7 gap-2 items-end h-28 pt-4">
                {[
                  { day: 'Mon', h: 35 },
                  { day: 'Tue', h: 55 },
                  { day: 'Wed', h: 80 },
                  { day: 'Thu', h: 65 },
                  { day: 'Fri', h: 90 },
                  { day: 'Sat', h: 25 },
                  { day: 'Sun', h: 45 },
                ].map((bar) => (
                  <div key={bar.day} className="flex flex-col items-center gap-1.5 h-full justify-end">
                    <div
                      className="w-full max-w-[24px] rounded-t-lg bg-[#0056D2]"
                      style={{ height: `${bar.h}%` }}
                    />
                    <span className="text-[11px] text-slate-500">{bar.day}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
              <h2 className="font-display font-bold text-base">Subject Progress</h2>
              {SUBJECTS.slice(0, 4).map((s, idx) => {
                const pct = [40, 30, 20, 40][idx] || 25;
                return (
                  <button
                    key={s.id}
                    onClick={() => setOverlay({ type: 'subject', subjectId: s.id })}
                    className="w-full text-left space-y-1.5"
                  >
                    <div className="flex justify-between text-xs font-semibold">
                      <span>{s.name}</span>
                      <span className="tabular-nums">{pct}%</span>
                    </div>
                    <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-[#0056D2] rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  </button>
                );
              })}
            </div>
          </>
        )}

        {mode === 'achievements' && (
          <div className="grid grid-cols-2 gap-3">
            {TROPHY_CATALOGUE.map((tr) => (
              <div
                key={tr.id}
                className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-2.5"
              >
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${tr.color} text-white flex items-center justify-center mx-auto`}>
                  <Trophy className="w-7 h-7" />
                </div>
                <div className="font-display font-bold text-sm">{tr.title}</div>
                <div className="text-xs text-slate-500">{tr.subtitle}</div>
              </div>
            ))}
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
    resetAccountDemo,
  } = useRLStore();

  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [restoreMsg, setRestoreMsg] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  return (
    <div className="fixed inset-y-0 left-1/2 -translate-x-1/2 w-full sm:max-w-[430px] z-50 bg-[#F6F9FE] dark:bg-slate-950 overflow-y-auto overflow-x-hidden sm:shadow-2xl">
      <div className="px-4 py-5 space-y-5 pb-12">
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
          <h2 className="font-display font-bold text-base">Privacy, Sync &amp; Purchases</h2>
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-600 dark:text-slate-400">
              Sync status: {state.syncConnectedEmail || 'Local synced session'}
            </span>
            <span className="text-xs font-semibold text-emerald-600">Two-way ready</span>
          </div>
          <div className="flex flex-wrap gap-2.5 pt-1">
            <button
              onClick={() => setRestoreMsg('Purchases & RL Premium entitlement restored.')}
              className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold"
            >
              Restore Purchases
            </button>
            <a
              href="https://learning.resourcefullearning.co.uk/privacy-policy"
              target="_blank"
              rel="noreferrer"
              className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold"
            >
              Privacy Policy
            </a>
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="px-3.5 py-2 rounded-xl border border-rose-200 text-rose-600 text-xs font-semibold"
            >
              Delete Account Data
            </button>
          </div>
          {restoreMsg && <p className="text-xs text-emerald-600 font-semibold">{restoreMsg}</p>}
        </div>

        {showDeleteConfirm && (
          <div className="p-5 rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 space-y-3">
            <div className="font-bold text-sm text-rose-900 dark:text-rose-200">
              Reset local account &amp; progress?
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="px-4 py-2 rounded-xl bg-white dark:bg-slate-800 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={resetAccountDemo}
                className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold"
              >
                Confirm Reset
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
