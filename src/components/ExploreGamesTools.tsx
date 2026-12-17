import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Calculator,
  Calendar,
  CheckCircle2,
  Clock,
  Gamepad2,
  Lightbulb,
  Play,
  RotateCcw,
  Shuffle,
  Sparkles,
  Target,
  Trophy,
  Users,
  Volume2,
  X,
  Zap,
} from 'lucide-react';
import { TOPICS } from '../data/curriculum';
import { BUZZ_OFF_WORDS, DAILY_5_QUESTIONS, WORD_SHIFT_PUZZLES } from '../data/rewardsAndGames';
import { useRLStore } from '../context/RLStoreContext';
import { RL_ASSETS, SafeAssetImage } from './RLArtwork';

type ExploreTab = 'all' | 'games' | 'tools';

export const ExploreView: React.FC = () => {
  const { state, setOverlay } = useRLStore();
  const [tab, setTab] = useState<ExploreTab>('all');
  const [joinCodeModal, setJoinCodeModal] = useState(false);
  const [gameCode, setGameCode] = useState('');
  const [joinFeedback, setJoinFeedback] = useState('');
  const [suggestModal, setSuggestModal] = useState(false);
  const [suggestionText, setSuggestionText] = useState('');
  const [suggestionDone, setSuggestionDone] = useState(false);
  const [notifySuspect, setNotifySuspect] = useState(false);

  const handleJoinCode = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = gameCode.trim().toUpperCase();
    if (!cleaned) return;
    if (cleaned.startsWith('BZ')) {
      setJoinCodeModal(false);
      setOverlay({ type: 'game', gameId: 'buzz-off' });
    } else if (cleaned.startsWith('MM')) {
      setJoinCodeModal(false);
      setOverlay({ type: 'game', gameId: 'megamind' });
    } else {
      setJoinFeedback(`Room "${cleaned}" joined in solo practice mode — launching Buzz Off!`);
      setTimeout(() => {
        setJoinCodeModal(false);
        setJoinFeedback('');
        setOverlay({ type: 'game', gameId: 'buzz-off' });
      }, 900);
    }
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0D1B3E] dark:text-white">
            Explore
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            Games, revision and useful tools.
          </p>
        </div>

        {/* Segmented Control */}
        <div className="inline-flex items-center p-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 self-start">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'games', label: 'Games' },
              { id: 'tools', label: 'Tools' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                tab === item.id
                  ? 'bg-[#0056D2] text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:text-[#0D1B3E]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Featured Game Hero */}
      {tab === 'all' && (
        <div className="rounded-3xl overflow-hidden bg-gradient-to-r from-[#0B1F52] via-[#1D4ED8] to-[#3B82F6] text-white grid sm:grid-cols-12 items-stretch">
          <div className="sm:col-span-7 p-6 flex flex-col justify-between space-y-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-sky-200">
                Featured Game
              </span>
              <h2 className="font-display text-2xl font-extrabold mt-1">RL MegaMind</h2>
              <p className="text-xs sm:text-sm text-sky-100 mt-1">
                Beat your maths personal best ({state.bestScores.megamind} pts) in a 45-second sprint.
              </p>
            </div>
            <button
              onClick={() => setOverlay({ type: 'game', gameId: 'megamind' })}
              className="self-start min-h-[44px] px-5 py-2.5 rounded-xl bg-white text-[#0056D2] font-bold text-xs sm:text-sm inline-flex items-center gap-2 hover:bg-sky-50"
            >
              <span>Play now</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <div className="sm:col-span-5">
            <SafeAssetImage
              src={RL_ASSETS.megamindBanner}
              alt="RL MegaMind"
              className="w-full h-44 sm:h-full object-cover"
            />
          </div>
        </div>
      )}

      {/* GAMES SECTION */}
      {(tab === 'all' || tab === 'games') && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#0D1B3E] dark:text-white">
              Learning games
            </h2>
            <button
              onClick={() => setJoinCodeModal(true)}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-[#0056D2] dark:text-sky-400 inline-flex items-center gap-1.5"
            >
              <Users className="w-4 h-4" />
              <span>Join a game</span>
            </button>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <button
              onClick={() => setOverlay({ type: 'game', gameId: 'buzz-off' })}
              className="rounded-3xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-[#0056D2] text-left transition-colors flex flex-col"
            >
              <SafeAssetImage src={RL_ASSETS.buzzOffBanner} alt="Buzz Off" className="w-full h-36 object-cover" />
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <div className="font-display font-bold text-base text-[#0D1B3E] dark:text-white">
                    Buzz Off
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                    Put your spelling skills to the test with audio clues.
                  </p>
                </div>
                <div className="mt-3 text-xs font-semibold text-amber-600 dark:text-amber-400">
                  Best: {state.bestScores.buzzOff} pts · Single &amp; Multiplayer
                </div>
              </div>
            </button>

            <button
              onClick={() => setOverlay({ type: 'game', gameId: 'megamind' })}
              className="rounded-3xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-[#0056D2] text-left transition-colors flex flex-col"
            >
              <SafeAssetImage src={RL_ASSETS.megamindBanner} alt="MegaMind" className="w-full h-36 object-cover" />
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <div className="font-display font-bold text-base text-[#0D1B3E] dark:text-white">
                    MegaMind
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                    Beat your maths personal best against the clock.
                  </p>
                </div>
                <div className="mt-3 text-xs font-semibold text-[#0056D2] dark:text-sky-400">
                  Best: {state.bestScores.megamind} pts · Single Player
                </div>
              </div>
            </button>

            <button
              onClick={() => setOverlay({ type: 'game', gameId: 'word-shift' })}
              className="rounded-3xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-[#0056D2] text-left transition-colors flex flex-col"
            >
              <div className="h-36 bg-gradient-to-br from-emerald-500 via-teal-500 to-sky-600 p-4 flex flex-col justify-center items-center text-white font-mono-num">
                <div className="text-xs tracking-widest opacity-80">WORD LADDER</div>
                <div className="mt-1 text-lg font-extrabold tracking-widest">HEAD → TEAL</div>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <div className="font-display font-bold text-base text-[#0D1B3E] dark:text-white">
                    Word Shift
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                    Change one letter at a time to reach the target word.
                  </p>
                </div>
                <div className="mt-3 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  {state.bestScores.wordShiftMoves
                    ? `Best: ${state.bestScores.wordShiftMoves} moves`
                    : 'Single Player'}
                </div>
              </div>
            </button>
          </div>

          {tab === 'games' && (
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
              <div>
                <div className="text-xs font-semibold text-purple-600">Coming soon</div>
                <div className="font-display font-bold text-base text-[#0D1B3E] dark:text-white">
                  Suspect!
                </div>
                <div className="text-xs text-slate-500">
                  Social deduction revision game — work out who isn’t telling the truth.
                </div>
              </div>
              <button
                onClick={() => setNotifySuspect(!notifySuspect)}
                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-[#0D1B3E] dark:text-white whitespace-nowrap"
              >
                {notifySuspect ? 'Notified ✓' : 'Notify me'}
              </button>
            </div>
          )}
        </section>
      )}

      {/* TOOLS SECTION */}
      {(tab === 'all' || tab === 'tools') && (
        <section className="space-y-4">
          <h2 className="font-display text-lg font-bold text-[#0D1B3E] dark:text-white">
            Study tools
          </h2>
          <div className="grid sm:grid-cols-2 gap-3.5">
            {[
              {
                id: 'test-me' as const,
                title: 'Test Me in 5',
                desc: 'A five-minute mixed knowledge check.',
                icon: Clock,
                color: 'bg-violet-50 text-violet-600 dark:bg-violet-950/50 dark:text-violet-400',
              },
              {
                id: 'roulette' as const,
                title: 'Revision Roulette',
                desc: 'Not sure what to revise? Let chance decide.',
                icon: Shuffle,
                color: 'bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400',
              },
              {
                id: 'grade-calc' as const,
                title: 'Grade Calculator',
                desc: 'Find out what marks you need to reach your target grade.',
                icon: Calculator,
                color: 'bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400',
              },
              {
                id: 'exam-plan' as const,
                title: 'My Exam Plan',
                desc: 'Track exam dates and topic readiness.',
                icon: Calendar,
                color: 'bg-sky-50 text-[#0056D2] dark:bg-sky-950/50 dark:text-sky-400',
              },
            ].map((tool) => (
              <button
                key={tool.id}
                onClick={() => setOverlay({ type: 'tool', toolId: tool.id })}
                className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-[#0056D2] flex items-center justify-between gap-4 text-left transition-colors"
              >
                <div className="flex items-center gap-3.5">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${tool.color}`}>
                    <tool.icon className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="font-display font-bold text-base text-[#0D1B3E] dark:text-white">
                      {tool.title}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-400">{tool.desc}</div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
              </button>
            ))}
          </div>

          <div className="p-4 rounded-2xl bg-[#0056D2] text-white flex items-center justify-between gap-4">
            <div>
              <div className="font-bold text-sm">Suggest a tool or game</div>
              <div className="text-xs text-sky-100">Have an idea? We’d love to hear it.</div>
            </div>
            <button
              onClick={() => setSuggestModal(true)}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-white text-[#0056D2] text-xs font-bold whitespace-nowrap"
            >
              Suggest now →
            </button>
          </div>
        </section>
      )}

      {/* Join Game Code Modal */}
      {joinCodeModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleJoinCode}
            className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-3xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-lg">Join a game</h3>
              <button type="button" onClick={() => setJoinCodeModal(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Enter a game code (e.g., BZ-402 or MM-108) to play with classmates.
            </p>
            <input
              type="text"
              required
              value={gameCode}
              onChange={(e) => setGameCode(e.target.value)}
              placeholder="Enter game code"
              className="w-full min-h-[46px] px-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono-num uppercase text-sm"
            />
            {joinFeedback && <p className="text-xs text-emerald-600 font-semibold">{joinFeedback}</p>}
            <button
              type="submit"
              className="w-full min-h-[44px] rounded-xl bg-[#0056D2] text-white text-sm font-semibold"
            >
              Join Game
            </button>
          </form>
        </div>
      )}

      {/* Suggest Modal */}
      {suggestModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-lg">Suggest a tool or game</h3>
              <button onClick={() => setSuggestModal(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            {suggestionDone ? (
              <div className="py-4 text-center space-y-2">
                <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
                <div className="font-semibold text-sm">Thanks! Idea sent to the RL team.</div>
              </div>
            ) : (
              <>
                <textarea
                  rows={3}
                  value={suggestionText}
                  onChange={(e) => setSuggestionText(e.target.value)}
                  placeholder="Describe your game or revision tool idea..."
                  className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                />
                <button
                  disabled={!suggestionText.trim()}
                  onClick={() => {
                    setSuggestionDone(true);
                    setTimeout(() => {
                      setSuggestModal(false);
                      setSuggestionDone(false);
                      setSuggestionText('');
                    }, 1200);
                  }}
                  className="w-full min-h-[44px] rounded-xl bg-[#0056D2] text-white text-sm font-semibold disabled:opacity-40"
                >
                  Send suggestion
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// PLAYABLE GAMES MODAL
export const GamePlayerModal: React.FC<{ gameId: 'buzz-off' | 'megamind' | 'word-shift' }> = ({
  gameId,
}) => {
  const { state, setOverlay, awardUniqueXp, updateBestScore } = useRLStore();

  // Buzz Off state
  const [wordIdx, setWordIdx] = useState(0);
  const [spellingInput, setSpellingInput] = useState('');
  const [buzzScore, setBuzzScore] = useState(0);
  const [buzzFeedback, setBuzzFeedback] = useState('');

  // MegaMind state
  const [mmTime, setMmTime] = useState(45);
  const [mmScore, setMmScore] = useState(0);
  const [mmAns, setMmAns] = useState('');
  const [mmDone, setMmDone] = useState(false);
  const [mmQuestion, setMmQuestion] = useState(() => makeMathQ(state.profile.keyStage));

  // Word Shift state
  const [puzzleIdx, setPuzzleIdx] = useState(0);
  const puzzle = WORD_SHIFT_PUZZLES[puzzleIdx];
  const [chain, setChain] = useState<string[]>([puzzle.start]);
  const [wsInput, setWsInput] = useState('');
  const [wsError, setWsError] = useState('');
  const [showHint, setShowHint] = useState(false);

  function makeMathQ(ks: string) {
    const max = ks === 'primary' ? 12 : ks === 'ks3' ? 20 : 30;
    const a = Math.floor(Math.random() * max) + 2;
    const b = Math.floor(Math.random() * 12) + 2;
    const isMul = Math.random() > 0.45;
    return isMul
      ? { text: `${a} × ${b}`, ans: a * b }
      : { text: `${a + 12} + ${b * 2}`, ans: a + 12 + b * 2 };
  }

  useEffect(() => {
    if (gameId !== 'megamind' || mmDone) return;
    const timer = setInterval(() => {
      setMmTime((t) => {
        if (t <= 1) {
          setMmDone(true);
          updateBestScore('megamind', mmScore);
          awardUniqueXp(`game:megamind:${new Date().toISOString().slice(0, 10)}`, 20);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [gameId, mmDone, mmScore]);

  const speakWord = (w: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(w);
      u.lang = 'en-GB';
      window.speechSynthesis.speak(u);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#F6F9FE] dark:bg-slate-950 overflow-y-auto">
      <div className="max-w-xl mx-auto px-4 py-5 space-y-6">
        <div className="flex items-center justify-between">
          <button
            onClick={() => setOverlay({ type: 'none' })}
            className="min-w-[44px] min-h-[44px] rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <span className="font-display font-bold text-base">
            {gameId === 'buzz-off'
              ? 'Buzz Off · Spelling Bee'
              : gameId === 'megamind'
              ? 'RL MegaMind'
              : 'Word Shift'}
          </span>
          <div className="w-10" />
        </div>

        {/* BUZZ OFF */}
        {gameId === 'buzz-off' && (
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-amber-600">
                Word {wordIdx + 1} of {BUZZ_OFF_WORDS.length}
              </span>
              <span className="font-mono-num text-sm font-bold text-[#0056D2]">
                Score: {buzzScore}
              </span>
            </div>

            <div className="p-5 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 text-center space-y-3">
              <p className="text-sm font-medium text-[#0D1B3E] dark:text-white">
                Clue: {BUZZ_OFF_WORDS[wordIdx].clue}
              </p>
              <button
                onClick={() => speakWord(BUZZ_OFF_WORDS[wordIdx].word)}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-amber-400 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5"
              >
                <Volume2 className="w-4 h-4" />
                <span>Hear word</span>
              </button>
              <div className="font-mono-num text-xs tracking-widest text-slate-500">
                {BUZZ_OFF_WORDS[wordIdx].word[0]}
                {' _ '.repeat(BUZZ_OFF_WORDS[wordIdx].word.length - 1)} ({BUZZ_OFF_WORDS[wordIdx].word.length} letters)
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const target = BUZZ_OFF_WORDS[wordIdx].word;
                if (spellingInput.trim().toUpperCase() === target) {
                  const nextScore = buzzScore + 30;
                  setBuzzScore(nextScore);
                  updateBestScore('buzzOff', nextScore);
                  awardUniqueXp(`game:buzzoff:${wordIdx}`, 15);
                  setBuzzFeedback('Spot on! +30 pts');
                  setTimeout(() => {
                    setBuzzFeedback('');
                    setSpellingInput('');
                    setWordIdx((i) => (i + 1) % BUZZ_OFF_WORDS.length);
                  }, 900);
                } else {
                  setBuzzFeedback(`Not quite — correct spelling starts with ${target.slice(0, 3)}...`);
                }
              }}
              className="space-y-3"
            >
              <input
                type="text"
                value={spellingInput}
                onChange={(e) => setSpellingInput(e.target.value)}
                placeholder="Type the spelling..."
                className="w-full min-h-[48px] px-4 rounded-xl border-2 border-[#0056D2] bg-white dark:bg-slate-800 font-mono-num uppercase text-center text-lg font-bold tracking-wider"
              />
              {buzzFeedback && (
                <div className="text-xs text-center font-semibold text-[#0056D2] dark:text-sky-300">
                  {buzzFeedback}
                </div>
              )}
              <button
                type="submit"
                className="w-full min-h-[48px] rounded-xl bg-[#0056D2] text-white font-semibold text-sm"
              >
                Check Spelling
              </button>
            </form>
          </div>
        )}

        {/* MEGAMIND */}
        {gameId === 'megamind' && (
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5 text-center">
            {!mmDone ? (
              <>
                <div className="flex items-center justify-between">
                  <span className="font-mono-num text-sm font-bold text-rose-600">
                    {mmTime}s left
                  </span>
                  <span className="font-mono-num text-sm font-bold text-[#0056D2]">
                    Score: {mmScore}
                  </span>
                </div>
                <div className="py-6">
                  <div className="text-xs text-slate-500 mb-2">Solve as fast as you can</div>
                  <div className="font-display text-4xl font-extrabold text-[#0D1B3E] dark:text-white font-mono-num">
                    {mmQuestion.text}
                  </div>
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (Number(mmAns.trim()) === mmQuestion.ans) {
                      setMmScore((s) => s + 20);
                      setMmQuestion(makeMathQ(state.profile.keyStage));
                      setMmAns('');
                    } else {
                      setMmAns('');
                    }
                  }}
                  className="space-y-3"
                >
                  <input
                    autoFocus
                    type="number"
                    value={mmAns}
                    onChange={(e) => setMmAns(e.target.value)}
                    placeholder="Type answer..."
                    className="w-full min-h-[50px] px-4 rounded-xl border-2 border-[#0056D2] bg-white dark:bg-slate-800 font-mono-num text-2xl font-bold text-center"
                  />
                  <button
                    type="submit"
                    className="w-full min-h-[48px] rounded-xl bg-[#0056D2] text-white font-semibold text-sm"
                  >
                    Submit
                  </button>
                </form>
              </>
            ) : (
              <div className="py-6 space-y-4">
                <Trophy className="w-12 h-12 text-amber-500 mx-auto" />
                <h2 className="font-display text-2xl font-extrabold">Time’s Up!</h2>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Final Score: <strong>{mmScore} pts</strong> · Personal Best: {Math.max(mmScore, state.bestScores.megamind)} pts
                </p>
                <button
                  onClick={() => {
                    setMmScore(0);
                    setMmTime(45);
                    setMmDone(false);
                    setMmQuestion(makeMathQ(state.profile.keyStage));
                  }}
                  className="w-full min-h-[46px] rounded-xl bg-[#0056D2] text-white font-semibold text-sm"
                >
                  Play Again
                </button>
              </div>
            )}
          </div>
        )}

        {/* WORD SHIFT */}
        {gameId === 'word-shift' && (
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                Target: {puzzle.target} (Par {puzzle.par} steps)
              </div>
              <button
                onClick={() => {
                  const next = (puzzleIdx + 1) % WORD_SHIFT_PUZZLES.length;
                  setPuzzleIdx(next);
                  setChain([WORD_SHIFT_PUZZLES[next].start]);
                  setWsError('');
                  setShowHint(false);
                }}
                className="text-xs font-semibold text-[#0056D2]"
              >
                Switch puzzle
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {chain.map((word, idx) => (
                <span
                  key={`${word}-${idx}`}
                  className={`px-3 py-1.5 rounded-xl font-mono-num text-sm font-bold border ${
                    word === puzzle.target
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {word}
                </span>
              ))}
            </div>

            {chain[chain.length - 1] === puzzle.target ? (
              <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 text-center space-y-2">
                <div className="font-bold text-emerald-800 dark:text-emerald-300">
                  Solved in {chain.length - 1} steps!
                </div>
                <button
                  onClick={() => {
                    updateBestScore('wordShiftMoves', chain.length - 1);
                    awardUniqueXp(`game:wordshift:${puzzle.id}`, 25);
                    setChain([puzzle.start]);
                  }}
                  className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold"
                >
                  Play Again
                </button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const nextWord = wsInput.trim().toUpperCase();
                  const prev = chain[chain.length - 1];
                  if (nextWord.length !== prev.length) {
                    setWsError(`Word must be ${prev.length} letters long.`);
                    return;
                  }
                  let diffs = 0;
                  for (let i = 0; i < prev.length; i++) if (prev[i] !== nextWord[i]) diffs++;
                  if (diffs !== 1) {
                    setWsError('Change exactly ONE letter from the previous word.');
                    return;
                  }
                  if (!puzzle.validWords.has(nextWord)) {
                    setWsError('Try a standard dictionary word in this ladder.');
                    return;
                  }
                  setWsError('');
                  setChain([...chain, nextWord]);
                  setWsInput('');
                }}
                className="space-y-3"
              >
                <input
                  type="text"
                  maxLength={puzzle.start.length}
                  value={wsInput}
                  onChange={(e) => setWsInput(e.target.value)}
                  placeholder={`Next ${puzzle.start.length}-letter word...`}
                  className="w-full min-h-[46px] px-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono-num uppercase text-center text-lg font-bold tracking-widest"
                />
                {wsError && <div className="text-xs text-rose-600 text-center">{wsError}</div>}
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowHint(!showHint)}
                    className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold"
                  >
                    Hint
                  </button>
                  <button
                    type="submit"
                    className="flex-1 min-h-[44px] rounded-xl bg-[#0056D2] text-white text-sm font-semibold"
                  >
                    Add Step
                  </button>
                </div>
                {showHint && <p className="text-xs text-slate-500 text-center">{puzzle.hint}</p>}
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

// STUDY TOOLS MODAL (Test Me in 5, Revision Roulette, Grade Calculator, My Exam Plan)
export const StudyToolModal: React.FC<{ toolId: 'test-me' | 'roulette' | 'grade-calc' | 'exam-plan' }> = ({
  toolId,
}) => {
  const { state, setOverlay, awardUniqueXp } = useRLStore();

  // Test Me in 5
  const [tmIdx, setTmIdx] = useState(0);
  const [tmPick, setTmPick] = useState('');
  const [tmScore, setTmScore] = useState(0);
  const [tmDone, setTmDone] = useState(false);

  // Revision Roulette
  const [spinning, setSpinning] = useState(false);
  const [spunTopic, setSpunTopic] = useState(TOPICS[1]);

  // Grade Calculator
  const [p1, setP1] = useState(58);
  const [p2, setP2] = useState(61);
  const [p3, setP3] = useState(54);
  const totalMarks = p1 + p2 + p3; // out of 240
  const estGrade =
    totalMarks >= 200 ? 9 : totalMarks >= 172 ? 8 : totalMarks >= 145 ? 7 : totalMarks >= 115 ? 6 : totalMarks >= 88 ? 5 : 4;

  return (
    <div className="fixed inset-0 z-50 bg-[#F6F9FE] dark:bg-slate-950 overflow-y-auto">
      <div className="max-w-xl mx-auto px-4 py-5 space-y-6">
        <div className="flex items-center justify-between">
          <button
            onClick={() => setOverlay({ type: 'none' })}
            className="min-w-[44px] min-h-[44px] rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <span className="font-display font-bold text-base">
            {toolId === 'test-me'
              ? 'Test Me in 5'
              : toolId === 'roulette'
              ? 'Revision Roulette'
              : toolId === 'grade-calc'
              ? 'GCSE Grade Calculator'
              : 'My Exam Plan'}
          </span>
          <div className="w-10" />
        </div>

        {/* TEST ME IN 5 */}
        {toolId === 'test-me' && (
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
            {!tmDone ? (
              <>
                <div className="flex items-center justify-between text-xs font-semibold text-violet-600">
                  <span>5-Minute Assessment</span>
                  <span>Question {tmIdx + 1} / {DAILY_5_QUESTIONS.length}</span>
                </div>
                <h2 className="font-display text-xl font-bold">{DAILY_5_QUESTIONS[tmIdx].prompt}</h2>
                {DAILY_5_QUESTIONS[tmIdx].options ? (
                  <div className="space-y-2">
                    {DAILY_5_QUESTIONS[tmIdx].options?.map((o) => (
                      <button
                        key={o.id}
                        onClick={() => setTmPick(o.id)}
                        className={`w-full p-3.5 rounded-xl border text-left text-sm font-medium ${
                          tmPick === o.id
                            ? 'bg-violet-600 border-violet-600 text-white'
                            : 'border-slate-200 dark:border-slate-800'
                        }`}
                      >
                        {o.label}
                      </button>
                    ))}
                  </div>
                ) : (
                  <input
                    type="text"
                    value={tmPick}
                    onChange={(e) => setTmPick(e.target.value)}
                    placeholder="Type answer..."
                    className="w-full min-h-[46px] px-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono-num"
                  />
                )}
                <button
                  disabled={!tmPick.trim()}
                  onClick={() => {
                    const right = tmPick.trim().toLowerCase() === DAILY_5_QUESTIONS[tmIdx].answer.toLowerCase();
                    if (right) setTmScore((s) => s + 1);
                    setTmPick('');
                    if (tmIdx + 1 < DAILY_5_QUESTIONS.length) setTmIdx(tmIdx + 1);
                    else {
                      awardUniqueXp(`tool:testme:${new Date().toISOString().slice(0, 10)}`, 30);
                      setTmDone(true);
                    }
                  }}
                  className="w-full min-h-[46px] rounded-xl bg-violet-600 text-white text-sm font-semibold disabled:opacity-40"
                >
                  Next →
                </button>
              </>
            ) : (
              <div className="text-center py-4 space-y-4">
                <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
                <h3 className="font-display text-2xl font-extrabold">5-Minute Check Complete!</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Score: {tmScore} / {DAILY_5_QUESTIONS.length} · +30 XP
                </p>
                <button
                  onClick={() => setOverlay({ type: 'none' })}
                  className="w-full min-h-[44px] rounded-xl bg-[#0056D2] text-white text-sm font-semibold"
                >
                  Done
                </button>
              </div>
            )}
          </div>
        )}

        {/* REVISION ROULETTE */}
        {toolId === 'roulette' && (
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5 text-center">
            <div className={`w-24 h-24 rounded-full bg-gradient-to-br from-rose-500 to-amber-500 text-white flex items-center justify-center mx-auto ${spinning ? 'animate-spin' : ''}`}>
              <Shuffle className="w-10 h-10" />
            </div>
            <div>
              <div className="text-xs font-semibold text-rose-600">{spunTopic.yearLabel}</div>
              <h2 className="font-display text-2xl font-extrabold mt-1">{spunTopic.title}</h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
                {spunTopic.description}
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setSpinning(true);
                  setTimeout(() => {
                    setSpunTopic(TOPICS[Math.floor(Math.random() * TOPICS.length)]);
                    setSpinning(false);
                  }, 500);
                }}
                className="flex-1 min-h-[46px] rounded-xl border border-slate-200 dark:border-slate-700 font-semibold text-sm"
              >
                Spin Again
              </button>
              <button
                onClick={() => setOverlay({ type: 'topic', topicId: spunTopic.id })}
                className="flex-1 min-h-[46px] rounded-xl bg-[#0056D2] text-white font-semibold text-sm"
              >
                Start Topic →
              </button>
            </div>
          </div>
        )}

        {/* GRADE CALCULATOR */}
        {toolId === 'grade-calc' && (
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
            <div className="p-5 rounded-2xl bg-gradient-to-r from-[#0056D2] to-[#1D7AFC] text-white flex items-center justify-between">
              <div>
                <div className="text-xs text-sky-100">Estimated GCSE Grade</div>
                <div className="font-display text-4xl font-extrabold tabular-nums">Grade {estGrade}</div>
              </div>
              <div className="text-right font-mono-num">
                <div className="text-2xl font-bold">{totalMarks} / 240</div>
                <div className="text-xs text-sky-100">{Math.round((totalMarks / 240) * 100)}% total</div>
              </div>
            </div>

            {[
              { label: 'Paper 1 (Non-Calculator)', val: p1, set: setP1 },
              { label: 'Paper 2 (Calculator)', val: p2, set: setP2 },
              { label: 'Paper 3 (Calculator)', val: p3, set: setP3 },
            ].map((paper) => (
              <div key={paper.label} className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span>{paper.label}</span>
                  <span className="font-mono-num">{paper.val} / 80</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={80}
                  value={paper.val}
                  onChange={(e) => paper.set(Number(e.target.value))}
                  className="w-full accent-[#0056D2]"
                />
              </div>
            ))}
          </div>
        )}

        {/* MY EXAM PLAN */}
        {toolId === 'exam-plan' && (
          <div className="space-y-4">
            <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold text-[#0056D2]">GCSE Maths · Paper 1</div>
                <div className="font-display text-3xl font-extrabold mt-0.5">42 days</div>
                <div className="text-xs text-slate-500">Target: {state.profile.yearGroup} Exam Readiness</div>
              </div>
              <button
                onClick={() => setOverlay({ type: 'planner' })}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-[#0056D2] text-white text-xs font-semibold"
              >
                Open Planner
              </button>
            </div>
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
              {TOPICS.slice(0, 5).map((t) => {
                const done = state.topicProgress[t.id]?.quiz;
                return (
                  <button
                    key={t.id}
                    onClick={() => setOverlay({ type: 'topic', topicId: t.id })}
                    className="w-full px-4 py-3.5 flex items-center justify-between text-left"
                  >
                    <div>
                      <div className="font-semibold text-sm">{t.title}</div>
                      <div className="text-xs text-slate-500">{t.yearLabel}</div>
                    </div>
                    <span className={`text-xs font-semibold ${done ? 'text-emerald-600' : 'text-amber-600'}`}>
                      {done ? 'Exam Ready ✓' : 'Revise →'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
