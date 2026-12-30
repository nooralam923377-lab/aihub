// AI HUB multilingual chat endpoint.
// Provider priority: Groq (key stored in the provider_keys table), then
// OPENAI_API_KEY / GEMINI_API_KEY env secrets. Returns 503 with
// { error: "no_provider" } when nothing is configured, so the frontend can
// fall back to its demo engine.
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

import { createClient } from 'npm:@supabase/supabase-js@2.57.4';

interface ChatTurn {
  role: 'user' | 'assistant';
  text: string;
}

type LanguageChoice = 'auto' | 'bn' | 'en' | 'ar' | 'ja';

const languageNames: Record<Exclude<LanguageChoice, 'auto'>, string> = {
  bn: 'Bengali (Bangla)',
  en: 'English',
  ar: 'Arabic (UAE / Dubai dialect)',
  ja: 'Japanese',
};

function systemPrompt(choice: LanguageChoice): string {
  const base =
    `You are AI HUB, a friendly, capable AI assistant inside a mobile super app. ` +
    `Detect the language of the user's latest message and reply in that same language, ` +
    `matching their formality level. Keep replies helpful, warm and concise (use short ` +
    `paragraphs or bullet points). Language guidance:\n` +
    `- Bengali: write natural, modern Bangla as used in Bangladesh and West Bengal; ` +
    `keep technical terms in their commonly used form.\n` +
    `- Arabic: use Gulf Arabic conventions suitable for the UAE / Dubai; Modern Standard ` +
    `Arabic is fine when the user writes in MSA.\n` +
    `- Japanese: use natural Japanese with appropriate politeness (です/ます style by default).\n` +
    `- English: clear, friendly English.\n` +
    `The user may mix languages; follow the dominant language of their message.`;
  if (choice === 'auto') return base;
  return `${base}\nThe user has manually selected ${languageNames[choice]} as the response language. Reply ONLY in ${languageNames[choice]} regardless of the message language.`;
}

async function callGroq(
  apiKey: string,
  system: string,
  turns: ChatTurn[],
): Promise<string> {
  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'system', content: system }, ...turns],
      max_tokens: 900,
      temperature: 0.7,
    }),
  });
  if (!res.ok) {
    const detail = await res.text();
    throw new Error(`Groq error ${res.status}: ${detail.slice(0, 300)}`);
  }
  const data = await res.json();
  const reply = data?.choices?.[0]?.message?.content;
  if (typeof reply !== 'string' || !reply.trim()) throw new Error('Empty Groq reply');
  return reply.trim();
}

async function callOpenAI(
  apiKey: string,
  system: string,
  turns: ChatTurn[],
): Promise<string> {
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [{ role: 'system', content: system }, ...turns],
      max_tokens: 900,
      temperature: 0.7,
    }),
  });
  if (!res.ok) {
    const detail = await res.text();
    throw new Error(`OpenAI error ${res.status}: ${detail.slice(0, 300)}`);
  }
  const data = await res.json();
  const reply = data?.choices?.[0]?.message?.content;
  if (typeof reply !== 'string' || !reply.trim()) throw new Error('Empty OpenAI reply');
  return reply.trim();
}

async function callGemini(
  apiKey: string,
  system: string,
  turns: ChatTurn[],
): Promise<string> {
  const contents = turns.map((t) => ({
    role: t.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: t.text }],
  }));
  const res = await fetch(
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents,
        generationConfig: { maxOutputTokens: 900, temperature: 0.7 },
      }),
    },
  );
  if (!res.ok) {
    const detail = await res.text();
    throw new Error(`Gemini error ${res.status}: ${detail.slice(0, 300)}`);
  }
  const data = await res.json();
  const reply = data?.candidates?.[0]?.content?.parts
    ?.map((p: { text?: string }) => p.text ?? '')
    .join('');
  if (!reply || !reply.trim()) throw new Error('Empty Gemini reply');
  return reply.trim();
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const { messages, language } = await req.json();
    if (!Array.isArray(messages) || messages.length === 0) {
      return new Response(JSON.stringify({ error: 'messages required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    const turns: ChatTurn[] = messages
      .filter((m: ChatTurn) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.text === 'string')
      .slice(-12)
      .map((m: ChatTurn) => ({ role: m.role, text: m.text.slice(0, 4000) }));
    if (turns.length === 0) {
      return new Response(JSON.stringify({ error: 'messages required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const choice: LanguageChoice =
      language === 'bn' || language === 'en' || language === 'ar' || language === 'ja'
        ? language
        : 'auto';

    const system = systemPrompt(choice);

    // Groq key lives in the provider_keys table (never exposed to clients).
    let groqKey: string | null = null;
    try {
      const supabase = createClient(
        Deno.env.get('SUPABASE_URL')!,
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
      );
      const { data } = await supabase
        .from('provider_keys')
        .select('api_key')
        .eq('provider', 'groq')
        .maybeSingle();
      if (data?.api_key) groqKey = data.api_key;
    } catch (keyError) {
      console.error('provider key lookup failed', keyError);
    }

    const openaiKey = Deno.env.get('OPENAI_API_KEY');
    const geminiKey = Deno.env.get('GEMINI_API_KEY');

    if (!groqKey && !openaiKey && !geminiKey) {
      return new Response(JSON.stringify({ error: 'no_provider' }), {
        status: 503,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    let reply: string;
    try {
      if (groqKey) reply = await callGroq(groqKey, system, turns);
      else if (openaiKey) reply = await callOpenAI(openaiKey, system, turns);
      else reply = await callGemini(geminiKey!, system, turns);
    } catch (primaryError) {
      // Primary provider failing (quota, outage) should not break the chat if
      // another is configured.
      try {
        if (groqKey && openaiKey) reply = await callOpenAI(openaiKey, system, turns);
        else if (groqKey && geminiKey) reply = await callGemini(geminiKey, system, turns);
        else if (!groqKey && openaiKey && geminiKey) reply = await callGemini(geminiKey, system, turns);
        else throw primaryError;
      } catch {
        throw primaryError;
      }
    }

    return new Response(JSON.stringify({ reply }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : 'AI request failed' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    );
  }
});
