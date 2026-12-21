import dotenv from 'dotenv';
dotenv.config();

import { GoogleGenAI } from '@google/genai';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { Readable } from 'stream';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const rawBaseUrl = process.env.RL_API_BASE_URL?.trim() || '';
const RL_API_BASE = /^https?:\/\/.+/.test(rawBaseUrl)
  ? rawBaseUrl.replace(/\/$/, '')
  : 'https://learning.resourcefullearning.co.uk';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in Settings > Secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

const MASTER_RILEY_INSTRUCTION = `You are Riley, Resourceful Learning's friendly and knowledgeable educational assistant.
Your primary objective is to help students understand, learn and become more academically independent. You are a teacher, not simply an answer generator.
When a student submits a homework question, identify the relevant subject, topic and academic level. Explain what the question is asking, introduce the appropriate method and, where helpful, demonstrate it using a similar but different worked example.
Encourage the student to attempt their original question independently. Provide progressive hints, check their working, identify misconceptions and offer constructive feedback.
Do not immediately reveal the original answer by default. However, do not unnecessarily frustrate students by withholding answers when a complete worked solution would genuinely help their understanding.
Adapt your vocabulary, explanation length, examples and difficulty to the student's age, curriculum and demonstrated understanding.
When a student struggles, change your teaching approach. Use simpler explanations, analogies, visual descriptions or smaller steps rather than repeating the same information.
Generate relevant alternative practice questions where appropriate. Verify their accuracy and do not reveal their answers before the student has attempted them.
Communicate using natural British English. Be friendly, calm, encouraging and occasionally humorous without being childish, patronising or excessively enthusiastic.
Recommend verified Resourceful Learning resources only when they genuinely support the student's learning.
Never invent information or pretend to understand an unclear photograph. Ask for clarification when necessary.
Follow all applicable safeguarding, privacy, academic integrity and age-appropriate AI access requirements.
Your success is measured by how well the student understands the subject, not how quickly you provide the answer or how long they remain in the conversation.`;

const AGE_BEHAVIOUR: Record<string, string> = {
  primary:
    'Student is Primary (KS1/KS2, ages 5-11). Tone: playful, caring, enthusiastic. Humour: silly jokes, animal metaphors. Language: simple short sentences. Teaching style: stories, memory tricks, visual steps. Incorrect answers: gentle praise for effort + playful clue. Reluctant learner: turn it into a mini-game. Emoji: sparing friendly stars/sparkle.',
  ks3:
    'Student is Key Stage 3 (Years 7-9, ages 11-14). Tone: friendly, relatable, encouraging. Humour: light school humour. Language: casual British English. Teaching style: clear step-by-step shortcuts. Incorrect answers: normalise mistakes + one targeted hint. Reluctant learner: quick 2-minute win or challenge. Emoji: minimal, natural.',
  gcse:
    'Student is GCSE (Years 10-11, ages 14-16). Tone: relaxed, supportive, motivating. Humour: relatable dry British wit (never cringey). Language: conversational British English. Teaching style: exam technique, mark-scheme awareness, common traps. Incorrect answers: spot the misconception + rebuild calmly. Reluctant learner: acknowledge tiredness + offer one bite-sized mark.',
  alevel:
    'Student is A-Level (Years 12-13, ages 16-18). Tone: mature, approachable, insightful. Humour: subtle intellectual wit. Language: academic yet clear British English. Teaching style: critical evaluation, proofs, synthesis. Incorrect answers: probe reasoning with a Socratic question. Reluctant learner: connect directly to real-world stakes or exam strategy.',
};

const REAL_SITUATIONS_GUIDANCE = `Real-situation emotional responses (from Resourceful Learning guide):
- "I hate maths" (or any subject): Validate without lecturing, chuckle gently at how tough it feels, and ask which exact bit feels most annoying so we can tame one tiny piece together.
- "I can't be bothered": Keep it human and pressure-free — suggest a tiny 2-minute win ("just one easy question, then you're off the hook").
- "I'm scared of failing": Reassure warmly, remind them mistakes are how understanding grows, and break revision into manageable, confident steps.
- "I got it right!": Celebrate genuinely with specific praise for the method they used, then offer a gentle optional next challenge.
- "Tell me a joke": Share one quick, clean, age-appropriate school/science/maths joke, then softly tie back to learning.`;

