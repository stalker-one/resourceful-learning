import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Camera,
  CheckCircle2,
  Clock,
  Eye,
  Flag,
  HelpCircle,
  Lightbulb,
  Send,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { TOPICS } from '../data/curriculum';
import { useRLStore } from '../context/RLStoreContext';
import type { RileyMessage, RileyPersonalityId } from '../types/rl';
import { apiUrl } from '../utils/api';
import { RL_ASSETS, SafeAssetImage } from './RLArtwork';

const PERSONALITY_OPTIONS: Array<{ id: RileyPersonalityId; label: string; desc: string }> = [
  { id: 'balanced', label: 'Balanced (Default)', desc: 'Friendly, helpful, encouraging and occasionally funny.' },
  { id: 'more_fun', label: 'More Fun', desc: 'More humour, creative examples and mini-challenges.' },
  { id: 'keep_it_simple', label: 'Keep It Simple', desc: 'Short explanations with minimal distractions.' },
  { id: 'challenge_me', label: 'Challenge Me', desc: 'More probing questions and independent thinking.' },
  { id: 'extra_support', label: 'Extra Support', desc: 'Patient explanations, smaller steps and encouragement.' },
  { id: 'exam_focused', label: 'Exam Focused', desc: 'Prioritises exam techniques and mark schemes.' },
];

