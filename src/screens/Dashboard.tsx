import { useMemo, useState } from 'react';
import { Search, Settings, Sparkles, Zap, TrendingUp, Globe } from 'lucide-react';
import { tools, extraTools } from '@/lib/tools';
import type { ToolDef, Screen } from '@/lib/types';
import { useAppState } from '@/lib/store';
import { ToolCard, SectionTitle, cn, ToolIcon } from '@/components/ui';

export function Dashboard({
  onNavigate,
}: {
  onNavigate: (s: Screen) => void;
}) {
  const { plan } = useAppState();
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const all = [...tools, ...extraTools];
    if (!q) return tools;
    return all.filter(
      (t) => t.title.toLowerCase().includes(q) || t.tagline.toLowerCase().includes(q),
    );
  }, [query]);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="animate-fade-in pb-28">
      <div className="relative overflow-hidden rounded-b-[2.5rem] bg-gradient-to-br from-emerald-400 via-emerald-500 to-teal-500 px-5 pb-16 pt-12 text-white shadow-xl shadow-emerald-200/50">
        <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 animate-float-slow rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -bottom-14 -left-8 h-36 w-36 animate-float-slow rounded-full bg-white/10" style={{ animationDelay: '1.5s' }} />
        <div className="relative flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-emerald-50">{greeting}</p>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight">AI HUB</h1>
            <p className="mt-1 max-w-[220px] text-xs text-emerald-100">
              Your all-in-one AI super app. Which tool shall we use today?
            </p>
          </div>
          <button
            onClick={() => onNavigate('settings')}
            aria-label="Open settings"
            className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/20 backdrop-blur transition hover:bg-white/30 active:scale-90"
          >
            <Settings className="h-5 w-5" />
          </button>
        </div>

        <div className="relative mt-6 flex items-center gap-2 rounded-2xl bg-white px-4 py-3 shadow-lg shadow-emerald-900/10">
          <Search className="h-4 w-4 text-neutral-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search AI tools..."
            className="w-full bg-transparent text-sm font-medium text-neutral-800 placeholder:text-neutral-400 focus:outline-none"
          />
        </div>
      </div>

      <div className="-mt-10 px-4">
        {query ? (
          <div className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-neutral-200/70">
            <p className="mb-3 px-1 text-sm font-bold">
              {filtered.length} result{filtered.length === 1 ? '' : 's'} for "{query}"
            </p>
            <div className="grid grid-cols-2 gap-3">
              {filtered.map((t, i) => (
                <ToolCard key={t.title + t.icon} tool={t} index={i} onSelect={onNavigate} />
              ))}
            </div>
            {filtered.length === 0 && (
              <p className="py-6 text-center text-sm text-neutral-400">
                No tools found. Try "chat" or "image".
              </p>
            )}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3">
              {filtered.map((t, i) => (
                <ToolCard key={t.id + t.title} tool={t} index={i} onSelect={onNavigate} />
              ))}
            </div>

            <div className="mt-6">
              <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-amber-400 to-orange-500 p-5 text-white shadow-lg shadow-orange-200/60">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5" />
                  <p className="text-sm font-extrabold">
                    {plan === 'premium' ? 'Premium Active' : 'Upgrade to Premium'}
                  </p>
                </div>
                <p className="mt-1 text-xs text-amber-50">
                  {plan === 'premium'
                    ? 'You have unlimited access to every tool, with priority speed.'
                    : 'Unlimited generations, priority speed and every premium tool.'}
                </p>
                {plan !== 'premium' && (
                  <button
                    onClick={() => onNavigate('premium')}
                    className="mt-3 rounded-xl bg-white px-4 py-2 text-xs font-bold text-orange-600 shadow transition hover:bg-amber-50 active:scale-95"
                  >
                    See plans
                  </button>
                )}
              </div>
            </div>

            <div className="mt-6 grid grid-cols-3 gap-3">
              {[
                { icon: Zap, label: 'Fast replies', value: '~1s' },
                { icon: Globe, label: 'Languages', value: '15+' },
                { icon: TrendingUp, label: 'Tools', value: '16' },
              ].map((s, i) => (
                <div
                  key={s.label}
                  style={{ animationDelay: `${i * 60}ms` }}
                  className="animate-fade-up rounded-2xl bg-white p-3 text-center shadow-sm ring-1 ring-neutral-200/70"
                >
                  <s.icon className="mx-auto h-4 w-4 text-emerald-500" />
                  <p className="mt-1 text-sm font-extrabold">{s.value}</p>
                  <p className="text-[10px] font-medium text-neutral-500">{s.label}</p>
                </div>
              ))}
            </div>

            <div className="mt-6">
              <SectionTitle>Quick actions</SectionTitle>
              <div className="scrollbar-none flex gap-3 overflow-x-auto pb-2">
                {tools.slice(0, 4).map((t) => (
                  <QuickAction key={'q' + t.title} tool={t} onSelect={onNavigate} />
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function QuickAction({ tool, onSelect }: { tool: ToolDef; onSelect: (s: Screen) => void }) {
  return (
    <button
      onClick={() => onSelect(tool.id)}
      className={cn(
        'flex w-32 shrink-0 flex-col justify-between rounded-3xl bg-gradient-to-br p-4 text-left text-white shadow-md transition hover:-translate-y-0.5 hover:shadow-lg active:scale-95',
        tool.accent,
      )}
    >
      <ToolIcon tool={tool} className="h-4 w-4 opacity-90" />
      <p className="mt-3 text-xs font-bold leading-tight">{tool.title}</p>
    </button>
  );
}
