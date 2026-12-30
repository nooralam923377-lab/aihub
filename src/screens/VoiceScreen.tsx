import { useRef, useState } from 'react';
import { Mic, MicOff, Sparkles } from 'lucide-react';
import { voiceReply } from '@/lib/aiService';
import { trackToolUse } from '@/lib/tracking';
import { ScreenShell, cn } from '@/components/ui';

interface Turn {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

const demoPhrases = [
  'What is the weather like today?',
  'Remind me to call mom at 5',
  'Tell me something interesting',
];

export function VoiceScreen({ onBack }: { onBack: () => void }) {
  const [listening, setListening] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [thinking, setThinking] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function startListening() {
    if (listening) return;
    setListening(true);
    timer.current = setTimeout(async () => {
      const heard = demoPhrases[Math.floor(Math.random() * demoPhrases.length)];
      setTurns((t) => [...t, { id: crypto.randomUUID(), role: 'user', text: heard }]);
      setListening(false);
      setThinking(true);
      trackToolUse('voice');
      const reply = await voiceReply();
      setThinking(false);
      setTurns((t) => [...t, { id: crypto.randomUUID(), role: 'assistant', text: reply }]);
      const u = new SpeechSynthesisUtterance(reply);
      window.speechSynthesis.speak(u);
    }, 1800);
  }

  function stop() {
    if (timer.current) clearTimeout(timer.current);
    setListening(false);
  }

  return (
    <ScreenShell title="AI Voice Assistant" subtitle="Speak and get answers" onBack={onBack}>
      <div className="flex flex-col items-center pt-6">
        <button
          onClick={listening ? stop : startListening}
          aria-label={listening ? 'Stop listening' : 'Start listening'}
          className={cn(
            'relative flex h-28 w-28 items-center justify-center rounded-full text-white shadow-2xl transition-all duration-300 active:scale-95',
            listening
              ? 'bg-gradient-to-br from-rose-400 to-red-500 shadow-rose-200'
              : 'bg-gradient-to-br from-emerald-400 to-teal-500 shadow-emerald-200',
          )}
        >
          {listening && (
            <>
              <span className="absolute inset-0 animate-ping rounded-full bg-rose-400/40" />
              <span className="absolute -inset-3 animate-ping rounded-full border-2 border-rose-300/50" style={{ animationDelay: '300ms' }} />
            </>
          )}
          {listening ? <MicOff className="h-10 w-10" /> : <Mic className="h-10 w-10" />}
        </button>
        <p className="mt-4 text-sm font-bold text-neutral-700">
          {listening ? 'Listening... tap to stop' : 'Tap to speak'}
        </p>
        <p className="mt-1 text-xs text-neutral-400">
          {thinking ? 'Thinking about your request...' : 'Simulated microphone in this demo'}
        </p>
      </div>

      <div className="mt-8 space-y-3 pb-20">
        {turns.map((t) => (
          <div
            key={t.id}
            className={cn(
              'animate-fade-up max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm',
              t.role === 'user'
                ? 'ml-auto rounded-tr-sm bg-neutral-800 text-white'
                : 'rounded-tl-sm bg-white text-neutral-700 ring-1 ring-neutral-200/70',
            )}
          >
            {t.role === 'assistant' && (
              <div className="mb-1 flex items-center gap-1 text-[10px] font-bold text-emerald-600">
                <Sparkles className="h-3 w-3" /> Assistant
              </div>
            )}
            {t.text}
          </div>
        ))}
        {turns.length === 0 && !listening && (
          <p className="pt-4 text-center text-xs text-neutral-400">
            Try: "What can you do?" — the assistant will reply out loud.
          </p>
        )}
      </div>
    </ScreenShell>
  );
}
