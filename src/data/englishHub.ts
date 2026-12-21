import type { EnglishTextItem } from '../types/rl';

export interface EnglishTextStudyData {
  contextSubtitle: string;
  essayPrompt: string;
  essayGuide: string;
  plotActs: Array<{ act: string; title: string; summary: string; keyMoment: string }>;
  characters: Array<{
    key: string;
    name: string;
    role: string;
    tagline: string;
    traits: string[];
    conflict: string;
  }>;
  themes: Array<{ key: string; title: string; summary: string; quotes: string[] }>;
  context: Array<{ title: string; detail: string }>;
  quotations: Array<{
    key: string;
    text: string;
    speaker: string;
    ref: string;
    simple: string;
    examUse: string;
    tags: string[];
  }>;
  quiz: Array<{
    id: string;
    prompt: string;
    options: Array<{ id: string; label: string }>;
    answer: string;
    explanation: string;
    keyTakeaway: string;
  }>;
}

export const ENGLISH_TEXTS: EnglishTextItem[] = [
  {
    slug: 'macbeth',
    title: 'Macbeth',
    author: 'William Shakespeare',
    category: 'shakespeare',
    categoryLabel: 'Shakespeare',
    summary: 'Ambition, guilt, fate and the corrupting pull of unchecked power in medieval Scotland.',
    bannerImage: '/src/assets/images/eng_macbeth.png',
  },
  {
    slug: 'romeo-and-juliet',
    title: 'Romeo and Juliet',
    author: 'William Shakespeare',
    category: 'shakespeare',
    categoryLabel: 'Shakespeare',
    summary: 'Love, family feud, fate and youthful impulsiveness in Verona.',
    bannerImage: '/src/assets/images/eng_romeo.png',
  },
  {
    slug: 'the-tempest',
    title: 'The Tempest',
    author: 'William Shakespeare',
    category: 'shakespeare',
    categoryLabel: 'Shakespeare',
    summary: 'Power, colonialism, magic and forgiveness on an enchanted island.',
    bannerImage: '/src/assets/images/eng_tempest.png',
  },
  {
    slug: 'a-christmas-carol',
    title: 'A Christmas Carol',
    author: 'Charles Dickens',
    category: 'nineteenth-century',
    categoryLabel: '19th-Century Novel',
    summary: 'Social responsibility, redemption and Victorian poverty through Scrooge’s transformation.',
    bannerImage: '/src/assets/images/eng_carol.png',
  },
  {
    slug: 'pride-and-prejudice',
    title: 'Pride and Prejudice',
    author: 'Jane Austen',
    category: 'nineteenth-century',
    categoryLabel: '19th-Century Novel',
    summary: 'Class, marriage, first impressions and social expectations in Regency England.',
    bannerImage: '/src/assets/images/eng_pride.png',
  },
  {
    slug: 'an-inspector-calls',
    title: 'An Inspector Calls',
    author: 'J. B. Priestley',
    category: 'modern',
    categoryLabel: 'Modern Text',
    summary: 'Collective responsibility, class hypocrisy and generational change in 1912 Brumley.',
    bannerImage: '/src/assets/images/eng_inspector.png',
  },
  {
    slug: 'power-and-conflict',
    title: 'Power & Conflict Poetry',
    author: 'AQA Anthology',
    category: 'poetry',
    categoryLabel: 'Poetry',
    summary: 'Compare Ozymandias, London, Exposure, Remains and Kamikaze across key themes.',
    bannerImage: '/src/assets/images/eng_macbeth.png',
  },
];

