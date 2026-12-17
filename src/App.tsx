import React, { useState } from 'react';
import {
  BookOpen,
  Calendar,
  Compass,
  Download,
  Flame,
  Home,
  Search,
  Sparkles,
  User,
  WifiOff,
  X,
} from 'lucide-react';
import { RLStoreProvider, useRLStore } from './context/RLStoreContext';
import { useOnlineStatus, usePWAInstall } from './hooks/usePWAInstall';
import { AskRileyView } from './components/AskRileyView';
import { EnglishHubView } from './components/EnglishHubView';
import { ExploreView, GamePlayerModal, StudyToolModal } from './components/ExploreGamesTools';
import { HomeDashboard } from './components/HomeDashboard';
import { HomeworkScannerModal } from './components/HomeworkScannerModal';
import {
  LearnHub,
  SubjectOverviewModal,
  TopicSkillsQuestModal,
  UnitTopicsModal,
} from './components/LearnHub';
import { OnboardingFlow } from './components/OnboardingFlow';
import {
  DailyRewardModal,
  MyPlannerModal,
  ProfileHubView,
  ProgressAndAchievementsModal,
  SettingsModal,
} from './components/ProfileAndPlanner';
import { BrandHeaderLockup } from './components/RLArtwork';
import { Daily5Modal, SkillQuestLessonView } from './components/SkillQuestLessons';
import { UniversalSearch } from './components/UniversalSearch';
import type { AppTab } from './types/rl';

const NAV_ITEMS: Array<{ id: AppTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'learn', label: 'Learn', icon: BookOpen },
  { id: 'ask', label: 'Ask Riley', icon: Sparkles },
  { id: 'explore', label: 'Explore', icon: Compass },
  { id: 'profile', label: 'Profile', icon: User },
];

