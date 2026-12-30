import { useState } from 'react';
import { Download, ImagePlus, Shuffle } from 'lucide-react';
import { generateImage } from '@/lib/aiService';
import { trackToolUse } from '@/lib/tracking';
import type { GeneratedImage, Screen } from '@/lib/types';
import { PrimaryButton, ScreenShell, cn } from '@/components/ui';

const styles = ['Realistic', 'Digital art', 'Anime', 'Watercolor', '3D', 'Cyberpunk'];
const ideas = [
  'A cozy cabin in snowy mountains at sunset',
  'Futuristic city with flying cars, neon lights',
  'Cute robot watering plants, pastel colors',
  'Ocean waves crashing on a tropical beach',
];

export function ImageScreen({ onBack }: { onBack: () => void }) {
  const [prompt, setPrompt] = useState('');
  const [style, setStyle] = useState('Realistic');
  const [loading, setLoading] = useState(false);
  const [images, setImages] = useState<GeneratedImage[]>([]);
  const [error, setError] = useState('');

  async function generate() {
    if (!prompt.trim() || loading) return;
    setLoading(true);
    setError('');
    trackToolUse('image');
    try {
      const url = await generateImage(`${prompt}, ${style.toLowerCase()} style`);
      setImages((prev) => [
        { id: crypto.randomUUID(), url, prompt: `${prompt} · ${style}` },
        ...prev,
      ]);
    } catch {
      setError('Something went wrong while generating. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScreenShell title="AI Image Generator" subtitle="Turn words into art" onBack={onBack}>
      <div className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-neutral-200/70">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          rows={3}
          placeholder="Describe the image you imagine... e.g. a fox reading a book under the stars"
          className="w-full resize-none rounded-2xl bg-neutral-50 p-3 text-sm font-medium placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-emerald-400"
        />
        <div className="scrollbar-none mt-3 flex gap-2 overflow-x-auto pb-1">
          {styles.map((s) => (
            <button
              key={s}
              onClick={() => setStyle(s)}
              className={cn(
                'shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition active:scale-95',
                style === s
                  ? 'bg-emerald-500 text-white shadow-md shadow-emerald-200'
                  : 'bg-neutral-100 text-neutral-500 hover:bg-neutral-200',
              )}
            >
              {s}
            </button>
          ))}
        </div>
        <div className="mt-3">
          <PrimaryButton onClick={generate} loading={loading} disabled={!prompt.trim()}>
            {loading ? 'Creating your art...' : 'Generate image'}
          </PrimaryButton>
        </div>
        {error && <p className="mt-2 text-center text-xs font-semibold text-red-500">{error}</p>}
      </div>

      {images.length === 0 && !loading && (
        <div className="mt-5">
          <p className="mb-2 px-1 text-xs font-bold text-neutral-500">Need inspiration?</p>
          <div className="space-y-2">
            {ideas.map((idea) => (
              <button
                key={idea}
                onClick={() => setPrompt(idea)}
                className="flex w-full items-center gap-2 rounded-2xl bg-white p-3 text-left text-xs font-semibold text-neutral-600 shadow-sm ring-1 ring-neutral-200/70 transition hover:-translate-y-0.5 hover:text-emerald-600 active:scale-95"
              >
                <Shuffle className="h-3.5 w-3.5 text-emerald-500" />
                {idea}
              </button>
            ))}
          </div>
        </div>
      )}

      {loading && (
        <div className="mt-5 grid grid-cols-2 gap-3">
          {[0, 1].map((i) => (
            <div
              key={i}
              className="aspect-square animate-pulse-soft rounded-3xl bg-neutral-200/80"
              style={{ animationDelay: `${i * 200}ms` }}
            />
          ))}
        </div>
      )}

      {images.length > 0 && (
        <div className="mt-5 grid grid-cols-2 gap-3 pb-24">
          {images.map((img) => (
            <div
              key={img.id}
              className="animate-scale-in group overflow-hidden rounded-3xl bg-white shadow-md ring-1 ring-neutral-200/70"
            >
              <div className="relative aspect-square overflow-hidden bg-neutral-100">
                <img
                  src={img.url}
                  alt={img.prompt}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <a
                  href={img.url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Open image"
                  className="absolute bottom-2 right-2 flex h-8 w-8 items-center justify-center rounded-xl bg-white/90 text-neutral-700 shadow transition hover:text-emerald-600 active:scale-90"
                >
                  <Download className="h-4 w-4" />
                </a>
              </div>
              <p className="truncate px-3 py-2 text-[10px] font-semibold text-neutral-500">
                {img.prompt}
              </p>
            </div>
          ))}
        </div>
      )}

      {images.length === 0 && !loading && (
        <div className="mt-6 flex flex-col items-center text-center text-neutral-400">
          <ImagePlus className="h-10 w-10" />
          <p className="mt-2 text-xs font-semibold">Your generated art will appear here</p>
        </div>
      )}
    </ScreenShell>
  );
}
