import { useState } from 'react';
import { Send, Bot, User as UserIcon, RotateCcw, Globe, Languages, Check } from 'lucide-react';
import { sendChatMessage } from '@/lib/aiService';
import { trackToolUse } from '@/lib/tracking';
import type { ChatLanguage } from '@/lib/chatLanguages';
import { chatLanguages, detectLanguage } from '@/lib/chatLanguages';
import type { Message, Screen } from '@/lib/types';
import { AutoScroll, ScreenShell, TypingDots, cn } from '@/components/ui';

const suggestions = [
  { text: 'Write a birthday wish for my sister', lang: 'en' as const },
  { text: 'আজকের আবহাওয়া কেমন আছে?', lang: 'bn' as const },
  { text: 'ما هو الطقس اليوم في دبي؟', lang: 'ar' as const },
  { text: 'こんにちは、今日の天気はどうですか？', lang: 'ja' as const },
];

export function ChatScreen({ onBack }: { onBack: () => void }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [language, setLanguage] = useState<ChatLanguage>('auto');
  const [pickerOpen, setPickerOpen] = useState(false);

  const activeOption = chatLanguages.find((l) => l.id === language) ?? chatLanguages[0];
  const lastUserMsg = [...messages].reverse().find((m) => m.role === 'user');
  const detected = lastUserMsg ? detectLanguage(lastUserMsg.text) : null;

  async function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;
    const userMsg: Message = { id: crypto.randomUUID(), role: 'user', text: trimmed };
    const history = messages.map((m) => ({ role: m.role, text: m.text }));
    setMessages((m) => [...m, userMsg]);
    setInput('');
    setLoading(true);
    trackToolUse('chat');
    try {
      const reply = await sendChatMessage(trimmed, history, language);
      setMessages((m) => [...m, { id: crypto.randomUUID(), role: 'assistant', text: reply }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScreenShell
      title="AI Chat"
      subtitle="Chat in Bengali, English, Arabic or Japanese"
      onBack={onBack}
      footer={
        <div className="space-y-2">
          {pickerOpen && (
            <div className="animate-scale-in rounded-3xl bg-white p-2 shadow-xl ring-1 ring-neutral-200/80">
              {chatLanguages.map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => {
                    setLanguage(opt.id);
                    setPickerOpen(false);
                  }}
                  className="flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition hover:bg-emerald-50 active:bg-emerald-100"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-xs font-extrabold text-emerald-600 ring-1 ring-emerald-100">
                    {opt.flag}
                  </span>
                  <span className="flex-1">
                    <span className="block text-sm font-bold text-neutral-700">{opt.label}</span>
                    <span className="block text-[11px] text-neutral-400">{opt.native}</span>
                  </span>
                  {language === opt.id && <Check className="h-4 w-4 text-emerald-500" strokeWidth={3} />}
                </button>
              ))}
            </div>
          )}
          <div className="flex items-center gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && send(input)}
              placeholder="Type your message..."
              dir="auto"
              className="h-12 flex-1 rounded-2xl bg-neutral-100 px-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-400"
            />
            <button
              onClick={() => send(input)}
              disabled={!input.trim() || loading}
              aria-label="Send message"
              className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-200 transition hover:shadow-xl active:scale-90 disabled:opacity-40"
            >
              <Send className="h-5 w-5" />
            </button>
          </div>
        </div>
      }
    >
      <AutoScroll>
        <div className="mb-3 flex items-center justify-between">
          <button
            onClick={() => setPickerOpen((o) => !o)}
            className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[11px] font-bold text-neutral-600 shadow-sm ring-1 ring-neutral-200/70 transition hover:text-emerald-600 active:scale-95"
          >
            <Globe className="h-3.5 w-3.5 text-emerald-500" />
            {activeOption.id === 'auto' ? 'Auto-detect' : activeOption.label}
          </button>
          {language === 'auto' && detected && (
            <span className="flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1.5 text-[11px] font-bold text-emerald-600 ring-1 ring-emerald-200">
              <Languages className="h-3.5 w-3.5" />
              Detected: {chatLanguages.find((l) => l.id === detected)?.label ?? detected}
            </span>
          )}
        </div>

        {messages.length === 0 && (
          <div className="animate-scale-in flex flex-col items-center pt-4 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-emerald-400 to-teal-500 text-white shadow-lg shadow-emerald-200">
              <Bot className="h-8 w-8" />
            </div>
            <p className="mt-4 text-base font-extrabold">How can I help you today?</p>
            <p className="mt-1 text-xs text-neutral-500">
              Write in Bengali, English, Arabic or Japanese — I reply in your language.
            </p>
            <div className="mt-6 grid w-full grid-cols-2 gap-2">
              {suggestions.map((s) => (
                <button
                  key={s.text}
                  onClick={() => send(s.text)}
                  dir="auto"
                  className="rounded-2xl bg-white p-3 text-left text-xs font-semibold text-neutral-600 shadow-sm ring-1 ring-neutral-200/70 transition hover:-translate-y-0.5 hover:text-emerald-600 hover:shadow-md active:scale-95"
                >
                  {s.text}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m) => (
          <div
            key={m.id}
            className={cn('animate-fade-up flex gap-2', m.role === 'user' ? 'flex-row-reverse' : '')}
          >
            <div
              className={cn(
                'flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-white',
                m.role === 'user' ? 'bg-neutral-700' : 'bg-gradient-to-br from-emerald-400 to-teal-500',
              )}
            >
              {m.role === 'user' ? <UserIcon className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
            </div>
            <div
              className={cn(
                'max-w-[75%] whitespace-pre-line rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm',
                m.role === 'user'
                  ? 'rounded-tr-sm bg-emerald-500 text-white'
                  : 'rounded-tl-sm bg-white text-neutral-700 ring-1 ring-neutral-200/70',
              )}
              dir="auto"
            >
              {m.text}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 text-white">
              <Bot className="h-4 w-4" />
            </div>
            <div className="rounded-2xl rounded-tl-sm bg-white px-3 ring-1 ring-neutral-200/70">
              <TypingDots />
            </div>
          </div>
        )}
      </AutoScroll>

      {messages.length > 0 && (
        <button
          onClick={() => setMessages([])}
          className="mx-auto mt-4 flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-bold text-neutral-500 shadow-sm ring-1 ring-neutral-200/70 transition hover:text-emerald-600 active:scale-95"
        >
          <RotateCcw className="h-3.5 w-3.5" /> New chat
        </button>
      )}
    </ScreenShell>
  );
}