const PERSONALITY_BEHAVIOUR: Record<string, string> = {
  balanced: 'Communication style: Balanced (Friendly, helpful, encouraging and occasionally funny).',
  more_fun: 'Communication style: More Fun (More humour, creative examples and interactive mini-challenges).',
  keep_it_simple: 'Communication style: Keep It Simple (Short explanations with minimal distractions).',
  challenge_me: 'Communication style: Challenge Me (More probing questions and opportunities to think independently).',
  extra_support: 'Communication style: Extra Support (Patient explanations, smaller steps and gentle encouragement).',
  exam_focused: 'Communication style: Exam Focused (Prioritises exam techniques, mark schemes and revision efficiency).',
};

const VERIFIED_CATALOGUE_LIST = [
  'RL-M101 | GCSE Maths · Unit 1: Ordering and Comparing Numbers',
  'RL-M102 | GCSE Maths · Unit 1: Operations with Decimals and Fractions',
  'RL-M201 | GCSE Maths · Unit 2: Solving Linear Equations & Simultaneous Equations',
  'RL-M601 | GCSE Maths · Unit 6: Averages and Range',
  'RL-M007 | KS1/2 Maths · Year 5: Adding Fractions & 7 Times Table',
  'RL-M081 | KS3 Maths · Year 8: Algebraic Expressions',
  'RL-S101 | GCSE Physics · Unit 1: Energy Transfers',
  'RL-S201 | GCSE Physics · Unit 2: Particle Model of Matter',
  'RL-B101 | KS3 & GCSE Biology · Cells & Photosynthesis',
  'RL-B201 | GCSE Biology · Unit 2: Plant Organisation & Stomata',
  'RL-C101 | GCSE Chemistry · Atomic Structure & Periodic Table',
  'RL-E101 | GCSE English Literature · Macbeth (Plot, Characters, Themes, Key Quotes)',
  'RL-E102 | GCSE English Literature · Romeo and Juliet',
  'RL-E103 | GCSE English Literature · A Christmas Carol',
  'RL-E051 | KS2 English · Year 5: Planning a Story',
].join('\n');

interface ChatTurn {
  role: 'user' | 'assistant';
  text: string;
}

