import React, { useState } from 'react';
import {
  Bell,
  BookOpen,
  Compass,
  Download,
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

const MainAppShell: React.FC = () => {
  const { state, activeTab, setActiveTab, overlay, setOverlay } = useRLStore();
  const isOnline = useOnlineStatus();

  if (state.phase !== 'app') {
    return <OnboardingFlow />;
  }

  const pendingTaskCount = state.plannerTasks.filter((t) => !t.completed).length;

  return (
    <div className="min-h-[100dvh] w-full overflow-x-clip bg-[#F6F9FE] sm:bg-slate-200/75 dark:bg-slate-950 flex justify-center">
      <div className="w-full sm:max-w-[430px] min-w-0 min-h-[100dvh] bg-[#F6F9FE] dark:bg-slate-950 text-[#0D1B3E] dark:text-slate-100 flex flex-col relative overflow-x-clip sm:shadow-2xl sm:border-x sm:border-slate-200/80 dark:sm:border-slate-800">
        {/* Compact Sticky Mobile App Header matching PDF pages 10-15 */}
        <header className="sticky top-0 z-30 pt-safe bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800">
          <div className="h-14 px-3.5 sm:px-4 flex items-center justify-between gap-2">
            <BrandHeaderLockup iconTheme={state.profile.appIconTheme} />

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                onClick={() => setOverlay({ type: 'search' })}
                aria-label="Universal Search"
                className="min-w-[38px] min-h-[38px] rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 transition-colors"
              >
                <Search className="w-4 h-4" />
              </button>
              <button
                onClick={() => setOverlay({ type: 'planner' })}
                aria-label="Notifications and Planner"
                className="relative min-w-[38px] min-h-[38px] rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-[#0D1B3E] dark:text-slate-200 hover:bg-slate-200/70 transition-colors"
              >
                <Bell className="w-4 h-4" />
                {pendingTaskCount > 0 && (
                  <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white dark:ring-slate-800" />
                )}
              </button>
            </div>
          </div>
        </header>

        {/* Main Mobile Scrollable Viewport */}
        <main className="flex-1 w-full min-w-0 px-3.5 sm:px-4 pt-3.5 pb-24">
          {activeTab === 'home' && <HomeDashboard />}
          {activeTab === 'learn' && <LearnHub />}
          {activeTab === 'ask' && <AskRileyView />}
          {activeTab === 'explore' && <ExploreView />}
          {activeTab === 'profile' && <ProfileHubView />}
        </main>

        {/* Fixed Bottom 5-Tab Navigation Bar matching PDF */}
        <nav
          aria-label="Bottom navigation"
          className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full sm:max-w-[430px] z-40 min-h-16 h-auto py-1.5 pb-[max(0.35rem,env(safe-area-inset-bottom,0px))] bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 grid grid-cols-5 items-center"
        >
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            const isAskCenter = item.id === 'ask';
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`min-h-[48px] min-w-0 px-0.5 flex flex-col items-center justify-center gap-0.5 transition-colors ${
                  active ? 'text-[#0056D2] dark:text-sky-400' : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {isAskCenter && active ? (
                  <span className="w-7 h-7 rounded-full bg-[#0056D2] text-white flex items-center justify-center shadow-xs">
                    <item.icon className="w-4 h-4" />
                  </span>
                ) : (
                  <item.icon className="w-5 h-5 shrink-0" />
                )}
                <span className="text-[10px] font-semibold tracking-tight whitespace-nowrap truncate max-w-full">
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Offline Mode Indicator */}
        {!isOnline && (
          <div className="fixed bottom-20 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-[398px] z-50 px-3.5 py-2 rounded-xl bg-amber-500 text-white text-xs font-semibold flex items-center gap-2 shadow-lg">
            <WifiOff className="w-4 h-4 shrink-0" />
            <span>Offline Mode — Cached lessons active</span>
          </div>
        )}
      </div>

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
