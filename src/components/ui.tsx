import { useEffect, useRef } from 'react';
import { iconMap } from '@/lib/tools';
import type { ToolDef } from '@/lib/types';

export function cn(...parts: (string | false | null | undefined)[]) {
  return parts.filter(Boolean).join(' ');
}

export function ToolIcon({ tool, className }: { tool: ToolDef; className?: string }) {
  const Icon = iconMap[tool.icon] ?? iconMap.chat;
  return <Icon className={className} strokeWidth={2.2} />;
}

export function ToolCard({
  tool,
  index,
  onSelect,
}: {
  tool: ToolDef;
  index: number;
  onSelect: (id: ToolDef['id']) => void;
}) {
  return (
    <button
      onClick={() => onSelect(tool.id)}
      style={{ animationDelay: `${index * 40}ms` }}
      className="animate-fade-up group relative overflow-hidden rounded-3xl bg-white p-4 text-left shadow-sm ring-1 ring-neutral-200/70 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-emerald-100 active:scale-95"
    >
      {tool.badge && (
        <span className="absolute right-3 top-3 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-600 ring-1 ring-emerald-200">
          {tool.badge}
        </span>
      )}
      <div
        className={cn(
          'mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-md transition-transform duration-300 group-hover:scale-110',
          tool.accent,
        )}
      >
        <ToolIcon tool={tool} className="h-5 w-5" />
      </div>
      <p className="text-sm font-bold leading-tight">{tool.title}</p>
      <p className="mt-1 text-xs text-neutral-500">{tool.tagline}</p>
    </button>
  );
}

export function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="mb-3 px-1 text-base font-extrabold tracking-tight">{children}</h2>;
}

export function PrimaryButton({
  children,
  onClick,
  disabled,
  loading,
  className,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  loading?: boolean;
  className?: string;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled || loading}
      className={cn(
        'flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-200 transition-all duration-200 hover:shadow-xl hover:shadow-emerald-300 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
    >
      {loading && (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
      )}
      {children}
    </button>
  );
}

export function TypingDots() {
  return (
    <span className="flex items-center gap-1 px-1 py-2">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          style={{ animationDelay: `${i * 150}ms` }}
          className="h-1.5 w-1.5 animate-pulse-soft rounded-full bg-neutral-400"
        />
      ))}
    </span>
  );
}

export function AutoScroll({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.scrollTo({ top: ref.current.scrollHeight, behavior: 'smooth' });
  }, [children]);
  return (
    <div ref={ref} className="scrollbar-none flex-1 space-y-3 overflow-y-auto">
      {children}
    </div>
  );
}

export function ScreenShell({
  title,
  subtitle,
  onBack,
  children,
  footer,
}: {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="animate-fade-in flex h-full flex-col">
      <header className="flex items-center gap-3 bg-white/80 px-5 pb-4 pt-5 backdrop-blur">
        {onBack && (
          <button
            onClick={onBack}
            aria-label="Go back"
            className="flex h-10 w-10 items-center justify-center rounded-2xl bg-neutral-100 text-neutral-600 transition hover:bg-neutral-200 active:scale-90"
          >
            <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
              <path d="M15 18l-6-6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        )}
        <div>
          <h1 className="text-lg font-extrabold tracking-tight">{title}</h1>
          {subtitle && <p className="text-xs text-neutral-500">{subtitle}</p>}
        </div>
      </header>
      <div className="scrollbar-none flex-1 overflow-y-auto px-5 pb-6">{children}</div>
      {footer && <div className="bg-white/90 px-5 pb-24 pt-3 backdrop-blur">{footer}</div>}
    </div>
  );
}
