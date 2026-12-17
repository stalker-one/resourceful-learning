import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  Camera,
  Check,
  Clock,
  Gamepad2,
  GraduationCap,
  Lock,
  MessageCircle,
  Sparkles,
  Target,
  Trophy,
  Zap,
} from 'lucide-react';
import { SUBJECTS, YEAR_OPTIONS } from '../data/curriculum';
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
    setPhase,
    updateProfile,
    setYearAndKeyStage,
    toggleSubject,
    setSyncConnectedEmail,
  } = useRLStore();
  const [step, setStep] = useState(1);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [email, setEmail] = useState(state.profile.email);
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  // Auto-advance splash after short delay if user is on splash phase
  useEffect(() => {
    if (state.phase === 'splash') {
      const timer = setTimeout(() => setPhase('welcome'), 1400);
      return () => clearTimeout(timer);
    }
  }, [state.phase, setPhase]);

  const handleExistingLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const res = await fetch('/api/rl-proxy/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLoginError(data.error || 'Could not verify credentials.');
      } else {
        setSyncConnectedEmail(email);
        updateProfile({ email, name: email.split('@')[0] || 'Amaan' });
        setShowLoginModal(false);
        setPhase('onboarding');
        setStep(1);
      }
    } catch {
      setLoginError('Unable to reach server right now. You can continue with your synced RL student profile.');
    } finally {
      setLoggingIn(false);
    }
  };

  if (state.phase === 'splash') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-white via-[#F4F8FF] to-[#E3EEFF] dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 p-6">
        <div className="flex flex-col items-center text-center animate-fade-in">
          <SafeAssetImage
            src={RL_ASSETS.globeLogo}
            alt="Resourceful Learning"
            className="w-28 h-28 rounded-3xl object-cover shadow-lg border border-slate-200 dark:border-slate-700 mb-6"
            fallbackLabel="RL"
          />
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0D1B3E] dark:text-white tracking-tight">
            Resourceful Learning
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-300">
            Learning, made simpler.
          </p>
          <button
            onClick={() => setPhase('welcome')}
            className="mt-8 px-6 py-2.5 rounded-xl bg-[#0056D2] text-white text-sm font-semibold hover:bg-[#0046AD] transition-colors min-h-[44px]"
          >
            Continue
          </button>
        </div>
      </div>
    );
  }

  if (state.phase === 'welcome') {
    return (
      <div className="min-h-screen bg-[#F6F9FE] dark:bg-slate-950 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-5xl bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden grid lg:grid-cols-2 items-stretch">
          {/* Left Hero Visual */}
          <div className="bg-gradient-to-br from-[#EDF4FF] via-[#E1EDFF] to-[#D6E7FF] dark:from-slate-800 dark:to-slate-900 p-8 sm:p-10 flex flex-col justify-between">
            <BrandHeaderLockup />
            <div className="my-8 flex flex-col items-center text-center">
              <SafeAssetImage
                src={RL_ASSETS.rileyMascot}
                alt="Riley, your Resourceful Learning companion"
                className="w-52 h-52 sm:w-64 sm:h-64 rounded-3xl object-cover shadow-md border-4 border-white dark:border-slate-700"
                fallbackLabel="Riley"
              />
              <p className="mt-4 text-xs font-medium text-[#0056D2] dark:text-sky-400">
                Primary · Key Stage 3 · GCSE · A-Level
              </p>
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400 flex items-center justify-between border-t border-slate-200/70 dark:border-slate-700 pt-4">
              <span>One account across web &amp; mobile</span>
              <span>learning.resourcefullearning.co.uk</span>
            </div>
          </div>

          {/* Right Welcome Actions */}
          <div className="p-8 sm:p-10 flex flex-col justify-between">
            <div>
              <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0D1B3E] dark:text-white leading-tight [text-wrap:balance]">
                School just got a little{' '}
                <span className="text-[#0056D2] dark:text-sky-400 underline decoration-sky-400/60 decoration-4 underline-offset-4">
                  easier.
                </span>
              </h1>
              <p className="mt-3 text-slate-600 dark:text-slate-300 text-base">
                Learn, revise, play and get instant homework help — all in one place.
              </p>

              <div className="mt-7 space-y-3.5">
                {[
                  { icon: BookOpen, title: 'Learn', desc: 'Understand school topics with videos & slides', bg: 'bg-sky-50 text-sky-600 dark:bg-sky-950/60 dark:text-sky-400' },
                  { icon: Zap, title: 'Revise', desc: 'Remember more with flashcards & quizzes', bg: 'bg-violet-50 text-violet-600 dark:bg-violet-950/60 dark:text-violet-400' },
                  { icon: Gamepad2, title: 'Play', desc: 'Fun educational games like Buzz Off & MegaMind', bg: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400' },
                  { icon: Sparkles, title: 'Ask Riley', desc: 'Get instant step-by-step homework help', bg: 'bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400' },
                ].map((item) => (
                  <div key={item.title} className="flex items-center gap-4 p-3 rounded-2xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40">
                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${item.bg}`}>
                      <item.icon className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-semibold text-sm text-[#0D1B3E] dark:text-white">{item.title}</div>
                      <div className="text-xs text-slate-600 dark:text-slate-400">{item.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 space-y-3">
              <button
                onClick={() => {
                  setStep(1);
                  setPhase('onboarding');
                }}
                className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#0056D2] hover:bg-[#0046AD] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
              >
                <span>Get started</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => setShowLoginModal(true)}
                className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-[#0D1B3E] dark:text-white font-semibold text-sm transition-colors"
              >
                I already have an account
              </button>
            </div>
          </div>
        </div>

        {/* Account Login Modal (wired to /api/rl-proxy/login matching server/modules/auth-mobile) */}
        {showLoginModal && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-xl">
              <div className="flex items-center justify-between mb-4">
                <BrandHeaderLockup />
                <button
                  onClick={() => setShowLoginModal(false)}
                  className="text-sm text-slate-500 hover:text-slate-900 dark:hover:text-white px-2 py-1"
                >
                  Close
                </button>
              </div>
              <h2 className="font-display text-xl font-bold text-[#0D1B3E] dark:text-white">
                Sign in with your RL account
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                One account across learning.resourcefullearning.co.uk and the RL App.
              </p>

              <form onSubmit={handleExistingLogin} className="mt-5 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Student Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-[#0D1B3E] dark:text-white"
                    placeholder="student@school.co.uk"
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
                  <span>{loggingIn ? 'Connecting...' : 'Sign in & Sync Progress'}</span>
                </button>
              </form>

              <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  onClick={() => {
                    setShowLoginModal(false);
                    setPhase('app');
                  }}
                  className="w-full min-h-[44px] rounded-xl bg-sky-50 dark:bg-sky-950/40 text-[#0056D2] dark:text-sky-300 text-xs font-semibold hover:bg-sky-100 dark:hover:bg-sky-950/60 transition-colors"
                >
                  Continue with synced student profile ({state.profile.name} · {state.profile.yearGroup})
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
    <div className="min-h-screen bg-[#F6F9FE] dark:bg-slate-950 flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 sm:p-8">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-4">
          <button
            onClick={() => (step > 1 ? setStep(step - 1) : setPhase('welcome'))}
            aria-label="Go back"
            className="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <BrandHeaderLockup />
          <button
            onClick={() => setPhase('app')}
            className="min-h-[44px] px-3 text-sm font-medium text-[#0056D2] dark:text-sky-400 hover:underline whitespace-nowrap"
          >
            Skip
          </button>
        </div>

        {/* Progress segmented bar */}
        <div className="mt-4 flex items-center justify-between gap-3">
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
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
            {step <= 6 ? `Step ${step} of 6` : 'Ready'}
          </span>
        </div>

        {/* Step 1: Welcome Back & Existing RL Sync */}
        {step === 1 && (
          <div className="mt-6 space-y-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0D1B3E] dark:text-white">
                  Welcome back, <span className="text-[#0056D2] dark:text-sky-400">{state.profile.name}!</span>
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                  Your learning, now in your pocket.
                </p>
              </div>
              <SafeAssetImage
                src={RL_ASSETS.rileyMascot}
                alt="Riley"
                className="w-20 h-20 rounded-2xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
              />
            </div>

            <div className="space-y-3">
              <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <GraduationCap className="w-5 h-5 text-[#0056D2]" />
                  <div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">Your Year Group</div>
                    <select
                      value={state.profile.yearGroup}
                      onChange={(e) => setYearAndKeyStage(e.target.value)}
                      className="font-semibold text-sm bg-transparent text-[#0D1B3E] dark:text-white focus:outline-none"
                    >
                      {YEAR_OPTIONS.map((y) => (
                        <option key={y.label} value={y.label} className="bg-white dark:bg-slate-900">
                          {y.badge}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <span className="text-xs font-medium text-[#0056D2] dark:text-sky-400">Edit</span>
              </div>

              <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40">
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-2.5">
                  <BookOpen className="w-4 h-4 text-[#0056D2]" />
                  <span>Your subjects</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {SUBJECTS.map((subj) => {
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

              <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 flex items-center gap-3">
                <Trophy className="w-5 h-5 text-amber-500 shrink-0" />
                <div>
                  <div className="font-semibold text-sm text-[#0D1B3E] dark:text-white">
                    {state.xp.toLocaleString()} XP · {state.streakCount} Day Streak
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-400">
                    Everything you’ve achieved on Resourceful Learning comes with you.
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Goals */}
        {step === 2 && (
          <div className="mt-6 space-y-4">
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
                    className={`w-full min-h-[50px] px-4 py-3 rounded-2xl border text-left flex items-center justify-between transition-colors ${
                      selected
                        ? 'border-[#0056D2] bg-sky-50/80 dark:bg-sky-950/40 text-[#0D1B3E] dark:text-white'
                        : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <span className="text-sm font-medium">{goal}</span>
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center border ${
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
          <div className="mt-6 space-y-4">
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
                    className={`w-full min-h-[54px] px-4 py-3 rounded-2xl border text-left flex items-center justify-between transition-colors ${
                      selected
                        ? 'border-[#0056D2] bg-sky-50/80 dark:bg-sky-950/40'
                        : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Clock className="w-5 h-5 text-[#0056D2]" />
                      <div>
                        <div className="text-sm font-semibold text-[#0D1B3E] dark:text-white">{opt.label}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">{opt.sub}</div>
                      </div>
                    </div>
                    <span
                      className={`w-5 h-5 rounded-full border flex items-center justify-center ${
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

        {/* Step 4: Meet Riley */}
        {step === 4 && (
          <div className="mt-6 space-y-5">
            <h2 className="font-display text-2xl font-extrabold text-[#0D1B3E] dark:text-white">
              Stuck? Just <span className="text-[#0056D2] dark:text-sky-400">ask.</span>
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Meet Riley, your RL Learning Assistant. Get instant, easy-to-understand help with any topic, question or homework.
            </p>
            <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 space-y-3">
              <div className="flex items-center gap-2.5">
                <SafeAssetImage
                  src={RL_ASSETS.rileyMascot}
                  alt="Riley"
                  className="w-9 h-9 rounded-full object-cover"
                />
                <div className="text-sm font-semibold text-[#0D1B3E] dark:text-white">RL Learning Assistant</div>
              </div>
              <div className="flex justify-end">
                <div className="bg-[#0056D2] text-white text-xs sm:text-sm px-3.5 py-2 rounded-2xl rounded-tr-sm max-w-[80%]">
                  I don’t understand simultaneous equations.
                </div>
              </div>
              <div className="flex justify-start">
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-700 dark:text-slate-200 px-3.5 py-2.5 rounded-2xl rounded-tl-sm max-w-[85%]">
                  No worries! Let’s break it down together, one step at a time. Start by looking at x + y = 10 and x - y = 4.
                </div>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {[
                { icon: Camera, label: 'Snap a question' },
                { icon: MessageCircle, label: 'Ask anything' },
                { icon: Sparkles, label: 'Tricky topics' },
              ].map((b) => (
                <div key={b.label} className="p-3 rounded-2xl border border-slate-200 dark:border-slate-800 text-center">
                  <b.icon className="w-5 h-5 mx-auto text-[#0056D2] mb-1" />
                  <div className="text-xs font-medium text-[#0D1B3E] dark:text-slate-200">{b.label}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Step 5: Learning Games Preview */}
        {step === 5 && (
          <div className="mt-6 space-y-4">
            <h2 className="font-display text-2xl font-extrabold text-[#0D1B3E] dark:text-white">
              Learning doesn’t have to be <span className="text-[#0056D2] dark:text-sky-400">boring!</span>
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Take a break, play a game and keep building your skills.
            </p>
            <div className="grid sm:grid-cols-2 gap-3">
              <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800">
                <SafeAssetImage src={RL_ASSETS.buzzOffBanner} alt="Buzz Off" className="w-full h-32 object-cover" />
                <div className="p-3 bg-white dark:bg-slate-800/50">
                  <div className="font-bold text-sm text-[#0D1B3E] dark:text-white">Buzz Off</div>
                  <div className="text-xs text-slate-600 dark:text-slate-400">Put your spelling skills to the test.</div>
                </div>
              </div>
              <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800">
                <SafeAssetImage src={RL_ASSETS.megamindBanner} alt="MegaMind" className="w-full h-32 object-cover" />
                <div className="p-3 bg-white dark:bg-slate-800/50">
                  <div className="font-bold text-sm text-[#0D1B3E] dark:text-white">RL MegaMind</div>
                  <div className="text-xs text-slate-600 dark:text-slate-400">Test your maths skills and beat the clock.</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 6: Reminder Toggles */}
        {step === 6 && (
          <div className="mt-6 space-y-4">
            <h2 className="font-display text-2xl font-extrabold text-[#0D1B3E] dark:text-white">
              Stay on track, <span className="text-[#0056D2] dark:text-sky-400">your way.</span>
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Choose what you’d like us to remind you about. You’re always in control.
            </p>
            <div className="space-y-2.5">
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
                    className="w-full min-h-[54px] px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-between text-left"
                  >
                    <div>
                      <div className="text-sm font-semibold text-[#0D1B3E] dark:text-white">{item.title}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">{item.sub}</div>
                    </div>
                    <span
                      className={`w-11 h-6 rounded-full p-0.5 transition-colors flex items-center ${
                        enabled ? 'bg-[#0056D2] justify-end' : 'bg-slate-300 dark:bg-slate-700 justify-start'
                      }`}
                    >
                      <span className="w-5 h-5 rounded-full bg-white shadow-sm" />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Step 7: Personalised Setup Complete (PDF page 9) */}
        {step === 7 && (
          <div className="mt-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-2xl font-extrabold text-[#0D1B3E] dark:text-white">
                  Personalised setup complete!
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400">Your learning space is ready.</p>
              </div>
              <SafeAssetImage
                src={RL_ASSETS.rileyMascot}
                alt="Riley ready"
                className="w-16 h-16 rounded-2xl object-cover"
              />
            </div>

            <div className="space-y-3">
              <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <GraduationCap className="w-5 h-5 text-[#0056D2]" />
                  <div>
                    <div className="text-xs text-slate-500">Your year group</div>
                    <div className="font-semibold text-sm text-[#0D1B3E] dark:text-white">
                      {state.profile.yearGroup} · {state.profile.keyStage.toUpperCase()}
                    </div>
                  </div>
                </div>
                <button onClick={() => setStep(1)} className="text-xs font-semibold text-[#0056D2]">
                  Edit
                </button>
              </div>

              <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <BookOpen className="w-5 h-5 text-[#0056D2]" />
                  <div>
                    <div className="text-xs text-slate-500">Your subjects</div>
                    <div className="font-semibold text-sm text-[#0D1B3E] dark:text-white capitalize">
                      {state.profile.subjects.join(' · ')}
                    </div>
                  </div>
                </div>
                <button onClick={() => setStep(1)} className="text-xs font-semibold text-[#0056D2]">
                  Edit
                </button>
              </div>

              <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Target className="w-5 h-5 text-amber-500" />
                  <div>
                    <div className="text-xs text-slate-500">Your learning goals</div>
                    <div className="font-semibold text-sm text-[#0D1B3E] dark:text-white">
                      {state.profile.goals.slice(0, 2).join(' · ')}
                    </div>
                  </div>
                </div>
                <button onClick={() => setStep(2)} className="text-xs font-semibold text-[#0056D2]">
                  Edit
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Footer CTA */}
        <div className="mt-8">
          <button
            onClick={() => {
              if (step < totalSteps) {
                setStep(step + 1);
              } else {
                setPhase('app');
              }
            }}
            className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#0056D2] hover:bg-[#0046AD] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
          >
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
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
