import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  BookOpen,
  Camera,
  Check,
  Clock,
  Gamepad2,
  GraduationCap,
  Lock,
  MessageCircle,
  Sparkles,
  Target,
  TrendingUp,
  Trophy,
  User,
  Users,
  Zap,
} from 'lucide-react';
import { YEAR_OPTIONS } from '../data/curriculum';
import { useRLStore } from '../context/RLStoreContext';
import { BrandHeaderLockup, RL_ASSETS, SafeAssetImage } from './RLArtwork';

const GOAL_OPTIONS = [
  'Improve my grades',
  'Revise for exams',
  'Get help with homework',
  'Feel more confident in lessons',
  'Learn something new',
  'Play and challenge myself',
];

const DAILY_TIME_OPTIONS = [
  { mins: 5, label: '5 minutes', sub: 'A quick brain boost' },
  { mins: 10, label: '10 minutes', sub: 'A little progress every day' },
  { mins: 15, label: '15 minutes', sub: 'Build a strong routine' },
  { mins: 20, label: '20+ minutes', sub: 'Make the most of my learning' },
  { mins: 0, label: 'No fixed goal', sub: "I'll learn at my own pace" },
];

export const OnboardingFlow: React.FC = () => {
  const {
    state,
    resolvedSubjects,
    setPhase,
    updateProfile,
    setYearAndKeyStage,
    toggleSubject,
    loginAccount,
    registerAccount,
  } = useRLStore();
  const [step, setStep] = useState(1);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [authName, setAuthName] = useState(state.profile.name || '');
  const [email, setEmail] = useState(state.profile.email || '');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  // Auto-advance splash after brief beat matching PDF page 4
  useEffect(() => {
    if (state.phase === 'splash') {
      const timer = setTimeout(() => setPhase('welcome'), 1400);
      return () => clearTimeout(timer);
    }
  }, [state.phase, setPhase]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const result =
        authMode === 'login'
          ? await loginAccount(email, password)
          : await registerAccount({
              name: authName || state.profile.name || email.split('@')[0],
              email,
              password,
              yearGroup: state.profile.yearGroup,
              keyStage: state.profile.keyStage,
            });
      if (!result.ok) {
        setLoginError(result.error || 'Authentication failed.');
      } else {
        setShowLoginModal(false);
        setPassword('');
        if (authMode === 'login') {
          setPhase('app');
        } else {
          setPhase('onboarding');
          setStep(1);
        }
      }
    } finally {
      setLoggingIn(false);
    }
  };

  // PDF Page 4: Splash Screen
  if (state.phase === 'splash') {
    return (
      <div className="min-h-[100dvh] w-full overflow-x-clip bg-slate-200/75 dark:bg-slate-950 flex justify-center">
        <div
          onClick={() => setPhase('welcome')}
          className="w-full sm:max-w-[430px] min-h-[100dvh] pt-safe pb-safe flex flex-col items-center justify-center bg-white dark:bg-slate-950 relative overflow-hidden p-6 cursor-pointer sm:shadow-2xl sm:border-x sm:border-slate-200/80 dark:sm:border-slate-800"
        >
          {/* Soft Bottom Wave matching PDF p.4 */}
          <svg
            viewBox="0 0 430 160"
            className="pointer-events-none absolute bottom-0 left-0 w-full h-36 opacity-90 dark:opacity-20"
            preserveAspectRatio="none"
          >
            <path d="M0,70 C110,120 260,10 430,65 L430,160 L0,160 Z" fill="#DCEBFF" />
            <path d="M0,105 C140,45 300,130 430,85 L430,160 L0,160 Z" fill="#E8F2FF" />
          </svg>

          <div className="relative z-10 flex flex-col items-center text-center">
            <SafeAssetImage
              src={RL_ASSETS.globeLogo}
              alt="Resourceful Learning"
              className="w-28 h-28 object-contain mb-5"
              fallbackLabel="RL"
            />
            <h1 className="font-display text-2xl font-extrabold text-[#0D1B3E] dark:text-white tracking-tight">
              Resourceful Learning
            </h1>
            <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-300">
              Learning, made simpler.
            </p>
            <div className="mt-6 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#0056D2]" />
              <span className="w-2 h-2 rounded-full bg-sky-200 dark:bg-slate-700" />
              <span className="w-2 h-2 rounded-full bg-sky-200 dark:bg-slate-700" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // PDF Page 5: Welcome Screen
  if (state.phase === 'welcome') {
    return (
      <div className="min-h-[100dvh] w-full overflow-x-clip bg-slate-200/75 dark:bg-slate-950 flex justify-center">
        <div className="w-full sm:max-w-[430px] min-h-[100dvh] pt-safe pb-safe bg-white dark:bg-slate-900 sm:shadow-2xl sm:border-x sm:border-slate-200/80 dark:sm:border-slate-800 flex flex-col justify-between overflow-x-clip">
          <div className="px-4 sm:px-5 pt-4 pb-5 flex-1 flex flex-col justify-between space-y-5">
            <div>
              <div className="flex items-center justify-center">
                <BrandHeaderLockup divider />
              </div>

              <div className="mt-5 text-center px-1">
                <h1 className="font-display text-[26px] min-[375px]:text-[28px] font-extrabold text-[#0D1B3E] dark:text-white leading-[1.15] [text-wrap:balance]">
                  School just got a little{' '}
                  <span className="relative inline-block text-[#0056D2] dark:text-sky-400">
                    easier.
                    <svg
                      viewBox="0 0 120 12"
                      className="w-full h-2.5 -mt-0.5 text-[#0056D2]"
                      preserveAspectRatio="none"
                    >
                      <path
                        d="M3,8 Q60,2 117,7"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                </h1>
                <p className="mt-2 text-slate-600 dark:text-slate-300 text-xs sm:text-sm max-w-[300px] mx-auto">
                  Learn, revise, play and get instant homework help — all in one place.
                </p>
              </div>

              {/* PDF Page 5 Split Composition: Riley Mascot Left + 4 Feature Rows Right */}
              <div className="mt-5 rounded-3xl bg-gradient-to-b from-[#F4F8FF] to-white dark:from-slate-800/40 dark:to-slate-900 border border-slate-100 dark:border-slate-800 p-3 sm:p-4 grid grid-cols-[120px_1fr] min-[375px]:grid-cols-[142px_1fr] items-end gap-2.5 sm:gap-3.5 overflow-hidden">
                <div className="relative self-end -mb-3 sm:-mb-4">
                  <SafeAssetImage
                    src={RL_ASSETS.rileyMascot}
                    alt="Riley, your Resourceful Learning mascot"
                    className="w-full h-56 min-[375px]:h-64 object-cover object-top rounded-2xl"
                    fallbackLabel="Riley"
                  />
                </div>

                <div className="space-y-2.5 pb-1 min-w-0">
                  {[
                    {
                      icon: BookOpen,
                      title: 'Learn',
                      desc: 'Understand school topics',
                      bg: 'bg-[#0EA5E9] text-white',
                    },
                    {
                      icon: Zap,
                      title: 'Revise',
                      desc: 'Remember more and feel prepared',
                      bg: 'bg-[#7C3AED] text-white',
                    },
                    {
                      icon: Gamepad2,
                      title: 'Play',
                      desc: 'Fun, educational games',
                      bg: 'bg-[#10B981] text-white',
                    },
                    {
                      icon: Sparkles,
                      title: 'Ask',
                      desc: 'Get instant homework help',
                      bg: 'bg-[#F59E0B] text-white',
                    },
                  ].map((item) => (
                    <div key={item.title} className="flex items-start gap-2.5 min-w-0">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-xs ${item.bg}`}>
                        <item.icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-xs sm:text-sm text-[#0D1B3E] dark:text-white leading-tight">
                          {item.title}
                        </div>
                        <div className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
                          {item.desc}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-2.5 pt-2">
              <button
                onClick={() => {
                  setStep(1);
                  setPhase('onboarding');
                }}
                className="w-full min-h-[48px] px-5 py-3 rounded-full bg-[#0056D2] hover:bg-[#0046AD] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors shadow-sm"
              >
                <span>Get started</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => setShowLoginModal(true)}
                className="w-full min-h-[48px] px-5 py-3 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-[#0D1B3E] dark:text-white font-semibold text-sm transition-colors"
              >
                I already have an account
              </button>
            </div>
          </div>
        </div>

        {/* Account Login / Register Modal */}
        {showLoginModal && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 pt-safe pb-safe">
            <div className="w-full max-w-md max-h-[88dvh] touch-scroll bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-xl">
              <div className="flex items-center justify-between mb-4">
                <BrandHeaderLockup />
                <button
                  onClick={() => {
                    setShowLoginModal(false);
                    setLoginError('');
                  }}
                  className="text-sm text-slate-500 hover:text-slate-900 dark:hover:text-white px-2 py-1"
                >
                  Close
                </button>
              </div>

              <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 mb-4">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    setLoginError('');
                  }}
                  className={`py-2 rounded-lg text-xs font-semibold transition-colors ${
                    authMode === 'login'
                      ? 'bg-white dark:bg-slate-900 text-[#0056D2] dark:text-sky-400 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('register');
                    setLoginError('');
                  }}
                  className={`py-2 rounded-lg text-xs font-semibold transition-colors ${
                    authMode === 'register'
                      ? 'bg-white dark:bg-slate-900 text-[#0056D2] dark:text-sky-400 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Create Account
                </button>
              </div>

              <h2 className="font-display text-xl font-bold text-[#0D1B3E] dark:text-white">
                {authMode === 'login' ? 'Sign in with your RL account' : 'Create your RL account'}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                One live account across learning.resourcefullearning.co.uk and the RL App.
              </p>

              <form onSubmit={handleAuthSubmit} className="mt-4 space-y-3.5">
                {authMode === 'register' && (
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={authName}
                      onChange={(e) => setAuthName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-[#0D1B3E] dark:text-white"
                      placeholder="Enter your name"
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
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-[#0D1B3E] dark:text-white"
                    placeholder="name@example.com"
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
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-[#0D1B3E] dark:text-white"
                    placeholder="Enter password"
                  />
                </div>
                {loginError && (
                  <p className="text-xs text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 p-2.5 rounded-lg">
                    {loginError}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={loggingIn}
                  className="w-full min-h-[46px] rounded-xl bg-[#0056D2] hover:bg-[#0046AD] text-white text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  <Lock className="w-4 h-4" />
                  <span>
                    {loggingIn
                      ? 'Connecting...'
                      : authMode === 'login'
                      ? 'Sign in & Sync Progress'
                      : 'Create Account & Sync'}
                  </span>
                </button>
              </form>

              <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  onClick={() => {
                    setShowLoginModal(false);
                    setStep(1);
                    setPhase('onboarding');
                  }}
                  className="w-full min-h-[44px] px-3 rounded-xl bg-sky-50 dark:bg-sky-950/40 text-[#0056D2] dark:text-sky-300 text-xs font-semibold hover:bg-sky-100 dark:hover:bg-sky-950/60 transition-colors"
                >
                  Continue as guest
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // 6-step Onboarding + Summary (PDF pages 6-9)
  const totalSteps = 7;

  const toggleGoal = (g: string) => {
    const exists = state.profile.goals.includes(g);
    const next = exists
      ? state.profile.goals.filter((item) => item !== g)
      : [...state.profile.goals, g];
    updateProfile({ goals: next.length ? next : [g] });
  };

  return (
    <div className="min-h-[100dvh] w-full overflow-x-clip bg-slate-200/75 dark:bg-slate-950 flex justify-center">
      <div className="w-full sm:max-w-[430px] min-w-0 min-h-[100dvh] pt-safe pb-safe bg-white dark:bg-slate-900 sm:shadow-2xl sm:border-x sm:border-slate-200/80 dark:sm:border-slate-800 px-4 sm:px-5 pt-3.5 pb-6 flex flex-col justify-between overflow-x-clip">
        <div className="min-w-0">
          {/* Top bar matching PDF p.6-8 */}
          <div className="flex items-center justify-between gap-2">
            <button
              onClick={() => (step > 1 ? setStep(step - 1) : setPhase('welcome'))}
              aria-label="Go back"
              className="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <BrandHeaderLockup />
            <button
              onClick={() => setPhase('app')}
              className="min-h-[44px] px-2.5 text-sm font-semibold text-[#0056D2] dark:text-sky-400 hover:underline whitespace-nowrap shrink-0"
            >
              Skip
            </button>
          </div>

          {/* 6-segment progress bar */}
          <div className="mt-3 flex items-center justify-between gap-3">
            <div className="flex-1 grid grid-cols-6 gap-1.5">
              {[1, 2, 3, 4, 5, 6].map((idx) => (
                <div
                  key={idx}
                  className={`h-1.5 rounded-full transition-colors ${
                    idx <= Math.min(step, 6)
                      ? 'bg-[#0056D2] dark:bg-sky-400'
                      : 'bg-slate-200 dark:bg-slate-800'
                  }`}
                />
              ))}
            </div>
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
              {step <= 6 ? `Step ${step} of 6` : 'Complete'}
            </span>
          </div>

          {/* Step 1: Account Sync & Personal Details (PDF p.6) */}
          {step === 1 && (
            <div className="mt-5 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="font-display text-2xl font-extrabold text-[#0D1B3E] dark:text-white leading-tight">
                    {state.syncConnectedEmail ? (
                      <>
                        Welcome back, <span className="text-[#0056D2] dark:text-sky-400">{state.profile.name}!</span>
                      </>
                    ) : (
                      <>
                        Let’s set up your <span className="text-[#0056D2] dark:text-sky-400">space!</span>
                      </>
                    )}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
                    Your learning, now in your pocket.
                  </p>
                </div>
                <SafeAssetImage
                  src={RL_ASSETS.rileyMascot}
                  alt="Riley"
                  className="w-20 h-24 rounded-2xl object-cover object-top border border-slate-200 dark:border-slate-700 shrink-0"
                />
              </div>

              <div className="space-y-3">
                <div className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 flex items-center gap-3">
                  <User className="w-5 h-5 text-[#0056D2] shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs text-slate-500 dark:text-slate-400">Your Name</div>
                    <input
                      type="text"
                      value={state.profile.name}
                      onChange={(e) => updateProfile({ name: e.target.value })}
                      placeholder="Enter your name"
                      className="w-full font-semibold text-sm bg-transparent text-[#0D1B3E] dark:text-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <GraduationCap className="w-5 h-5 text-[#0056D2] shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs text-slate-500 dark:text-slate-400">Your Year Group</div>
                      <select
                        value={state.profile.yearGroup}
                        onChange={(e) => setYearAndKeyStage(e.target.value)}
                        className="w-full font-semibold text-sm bg-transparent text-[#0D1B3E] dark:text-white focus:outline-none truncate"
                      >
                        {YEAR_OPTIONS.map((y) => (
                          <option key={y.label} value={y.label} className="bg-white dark:bg-slate-900">
                            {y.badge}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-[#0056D2] dark:text-sky-400 shrink-0">Edit</span>
                </div>

                <div className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-2.5">
                    <BookOpen className="w-4 h-4 text-[#0056D2]" />
                    <span>Your subjects</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {resolvedSubjects.map((subj) => {
                      const active = state.profile.subjects.includes(subj.id);
                      return (
                        <button
                          key={subj.id}
                          type="button"
                          onClick={() => toggleSubject(subj.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors min-h-[36px] ${
                            active
                              ? 'bg-[#0056D2] text-white border-[#0056D2]'
                              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          {subj.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <Trophy className="w-5 h-5 text-amber-500 shrink-0" />
                    <div className="min-w-0">
                      <div className="font-semibold text-sm text-[#0D1B3E] dark:text-white">
                        {state.xp > 0
                          ? `${state.xp.toLocaleString()} XP · ${state.streakCount} Day Streak`
                          : 'Sync with Resourceful Learning'}
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-400 truncate">
                        {state.syncConnectedEmail
                          ? `Connected to ${state.syncConnectedEmail}`
                          : 'Use your live RL account across web & mobile.'}
                      </div>
                    </div>
                  </div>
                  {!state.syncConnectedEmail && (
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('login');
                        setPhase('welcome');
                        setShowLoginModal(true);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-[#0056D2] text-white text-xs font-semibold shrink-0"
                    >
                      Sign in
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Goals */}
          {step === 2 && (
            <div className="mt-5 space-y-4">
              <h2 className="font-display text-2xl font-extrabold text-[#0D1B3E] dark:text-white">
                What brings <span className="text-[#0056D2] dark:text-sky-400">you</span> here?
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Choose what you want to get out of Resourceful Learning.
              </p>
              <div className="space-y-2.5">
                {GOAL_OPTIONS.map((goal) => {
                  const selected = state.profile.goals.includes(goal);
                  return (
                    <button
                      key={goal}
                      onClick={() => toggleGoal(goal)}
                      className={`w-full min-h-[48px] px-4 py-3 rounded-2xl border text-left flex items-center justify-between gap-2 transition-colors ${
                        selected
                          ? 'border-[#0056D2] bg-sky-50/80 dark:bg-sky-950/40 text-[#0D1B3E] dark:text-white'
                          : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <span className="text-sm font-medium">{goal}</span>
                      <span
                        className={`w-6 h-6 rounded-full flex items-center justify-center border shrink-0 ${
                          selected
                            ? 'bg-[#0056D2] border-[#0056D2] text-white'
                            : 'border-slate-300 dark:border-slate-600'
                        }`}
                      >
                        {selected && <Check className="w-3.5 h-3.5" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 3: Daily Learning Time */}
          {step === 3 && (
            <div className="mt-5 space-y-4">
              <h2 className="font-display text-2xl font-extrabold text-[#0D1B3E] dark:text-white">
                A little learning goes a <span className="text-[#0056D2] dark:text-sky-400">long way</span>
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                How much time would you like to spend learning each day?
              </p>
              <div className="space-y-2.5">
                {DAILY_TIME_OPTIONS.map((opt) => {
                  const selected = state.profile.dailyMinutesGoal === opt.mins;
                  return (
                    <button
                      key={opt.mins}
                      onClick={() => updateProfile({ dailyMinutesGoal: opt.mins })}
                      className={`w-full min-h-[52px] px-4 py-3 rounded-2xl border text-left flex items-center justify-between gap-2 transition-colors ${
                        selected
                          ? 'border-[#0056D2] bg-sky-50/80 dark:bg-sky-950/40'
                          : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Clock className="w-5 h-5 text-[#0056D2] shrink-0" />
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-[#0D1B3E] dark:text-white">{opt.label}</div>
                          <div className="text-xs text-slate-500 dark:text-slate-400">{opt.sub}</div>
                        </div>
                      </div>
                      <span
                        className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                          selected ? 'border-[#0056D2] bg-[#0056D2] text-white' : 'border-slate-300 dark:border-slate-600'
                        }`}
                      >
                        {selected && <Check className="w-3 h-3" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 4: Meet Riley (PDF p.7) */}
          {step === 4 && (
            <div className="mt-5 space-y-4">
              <h2 className="font-display text-2xl font-extrabold text-[#0D1B3E] dark:text-white">
                Stuck? Just <span className="text-[#0056D2] dark:text-sky-400">ask.</span>
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Meet Riley, your RL Learning Assistant. Get instant, easy-to-understand help with any topic, question or homework.
              </p>
              <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 space-y-3">
                <div className="flex items-center gap-2.5">
                  <SafeAssetImage
                    src={RL_ASSETS.rileyAvatar}
                    alt="Riley"
                    className="w-9 h-9 rounded-full object-cover shrink-0"
                  />
                  <div className="text-sm font-semibold text-[#0D1B3E] dark:text-white">RL Learning Assistant</div>
                </div>
                <div className="flex justify-end">
                  <div className="bg-[#0056D2] text-white text-xs sm:text-sm px-3.5 py-2 rounded-2xl rounded-tr-sm max-w-[85%]">
                    I don’t understand simultaneous equations.
                  </div>
                </div>
                <div className="flex justify-start">
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-700 dark:text-slate-200 px-3.5 py-2.5 rounded-2xl rounded-tl-sm max-w-[88%]">
                    No worries! Let’s break it down together, one step at a time. Start by looking at x + y = 10 and x - y = 4.
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { icon: Camera, label: 'Snap a question' },
                  { icon: MessageCircle, label: 'Ask anything' },
                  { icon: Sparkles, label: 'Tricky topics' },
                ].map((b) => (
                  <div key={b.label} className="p-2.5 rounded-2xl border border-slate-200 dark:border-slate-800 text-center">
                    <b.icon className="w-5 h-5 mx-auto text-[#0056D2] mb-1" />
                    <div className="text-[11px] font-medium text-[#0D1B3E] dark:text-slate-200 leading-tight">{b.label}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Step 5: Learning Games Preview (PDF p.8 left) */}
          {step === 5 && (
            <div className="mt-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="font-display text-2xl font-extrabold text-[#0D1B3E] dark:text-white leading-tight">
                    Learning doesn’t have to be{' '}
                    <span className="text-[#0056D2] dark:text-sky-400 underline decoration-sky-400/70 decoration-3 underline-offset-4">
                      boring!
                    </span>
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1.5">
                    Take a break, play a game and keep building your skills.
                  </p>
                </div>
                <SafeAssetImage
                  src={RL_ASSETS.rileyMascot}
                  alt="Riley"
                  className="w-16 h-20 object-cover object-top rounded-2xl shrink-0"
                />
              </div>

              <div className="space-y-3">
                <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/50 flex items-center gap-3 p-2.5">
                  <SafeAssetImage
                    src={RL_ASSETS.buzzOffBanner}
                    alt="Buzz Off"
                    className="w-32 min-[375px]:w-36 h-20 rounded-xl object-cover shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-sm text-[#0D1B3E] dark:text-white">Buzz Off</div>
                    <div className="text-xs text-slate-600 dark:text-slate-400 leading-snug">
                      Put your spelling skills to the test.
                    </div>
                  </div>
                </div>
                <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/50 flex items-center gap-3 p-2.5">
                  <SafeAssetImage
                    src={RL_ASSETS.megamindBanner}
                    alt="MegaMind"
                    className="w-32 min-[375px]:w-36 h-20 rounded-xl object-cover shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-sm text-[#0D1B3E] dark:text-white">RL MegaMind</div>
                    <div className="text-xs text-slate-600 dark:text-slate-400 leading-snug">
                      Test your maths skills, beat the clock and score high!
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {[
                  { icon: Trophy, label: 'Earn XP', color: 'text-amber-500' },
                  { icon: TrendingUp, label: 'Beat your best score', color: 'text-[#0056D2]' },
                  { icon: Users, label: 'Challenge friends', color: 'text-purple-600' },
                ].map((perk) => (
                  <div key={perk.label} className="p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800 text-center">
                    <perk.icon className={`w-5 h-5 mx-auto mb-1 ${perk.color}`} />
                    <div className="text-[11px] font-semibold text-[#0D1B3E] dark:text-slate-200 leading-tight">
                      {perk.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Step 6: Reminder Toggles + Notification Preview (PDF p.8 right) */}
          {step === 6 && (
            <div className="mt-5 space-y-3.5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-2xl font-extrabold text-[#0D1B3E] dark:text-white leading-tight">
                    Stay on track,{' '}
                    <span className="text-[#0056D2] dark:text-sky-400">your way.</span>
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                    Choose what you’d like us to remind you about. You’re always in control.
                  </p>
                </div>
                <SafeAssetImage
                  src={RL_ASSETS.rileyMascot}
                  alt="Riley"
                  className="w-16 h-20 object-cover object-top rounded-2xl shrink-0"
                />
              </div>

              <div className="space-y-2">
                {(
                  [
                    { key: 'homework', title: 'Homework deadlines', sub: 'Stay ahead of your deadlines.' },
                    { key: 'dailyGoal', title: 'Daily learning goals', sub: 'A little progress every day.' },
                    { key: 'exams', title: 'Upcoming exams', sub: "Know what's coming up." },
                    { key: 'revision', title: 'Revision reminders', sub: 'Keep your revision on track.' },
                  ] as const
                ).map((item) => {
                  const enabled = state.profile.reminders[item.key];
                  return (
                    <button
                      key={item.key}
                      onClick={() =>
                        updateProfile({
                          reminders: { ...state.profile.reminders, [item.key]: !enabled },
                        })
                      }
                      className="w-full min-h-[50px] px-3.5 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 text-left"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[#0D1B3E] dark:text-white">{item.title}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">{item.sub}</div>
                      </div>
                      <span
                        className={`w-11 h-6 rounded-full p-0.5 transition-colors flex items-center shrink-0 ${
                          enabled ? 'bg-[#0056D2] justify-end' : 'bg-slate-300 dark:bg-slate-700 justify-start'
                        }`}
                      >
                        <span className="w-5 h-5 rounded-full bg-white shadow-sm" />
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* PDF Page 8 Exam Reminder Preview Card */}
              <div className="p-3 rounded-2xl bg-sky-50/90 dark:bg-sky-950/30 border border-sky-200/80 dark:border-sky-800/50 flex items-center gap-3">
                <SafeAssetImage
                  src={RL_ASSETS.appIcon}
                  alt="Resourceful Learning"
                  className="w-10 h-10 rounded-xl object-cover shrink-0 shadow-xs"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                    <span>Resourceful Learning</span>
                    <span>now</span>
                  </div>
                  <div className="text-xs font-bold text-[#0D1B3E] dark:text-white truncate">
                    Exam reminder: {state.profile.keyStage === 'primary' ? 'Times Tables' : `${state.profile.keyStage.toUpperCase()} Maths`}
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-300 truncate">
                    Your exam is in 3 days. Tap to revise key topics.
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 7: Personalised Setup Complete (PDF page 9) */}
          {step === 7 && (
            <div className="mt-5 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="font-display text-2xl font-extrabold text-[#0D1B3E] dark:text-white">
                    Personalised setup complete!
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400">Your learning space is ready.</p>
                </div>
                <SafeAssetImage
                  src={RL_ASSETS.rileyAvatar}
                  alt="Riley ready"
                  className="w-16 h-16 rounded-2xl object-cover shrink-0"
                />
              </div>

              <div className="space-y-3">
                <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <GraduationCap className="w-5 h-5 text-[#0056D2] shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs text-slate-500">Your year group</div>
                      <div className="font-semibold text-sm text-[#0D1B3E] dark:text-white truncate">
                        {state.profile.yearGroup} · {state.profile.keyStage.toUpperCase()}
                      </div>
                    </div>
                  </div>
                  <button onClick={() => setStep(1)} className="text-xs font-semibold text-[#0056D2] shrink-0">
                    Edit
                  </button>
                </div>

                <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <BookOpen className="w-5 h-5 text-[#0056D2] shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs text-slate-500">Your subjects</div>
                      <div className="font-semibold text-sm text-[#0D1B3E] dark:text-white capitalize truncate">
                        {state.profile.subjects.join(' · ')}
                      </div>
                    </div>
                  </div>
                  <button onClick={() => setStep(1)} className="text-xs font-semibold text-[#0056D2] shrink-0">
                    Edit
                  </button>
                </div>

                <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <Target className="w-5 h-5 text-amber-500 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs text-slate-500">Your learning goals</div>
                      <div className="font-semibold text-sm text-[#0D1B3E] dark:text-white truncate">
                        {state.profile.goals.slice(0, 2).join(' · ')}
                      </div>
                    </div>
                  </div>
                  <button onClick={() => setStep(2)} className="text-xs font-semibold text-[#0056D2] shrink-0">
                    Edit
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer CTA */}
        <div className="mt-5 pt-2 space-y-2">
          <button
            onClick={() => {
              if (step < totalSteps) {
                setStep(step + 1);
              } else {
                setPhase('app');
              }
            }}
            className="w-full min-h-[48px] px-5 py-3 rounded-full bg-[#0056D2] hover:bg-[#0046AD] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
          >
            {step === 6 && <Bell className="w-4 h-4" />}
            <span>
              {step === 3
                ? 'Set my goal'
                : step === 4
                ? 'Sounds helpful!'
                : step === 6
                ? 'Enable my reminders'
                : step === 7
                ? "Let's go"
                : 'Continue'}
            </span>
            {step !== 6 && <ArrowRight className="w-4 h-4" />}
          </button>
          {step === 6 && (
            <button
              onClick={() => setStep(7)}
              className="w-full min-h-[42px] px-5 py-2 rounded-full bg-slate-100 dark:bg-slate-800 text-[#0056D2] dark:text-sky-400 font-semibold text-xs"
            >
              Maybe later
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
