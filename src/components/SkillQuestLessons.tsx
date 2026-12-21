import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Captions,
  Check,
  CheckCircle2,
  Eye,
  Gauge,
  Grid,
  HelpCircle,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Shuffle,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { TOPICS } from '../data/curriculum';
import { DAILY_5_QUESTIONS } from '../data/rewardsAndGames';
import { useRLStore } from '../context/RLStoreContext';
import type { SkillQuestStage } from '../types/rl';
import { RL_ASSETS, SafeAssetImage } from './RLArtwork';

const STAGES_BAR: Array<{ key: SkillQuestStage; label: string }> = [
  { key: 'video', label: 'Video' },
  { key: 'slides', label: 'Slides' },
  { key: 'practise', label: 'Flashcards' },
  { key: 'quiz', label: 'Quiz' },
];

export const SkillQuestLessonView: React.FC<{ topicId: string; stage: SkillQuestStage }> = ({
  topicId,
  stage,
}) => {
  const { state, setOverlay, completeTopicStage, toggleSaveTopic, askRileyWithPrompt } = useRLStore();
  const topic = TOPICS.find((t) => t.id === topicId) || TOPICS[0];
  const prog = state.topicProgress[topic.id] || { video: false, slides: false, practise: false, quiz: false };
  const isSaved = state.savedTopicIds.includes(topic.id);

  // Stage 1: Video state
  const [playing, setPlaying] = useState(false);
  const [captionsOn, setCaptionsOn] = useState(true);
  const [speed, setSpeed] = useState<'0.75x' | '1x' | '1.25x' | '1.5x'>('1x');
  const [videoFull, setVideoFull] = useState(false);

  // Stage 2: Slides state
  const [slideIdx, setSlideIdx] = useState(0);
  const [slidesFull, setSlidesFull] = useState(false);
  const [showAllSlides, setShowAllSlides] = useState(false);

  // Stage 3: Flashcards state
  const [cards, setCards] = useState(topic.flashcards);
  const [cardIdx, setCardIdx] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [knewIds, setKnewIds] = useState<string[]>([]);
  const [trickyIds, setTrickyIds] = useState<string[]>([]);
  const [cardsCompleted, setCardsCompleted] = useState(false);

  // Stage 4: Quiz state
  const [qIdx, setQIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState('');
  const [numericAns, setNumericAns] = useState('');
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);
  const [quizDone, setQuizDone] = useState(false);

  const stageStepNum = stage === 'video' ? 1 : stage === 'slides' ? 2 : stage === 'practise' ? 3 : 4;

  const speakText = (txt: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utt = new SpeechSynthesisUtterance(txt);
      utt.lang = 'en-GB';
      window.speechSynthesis.speak(utt);
    }
  };

  const currentSlide = topic.slides[slideIdx] || topic.slides[0];
  const currentCard = cards[cardIdx] || cards[0];
  const currentQuestion = topic.quiz[qIdx] || topic.quiz[0];

  const isAnswerCorrect = () => {
    if (!currentQuestion) return false;
    if (currentQuestion.type === 'numeric') {
      return numericAns.trim().toLowerCase() === currentQuestion.answer.toLowerCase();
    }
    return selectedOpt === currentQuestion.answer;
  };

  return (
    <div className="fixed inset-y-0 left-1/2 -translate-x-1/2 w-full sm:max-w-[430px] z-50 bg-[#F6F9FE] dark:bg-slate-950 touch-scroll pt-safe pb-safe sm:shadow-2xl">
      <div className="px-4 py-4 space-y-5 pb-12">
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-2">
          <button
            onClick={() => setOverlay({ type: 'topic', topicId: topic.id })}
            className="min-w-[44px] min-h-[44px] rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 truncate">
            Skills Quest · Step {stageStepNum} of 4
          </span>
          <button
            onClick={() => toggleSaveTopic(topic.id)}
            aria-label="Bookmark topic"
            className={`min-w-[44px] min-h-[44px] rounded-xl border flex items-center justify-center shrink-0 ${
              isSaved
                ? 'bg-[#0056D2] border-[#0056D2] text-white'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
            }`}
          >
            <Bookmark className={`w-5 h-5 ${isSaved ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* 4-Step Horizontal Stepper */}
        <div className="grid grid-cols-4 gap-1 sm:gap-2 bg-white dark:bg-slate-900 p-1.5 sm:p-2 rounded-2xl border border-slate-200 dark:border-slate-800">
          {STAGES_BAR.map((st) => {
            const active = stage === st.key;
            const done = prog[st.key];
            return (
              <button
                key={st.key}
                onClick={() => setOverlay({ type: 'lesson', topicId: topic.id, stage: st.key })}
                className={`py-2 px-1 sm:px-2 rounded-xl text-[11px] sm:text-xs font-semibold flex items-center justify-center gap-1 min-w-0 transition-colors ${
                  active
                    ? 'bg-[#0056D2] text-white'
                    : done
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                    : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                {done && !active && <Check className="w-3 h-3 shrink-0" />}
                <span className="truncate">{st.label}</span>
              </button>
            );
          })}
        </div>

        {/* STAGE 1: VIDEO LESSON (PDF p.20) */}
        {stage === 'video' && (
          <div className="space-y-4">
            <div>
              <div className="text-xs font-medium text-slate-500">{topic.yearLabel}</div>
              <h1 className="font-display text-2xl font-extrabold text-[#0D1B3E] dark:text-white mt-0.5">
                {topic.title}
              </h1>
            </div>

            <div className="rounded-3xl overflow-hidden bg-[#0D1B3E] text-white border border-slate-800 shadow-sm">
              <div className="p-6 sm:p-8 flex flex-col justify-between min-h-[240px] relative bg-gradient-to-br from-[#003F9E] via-[#0D1B3E] to-[#1E293B]">
                <div className="flex items-center justify-between text-xs text-sky-200">
                  <span>Resourceful Learning · Video Lesson</span>
                  <span className="font-mono-num">{speed}</span>
                </div>

                <div className="my-6 flex flex-col items-center text-center">
                  <button
                    onClick={() => setPlaying(!playing)}
                    className="w-16 h-16 rounded-full bg-white text-[#0056D2] flex items-center justify-center shadow-lg hover:scale-105 transition-transform"
                  >
                    {playing ? <Pause className="w-7 h-7" /> : <Play className="w-7 h-7 fill-current ml-0.5" />}
                  </button>
                  <p className="mt-4 text-sm font-medium text-white max-w-md">
                    {playing ? 'Playing lesson walkthrough...' : topic.title}
                  </p>
                  {captionsOn && (
                    <div className="mt-3 px-3 py-1.5 rounded-lg bg-black/50 text-xs text-slate-100 max-w-md">
                      {topic.videoSummary}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between gap-4 text-xs text-slate-300">
                  <span className="font-mono-num">{playing ? '02:14' : '00:00'} / {topic.videoDuration}</span>
                  <div className="flex-1 h-1.5 bg-white/20 rounded-full overflow-hidden">
                    <div className={`h-full bg-sky-400 transition-all ${playing ? 'w-1/3' : 'w-0'}`} />
                  </div>
                  <button
                    onClick={() => setVideoFull(true)}
                    aria-label="Full screen"
                    className="p-1.5 hover:bg-white/10 rounded-lg"
                  >
                    <Maximize2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="px-3 sm:px-4 py-3 bg-slate-900/90 flex flex-wrap items-center justify-between gap-1.5 text-xs">
                <button
                  onClick={() => setCaptionsOn(!captionsOn)}
                  className={`px-2.5 py-1.5 rounded-lg inline-flex items-center gap-1.5 ${
                    captionsOn ? 'bg-[#0056D2] text-white' : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  <Captions className="w-4 h-4" />
                  <span>Captions</span>
                </button>
                <button
                  onClick={() => {
                    const order: Array<'0.75x' | '1x' | '1.25x' | '1.5x'> = ['0.75x', '1x', '1.25x', '1.5x'];
                    setSpeed(order[(order.indexOf(speed) + 1) % order.length]);
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-800 text-slate-200 inline-flex items-center gap-1.5"
                >
                  <Gauge className="w-4 h-4" />
                  <span>{speed}</span>
                </button>
                <button
                  onClick={() => toggleSaveTopic(topic.id)}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-800 text-slate-200 inline-flex items-center gap-1.5"
                >
                  <Bookmark className="w-4 h-4" />
                  <span>{isSaved ? 'Saved' : 'Save'}</span>
                </button>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="font-bold text-sm text-[#0D1B3E] dark:text-white">What you’ll learn</div>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">{topic.videoSummary}</p>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <SafeAssetImage src={RL_ASSETS.rileyAvatar} alt="Riley" className="w-11 h-11 rounded-full object-cover shrink-0" />
                <div className="min-w-0">
                  <div className="font-bold text-sm text-[#0D1B3E] dark:text-white truncate">Need something explained?</div>
                  <div className="text-xs text-slate-500 truncate">Ask RL for a quick explanation.</div>
                </div>
              </div>
              <button
                onClick={() => askRileyWithPrompt(`Can you give me a simple explanation of "${topic.title}"?`)}
                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-[#0056D2] dark:text-sky-300 text-xs font-semibold whitespace-nowrap shrink-0"
              >
                Ask RL
              </button>
            </div>

            <button
              onClick={() => {
                completeTopicStage(topic.id, 'video', { xpAmount: 25 });
                setOverlay({ type: 'lesson', topicId: topic.id, stage: 'slides' });
              }}
              className="w-full min-h-[48px] rounded-2xl bg-[#0056D2] hover:bg-[#0046AD] text-white font-semibold text-sm flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Mark as Complete &amp; Read Slides</span>
            </button>

            {videoFull && (
              <div className="fixed inset-y-0 left-1/2 -translate-x-1/2 w-full sm:max-w-[430px] z-50 bg-black flex flex-col justify-between p-5 pt-safe pb-safe text-white">
                <div className="flex items-center justify-between">
                  <span className="font-display font-bold">{topic.title}</span>
                  <button onClick={() => setVideoFull(false)} className="p-2 bg-white/10 rounded-xl">
                    <Minimize2 className="w-5 h-5" />
                  </button>
                </div>
                <div className="text-center space-y-4">
                  <button
                    onClick={() => setPlaying(!playing)}
                    className="w-20 h-20 rounded-full bg-white text-[#0056D2] mx-auto flex items-center justify-center"
                  >
                    {playing ? <Pause className="w-8 h-8" /> : <Play className="w-8 h-8 fill-current ml-1" />}
                  </button>
                  <p className="text-sm text-slate-300 max-w-lg mx-auto">{topic.videoSummary}</p>
                </div>
                <div className="text-xs text-slate-400 text-center">Full-screen video playback</div>
              </div>
            )}
          </div>
        )}

        {/* STAGE 2: READ SLIDES LESSON (PDF p.19) */}
        {stage === 'slides' && (
          <div className="space-y-4">
            <div>
              <div className="text-xs font-medium text-slate-500">{topic.yearLabel}</div>
              <h1 className="font-display text-2xl font-extrabold text-[#0D1B3E] dark:text-white mt-0.5">
                {topic.title}
              </h1>
            </div>

            <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 min-h-[260px] flex flex-col justify-between shadow-xs">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Slide {slideIdx + 1} of {topic.slides.length}</span>
                <button
                  onClick={() => setSlidesFull(true)}
                  className="inline-flex items-center gap-1 text-[#0056D2] font-semibold"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>Full screen</span>
                </button>
              </div>

              <div className="my-6 space-y-3 text-center">
                <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#0D1B3E] dark:text-white">
                  {currentSlide.title}
                </h2>
                <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 max-w-xl mx-auto leading-relaxed">
                  {currentSlide.body}
                </p>
                {currentSlide.formula && (
                  <div className="inline-block px-5 py-2.5 rounded-xl bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800 font-mono-num text-sm sm:text-base font-bold text-[#0056D2] dark:text-sky-300">
                    {currentSlide.formula}
                  </div>
                )}
                {currentSlide.example && (
                  <div className="inline-block px-4 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-xs sm:text-sm font-medium text-amber-900 dark:text-amber-200">
                    Worked example: {currentSlide.example}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between gap-4">
                <button
                  disabled={slideIdx === 0}
                  onClick={() => setSlideIdx((i) => Math.max(0, i - 1))}
                  className="min-w-[44px] min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center disabled:opacity-40"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <div className="flex-1 h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#0056D2] transition-all"
                    style={{ width: `${Math.round(((slideIdx + 1) / topic.slides.length) * 100)}%` }}
                  />
                </div>
                <button
                  disabled={slideIdx >= topic.slides.length - 1}
                  onClick={() => setSlideIdx((i) => Math.min(topic.slides.length - 1, i + 1))}
                  className="min-w-[44px] min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center disabled:opacity-40"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => setSlidesFull(true)}
                className="min-h-[44px] px-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[11px] sm:text-xs font-semibold flex items-center justify-center gap-1 min-w-0"
              >
                <Maximize2 className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Full screen</span>
              </button>
              <button
                onClick={() => setShowAllSlides(true)}
                className="min-h-[44px] px-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[11px] sm:text-xs font-semibold flex items-center justify-center gap-1 min-w-0"
              >
                <Grid className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">All slides</span>
              </button>
              <button
                onClick={() =>
                  askRileyWithPrompt(
                    `Can you explain slide "${currentSlide.title}" from ${topic.title} in simpler words?`,
                  )
                }
                className="min-h-[44px] px-1.5 rounded-xl bg-sky-50 dark:bg-sky-950/50 text-[#0056D2] dark:text-sky-300 text-[11px] sm:text-xs font-semibold flex items-center justify-center gap-1 min-w-0"
              >
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Ask RL</span>
              </button>
            </div>

            <button
              onClick={() => {
                completeTopicStage(topic.id, 'slides', { xpAmount: 25 });
                setOverlay({ type: 'lesson', topicId: topic.id, stage: 'practise' });
              }}
              className="w-full min-h-[48px] rounded-2xl bg-[#0056D2] hover:bg-[#0046AD] text-white font-semibold text-sm flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Mark as Complete &amp; Practise Flashcards</span>
            </button>

            {/* All Slides Drawer */}
            {showAllSlides && (
              <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
                <div className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl p-5 max-h-[80vh] touch-scroll space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display font-bold text-base text-[#0D1B3E] dark:text-white">
                      All Slides ({topic.slides.length})
                    </h3>
                    <button onClick={() => setShowAllSlides(false)} className="p-2">
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {topic.slides.map((s, idx) => (
                      <button
                        key={s.number}
                        onClick={() => {
                          setSlideIdx(idx);
                          setShowAllSlides(false);
                        }}
                        className={`p-4 rounded-2xl border text-left ${
                          idx === slideIdx
                            ? 'border-[#0056D2] bg-sky-50/70 dark:bg-sky-950/30'
                            : 'border-slate-200 dark:border-slate-800'
                        }`}
                      >
                        <div className="text-xs font-bold text-[#0056D2]">
                          {s.number}. {s.title}
                        </div>
                        <div className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">
                          {s.body}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Full-Screen Landscape Slide Viewer */}
            {slidesFull && (
              <div className="fixed inset-y-0 left-1/2 -translate-x-1/2 w-full sm:max-w-[430px] z-50 bg-white dark:bg-slate-950 flex flex-col justify-between p-5 pt-safe pb-safe">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-[#0D1B3E] dark:text-white">
                    {topic.title} · {slideIdx + 1} of {topic.slides.length}
                  </span>
                  <button
                    onClick={() => setSlidesFull(false)}
                    className="min-w-[44px] min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-center"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="max-w-3xl mx-auto text-center space-y-5">
                  <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0D1B3E] dark:text-white">
                    {currentSlide.title}
                  </h2>
                  <p className="text-lg text-slate-700 dark:text-slate-300">{currentSlide.body}</p>
                  {currentSlide.formula && (
                    <div className="inline-block px-6 py-3 rounded-2xl bg-sky-50 dark:bg-sky-950 font-mono-num text-xl font-bold text-[#0056D2] dark:text-sky-300">
                      {currentSlide.formula}
                    </div>
                  )}
                </div>
                <div className="flex items-center justify-center gap-4">
                  <button
                    disabled={slideIdx === 0}
                    onClick={() => setSlideIdx((i) => Math.max(0, i - 1))}
                    className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 font-semibold text-sm disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <button
                    disabled={slideIdx >= topic.slides.length - 1}
                    onClick={() => setSlideIdx((i) => Math.min(topic.slides.length - 1, i + 1))}
                    className="px-5 py-2.5 rounded-xl bg-[#0056D2] text-white font-semibold text-sm disabled:opacity-40"
                  >
                    Next slide
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* STAGE 3: FLASHCARDS PRACTICE (PDF p.21-22) */}
        {stage === 'practise' && (
          <div className="space-y-4">
            {!cardsCompleted ? (
              <>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-medium text-slate-500">{topic.yearLabel}</div>
                    <h1 className="font-display text-2xl font-extrabold text-[#0D1B3E] dark:text-white">
                      Flashcards Practice
                    </h1>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => speakText(revealed ? currentCard.answer : currentCard.question)}
                      aria-label="Read aloud"
                      className="min-w-[42px] min-h-[42px] rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-emerald-600"
                    >
                      <Volume2 className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => {
                        setCards([...cards].sort(() => Math.random() - 0.5));
                        setCardIdx(0);
                        setRevealed(false);
                      }}
                      aria-label="Shuffle cards"
                      className="min-w-[42px] min-h-[42px] rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300"
                    >
                      <Shuffle className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-xs font-semibold text-slate-600 dark:text-slate-400">
                  <span>Card {cardIdx + 1} of {cards.length}</span>
                  <div className="flex-1 h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all ${state.profile.keyStage === 'primary' ? 'bg-purple-500' : 'bg-emerald-500'}`}
                      style={{ width: `${Math.round(((cardIdx + 1) / cards.length) * 100)}%` }}
                    />
                  </div>
                </div>

                <div
                  className={`rounded-3xl bg-white dark:bg-slate-900 border-2 p-6 sm:p-10 min-h-[280px] flex flex-col items-center justify-center text-center shadow-xs ${
                    state.profile.keyStage === 'primary'
                      ? 'border-purple-400/60 bg-gradient-to-b from-purple-50/60 to-white dark:from-purple-950/25 dark:to-slate-900'
                      : 'border-emerald-500/40'
                  }`}
                >
                  <div
                    className={`text-xs font-bold uppercase tracking-wider mb-3 ${
                      state.profile.keyStage === 'primary'
                        ? 'text-purple-700 dark:text-purple-300'
                        : 'text-emerald-700 dark:text-emerald-400'
                    }`}
                  >
                    {revealed ? 'Answer' : 'Question'}
                  </div>

                  {!revealed ? (
                    <>
                      <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#0D1B3E] dark:text-white max-w-md">
                        {currentCard.question}
                      </h2>
                      {currentCard.diagramLabel && (
                        <div className="mt-4 px-4 py-2 rounded-xl bg-sky-50 dark:bg-sky-950/40 text-xs font-medium text-[#0056D2] dark:text-sky-300">
                          {currentCard.diagramLabel}
                        </div>
                      )}
                      <button
                        onClick={() => setRevealed(true)}
                        className={`mt-7 min-h-[46px] px-6 py-2.5 rounded-xl text-white font-semibold text-sm inline-flex items-center gap-2 ${
                          state.profile.keyStage === 'primary'
                            ? 'bg-purple-600 hover:bg-purple-700'
                            : 'bg-emerald-600 hover:bg-emerald-700'
                        }`}
                      >
                        <Eye className="w-4 h-4" />
                        <span>Reveal answer</span>
                      </button>
                    </>
                  ) : (
                    <>
                      <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0D1B3E] dark:text-white">
                        {currentCard.answer}
                      </h2>
                      <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 max-w-md">
                        {currentCard.detail}
                      </p>
                      <div className="mt-7 grid grid-cols-2 gap-3 w-full max-w-sm">
                        <button
                          onClick={() => {
                            if (!trickyIds.includes(currentCard.id)) setTrickyIds([...trickyIds, currentCard.id]);
                            setRevealed(false);
                            if (cardIdx + 1 < cards.length) setCardIdx(cardIdx + 1);
                            else setCardsCompleted(true);
                          }}
                          className="min-h-[46px] rounded-xl bg-amber-100 hover:bg-amber-200 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 font-semibold text-sm inline-flex items-center justify-center gap-1.5"
                        >
                          <RotateCcw className="w-4 h-4" />
                          <span>Still learning</span>
                        </button>
                        <button
                          onClick={() => {
                            if (!knewIds.includes(currentCard.id)) setKnewIds([...knewIds, currentCard.id]);
                            setRevealed(false);
                            if (cardIdx + 1 < cards.length) setCardIdx(cardIdx + 1);
                            else setCardsCompleted(true);
                          }}
                          className="min-h-[46px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm inline-flex items-center justify-center gap-1.5"
                        >
                          <Check className="w-4 h-4" />
                          <span>Knew it!</span>
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </>
            ) : (
              /* Flashcards Completion Screen (PDF p.22) */
              <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 text-center space-y-5">
                <SafeAssetImage
                  src={RL_ASSETS.rileyMascot}
                  alt="Flashcards complete"
                  className="w-24 h-24 rounded-3xl object-cover mx-auto"
                />
                <div>
                  <h2 className="font-display text-2xl font-extrabold text-[#0D1B3E] dark:text-white">
                    Flashcards Complete!
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                    You’ve reviewed all {cards.length} flashcards.
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
                  <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800">
                    <div className="font-display text-xl font-extrabold tabular-nums">{cards.length}/{cards.length}</div>
                    <div className="text-xs text-slate-500">Reviewed</div>
                  </div>
                  <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40">
                    <div className="font-display text-xl font-extrabold text-emerald-700 dark:text-emerald-300 tabular-nums">
                      {knewIds.length}
                    </div>
                    <div className="text-xs text-emerald-700 dark:text-emerald-400">Knew it!</div>
                  </div>
                  <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/40">
                    <div className="font-display text-xl font-extrabold text-amber-700 dark:text-amber-300 tabular-nums">
                      {trickyIds.length}
                    </div>
                    <div className="text-xs text-amber-700 dark:text-amber-400">Still learning</div>
                  </div>
                </div>
                {trickyIds.length > 0 && (
                  <button
                    onClick={() => {
                      const tricky = topic.flashcards.filter((c) => trickyIds.includes(c.id));
                      setCards(tricky);
                      setCardIdx(0);
                      setTrickyIds([]);
                      setCardsCompleted(false);
                      setRevealed(false);
                    }}
                    className="w-full min-h-[46px] rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 font-semibold text-sm"
                  >
                    Practise your {trickyIds.length} tricky cards
                  </button>
                )}
                <button
                  onClick={() => {
                    completeTopicStage(topic.id, 'practise', { source: 'flashcards', xpAmount: 25 });
                    setOverlay({ type: 'lesson', topicId: topic.id, stage: 'quiz' });
                  }}
                  className="w-full min-h-[48px] rounded-2xl bg-[#0056D2] hover:bg-[#0046AD] text-white font-semibold text-sm"
                >
                  Mark as Complete &amp; Start Quick Quiz
                </button>
              </div>
            )}
          </div>
        )}

        {/* STAGE 4: QUICK QUIZ (PDF p.23-24: MCQ + Numerical Input + Explain with RL) */}
        {stage === 'quiz' && (
          <div className="space-y-4">
            {!quizDone ? (
              <>
                <div className="flex items-center justify-between">
                  <h1 className="font-display text-xl font-extrabold text-[#0D1B3E] dark:text-white">
                    Quick Quiz
                  </h1>
                  <span className="text-xs font-semibold text-slate-500 tabular-nums">
                    Question {qIdx + 1} of {topic.quiz.length}
                  </span>
                </div>

                <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5 shadow-xs">
                  <div className="text-xs font-semibold text-[#0056D2] dark:text-sky-400">
                    {topic.yearLabel} · {topic.title}
                  </div>
                  <h2 className="font-display text-xl font-bold text-[#0D1B3E] dark:text-white">
                    {currentQuestion.prompt}
                  </h2>
                  {currentQuestion.highlightBox && (
                    <div className="p-4 rounded-2xl bg-sky-50 dark:bg-sky-950/50 text-center font-mono-num text-xl font-bold text-[#0D1B3E] dark:text-white">
                      {currentQuestion.highlightBox}
                    </div>
                  )}

                  {currentQuestion.type === 'numeric' ? (
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="font-mono-num text-base sm:text-lg font-bold text-slate-700 dark:text-slate-300 shrink-0">
                        Answer =
                      </span>
                      <input
                        type="text"
                        disabled={checked}
                        value={numericAns}
                        onChange={(e) => setNumericAns(e.target.value)}
                        placeholder="Type value"
                        className="w-0 flex-1 min-w-0 min-h-[48px] px-3.5 rounded-xl border-2 border-[#0056D2] bg-white dark:bg-slate-800 font-mono-num text-base sm:text-lg font-bold text-[#0D1B3E] dark:text-white"
                      />
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {currentQuestion.options?.map((opt) => {
                        const isPicked = selectedOpt === opt.id;
                        const isRight = opt.id === currentQuestion.answer;
                        let style =
                          'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[#0D1B3E] dark:text-white';
                        if (checked) {
                          if (isRight) style = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200';
                          else if (isPicked && !isRight) style = 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200';
                        } else if (isPicked) {
                          style = 'border-[#0056D2] bg-[#0056D2] text-white';
                        }

                        return (
                          <button
                            key={opt.id}
                            disabled={checked}
                            onClick={() => setSelectedOpt(opt.id)}
                            className={`w-full min-h-[48px] px-4 py-3 rounded-2xl border text-left flex items-center justify-between gap-3 transition-colors ${style}`}
                          >
                            <div className="flex items-center gap-3">
                              <span className="w-7 h-7 rounded-lg bg-black/5 dark:bg-white/10 text-xs font-bold uppercase flex items-center justify-center">
                                {opt.id}
                              </span>
                              <span className="text-sm font-semibold">{opt.label}</span>
                            </div>
                            {checked && isRight && <CheckCircle2 className="w-5 h-5 text-emerald-600" />}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {!checked ? (
                    <button
                      disabled={currentQuestion.type === 'numeric' ? !numericAns.trim() : !selectedOpt}
                      onClick={() => {
                        setChecked(true);
                        if (isAnswerCorrect()) setScore((s) => s + 1);
                      }}
                      className="w-full min-h-[48px] rounded-xl bg-[#0056D2] hover:bg-[#0046AD] text-white font-semibold text-sm disabled:opacity-40"
                    >
                      Check answer →
                    </button>
                  ) : (
                    <div
                      className={`p-4 rounded-2xl border space-y-3 ${
                        isAnswerCorrect()
                          ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800'
                          : 'bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <SafeAssetImage
                          src={RL_ASSETS.rileyMascot}
                          alt="Riley"
                          className="w-11 h-11 rounded-xl object-cover shrink-0"
                        />
                        <div>
                          <div className="font-bold text-sm text-[#0D1B3E] dark:text-white">
                            {isAnswerCorrect() ? 'Exactly right!' : 'Not quite — here’s why.'}
                          </div>
                          <div className="text-xs text-slate-600 dark:text-slate-300">
                            {currentQuestion.explanation}
                          </div>
                        </div>
                      </div>
                      <div className="bg-white/80 dark:bg-slate-900/70 p-3 rounded-xl space-y-1 font-mono-num text-xs text-[#0D1B3E] dark:text-slate-200">
                        {currentQuestion.workedSolution.map((line, i) => (
                          <div key={i}>{line}</div>
                        ))}
                      </div>
                      <div className="flex gap-2.5">
                        {!isAnswerCorrect() && (
                          <button
                            onClick={() =>
                              askRileyWithPrompt(
                                `I got this question wrong in ${topic.title}: "${currentQuestion.prompt} ${
                                  currentQuestion.highlightBox || ''
                                }". Can you explain the steps clearly?`,
                              )
                            }
                            className="flex-1 min-h-[44px] rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-[#0056D2] dark:text-sky-300 flex items-center justify-center gap-1.5"
                          >
                            <Sparkles className="w-4 h-4" />
                            <span>Explain with RL</span>
                          </button>
                        )}
                        <button
                          onClick={() => {
                            if (qIdx + 1 < topic.quiz.length) {
                              setQIdx(qIdx + 1);
                              setSelectedOpt('');
                              setNumericAns('');
                              setChecked(false);
                            } else {
                              const finalPct = Math.round((score / topic.quiz.length) * 100);
                              completeTopicStage(topic.id, 'quiz', { quizScore: finalPct, xpAmount: 25 });
                              setQuizDone(true);
                            }
                          }}
                          className="flex-1 min-h-[44px] rounded-xl bg-[#0056D2] text-white text-sm font-semibold"
                        >
                          Continue →
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center space-y-5">
                <CheckCircle2 className="w-14 h-14 text-emerald-500 mx-auto" />
                <div>
                  <h2 className="font-display text-2xl font-extrabold text-[#0D1B3E] dark:text-white">
                    Skills Quest Complete!
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                    You scored {score} out of {topic.quiz.length} on {topic.title}.
                  </p>
                </div>
                <button
                  onClick={() => setOverlay({ type: 'topic', topicId: topic.id })}
                  className="w-full min-h-[48px] rounded-2xl bg-[#0056D2] text-white font-semibold text-sm"
                >
                  Back to Topic Dashboard
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

// Daily 5 Interactive Modal (PDF p.10-13 & p.24)
export const Daily5Modal: React.FC = () => {
  const { state, setOverlay, markDaily5QuestionDone, askRileyWithPrompt } = useRLStore();
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState('');
  const [numVal, setNumVal] = useState('');
  const [checked, setChecked] = useState(false);

  const q = DAILY_5_QUESTIONS[idx];
  const isCorrect =
    q.type === 'numeric'
      ? numVal.trim() === q.answer
      : picked === q.answer;

  return (
    <div className="fixed inset-y-0 left-1/2 -translate-x-1/2 w-full sm:max-w-[430px] z-50 bg-[#F6F9FE] dark:bg-slate-950 touch-scroll pt-safe pb-safe sm:shadow-2xl">
      <div className="px-4 py-4 space-y-4 pb-12">
        <div className="flex items-center justify-between gap-2">
          <button
            onClick={() => setOverlay({ type: 'none' })}
            className="min-w-[44px] min-h-[44px] rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <span className="font-display font-bold text-sm text-[#0D1B3E] dark:text-white truncate">
            Daily 5 · {state.streakCount} Day Streak
          </span>
          <span className="text-xs font-semibold text-slate-500 tabular-nums shrink-0">
            {idx + 1} / {DAILY_5_QUESTIONS.length}
          </span>
        </div>

        <div className="p-3.5 rounded-2xl bg-gradient-to-r from-[#0056D2] to-[#1D7AFC] text-white flex items-center gap-3">
          <SafeAssetImage
            src={RL_ASSETS.daily5Notebook}
            alt="Your Daily 5"
            className="w-12 h-12 rounded-xl object-contain shrink-0"
          />
          <div className="min-w-0 flex-1">
            <div className="font-display font-bold text-sm">Your Daily 5</div>
            <div className="text-[11px] text-sky-100 truncate">
              {state.daily5CompletedIds.length} of {DAILY_5_QUESTIONS.length} completed today (+10 XP each)
            </div>
          </div>
        </div>

        <div className="grid grid-cols-5 gap-2">
          {DAILY_5_QUESTIONS.map((item, i) => (
            <button
              key={item.id}
              onClick={() => {
                setIdx(i);
                setPicked('');
                setNumVal('');
                setChecked(false);
              }}
              className={`h-2.5 rounded-full transition-colors ${
                state.daily5CompletedIds.includes(item.id)
                  ? 'bg-emerald-500'
                  : i === idx
                  ? 'bg-[#0056D2]'
                  : 'bg-slate-200 dark:bg-slate-800'
              }`}
            />
          ))}
        </div>

        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-5">
          <h2 className="font-display text-lg sm:text-xl font-bold text-[#0D1B3E] dark:text-white">{q.prompt}</h2>
          {q.highlightBox && (
            <div className="p-4 rounded-2xl bg-sky-50 dark:bg-sky-950/50 text-center font-mono-num text-xl font-bold">
              {q.highlightBox}
            </div>
          )}

          {q.type === 'numeric' ? (
            <input
              type="text"
              disabled={checked}
              value={numVal}
              onChange={(e) => setNumVal(e.target.value)}
              placeholder="Enter numeric answer"
              className="w-full min-h-[48px] px-4 rounded-xl border-2 border-[#0056D2] bg-white dark:bg-slate-800 font-mono-num text-lg font-bold"
            />
          ) : (
            <div className="space-y-2.5">
              {q.options?.map((o) => (
                <button
                  key={o.id}
                  disabled={checked}
                  onClick={() => setPicked(o.id)}
                  className={`w-full min-h-[48px] px-4 py-3 rounded-2xl border text-left flex items-center gap-3 ${
                    checked
                      ? o.id === q.answer
                        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40'
                        : picked === o.id
                        ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/40'
                        : 'border-slate-200 dark:border-slate-800'
                      : picked === o.id
                      ? 'border-[#0056D2] bg-[#0056D2] text-white'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <span className="font-bold uppercase text-xs">{o.id}.</span>
                  <span className="text-sm font-medium">{o.label}</span>
                </button>
              ))}
            </div>
          )}

          {!checked ? (
            <button
              disabled={q.type === 'numeric' ? !numVal.trim() : !picked}
              onClick={() => {
                setChecked(true);
                markDaily5QuestionDone(q.id);
              }}
              className="w-full min-h-[48px] rounded-xl bg-[#0056D2] text-white font-semibold text-sm disabled:opacity-40"
            >
              Check answer →
            </button>
          ) : (
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 space-y-3">
              <div className="font-bold text-sm text-[#0D1B3E] dark:text-white">
                {isCorrect ? 'Correct! (+10 XP)' : 'Good try — review the working:'}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">{q.explanation}</p>
              <div className="flex gap-2">
                {!isCorrect && (
                  <button
                    onClick={() => askRileyWithPrompt(`Explain this Daily 5 question: "${q.prompt} ${q.highlightBox || ''}"`)}
                    className="flex-1 min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-[#0056D2]"
                  >
                    Explain with RL
                  </button>
                )}
                <button
                  onClick={() => {
                    if (idx + 1 < DAILY_5_QUESTIONS.length) {
                      setIdx(idx + 1);
                      setPicked('');
                      setNumVal('');
                      setChecked(false);
                    } else {
                      setOverlay({ type: 'none' });
                    }
                  }}
                  className="flex-1 min-h-[42px] rounded-xl bg-[#0056D2] text-white text-xs font-semibold"
                >
                  {idx + 1 < DAILY_5_QUESTIONS.length ? 'Next question →' : 'Finish Daily 5'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