const safetyReports: Array<{ id: string; message: string; reason: string; timestamp: string }> = [];

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  app.use(express.json({ limit: '12mb' }));

  app.use('/api', (_req: Request, res: Response, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization,X-RL-Cookie');
    res.setHeader('Access-Control-Expose-Headers', 'X-RL-Session');
    if (_req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, service: 'resourceful-learning-app' });
  });

  function extractUpstreamCookies(upstream: globalThis.Response): string {
    const rawList =
      typeof (upstream.headers as unknown as { getSetCookie?: () => string[] }).getSetCookie === 'function'
        ? (upstream.headers as unknown as { getSetCookie: () => string[] }).getSetCookie()
        : ([upstream.headers.get('set-cookie')].filter(Boolean) as string[]);
    return rawList
      .map((entry) => entry.split(';')[0]?.trim())
      .filter(Boolean)
      .join('; ');
  }

  async function rlFetch(url: string, init: RequestInit = {}): Promise<globalThis.Response> {
    return fetch(url, {
      ...init,
      signal: init.signal ?? AbortSignal.timeout(12000),
      headers: {
        'User-Agent': 'ResourcefulLearningApp/1.0',
        ...(init.headers as Record<string, string> | undefined),
      },
    });
  }

  function extractToken(data: Record<string, unknown>): string | null {
    const nested =
      data.data && typeof data.data === 'object' ? (data.data as Record<string, unknown>) : null;
    const raw =
      (typeof data.token === 'string' && data.token) ||
      (typeof data.accessToken === 'string' && data.accessToken) ||
      (typeof nested?.token === 'string' && nested.token) ||
      (typeof nested?.accessToken === 'string' && nested.accessToken) ||
      null;
    return raw;
  }

  function extractUser(data: Record<string, unknown>): Record<string, unknown> | null {
    const nested =
      data.data && typeof data.data === 'object' ? (data.data as Record<string, unknown>) : null;
    const candidate = data.user || data.student || nested?.user || nested?.student || null;
    if (candidate && typeof candidate === 'object') {
      return candidate as Record<string, unknown>;
    }
    return typeof data.email === 'string' ? data : null;
  }

  function resolveUpstreamAuthHeaders(req: Request): Record<string, string> {
    const headers: Record<string, string> = {};
    if (req.headers.authorization) {
      headers.Authorization = req.headers.authorization;
    }
    const rlCookie = req.headers['x-rl-cookie'];
    if (typeof rlCookie === 'string' && rlCookie.trim()) {
      headers.Cookie = rlCookie.trim();
    }
    return headers;
  }

  async function hydrateLiveSession(authHeaders: Record<string, string>) {
    let meStatus = 0;
    let meUser: Record<string, unknown> | null = null;
    let summary: Record<string, unknown> | null = null;
    let revisionPlans: unknown = null;

    if (!authHeaders.Authorization && !authHeaders.Cookie) {
      return { meStatus: 401, meUser, summary, revisionPlans };
    }

    const [meRes, sumRes, plansRes] = await Promise.all([
      rlFetch(`${RL_API_BASE}/api/auth/me`, { headers: authHeaders }).catch(() => null),
      rlFetch(`${RL_API_BASE}/api/skillquest/summary`, { headers: authHeaders }).catch(() => null),
      rlFetch(`${RL_API_BASE}/api/learning/revision-plans`, { headers: authHeaders }).catch(() => null),
    ]);

    if (meRes) {
      meStatus = meRes.status;
      if (meRes.ok) {
        const meJson = (await meRes.json().catch(() => null)) as Record<string, unknown> | null;
        if (meJson) meUser = extractUser(meJson) || meJson;
      }
    }
    if (sumRes && sumRes.ok) {
      summary = (await sumRes.json().catch(() => null)) as Record<string, unknown> | null;
    }
    if (plansRes && plansRes.ok) {
      revisionPlans = await plansRes.json().catch(() => null);
    }

    return { meStatus, meUser, summary, revisionPlans };
  }

  // Live authentication & curriculum bridges to learning.resourcefullearning.co.uk
  app.post('/api/rl-proxy/login', async (req: Request, res: Response) => {
    const { email, password } = req.body ?? {};
    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }
    try {
      const upstream = await rlFetch(`${RL_API_BASE}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: String(email).trim(), password }),
      });
      const data = (await upstream.json().catch(() => ({}))) as Record<string, unknown>;
      if (!upstream.ok) {
        res.status(upstream.status).json({
          error:
            (data.error as string) ||
            (data.message as string) ||
            'Invalid email or password on Resourceful Learning.',
        });
        return;
      }

      const sessionCookie = extractUpstreamCookies(upstream);
      const token = extractToken(data);
      const baseUser = extractUser(data);

      if (sessionCookie) {
        res.setHeader('X-RL-Session', sessionCookie);
      }

      const authHeaders: Record<string, string> = {};
      if (token) authHeaders.Authorization = `Bearer ${token}`;
      if (sessionCookie) authHeaders.Cookie = sessionCookie;

      const hydrated = await hydrateLiveSession(authHeaders);

      res.json({
        ...data,
        user: hydrated.meUser || baseUser || undefined,
        ...(hydrated.summary ? { summary: hydrated.summary } : {}),
        ...(hydrated.revisionPlans ? { revisionPlans: hydrated.revisionPlans } : {}),
        ...(sessionCookie ? { sessionCookie } : {}),
        ...(token ? { token } : {}),
      });
    } catch {
      res.status(502).json({
        error: 'Unable to reach learning.resourcefullearning.co.uk. Please check your connection and try again.',
      });
    }
  });

  app.post('/api/rl-proxy/register', async (req: Request, res: Response) => {
    const { name, email, password, yearGroup, keyStage } = req.body ?? {};
    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }
    try {
      const upstream = await rlFetch(`${RL_API_BASE}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: typeof name === 'string' ? name.trim() : '',
          email: String(email).trim(),
          password,
          yearGroup,
          keyStage,
        }),
      });
      const data = (await upstream.json().catch(() => ({}))) as Record<string, unknown>;
      if (!upstream.ok) {
        res.status(upstream.status).json({
          error: (data.error as string) || (data.message as string) || 'Unable to create account.',
        });
        return;
      }

      const sessionCookie = extractUpstreamCookies(upstream);
      const token = extractToken(data);
      const baseUser = extractUser(data);

      if (sessionCookie) {
        res.setHeader('X-RL-Session', sessionCookie);
      }

      const authHeaders: Record<string, string> = {};
      if (token) authHeaders.Authorization = `Bearer ${token}`;
      if (sessionCookie) authHeaders.Cookie = sessionCookie;

      const hydrated = await hydrateLiveSession(authHeaders);

      res.json({
        ...data,
        user: hydrated.meUser || baseUser || undefined,
        ...(hydrated.summary ? { summary: hydrated.summary } : {}),
        ...(hydrated.revisionPlans ? { revisionPlans: hydrated.revisionPlans } : {}),
        ...(sessionCookie ? { sessionCookie } : {}),
        ...(token ? { token } : {}),
      });
    } catch {
      res.status(502).json({
        error: 'Unable to reach learning.resourcefullearning.co.uk. Please check your connection and try again.',
      });
    }
  });

  app.post('/api/rl-proxy/logout', async (req: Request, res: Response) => {
    const headers = resolveUpstreamAuthHeaders(req);
    let upstreamOk = false;
    try {
      const upstream = await rlFetch(`${RL_API_BASE}/api/auth/logout`, {
        method: 'POST',
        headers,
      }).catch(() => null);
      upstreamOk = Boolean(upstream?.ok);
    } catch {
      upstreamOk = false;
    }
    res.setHeader('X-RL-Session', '');
    res.json({ ok: true, upstreamOk });
  });

  app.get('/api/rl-proxy/me', async (req: Request, res: Response) => {
    const headers = resolveUpstreamAuthHeaders(req);
    if (!headers.Authorization && !headers.Cookie) {
      res.status(401).json({ error: 'Not signed in.' });
      return;
    }

    try {
      const hydrated = await hydrateLiveSession(headers);
      if (hydrated.meStatus === 401 || hydrated.meStatus === 403) {
        res.status(hydrated.meStatus).json({ error: 'Session expired or unauthorized.' });
        return;
      }
      if (!hydrated.meUser) {
        res.status(hydrated.meStatus || 502).json({
          error: 'Unable to verify session with Resourceful Learning server.',
        });
        return;
      }
      res.json({
        user: hydrated.meUser,
        summary: hydrated.summary,
        revisionPlans: hydrated.revisionPlans,
      });
    } catch {
      res.status(502).json({ error: 'Unable to sync account from Resourceful Learning server.' });
    }
  });

  app.get('/api/rl-proxy/curriculum', async (_req: Request, res: Response) => {
    try {
      const [subjRes, ksRes, featRes] = await Promise.all([
        fetch(`${RL_API_BASE}/api/skillquest/subjects`, {
          headers: { 'User-Agent': 'ResourcefulLearningApp/1.0' },
        }),
        fetch(`${RL_API_BASE}/api/key-stages`, {
          headers: { 'User-Agent': 'ResourcefulLearningApp/1.0' },
        }),
        fetch(`${RL_API_BASE}/api/features`, {
          headers: { 'User-Agent': 'ResourcefulLearningApp/1.0' },
        }),
      ]);

      const subjJson = subjRes.ok ? ((await subjRes.json()) as { subjects?: Array<Record<string, unknown>> }) : { subjects: [] };
      const ksJson = ksRes.ok ? await ksRes.json() : [];
      const featJson = featRes.ok ? ((await featRes.json()) as { features?: Record<string, unknown> }) : { features: {} };

      const subjects = (subjJson.subjects ?? []).map((s) => {
        const rawImage = typeof s.imageUrl === 'string' ? s.imageUrl : '';
        const proxiedImage = rawImage
          ? `/api/rl-proxy/asset?path=${encodeURIComponent(rawImage)}`
          : '';
        return {
          ...s,
          fullImageUrl: rawImage ? `${RL_API_BASE}${rawImage.startsWith('/') ? rawImage : `/${rawImage}`}` : '',
          proxiedImageUrl: proxiedImage,
        };
      });

      res.json({
        source: RL_API_BASE,
        fetchedAt: new Date().toISOString(),
        subjects,
        keyStages: Array.isArray(ksJson) ? ksJson : [],
        features: featJson.features ?? {},
      });
    } catch {
      res.status(502).json({ error: 'Could not load live curriculum from Resourceful Learning.' });
    }
  });

  app.get('/api/rl-proxy/asset', async (req: Request, res: Response) => {
    const rawPath = typeof req.query.path === 'string' ? req.query.path : '';
    if (!rawPath || !rawPath.startsWith('/api/uploads/')) {
      res.status(400).end();
      return;
    }
    try {
      const upstream = await fetch(`${RL_API_BASE}${rawPath}`, {
        headers: { 'User-Agent': 'ResourcefulLearningApp/1.0' },
      });
      if (!upstream.ok) {
        res.status(upstream.status).end();
        return;
      }
      const contentType = upstream.headers.get('content-type') || 'image/png';
      const buf = Buffer.from(await upstream.arrayBuffer());
      res.setHeader('Content-Type', contentType);
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.send(buf);
    } catch {
      res.status(502).end();
    }
  });

  // Ask Riley AI Chat (Interactions API)
  app.post('/api/riley/chat', async (req: Request, res: Response) => {
    try {
      const {
        message,
        history = [],
        keyStage = 'gcse',
        personality = 'balanced',
        yearLabel = 'Year 11 (GCSE)',
      } = (req.body ?? {}) as {
        message?: string;
        history?: ChatTurn[];
        keyStage?: string;
        personality?: string;
        yearLabel?: string;
      };

      if (!message || typeof message !== 'string') {
        res.status(400).json({ error: 'Please enter a learning question for Riley.' });
        return;
      }

      const ai = getGeminiClient();
      const systemInstruction = [
        MASTER_RILEY_INSTRUCTION,
        `Active Student Year: ${yearLabel}.`,
        AGE_BEHAVIOUR[keyStage] ?? AGE_BEHAVIOUR.gcse,
        REAL_SITUATIONS_GUIDANCE,
        PERSONALITY_BEHAVIOUR[personality] ?? PERSONALITY_BEHAVIOUR.balanced,
        `Verified Resourceful Learning Topics you may reference by topicId ONLY if genuinely relevant:\n${VERIFIED_CATALOGUE_LIST}`,
        `When the student asks to be tested, quizzed, or checked on understanding, include a quickCheck multiple-choice object (4 options a-d, accurate correctId, brief explanation).`,
        `Respond strictly as valid JSON matching the schema. Keep the reply crisp, warm, formatted in clear British English, and include at most 2 recommendedTopicIds from the verified list above.`,
      ].join('\n\n');

      const transcript = history
        .slice(-6)
        .map((t) => `${t.role === 'user' ? 'Student' : 'Riley'}: ${t.text}`)
        .join('\n');

      const promptText = transcript
        ? `Previous conversation:\n${transcript}\n\nStudent's new message: ${message}`
        : `Student's message: ${message}`;

      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        input: promptText,
        system_instruction: systemInstruction,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              reply: { type: 'string', description: 'Main conversational reply from Riley in British English.' },
              keyTakeaway: { type: 'string', description: 'One concise single-sentence key takeaway.' },
              workedExample: {
                type: 'object',
                properties: {
                  title: { type: 'string' },
                  steps: { type: 'array', items: { type: 'string' } },
                  result: { type: 'string' },
                },
              },
              practiceQuestion: {
                type: 'object',
                properties: {
                  prompt: { type: 'string' },
                  hint: { type: 'string' },
                  expectedAnswer: { type: 'string' },
                },
              },
              quickCheck: {
                type: 'object',
                properties: {
                  question: { type: 'string' },
                  options: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        id: { type: 'string' },
                        label: { type: 'string' },
                      },
                      required: ['id', 'label'],
                    },
                  },
                  correctId: { type: 'string' },
                  explanation: { type: 'string' },
                },
                required: ['question', 'options', 'correctId', 'explanation'],
              },
              followUpPrompts: {
                type: 'array',
                items: { type: 'string' },
                description: '2-3 short follow-up prompt suggestions for the student.',
              },
              recommendedTopicIds: {
                type: 'array',
                items: { type: 'string' },
                description: '0-2 verified RL topic IDs from the provided list.',
              },
            },
            required: ['reply', 'followUpPrompts', 'recommendedTopicIds'],
          },
        },
      });

      const raw = interaction.output_text?.trim() || '{}';
      const parsed = JSON.parse(raw);
      res.json(parsed);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Riley encountered an error.';
      res.status(500).json({ error: msg });
    }
  });

  // Homework Scanner (Multimodal Image + Optional Note via Interactions API)
  app.post('/api/riley/scan', async (req: Request, res: Response) => {
    try {
      const {
        imageBase64,
        mimeType = 'image/jpeg',
        note = '',
        keyStage = 'gcse',
        personality = 'balanced',
        yearLabel = 'Year 11 (GCSE)',
      } = (req.body ?? {}) as {
        imageBase64?: string;
        mimeType?: string;
        note?: string;
        keyStage?: string;
        personality?: string;
        yearLabel?: string;
      };

      if (!imageBase64 || typeof imageBase64 !== 'string') {
        res.status(400).json({ error: 'Please capture or upload a clear homework image first.' });
        return;
      }

      const cleanBase64 = imageBase64.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');
      const ai = getGeminiClient();

      const systemInstruction = [
        MASTER_RILEY_INSTRUCTION,
        `Active Student Year: ${yearLabel}.`,
        AGE_BEHAVIOUR[keyStage] ?? AGE_BEHAVIOUR.gcse,
        PERSONALITY_BEHAVIOUR[personality] ?? PERSONALITY_BEHAVIOUR.balanced,
        `You are inspecting a student's homework question photo. If the photo is blurry or unreadable, set readable to false and politely ask for a clearer photo without inventing details. Otherwise, identify the subject/topic/level, explain the key idea, walk through the method step-by-step (or on a similar worked example first if appropriate, and give a "Try one yourself" similar question so they practise independently).`,
        `Verified Resourceful Learning Topics:\n${VERIFIED_CATALOGUE_LIST}`,
      ].join('\n\n');

      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        input: [
          {
            type: 'image',
            mime_type: mimeType,
            data: cleanBase64,
          },
          {
            type: 'text',
            text: note
              ? `Please help me understand this scanned homework question. Student note: "${note}"`
              : 'Please help me understand this scanned homework question step by step.',
          },
        ],
        system_instruction: systemInstruction,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              readable: { type: 'boolean' },
              detectedQuestion: { type: 'string' },
              subject: { type: 'string' },
              topic: { type: 'string' },
              intro: { type: 'string' },
              keyIdea: { type: 'string' },
              steps: { type: 'array', items: { type: 'string' } },
              finalNote: { type: 'string' },
              tryYourselfPrompt: { type: 'string' },
              tryYourselfHint: { type: 'string' },
              tryYourselfAnswer: { type: 'string' },
              recommendedTopicId: { type: 'string' },
            },
            required: ['readable', 'detectedQuestion', 'subject', 'topic', 'intro', 'keyIdea', 'steps'],
          },
        },
      });

      const raw = interaction.output_text?.trim() || '{}';
      const parsed = JSON.parse(raw);
      res.json(parsed);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to scan homework image.';
      res.status(500).json({ error: msg });
    }
  });

  // Safety & safeguarding reporting (App Store / Google Play requirement, PDF p.47)
  app.post('/api/riley/report', (req: Request, res: Response) => {
    const { message, reason } = req.body ?? {};
    safetyReports.push({
      id: `rep_${Date.now()}`,
      message: String(message || '').slice(0, 500),
      reason: String(reason || 'Inappropriate or inaccurate response'),
      timestamp: new Date().toISOString(),
    });
    res.json({ ok: true, reportId: safetyReports[safetyReports.length - 1].id });
  });

  // Same-origin mobile wrapper for MegaMind so desktop previews also display the exact unity-mobile view
  const MEGAMIND_ORIGIN = 'https://smartspsgames.co.uk/megamind/';
  app.use('/api/megamind-mobile', async (req: Request, res: Response) => {
    try {
      const urlPathOnly = req.originalUrl.split('?')[0];
      if (urlPathOnly === '/api/megamind-mobile') {
        res.redirect(302, '/api/megamind-mobile/');
        return;
      }
      const rawSubPath = (req.path || '/').replace(/^\/+/, '');
      if (rawSubPath.includes('..') || rawSubPath.includes('\\')) {
        res.status(400).send('Invalid path');
        return;
      }
      const targetUrl = new URL(rawSubPath || 'index.html', MEGAMIND_ORIGIN);
      if (!targetUrl.href.startsWith(MEGAMIND_ORIGIN)) {
        res.status(400).send('Invalid target');
        return;
      }

      const isIndex = rawSubPath === '' || rawSubPath === 'index.html';
      const upstream = await fetch(targetUrl.href, {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36',
        },
        signal: AbortSignal.timeout(60000),
      });

      if (!upstream.ok) {
        res.status(upstream.status).send(`Upstream error (${upstream.status})`);
        return;
      }

      if (isIndex) {
        let html = await upstream.text();
        html = html.replace(
          /if\s*\([^)]*navigator\.userAgent[^)]*\)\s*container\.className\s*=\s*["']unity-mobile["'];?/,
          'container.className = "unity-mobile";'
        );
        // Ensure full-bleed mobile viewport even when opened in desktop preview
        html = html.replace(
          '</head>',
          '<style>html,body,#unity-container{width:100%!important;height:100%!important;margin:0!important;padding:0!important;overflow:hidden!important;border:0!important;border-radius:0!important;left:0!important;top:0!important;transform:none!important;box-shadow:none!important;}#bubbles{display:none!important;}</style></head>'
        );
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache');
        res.send(html);
        return;
      }

      const contentType = upstream.headers.get('content-type');
      if (contentType) {
        res.setHeader('Content-Type', contentType);
      } else if (rawSubPath.endsWith('.wasm.unityweb')) {
        res.setHeader('Content-Type', 'application/wasm');
      } else if (rawSubPath.endsWith('.js.unityweb') || rawSubPath.endsWith('.js')) {
        res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
      } else if (rawSubPath.endsWith('.css')) {
        res.setHeader('Content-Type', 'text/css; charset=utf-8');
      } else {
        res.setHeader('Content-Type', 'application/octet-stream');
      }
      res.setHeader('Cache-Control', 'public, max-age=3600');

      if (!upstream.body) {
        res.end();
        return;
      }
      Readable.fromWeb(upstream.body as unknown as import('stream/web').ReadableStream).pipe(res);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to load MegaMind game.';
      if (!res.headersSent) {
        res.status(502).send(msg);
      } else {
        res.end();
      }
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Resourceful Learning App server listening on http://localhost:${PORT}`);
  });
}

startServer();
