import { useRef, useState } from 'react';
import { FileText, Upload, Send, Sparkles } from 'lucide-react';
import { askPdf } from '@/lib/aiService';
import { trackToolUse } from '@/lib/tracking';
import { PrimaryButton, ScreenShell, TypingDots, cn } from '@/components/ui';

interface QA {
  id: string;
  question: string;
  answer: string;
}

export function PdfScreen({ onBack }: { onBack: () => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState('');
  const [question, setQuestion] = useState('');
  const [items, setItems] = useState<QA[]>([]);
  const [loading, setLoading] = useState(false);

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
      setItems([]);
    }
  }

  async function ask() {
    if (!question.trim() || !fileName || loading) return;
    const q = question.trim();
    setQuestion('');
    setLoading(true);
    trackToolUse('pdf');
    try {
      const answer = await askPdf(q, fileName);
      setItems((prev) => [...prev, { id: crypto.randomUUID(), question: q, answer }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScreenShell title="AI PDF Assistant" subtitle="Chat with your documents" onBack={onBack}>
      <button
        onClick={() => fileRef.current?.click()}
        className={cn(
          'flex w-full flex-col items-center justify-center gap-2 rounded-3xl border-2 border-dashed p-8 transition active:scale-[0.98]',
          fileName
            ? 'border-emerald-300 bg-emerald-50/60'
            : 'border-neutral-300 bg-white hover:border-emerald-400',
        )}
      >
        {fileName ? (
          <>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-400 to-red-500 text-white shadow-md">
              <FileText className="h-6 w-6" />
            </div>
            <p className="max-w-[200px] truncate text-sm font-bold text-neutral-700">{fileName}</p>
            <p className="text-[11px] font-semibold text-emerald-600">Ready — ask anything below</p>
          </>
        ) : (
          <>
            <Upload className="h-8 w-8 text-neutral-400" />
            <p className="text-sm font-bold text-neutral-600">Upload a PDF</p>
            <p className="text-[11px] text-neutral-400">Tap to choose a document</p>
          </>
        )}
      </button>
      <input ref={fileRef} type="file" accept="application/pdf" hidden onChange={onFile} />

      {fileName && (
        <div className="mt-4 flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <input
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && ask()}
              placeholder="Ask about this document..."
              className="h-12 flex-1 rounded-2xl bg-white px-4 text-sm font-medium shadow-sm ring-1 ring-neutral-200/70 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-emerald-400"
            />
            <button
              onClick={ask}
              disabled={loading || !question.trim()}
              aria-label="Ask document"
              className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-200 transition active:scale-90 disabled:opacity-40"
            >
              <Send className="h-5 w-5" />
            </button>
          </div>

          {loading && (
            <div className="rounded-3xl bg-white p-4 ring-1 ring-neutral-200/70">
              <TypingDots />
            </div>
          )}

          {items.map((qa) => (
            <div key={qa.id} className="animate-fade-up space-y-2">
              <div className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-tr-sm bg-emerald-500 px-4 py-3 text-sm font-medium text-white shadow-sm">
                {qa.question}
              </div>
              <div className="max-w-[90%] rounded-2xl rounded-tl-sm bg-white px-4 py-3 text-sm leading-relaxed text-neutral-700 shadow-sm ring-1 ring-neutral-200/70">
                <div className="mb-1 flex items-center gap-1 text-[10px] font-bold text-emerald-600">
                  <Sparkles className="h-3 w-3" /> AI answer
                </div>
                <p className="whitespace-pre-line">{qa.answer}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {!fileName && (
        <div className="mt-5 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-neutral-200/70">
          <PrimaryButton onClick={() => fileRef.current?.click()}>
            <Upload className="h-4 w-4" /> Choose PDF
          </PrimaryButton>
          <p className="mt-3 text-center text-xs text-neutral-400">
            Summarize contracts, papers, reports and more
          </p>
        </div>
      )}
      <div className="pb-20" />
    </ScreenShell>
  );
}
