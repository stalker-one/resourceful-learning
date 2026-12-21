export type KeyStageId = 'primary' | 'ks3' | 'gcse' | 'alevel';

export type RileyPersonalityId =
  | 'balanced'
  | 'more_fun'
  | 'keep_it_simple'
  | 'challenge_me'
  | 'extra_support'
  | 'exam_focused';

export type AppIconTheme =
  | 'classic'
  | 'mascot'
  | 'ramadan'
  | 'christmas'
  | 'new_year'
  | 'halloween'
  | 'easter'
  | 'summer';

export type AppTab = 'home' | 'learn' | 'ask' | 'explore' | 'profile';

export type SkillQuestStage = 'video' | 'slides' | 'practise' | 'quiz';

export type QuizQuestionType = 'mcq' | 'numeric' | 'true_false';

export interface QuizQuestion {
  id: string;
  type: QuizQuestionType;
  prompt: string;
  highlightBox?: string;
  options?: { id: string; label: string }[];
  answer: string;
  workedSolution: string[];
  explanation: string;
}

export interface FlashcardItem {
  id: string;
  question: string;
  answer: string;
  detail: string;
  diagramLabel?: string;
}

export interface SlideItem {
  number: number;
  title: string;
  body: string;
  formula?: string;
  example?: string;
}

export interface TopicItem {
  id: string;
  sharedTopicId: string; // e.g., RL-04523 (shared across Website & Mobile App)
  unitId: string;
  subjectId: string;
  keyStages: KeyStageId[];
  yearLabel: string;
  title: string;
  description: string;
  videoDuration: string;
  videoSummary: string;
  youtubeId?: string;
  slides: SlideItem[];
  flashcards: FlashcardItem[];
  quiz: QuizQuestion[];
  xpReward: number;
}

export interface UnitItem {
  id: string;
  subjectId: string;
  numberLabel: string;
  title: string;
  description: string;
  keyStages: KeyStageId[];
  trophyTitle: string;
}

export interface SubjectItem {
  id: string;
  name: string;
  shortDesc: string;
  keyStages: KeyStageId[];
  accentBg: string;
  accentText: string;
  iconKey: 'maths' | 'biology' | 'chemistry' | 'physics' | 'english' | 'science' | 'history' | 'geography';
  imageUrl?: string;
}

export interface LiveUnitRef {
  id: string;
  name: string;
}

export interface LiveSubjectRecord {
  id: string;
  key: string;
  name: string;
  imageUrl?: string;
  fullImageUrl?: string;
  proxiedImageUrl?: string;
  units: string[];
  unitObjs?: LiveUnitRef[];
}

export interface LiveKeyStageRecord {
  id: string;
  key: string;
  name: string;
  grades: Array<{ id: string; name: string; key: string }>;
}

export interface LiveCurriculumState {
  loaded: boolean;
  source: string;
  fetchedAt?: string;
  subjects: LiveSubjectRecord[];
  keyStages: LiveKeyStageRecord[];
  features: Record<string, { enabled?: boolean; roles?: string[]; plans?: string[] }>;
}

export interface EnglishTextItem {
  slug: string;
  title: string;
  author: string;
  category: 'shakespeare' | 'nineteenth-century' | 'modern' | 'poetry';
  categoryLabel: string;
  summary: string;
  bannerImage?: string;
}

export interface PlannerTask {
  id: string;
  title: string;
  subject: string;
  type: 'Homework' | 'Revision' | 'Exam' | 'Quiz';
  date: string; // YYYY-MM-DD
  time?: string;
  reminder: boolean;
  notes?: string;
  completed: boolean;
}

export interface TopicProgress {
  video: boolean;
  slides: boolean;
  practise: boolean; // Shared stage: completed via App Flashcards OR Website Worksheet
  practiseSource?: 'flashcards' | 'worksheet';
  quiz: boolean;
  quizScore?: number;
}

export interface StudentProfile {
  name: string;
  email: string;
  avatarId: string;
  yearGroup: string;
  keyStage: KeyStageId;
  subjects: string[];
  goals: string[];
  dailyMinutesGoal: number;
  rileyPersonality: RileyPersonalityId;
  appIconTheme: AppIconTheme;
  isPremium: boolean;
  reminders: {
    homework: boolean;
    dailyGoal: boolean;
    exams: boolean;
    revision: boolean;
  };
}

export interface RileyMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  imagePreview?: string;
  keyTakeaway?: string;
  workedExample?: {
    title: string;
    steps: string[];
    result: string;
  };
  practiceQuestion?: {
    prompt: string;
    hint: string;
    expectedAnswer: string;
  };
  followUpPrompts?: string[];
  recommendedTopicIds?: string[];
  quickCheck?: {
    question: string;
    options: Array<{ id: string; label: string }>;
    correctId: string;
    explanation: string;
  };
}

export interface RileyConversation {
  id: string;
  title: string;
  updatedAt: string;
  messages: RileyMessage[];
}

export type DailyRewardType = 'xp' | 'meme' | 'joke' | 'riddle' | 'fact';

export interface DailyRewardItem {
  id: string;
  type: DailyRewardType;
  title: string;
  subtitle: string;
  body: string;
  xpBonus?: number;
}
