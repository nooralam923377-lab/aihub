import { useState } from 'react';
import { ArrowLeftRight, Languages, Volume2, Copy, Check } from 'lucide-react';
import { languages, translateText } from '@/lib/aiService';
import { trackToolUse } from '@/lib/tracking';
import { PrimaryButton, ScreenShell, TypingDots } from '@/components/ui';

const langNames: Record<string, string> = {
  en: 'English', es: 'Spanish', fr: 'French', de: 'German', it: 'Italian',
  pt: 'Portuguese', ar: 'Arabic', hi: 'Hindi', zh: 'Chinese', ja: 'Japanese',
  ko: 'Korean', ru: 'Russian', tr: 'Turkish', id: 'Indonesian', nl: 'Dutch',
};

export function TranslatorScreen({ onBack }: { onBack: () => void }) {
  const [from, setFrom] = useState('en');
  const [to, setTo] = useState('es');
  const [text, setText] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  function swap() {
    setFrom(to);
    setTo(from);
    if (result) {
      setText(result.split('\n')[0].replace(/^\[[A-Z]{2} → [A-Z]{2}\] /, ''));
      setResult('');
    }
  }

  async function translate() {
    if (!text.trim() || loading) return;
    setLoading(true);
    setResult('');
    trackToolUse('translator');
    try {
      setResult(await translateText(text.trim(), from, to));
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScreenShell title="AI Translator" subtitle="15+ languages, instant" onBack={onBack}>
      <div className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-neutral-200/70">
        <div className="flex items-center gap-2">
          <Select value={from} onChange={setFrom} exclude={to} />
          <button
            onClick={swap}
            aria-label="Swap languages"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200 transition hover:bg-emerald-100 active:scale-90"
          >
            <ArrowLeftRight className="h-4 w-4" />
          </button>
          <Select value={to} onChange={setTo} exclude={from} />
        </div>

        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={3}
          placeholder={`Enter text in ${langNames[from]}...`}
          className="mt-3 w-full resize-none rounded-2xl bg-neutral-50 p-3 text-sm font-medium placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-emerald-400"
        />

        <div className="mt-3">
          <PrimaryButton onClick={translate} loading={loading} disabled={!text.trim()}>
            {loading ? 'Translating...' : 'Translate'}
          </PrimaryButton>
        </div>
      </div>

      {loading && (
        <div className="mt-4 rounded-3xl bg-white p-4 ring-1 ring-neutral-200/70">
          <TypingDots />
        </div>
      )}

      {result && !loading && (
        <div className="animate-scale-in mt-4 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-neutral-200/70">
          <div className="mb-2 flex items-center justify-between text-xs font-bold text-emerald-600">
            <span className="flex items-center gap-1.5">
              <Languages className="h-3.5 w-3.5" /> {langNames[to]}
            </span>
            <div className="flex gap-1">
              <button
                aria-label="Read aloud"
                onClick={() => {
                  const u = new SpeechSynthesisUtterance(result);
                  u.lang = to;
                  window.speechSynthesis.speak(u);
                }}
                className="rounded-full bg-neutral-100 p-1.5 text-neutral-500 transition hover:text-emerald-600 active:scale-90"
              >
                <Volume2 className="h-3.5 w-3.5" />
              </button>
              <button
                aria-label="Copy translation"
                onClick={async () => {
                  await navigator.clipboard.writeText(result);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1500);
                }}
                className="rounded-full bg-neutral-100 p-1.5 text-neutral-500 transition hover:text-emerald-600 active:scale-90"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>
          <p className="whitespace-pre-line text-sm leading-relaxed text-neutral-700">{result}</p>
        </div>
      )}
    </ScreenShell>
  );
}

function Select({
  value,
  onChange,
  exclude,
}: {
  value: string;
  onChange: (v: string) => void;
  exclude: string;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="h-10 min-w-0 flex-1 rounded-2xl bg-neutral-50 px-2 text-xs font-bold text-neutral-700 ring-1 ring-neutral-200 focus:outline-none focus:ring-2 focus:ring-emerald-400"
    >
      {languages
        .filter((l) => l !== exclude)
        .map((l) => (
          <option key={l} value={l}>
            {langNames[l]}
          </option>
        ))}
    </select>
  );
}