// Authentic Macbeth study data from client/src/features/english-hub/mock/* in resourceful-learning-dev
export const MACBETH_STUDY_DATA: EnglishTextStudyData = {
  contextSubtitle: 'Understand the Jacobean world behind the play',
  essayPrompt: 'How does Shakespeare present ambition in Macbeth?',
  essayGuide:
    'Structure your GCSE essay into 3 clear paragraphs: (1) Awakening ambition via the witches & Lady Macbeth in Act 1, (2) Moral fracture & regicide in Act 2, and (3) Tyrannical paranoia & downfall in Acts 3–5.',
  plotActs: [
    {
      act: 'Act 1',
      title: 'The Prophecy & Temptation',
      summary: 'Three witches greet Macbeth as Thane of Cawdor and future King. Lady Macbeth urges him to murder Duncan.',
      keyMoment: '“Stars, hide your fires; Let not light see my black and deep desires.”',
    },
    {
      act: 'Act 2',
      title: 'The Murder of Duncan',
      summary: 'After seeing a floating dagger, Macbeth kills Duncan and is immediately consumed by blood-stained guilt.',
      keyMoment: '“Will all great Neptune’s ocean wash this blood clean from my hand?”',
    },
    {
      act: 'Act 3',
      title: 'Paranoia & Banquo’s Ghost',
      summary: 'Fearing Banquo’s descendants will inherit the crown, Macbeth orders his murder and hallucinates at the banquet.',
      keyMoment: '“O, full of scorpions is my mind, dear wife!”',
    },
    {
      act: 'Act 4',
      title: 'False Security & Tyranny',
      summary: 'The witches show three apparitions warning Macbeth of Macduff, while Macbeth slaughters Macduff’s family.',
      keyMoment: '“Beware Macduff; Beware the Thane of Fife.”',
    },
    {
      act: 'Act 5',
      title: 'Guilt, Collapse & Downfall',
      summary: 'Lady Macbeth succumbs to sleepwalking guilt and dies; Birnam Wood advances and Macduff kills Macbeth.',
      keyMoment: '“Out, damned spot! out, I say!”',
    },
  ],
  characters: [
    {
      key: 'macbeth',
      name: 'Macbeth',
      role: 'The Tragic Hero',
      tagline: 'From respected warrior to ruthless tyrant.',
      traits: ['Brave', 'Ambitious', 'Guilty', 'Paranoid', 'Ruthless'],
      conflict: 'Macbeth knows murder is morally wrong, yet chooses to pursue the crown anyway.',
    },
    {
      key: 'lady-macbeth',
      name: 'Lady Macbeth',
      role: 'The Driving Force',
      tagline: 'Rejects conscience to seize power, then fractures under guilt.',
      traits: ['Manipulative', 'Decisive', 'Ambitious', 'Tormented'],
      conflict: 'Initially suppresses remorse (“unsex me here”), only to be destroyed by insomnia and guilt in Act 5.',
    },
    {
      key: 'banquo',
      name: 'Banquo',
      role: 'The Loyal Foil',
      tagline: 'Resists temptation and exposes Macbeth’s moral collapse.',
      traits: ['Honourable', 'Sceptical', 'Loyal', 'Courageous'],
      conflict: 'Receives a prophecy too, yet refuses to act dishonourably to force fate.',
    },
    {
      key: 'the-witches',
      name: 'The Witches',
      role: 'Agents of Chaos',
      tagline: 'Speak in equivocation to awaken Macbeth’s latent ambition.',
      traits: ['Supernatural', 'Ambiguous', 'Subversive', 'Manipulative'],
      conflict: 'Blur moral truth (“Fair is foul, and foul is fair”) without physically forcing Macbeth’s hand.',
    },
  ],
  themes: [
    {
      key: 'ambition',
      title: 'Unchecked Ambition',
      summary: 'Shakespeare warns how ambition untethered from morality destroys both ruler and kingdom.',
      quotes: ['“Vaulting ambition, which o’erleaps itself”', '“I have no spur to prick the sides of my intent”'],
    },
    {
      key: 'guilt',
      title: 'Guilt & Conscience',
      summary: 'Blood and sleeplessness symbolise inescapable psychological punishment.',
      quotes: ['“Macbeth does murder sleep”', '“Out, damned spot!”'],
    },
    {
      key: 'supernatural',
      title: 'The Supernatural & Fate',
      summary: 'Jacobean fears of witchcraft collide with Macbeth’s own free will and moral choices.',
      quotes: ['“Fair is foul, and foul is fair”', '“Instruments of darkness tell us truths”'],
    },
  ],
  context: [
    { title: 'King James I & Witchcraft', detail: 'Written in 1606 for King James I, author of Daemonologie, who feared witches and treason.' },
    { title: 'The Divine Right of Kings', detail: 'Killing an anointed king (regicide) was seen as an attack on God’s cosmic order.' },
    { title: 'The Gunpowder Plot (1605)', detail: 'Equivocation and betrayal resonated deeply with audiences shortly after the failed plot.' },
  ],
  quotations: [
    {
      key: 'vaulting-ambition',
      text: 'Vaulting ambition, which o’erleaps itself',
      speaker: 'Macbeth',
      ref: 'Act 1, Scene 7',
      simple: 'Macbeth knows his ambition could push him too far and lead to disaster.',
      examUse: 'Shakespeare’s riding metaphor shows Macbeth knowingly choosing a reckless, self-destructive path.',
      tags: ['Ambition', 'Tragic Hero'],
    },
    {
      key: 'unsex-me-here',
      text: 'Come, you spirits that tend on mortal thoughts, unsex me here',
      speaker: 'Lady Macbeth',
      ref: 'Act 1, Scene 5',
      simple: 'Lady Macbeth asks evil spirits to strip away empathy and make her ruthless.',
      examUse: 'Imperative verbs and supernatural imagery shock Jacobean audiences by subverting gender norms.',
      tags: ['Gender', 'Supernatural'],
    },
    {
      key: 'fair-is-foul',
      text: 'Fair is foul, and foul is fair',
      speaker: 'The Witches',
      ref: 'Act 1, Scene 1',
      simple: 'Nothing in the play is as innocent or clear as it first appears.',
      examUse: 'Chiasmus and paradox establish moral inversion right from the opening scene.',
      tags: ['Appearance vs Reality', 'Supernatural'],
    },
    {
      key: 'dagger',
      text: 'Is this a dagger which I see before me?',
      speaker: 'Macbeth',
      ref: 'Act 2, Scene 1',
      simple: 'Macbeth hallucinates a floating dagger pointing towards Duncan’s chamber.',
      examUse: 'The rhetorical question reveals Macbeth’s fractured psyche torn between loyalty and ambition.',
      tags: ['Guilt', 'Supernatural'],
    },
  ],
  quiz: [
    {
      id: 'mac-q1',
      prompt: 'What is the effect of the witches’ statement, “Fair is foul, and foul is fair”?',
      options: [
        { id: 'a', label: 'It shows their love for nature’s duality.' },
        { id: 'b', label: 'It suggests moral confusion and deceptive appearances.' },
        { id: 'c', label: 'It indicates their desire for peace after chaos.' },
        { id: 'd', label: 'It establishes their magical power.' },
      ],
      answer: 'b',
      explanation: 'This paradox introduces moral ambiguity, suggesting appearances can be deceptive and what seems good may hide evil.',
      keyTakeaway: 'The witches’ paradox establishes a world where good and evil are blurred.',
    },
    {
      id: 'mac-q2',
      prompt: 'Why does Shakespeare use the metaphor “Vaulting ambition, which o’erleaps itself” in Act 1, Scene 7?',
      options: [
        { id: 'a', label: 'To show Macbeth is physically agile in battle.' },
        { id: 'b', label: 'To suggest unchecked ambition overreaches and causes downfall.' },
        { id: 'c', label: 'To praise Duncan’s skill as a horseman.' },
        { id: 'd', label: 'To hint that Banquo plans to betray Duncan.' },
      ],
      answer: 'b',
      explanation: 'Likening ambition to a rider vaulting too high onto a horse highlights Macbeth’s awareness of his fatal flaw.',
      keyTakeaway: 'Macbeth recognises his hamartia before committing regicide, deepening the tragedy.',
    },
    {
      id: 'mac-q3',
      prompt: 'What does Lady Macbeth’s “Out, damned spot!” in Act 5 symbolise?',
      options: [
        { id: 'a', label: 'Her frustration with castle servants.' },
        { id: 'b', label: 'Her permanent, inescapable psychological guilt.' },
        { id: 'c', label: 'A secret code sent to Macduff.' },
        { id: 'd', label: 'Victory over Malcolm’s army.' },
      ],
      answer: 'b',
      explanation: 'The imagined bloodstain echoes Macbeth’s earlier fear that no ocean could wash away their crime.',
      keyTakeaway: 'Blood imagery shifts from bravado in Act 2 to haunting remorse in Act 5.',
    },
  ],
};