const PWAInstallHeaderAction: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        onClick={() => void install()}
        className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#0056D2] hover:bg-[#0046AD] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
      >
        <Download className="w-3.5 h-3.5" />
        <span>Install App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          onClick={() => setShowIOSGuide(true)}
          className="min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold whitespace-nowrap shrink-0"
        >
          Install
        </button>
        {showIOSGuide && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
            <div className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-3xl p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-base">Install Resourceful Learning</h3>
                <button onClick={() => setShowIOSGuide(false)}>
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                1. Tap the <strong>Share</strong> icon in Safari.<br />
                2. Tap <strong>Add to Home Screen</strong>.
              </p>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

const MainAppShell: React.FC = () => {
  const { state, activeTab, setActiveTab, overlay, setOverlay } = useRLStore();
  const isOnline = useOnlineStatus();

  if (state.phase !== 'app') {
    return <OnboardingFlow />;
  }

  return (
    <div className="min-h-screen bg-[#F6F9FE] dark:bg-slate-950 text-[#0D1B3E] dark:text-slate-100 flex">
      {/* Desktop Left Sidebar (Responsive Web + Mobile Experience from PDF p.41-51) */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 p-5 justify-between z-30">
        <div className="space-y-7">
          <BrandHeaderLockup />

          <nav className="space-y-1.5" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl flex items-center gap-3 text-sm font-semibold transition-colors ${
                    active
                      ? 'bg-[#0056D2] text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <item.icon className="w-5 h-5 shrink-0" />
                  <span className="whitespace-nowrap">{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
            <button
              onClick={() => setOverlay({ type: 'english-hub' })}
              className="w-full min-h-[42px] px-3.5 py-2 rounded-xl flex items-center gap-3 text-xs font-semibold text-purple-700 dark:text-purple-300 hover:bg-purple-50 dark:hover:bg-purple-950/30"
            >
              <BookOpen className="w-4 h-4" />
              <span>GCSE English Hub</span>
            </button>
            <button
              onClick={() => setOverlay({ type: 'planner' })}
              className="w-full min-h-[42px] px-3.5 py-2 rounded-xl flex items-center gap-3 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Calendar className="w-4 h-4" />
              <span>My Planner</span>
            </button>
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="flex items-center gap-1 text-amber-600 dark:text-amber-400">
              <Flame className="w-4 h-4" />
              {state.streakCount}d streak
            </span>
            <span className="text-[#0056D2] dark:text-sky-400 tabular-nums">
              {state.xp.toLocaleString()} XP
            </span>
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            {state.profile.yearGroup} · {state.profile.keyStage.toUpperCase()}
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Compact Sticky Mobile/Tablet Header (<= 56px) */}
        <header className="sticky top-0 z-30 h-14 px-4 sm:px-6 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div className="lg:hidden">
            <BrandHeaderLockup />
          </div>
          <div className="hidden lg:flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>{state.profile.yearGroup}</span>
            <span aria-hidden="true">·</span>
            <span>{state.xp.toLocaleString()} XP</span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallHeaderAction />
            <button
              onClick={() => setOverlay({ type: 'search' })}
              aria-label="Universal Search"
              className="min-w-[40px] min-h-[40px] rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-200"
            >
              <Search className="w-4 h-4" />
            </button>
            <button
              onClick={() => setOverlay({ type: 'planner' })}
              aria-label="Planner"
              className="min-w-[40px] min-h-[40px] rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-[#0056D2] dark:text-sky-400"
            >
              <Calendar className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Main Scrollable Viewport */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-24 lg:pb-8">
          {activeTab === 'home' && <HomeDashboard />}
          {activeTab === 'learn' && <LearnHub />}
          {activeTab === 'ask' && <AskRileyView />}
          {activeTab === 'explore' && <ExploreView />}
          {activeTab === 'profile' && <ProfileHubView />}
        </main>
      </div>

      {/* Fixed Bottom 5-Tab Bar on Mobile/Tablet */}
      <nav
        aria-label="Bottom navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-16 pb-safe bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 grid grid-cols-5 items-center"
      >
        {NAV_ITEMS.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
                active ? 'text-[#0056D2] dark:text-sky-400' : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span className="text-[10px] font-semibold tracking-tight whitespace-nowrap">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Offline Mode Indicator */}
      {!isOnline && (
        <div className="fixed bottom-20 lg:bottom-4 left-4 z-50 px-3.5 py-2 rounded-xl bg-amber-500 text-white text-xs font-semibold flex items-center gap-2 shadow-lg">
          <WifiOff className="w-4 h-4" />
          <span>Offline Mode — Cached lessons active</span>
        </div>
      )}

      {/* ACTIVE OVERLAYS & MODALS */}
      {overlay.type === 'search' && <UniversalSearch initialQuery={overlay.initialQuery} />}
      {overlay.type === 'subject' && <SubjectOverviewModal subjectId={overlay.subjectId} />}
      {overlay.type === 'unit' && <UnitTopicsModal unitId={overlay.unitId} />}
      {overlay.type === 'topic' && <TopicSkillsQuestModal topicId={overlay.topicId} />}
      {overlay.type === 'lesson' && (
        <SkillQuestLessonView topicId={overlay.topicId} stage={overlay.stage} />
      )}
      {overlay.type === 'english-hub' && <EnglishHubView initialSlug={overlay.initialSlug} />}
      {overlay.type === 'daily5' && <Daily5Modal />}
      {overlay.type === 'scanner' && <HomeworkScannerModal />}
      {overlay.type === 'game' && <GamePlayerModal gameId={overlay.gameId} />}
      {overlay.type === 'tool' && <StudyToolModal toolId={overlay.toolId} />}
      {overlay.type === 'planner' && <MyPlannerModal />}
      {overlay.type === 'progress' && <ProgressAndAchievementsModal mode="progress" />}
      {overlay.type === 'achievements' && <ProgressAndAchievementsModal mode="achievements" />}
      {overlay.type === 'saved' && <ProgressAndAchievementsModal mode="saved" />}
      {overlay.type === 'settings' && <SettingsModal />}

      <DailyRewardModal />
    </div>
  );
};

export default function App() {
  return (
    <RLStoreProvider>
      <MainAppShell />
    </RLStoreProvider>
  );
}
