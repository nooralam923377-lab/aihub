import { Languages, Bell, Wifi, Moon, Globe, Info, ChevronRight } from 'lucide-react';
import { setState, useAppState } from '@/lib/store';
import type { Screen } from '@/lib/types';
import { cn } from '@/components/ui';

export function SettingsScreen({ onBack }: { onBack: () => void }) {
  const { autoTranslate, notifications, dataSaver, plan } = useAppState();

  return (
    <div className="animate-fade-in pb-28">
      <header className="flex items-center gap-3 bg-white px-5 pb-5 pt-12">
        <button
          onClick={onBack}
          aria-label="Go back"
          className="flex h-10 w-10 items-center justify-center rounded-2xl bg-neutral-100 text-neutral-600 transition hover:bg-neutral-200 active:scale-90"
        >
          <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
            <path d="M15 18l-6-6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <h1 className="text-lg font-extrabold tracking-tight">Settings</h1>
      </header>

      <div className="space-y-4 px-4 pt-2">
        <SettingsGroup title="AI preferences">
          <ToggleRow
            icon={Languages}
            label="Auto-detect language"
            desc="Reply in the language you write in"
            on={autoTranslate}
            onToggle={() => setState({ autoTranslate: !autoTranslate })}
          />
        </SettingsGroup>

        <SettingsGroup title="General">
          <ToggleRow
            icon={Bell}
            label="Notifications"
            desc="Tips and weekly summaries"
            on={notifications}
            onToggle={() => setState({ notifications: !notifications })}
          />
          <ToggleRow
            icon={Wifi}
            label="Data saver"
            desc="Lower image quality on mobile data"
            on={dataSaver}
            onToggle={() => setState({ dataSaver: !dataSaver })}
          />
        </SettingsGroup>

        <SettingsGroup title="Account">
          <Row icon={Globe} label="App language" value="English" />
          <Row
            icon={Moon}
            label="Appearance"
            value="Light"
          />
          <Row
            icon={Info}
            label="Subscription"
            value={plan === 'premium' ? 'Premium' : 'Free'}
            onClick={() => onBack}
          />
        </SettingsGroup>

        <div className="rounded-3xl bg-emerald-50 p-4 ring-1 ring-emerald-200">
          <p className="text-xs font-extrabold text-emerald-700">AI engine status</p>
          <p className="mt-1 text-[11px] leading-relaxed text-emerald-600">
            Running in demo mode with a local simulation. Connect an AI provider any time — every
            screen is already wired for it.
          </p>
        </div>

        <p className="pb-4 text-center text-[11px] font-semibold text-neutral-400">
          AI HUB · Version 1.0.0
        </p>
      </div>
    </div>
  );
}

function SettingsGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-2 px-2 text-[11px] font-extrabold uppercase tracking-wider text-neutral-400">
        {title}
      </p>
      <div className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-neutral-200/70">
        {children}
      </div>
    </div>
  );
}

function ToggleRow({
  icon: Icon,
  label,
  desc,
  on,
  onToggle,
}: {
  icon: typeof Bell;
  label: string;
  desc: string;
  on: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="flex items-center gap-3 border-b border-neutral-100 px-4 py-4 last:border-0">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
        <Icon className="h-4 w-4" />
      </span>
      <div className="flex-1">
        <p className="text-sm font-bold text-neutral-700">{label}</p>
        <p className="text-[11px] text-neutral-400">{desc}</p>
      </div>
      <button
        onClick={onToggle}
        role="switch"
        aria-checked={on}
        aria-label={label}
        className={cn(
          'relative h-7 w-12 shrink-0 rounded-full transition-colors duration-300',
          on ? 'bg-emerald-500' : 'bg-neutral-300',
        )}
      >
        <span
          className={cn(
            'absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all duration-300',
            on ? 'left-6' : 'left-1',
          )}
        />
      </button>
    </div>
  );
}

function Row({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Globe;
  label: string;
  value: string;
  onClick?: () => void;
}) {
  return (
    <div className="flex items-center gap-3 border-b border-neutral-100 px-4 py-4 last:border-0">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
        <Icon className="h-4 w-4" />
      </span>
      <p className="flex-1 text-sm font-bold text-neutral-700">{label}</p>
      <span className="text-xs font-semibold text-neutral-400">{value}</span>
      <ChevronRight className="h-4 w-4 text-neutral-300" />
    </div>
  );
}