export const ENGLISH_STUDY_BY_SLUG: Record<string, EnglishTextStudyData> = {
  macbeth: MACBETH_STUDY_DATA,
  'romeo-and-juliet': {
    contextSubtitle: 'Explore Elizabethan honour, family power and fate',
    essayPrompt: 'How does Shakespeare present conflict and fate in Romeo and Juliet?',
    essayGuide:
      'Build 3 tight paragraphs: (1) The Prologue & street brawl establishing public conflict, (2) Romeo’s impulsive loyalty vs Tybalt in Act 3, and (3) Fate and patriarchy sealing the tragic ending in Act 5.',
    plotActs: [
      {
        act: 'Act 1',
        title: 'The Feud & First Meeting',
        summary: 'A brawl erupts in Verona before Romeo and Juliet fall instantly in love at the Capulet ball.',
        keyMoment: '“Did my heart love till now? forswear it, sight!”',
      },
      {
        act: 'Act 2',
        title: 'The Balcony & Secret Marriage',
        summary: 'Romeo and Juliet pledge devotion regardless of their family names and marry secretly with Friar Laurence.',
        keyMoment: '“What’s in a name? That which we call a rose by any other word would smell as sweet.”',
      },
      {
        act: 'Act 3',
        title: 'Mercutio’s Death & Banishment',
        summary: 'Tybalt kills Mercutio; Romeo retaliates and is banished from Verona, shattering the lovers’ peace.',
        keyMoment: '“A plague o’ both your houses!”',
      },
      {
        act: 'Act 4',
        title: 'The Sleeping Potion Plan',
        summary: 'To avoid marrying Paris, Juliet drinks Friar Laurence’s potion to appear dead.',
        keyMoment: '“Give me, give me! O, tell not me of fear!”',
      },
      {
        act: 'Act 5',
        title: 'Tragic Miscommunication',
        summary: 'Romeo believes Juliet is dead and takes poison; Juliet wakes and takes her own life, ending the feud.',
        keyMoment: '“Thus with a kiss I die.”',
      },
    ],
    characters: [
      {
        key: 'rj-romeo',
        name: 'Romeo Montague',
        role: 'The Impulsive Romantic',
        tagline: 'Shifts from dramatic melancholy to fierce, fatal devotion.',
        traits: ['Passionate', 'Impulsive', 'Loyal', 'Idealistic'],
        conflict: 'Driven by extreme emotions, swinging from peace with Tybalt to blind revenge after Mercutio dies.',
      },
      {
        key: 'rj-juliet',
        name: 'Juliet Capulet',
        role: 'The Independent Heroine',
        tagline: 'Grows rapidly from obedient daughter to courageous decision-maker.',
        traits: ['Intelligent', 'Defiant', 'Loyal', 'Pragmatic'],
        conflict: 'Caught between patriarchal family duty and her secret love for Romeo.',
      },
      {
        key: 'rj-tybalt',
        name: 'Tybalt',
        role: 'The Enforcer of Honour',
        tagline: 'Embodies toxic pride and the destructive cycle of the feud.',
        traits: ['Aggressive', 'Proud', 'Short-tempered'],
        conflict: 'Refuses reconciliation, viewing any Montague presence as an insult requiring violence.',
      },
      {
        key: 'rj-mercutio',
        name: 'Mercutio',
        role: 'The Witty Catalyst',
        tagline: 'Mocks romantic idealism yet dies because of the families’ hatred.',
        traits: ['Witty', 'Cynical', 'Fiercely loyal'],
        conflict: 'His curse exposes how pointless the generational feud truly is.',
      },
    ],
    themes: [
      {
        key: 'rj-fate',
        title: 'Fate vs Free Will',
        summary: 'Shakespeare frames the lovers as “star-cross’d”, though impulsive choices also drive the tragedy.',
        quotes: ['“A pair of star-cross’d lovers take their life”', '“I defy you, stars!”'],
      },
      {
        key: 'rj-love',
        title: 'Love & Conflict',
        summary: 'Bright celestial love imagery constantly collides with darkness, violence and death.',
        quotes: ['“It is the east, and Juliet is the sun”', '“My only love sprung from my only hate!”'],
      },
      {
        key: 'rj-patriarchy',
        title: 'Family Honour & Patriarchy',
        summary: 'Lord Capulet expects total obedience, showing how social control harms young people.',
        quotes: ['“Hang thee, young baggage! Disobedient wretch!”'],
      },
    ],
    context: [
      { title: 'Elizabethan Patriarchy', detail: 'Fathers legally controlled daughters’ marriages, often for wealth and family status.' },
      { title: 'Astrology & Fate', detail: 'Elizabethan audiences believed stars and destiny heavily shaped human lives.' },
      { title: 'Courtly Love & Honour', detail: 'Duelling and reputation were prized among young men, driving impulsive violence.' },
    ],
    quotations: [
      {
        key: 'rj-q-star',
        text: 'A pair of star-cross’d lovers take their life',
        speaker: 'Chorus',
        ref: 'Prologue',
        simple: 'Fate and the stars are aligned against Romeo and Juliet from the very start.',
        examUse: 'Creates dramatic irony throughout the play so the audience watches every choice with dread.',
        tags: ['Fate', 'Tragedy'],
      },
      {
        key: 'rj-q-sun',
        text: 'It is the east, and Juliet is the sun',
        speaker: 'Romeo',
        ref: 'Act 2, Scene 2',
        simple: 'Romeo sees Juliet as the light and centre of his world.',
        examUse: 'Light/solar metaphor elevates Juliet above earthly hatred and darkness.',
        tags: ['Love', 'Imagery'],
      },
      {
        key: 'rj-q-plague',
        text: 'A plague o’ both your houses!',
        speaker: 'Mercutio',
        ref: 'Act 3, Scene 1',
        simple: 'Mercutio curses both the Montagues and Capulets for his meaningless death.',
        examUse: 'Triple repetition emphasises the play’s turning point from comedy to tragedy.',
        tags: ['Conflict', 'Turning Point'],
      },
    ],
    quiz: [
      {
        id: 'rj-q1',
        prompt: 'What does “A pair of star-cross’d lovers” establish in the Prologue?',
        options: [
          { id: 'a', label: 'They will live happily after leaving Verona.' },
          { id: 'b', label: 'Their romance is doomed by fate from the beginning.' },
          { id: 'c', label: 'Both families secretly support the marriage.' },
          { id: 'd', label: 'Romeo plans to become an astronomer.' },
        ],
        answer: 'b',
        explanation: '“Star-cross’d” literally means thwarted by the stars, foreshadowing tragedy and creating dramatic irony.',
        keyTakeaway: 'Knowing the ending early forces audiences to question who—or what—is truly to blame.',
      },
      {
        id: 'rj-q2',
        prompt: 'Why is Mercutio’s curse “A plague o’ both your houses!” a turning point?',
        options: [
          { id: 'a', label: 'It ends the feud immediately.' },
          { id: 'b', label: 'It blames both families equally and shifts the play firmly into tragedy.' },
          { id: 'c', label: 'It shows Mercutio secretly sided with Tybalt.' },
          { id: 'd', label: 'It warns Verona about a real storm.' },
        ],
        answer: 'b',
        explanation: 'An outsider to the feud dies because of it, triggering Romeo’s revenge and banishment.',
        keyTakeaway: 'Act 3, Scene 1 marks the irreversible escalation of conflict.',
      },
    ],
  },
  'the-tempest': {
    contextSubtitle: 'Understand Jacobean exploration, magic and authority',
    essayPrompt: 'How does Shakespeare explore power and control in The Tempest?',
    essayGuide:
      'Compare Prospero’s use of magic and language (Acts 1–2), Caliban and Ariel’s differing servitude (Act 3), and Prospero’s shift from vengeance to forgiveness (Act 5).',
    plotActs: [
      {
        act: 'Act 1',
        title: 'The Storm & Backstory',
        summary: 'Prospero conjures a tempest to shipwreck his usurping brother Antonio and King Alonso on the island.',
        keyMoment: '“Hell is empty and all the devils are here.”',
      },
      {
        act: 'Act 2',
        title: 'Plots on the Island',
        summary: 'Antonio plots to murder Alonso while Caliban meets Stephano and Trinculo.',
        keyMoment: '“Misery acquaints a man with strange bedfellows.”',
      },
      {
        act: 'Act 3',
        title: 'Love & Rebellion',
        summary: 'Miranda and Ferdinand fall in love; Ariel terrifies the guilty nobles with a disappearing banquet.',
        keyMoment: '“Be not afeard; the isle is full of noises.”',
      },
      {
        act: 'Act 4',
        title: 'The Masque & Ambush',
        summary: 'Prospero blesses Miranda’s betrothal and foils Caliban’s clumsy plot with spirit hounds.',
        keyMoment: '“We are such stuff as dreams are made on.”',
      },
      {
        act: 'Act 5',
        title: 'Forgiveness & Freedom',
        summary: 'Prospero chooses mercy over revenge, breaks his staff, reconciles with his enemies and frees Ariel.',
        keyMoment: '“The rarer action is in virtue than in vengeance.”',
      },
    ],
    characters: [
      {
        key: 'tt-prospero',
        name: 'Prospero',
        role: 'The Magician & Duke',
        tagline: 'Controls the island with knowledge and magic before learning mercy.',
        traits: ['Commanding', 'Scholarly', 'Resentful', 'Forgiving'],
        conflict: 'Must choose between punishing those who betrayed him and relinquishing absolute control.',
      },
      {
        key: 'tt-caliban',
        name: 'Caliban',
        role: 'The Dispossessed Native',
        tagline: 'Complex figure of resistance, poetic beauty and bitterness.',
        traits: ['Defiant', 'Poetic', 'Vengeful', 'Vulnerable'],
        conflict: 'Claims rightful ownership of the island while enslaved by Prospero’s magic.',
      },
      {
        key: 'tt-ariel',
        name: 'Ariel',
        role: 'The Air Spirit',
        tagline: 'Obediently executes Prospero’s plans while longing for liberty.',
        traits: ['Agile', 'Loyal', 'Compassionate'],
        conflict: 'Bound to serve Prospero in exchange for eventual freedom.',
      },
    ],
    themes: [
      {
        key: 'tt-power',
        title: 'Power & Colonialism',
        summary: 'Explores who holds authority over land, language and other people.',
        quotes: ['“This island’s mine, by Sycorax my mother”'],
      },
      {
        key: 'tt-forgiveness',
        title: 'Forgiveness & Redemption',
        summary: 'Mercy triumphs over revenge when Prospero restores peace to Milan and frees Ariel.',
        quotes: ['“The rarer action is in virtue than in vengeance.”'],
      },
    ],
    context: [
      { title: 'Age of Exploration', detail: 'Early 1600s voyages to the Americas inspired debates about colonisation and “new worlds”.' },
      { title: 'Renaissance Magic', detail: 'Prospero’s “white magic” reflects humanist fascination with science, books and control over nature.' },
    ],
    quotations: [
      {
        key: 'tt-q-profit',
        text: 'You taught me language; and my profit on’t is, I know how to curse',
        speaker: 'Caliban',
        ref: 'Act 1, Scene 2',
        simple: 'Caliban turns the oppressor’s language into his only weapon of resistance.',
        examUse: 'Highlights the lasting psychological and cultural tension of colonisation.',
        tags: ['Power', 'Language'],
      },
      {
        key: 'tt-q-rarer',
        text: 'The rarer action is in virtue than in vengeance',
        speaker: 'Prospero',
        ref: 'Act 5, Scene 1',
        simple: 'Forgiving enemies takes greater moral strength than punishing them.',
        examUse: 'Marks Prospero’s climax of personal growth and Shakespeare’s humanist message.',
        tags: ['Mercy', 'Redemption'],
      },
    ],
    quiz: [
      {
        id: 'tt-q1',
        prompt: 'What does Caliban mean by “my profit on’t is, I know how to curse”?',
        options: [
          { id: 'a', label: 'He enjoys studying grammar for fun.' },
          { id: 'b', label: 'He rejects being controlled and uses language to resist Prospero.' },
          { id: 'c', label: 'He wants to leave the island with Antonio.' },
          { id: 'd', label: 'He has forgotten how to speak.' },
        ],
        answer: 'b',
        explanation: 'Caliban subverts Prospero’s “civilising” gift to express anger at losing his freedom and island.',
        keyTakeaway: 'Language operates as both a tool of control and a tool of defiance.',
      },
    ],
  },
  'a-christmas-carol': {
    contextSubtitle: 'Understand Victorian poverty, charity and Dickens’ social message',
    essayPrompt: 'How does Dickens present Scrooge’s transformation in A Christmas Carol?',
    essayGuide:
      'Trace the arc from Stave 1 (isolated, cold miser), through Staves 2–4 (empathy sparked by memory, the Cratchits, and fear of dying unloved), to Stave 5 (joyful rebirth and social responsibility).',
    plotActs: [
      {
        act: 'Stave 1',
        title: 'Marley’s Ghost',
        summary: 'Miserly Scrooge rejects charity and Christmas before Marley’s chained ghost warns him three spirits will visit.',
        keyMoment: '“Are there no prisons? … And the Union workhouses?”',
      },
      {
        act: 'Stave 2',
        title: 'Christmas Past',
        summary: 'Scrooge relives his lonely childhood, joyful apprenticeship with Fezziwig and losing Belle to greed.',
        keyMoment: '“A solitary child, neglected by his friends.”',
      },
      {
        act: 'Stave 3',
        title: 'Christmas Present',
        summary: 'Scrooge sees the Cratchits’ warmth despite poverty and meets the allegorical children Ignorance and Want.',
        keyMoment: '“This boy is Ignorance. This girl is Want. Beware them both.”',
      },
      {
        act: 'Stave 4',
        title: 'Christmas Yet to Come',
        summary: 'Scrooge witnesses callous reactions to his lonely death and the Cratchits mourning Tiny Tim.',
        keyMoment: '“I will honour Christmas in my heart, and try to keep it all the year.”',
      },
      {
        act: 'Stave 5',
        title: 'Redemption & Generosity',
        summary: 'Awakening on Christmas Day, Scrooge donates generously, raises Bob’s wages and becomes a second father to Tiny Tim.',
        keyMoment: '“I am as light as a feather, I am as happy as an angel!”',
      },
    ],
    characters: [
      {
        key: 'acc-scrooge',
        name: 'Ebenezer Scrooge',
        role: 'The Transformed Miser',
        tagline: 'Shifts from “covetous old sinner” to champion of kindness.',
        traits: ['Cold', 'Greedy', 'Isolated', 'Remorseful', 'Generous'],
        conflict: 'Represents wealthy Victorian indifference until empathy cracks his hard exterior.',
      },
      {
        key: 'acc-cratchit',
        name: 'Bob Cratchit',
        role: 'The Humble Clerk',
        tagline: 'Shows dignity, gratitude and family love despite crushing poverty.',
        traits: ['Loyal', 'Hardworking', 'Compassionate', 'Patient'],
        conflict: 'Underpaid and powerless under Scrooge, yet morally richer than his employer.',
      },
      {
        key: 'acc-marley',
        name: 'Jacob Marley',
        role: 'The Warning Spirit',
        tagline: 'Wears chains forged by greed and indifference.',
        traits: ['Regretful', 'Haunted', 'Urgent'],
        conflict: 'Realises too late that “Mankind was my business”.',
      },
    ],
    themes: [
      {
        key: 'acc-social',
        title: 'Social Responsibility & Poverty',
        summary: 'Dickens criticises the Poor Law and urges the wealthy to support the vulnerable.',
        quotes: ['“Mankind was my business!”', '“If they would rather die, they had better do it, and decrease the surplus population.”'],
      },
      {
        key: 'acc-redemption',
        title: 'Redemption & Change',
        summary: 'Anyone—even the coldest miser—can choose empathy and transformation.',
        quotes: ['“Solitary as an oyster”', '“I am as light as a feather”'],
      },
    ],
    context: [
      { title: '1834 Poor Law & Workhouses', detail: 'Harsh workhouses punished poverty rather than fixing its causes; Dickens exposed this injustice.' },
      { title: 'Victorian Inequality', detail: 'Industrialisation enriched factory owners while working-class families faced squalor and child labour.' },
    ],
    quotations: [
      {
        key: 'acc-q-oyster',
        text: 'Hard and sharp as flint … solitary as an oyster',
        speaker: 'Narrator',
        ref: 'Stave 1',
        simple: 'Scrooge is emotionally closed off, yet something good (a pearl) still lies inside.',
        examUse: 'The oyster simile cleverly foreshadows Scrooge’s hidden capacity for redemption.',
        tags: ['Redemption', 'Characterisation'],
      },
      {
        key: 'acc-q-mankind',
        text: 'Mankind was my business!',
        speaker: 'Marley’s Ghost',
        ref: 'Stave 1',
        simple: 'Caring for other human beings matters far more than making money.',
        examUse: 'Exclamative repetition delivers Dickens’ core moral thesis directly to wealthy readers.',
        tags: ['Social Responsibility', 'Greed'],
      },
    ],
    quiz: [
      {
        id: 'acc-q1',
        prompt: 'What does Dickens imply by comparing Scrooge to “an oyster” in Stave 1?',
        options: [
          { id: 'a', label: 'He dislikes seafood dinners.' },
          { id: 'b', label: 'He has a hard exterior hiding the potential for good inside.' },
          { id: 'c', label: 'He plans to move to the coast.' },
          { id: 'd', label: 'He is completely incapable of change.' },
        ],
        answer: 'b',
        explanation: 'An oyster is sealed tightly in a hard shell but can hold a pearl—foreshadowing Scrooge’s moral renewal.',
        keyTakeaway: 'Even Dickens’ bleakest opening description plants hope for redemption.',
      },
    ],
  },
  'pride-and-prejudice': {
    contextSubtitle: 'Understand Regency class, inheritance laws and marriage',
    essayPrompt: 'How does Austen present pride, prejudice and social class in Pride and Prejudice?',
    essayGuide:
      'Discuss how first impressions deceive both Elizabeth and Darcy (Vol. 1), how Darcy’s letter exposes class prejudice (Vol. 2), and how genuine self-knowledge enables an equal marriage (Vol. 3).',
    plotActs: [
      {
        act: 'Volume 1',
        title: 'First Impressions',
        summary: 'Darcy snubs Elizabeth at the Meryton ball while Wickham charms her with lies about Darcy.',
        keyMoment: '“She is tolerable; but not handsome enough to tempt me.”',
      },
      {
        act: 'Volume 2',
        title: 'The Failed Proposal & Letter',
        summary: 'Darcy proposes arrogantly; Elizabeth refuses, then reads his honest letter revealing Wickham’s true nature.',
        keyMoment: '“Till this moment, I never knew myself.”',
      },
      {
        act: 'Volume 3',
        title: 'Growth & True Understanding',
        summary: 'Darcy quietly saves Lydia from ruin; both lovers overcome pride and prejudice to marry as equals.',
        keyMoment: '“You have bewitched me, body and soul.” (Austen’s themes of mutual respect)',
      },
    ],
    characters: [
      {
        key: 'pp-elizabeth',
        name: 'Elizabeth Bennet',
        role: 'The Sharp-Witted Protagonist',
        tagline: 'Values integrity over status, yet must learn to question her own judgement.',
        traits: ['Witty', 'Independent', 'Prejudiced', 'Self-aware'],
        conflict: 'Refuses to marry merely for money while confronting her hasty bias against Darcy.',
      },
      {
        key: 'pp-darcy',
        name: 'Fitzwilliam Darcy',
        role: 'The Reserved Aristocrat',
        tagline: 'Learns humility and kindness through Elizabeth’s honesty.',
        traits: ['Principled', 'Reserved', 'Proud', 'Generous'],
        conflict: 'Struggles between deep class pride and genuine respect for Elizabeth.',
      },
    ],
    themes: [
      {
        key: 'pp-class',
        title: 'Class & Marriage',
        summary: 'Austen satirises marriage as an economic transaction in Regency England.',
        quotes: ['“It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife.”'],
      },
      {
        key: 'pp-pride',
        title: 'Pride & Prejudice',
        summary: 'Both protagonists must shed flawed judgements to see truth clearly.',
        quotes: ['“Till this moment, I never knew myself.”'],
      },
    ],
    context: [
      { title: 'Entailment & Women’s Property', detail: 'The Bennet estate passes to a male cousin, pressuring the sisters to marry for financial security.' },
      { title: 'Regency Etiquette', detail: 'Strict social rules governed dancing, letters and who could speak to whom across class divides.' },
    ],
    quotations: [
      {
        key: 'pp-q-opening',
        text: 'It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife',
        speaker: 'Narrator',
        ref: 'Chapter 1',
        simple: 'Wealthy single men are immediately targeted by families seeking secure marriages.',
        examUse: 'Sharp ironic satire exposes Regency society’s obsession with wealth over genuine love.',
        tags: ['Satire', 'Marriage'],
      },
      {
        key: 'pp-q-knew',
        text: 'Till this moment, I never knew myself',
        speaker: 'Elizabeth Bennet',
        ref: 'Chapter 36',
        simple: 'Elizabeth admits her own prejudice blinded her to the truth.',
        examUse: 'Pivotal anagnorisis (moment of realisation) driving her personal growth.',
        tags: ['Prejudice', 'Growth'],
      },
    ],
    quiz: [
      {
        id: 'pp-q1',
        prompt: 'What literary device dominates the opening line “It is a truth universally acknowledged…”?',
        options: [
          { id: 'a', label: 'Irony and social satire' },
          { id: 'b', label: 'Supernatural foreshadowing' },
          { id: 'c', label: 'Onomatopoeia' },
          { id: 'd', label: 'Tragic monologue' },
        ],
        answer: 'a',
        explanation: 'Austen mocks families who project their own financial anxieties onto wealthy bachelors as “universal truth”.',
        keyTakeaway: 'Tone and irony immediately define Austen’s critique of Regency marriage markets.',
      },
    ],
  },
  'an-inspector-calls': {
    contextSubtitle: 'Understand 1912 capitalism vs 1945 post-war socialism',
    essayPrompt: 'How does Priestley present responsibility in An Inspector Calls?',
    essayGuide:
      'Contrast Arthur Birling’s 1912 capitalist complacency with Inspector Goole’s moral interrogation, then compare the generational divide between the younger (Sheila/Eric) and older Birlings.',
    plotActs: [
      {
        act: 'Act 1',
        title: 'Celebration Interrupted',
        summary: 'Arthur Birling boasts about “unsinkable” ships and selfishness before Inspector Goole reveals Eva Smith’s death.',
        keyMoment: '“The Titanic — unsinkable, absolutely unsinkable.”',
      },
      {
        act: 'Act 2',
        title: 'Gerald & Mrs Birling Exposed',
        summary: 'Gerald’s affair and Sybil Birling’s cold charity rejection expose upper-class hypocrisy.',
        keyMoment: '“Go and look for the father of the child. It’s his responsibility.”',
      },
      {
        act: 'Act 3',
        title: 'Eric, Final Speech & Phone Call',
        summary: 'Eric confesses; the Inspector warns of “fire and blood and anguish”. A final phone call confirms a real inspector is coming.',
        keyMoment: '“We are members of one body. We are responsible for each other.”',
      },
    ],
    characters: [
      {
        key: 'aic-inspector',
        name: 'Inspector Goole',
        role: 'Priestley’s Moral Mouthpiece',
        tagline: 'Exposes hidden guilt and demands collective care.',
        traits: ['Authoritative', 'Calm', 'Omniscient', 'Compassionate'],
        conflict: 'Directly dismantles Birling’s capitalist individualism.',
      },
      {
        key: 'aic-sheila',
        name: 'Sheila Birling',
        role: 'Voice of the Younger Generation',
        tagline: 'Admits guilt quickly and refuses to go back to denial.',
        traits: ['Honest', 'Empathetic', 'Assertive', 'Mature'],
        conflict: 'Clashes with her parents’ obsession with reputation over conscience.',
      },
      {
        key: 'aic-arthur',
        name: 'Arthur Birling',
        role: 'Capitalist Individualist',
        tagline: 'Stubbornly protects status and profits.',
        traits: ['Pomposity', 'Stubborn', 'Greedy', 'Blind'],
        conflict: 'Refuses to learn even after witnessing the cost of his actions.',
      },
    ],
    themes: [
      {
        key: 'aic-responsibility',
        title: 'Collective Responsibility',
        summary: 'Every action ripples through society; ignoring others leads to disaster.',
        quotes: ['“We are members of one body. We are responsible for each other.”'],
      },
      {
        key: 'aic-generation',
        title: 'Generational Divide',
        summary: 'Younger characters offer hope for post-war social change.',
        quotes: ['“We really must stop these silly pretences!”'],
      },
    ],
    context: [
      { title: 'Set in 1912, Written in 1945', detail: 'Audiences knew two World Wars and the Titanic disaster had shattered 1912 arrogance.' },
      { title: 'Birth of the Welfare State', detail: 'Priestley promoted socialist cooperation right before the 1945 Labour victory and NHS.' },
    ],
    quotations: [
      {
        key: 'aic-q-body',
        text: 'We are members of one body. We are responsible for each other',
        speaker: 'Inspector Goole',
        ref: 'Act 3',
        simple: 'Society works like one shared human body — hurting one hurts everyone.',
        examUse: 'Inclusive pronouns (“we”) and biblical imagery reinforce Priestley’s socialist message.',
        tags: ['Responsibility', 'Socialism'],
      },
      {
        key: 'aic-q-fire',
        text: 'They will be taught it in fire and blood and anguish',
        speaker: 'Inspector Goole',
        ref: 'Act 3',
        simple: 'If society refuses compassion, wars and suffering will force the lesson.',
        examUse: 'Rule of three with dramatic irony pointing directly to WWI and WWII.',
        tags: ['Warning', 'Context'],
      },
    ],
    quiz: [
      {
        id: 'aic-q1',
        prompt: 'Why did Priestley set the play in 1912 when writing for a 1945 audience?',
        options: [
          { id: 'a', label: 'To create dramatic irony showing Arthur Birling’s predictions are completely wrong.' },
          { id: 'b', label: 'Because telephones were invented in 1944.' },
          { id: 'c', label: 'To avoid mentioning social class.' },
          { id: 'd', label: 'To praise Edwardian factory owners.' },
        ],
        answer: 'a',
        explanation: '1945 audiences knew the Titanic sank and wars followed, discrediting Birling’s capitalist confidence.',
        keyTakeaway: 'Setting a 1945 message in 1912 makes the Inspector’s warning undeniably urgent.',
      },
    ],
  },
  'power-and-conflict': {
    contextSubtitle: 'Compare anthology poems on power, memory, war and nature',
    essayPrompt: 'Compare how poets present the fragility of power in Ozymandias and London.',
    essayGuide:
      'Use integrated comparisons: structure (irregular sonnet vs strict quatrains), imagery of decay vs oppression, and poet intent (Shelley vs Blake challenging tyrannical authority).',
    plotActs: [
      {
        act: 'Poem 1',
        title: 'Ozymandias (Percy Bysshe Shelley)',
        summary: 'A shattered statue in the desert proves even mighty empires crumble before time and nature.',
        keyMoment: '“Look on my Works, ye Mighty, and despair!”',
      },
      {
        act: 'Poem 2',
        title: 'London (William Blake)',
        summary: 'Blake exposes institutional oppression trapping citizens inside poverty and “mind-forg’d manacles”.',
        keyMoment: '“The mind-forg’d manacles I hear.”',
      },
      {
        act: 'Poem 3',
        title: 'Exposure (Wilfred Owen)',
        summary: 'Soldiers face brutal winter weather as the true enemy while waiting endlessly in trenches.',
        keyMoment: '“Our brains ache, in the merciless iced east winds that knive us…”',
      },
      {
        act: 'Poem 4',
        title: 'Remains (Simon Armitage)',
        summary: 'A modern soldier cannot escape PTSD and haunting guilt after a split-second shooting.',
        keyMoment: '“His bloody life in my bloody hands.”',
      },
      {
        act: 'Poem 5',
        title: 'Kamikaze (Beatrice Garland)',
        summary: 'A Japanese pilot turns back to choose life and family, facing lifelong social exile.',
        keyMoment: '“He must have wondered which had been the better way to die.”',
      },
    ],
    characters: [
      {
        key: 'pc-shelley',
        name: 'Ozymandias / Shelley',
        role: 'Tyrant vs Time',
        tagline: 'Arrogance fades while art and nature endure.',
        traits: ['Hubris', 'Tyranny', 'Decay'],
        conflict: 'Human ambition shattered by vast, indifferent desert sands.',
      },
      {
        key: 'pc-armitage',
        name: 'Speaker of Remains',
        role: 'Haunted Soldier',
        tagline: 'Modern conflict leaves invisible psychological scars.',
        traits: ['Guilt', 'Trauma', 'Helplessness'],
        conflict: 'Memory refuses to stay buried long after leaving active duty.',
      },
    ],
    themes: [
      {
        key: 'pc-power',
        title: 'Power of Humans vs Nature',
        summary: 'Nature outlasts statues, armies and rulers in Ozymandias and Exposure.',
        quotes: ['“Nothing beside remains”', '“But nothing happens.”'],
      },
      {
        key: 'pc-conflict',
        title: 'Effects of Conflict & Memory',
        summary: 'Guilt, trauma and exile endure far beyond the battlefield.',
        quotes: ['“His bloody life in my bloody hands.”'],
      },
    ],
    context: [
      { title: 'Romantic Movement', detail: 'Shelley and Blake opposed unchecked authority, monarchy and industrial exploitation.' },
      { title: 'WWI & Modern Conflict', detail: 'Owen exposed trench misery directly; Armitage highlights modern veteran PTSD.' },
    ],
    quotations: [
      {
        key: 'pc-q-ozy',
        text: 'Nothing beside remains. Round the decay of that colossal Wreck',
        speaker: 'Ozymandias',
        ref: 'Percy Bysshe Shelley',
        simple: 'All the king’s power and empire vanished into empty desert.',
        examUse: 'Caesura forces a stark pause emphasising total erasure of human pride.',
        tags: ['Power', 'Time'],
      },
      {
        key: 'pc-q-manacles',
        text: 'The mind-forg’d manacles I hear',
        speaker: 'London',
        ref: 'William Blake',
        simple: 'People are mentally trapped by fear, poverty and oppressive institutions.',
        examUse: 'Metaphor shows oppression is psychological as well as physical.',
        tags: ['Oppression', 'Power'],
      },
    ],
    quiz: [
      {
        id: 'pc-q1',
        prompt: 'What does the metaphor “mind-forg’d manacles” in Blake’s London suggest?',
        options: [
          { id: 'a', label: 'Prisoners are building stronger iron chains.' },
          { id: 'b', label: 'Citizens are trapped mentally by oppressive beliefs, fear and social control.' },
          { id: 'c', label: 'Blacksmiths work overnight in factories.' },
          { id: 'd', label: 'The narrator enjoys walking beside the Thames.' },
        ],
        answer: 'b',
        explanation: 'Blake shows power controlling how people think and feel powerless to rebel.',
        keyTakeaway: 'Compare psychological control in London with temporary pride in Ozymandias.',
      },
    ],
  },
};

export function getEnglishStudyData(slug: string): EnglishTextStudyData {
  return ENGLISH_STUDY_BY_SLUG[slug] || MACBETH_STUDY_DATA;
}
