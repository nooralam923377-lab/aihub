import { useState } from 'react';
import { Copy, Check, PenLine } from 'lucide-react';
import { writeContent } from '@/lib/aiService';
import { trackToolUse } from '@/lib/tracking';
import { PrimaryButton, ScreenShell, TypingDots, cn } from '@/components/ui';

const formats = ['Blog', 'Email', 'Story', 'Caption', 'Summary'];

export function WriterScreen({ onBack }: { onBack: () => void }) {
  const [format, setFormat] = useState('Blog');
  const [topic, setTopic] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  async function generate() {
    if (!topic.trim() || loading) return;
    setLoading(true);
    setResult('');
    trackToolUse('writer');
    try {
      const text = await writeContent(format, topic.trim());
      setResult(text);
    } finally {
      setLoading(false);
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(result);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <ScreenShell title="AI Writer" subtitle="Blogs, emails, stories & more" onBack={onBack}>
      <div className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-neutral-200/70">
        <div className="grid grid-cols-3 gap-2">
          {formats.map((f) => (
            <button
              key={f}
              onClick={() => setFormat(f)}
              className={cn(
                'rounded-2xl py-2 text-xs font-bold transition active:scale-95',
                format === f
                  ? 'bg-emerald-500 text-white shadow-md shadow-emerald-200'
                  : 'bg-neutral-100 text-neutral-500 hover:bg-neutral-200',
              )}
            >
              {f}
            </button>
          ))}
        </div>
        <input
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && generate()}
          placeholder={`Topic for your ${format.toLowerCase()}...`}
          className="mt-3 h-12 w-full rounded-2xl bg-neutral-50 px-4 text-sm font-medium placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-emerald-400"
        />
        <div className="mt-3">
          <PrimaryButton onClick={generate} loading={loading} disabled={!topic.trim()}>
            {loading ? 'Writing...' : `Write ${format.toLowerCase()}`}
          </PrimaryButton>
        </div>
      </div>

      {loading && (
        <div className="mt-4 rounded-3xl bg-white p-4 ring-1 ring-neutral-200/70">
          <TypingDots />
          <div className="mt-2 space-y-2">
            {[90, 100, 75].map((w, i) => (
              <div
                key={i}
                style={{ width: `${w}%`, animationDelay: `${i * 120}ms` }}
                className="h-3 animate-pulse-soft rounded-full bg-neutral-200"
              />
            ))}
          </div>
        </div>
      )}

      {result && !loading && (
        <div className="animate-scale-in mt-4 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-neutral-200/70">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-600">
              <PenLine className="h-3.5 w-3.5" /> AI {format}
            </div>
            <button
              onClick={copy}
              className="flex items-center gap-1 rounded-full bg-neutral-100 px-3 py-1.5 text-[11px] font-bold text-neutral-600 transition hover:bg-emerald-50 hover:text-emerald-600 active:scale-95"
            >
              {copied ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
          <p className="whitespace-pre-line text-sm leading-relaxed text-neutral-700">{result}</p>
        </div>
      )}
    </ScreenShell>
  );
}