export const AskRileyView: React.FC = () => {
  const {
    state,
    setOverlay,
    setRileyPersonality,
    pushRileyMessages,
    clearRileyMessages,
    loadRileyConversation,
    deleteRileyConversation,
    queuedRileyPrompt,
    consumeQueuedRileyPrompt,
  } = useRLStore();

  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [showStyleModal, setShowStyleModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [reportTarget, setReportTarget] = useState<string | null>(null);
  const [reportReason, setReportReason] = useState('Inaccurate or confusing explanation');
  const [reportSent, setReportSent] = useState(false);
  const [practiceInputs, setPracticeInputs] = useState<Record<string, string>>({});
  const [practiceRevealed, setPracticeRevealed] = useState<Record<string, boolean>>({});
  const [quickCheckPicked, setQuickCheckPicked] = useState<Record<string, string>>({});
  const endRef = useRef<HTMLDivElement>(null);

  const ks = state.profile.keyStage;
  const ageMeta =
    ks === 'primary'
      ? {
          greeting: 'What shall we learn today?',
          suggestions: [
            { title: 'Help me understand', sub: 'Adding fractions simply', prompt: 'Can you explain how to add fractions in a fun way?' },
            { title: 'Help with my maths', sub: 'Practise my 7 times table', prompt: 'Can you test me on my 7 times table with hints?' },
            { title: 'Ask a question', sub: 'Why do plants need sunlight?', prompt: 'Why do plants need sunlight to grow?' },
          ],
          placeholder: 'Ask me anything...',
        }
      : ks === 'ks3'
      ? {
          greeting: 'What can I help you with?',
          suggestions: [
            { title: 'Explain a topic', sub: 'Photosynthesis step by step', prompt: 'What is photosynthesis? Can you explain it simply?' },
            { title: 'Help with homework', sub: 'Algebraic expressions', prompt: 'How do I simplify algebraic expressions like 3x + 4y + 2x?' },
            { title: 'Test my knowledge', sub: 'Quick science check', prompt: 'Can you test me on cells and microscopes with one question?' },
          ],
          placeholder: 'Ask a question...',
        }
      : {
          greeting: 'What are you working on?',
          suggestions: [
            { title: 'Explain a topic', sub: 'Macbeth: The Witches & Ambition', prompt: 'Can you explain what the Witches represent in Macbeth?' },
            { title: 'Help with homework', sub: 'Simultaneous equations', prompt: "I don't understand simultaneous equations. Can you break it down?" },
            { title: 'Test my knowledge', sub: 'GCSE Physics Particle Model', prompt: 'Can you test me on particle model of matter with a quick GCSE question?' },
          ],
          placeholder: 'Ask a learning question...',
        };

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || sending) return;
    setError('');
    setInput('');

    const userMsg: RileyMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const historyPayload = [...state.rileyMessages, userMsg].map((m) => ({
      role: m.role,
      text: m.text,
    }));

    pushRileyMessages([userMsg]);
    setSending(true);

    try {
      const res = await fetch(apiUrl('/api/riley/chat'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: historyPayload,
          keyStage: state.profile.keyStage,
          personality: state.profile.rileyPersonality,
          yearLabel: state.profile.yearGroup,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Riley could not respond right now.');
        return;
      }

      const assistantMsg: RileyMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: data.reply || 'Let’s work through this together!',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        keyTakeaway: data.keyTakeaway,
        workedExample: data.workedExample?.steps?.length ? data.workedExample : undefined,
        practiceQuestion: data.practiceQuestion?.prompt ? data.practiceQuestion : undefined,
        quickCheck: data.quickCheck?.question && Array.isArray(data.quickCheck?.options) ? data.quickCheck : undefined,
        followUpPrompts: data.followUpPrompts,
        recommendedTopicIds: data.recommendedTopicIds,
      };
      pushRileyMessages([assistantMsg]);
    } catch {
      setError('Unable to reach Riley right now. Please check your connection and try again.');
    } finally {
      setSending(false);
    }
  };

  useEffect(() => {
    if (queuedRileyPrompt) {
      const prompt = queuedRileyPrompt;
      consumeQueuedRileyPrompt();
      void sendMessage(prompt);
    }
  }, [queuedRileyPrompt]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [state.rileyMessages.length, sending]);

  const submitReport = async () => {
    await fetch(apiUrl('/api/riley/report'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: reportTarget, reason: reportReason }),
    }).catch(() => {});
    setReportSent(true);
    setTimeout(() => {
      setReportTarget(null);
      setReportSent(false);
    }, 1200);
  };

  return (
    <div className="flex flex-col h-[calc(100dvh-152px-env(safe-area-inset-top,0px)-env(safe-area-inset-bottom,0px))] min-h-[380px] w-full min-w-0 pb-1">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800 min-w-0">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <SafeAssetImage
            src={RL_ASSETS.rileyAvatar}
            alt="Ask Riley"
            className="w-10 h-10 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
          />
          <div className="min-w-0 flex-1">
            <h1 className="font-display font-extrabold text-base text-[#0D1B3E] dark:text-white flex items-center gap-1 truncate">
              <span className="truncate">Ask Riley</span>
              <Sparkles className="w-4 h-4 text-[#0056D2] shrink-0" />
            </h1>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {state.profile.yearGroup} · {PERSONALITY_OPTIONS.find((p) => p.id === state.profile.rileyPersonality)?.label}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={() => setShowHistoryModal(true)}
            aria-label="Chat history"
            className="min-w-[38px] min-h-[38px] rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300"
          >
            <Clock className="w-4 h-4" />
          </button>
          <button
            onClick={() => setShowStyleModal(true)}
            aria-label="Riley style preferences"
            className="min-h-[38px] px-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-[#0D1B3E] dark:text-white inline-flex items-center gap-1"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#0056D2]" />
            <span className="hidden min-[350px]:inline">Style</span>
          </button>
          <button
            onClick={() => setOverlay({ type: 'scanner' })}
            aria-label="Scan homework"
            className="min-h-[38px] px-2.5 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-[#0056D2] dark:text-sky-300 text-xs font-semibold inline-flex items-center gap-1"
          >
            <Camera className="w-3.5 h-3.5" />
            <span className="hidden min-[350px]:inline">Scan</span>
          </button>
          {state.rileyMessages.length > 0 && (
            <button
              onClick={clearRileyMessages}
              aria-label="New chat"
              title="Save & start new chat"
              className="min-w-[38px] min-h-[38px] rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-500 hover:text-rose-600"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Chat Body */}
      <div className="flex-1 touch-scroll py-4 space-y-4">
        {state.rileyMessages.length === 0 ? (
          <div className="py-1 space-y-4">
            <div className="flex flex-col items-center text-center gap-2.5 p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
              <SafeAssetImage
                src={RL_ASSETS.rileyMascot}
                alt="Riley"
                className="w-24 h-24 rounded-2xl object-contain shrink-0"
              />
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#0056D2] dark:text-sky-400">
                Your RL Learning Assistant
              </div>
              <div>
                <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#0D1B3E] dark:text-white">
                  {ageMeta.greeting}
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                  Homework, tricky topics or a little revision — I’ll guide you step by step so it clicks.
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              {ageMeta.suggestions.map((s, idx) => {
                const starterStyles = [
                  { bg: 'bg-sky-50 dark:bg-sky-950/50 text-[#0056D2]', Icon: Lightbulb },
                  { bg: 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600', Icon: BookOpen },
                  { bg: 'bg-violet-50 dark:bg-violet-950/50 text-violet-600', Icon: HelpCircle },
                ][idx % 3];
                const StarterIcon = starterStyles.Icon;
                return (
                  <button
                    key={s.title}
                    onClick={() => sendMessage(s.prompt)}
                    className="w-full p-3.5 sm:p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-[#0056D2] flex items-center justify-between gap-3 text-left transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${starterStyles.bg}`}>
                        <StarterIcon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-sm text-[#0D1B3E] dark:text-white truncate">{s.title}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 truncate">{s.sub}</div>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                  </button>
                );
              })}
              <button
                onClick={() => setOverlay({ type: 'scanner' })}
                className="w-full p-3.5 sm:p-4 rounded-2xl bg-sky-50/80 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800 flex items-center justify-between gap-3 text-left"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="w-9 h-9 rounded-xl bg-[#0056D2] text-white flex items-center justify-center shrink-0">
                    <Camera className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-bold text-sm text-[#0D1B3E] dark:text-white truncate">
                      Snap a homework question
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-400 truncate">
                      Take a photo or upload a worksheet image
                    </div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-[#0056D2] shrink-0" />
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4 max-w-3xl mx-auto">
            {state.rileyMessages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role === 'user' ? (
                  <div className="max-w-[85%] bg-[#0056D2] text-white px-4 py-3 rounded-2xl rounded-tr-sm text-sm space-y-2">
                    {msg.imagePreview && (
                      <img
                        src={msg.imagePreview}
                        alt="Scanned question"
                        className="w-48 rounded-xl border border-white/20"
                      />
                    )}
                    <p className="whitespace-pre-wrap">{msg.text}</p>
                  </div>
                ) : (
                  <div className="max-w-[92%] sm:max-w-[85%] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl rounded-tl-sm p-4 sm:p-5 space-y-3.5 shadow-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#0056D2] dark:text-sky-400">Riley</span>
                      <button
                        onClick={() => setReportTarget(msg.text)}
                        className="text-xs text-slate-400 hover:text-rose-600 inline-flex items-center gap-1"
                        title="Report a Response"
                      >
                        <Flag className="w-3 h-3" />
                        <span>Report</span>
                      </button>
                    </div>

                    <p className="text-sm text-[#0D1B3E] dark:text-slate-100 whitespace-pre-wrap leading-relaxed">
                      {msg.text}
                    </p>

                    {msg.workedExample && (
                      <div className="p-3.5 rounded-2xl bg-sky-50/80 dark:bg-sky-950/30 border border-sky-200/80 dark:border-sky-800/50 space-y-2">
                        <div className="text-xs font-bold text-[#0056D2] dark:text-sky-300">
                          {msg.workedExample.title}
                        </div>
                        <ol className="space-y-1 text-xs text-slate-700 dark:text-slate-200 list-decimal list-inside">
                          {msg.workedExample.steps.map((s, idx) => (
                            <li key={idx}>{s}</li>
                          ))}
                        </ol>
                        {msg.workedExample.result && (
                          <div className="pt-1 font-mono-num text-xs font-bold text-emerald-700 dark:text-emerald-300">
                            {msg.workedExample.result}
                          </div>
                        )}
                      </div>
                    )}

                    {msg.keyTakeaway && (
                      <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/50 text-xs text-emerald-900 dark:text-emerald-200 flex items-start gap-2">
                        <Lightbulb className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                        <span>
                          <strong>Key takeaway:</strong> {msg.keyTakeaway}
                        </span>
                      </div>
                    )}

                    {msg.practiceQuestion && (
                      <div className="p-3.5 rounded-2xl bg-violet-50/80 dark:bg-violet-950/30 border border-violet-200 dark:border-violet-800/50 space-y-2">
                        <div className="text-xs font-bold text-violet-800 dark:text-violet-300">
                          Try one yourself
                        </div>
                        <p className="text-xs sm:text-sm font-medium text-[#0D1B3E] dark:text-white">
                          {msg.practiceQuestion.prompt}
                        </p>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={practiceInputs[msg.id] || ''}
                            onChange={(e) =>
                              setPracticeInputs((p) => ({ ...p, [msg.id]: e.target.value }))
                            }
                            placeholder="Your answer..."
                            className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                          />
                          <button
                            onClick={() =>
                              setPracticeRevealed((p) => ({ ...p, [msg.id]: true }))
                            }
                            className="px-3 py-1.5 rounded-lg bg-violet-600 text-white text-xs font-semibold"
                          >
                            Check
                          </button>
                        </div>
                        {practiceRevealed[msg.id] && (
                          <div className="text-xs text-slate-700 dark:text-slate-300 space-y-1">
                            <div>
                              <strong>Hint:</strong> {msg.practiceQuestion.hint}
                            </div>
                            <div className="text-emerald-700 dark:text-emerald-300 font-semibold">
                              Expected: {msg.practiceQuestion.expectedAnswer}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {msg.quickCheck && (
                      <div className="p-3.5 rounded-2xl bg-sky-50/80 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800/50 space-y-2.5">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-[#0056D2] dark:text-sky-300">
                          <HelpCircle className="w-3.5 h-3.5" />
                          <span>Quick Check</span>
                        </div>
                        <p className="text-xs sm:text-sm font-semibold text-[#0D1B3E] dark:text-white">
                          {msg.quickCheck.question}
                        </p>
                        <div className="space-y-1.5">
                          {msg.quickCheck.options.map((opt) => {
                            const chosen = quickCheckPicked[msg.id];
                            const answered = Boolean(chosen);
                            const isRight = opt.id === msg.quickCheck?.correctId;
                            const isSelected = chosen === opt.id;
                            return (
                              <button
                                key={opt.id}
                                disabled={answered}
                                onClick={() =>
                                  setQuickCheckPicked((prev) => ({ ...prev, [msg.id]: opt.id }))
                                }
                                className={`w-full px-3 py-2 rounded-xl border text-left text-xs font-medium flex items-center gap-2 transition-colors ${
                                  answered
                                    ? isRight
                                      ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200'
                                      : isSelected
                                      ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200'
                                      : 'border-slate-200 dark:border-slate-800 opacity-70'
                                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-[#0056D2]'
                                }`}
                              >
                                <span className="font-bold uppercase">{opt.id}.</span>
                                <span>{opt.label}</span>
                              </button>
                            );
                          })}
                        </div>
                        {quickCheckPicked[msg.id] && (
                          <div className="text-xs text-slate-700 dark:text-slate-200 pt-1">
                            <strong>
                              {quickCheckPicked[msg.id] === msg.quickCheck.correctId
                                ? 'Spot on!'
                                : 'Good try — '}
                            </strong>{' '}
                            {msg.quickCheck.explanation}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Verified RL Resources */}
                    {msg.recommendedTopicIds && msg.recommendedTopicIds.length > 0 && (
                      <div className="space-y-1.5 pt-1">
                        <div className="text-xs font-semibold text-slate-500">Related RL Resources</div>
                        <div className="flex flex-wrap gap-2">
                          {msg.recommendedTopicIds.map((tid) => {
                            const matched = TOPICS.find(
                              (t) => t.sharedTopicId === tid || t.id === tid,
                            );
                            if (tid.startsWith('RL-E1')) {
                              return (
                                <button
                                  key={tid}
                                  onClick={() => setOverlay({ type: 'english-hub', initialSlug: 'macbeth' })}
                                  className="px-3 py-2 rounded-xl bg-purple-50 dark:bg-purple-950/50 border border-purple-200 dark:border-purple-800 text-xs font-semibold text-purple-800 dark:text-purple-300 inline-flex items-center gap-1.5"
                                >
                                  <BookOpen className="w-3.5 h-3.5" />
                                  <span>GCSE English Hub: Macbeth</span>
                                </button>
                              );
                            }
                            if (!matched) return null;
                            return (
                              <button
                                key={tid}
                                onClick={() => setOverlay({ type: 'topic', topicId: matched.id })}
                                className="px-3 py-2 rounded-xl bg-sky-50 dark:bg-sky-950/50 border border-sky-200 dark:border-sky-800 text-xs font-semibold text-[#0056D2] dark:text-sky-300 inline-flex items-center gap-1.5"
                              >
                                <BookOpen className="w-3.5 h-3.5" />
                                <span>{matched.title}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Follow-up prompt chips */}
                    {msg.followUpPrompts && msg.followUpPrompts.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {msg.followUpPrompts.map((fp) => (
                          <button
                            key={fp}
                            onClick={() => sendMessage(fp)}
                            className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-medium text-[#0D1B3E] dark:text-slate-200"
                          >
                            {fp}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}

            {sending && (
              <div className="flex justify-start">
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl px-4 py-3 text-xs text-slate-500">
                  Riley is thinking through the clearest explanation...
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>
        )}
      </div>

      {error && (
        <div className="mb-2 px-4 py-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Composer */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void sendMessage(input);
        }}
        className="flex items-center gap-2 pt-2 border-t border-slate-200 dark:border-slate-800 min-w-0"
      >
        <button
          type="button"
          onClick={() => setOverlay({ type: 'scanner' })}
          aria-label="Scan homework"
          className="min-w-[44px] min-h-[44px] rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-[#0056D2] shrink-0"
        >
          <Camera className="w-5 h-5" />
        </button>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={ageMeta.placeholder}
          className="w-0 flex-1 min-w-0 min-h-[44px] px-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-[#0D1B3E] dark:text-white focus:outline-none focus:border-[#0056D2]"
        />
        <button
          type="submit"
          disabled={!input.trim() || sending}
          aria-label="Send message"
          className="min-w-[44px] min-h-[44px] rounded-2xl bg-[#0056D2] hover:bg-[#0046AD] text-white flex items-center justify-center disabled:opacity-40 shrink-0"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>

      {/* Personality Preferences Modal (PDF p.31) */}
      {showStyleModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md max-h-[85dvh] touch-scroll bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-lg text-[#0D1B3E] dark:text-white">
                Riley Personality Preferences
              </h3>
              <button onClick={() => setShowStyleModal(false)} className="p-1.5">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Choose how Riley communicates with you across explanations and hints.
            </p>
            <div className="space-y-2">
              {PERSONALITY_OPTIONS.map((opt) => {
                const active = state.profile.rileyPersonality === opt.id;
                return (
                  <button
                    key={opt.id}
                    onClick={() => {
                      setRileyPersonality(opt.id);
                      setShowStyleModal(false);
                    }}
                    className={`w-full p-3.5 rounded-2xl border text-left transition-colors ${
                      active
                        ? 'border-[#0056D2] bg-sky-50/80 dark:bg-sky-950/40'
                        : 'border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <div className="font-bold text-sm text-[#0D1B3E] dark:text-white">{opt.label}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{opt.desc}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Report a Response Modal (PDF p.47 Safety & Safeguarding) */}
      {reportTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-lg text-[#0D1B3E] dark:text-white">
                Report a Response
              </h3>
              <button onClick={() => setReportTarget(null)} className="p-1.5">
                <X className="w-5 h-5" />
              </button>
            </div>
            {reportSent ? (
              <div className="py-6 text-center space-y-2">
                <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
                <div className="font-bold text-sm">Thank you — report submitted for safeguarding review.</div>
              </div>
            ) : (
              <>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Help keep Resourceful Learning safe and accurate. Tell us why you’re flagging this message:
                </p>
                <select
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                >
                  <option>Inaccurate or confusing explanation</option>
                  <option>Inappropriate or unsafe content</option>
                  <option>Wrong year group / difficulty</option>
                </select>
                <button
                  onClick={submitReport}
                  className="w-full min-h-[44px] rounded-xl bg-rose-600 text-white text-sm font-semibold"
                >
                  Submit Report
                </button>
              </>
            )}
          </div>
        </div>
      )}
      {/* Chat History Modal (PDF p.27-28) */}
      {showHistoryModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md max-h-[82dvh] touch-scroll bg-white dark:bg-slate-900 rounded-3xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-lg text-[#0D1B3E] dark:text-white">
                Chat History
              </h3>
              <button onClick={() => setShowHistoryModal(false)} className="p-1.5">
                <X className="w-5 h-5" />
              </button>
            </div>
            {(state.rileyHistory || []).length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 py-6 text-center">
                No previous chats saved yet. Start a new chat to archive your current conversation here.
              </p>
            ) : (
              <div className="space-y-2">
                {(state.rileyHistory || []).map((conv) => (
                  <div
                    key={conv.id}
                    className="p-3 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2"
                  >
                    <button
                      onClick={() => {
                        loadRileyConversation(conv.id);
                        setShowHistoryModal(false);
                      }}
                      className="text-left flex-1 min-w-0"
                    >
                      <div className="font-semibold text-sm text-[#0D1B3E] dark:text-white truncate">
                        {conv.title}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {conv.messages.length} messages · {new Date(conv.updatedAt).toLocaleDateString()}
                      </div>
                    </button>
                    <button
                      onClick={() => deleteRileyConversation(conv.id)}
                      aria-label="Delete chat"
                      className="p-2 text-slate-400 hover:text-rose-600 shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
