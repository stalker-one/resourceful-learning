import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Clock,
  FileText,
  HelpCircle,
  Play,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { TOPICS } from '../data/curriculum';
import { ENGLISH_TEXTS } from '../data/englishHub';
import { useRLStore } from '../context/RLStoreContext';
import { RL_ASSETS, SafeAssetImage } from './RLArtwork';

type FilterKind = 'all' | 'topics' | 'videos' | 'notes' | 'flashcards' | 'quizzes';

// Simple typo tolerance (Levenshtein distance <= 2) so e.g. "pythagorus" -> "Pythagoras"
function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

const EXTRA_SEARCH_HINTS = [
  { term: 'Pythagoras’ Theorem', sub: 'Maths · GCSE', prompt: 'Explain Pythagoras’ Theorem with a worked example.' },
  { term: 'Trigonometry', sub: 'Maths · GCSE', prompt: 'Teach me SOHCAHTOA trigonometry step by step.' },
  { term: 'Quadratic equations', sub: 'Maths · GCSE', prompt: 'How do I solve quadratic equations by factorising?' },
  { term: 'Electricity', sub: 'Physics · GCSE', prompt: 'Explain V = I × R and series vs parallel circuits.' },
];

export const UniversalSearch: React.FC<{ initialQuery?: string }> = ({ initialQuery = '' }) => {
  const { state, liveCurriculum, setOverlay, addRecentSearch, clearRecentSearches, askRileyWithPrompt } =
    useRLStore();
  const [query, setQuery] = useState(initialQuery);
  const [filter, setFilter] = useState<FilterKind>('all');

  const q = query.trim().toLowerCase();

  const topicMatches = useMemo(() => {
    if (!q) return [];
    return TOPICS.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.subjectId.toLowerCase().includes(q) ||
        t.yearLabel.toLowerCase().includes(q),
    );
  }, [q]);

  const englishMatches = useMemo(() => {
    if (!q) return [];
    return ENGLISH_TEXTS.filter(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        e.author.toLowerCase().includes(q) ||
        e.summary.toLowerCase().includes(q),
    );
  }, [q]);

  const liveUnitMatches = useMemo(() => {
    if (!q || !liveCurriculum.subjects.length) return [];
    const results: Array<{ subjectName: string; unitName: string; prompt: string }> = [];
    for (const subj of liveCurriculum.subjects) {
      const unitNames = subj.unitObjs?.length
        ? subj.unitObjs.map((u) => u.name)
        : subj.units || [];
      for (const unitName of unitNames) {
        if (unitName.toLowerCase().includes(q) || subj.name.toLowerCase().includes(q)) {
          results.push({
            subjectName: subj.name,
            unitName,
            prompt: `Explain "${unitName}" in ${subj.name} for my ${state.profile.yearGroup} studies.`,
          });
        }
        if (results.length >= 8) break;
      }
      if (results.length >= 8) break;
    }
    return results;
  }, [q, liveCurriculum.subjects, state.profile.yearGroup]);

  // Typo-tolerant fallback suggestions when no exact matches
  const fuzzySuggestions = useMemo(() => {
    if (!q || topicMatches.length > 0 || englishMatches.length > 0 || liveUnitMatches.length > 0) return [];
    const words = q.split(/\s+/);
    const pool = [
      ...TOPICS.map((t) => ({ label: t.title, sub: t.yearLabel, action: () => setOverlay({ type: 'topic', topicId: t.id }) })),
      ...ENGLISH_TEXTS.map((e) => ({ label: e.title, sub: `English Literature · ${e.author}`, action: () => setOverlay({ type: 'english-hub', initialSlug: e.slug }) })),
      ...EXTRA_SEARCH_HINTS.map((h) => ({ label: h.term, sub: h.sub, action: () => askRileyWithPrompt(h.prompt) })),
    ];
    return pool.filter((item) => {
      const targetWords = item.label.toLowerCase().split(/\s+/);
      return words.some((w) =>
        targetWords.some((tw) => levenshtein(w, tw) <= 2 || tw.startsWith(w.slice(0, 3))),
      );
    });
  }, [q, topicMatches.length, englishMatches.length, setOverlay, askRileyWithPrompt]);

  const relatedTopics = useMemo(() => {
    if (!q || topicMatches.length === 0) return [];
    const matchedIds = new Set(topicMatches.map((t) => t.id));
    const matchedSubjects = new Set(topicMatches.map((t) => t.subjectId));
    return TOPICS.filter((t) => !matchedIds.has(t.id) && matchedSubjects.has(t.subjectId)).slice(0, 3);
  }, [q, topicMatches]);

  const openTopic = (topicId: string, stage?: 'video' | 'slides' | 'practise' | 'quiz') => {
    if (query.trim()) addRecentSearch(query.trim());
    if (stage) {
      setOverlay({ type: 'lesson', topicId, stage });
    } else {
      setOverlay({ type: 'topic', topicId });
    }
  };

  return (
    <div className="fixed inset-y-0 left-1/2 -translate-x-1/2 w-full sm:max-w-[430px] z-50 bg-[#F6F9FE] dark:bg-slate-950 touch-scroll pt-safe pb-safe sm:shadow-2xl">
      <div className="px-4 py-4 space-y-5 pb-12">
        {/* Top Search Header */}
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            onClick={() => setOverlay({ type: 'none' })}
            aria-label="Back"
            className="min-w-[44px] min-h-[44px] rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-200 shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex-1 min-w-0 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              autoFocus
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && query.trim()) addRecentSearch(query.trim());
              }}
              placeholder="What are you looking for?"
              className="w-full min-w-0 min-h-[46px] pl-10 pr-10 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-[#0D1B3E] dark:text-white focus:outline-none focus:border-[#0056D2]"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Landing State (Empty Query) */}
        {!q && (
          <div className="space-y-6">
            {state.recentSearches.length > 0 && (
              <section>
                <div className="flex items-center justify-between mb-2.5">
                  <h2 className="font-display font-bold text-sm text-[#0D1B3E] dark:text-white">
                    Recent searches
                  </h2>
                  <button
                    onClick={clearRecentSearches}
                    className="text-xs font-semibold text-[#0056D2] dark:text-sky-400 hover:underline"
                  >
                    Clear
                  </button>
                </div>
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
                  {state.recentSearches.map((term) => (
                    <button
                      key={term}
                      onClick={() => setQuery(term)}
                      className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-800/50"
                    >
                      <span className="flex items-center gap-3 text-sm text-[#0D1B3E] dark:text-white">
                        <Clock className="w-4 h-4 text-slate-400" />
                        <span>{term}</span>
                      </span>
                      <ArrowRight className="w-4 h-4 text-slate-400" />
                    </button>
                  ))}
                </div>
              </section>
            )}

            <section>
              <h2 className="font-display font-bold text-sm text-[#0D1B3E] dark:text-white mb-2.5">
                Suggested for you
              </h2>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: 'Algebra', qVal: 'Linear Equations', color: 'bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300' },
                  { label: 'Photosynthesis', qVal: 'Photosynthesis', color: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300' },
                  { label: 'Macbeth', qVal: 'Macbeth', color: 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300' },
                  { label: 'Energy Transfers', qVal: 'Energy', color: 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300' },
                ].map((sug) => (
                  <button
                    key={sug.label}
                    onClick={() => setQuery(sug.qVal)}
                    className={`p-3.5 rounded-2xl border border-slate-200/80 dark:border-slate-800 text-left font-semibold text-sm ${sug.color}`}
                  >
                    {sug.label}
                  </button>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* Active Search Results */}
        {q && (
          <div className="space-y-5">
            {/* Content-type Filter Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'topics', label: 'Topics' },
                  { id: 'videos', label: 'Videos' },
                  { id: 'notes', label: 'Slides & Notes' },
                  { id: 'flashcards', label: 'Flashcards' },
                  { id: 'quizzes', label: 'Quizzes' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setFilter(tab.id)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    filter === tab.id
                      ? 'bg-[#0056D2] text-white'
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Topic Best Match + Grouped Resources */}
            {topicMatches.length > 0 && (
              <div className="space-y-4">
                <div className="p-5 rounded-3xl bg-gradient-to-br from-emerald-50 to-sky-50 dark:from-emerald-950/30 dark:to-sky-950/30 border border-emerald-200 dark:border-emerald-800/50">
                  <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    Best match · {topicMatches[0].yearLabel}
                  </div>
                  <h3 className="font-display text-xl font-extrabold text-[#0D1B3E] dark:text-white mt-1">
                    {topicMatches[0].title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                    {topicMatches[0].description}
                  </p>
                  <button
                    onClick={() => openTopic(topicMatches[0].id)}
                    className="mt-4 min-h-[42px] px-4 py-2 rounded-xl bg-[#0056D2] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <span>Explore this topic</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                {/* Grouped Resource Rows */}
                <div className="space-y-2">
                  <h4 className="font-display font-bold text-sm text-[#0D1B3E] dark:text-white">
                    Learning resources
                  </h4>
                  {topicMatches.map((t) => (
                    <div
                      key={t.id}
                      className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800"
                    >
                      {(filter === 'all' || filter === 'videos') && (
                        <button
                          onClick={() => openTopic(t.id, 'video')}
                          className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-800/50"
                        >
                          <div className="flex items-center gap-3">
                            <Play className="w-4 h-4 text-violet-600" />
                            <div>
                              <div className="text-sm font-semibold text-[#0D1B3E] dark:text-white">
                                {t.title} — Video
                              </div>
                              <div className="text-xs text-slate-500">Video · {t.videoDuration}</div>
                            </div>
                          </div>
                          <ArrowRight className="w-4 h-4 text-slate-400" />
                        </button>
                      )}
                      {(filter === 'all' || filter === 'notes') && (
                        <button
                          onClick={() => openTopic(t.id, 'slides')}
                          className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-800/50"
                        >
                          <div className="flex items-center gap-3">
                            <FileText className="w-4 h-4 text-sky-600" />
                            <div>
                              <div className="text-sm font-semibold text-[#0D1B3E] dark:text-white">
                                {t.title} explained
                              </div>
                              <div className="text-xs text-slate-500">Slides · {t.slides.length} slides</div>
                            </div>
                          </div>
                          <ArrowRight className="w-4 h-4 text-slate-400" />
                        </button>
                      )}
                      {(filter === 'all' || filter === 'flashcards') && (
                        <button
                          onClick={() => openTopic(t.id, 'practise')}
                          className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-800/50"
                        >
                          <div className="flex items-center gap-3">
                            <Sparkles className="w-4 h-4 text-pink-600" />
                            <div>
                              <div className="text-sm font-semibold text-[#0D1B3E] dark:text-white">
                                {t.title} flashcards
                              </div>
                              <div className="text-xs text-slate-500">{t.flashcards.length} cards</div>
                            </div>
                          </div>
                          <ArrowRight className="w-4 h-4 text-slate-400" />
                        </button>
                      )}
                      {(filter === 'all' || filter === 'quizzes') && (
                        <button
                          onClick={() => openTopic(t.id, 'quiz')}
                          className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-800/50"
                        >
                          <div className="flex items-center gap-3">
                            <HelpCircle className="w-4 h-4 text-emerald-600" />
                            <div>
                              <div className="text-sm font-semibold text-[#0D1B3E] dark:text-white">
                                Test your understanding
                              </div>
                              <div className="text-xs text-slate-500">Quiz · {t.quiz.length} questions</div>
                            </div>
                          </div>
                          <ArrowRight className="w-4 h-4 text-slate-400" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Related Topics (PDF p.14 middle) */}
            {relatedTopics.length > 0 && (
              <div className="space-y-2">
                <h4 className="font-display font-bold text-sm text-[#0D1B3E] dark:text-white">
                  Related topics
                </h4>
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
                  {relatedTopics.map((rt) => (
                    <button
                      key={rt.id}
                      onClick={() => openTopic(rt.id)}
                      className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-800/50"
                    >
                      <div>
                        <div className="text-sm font-semibold text-[#0D1B3E] dark:text-white">{rt.title}</div>
                        <div className="text-xs text-slate-500">{rt.yearLabel}</div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-slate-400" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* English Literature Matches */}
            {englishMatches.length > 0 && (
              <div className="space-y-2">
                <h4 className="font-display font-bold text-sm text-[#0D1B3E] dark:text-white">
                  GCSE English Hub
                </h4>
                {englishMatches.map((item) => (
                  <button
                    key={item.slug}
                    onClick={() => {
                      addRecentSearch(query);
                      setOverlay({ type: 'english-hub', initialSlug: item.slug });
                    }}
                    className="w-full p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between text-left hover:border-purple-500"
                  >
                    <div className="flex items-center gap-3">
                      <BookOpen className="w-5 h-5 text-purple-600" />
                      <div>
                        <div className="font-semibold text-sm text-[#0D1B3E] dark:text-white">
                          {item.title}
                        </div>
                        <div className="text-xs text-slate-500">
                          {item.author} · {item.categoryLabel}
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-400" />
                  </button>
                ))}
              </div>
            )}

            {/* Live Curriculum Units from learning.resourcefullearning.co.uk */}
            {liveUnitMatches.length > 0 && (
              <div className="space-y-2">
                <h4 className="font-display font-bold text-sm text-[#0D1B3E] dark:text-white">
                  Curriculum Units
                </h4>
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
                  {liveUnitMatches.map((item, i) => (
                    <button
                      key={`${item.subjectName}-${item.unitName}-${i}`}
                      onClick={() => {
                        addRecentSearch(query);
                        askRileyWithPrompt(item.prompt);
                      }}
                      className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-800/50"
                    >
                      <div className="min-w-0 pr-2">
                        <div className="font-semibold text-sm text-[#0D1B3E] dark:text-white truncate">
                          {item.unitName}
                        </div>
                        <div className="text-xs text-slate-500">{item.subjectName} · Live Curriculum</div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* No Exact Results Fallback (PDF p.14) */}
            {topicMatches.length === 0 && englishMatches.length === 0 && liveUnitMatches.length === 0 && (
              <div className="space-y-4">
                <div className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col min-[360px]:flex-row items-start min-[360px]:items-center justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display text-lg font-bold text-[#0D1B3E] dark:text-white">
                      Can’t find what you’re looking for?
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                      Try a different word, or let Ask Riley help you learn “{query}” right now.
                    </p>
                    <button
                      onClick={() => askRileyWithPrompt(`Can you explain "${query}" for my ${state.profile.yearGroup} studies?`)}
                      className="mt-3 min-h-[42px] px-4 py-2 rounded-xl bg-[#0056D2] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>Ask RL for help</span>
                    </button>
                  </div>
                  <SafeAssetImage
                    src={RL_ASSETS.rileyMascot}
                    alt="Ask Riley"
                    className="w-20 h-20 rounded-2xl object-contain shrink-0 self-end min-[360px]:self-auto"
                  />
                </div>

                {fuzzySuggestions.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="font-display font-bold text-sm text-[#0D1B3E] dark:text-white">
                      Did you mean?
                    </h4>
                    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
                      {fuzzySuggestions.map((s) => (
                        <button
                          key={s.label}
                          onClick={s.action}
                          className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-800/50"
                        >
                          <div>
                            <div className="text-sm font-semibold text-[#0D1B3E] dark:text-white">{s.label}</div>
                            <div className="text-xs text-slate-500">{s.sub}</div>
                          </div>
                          <ArrowRight className="w-4 h-4 text-slate-400" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Other suggestions (PDF p.14 right) */}
                <div className="space-y-2">
                  <h4 className="font-display font-bold text-sm text-[#0D1B3E] dark:text-white">
                    Other suggestions
                  </h4>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      onClick={() => setOverlay({ type: 'english-hub' })}
                      className="p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-left text-xs font-semibold text-[#0D1B3E] dark:text-white"
                    >
                      GCSE English Hub →
                    </button>
                    <button
                      onClick={() => setOverlay({ type: 'daily5' })}
                      className="p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-left text-xs font-semibold text-[#0D1B3E] dark:text-white"
                    >
                      Try Daily 5 →
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
