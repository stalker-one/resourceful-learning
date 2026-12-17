import type { DailyRewardItem, QuizQuestion } from '../types/rl';

export const DAILY_REWARDS_POOL: DailyRewardItem[] = [
  {
    id: 'rew-xp',
    type: 'xp',
    title: 'XP Boost!',
    subtitle: 'You’ve earned 10 XP for your daily streak.',
    body: '+10 XP added straight to your Resourceful Learning level progress.',
    xpBonus: 10,
  },
  {
    id: 'rew-meme',
    type: 'meme',
    title: 'Revision Meme',
    subtitle: 'A little motivation for your studies!',
    body: 'REVISION? CHALLENGE ACCEPTED. Brain: 100% ready for one more 5-minute sprint.',
  },
  {
    id: 'rew-joke',
    type: 'joke',
    title: 'Joke of the Day',
    subtitle: 'A quick smile before you revise!',
    body: 'Why did the student bring a ladder to school?\nBecause they wanted to reach their higher grades!',
  },
  {
    id: 'rew-riddle',
    type: 'riddle',
    title: 'Riddle of the Day',
    subtitle: 'Can you crack today’s brain teaser?',
    body: 'I have keys but no locks, space but no room, and you can enter but not go inside. What am I? (A keyboard!)',
  },
  {
    id: 'rew-fact',
    type: 'fact',
    title: 'Fun Fact',
    subtitle: 'Science brain power!',
    body: 'The human brain can produce enough electricity when awake to power a small lightbulb!',
  },
];

export const DAILY_5_QUESTIONS: QuizQuestion[] = [
  {
    id: 'd5-1',
    type: 'mcq',
    prompt: 'What is the range of these numbers?',
    highlightBox: '4, 7, 9, 11, 15',
    options: [
      { id: 'a', label: '6' },
      { id: 'b', label: '7' },
      { id: 'c', label: '11' },
      { id: 'd', label: '15' },
    ],
    answer: 'c',
    workedSolution: ['Largest = 15', 'Smallest = 4', '15 - 4 = 11'],
    explanation: 'Subtract the smallest value (4) from the largest value (15) to get 11.',
  },
  {
    id: 'd5-2',
    type: 'numeric',
    prompt: 'Solve for x:',
    highlightBox: '2x + 5 = 17',
    answer: '6',
    workedSolution: ['2x = 12', 'x = 6'],
    explanation: 'Subtract 5 from both sides, then divide by 2.',
  },
  {
    id: 'd5-3',
    type: 'mcq',
    prompt: 'Which organelle controls the activities of a cell?',
    options: [
      { id: 'a', label: 'Nucleus' },
      { id: 'b', label: 'Mitochondrion' },
      { id: 'c', label: 'Cell wall' },
      { id: 'd', label: 'Vacuole' },
    ],
    answer: 'a',
    workedSolution: ['The nucleus holds DNA and directs cell activities.'],
    explanation: 'The nucleus contains genetic material and controls the cell.',
  },
  {
    id: 'd5-4',
    type: 'numeric',
    prompt: 'A cell is 0.05 mm long. How many micrometres (µm) is that?',
    highlightBox: '1 mm = 1000 µm',
    answer: '50',
    workedSolution: ['0.05 × 1000 = 50 µm'],
    explanation: 'Multiply millimetres by 1000 to convert to micrometres.',
  },
  {
    id: 'd5-5',
    type: 'mcq',
    prompt: 'In Macbeth, which theme is captured by “Vaulting ambition, which o’erleaps itself”?',
    options: [
      { id: 'a', label: 'Unchecked ambition leading to downfall' },
      { id: 'b', label: 'Loyalty to King Duncan' },
      { id: 'c', label: 'Peaceful succession' },
      { id: 'd', label: 'Comedy and satire' },
    ],
    answer: 'a',
    workedSolution: ['Macbeth compares his ambition to a rider jumping too high and falling.'],
    explanation: 'Shakespeare warns how reckless ambition destroys the protagonist.',
  },
];

export const BUZZ_OFF_WORDS = [
  { word: 'PHOTOSYNTHESIS', clue: 'Process plants use to make glucose from sunlight' },
  { word: 'EQUILIBRIUM', clue: 'State where opposing forces or rates are balanced' },
  { word: 'CONSCIENCE', clue: 'Inner moral sense of right and wrong (Macbeth struggles with it)' },
  { word: 'HYPOTENUSE', clue: 'Longest side of a right-angled triangle' },
  { word: 'MITOCHONDRIA', clue: 'Organelles where aerobic respiration takes place' },
  { word: 'SOLILOQUY', clue: 'Speech where a character speaks thoughts aloud alone on stage' },
  { word: 'DENOMINATOR', clue: 'Bottom number of a fraction' },
  { word: 'EVAPORATION', clue: 'Change of state from liquid to gas below boiling point' },
];

export const WORD_SHIFT_PUZZLES = [
  {
    id: 'ws-1',
    start: 'HEAD',
    target: 'TEAL',
    hint: 'Change 1 letter per step: HEAD → HEAL → HEAT → TEAT → TEAL',
    par: 4,
    validWords: new Set(['HEAD', 'HEAL', 'HEAT', 'TEAT', 'TEAL', 'HELL', 'TELL', 'TALL', 'TAIL', 'HELD', 'HERD', 'READ', 'REAL', 'HEAR', 'BEAR', 'BEAT', 'SEAT', 'SEAL', 'FEEL', 'FEAR', 'LEAD']),
  },
  {
    id: 'ws-2',
    start: 'COLD',
    target: 'WARM',
    hint: 'COLD → CORD → WORD → WORM → WARM',
    par: 4,
    validWords: new Set(['COLD', 'CORD', 'CARD', 'WARD', 'WARM', 'WORD', 'WORM', 'BOLD', 'FOLD', 'GOLD', 'HOLD', 'SOLD', 'TOLD', 'FORM', 'CORM', 'NORM', 'CORE', 'WORE']),
  },
];

export const TROPHY_CATALOGUE = [
  { id: 't-num', title: 'Number Master', subtitle: 'Mastered the Numbers unit', unitId: 'maths-numbers', color: 'from-sky-500 to-blue-600' },
  { id: 't-alg', title: 'Algebra Master', subtitle: 'Mastered the Algebra unit', unitId: 'maths-algebra', color: 'from-violet-500 to-purple-600' },
  { id: 't-eng', title: 'Energy Expert', subtitle: 'Mastered the Energy unit', unitId: 'physics-energy', color: 'from-amber-400 to-orange-500' },
  { id: 't-par', title: 'Particle Pro', subtitle: 'Mastered the Particle Model unit', unitId: 'physics-particles', color: 'from-indigo-500 to-blue-700' },
  { id: 't-chem', title: 'Chemistry Star', subtitle: 'Mastered the Atoms unit', unitId: 'chemistry-atoms', color: 'from-emerald-400 to-green-600' },
  { id: 't-bio', title: 'Biology Champ', subtitle: 'Mastered the Organisation unit', unitId: 'biology-plants', color: 'from-pink-500 to-rose-600' },
];
