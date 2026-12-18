import React from 'react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Camera,
  CheckCircle2,
  MessageCircle,
  Play,
  Plus,
  Search,
  Shuffle,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react';
import { TOPICS } from '../data/curriculum';
import { DAILY_5_QUESTIONS } from '../data/rewardsAndGames';
import { useRLStore } from '../context/RLStoreContext';
import { RL_ASSETS, SafeAssetImage, SubjectArtworkBadge } from './RLArtwork';

export const HomeDashboard: React.FC = () => {
  const { state, resolvedSubjects, setActiveTab, setOverlay } = useRLStore();
  const { profile, daily5CompletedIds, topicProgress, plannerTasks } = state;
  const ks = profile.keyStage;
  const isPrimary = ks === 'primary';
  const isKS3 = ks === 'ks3';

  const continueTopic =
    TOPICS.find((t) => t.keyStages.includes(ks) && topicProgress[t.id] && !topicProgress[t.id].quiz) ||
    TOPICS.find((t) => t.keyStages.includes(ks)) ||
    TOPICS[0];

  const prog = topicProgress[continueTopic.id] || { video: false, slides: false, practise: false, quiz: false };
  const doneStages = [prog.video, prog.slides, prog.practise, prog.quiz].filter(Boolean).length;
  const pct = Math.round((doneStages / 4) * 100);

  const mySubjects = resolvedSubjects.filter((s) => profile.subjects.includes(s.id));
  const upcomingTasks = plannerTasks.filter((t) => !t.completed).slice(0, 2);

  const displayName = profile.name.trim();
  const greetingText = isPrimary
    ? displayName
      ? `Hi, ${displayName}!`
      : 'Hi there!'
    : isKS3
    ? displayName
      ? `Hey, ${displayName}!`
      : 'Hey there!'
    : displayName
    ? `Good morning, ${displayName}`
    : 'Good morning';

  const subHeading = isPrimary
    ? `${profile.yearGroup} · Key Stage 1/2`
    : isKS3
    ? `${profile.yearGroup} · Key Stage 3`
    : ks === 'alevel'
    ? `${profile.yearGroup} · A-Level`
    : `${profile.yearGroup} (GCSE) · Let's make progress today.`;

  return (
    <div className="space-y-4 sm:space-y-5 pb-6 min-w-0">
      {/* Greeting Header matching PDF p.10-13 */}
      {isPrimary ? (
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="font-display text-2xl font-extrabold text-[#0D1B3E] dark:text-white tracking-tight truncate">
              Hi{displayName ? ', ' : ' '}
              <span className="text-[#0056D2] dark:text-sky-400">
                {displayName ? `${displayName}!` : 'there!'}
              </span>
            </h1>
            <div className="mt-1 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-100/90 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 text-xs font-bold">
              <Trophy className="w-3.5 h-3.5 text-amber-500" />
              <span>{profile.yearGroup}</span>
            </div>
          </div>
          <SafeAssetImage
            src={RL_ASSETS.rileyMascot}
            alt="Riley"
            className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover object-top shrink-0 border border-slate-200 dark:border-slate-700"
          />
        </div>
      ) : (
        <div>
          <h1 className="font-display text-xl min-[375px]:text-2xl font-extrabold text-[#0D1B3E] dark:text-white tracking-tight">
            {isKS3 ? (
              <>
                Hey{displayName ? ', ' : ' '}
                <span className="text-[#0056D2] dark:text-sky-400">
                  {displayName ? `${displayName}!` : 'there!'}
                </span>
              </>
            ) : (
              greetingText
            )}
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{subHeading}</p>
        </div>
      )}

      {/* Universal Search Input Trigger */}
      <button
        onClick={() => setOverlay({ type: 'search' })}
        className="w-full min-h-[44px] px-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center gap-2.5 text-left text-xs sm:text-sm text-slate-500 dark:text-slate-400 hover:border-[#0056D2] transition-colors shadow-xs"
      >
        <Search className="w-4 h-4 text-slate-400 shrink-0" />
        <span className="truncate flex-1">
          {isPrimary ? 'What do you want to learn?' : 'Search any topic, subject or tool'}
        </span>
        {isPrimary && <Sparkles className="w-4 h-4 text-purple-500 shrink-0" />}
      </button>

      {/* Stuck on something? / Ask Riley & Scan Homework Card (PDF p.10 & p.12) */}
      {!isPrimary && (
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3.5 sm:p-4 flex items-center justify-between gap-2.5 shadow-xs overflow-hidden">
          <div className="space-y-2.5 flex-1 min-w-0">
            <div>
              <h2 className="font-display text-base sm:text-lg font-extrabold text-[#0D1B3E] dark:text-white leading-tight">
                {isKS3 ? 'Need a little help?' : 'Stuck on something?'}
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-snug">
                {isKS3
                  ? 'From tricky homework to curious questions.'
                  : 'Get help understanding any question.'}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setActiveTab('ask')}
                className="min-h-[40px] px-3 py-1.5 rounded-full bg-[#0056D2] hover:bg-[#0046AD] text-white text-[11px] sm:text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                <span>Ask a question</span>
              </button>
              <button
                onClick={() => setOverlay({ type: 'scanner' })}
                className="min-h-[40px] px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-[#0D1B3E] dark:text-white text-[11px] sm:text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
              >
                <Camera className="w-3.5 h-3.5 text-[#0056D2] dark:text-sky-400 shrink-0" />
                <span>Scan homework</span>
              </button>
            </div>
          </div>
          <SafeAssetImage
            src={RL_ASSETS.rileyMascot}
            alt="Ask Riley"
            className="w-20 h-24 min-[375px]:w-24 min-[375px]:h-28 rounded-2xl object-cover object-top shrink-0"
          />
        </div>
      )}

      {/* Your Daily 5 Hero Card matching PDF p.10-13 */}
      <div className="rounded-3xl bg-gradient-to-r from-[#0052CC] via-[#0B66E4] to-[#1D84FF] text-white p-4 sm:p-5 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <SafeAssetImage
              src={RL_ASSETS.daily5Notebook}
              alt="Daily 5"
              className="w-12 h-12 rounded-xl object-contain bg-white/10 p-1 shrink-0"
              fallbackLabel="5"
            />
            <div className="min-w-0">
              <h2 className="font-display text-lg sm:text-xl font-extrabold leading-tight">
                Your <span className="text-amber-300">Daily 5</span>
              </h2>
              <p className="text-[11px] sm:text-xs text-sky-100 mt-0.5 leading-snug">
                {isPrimary
                  ? 'Five quick questions to keep you learning!'
                  : isKS3
                  ? '5 questions picked just for you.'
                  : '5 personalised questions for you today.'}
              </p>
            </div>
          </div>
          <button
            onClick={() => setOverlay({ type: 'daily5' })}
            className={`min-h-[40px] px-3.5 py-2 rounded-full font-bold text-xs inline-flex items-center gap-1 shrink-0 whitespace-nowrap transition-colors ${
              isPrimary
                ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                : 'bg-white text-[#0056D2] hover:bg-sky-50'
            }`}
          >
            <span>{daily5CompletedIds.length >= 5 ? 'Review' : isPrimary ? "Let's go!" : 'Continue'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {DAILY_5_QUESTIONS.map((q, idx) => {
              const done = daily5CompletedIds.includes(q.id);
              return (
                <div
                  key={q.id}
                  className={`w-6 h-6 min-[375px]:w-7 min-[375px]:h-7 rounded-full flex items-center justify-center text-[11px] font-bold border ${
                    done
                      ? 'bg-emerald-400 border-emerald-200 text-slate-950'
                      : 'bg-white/20 border-white/40 text-white'
                  }`}
                >
                  {done ? <CheckCircle2 className="w-3.5 h-3.5" /> : idx + 1}
                </div>
              );
            })}
          </div>
          <span className="text-[11px] font-semibold text-sky-100 tabular-nums whitespace-nowrap">
            {Math.min(daily5CompletedIds.length, 5)} of 5 complete · 3–5 mins
          </span>
        </div>
      </div>

      {/* Continue Learning */}
      <section className="min-w-0">
        <div className="flex items-center justify-between mb-2.5">
          <h2 className="font-display text-base sm:text-lg font-bold text-[#0D1B3E] dark:text-white">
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
          className="w-full text-left p-3.5 sm:p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-[#0056D2] transition-colors flex items-center justify-between gap-3 shadow-xs"
        >
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="w-11 h-11 rounded-2xl bg-violet-100 dark:bg-violet-950/60 text-violet-600 dark:text-violet-400 flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-bold text-sm text-[#0D1B3E] dark:text-white truncate">
                {continueTopic.title}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                {continueTopic.yearLabel} · {continueTopic.sharedTopicId}
              </div>
              <div className="mt-2 flex items-center gap-2.5">
                <div className="flex-1 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#0056D2] dark:bg-sky-400 rounded-full transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
                  {pct}%
                </span>
              </div>
            </div>
          </div>
          <div className="w-10 h-10 rounded-full bg-sky-50 dark:bg-sky-950/60 text-[#0056D2] dark:text-sky-400 flex items-center justify-center shrink-0">
            <Play className="w-4 h-4 fill-current ml-0.5" />
          </div>
        </button>
      </section>

      {/* Primary-specific "Try Something New!" Treasure Challenge (PDF p.13 right) */}
      {isPrimary && (
        <div className="rounded-3xl bg-gradient-to-br from-sky-100 via-emerald-50 to-sky-50 dark:from-emerald-950/40 dark:to-sky-950/40 border border-emerald-200/80 dark:border-emerald-800/50 p-4 overflow-hidden">
          <div className="text-center mb-3">
            <div className="font-display text-lg font-extrabold text-[#0D1B3E] dark:text-white">
              Try Something <span className="text-[#0056D2] dark:text-sky-400">New!</span>
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-300">
              A quick challenge picked for you!
            </div>
          </div>
          <div className="flex items-center gap-3 bg-white/95 dark:bg-slate-900/95 rounded-2xl p-3 border border-white dark:border-slate-800 shadow-xs">
            <SafeAssetImage
              src={RL_ASSETS.treasureChest}
              alt="Times Table Challenge"
              className="w-14 h-12 rounded-xl object-cover shrink-0"
            />
            <div className="min-w-0 flex-1">
              <div className="font-display text-sm font-extrabold text-[#0D1B3E] dark:text-white truncate">
                Master your 7 Times Table
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Maths · About 5 minutes
              </div>
            </div>
            <button
              onClick={() => setOverlay({ type: 'game', gameId: 'megamind' })}
              aria-label="Play 7 Times Table challenge"
              className="w-10 h-10 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 flex items-center justify-center shrink-0 shadow-xs"
            >
              <Play className="w-4 h-4 fill-current ml-0.5" />
            </button>
          </div>
        </div>
      )}

      {/* Coming Up Planner Cards (GCSE & KS3 matching PDF p.10) */}
      {!isPrimary && (
        <section>
          <div className="flex items-center justify-between mb-2.5">
            <h2 className="font-display text-base sm:text-lg font-bold text-[#0D1B3E] dark:text-white">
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
          {upcomingTasks.length === 0 ? (
            <button
              onClick={() => setOverlay({ type: 'planner' })}
              className="w-full p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center text-xs text-slate-500"
            >
              All caught up! Tap to add a homework or exam reminder.
            </button>
          ) : (
            <div className="grid grid-cols-1 min-[340px]:grid-cols-2 gap-2.5">
              {upcomingTasks.map((task) => (
                <button
                  key={task.id}
                  onClick={() => setOverlay({ type: 'planner' })}
                  className="p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-[#0056D2] flex items-center gap-2.5 text-left min-w-0 transition-colors"
                >
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      task.type === 'Exam'
                        ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400'
                        : 'bg-sky-50 text-[#0056D2] dark:bg-sky-950/50 dark:text-sky-400'
                    }`}
                  >
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold text-[#0D1B3E] dark:text-white truncate">
                      {task.title}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {task.date}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      {/* My Subjects Grid */}
      <section>
        <div className="flex items-center justify-between mb-2.5">
          <h2 className="font-display text-base sm:text-lg font-bold text-[#0D1B3E] dark:text-white">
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
        <div className="grid grid-cols-3 gap-2.5">
          {mySubjects.slice(0, isPrimary ? 3 : 5).map((subj) => (
            <button
              key={subj.id}
              onClick={() =>
                subj.id === 'english' && ks === 'gcse'
                  ? setOverlay({ type: 'english-hub' })
                  : setOverlay({ type: 'subject', subjectId: subj.id })
              }
              className="p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-[#0056D2] transition-colors flex flex-col items-center justify-center text-center gap-2 min-h-[92px] min-w-0"
            >
              <SubjectArtworkBadge
                iconKey={subj.iconKey}
                imageUrl={subj.imageUrl}
                accentBg={subj.accentBg}
                accentText={subj.accentText}
                name={subj.name}
                boxClassName="w-11 h-11 rounded-xl"
                iconClassName="w-5 h-5"
              />
              <span className="text-xs font-semibold text-[#0D1B3E] dark:text-white truncate max-w-full">
                {subj.name}
              </span>
            </button>
          ))}
          {!isPrimary && (
            <button
              onClick={() => setActiveTab('learn')}
              className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-dashed border-slate-300 dark:border-slate-700 hover:border-[#0056D2] transition-colors flex flex-col items-center justify-center text-center gap-2 min-h-[92px] min-w-0"
            >
              <Plus className="w-5 h-5 text-slate-500" />
              <span className="text-[11px] font-medium text-slate-600 dark:text-slate-400 leading-tight">
                Add Subject
              </span>
            </button>
          )}
        </div>
      </section>

      {/* Quick Revision / More to Explore */}
      <section>
        <div className="flex items-center justify-between mb-2.5">
          <h2 className="font-display text-base sm:text-lg font-bold text-[#0D1B3E] dark:text-white">
            {isPrimary ? 'More to Explore' : 'Quick Revision'}
          </h2>
          <button
            onClick={() => setActiveTab('explore')}
            className="text-xs font-semibold text-[#0056D2] dark:text-sky-400 hover:underline inline-flex items-center gap-1 whitespace-nowrap"
          >
            <span>All tools</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={() =>
              isPrimary
                ? setOverlay({ type: 'lesson', topicId: 'adding-fractions', stage: 'practise' })
                : setOverlay({ type: 'tool', toolId: 'test-me' })
            }
            className="p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-[#0056D2] flex flex-col items-center justify-center text-center gap-1.5 min-h-[88px] min-w-0"
          >
            {isPrimary ? (
              <Sparkles className="w-5 h-5 text-violet-600 dark:text-violet-400 shrink-0" />
            ) : (
              <Zap className="w-5 h-5 text-violet-600 dark:text-violet-400 shrink-0" />
            )}
            <span className="text-[11px] font-semibold text-[#0D1B3E] dark:text-white leading-tight">
              {isPrimary ? 'Flashcards' : 'Test Me in 5'}
            </span>
          </button>
          <button
            onClick={() =>
              isPrimary
                ? setOverlay({ type: 'tool', toolId: 'roulette' })
                : setOverlay({ type: 'lesson', topicId: 'plant-organisation', stage: 'practise' })
            }
            className="p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-[#0056D2] flex flex-col items-center justify-center text-center gap-1.5 min-h-[88px] min-w-0"
          >
            {isPrimary ? (
              <Shuffle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
            ) : (
              <Sparkles className="w-5 h-5 text-sky-600 dark:text-sky-400 shrink-0" />
            )}
            <span className="text-[11px] font-semibold text-[#0D1B3E] dark:text-white leading-tight">
              {isPrimary ? 'Revision Roulette' : 'Flashcards'}
            </span>
          </button>
          <button
            onClick={() =>
              setOverlay({ type: 'tool', toolId: isPrimary ? 'exam-plan' : 'roulette' })
            }
            className="p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-[#0056D2] flex flex-col items-center justify-center text-center gap-1.5 min-h-[88px] min-w-0"
          >
            {isPrimary ? (
              <Calendar className="w-5 h-5 text-[#0056D2] dark:text-sky-400 shrink-0" />
            ) : (
              <Shuffle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
            )}
            <span className="text-[11px] font-semibold text-[#0D1B3E] dark:text-white leading-tight">
              {isPrimary ? 'My Exam Plan' : 'Revision Roulette'}
            </span>
          </button>
        </div>
      </section>

      {/* Learning Games (Using original Buzz Off & MegaMind artwork banners) */}
      <section>
        <div className="flex items-center justify-between mb-2.5">
          <h2 className="font-display text-base sm:text-lg font-bold text-[#0D1B3E] dark:text-white">
            {isPrimary ? "Let's Play!" : 'Learning Games'}
          </h2>
          <button
            onClick={() => setActiveTab('explore')}
            className="text-xs font-semibold text-[#0056D2] dark:text-sky-400 hover:underline inline-flex items-center gap-1 whitespace-nowrap"
          >
            <span>View all</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            onClick={() => setOverlay({ type: 'game', gameId: 'buzz-off' })}
            className="group rounded-2xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-[#0056D2] text-left transition-colors min-w-0"
          >
            <SafeAssetImage
              src={RL_ASSETS.buzzOffBanner}
              alt="Buzz Off spelling game"
              className="w-full h-24 object-cover group-hover:scale-[1.02] transition-transform"
            />
            <div className="p-2.5">
              <div className="font-bold text-xs sm:text-sm text-[#0D1B3E] dark:text-white truncate">Buzz Off</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">Spelling bee · XP</div>
            </div>
          </button>

          <button
            onClick={() => setOverlay({ type: 'game', gameId: 'megamind' })}
            className="group rounded-2xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-[#0056D2] text-left transition-colors min-w-0"
          >
            <SafeAssetImage
              src={RL_ASSETS.megamindBanner}
              alt="MegaMind maths game"
              className="w-full h-24 object-cover group-hover:scale-[1.02] transition-transform"
            />
            <div className="p-2.5">
              <div className="font-bold text-xs sm:text-sm text-[#0D1B3E] dark:text-white truncate">RL MegaMind</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">Maths sprint · XP</div>
            </div>
          </button>
        </div>
      </section>

      {/* GCSE English Literature Hub Quick Launch */}
      {!isPrimary && (
        <button
          onClick={() => setOverlay({ type: 'english-hub' })}
          className="w-full rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-purple-500 transition-colors text-left flex items-center gap-3.5 p-3"
        >
          <SafeAssetImage
            src={RL_ASSETS.macbethHero}
            alt="GCSE English Literature Hub"
            className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover shrink-0"
          />
          <div className="min-w-0 flex-1">
            <div className="text-[11px] font-semibold text-purple-600 dark:text-purple-400">
              English Hub
            </div>
            <div className="font-display font-bold text-sm sm:text-base text-[#0D1B3E] dark:text-white truncate">
              Macbeth &amp; GCSE Literature
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
              Plot, characters, themes, key quotes &amp; quizzes
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400 shrink-0 mr-1" />
        </button>
      )}

      {/* Primary KS1/2 Soft Green Grass Footer matching PDF p.13 */}
      {isPrimary && (
        <div className="pt-2 -mx-3.5 sm:-mx-4 overflow-hidden pointer-events-none">
          <svg viewBox="0 0 430 48" className="w-full h-10 opacity-90 dark:opacity-30" preserveAspectRatio="none">
            <path d="M0,32 Q95,4 215,24 T430,18 L430,48 L0,48 Z" fill="#86EFAC" />
            <path d="M0,38 Q130,18 260,34 T430,28 L430,48 L0,48 Z" fill="#4ADE80" />
          </svg>
        </div>
      )}
    </div>
  );
};
