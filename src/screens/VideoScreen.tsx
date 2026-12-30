import { useState } from 'react';
import { Video, Scissors, Captions, Music, Clapperboard, Upload } from 'lucide-react';
import { videoEdit } from '@/lib/aiService';
import { trackToolUse } from '@/lib/tracking';
import { PrimaryButton, ScreenShell, cn } from '@/components/ui';

const actions = [
  { id: 'cut', label: 'Auto-cut', desc: 'Remove silences & jump cuts', icon: Scissors },
  { id: 'captions', label: 'Captions', desc: 'Auto subtitles in English', icon: Captions },
  { id: 'music', label: 'Music sync', desc: 'Beat-matched soundtrack', icon: Music },
  { id: 'style', label: 'Cinematic grade', desc: 'Warm, film-like color', icon: Clapperboard },
];

export function VideoScreen({ onBack }: { onBack: () => void }) {
  const [selected, setSelected] = useState<string[]>(['cut', 'captions']);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState('');

  function toggle(id: string) {
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  }

  async function run() {
    if (running || selected.length === 0) return;
    setRunning(true);
    setDone('');
    trackToolUse('video');
    const result = await videoEdit(selected.map((s) => actions.find((a) => a.id === s)?.label).join(', '));
    setDone(result);
    setRunning(false);
  }

  return (
    <ScreenShell title="AI Video Tools" subtitle="Auto-edit like a pro" onBack={onBack}>
      <div className="flex flex-col items-center justify-center gap-2 rounded-3xl border-2 border-dashed border-neutral-300 bg-white p-8 text-neutral-400 transition hover:border-emerald-400">
        <Upload className="h-8 w-8" />
        <p className="text-sm font-bold text-neutral-600">Import a clip</p>
        <p className="text-[11px]">Video uploads are simulated in this demo</p>
      </div>

      <p className="mb-2 mt-5 px-1 text-xs font-bold text-neutral-500">Choose AI edits</p>
      <div className="grid grid-cols-2 gap-3">
        {actions.map((a, i) => {
          const active = selected.includes(a.id);
          return (
            <button
              key={a.id}
              onClick={() => toggle(a.id)}
              style={{ animationDelay: `${i * 50}ms` }}
              className={cn(
                'animate-fade-up rounded-3xl p-4 text-left ring-1 transition-all duration-200 active:scale-95',
                active
                  ? 'bg-emerald-50 ring-2 ring-emerald-400'
                  : 'bg-white ring-neutral-200/70 hover:-translate-y-0.5 hover:shadow-md',
              )}
            >
              <div
                className={cn(
                  'flex h-9 w-9 items-center justify-center rounded-2xl text-white',
                  active
                    ? 'bg-gradient-to-br from-emerald-400 to-teal-500'
                    : 'bg-neutral-300',
                )}
              >
                <a.icon className="h-4 w-4" />
              </div>
              <p className="mt-2 text-xs font-bold text-neutral-800">{a.label}</p>
              <p className="text-[10px] text-neutral-500">{a.desc}</p>
            </button>
          );
        })}
      </div>

      <div className="mt-5">
        <PrimaryButton onClick={run} loading={running} disabled={selected.length === 0}>
          {running ? 'Rendering with AI...' : `Apply ${selected.length} edit${selected.length === 1 ? '' : 's'}`}
        </PrimaryButton>
      </div>

      {done && (
        <div className="animate-scale-in mt-4 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-neutral-200/70">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-emerald-600">
            <Video className="h-3.5 w-3.5" /> Render plan
          </div>
          <p className="whitespace-pre-line text-sm leading-relaxed text-neutral-700">{done}</p>
        </div>
      )}
      <div className="pb-20" />
    </ScreenShell>
  );
}
