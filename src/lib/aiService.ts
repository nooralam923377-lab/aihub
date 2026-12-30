/**
 * Local AI service. Every function here is the single seam between the UI and
 * an AI backend. Chat calls the real multilingual model endpoint; other tools
 * still use the demo engine until their providers are connected.
 */
import type { ChatLanguage } from './chatLanguages';
import { detectLanguage } from './chatLanguages';

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Chat history sent to the real model. The server keeps the last 12 turns.
 */
export interface ChatTurn {
  role: 'user' | 'assistant';
  text: string;
}

// Per-language fallback replies, used only while no AI provider key is active.
const fallbackReplies: Record<string, (t: string) => string> = {
  en: (t) => `You asked about "${t.slice(0, 80)}". This is a demo response — the real AI model activates as soon as a provider key is added. Your languages (Bengali, English, Arabic, Japanese) are fully wired and will work the moment it's live.`,
  bn: (t) => `আপনি জিজ্ঞেস করেছেন: "${t.slice(0, 80)}"। এটি একটি ডেমো উত্তর — প্রোভাইডার কী যোগ হওয়ার সাথে সাথে আসল AI মডেল চালু হয়ে যাবে।`,
  ar: (t) => `سألت عن: "${t.slice(0, 80)}". هذا رد تجريبي — سيتم تنشيط نموذج الذكاء الاصطناعي الحقيقي بمجرد إضافة مفتاح الموفر.`,
  ja: (t) => `「${t.slice(0, 80)}」についてお尋ねですね。これはデモ応答です — プロバイダーキーが追加されると、すぐに本物のAIモデルが有効になります。`,
};

export async function sendChatMessage(
  text: string,
  history: ChatTurn[] = [],
  language: ChatLanguage = 'auto',
): Promise<string> {
  try {
    const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/ai-chat`;
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ messages: [...history, { role: 'user', text }], language }),
    });
    if (!response.ok) {
      throw new Error(`AI request failed (${response.status})`);
    }
    const data = await response.json();
    if (typeof data?.reply !== 'string' || !data.reply.trim()) {
      throw new Error('Unexpected AI response shape');
    }
    return data.reply.trim();
  } catch {
    // Real model not reachable yet (no provider key or network issue).
    const detected = language === 'auto' ? detectLanguage(text) : language;
    const fallback = fallbackReplies[detected] ?? fallbackReplies.en;
    await wait(600 + Math.random() * 600);
    return fallback(text);
  }
}

export async function generateImage(prompt: string): Promise<string> {
  await wait(1200 + Math.random() * 1200);
  const seed = encodeURIComponent(prompt.slice(0, 40)) + Math.floor(Math.random() * 9999);
  return `https://picsum.photos/seed/${encodeURIComponent(seed)}/640/640`;
}

export interface PhotoAdjustment {
  brightness: number;
  contrast: number;
  saturation: number;
  blur: number;
  grayscale: boolean;
  sepia: boolean;
}

export function applyAdjustments(adjustments: PhotoAdjustment): string {
  return [
    `brightness(${adjustments.brightness}%)`,
    `contrast(${adjustments.contrast}%)`,
    `saturate(${adjustments.saturation}%)`,
    adjustments.blur > 0 ? `blur(${adjustments.blur / 10}px)` : '',
    adjustments.grayscale ? 'grayscale(1)' : '',
    adjustments.sepia ? 'sepia(0.5)' : '',
  ]
    .filter(Boolean)
    .join(' ');
}

const writerFormats: Record<string, (t: string) => string> = {
  Blog: (t) => `# ${t}\n\nIntroduction\nEvery great piece starts with a hook. This draft introduces "${t}" with a relatable opening, then builds a three-part argument with examples.\n\nKey points\n- Why "${t}" matters right now\n- Three practical takeaways\n- A closing call to action\n\nConclusion\nWrap with a summary line and an invitation to comment.`,
  Email: (t) => `Subject: ${t}\n\nHi there,\n\nI wanted to reach out regarding ${t.toLowerCase()}. Below is a short, friendly draft you can send as-is or tweak:\n\n- Clear purpose in the first line\n- Two supporting details\n- A simple ask and sign-off\n\nBest regards,\nAI HUB`,
  Story: (t) => `Title: The Day of ${t}\n\nIt began quietly, the way important days often do. A single message arrived, and everything after it unfolded faster than expected...\n\n(Continue the plot with a twist in the middle and a satisfying final beat.)`,
  Caption: (t) => `1. "${t}" — but make it iconic.\n2. POV: you finally understand ${t.toLowerCase()}.\n3. Saving this one for the vision board. #${t.replace(/\s+/g, '')}`,
  Summary: (t) => `Summary of "${t}"\n\n- Core idea stated in one sentence\n- Three supporting bullet points\n- Why it matters and what to do next`,
};

export async function writeContent(format: string, topic: string): Promise<string> {
  await wait(900 + Math.random() * 900);
  const fn = writerFormats[format] ?? writerFormats.Blog;
  return fn(topic || 'your topic');
}

const greetings: Record<string, string> = {
  en: 'Hello! How can I help you today?',
  es: '¡Hola! ¿Cómo puedo ayudarte hoy?',
  fr: 'Bonjour ! Comment puis-je vous aider aujourd’hui ?',
  de: 'Hallo! Wie kann ich Ihnen heute helfen?',
  it: 'Ciao! Come posso aiutarti oggi?',
  pt: 'Olá! Como posso ajudar você hoje?',
  ar: 'مرحبا! كيف يمكنني مساعدتك اليوم؟',
  hi: 'नमस्ते! मैं आज आपकी कैसे मदद कर सकता हूँ?',
  zh: '你好！今天我能帮您什么？',
  ja: 'こんにちは！今日はどのようにお手伝いできますか？',
  ko: '안녕하세요! 오늘 어떻게 도와드릴까요?',
  ru: 'Здравствуйте! Чем я могу вам помочь сегодня?',
  tr: 'Merhaba! Bugün size nasıl yardımcı olabilirim?',
  id: 'Halo! Ada yang bisa saya bantu hari ini?',
  nl: 'Hallo! Hoe kan ik u vandaag helpen?',
};

export const languages = Object.keys(greetings);

export async function translateText(text: string, from: string, to: string): Promise<string> {
  await wait(600 + Math.random() * 600);
  return `[${from.toUpperCase()} → ${to.toUpperCase()}] "${text}"\n\nThis is a simulated translation from the local engine. Connect a real translation provider to see live results for ${to.toUpperCase()} here.`;
}

export async function askPdf(question: string, fileName: string): Promise<string> {
  await wait(800 + Math.random() * 800);
  return `Based on "${fileName}", here is what I found for "${question}":\n\n• The document covers this topic in section 2, where the key arguments are laid out.\n• Supporting figures appear in the tables around pages 4–6.\n• Overall, the document supports a positive but cautious conclusion.\n\n(Simulated extraction — connect a real AI provider for live document Q&A.)`;
}

const voiceReplies = [
  'Sure, I can do that. Anything else?',
  'Done. I have noted that down for you.',
  'Here is what I came up with — let me know if it works.',
  'Got it. I will remember that.',
];

export async function voiceReply(): Promise<string> {
  await wait(700 + Math.random() * 600);
  return pick(voiceReplies);
}

export async function videoEdit(prompt: string): Promise<string> {
  await wait(1000 + Math.random() * 900);
  return `Rendering "${prompt}"…\n\n• Auto-cut at scene changes: enabled\n• Music sync: beat-detected\n• Captions: auto-generated in English\n• Style: cinematic, warm grade\n\n(Simulated render — plug in a real video API to export files.)`;
}
