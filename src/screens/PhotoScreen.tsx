import { useMemo, useRef, useState } from 'react';
import { Upload, Wand2, Sparkles, Sun, Contrast, Palette, Droplets } from 'lucide-react';
import { applyAdjustments, type PhotoAdjustment } from '@/lib/aiService';
import { trackToolUse } from '@/lib/tracking';
import { PrimaryButton, ScreenShell } from '@/components/ui';

const presets: { name: string; adj: Partial<PhotoAdjustment> }[] = [
  { name: 'Vivid', adj: { saturation: 140, contrast: 115 } },
  { name: 'Noir', adj: { grayscale: true, contrast: 130 } },
  { name: 'Warm', adj: { sepia: true, brightness: 108 } },
  { name: 'Cool', adj: { saturation: 90, brightness: 102 } },
  { name: 'Dreamy', adj: { blur: 3, brightness: 106, saturation: 115 } },
];

export function PhotoScreen({ onBack }: { onBack: () => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [aiTag, setAiTag] = useState('');
  const [adj, setAdj] = useState<PhotoAdjustment>({
    brightness: 100,
    contrast: 100,
    saturation: 100,
    blur: 0,
    grayscale: false,
    sepia: false,
  });

  const filter = useMemo(() => applyAdjustments(adj), [adj]);

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageUrl(URL.createObjectURL(file));
    setAiTag('AI suggestion: Vivid preset would look great on this photo.');
    trackToolUse('photo');
  }

  function autoEnhance() {
    setAdj({ brightness: 106, contrast: 112, saturation: 118, blur: 0, grayscale: false, sepia: false });
    setAiTag('Enhanced with AI Auto — balanced light, color and contrast.');
  }

  const set = (patch: Partial<PhotoAdjustment>) => setAdj((a) => ({ ...a, ...patch }));

  return (
    <ScreenShell title="AI Photo Editor" subtitle="Enhance your photos" onBack={onBack}>
      <div className="overflow-hidden rounded-3xl bg-neutral-900 shadow-lg">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt="Edited preview"
            style={{ filter }}
            className="aspect-[4/3] w-full object-cover transition-[filter] duration-300"
          />
        ) : (
          <button
            onClick={() => fileRef.current?.click()}
            className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-2 text-neutral-400 transition hover:text-emerald-400"
          >
            <Upload className="h-8 w-8" />
            <span className="text-xs font-bold">Tap to upload a photo</span>
          </button>
        )}
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={onFile} />
      </div>

      {aiTag && (
        <div className="animate-fade-up mt-3 flex items-start gap-2 rounded-2xl bg-emerald-50 p-3 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0" />
          {aiTag}
        </div>
      )}

      <div className="mt-4 grid grid-cols-2 gap-2">
        <PrimaryButton onClick={() => fileRef.current?.click()} className="!bg-neutral-800 !shadow-none">
          <Upload className="h-4 w-4" /> New photo
        </PrimaryButton>
        <PrimaryButton onClick={autoEnhance}>
          <Wand2 className="h-4 w-4" /> AI Enhance
        </PrimaryButton>
      </div>

      <div className="mt-4 rounded-3xl bg-white p-4 shadow-sm ring-1 ring-neutral-200/70">
        <p className="mb-3 text-xs font-bold text-neutral-500">One-tap presets</p>
        <div className="scrollbar-none flex gap-2 overflow-x-auto pb-1">
          {presets.map((p) => (
            <button
              key={p.name}
              onClick={() => set(p.adj)}
              className="shrink-0 rounded-full bg-neutral-100 px-3.5 py-1.5 text-xs font-bold text-neutral-600 transition hover:bg-emerald-100 hover:text-emerald-700 active:scale-95"
            >
              {p.name}
            </button>
          ))}
        </div>

        <div className="mt-4 space-y-3">
          <Slider icon={Sun} label="Brightness" value={adj.brightness} min={50} max={150} onChange={(v) => set({ brightness: v })} />
          <Slider icon={Contrast} label="Contrast" value={adj.contrast} min={50} max={150} onChange={(v) => set({ contrast: v })} />
          <Slider icon={Palette} label="Saturation" value={adj.saturation} min={0} max={200} onChange={(v) => set({ saturation: v })} />
          <Slider icon={Droplets} label="Softness" value={adj.blur} min={0} max={30} onChange={(v) => set({ blur: v })} />
        </div>
      </div>
    </ScreenShell>
  );
}

function Slider({
  icon: Icon,
  label,
  value,
  min,
  max,
  onChange,
}: {
  icon: typeof Sun;
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
}) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-xs font-bold text-neutral-600">
        <span className="flex items-center gap-1.5">
          <Icon className="h-3.5 w-3.5 text-emerald-500" /> {label}
        </span>
        <span className="text-neutral-400">{value}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-emerald-500"
      />
    </div>
  );
}
