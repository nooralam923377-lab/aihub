import { ChevronRight, Crown, Settings as SettingsIcon, History, Shield, HelpCircle, LogOut, Bot, ImagePlus, PenLine } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAppState } from '@/lib/store';
import type { Screen } from '@/lib/types';
import { trackPresence } from '@/lib/tracking';

export function ProfileScreen({ onNavigate }: { onNavigate: (s: Screen) => void }) {
  const { plan } = useAppState();
  const [taps, setTaps] = useState(0);

  useEffect(() => {
    trackPresence();
  }, []);

  useEffect(() => {
    if (taps === 0) return;
    const t = setTimeout(() => setTaps(0), 1200);
    return () => clearTimeout(t);
  }, [taps]);

  function handleTap() {
    if (taps + 1 >= 5) {
      setTaps(0);
      onNavigate('admin');
    } else {
      setTaps(taps + 1);
    }
  }

  const stats = [
    { icon: Bot, label: 'Chats', value: '24' },
    { icon: ImagePlus, label: 'Images', value: '12' },
    { icon: PenLine, label: 'Writings', value: '8' },
  ];

  const rows: { icon: typeof Crown; label: string; screen?: Screen; hint?: string }[] = [
    { icon: Crown, label: 'Manage subscription', screen: 'premium', hint: plan === 'premium' ? 'Premium' : 'Free plan' },
    { icon: History, label: 'Activity history', hint: 'Coming soon' },
    { icon: Shield, label: 'Privacy & security', hint: 'Coming soon' },
    { icon: HelpCircle, label: 'Help center', hint: 'Coming soon' },
    { icon: SettingsIcon, label: 'Settings', screen: 'settings' },
  ];

  return (
    <div className="animate-fade-in pb-28">
      <header className="bg-gradient-to-br from-emerald-400 via-emerald-500 to-teal-500 px-5 pb-14 pt-12 text-center text-white">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-white/25 text-2xl font-extrabold backdrop-blur" onClick={handleTap}>
          AH
        </div>
        <h1 className="mt-3 text-lg font-extrabold">AI HUB User</h1>
        <p className="text-xs text-emerald-100">user@aihub.app</p>
        <span
          className={
            plan === 'premium'
              ? 'mt-3 inline-flex items-center gap-1 rounded-full bg-amber-300 px-3 py-1 text-[11px] font-extrabold text-amber-900'
              : 'mt-3 inline-flex items-center gap-1 rounded-full bg-white/20 px-3 py-1 text-[11px] font-extrabold text-white backdrop-blur'
          }
        >
          <Crown className="h-3 w-3" />
          {plan === 'premium' ? 'PREMIUM MEMBER' : 'FREE PLAN'}
        </span>
      </header>

      <div className="-mt-8 px-4">
        <div className="grid grid-cols-3 gap-3">
          {stats.map((s, i) => (
            <div
              key={s.label}
              style={{ animationDelay: `${i * 60}ms` }}
              className="animate-fade-up rounded-3xl bg-white p-4 text-center shadow-md ring-1 ring-neutral-200/70"
            >
              <s.icon className="mx-auto h-4 w-4 text-emerald-500" />
              <p className="mt-1 text-lg font-extrabold">{s.value}</p>
              <p className="text-[10px] font-semibold text-neutral-500">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="mt-5 overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-neutral-200/70">
          {rows.map((r, i) => (
            <button
              key={r.label}
              onClick={() => r.screen && onNavigate(r.screen)}
              disabled={!r.screen}
              className={
                'flex w-full items-center gap-3 px-4 py-4 text-left transition ' +
                (i > 0 ? 'border-t border-neutral-100 ' : '') +
                (r.screen ? 'hover:bg-emerald-50/60 active:bg-emerald-100/60' : 'opacity-60')
              }
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                <r.icon className="h-4 w-4" />
              </span>
              <span className="flex-1 text-sm font-bold text-neutral-700">{r.label}</span>
              {r.hint && <span className="text-[11px] font-semibold text-neutral-400">{r.hint}</span>}
              {r.screen && <ChevronRight className="h-4 w-4 text-neutral-300" />}
            </button>
          ))}
        </div>

        <button className="mt-5 flex w-full items-center justify-center gap-2 rounded-3xl bg-white py-4 text-sm font-bold text-red-500 shadow-sm ring-1 ring-neutral-200/70 transition hover:bg-red-50 active:scale-[0.98]">
          <LogOut className="h-4 w-4" /> Sign out
        </button>
      </div>
    </div>
  );
}
