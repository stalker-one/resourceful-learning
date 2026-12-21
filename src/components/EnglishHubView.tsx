import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Check,
  CheckCircle2,
  Compass,
  Lightbulb,
  Quote,
  Search,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import { ENGLISH_TEXTS, getEnglishStudyData } from '../data/englishHub';
import { useRLStore } from '../context/RLStoreContext';
import { RL_ASSETS, SafeAssetImage } from './RLArtwork';

type CategoryFilter = 'all' | 'shakespeare' | 'nineteenth-century' | 'modern' | 'poetry';
type HubSection = 'menu' | 'plot' | 'characters' | 'themes' | 'context' | 'quotations' | 'analysis' | 'quiz';

const SECTION_KEYS: Array<Exclude<HubSection, 'menu'>> = [
  'plot',
  'characters',
  'themes',
  'context',
  'quotations',
  'analysis',
  'quiz',
];

export const EnglishHubView: React.FC<{ initialSlug?: string }> = ({ initialSlug }) => {
  const {
    state,
    setOverlay,
    toggleEnglishQuoteSaved,
    toggleEnglishQuoteLearned,
    markEnglishSectionCompleted,
    awardUniqueXp,
    askRileyWithPrompt,
  } = useRLStore();

  const [category, setCategory] = useState<CategoryFilter>('all');
  const [search, setSearch] = useState('');
  const [selectedSlug, setSelectedSlug] = useState<string | null>(initialSlug || null);
  const [section, setSection] = useState<HubSection>('menu');

  // Analysis Quiz state (PDF p.26)
  const [qIdx, setQIdx] = useState(0);
  const [picked, setPicked] = useState('');
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);
  const [quizDone, setQuizDone] = useState(false);
  const [wrongAnswers, setWrongAnswers] = useState<
    Array<{ prompt: string; chosen: string; correct: string; explanation: string }>
  >([]);
  const [showReviewMistakes, setShowReviewMistakes] = useState(false);

  const filteredTexts = ENGLISH_TEXTS.filter((t) => {
    const matchesCat = category === 'all' || t.category === category;
    const matchesQuery =
      !search.trim() ||
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      t.author.toLowerCase().includes(search.toLowerCase());
    return matchesCat && matchesQuery;
  });

  const isSectionDone = (slug: string, key: string) =>
    state.englishCompletedSections.includes(`${slug}:${key}`) ||
    (slug === 'macbeth' && state.englishCompletedSections.includes(key));

  const getCompletedCount = (slug: string) =>
    SECTION_KEYS.filter((k) => isSectionDone(slug, k)).length;

  const activeText = ENGLISH_TEXTS.find((t) => t.slug === selectedSlug) || null;
  const activeStudy = activeText ? getEnglishStudyData(activeText.slug) : null;
  const completedCount = activeText ? getCompletedCount(activeText.slug) : 0;

  const activeQuizQuestion = activeStudy ? activeStudy.quiz[qIdx] : null;
  const totalQuizQuestions = activeStudy ? activeStudy.quiz.length : 1;
  const accuracyPct = Math.round((score / Math.max(1, totalQuizQuestions)) * 100);
  const ringRadius = 38;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference - (accuracyPct / 100) * ringCircumference;

  return (
    <div className="fixed inset-y-0 left-1/2 -translate-x-1/2 w-full sm:max-w-[430px] z-50 bg-[#F6F9FE] dark:bg-slate-950 touch-scroll pt-safe pb-safe sm:shadow-2xl">
      <div className="px-4 py-4 space-y-5 pb-12">
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-2">
          <button
            onClick={() => {
              if (section !== 'menu') setSection('menu');
              else if (selectedSlug) setSelectedSlug(null);
              else setOverlay({ type: 'none' });
            }}
            className="min-w-[44px] min-h-[44px] rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <span className="text-xs font-bold text-purple-700 dark:text-purple-400 truncate">
            GCSE English Literature Hub
          </span>
          <button
            onClick={() => setOverlay({ type: 'none' })}
            className="text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white px-2 shrink-0"
          >
            Done
          </button>
        </div>

        {/* HUB INDEX (PDF p.25 left) */}
        {!activeText && (
          <div className="space-y-5">
            <div className="p-6 rounded-3xl bg-gradient-to-br from-[#2D1B69] to-[#5B21B6] text-white">
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold">English Literature</h1>
              <p className="text-xs sm:text-sm text-purple-100 mt-1">
                Revise key texts. Test your knowledge. Build exam confidence.
              </p>
              <div className="mt-4 relative">
                <Search className="w-4 h-4 text-purple-200 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search for a text..."
                  className="w-full min-h-[44px] pl-10 pr-4 rounded-xl bg-white/15 border border-white/20 text-sm text-white placeholder:text-purple-200 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'shakespeare', label: 'Shakespeare' },
                  { id: 'nineteenth-century', label: '19th-Century' },
                  { id: 'modern', label: 'Modern' },
                  { id: 'poetry', label: 'Poetry' },
                ] as const
              ).map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setCategory(cat.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 ${
                    category === cat.id
                      ? 'bg-[#4C1D95] text-white'
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-3">
              {filteredTexts.map((txt) => {
                const count = getCompletedCount(txt.slug);
                return (
                  <button
                    key={txt.slug}
                    onClick={() => {
                      setSelectedSlug(txt.slug);
                      setSection('menu');
                    }}
                    className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-purple-500 flex items-center justify-between gap-4 text-left transition-colors"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      {txt.bannerImage ? (
                        <SafeAssetImage
                          src={txt.bannerImage}
                          alt={txt.title}
                          className="w-16 h-16 rounded-xl object-cover shrink-0"
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-xl bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
                          <BookOpen className="w-7 h-7" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="font-display font-bold text-base text-[#0D1B3E] dark:text-white truncate">
                          {txt.title}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {txt.author} · {txt.categoryLabel}
                        </div>
                        <div className="text-xs font-medium text-purple-700 dark:text-purple-400 mt-1">
                          {count > 0 ? `${count} of 7 sections completed` : 'Explore study guide'}
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* SELECTED TEXT DASHBOARD (PDF p.25 right) */}
        {activeText && activeStudy && section === 'menu' && (
          <div className="space-y-5">
            <div className="rounded-3xl overflow-hidden bg-[#1E1B4B] text-white relative">
              <SafeAssetImage
                src={activeText.bannerImage || RL_ASSETS.macbethHero}
                alt={activeText.title}
                className="w-full h-44 sm:h-52 object-cover opacity-55"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1E1B4B] via-[#1E1B4B]/60 to-transparent p-6 flex flex-col justify-end">
                <div className="text-xs font-medium text-purple-200">
                  English Literature · {activeText.categoryLabel}
                </div>
                <h1 className="font-display text-2xl sm:text-3xl font-extrabold mt-0.5">
                  {activeText.title}
                </h1>
                <div className="text-xs text-purple-200">{activeText.author}</div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between text-xs font-semibold mb-2">
                <span className="text-slate-600 dark:text-slate-400">Your revision progress</span>
                <span className="text-purple-700 dark:text-purple-400 tabular-nums">
                  {completedCount} of 7 completed
                </span>
              </div>
              <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-purple-600 rounded-full transition-all"
                  style={{ width: `${Math.round((completedCount / 7) * 100)}%` }}
                />
              </div>
            </div>

            <div className="space-y-2.5">
              {(
                [
                  { id: 'plot', title: 'Plot', sub: 'How well do you know the story?', icon: BookOpen },
                  { id: 'characters', title: 'Characters', sub: 'Test your character knowledge', icon: Users },
                  { id: 'themes', title: 'Themes', sub: 'Explore main ideas and messages', icon: Sparkles },
                  { id: 'context', title: 'Context', sub: activeStudy.contextSubtitle, icon: Compass },
                  { id: 'quotations', title: 'Key Quotes', sub: 'Do you know the important quotations?', icon: Quote },
                  { id: 'analysis', title: 'Analysis & Essay Plans', sub: 'Test your understanding and interpretation', icon: Lightbulb },
                  { id: 'quiz', title: 'Final Quiz', sub: 'Bring everything together', icon: Trophy },
                ] as const
              ).map((item) => {
                const done = isSectionDone(activeText.slug, item.id);
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setSection(item.id);
                      if (item.id === 'quiz') {
                        setQIdx(0);
                        setPicked('');
                        setChecked(false);
                        setScore(0);
                        setQuizDone(false);
                        setWrongAnswers([]);
                        setShowReviewMistakes(false);
                      }
                    }}
                    className="w-full p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-purple-500 flex items-center justify-between gap-3 text-left"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
                        <item.icon className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-sm sm:text-base text-[#0D1B3E] dark:text-white truncate">
                          {item.title}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 truncate">{item.sub}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {done && <CheckCircle2 className="w-5 h-5 text-emerald-500" />}
                      <ArrowRight className="w-4 h-4 text-slate-400" />
                    </div>
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => setSection('analysis')}
              className="w-full p-4 rounded-2xl bg-gradient-to-r from-[#2D1B69] to-[#5B21B6] text-white flex items-center justify-between gap-3 text-left"
            >
              <div>
                <div className="font-display font-bold text-sm">Explore full study guide</div>
                <div className="text-xs text-purple-200">
                  Dive deeper into essay plans and Grade 9 exam paragraphs
                </div>
              </div>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          </div>
        )}

        {/* SUB-SECTIONS */}
        {activeText && activeStudy && section === 'plot' && (
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-extrabold text-[#0D1B3E] dark:text-white">
              {activeText.title} · Plot Overview
            </h2>
            {activeStudy.plotActs.map((a) => (
              <div key={a.act} className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
                <div className="text-xs font-bold text-purple-700 dark:text-purple-400">{a.act}</div>
                <div className="font-display font-bold text-lg text-[#0D1B3E] dark:text-white">{a.title}</div>
                <p className="text-sm text-slate-600 dark:text-slate-300">{a.summary}</p>
                <div className="text-xs italic text-purple-800 dark:text-purple-300 pt-1">{a.keyMoment}</div>
              </div>
            ))}
            <button
              onClick={() => {
                markEnglishSectionCompleted(`${activeText.slug}:plot`);
                setSection('menu');
              }}
              className="w-full min-h-[48px] rounded-2xl bg-[#4C1D95] text-white font-semibold text-sm"
            >
              Mark Plot Complete
            </button>
          </div>
        )}

        {activeText && activeStudy && section === 'characters' && (
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-extrabold text-[#0D1B3E] dark:text-white">
              {activeText.title} · Characters
            </h2>
            {activeStudy.characters.map((ch) => (
              <div key={ch.key} className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
                <div className="text-xs font-semibold text-purple-700 dark:text-purple-400">{ch.role}</div>
                <div className="font-display font-bold text-lg text-[#0D1B3E] dark:text-white">{ch.name}</div>
                <p className="text-sm text-slate-600 dark:text-slate-300">{ch.tagline}</p>
                <div className="text-xs text-slate-500 dark:text-slate-400">{ch.traits.join(' · ')}</div>
                <p className="text-xs text-slate-700 dark:text-slate-300 pt-1">{ch.conflict}</p>
              </div>
            ))}
            <button
              onClick={() => {
                markEnglishSectionCompleted(`${activeText.slug}:characters`);
                setSection('menu');
              }}
              className="w-full min-h-[48px] rounded-2xl bg-[#4C1D95] text-white font-semibold text-sm"
            >
              Mark Characters Complete
            </button>
          </div>
        )}

        {activeText && activeStudy && section === 'themes' && (
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-extrabold text-[#0D1B3E] dark:text-white">
              {activeText.title} · Themes
            </h2>
            {activeStudy.themes.map((th) => (
              <div key={th.key} className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
                <div className="font-display font-bold text-lg text-[#0D1B3E] dark:text-white">{th.title}</div>
                <p className="text-sm text-slate-600 dark:text-slate-300">{th.summary}</p>
                <div className="text-xs italic text-purple-700 dark:text-purple-300">{th.quotes.join(' · ')}</div>
              </div>
            ))}
            <button
              onClick={() => {
                markEnglishSectionCompleted(`${activeText.slug}:themes`);
                setSection('menu');
              }}
              className="w-full min-h-[48px] rounded-2xl bg-[#4C1D95] text-white font-semibold text-sm"
            >
              Mark Themes Complete
            </button>
          </div>
        )}

        {activeText && activeStudy && section === 'context' && (
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-extrabold text-[#0D1B3E] dark:text-white">
              {activeText.title} · Historical Context
            </h2>
            {activeStudy.context.map((c) => (
              <div key={c.title} className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5">
                <div className="font-display font-bold text-base text-[#0D1B3E] dark:text-white">{c.title}</div>
                <p className="text-sm text-slate-600 dark:text-slate-300">{c.detail}</p>
              </div>
            ))}
            <button
              onClick={() => {
                markEnglishSectionCompleted(`${activeText.slug}:context`);
                setSection('menu');
              }}
              className="w-full min-h-[48px] rounded-2xl bg-[#4C1D95] text-white font-semibold text-sm"
            >
              Mark Context Complete
            </button>
          </div>
        )}

        {activeText && activeStudy && section === 'quotations' && (
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-extrabold text-[#0D1B3E] dark:text-white">
              {activeText.title} · Key Quotations
            </h2>
            {activeStudy.quotations.map((q) => {
              const saved = state.englishSavedQuotes.includes(q.key);
              const learned = state.englishLearnedQuotes.includes(q.key);
              return (
                <div key={q.key} className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs font-medium text-purple-700 dark:text-purple-400">
                        {q.speaker} · {q.ref}
                      </div>
                      <div className="font-display text-lg font-bold text-[#0D1B3E] dark:text-white mt-1">
                        “{q.text}”
                      </div>
                    </div>
                    <button
                      onClick={() => toggleEnglishQuoteSaved(q.key)}
                      aria-label="Save quotation"
                      className={`p-2 rounded-xl border ${
                        saved ? 'bg-purple-600 border-purple-600 text-white' : 'border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      <Bookmark className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">{q.simple}</p>
                  <div className="p-3 rounded-xl bg-purple-50 dark:bg-purple-950/40 text-xs text-purple-900 dark:text-purple-200">
                    <strong>Exam analysis:</strong> {q.examUse}
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-xs text-slate-500">{q.tags.join(' · ')}</span>
                    <button
                      onClick={() => toggleEnglishQuoteLearned(q.key)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 ${
                        learned
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{learned ? 'Learned' : 'Mark learned'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
            <button
              onClick={() => {
                markEnglishSectionCompleted(`${activeText.slug}:quotations`);
                setSection('menu');
              }}
              className="w-full min-h-[48px] rounded-2xl bg-[#4C1D95] text-white font-semibold text-sm"
            >
              Mark Key Quotes Complete
            </button>
          </div>
        )}

        {activeText && activeStudy && section === 'analysis' && (
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-extrabold text-[#0D1B3E] dark:text-white">
              {activeText.title} · Essay Analysis Guide
            </h2>
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
              <div className="font-bold text-base text-[#0D1B3E] dark:text-white">
                {activeStudy.essayPrompt}
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300">{activeStudy.essayGuide}</p>
              <button
                onClick={() =>
                  askRileyWithPrompt(
                    `Help me write a Grade 9 GCSE English paragraph answering: "${activeStudy.essayPrompt}"`,
                  )
                }
                className="min-h-[42px] px-4 py-2 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Sparkles className="w-4 h-4" />
                <span>Practise essay paragraph with Riley</span>
              </button>
            </div>
            <button
              onClick={() => {
                markEnglishSectionCompleted(`${activeText.slug}:analysis`);
                setSection('menu');
              }}
              className="w-full min-h-[48px] rounded-2xl bg-[#4C1D95] text-white font-semibold text-sm"
            >
              Mark Analysis Complete
            </button>
          </div>
        )}

        {/* ENGLISH HUB ANALYSIS QUIZ (PDF p.26) */}
        {activeText && activeStudy && section === 'quiz' && activeQuizQuestion && (
          <div className="space-y-4">
            {!quizDone ? (
              <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
                <div className="flex items-center justify-between text-xs font-semibold text-purple-700 dark:text-purple-400">
                  <span>{activeText.title} · Analysis Quiz</span>
                  <span className="tabular-nums">
                    Question {qIdx + 1} of {activeStudy.quiz.length}
                  </span>
                </div>
                <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-purple-600 rounded-full transition-all"
                    style={{ width: `${Math.round(((qIdx + 1) / activeStudy.quiz.length) * 100)}%` }}
                  />
                </div>
                <h2 className="font-display text-xl font-bold text-[#0D1B3E] dark:text-white">
                  {activeQuizQuestion.prompt}
                </h2>
                <div className="space-y-2.5">
                  {activeQuizQuestion.options.map((o) => {
                    const right = o.id === activeQuizQuestion.answer;
                    const isPicked = picked === o.id;
                    return (
                      <button
                        key={o.id}
                        disabled={checked}
                        onClick={() => setPicked(o.id)}
                        className={`w-full min-h-[48px] px-4 py-3 rounded-2xl border text-left flex items-center gap-3 ${
                          checked
                            ? right
                              ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40'
                              : isPicked
                              ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/40'
                              : 'border-slate-200 dark:border-slate-800'
                            : isPicked
                            ? 'border-[#4C1D95] bg-[#4C1D95] text-white'
                            : 'border-slate-200 dark:border-slate-800'
                        }`}
                      >
                        <span className="font-bold uppercase text-xs">{o.id}</span>
                        <span className="text-sm font-medium">{o.label}</span>
                      </button>
                    );
                  })}
                </div>

                {!checked ? (
                  <button
                    disabled={!picked}
                    onClick={() => {
                      setChecked(true);
                      if (picked === activeQuizQuestion.answer) {
                        setScore((s) => s + 1);
                      } else {
                        const chosenLabel =
                          activeQuizQuestion.options.find((o) => o.id === picked)?.label || picked;
                        const correctLabel =
                          activeQuizQuestion.options.find((o) => o.id === activeQuizQuestion.answer)?.label ||
                          activeQuizQuestion.answer;
                        setWrongAnswers((prev) => [
                          ...prev,
                          {
                            prompt: activeQuizQuestion.prompt,
                            chosen: chosenLabel,
                            correct: correctLabel,
                            explanation: activeQuizQuestion.explanation,
                          },
                        ]);
                      }
                    }}
                    className="w-full min-h-[48px] rounded-xl bg-[#4C1D95] text-white font-semibold text-sm disabled:opacity-40"
                  >
                    Check answer →
                  </button>
                ) : (
                  <div className="space-y-3">
                    <div
                      className={`p-4 rounded-2xl border ${
                        picked === activeQuizQuestion.answer
                          ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200'
                          : 'bg-rose-50 dark:bg-rose-950/30 border-rose-200'
                      }`}
                    >
                      <div className="font-bold text-sm text-[#0D1B3E] dark:text-white">
                        {picked === activeQuizQuestion.answer ? 'Correct!' : 'Not quite.'}
                      </div>
                      <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 mt-1">
                        {activeQuizQuestion.explanation}
                      </p>
                    </div>
                    <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50">
                      <div className="text-xs font-bold text-amber-800 dark:text-amber-300">Key takeaway</div>
                      <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 mt-0.5">
                        {activeQuizQuestion.keyTakeaway}
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        if (qIdx + 1 < activeStudy.quiz.length) {
                          setQIdx(qIdx + 1);
                          setPicked('');
                          setChecked(false);
                        } else {
                          markEnglishSectionCompleted(`${activeText.slug}:quiz`);
                          awardUniqueXp(`english:${activeText.slug}:quiz`, 50);
                          setQuizDone(true);
                        }
                      }}
                      className="w-full min-h-[48px] rounded-xl bg-[#4C1D95] text-white font-semibold text-sm"
                    >
                      {qIdx + 1 < activeStudy.quiz.length ? 'Next question →' : 'See results →'}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 text-center space-y-5">
                {/* Circular accuracy ring (PDF p.26 right) */}
                <div className="relative w-24 h-24 mx-auto">
                  <svg className="w-24 h-24 -rotate-90" viewBox="0 0 96 96">
                    <circle
                      cx="48"
                      cy="48"
                      r={ringRadius}
                      stroke="currentColor"
                      strokeWidth="8"
                      fill="none"
                      className="text-purple-100 dark:text-purple-950"
                    />
                    <circle
                      cx="48"
                      cy="48"
                      r={ringRadius}
                      stroke="currentColor"
                      strokeWidth="8"
                      strokeLinecap="round"
                      fill="none"
                      strokeDasharray={ringCircumference}
                      strokeDashoffset={ringOffset}
                      className="text-purple-600 transition-all duration-500"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="font-display text-lg font-extrabold text-[#0D1B3E] dark:text-white tabular-nums">
                      {accuracyPct}%
                    </span>
                  </div>
                </div>

                <div>
                  <h2 className="font-display text-2xl font-extrabold text-[#0D1B3E] dark:text-white">
                    Quiz complete!
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                    {score}/{activeStudy.quiz.length} correct · +50 XP earned
                  </p>
                </div>

                {showReviewMistakes && wrongAnswers.length > 0 && (
                  <div className="text-left space-y-2.5 p-4 rounded-2xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900">
                    <div className="text-xs font-bold text-rose-700 dark:text-rose-300">
                      Mistakes to review ({wrongAnswers.length})
                    </div>
                    {wrongAnswers.map((w, i) => (
                      <div key={i} className="space-y-1 text-xs border-t border-rose-200/70 pt-2 first:border-t-0 first:pt-0">
                        <div className="font-semibold text-[#0D1B3E] dark:text-white">{w.prompt}</div>
                        <div className="text-rose-600 dark:text-rose-400">Your answer: {w.chosen}</div>
                        <div className="text-emerald-700 dark:text-emerald-300">Correct: {w.correct}</div>
                        <div className="text-slate-600 dark:text-slate-300">{w.explanation}</div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="space-y-2.5">
                  <button
                    onClick={() => setSection('themes')}
                    className="w-full min-h-[48px] rounded-xl bg-[#4C1D95] text-white font-semibold text-sm"
                  >
                    Continue to Themes →
                  </button>
                  {wrongAnswers.length > 0 && (
                    <button
                      onClick={() => setShowReviewMistakes((v) => !v)}
                      className="w-full min-h-[44px] rounded-xl border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300 font-semibold text-sm"
                    >
                      {showReviewMistakes ? 'Hide mistakes' : `Review mistakes (${wrongAnswers.length})`}
                    </button>
                  )}
                  <button
                    onClick={() => setSection('analysis')}
                    className="w-full min-h-[44px] rounded-xl bg-purple-50 dark:bg-purple-950/50 text-purple-800 dark:text-purple-200 font-semibold text-sm"
                  >
                    View full study guide
                  </button>
                  <button
                    onClick={() => setSection('menu')}
                    className="w-full min-h-[42px] rounded-xl text-slate-600 dark:text-slate-400 font-semibold text-xs"
                  >
                    Back to {activeText.title}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
