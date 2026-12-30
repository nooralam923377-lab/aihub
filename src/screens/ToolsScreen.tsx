import { useState } from 'react';
import { Search } from 'lucide-react';
import { tools, extraTools } from '@/lib/tools';
import type { Screen } from '@/lib/types';
import { ToolCard, SectionTitle } from '@/components/ui';

export function ToolsScreen({ onNavigate }: { onNavigate: (s: Screen) => void }) {
  const [q, setQ] = useState('');
  const query = q.trim().toLowerCase();

  const mainTools = query
    ? tools.filter((t) => (t.title + t.tagline).toLowerCase().includes(query))
    : tools;
  const more = query
    ? extraTools.filter((t) => (t.title + t.tagline).toLowerCase().includes(query))
    : extraTools;

  return (
    <div className="animate-fade-in pb-28">
      <header className="bg-gradient-to-br from-emerald-400 to-teal-500 px-5 pb-8 pt-12 text-white">
        <h1 className="text-2xl font-extrabold tracking-tight">AI Tools</h1>
        <p className="mt-1 text-xs text-emerald-100">Every AI superpower in one place</p>
        <div className="mt-5 flex items-center gap-2 rounded-2xl bg-white px-4 py-3 shadow-lg shadow-emerald-900/10">
          <Search className="h-4 w-4 text-neutral-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search all tools..."
            className="w-full bg-transparent text-sm font-medium text-neutral-800 placeholder:text-neutral-400 focus:outline-none"
          />
        </div>
      </header>

      <div className="px-4">
        {mainTools.length === 0 && more.length === 0 ? (
          <p className="py-12 text-center text-sm text-neutral-400">
            Nothing matches "{q}". Try "image" or "voice".
          </p>
        ) : (
          <>
            {mainTools.length > 0 && (
              <>
                <div className="mt-5">
                  <SectionTitle>Core tools</SectionTitle>
                  <div className="grid grid-cols-2 gap-3">
                    {mainTools.map((t, i) => (
                      <ToolCard key={t.id + t.title} tool={t} index={i} onSelect={onNavigate} />
                    ))}
                  </div>
                </div>
                {more.length > 0 && (
                  <div className="mt-6">
                    <SectionTitle>Extra tools</SectionTitle>
                    <div className="grid grid-cols-2 gap-3">
                      {more.map((t, i) => (
                        <ToolCard key={t.title} tool={t} index={i} onSelect={onNavigate} />
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
