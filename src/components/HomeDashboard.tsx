import React from 'react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Camera,
  CheckCircle2,
  Clock,
  Compass,
  Flame,
  Gamepad2,
  MessageCircle,
  Play,
  Plus,
  Search,
  Shuffle,
  Sparkles,
  Zap,
} from 'lucide-react';
import { SUBJECTS, TOPICS } from '../data/curriculum';
import { DAILY_5_QUESTIONS } from '../data/rewardsAndGames';
import { useRLStore } from '../context/RLStoreContext';
import { RL_ASSETS, SafeAssetImage, SubjectIcon } from './RLArtwork';

export const HomeDashboard: React.FC = () => {
  const { state, setActiveTab, setOverlay } = useRLStore();
  const { profile, daily5CompletedIds, topicProgress, plannerTasks } = state;
  const ks = profile.keyStage;
  const isPrimary = ks === 'primary';
  const isKS3 = ks === 'ks3';

  // Pick a relevant active topic for Continue Learning based on keyStage
  const continueTopic =
    TOPICS.find((t) => t.keyStages.includes(ks) && topicProgress[t.id] && !topicProgress[t.id].quiz) ||
    TOPICS.find((t) => t.keyStages.includes(ks)) ||
    TOPICS[0];

  const prog = topicProgress[continueTopic.id] || { video: false, slides: false, practise: false, quiz: false };
  const doneStages = [prog.video, prog.slides, prog.practise, prog.quiz].filter(Boolean).length;
  const pct = Math.round((doneStages / 4) * 100);

  const mySubjects = SUBJECTS.filter((s) => profile.subjects.includes(s.id));
  const upcomingTasks = plannerTasks.filter((t) => !t.completed).slice(0, 3);

  const greetingText = isPrimary
    ? `Hi, ${profile.name}!`
    : isKS3
    ? `Hey, ${profile.name}!`
    : `Good morning, ${profile.name}`;

  const subHeading = isPrimary
    ? `${profile.yearGroup} · Ready for today's learning adventure`
    : isKS3
    ? `${profile.yearGroup} · Key Stage 3`
    : ks === 'alevel'
    ? `${profile.yearGroup} · A-Level`
    : `${profile.yearGroup} · GCSE · Let's make progress today`;

  return (
    <div className="space-y-6 pb-8">
      {/* Greeting + Search Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0D1B3E] dark:text-white tracking-tight">
            {greetingText}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            {subHeading}
          </p>
        </div>

        <button
          onClick={() => setOverlay({ type: 'search' })}
          className="w-full lg:w-96 min-h-[46px] px-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center gap-3 text-left text-sm text-slate-500 dark:text-slate-400 hover:border-[#0056D2] transition-colors shadow-xs"
        >
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <span className="truncate">
            {isPrimary ? 'What do you want to learn?' : 'Search any topic, subject or tool'}
          </span>
        </button>
      </div>

      {/* Main 2-Column Responsive Grid on Desktop / Stacked on Mobile */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Primary Left Column (7 cols on lg) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Stuck on something? / Ask Riley & Scan Homework Card (GCSE / KS3 / A-Level) */}
          {!isPrimary && (
            <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 flex items-center justify-between gap-4 shadow-xs">
              <div className="space-y-3 flex-1">
                <div>
                  <h2 className="font-display text-lg sm:text-xl font-bold text-[#0D1B3E] dark:text-white">
                    {isKS3 ? 'Need a little help?' : 'Stuck on something?'}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
                    {isKS3
                      ? 'From tricky homework to curious questions.'
                      : 'Get step-by-step help understanding any question.'}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    onClick={() => setActiveTab('ask')}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-[#0056D2] hover:bg-[#0046AD] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Ask a question</span>
                  </button>
                  <button
                    onClick={() => setOverlay({ type: 'scanner' })}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-[#0D1B3E] dark:text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap transition-colors"
                  >
                    <Camera className="w-4 h-4 text-[#0056D2] dark:text-sky-400" />
                    <span>Scan homework</span>
                  </button>
                </div>
              </div>
              <SafeAssetImage
                src={RL_ASSETS.rileyMascot}
                alt="Ask Riley"
                className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover shrink-0 border border-slate-100 dark:border-slate-700"
              />
            </div>
          )}

          {/* Your Daily 5 Hero Card (All Key Stages, PDF p.10-13) */}
          <div className="rounded-3xl bg-gradient-to-r from-[#0056D2] via-[#0B66E4] to-[#1D84FF] text-white p-5 sm:p-6 shadow-sm">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-extrabold">Your Daily 5</h2>
                <p className="text-xs sm:text-sm text-sky-100 mt-1">
                  {isPrimary
                    ? 'Five quick questions to keep you learning!'
                    : '5 personalised questions for you today.'}
                </p>
              </div>
              <button
                onClick={() => setOverlay({ type: 'daily5' })}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-white text-[#0056D2] hover:bg-sky-50 font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap transition-colors"
              >
                <span>{daily5CompletedIds.length >= 5 ? 'Review' : 'Continue'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                {DAILY_5_QUESTIONS.map((q, idx) => {
                  const done = daily5CompletedIds.includes(q.id);
                  return (
                    <div
                      key={q.id}
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border ${
                        done
                          ? 'bg-emerald-400 border-emerald-300 text-slate-950'
                          : 'bg-white/20 border-white/40 text-white'
                      }`}
                    >
                      {done ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                    </div>
                  );
                })}
              </div>
              <span className="text-xs font-semibold text-sky-100 tabular-nums whitespace-nowrap">
                {Math.min(daily5CompletedIds.length, 5)} of 5 complete · 3–5 mins
              </span>
            </div>
          </div>

          {/* Primary-specific "Try Something New!" Challenge (PDF p.13) */}
          {isPrimary && (
            <div className="rounded-3xl bg-gradient-to-br from-emerald-50 to-sky-50 dark:from-emerald-950/30 dark:to-sky-950/30 border border-emerald-200/80 dark:border-emerald-800/50 p-5 sm:p-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                    Try Something New!
                  </span>
                  <h3 className="font-display text-lg font-extrabold text-[#0D1B3E] dark:text-white mt-0.5">
                    Master your 7 Times Table
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                    Maths · About 5 minutes · +50 XP bonus
                  </p>
                </div>
                <button
                  onClick={() => setOverlay({ type: 'game', gameId: 'megamind' })}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Play</span>
                </button>
              </div>
            </div>
          )}

          {/* Continue Learning */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display text-lg font-bold text-[#0D1B3E] dark:text-white">
                Continue Learning
              </h2>
              <button
                onClick={() => setActiveTab('learn')}
                className="text-xs font-semibold text-[#0056D2] dark:text-sky-400 hover:underline inline-flex items-center gap-1 whitespace-nowrap"
              >
                <span>View all</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <button
              onClick={() => setOverlay({ type: 'topic', topicId: continueTopic.id })}
              className="w-full text-left p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-[#0056D2] transition-colors flex items-center justify-between gap-4 shadow-xs"
            >
              <div className="flex items-center gap-4 min-w-0 flex-1">
                <div className="w-12 h-12 rounded-2xl bg-violet-100 dark:bg-violet-950/60 text-violet-600 dark:text-violet-400 flex items-center justify-center shrink-0">
                  <BookOpen className="w-6 h-6" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-bold text-sm sm:text-base text-[#0D1B3E] dark:text-white truncate">
                    {continueTopic.title}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                    {continueTopic.yearLabel} · {continueTopic.sharedTopicId}
                  </div>
                  <div className="mt-2.5 flex items-center gap-3">
                    <div className="flex-1 h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#0056D2] dark:bg-sky-400 rounded-full transition-all"
                        style={{ width: `${Math.max(pct, 15)}%` }}
                      />
                    </div>
                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
                      {pct}%
                    </span>
                  </div>
                </div>
              </div>
              <div className="w-11 h-11 rounded-full bg-sky-50 dark:bg-sky-950/60 text-[#0056D2] dark:text-sky-400 flex items-center justify-center shrink-0">
                <Play className="w-5 h-5 fill-current ml-0.5" />
              </div>
            </button>
          </section>

          {/* My Subjects Grid */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display text-lg font-bold text-[#0D1B3E] dark:text-white">
                My Subjects
              </h2>
              <button
                onClick={() => setActiveTab('learn')}
                className="text-xs font-semibold text-[#0056D2] dark:text-sky-400 hover:underline inline-flex items-center gap-1 whitespace-nowrap"
              >
                <span>View all</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-3 gap-3">
              {mySubjects.slice(0, 5).map((subj) => (
                <button
                  key={subj.id}
                  onClick={() =>
                    subj.id === 'english' && ks === 'gcse'
                      ? setOverlay({ type: 'english-hub' })
                      : setOverlay({ type: 'subject', subjectId: subj.id })
                  }
                  className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-[#0056D2] transition-colors flex flex-col items-center text-center gap-2.5 min-h-[104px]"
                >
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${subj.accentBg} ${subj.accentText}`}>
                    <SubjectIcon iconKey={subj.iconKey} className="w-5 h-5" />
                  </div>
                  <span className="text-xs sm:text-sm font-semibold text-[#0D1B3E] dark:text-white">
                    {subj.name}
                  </span>
                </button>
              ))}
              <button
                onClick={() => setActiveTab('learn')}
                className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-dashed border-slate-300 dark:border-slate-700 hover:border-[#0056D2] transition-colors flex flex-col items-center justify-center text-center gap-2 min-h-[104px]"
              >
                <Plus className="w-5 h-5 text-slate-500" />
                <span className="text-xs font-medium text-slate-600 dark:text-slate-400">Add Subject</span>
              </button>
            </div>
          </section>
        </div>

        {/* Right Rail Column (5 cols on lg) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Quick Revision (Test Me in 5, Flashcards, Revision Roulette) */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display text-lg font-bold text-[#0D1B3E] dark:text-white">
                Quick Revision
              </h2>
              <button
                onClick={() => setActiveTab('explore')}
                className="text-xs font-semibold text-[#0056D2] dark:text-sky-400 hover:underline inline-flex items-center gap-1 whitespace-nowrap"
              >
                <span>All tools</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              <button
                onClick={() => setOverlay({ type: 'tool', toolId: 'test-me' })}
                className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-[#0056D2] flex flex-col items-center text-center gap-2 min-h-[96px]"
              >
                <Zap className="w-5 h-5 text-violet-600 dark:text-violet-400" />
                <span className="text-xs font-semibold text-[#0D1B3E] dark:text-white leading-tight">
                  Test Me in 5
                </span>
              </button>
              <button
                onClick={() =>
                  setOverlay({ type: 'lesson', topicId: 'plant-organisation', stage: 'practise' })
                }
                className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-[#0056D2] flex flex-col items-center text-center gap-2 min-h-[96px]"
              >
                <Sparkles className="w-5 h-5 text-sky-600 dark:text-sky-400" />
                <span className="text-xs font-semibold text-[#0D1B3E] dark:text-white leading-tight">
                  Flashcards
                </span>
              </button>
              <button
                onClick={() => setOverlay({ type: 'tool', toolId: 'roulette' })}
                className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-[#0056D2] flex flex-col items-center text-center gap-2 min-h-[96px]"
              >
                <Shuffle className="w-5 h-5 text-rose-600 dark:text-rose-400" />
                <span className="text-xs font-semibold text-[#0D1B3E] dark:text-white leading-tight">
                  Revision Roulette
                </span>
              </button>
            </div>
          </section>

          {/* Coming Up Planner Items */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display text-lg font-bold text-[#0D1B3E] dark:text-white">
                Coming Up
              </h2>
              <button
                onClick={() => setOverlay({ type: 'planner' })}
                className="text-xs font-semibold text-[#0056D2] dark:text-sky-400 hover:underline inline-flex items-center gap-1 whitespace-nowrap"
              >
                <span>View my plan</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
              {upcomingTasks.length === 0 ? (
                <div className="p-5 text-center text-xs text-slate-500">
                  All caught up! Tap “View my plan” to add a revision task.
                </div>
              ) : (
                upcomingTasks.map((task) => (
                  <button
                    key={task.id}
                    onClick={() => setOverlay({ type: 'planner' })}
                    className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Calendar
                        className={`w-5 h-5 shrink-0 ${
                          task.type === 'Exam' ? 'text-rose-500' : 'text-[#0056D2] dark:text-sky-400'
                        }`}
                      />
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[#0D1B3E] dark:text-white truncate">
                          {task.title}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {task.subject} · {task.date}
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                  </button>
                ))
              )}
            </div>
          </section>

          {/* Learning Games */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display text-lg font-bold text-[#0D1B3E] dark:text-white">
                Learning Games
              </h2>
              <button
                onClick={() => setActiveTab('explore')}
                className="text-xs font-semibold text-[#0056D2] dark:text-sky-400 hover:underline inline-flex items-center gap-1 whitespace-nowrap"
              >
                <span>View all</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setOverlay({ type: 'game', gameId: 'buzz-off' })}
                className="group rounded-2xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-[#0056D2] text-left transition-colors"
              >
                <SafeAssetImage
                  src={RL_ASSETS.buzzOffBanner}
                  alt="Buzz Off spelling game"
                  className="w-full h-24 object-cover group-hover:scale-[1.02] transition-transform"
                />
                <div className="p-3">
                  <div className="font-bold text-sm text-[#0D1B3E] dark:text-white">Buzz Off</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">Spelling bee · XP</div>
                </div>
              </button>

              <button
                onClick={() => setOverlay({ type: 'game', gameId: 'megamind' })}
                className="group rounded-2xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-[#0056D2] text-left transition-colors"
              >
                <SafeAssetImage
                  src={RL_ASSETS.megamindBanner}
                  alt="MegaMind maths game"
                  className="w-full h-24 object-cover group-hover:scale-[1.02] transition-transform"
                />
                <div className="p-3">
                  <div className="font-bold text-sm text-[#0D1B3E] dark:text-white">RL MegaMind</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">Maths sprint · XP</div>
                </div>
              </button>
            </div>
          </section>

          {/* GCSE English Literature Hub Quick Launch */}
          <button
            onClick={() => setOverlay({ type: 'english-hub' })}
            className="w-full rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-purple-500 transition-colors text-left flex items-center gap-4 p-3.5"
          >
            <SafeAssetImage
              src={RL_ASSETS.macbethHero}
              alt="GCSE English Literature Hub"
              className="w-20 h-20 rounded-2xl object-cover shrink-0"
            />
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold text-purple-600 dark:text-purple-400">
                English Hub
              </div>
              <div className="font-display font-bold text-sm sm:text-base text-[#0D1B3E] dark:text-white truncate">
                Macbeth &amp; GCSE Literature
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Plot, characters, themes, key quotes &amp; quizzes
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 shrink-0 mr-1" />
          </button>
        </div>
      </div>
    </div>
  );
};
