import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  FileText,
  Layers,
  Lock,
  Play,
  RefreshCw,
  Search,
  Sparkles,
  Target,
  Trophy,
} from 'lucide-react';
import { TOPICS, UNITS, YEAR_OPTIONS } from '../data/curriculum';
import { useRLStore } from '../context/RLStoreContext';
import { RL_ASSETS, SafeAssetImage, SubjectArtworkBadge } from './RLArtwork';

export const LearnHub: React.FC = () => {
  const { state, liveCurriculum, resolvedSubjects, setYearAndKeyStage, setOverlay } = useRLStore();
  const [browseAllYears, setBrowseAllYears] = useState(false);

  const ks = state.profile.keyStage;
  const visibleSubjects = browseAllYears
    ? resolvedSubjects
    : resolvedSubjects.filter((s) => s.keyStages.includes(ks));

  const continueTopic =
    TOPICS.find((t) => t.keyStages.includes(ks) && state.topicProgress[t.id] && !state.topicProgress[t.id].quiz) ||
    TOPICS.find((t) => t.keyStages.includes(ks)) ||
    TOPICS[0];

  const cProg = state.topicProgress[continueTopic.id] || { video: false, slides: false, practise: false, quiz: false };
  const cPct = Math.round(([cProg.video, cProg.slides, cProg.practise, cProg.quiz].filter(Boolean).length / 4) * 100);

  return (
    <div className="w-full min-w-0 space-y-5 pb-6">
      {/* Header + Year Switcher */}
      <div className="flex flex-col gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#0D1B3E] dark:text-white">
            Learn
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Your subjects. Your pace. Your way.
          </p>
        </div>

        <div className="flex items-center gap-2 min-w-0">
          <div className="relative flex-1 min-w-0">
            <select
              value={state.profile.yearGroup}
              onChange={(e) => setYearAndKeyStage(e.target.value)}
              aria-label="Select Year Group"
              className="w-full min-w-0 appearance-none min-h-[42px] pl-3.5 pr-9 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-[#0D1B3E] dark:text-white cursor-pointer"
            >
              {YEAR_OPTIONS.map((y) => (
                <option key={y.label} value={y.label}>
                  {y.badge}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-slate-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
          <button
            onClick={() => setOverlay({ type: 'search' })}
            className="min-h-[42px] px-3 sm:px-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-600 dark:text-slate-300 inline-flex items-center gap-1.5 shrink-0"
          >
            <Search className="w-4 h-4" />
            <span className="hidden min-[350px]:inline">Find topic</span>
          </button>
        </div>
      </div>

      {/* Continue Learning Banner (PDF p.15) */}
      <section>
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <h2 className="font-display text-base sm:text-lg font-bold text-[#0D1B3E] dark:text-white">
            Continue learning
          </h2>
          <span className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 truncate">
            {continueTopic.sharedTopicId}
          </span>
        </div>
        <button
          onClick={() => setOverlay({ type: 'topic', topicId: continueTopic.id })}
          className="w-full p-4 rounded-3xl bg-gradient-to-r from-[#0056D2] to-[#1D7AFC] text-white flex items-center justify-between gap-3 text-left shadow-xs"
        >
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="w-11 h-11 rounded-2xl bg-white/20 text-white flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[11px] font-medium text-sky-100 truncate">
                {continueTopic.yearLabel}
              </div>
              <div className="font-display font-bold text-base text-white truncate">
                {continueTopic.title}
              </div>
              <div className="mt-2 flex items-center gap-2.5">
                <div className="flex-1 h-2 bg-white/25 rounded-full overflow-hidden">
                  <div className="h-full bg-white rounded-full transition-all" style={{ width: `${cPct}%` }} />
                </div>
                <span className="text-[11px] font-semibold text-white tabular-nums shrink-0">
                  {cPct}%
                </span>
              </div>
            </div>
          </div>
          <div className="w-10 h-10 rounded-full bg-white text-[#0056D2] flex items-center justify-center shrink-0">
            <Play className="w-4 h-4 fill-current ml-0.5" />
          </div>
        </button>
      </section>

      {/* My Subjects Grid (PDF p.15 2-column grid) */}
      <section>
        <div className="flex items-center justify-between gap-2 mb-3">
          <h2 className="font-display text-base sm:text-lg font-bold text-[#0D1B3E] dark:text-white">
            My subjects
          </h2>
          <button
            onClick={() => setBrowseAllYears(!browseAllYears)}
            className="text-xs font-semibold text-[#0056D2] dark:text-sky-400 hover:underline whitespace-nowrap"
          >
            {browseAllYears ? `Filter ${state.profile.yearGroup}` : 'Browse all'}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
          {visibleSubjects.map((subj) => {
            const subjectTopics = TOPICS.filter((t) => t.subjectId === subj.id);
            const completedCount = subjectTopics.filter((t) => state.topicProgress[t.id]?.quiz).length;
            const liveSubj = liveCurriculum.subjects.find(
              (ls) => ls.key.toLowerCase() === subj.id.toLowerCase() || (subj.id === 'maths' && ls.key === 'math'),
            );
            const liveUnitCount = liveSubj?.unitObjs?.length || liveSubj?.units?.length || 0;

            return (
              <button
                key={subj.id}
                onClick={() =>
                  subj.id === 'english' && ks === 'gcse'
                    ? setOverlay({ type: 'english-hub' })
                    : setOverlay({ type: 'subject', subjectId: subj.id })
                }
                className="p-3.5 sm:p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-[#0056D2] transition-colors flex flex-col justify-between gap-3 text-left shadow-xs min-w-0"
              >
                <div className="flex items-center justify-between gap-2">
                  <SubjectArtworkBadge
                    iconKey={subj.iconKey}
                    imageUrl={subj.imageUrl}
                    accentBg={subj.accentBg}
                    accentText={subj.accentText}
                    name={subj.name}
                    boxClassName="w-11 h-11 rounded-2xl"
                    iconClassName="w-5 h-5"
                  />
                  <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                </div>
                <div className="min-w-0">
                  <div className="font-display font-bold text-sm sm:text-base text-[#0D1B3E] dark:text-white truncate">
                    {subj.name}
                  </div>
                  <div className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    {liveUnitCount > 0 ? `${liveUnitCount} curriculum units` : `${subjectTopics.length} topics · ${completedCount} done`}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <button
          onClick={() => setBrowseAllYears(!browseAllYears)}
          className="mt-3 w-full min-h-[42px] px-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-[#0D1B3E] dark:text-white flex items-center justify-between"
        >
          <span>{browseAllYears ? `Showing all years & subjects` : 'Browse other years'}</span>
          <ArrowRight className="w-4 h-4 text-slate-400" />
        </button>
      </section>

      {/* GCSE English Literature Dedicated Hub Card */}
      <section className="rounded-3xl bg-gradient-to-r from-[#2D1B69] to-[#4C1D95] text-white p-4 sm:p-5 flex flex-col justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <SafeAssetImage
            src={RL_ASSETS.macbethHero}
            alt="GCSE English Literature Hub"
            className="w-16 h-16 rounded-2xl object-cover border border-white/20 shrink-0"
          />
          <div className="min-w-0 flex-1">
            <div className="text-xs font-medium text-purple-200">
              GCSE English Literature Hub
            </div>
            <h3 className="font-display text-base sm:text-lg font-bold mt-0.5 leading-snug">
              Macbeth, Romeo &amp; Juliet, A Christmas Carol &amp; more
            </h3>
            <p className="text-xs text-purple-100/90 mt-0.5">
              Plot, characters, themes, key quotations &amp; quizzes.
            </p>
          </div>
        </div>
        <button
          onClick={() => setOverlay({ type: 'english-hub' })}
          className="min-h-[44px] px-5 py-2.5 rounded-xl bg-white text-[#2D1B69] font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 shrink-0 whitespace-nowrap hover:bg-purple-50"
        >
          <span>Open English Hub</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </section>
    </div>
  );
};

export const SubjectOverviewModal: React.FC<{ subjectId: string }> = ({ subjectId }) => {
  const { state, liveCurriculum, resolvedSubjects, setOverlay, askRileyWithPrompt } = useRLStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [unitFilter, setUnitFilter] = useState<'all' | 'in_progress' | 'completed'>('all');
  const [showAllLiveUnits, setShowAllLiveUnits] = useState(false);
  const subject = resolvedSubjects.find((s) => s.id === subjectId) || resolvedSubjects[0];
  const units = UNITS.filter((u) => {
    if (u.subjectId !== subject.id) return false;
    const matchesSearch =
      u.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.description.toLowerCase().includes(searchTerm.toLowerCase());
    if (!matchesSearch) return false;
    if (unitFilter === 'all') return true;
    const uTopics = TOPICS.filter((t) => t.unitId === u.id);
    const doneCount = uTopics.filter((t) => state.topicProgress[t.id]?.quiz).length;
    if (unitFilter === 'completed') return uTopics.length > 0 && doneCount === uTopics.length;
    return doneCount < uTopics.length;
  });
  const liveSubj = liveCurriculum.subjects.find(
    (ls) => ls.key.toLowerCase() === subject.id.toLowerCase() || (subject.id === 'maths' && ls.key === 'math'),
  );
  const liveUnits = (liveSubj?.unitObjs ?? []).filter((u) =>
    u.name.toLowerCase().includes(searchTerm.toLowerCase()),
  );
  const subjectTopics = TOPICS.filter((t) => t.subjectId === subject.id);
  const firstTopic = subjectTopics[0];

  return (
    <div className="fixed inset-y-0 left-1/2 -translate-x-1/2 w-full sm:max-w-[430px] z-50 bg-[#F6F9FE] dark:bg-slate-950 touch-scroll pt-safe pb-safe sm:shadow-2xl">
      <div className="px-4 py-4 space-y-5 pb-12">
        <div className="flex items-center justify-between gap-2">
          <button
            onClick={() => setOverlay({ type: 'none' })}
            className="min-w-[44px] min-h-[44px] rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider truncate">
            {state.profile.keyStage.toUpperCase()} · Subject
          </span>
          {subject.id === 'english' ? (
            <button
              onClick={() => setOverlay({ type: 'english-hub' })}
              className="text-xs font-semibold text-[#0056D2] dark:text-sky-400 shrink-0"
            >
              English Hub
            </button>
          ) : (
            <div className="w-10 shrink-0" />
          )}
        </div>

        <div className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="text-xs font-semibold text-[#0056D2] dark:text-sky-400">
              {state.profile.yearGroup}
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0D1B3E] dark:text-white mt-0.5 truncate">
              {subject.name}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
              {subject.shortDesc}
            </p>
          </div>
          <SubjectArtworkBadge
            iconKey={subject.iconKey}
            imageUrl={subject.imageUrl}
            accentBg={subject.accentBg}
            accentText={subject.accentText}
            name={subject.name}
            boxClassName="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl"
            iconClassName="w-7 h-7 sm:w-8 sm:h-8"
          />
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={`Search within ${subject.name}`}
            className="w-full min-h-[46px] pl-10 pr-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-[#0D1B3E] dark:text-white"
          />
        </div>

        {firstTopic && (
          <button
            onClick={() => setOverlay({ type: 'topic', topicId: firstTopic.id })}
            className="w-full p-4 rounded-2xl bg-sky-50/80 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800 flex items-center justify-between gap-3 text-left"
          >
            <div>
              <div className="text-xs font-semibold text-[#0056D2] dark:text-sky-400">
                Continue learning
              </div>
              <div className="font-bold text-sm sm:text-base text-[#0D1B3E] dark:text-white">
                {firstTopic.title}
              </div>
            </div>
            <div className="w-10 h-10 rounded-full bg-[#0056D2] text-white flex items-center justify-center shrink-0">
              <Play className="w-4 h-4 fill-current ml-0.5" />
            </div>
          </button>
        )}

        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold text-[#0D1B3E] dark:text-white">Units</h2>
            <select
              value={unitFilter}
              onChange={(e) => setUnitFilter(e.target.value as 'all' | 'in_progress' | 'completed')}
              aria-label="Filter units"
              className="px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-[#0D1B3E] dark:text-white"
            >
              <option value="all">All units</option>
              <option value="in_progress">In progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>
          {units.map((unit) => {
            const unitTopics = TOPICS.filter((t) => t.unitId === unit.id);
            const done = unitTopics.filter((t) => state.topicProgress[t.id]?.quiz).length;
            const pct = unitTopics.length ? Math.round((done / unitTopics.length) * 100) : 0;

            return (
              <button
                key={unit.id}
                onClick={() => setOverlay({ type: 'unit', unitId: unit.id })}
                className="w-full p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-[#0056D2] flex items-center justify-between gap-4 text-left transition-colors"
              >
                <div className="flex items-center gap-3.5 min-w-0 flex-1">
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${subject.accentBg} ${subject.accentText}`}>
                    <Layers className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {unit.numberLabel} · {done} of {unitTopics.length} topics
                    </div>
                    <div className="font-bold text-sm sm:text-base text-[#0D1B3E] dark:text-white">
                      {unit.title}
                    </div>
                    <div className="mt-2 h-1.5 w-full max-w-xs bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-[#0056D2] rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
              </button>
            );
          })}
        </div>

        {/* Live Curriculum Units synced from learning.resourcefullearning.co.uk */}
        {liveUnits.length > 0 && (
          <div className="space-y-2.5 pt-1">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-sm font-bold text-[#0D1B3E] dark:text-white">
                Full Curriculum Units ({liveUnits.length})
              </h2>
              {liveUnits.length > 10 && (
                <button
                  onClick={() => setShowAllLiveUnits(!showAllLiveUnits)}
                  className="text-xs font-semibold text-[#0056D2] dark:text-sky-400"
                >
                  {showAllLiveUnits ? 'Show fewer' : 'Show all'}
                </button>
              )}
            </div>
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
              {(showAllLiveUnits ? liveUnits : liveUnits.slice(0, 10)).map((lu) => (
                <button
                  key={lu.id}
                  onClick={() => {
                    const cleanName = lu.name.replace(/^\d+\.\s*/, '').toLowerCase();
                    const matched = subjectTopics.find(
                      (t) =>
                        t.title.toLowerCase().includes(cleanName) ||
                        cleanName.includes(t.title.toLowerCase().split(' ')[0]),
                    );
                    if (matched) {
                      setOverlay({ type: 'topic', topicId: matched.id });
                    } else {
                      askRileyWithPrompt(
                        `Walk me through "${lu.name}" in ${subject.name} for ${state.profile.yearGroup} with a quick example.`,
                      );
                    }
                  }}
                  className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/40"
                >
                  <span className="text-xs sm:text-sm font-medium text-[#0D1B3E] dark:text-slate-200 truncate">
                    {lu.name}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export const UnitTopicsModal: React.FC<{ unitId: string }> = ({ unitId }) => {
  const { state, setOverlay } = useRLStore();
  const unit = UNITS.find((u) => u.id === unitId) || UNITS[0];
  const unitTopics = TOPICS.filter((t) => t.unitId === unit.id);
  const completedCount = unitTopics.filter((t) => state.topicProgress[t.id]?.quiz).length;
  const pct = unitTopics.length ? Math.round((completedCount / unitTopics.length) * 100) : 0;

  return (
    <div className="fixed inset-y-0 left-1/2 -translate-x-1/2 w-full sm:max-w-[430px] z-50 bg-[#F6F9FE] dark:bg-slate-950 touch-scroll pt-safe pb-safe sm:shadow-2xl">
      <div className="px-4 py-4 space-y-5 pb-12">
        <div className="flex items-center justify-between">
          <button
            onClick={() => setOverlay({ type: 'subject', subjectId: unit.subjectId })}
            className="min-w-[44px] min-h-[44px] rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <span className="text-xs font-semibold text-slate-500">{unit.numberLabel}</span>
          <div className="w-10" />
        </div>

        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <h1 className="font-display text-2xl font-extrabold text-[#0D1B3E] dark:text-white">
            {unit.numberLabel}: {unit.title}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
            {unit.description}
          </p>
          <div className="mt-4 flex items-center gap-3">
            <div className="flex-1 h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full bg-[#0056D2] rounded-full" style={{ width: `${pct}%` }} />
            </div>
            <span className="text-xs font-bold text-[#0D1B3E] dark:text-white tabular-nums">
              {completedCount}/{unitTopics.length} ({pct}%)
            </span>
          </div>
        </div>

        <div className="space-y-2.5">
          <h2 className="font-display text-base font-bold text-[#0D1B3E] dark:text-white">Topics</h2>
          {unitTopics.map((topic) => {
            const p = state.topicProgress[topic.id];
            const stagesDone = p ? [p.video, p.slides, p.practise, p.quiz].filter(Boolean).length : 0;
            const statusLabel =
              stagesDone === 4 ? 'Completed' : stagesDone > 0 ? 'In progress' : 'Not started';

            return (
              <button
                key={topic.id}
                onClick={() => setOverlay({ type: 'topic', topicId: topic.id })}
                className="w-full p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-[#0056D2] flex items-center justify-between gap-3 text-left transition-colors"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      stagesDone === 4
                        ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400'
                        : stagesDone > 0
                        ? 'bg-sky-50 text-[#0056D2] dark:bg-sky-950/60 dark:text-sky-400'
                        : 'bg-slate-100 text-slate-500 dark:bg-slate-800'
                    }`}
                  >
                    {stagesDone === 4 ? <Check className="w-5 h-5" /> : <Play className="w-4 h-4 fill-current" />}
                  </div>
                  <div className="min-w-0">
                    <div className="font-semibold text-sm sm:text-base text-[#0D1B3E] dark:text-white truncate">
                      {topic.title}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {topic.sharedTopicId} · {stagesDone}/4 stages
                    </div>
                  </div>
                </div>
                <span
                  className={`text-xs font-semibold whitespace-nowrap ${
                    stagesDone === 4
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : stagesDone > 0
                      ? 'text-[#0056D2] dark:text-sky-400'
                      : 'text-slate-400'
                  }`}
                >
                  {statusLabel}
                </span>
              </button>
            );
          })}
        </div>

        {/* Unit Challenge Banner (PDF p.17) */}
        {unitTopics[0] && (
          <div className="p-4 sm:p-5 rounded-3xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 flex flex-col min-[360px]:flex-row items-start min-[360px]:items-center justify-between gap-3.5">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <Trophy className="w-8 h-8 sm:w-9 sm:h-9 text-amber-500 shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-bold text-amber-700 dark:text-amber-400">
                  UNIT CHALLENGE
                </div>
                <div className="font-display font-bold text-sm sm:text-base text-[#0D1B3E] dark:text-white">
                  {unit.numberLabel} Test — {unit.trophyTitle}
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-400">
                  Check your understanding across this unit
                </div>
              </div>
            </div>
            <button
              onClick={() => setOverlay({ type: 'lesson', topicId: unitTopics[0].id, stage: 'quiz' })}
              className="w-full min-[360px]:w-auto min-h-[44px] px-4 py-2 rounded-xl bg-[#0D1B3E] dark:bg-white text-white dark:text-[#0D1B3E] text-xs font-bold whitespace-nowrap shrink-0"
            >
              Start Test
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export const TopicSkillsQuestModal: React.FC<{ topicId: string }> = ({ topicId }) => {
  const { state, setOverlay, toggleSaveTopic, completeTopicStage } = useRLStore();
  const topic = TOPICS.find((t) => t.id === topicId) || TOPICS[0];
  const prog = state.topicProgress[topic.id] || {
    video: false,
    slides: false,
    practise: false,
    quiz: false,
  };
  const isSaved = state.savedTopicIds.includes(topic.id);
  const doneCount = [prog.video, prog.slides, prog.practise, prog.quiz].filter(Boolean).length;
  const pct = Math.round((doneCount / 4) * 100);

  const stages = [
    {
      key: 'video' as const,
      step: 1,
      title: 'Watch video',
      sub: 'Understand the topic clearly',
      icon: Play,
      done: prog.video,
      unlocked: true,
    },
    {
      key: 'slides' as const,
      step: 2,
      title: 'Read slides',
      sub: 'Learn key information & worked examples',
      icon: FileText,
      done: prog.slides,
      unlocked: true,
    },
    {
      key: 'practise' as const,
      step: 3,
      title: 'Flashcards',
      sub:
        prog.practiseSource === 'worksheet'
          ? 'Practise stage synced from Website Worksheet'
          : 'Remember key facts & methods (syncs with Website Worksheet)',
      icon: Sparkles,
      done: prog.practise,
      unlocked: true,
    },
    {
      key: 'quiz' as const,
      step: 4,
      title: 'Quick quiz',
      sub: 'Test your understanding and complete the topic',
      icon: Target,
      done: prog.quiz,
      unlocked: true,
    },
  ];

  return (
    <div className="fixed inset-y-0 left-1/2 -translate-x-1/2 w-full sm:max-w-[430px] z-50 bg-[#F6F9FE] dark:bg-slate-950 touch-scroll pt-safe pb-safe sm:shadow-2xl">
      <div className="px-4 py-4 space-y-5 pb-12">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-2">
          <button
            onClick={() => setOverlay({ type: 'unit', unitId: topic.unitId })}
            className="min-w-[44px] min-h-[44px] rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <span className="text-xs font-medium text-slate-500 truncate">
            {topic.yearLabel} · {topic.sharedTopicId}
          </span>
          <button
            onClick={() => toggleSaveTopic(topic.id)}
            aria-label={isSaved ? 'Remove bookmark' : 'Save topic'}
            className={`min-w-[44px] min-h-[44px] rounded-xl border flex items-center justify-center shrink-0 ${
              isSaved
                ? 'bg-[#0056D2] border-[#0056D2] text-white'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            <Bookmark className={`w-5 h-5 ${isSaved ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Topic Hero */}
        <div className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0D1B3E] dark:text-white">
            {topic.title}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5">{topic.description}</p>
          <div className="mt-4 flex items-center gap-3">
            <div className="flex-1 h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full bg-[#0056D2] rounded-full transition-all" style={{ width: `${pct}%` }} />
            </div>
            <span className="text-xs font-bold text-[#0D1B3E] dark:text-white tabular-nums">
              {pct}%
            </span>
          </div>
        </div>

        {/* Skills Quest 4-Stage List with left vertical stepper matching PDF p.18 */}
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h2 className="font-display text-lg font-bold text-[#0D1B3E] dark:text-white">
                Skills Quest
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Complete the steps in order to master this topic.
              </p>
            </div>
            {state.syncConnectedEmail && (
              <button
                onClick={() => completeTopicStage(topic.id, 'practise', { source: 'worksheet', xpAmount: 25 })}
                className="text-[11px] font-semibold text-[#0056D2] dark:text-sky-400 inline-flex items-center gap-1 hover:underline shrink-0 whitespace-nowrap"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Sync Worksheet</span>
              </button>
            )}
          </div>

          <div className="relative space-y-3">
            {stages.map((st, idx) => (
              <div key={st.key} className="flex items-stretch gap-2.5">
                {/* Left Vertical Stepper Track (PDF p.18) */}
                <div className="flex flex-col items-center pt-5 shrink-0">
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 ${
                      st.done
                        ? 'bg-emerald-500 text-white'
                        : 'bg-[#0056D2] text-white'
                    }`}
                  >
                    {st.done ? <Check className="w-3.5 h-3.5" /> : st.step}
                  </span>
                  {idx < stages.length - 1 && (
                    <span className="w-0.5 flex-1 bg-slate-200 dark:bg-slate-800 mt-1" />
                  )}
                </div>

                <button
                  onClick={() => setOverlay({ type: 'lesson', topicId: topic.id, stage: st.key })}
                  className={`flex-1 min-w-0 p-3.5 sm:p-4 rounded-2xl border flex items-center justify-between gap-3 text-left transition-colors ${
                    st.done
                      ? 'bg-emerald-50/70 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/60'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-[#0056D2]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        st.done
                          ? 'bg-emerald-600 text-white'
                          : 'bg-sky-50 dark:bg-sky-950/60 text-[#0056D2] dark:text-sky-400'
                      }`}
                    >
                      {st.done ? <Check className="w-5 h-5" /> : <st.icon className="w-5 h-5" />}
                    </div>
                    <div className="min-w-0">
                      <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        Step {st.step}
                      </div>
                      <div className="font-bold text-sm text-[#0D1B3E] dark:text-white truncate">
                        {st.title}
                      </div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-400 truncate">{st.sub}</div>
                    </div>
                  </div>
                  <span
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 ${
                      st.done
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300'
                        : 'bg-[#0056D2] text-white'
                    }`}
                  >
                    {st.done ? 'Completed' : 'Start →'}
                  </span>
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Trophy Banner */}
        <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 flex items-center gap-3.5">
          <Trophy className="w-8 h-8 text-amber-500 shrink-0" />
          <div className="text-xs text-slate-700 dark:text-slate-300">
            Complete all 4 steps to finish this topic, earn <strong>+{topic.xpReward} XP</strong>, and unlock your unit trophy.
          </div>
        </div>
      </div>
    </div>
  );
};
